// Exercise the production server against a disposable, loopback-only database.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { MongoClient, ObjectId } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";

const mongo = await MongoMemoryServer.create({ instance: { ip: "127.0.0.1" } });
let server: ReturnType<typeof spawn> | undefined;
try {
  const uri = mongo.getUri("hireme_smoke");
  const env = { ...process.env, MONGODB_URI: uri };
  const runWorker = (file: string, args: string[] = []) => {
    execFileSync(process.execPath, ["--import", "tsx", "--env-file-if-exists=.env", file, ...args], { env, stdio: "inherit" });
  };
  runWorker("src/workers/seed.ts");
  const fundingRows = JSON.parse(await readFile("seed/funding-rounds.json", "utf8")) as Array<{
    domain: string; roundType: string; announcedOn: string; sourceType: string; sourceUrl: string;
    amountUsd?: number; investors: string[]; leadInvestor?: string;
  }>;
  assert.equal(fundingRows.length, 5, "Expected five curated funding rounds");
  runWorker("src/workers/importFunding.ts", ["seed/funding-rounds.json"]);
  runWorker("src/workers/importFunding.ts", ["seed/funding-rounds.json"]);
  const client = await MongoClient.connect(uri);
  try {
    const db = client.db();
    const rounds = await db.collection("fundingRounds").find().toArray();
    assert.equal(rounds.length, fundingRows.length, "Repeated import created duplicate funding rounds");
    for (const row of fundingRows) {
      const company = await db.collection("companies").findOne({ domain: row.domain });
      assert.ok(company, `Missing seeded company ${row.domain}`);
      const round = rounds.find((item) => item.companyId.equals(company._id) && item.sourceUrl === row.sourceUrl);
      assert.ok(round, `Missing funding round for ${row.domain}`);
      assert.equal(round.roundType, row.roundType);
      assert.equal(round.announcedOn.toISOString(), `${row.announcedOn}T00:00:00.000Z`);
      assert.equal(round.sourceType, row.sourceType);
      assert.equal(round.amountUsd, row.amountUsd);
      assert.deepEqual(round.investors, row.investors);
      assert.equal(round.leadInvestor, row.leadInvestor);
    }
    const companyId = new ObjectId();
    const now = new Date();
    await db.collection("companies").insertOne({
      _id: companyId, name: "Smoke Test Company", domain: "smoke.example", officeStatus: "unknown",
      claimedByFounder: false, lastHiringSignalAt: now, createdAt: now, updatedAt: now,
    });
    await db.collection("jobs").insertOne({
      companyId, source: "greenhouse", externalId: "smoke-role", title: "Smoke Test Engineer",
      department: null, location: "Bengaluru", workMode: null, description: null, descriptionHash: null,
      applyUrl: null, sourceUrl: "https://smoke.example/job", postedOn: now, firstSeenOn: now,
      lastSeenOn: now, isActive: true, isGhostFlag: false,
    });
  } finally {
    await client.close();
  }

  const port = await new Promise<number>((resolve, reject) => {
    const listener = createServer();
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", () => {
      const address = listener.address();
      if (!address || typeof address === "string") return reject(new Error("Could not allocate a port"));
      listener.close(() => resolve(address.port));
    });
  });
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
    env: { ...process.env, MONGODB_URI: uri }, stdio: "inherit",
  });
  const base = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error(`Production server exited: ${server.exitCode}`);
    try {
      await fetch(base);
      ready = true;
      break;
    } catch {
      await delay(200);
    }
  }
  assert.ok(ready, "Production server did not start");
  // Request a blocking HTML response so Suspense content is available without
  // executing React's streaming or hydration scripts.
  const getHtml = async (path: string) => {
    const response = await fetch(`${base}${path}`, { headers: { "user-agent": "Googlebot" } });
    return { response, html: (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "") };
  };
  const tag = (html: string, element: string, attribute: string, value: string) => {
    const tags = html.match(new RegExp(`<${element}\\b[^>]*>`, "gi")) ?? [];
    const found = tags.find((item) => item.includes(`${attribute}="${value}"`));
    assert.ok(found, `Missing ${element} with ${attribute}=${value}`);
    return found;
  };
  const linkTo = (html: string, label: RegExp) => {
    const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)];
    const link = links.find((match) => label.test(match[2].replace(/<[^>]*>/g, "")));
    assert.ok(link, `Missing link matching ${label}`);
    return link[1].replaceAll("&amp;", "&");
  };
  for (const path of ["/", "/companies?q=Smoke", "/company/smoke.example"]) {
    const response = await fetch(`${base}${path}`);
    const html = await response.text();
    assert.equal(response.status, 200, `${path} returned ${response.status}`);
    assert.ok(html.includes("Smoke Test Company"), `${path} did not render the seeded company`);
    console.log(`Passed ${path}`);
  }
  const filtered = await getHtml("/companies?q=Smoke&location=anywhere&window=any&workMode=remote&seniority=senior");
  assert.equal(filtered.response.status, 200);
  const form = tag(filtered.html, "form", "action", "/companies");
  assert.match(form, /method="get"/i, "Search must submit a GET without JavaScript");
  const search = tag(filtered.html, "input", "name", "q");
  assert.match(search, /type="search"/i);
  assert.match(search, /aria-label="[^"]+"/i, "Search needs an accessible label");
  assert.match(search, /autoComplete="off"/i);
  assert.match(search, /value="Smoke"/);
  for (const [name, label, selected] of [["location", "Location", "anywhere"], ["window", "Hiring signal", "any"]]) {
    const select = filtered.html.match(new RegExp(`<label\\b[^>]*>[\\s\\S]*?<select\\b[^>]*name="${name}"[\\s\\S]*?<\\/select>[\\s\\S]*?<\\/label>`, "i"));
    assert.ok(select, `Missing labelled native ${name} select`);
    assert.ok(select[0].includes(label), `${name} select has no label`);
    assert.match(select[0], new RegExp(`<option\\b(?=[^>]*value="${selected}")(?=[^>]*selected)[^>]*>`, "i"));
  }
  for (const [name, value] of [["workMode", "remote"], ["seniority", "senior"]]) {
    const input = (filtered.html.match(/<input\b[^>]*>/gi) ?? []).find((item) => item.includes(`name="${name}"`) && item.includes(`value="${value}"`));
    assert.ok(input, `Missing ${name}=${value} filter`);
    assert.match(input, /\bchecked(?:=""|(?=\s|>))/i);
  }
  const removed = new URL(linkTo(filtered.html, /Remote\s*\(remove filter\)/i), base);
  assert.equal(removed.searchParams.get("q"), "Smoke");
  assert.equal(removed.searchParams.get("location"), "anywhere");
  assert.equal(removed.searchParams.get("window"), "any");
  assert.equal(removed.searchParams.get("seniority"), "senior");
  assert.equal(removed.searchParams.has("workMode"), false);
  const sorted = new URL(linkTo(filtered.html, /Most roles/i), base);
  for (const [key, value] of [["q", "Smoke"], ["location", "anywhere"], ["window", "any"], ["workMode", "remote"], ["seniority", "senior"], ["sort", "roles"]]) {
    assert.equal(sorted.searchParams.get(key), value, `Sort lost ${key}`);
  }
  assert.equal(linkTo(filtered.html, /^Reset$/i), "/companies");
  const empty = await getHtml("/companies?q=hireme-no-such-company-947315");
  assert.equal(empty.response.status, 200);
  assert.ok(empty.html.includes("No company matches"), "Missing empty-results message");
  const reset = linkTo(empty.html, /Clear all filters/i);
  assert.equal(reset, "/companies");
  const recovered = await getHtml(reset);
  assert.ok(recovered.html.includes("Smoke Test Company"), "Reset did not recover results");
  const missing = await getHtml("/company/hireme-no-such-company-947315.example");
  assert.equal(missing.response.status, 404);
  const recovery = linkTo(missing.html, /Back to all companies/i);
  assert.equal(recovery, "/companies");
  assert.ok((await getHtml(recovery)).html.includes("Smoke Test Company"), "Company recovery link did not return to results");
  console.log("Passed server-rendered search, filters, sorting, reset and recovery");
  const fundingPage = await fetch(`${base}/company/${fundingRows[0].domain}`);
  const fundingHtml = await fundingPage.text();
  assert.equal(fundingPage.status, 200, "Funded company page failed");
  assert.ok(fundingHtml.includes(`href="${fundingRows[0].sourceUrl.replaceAll("&", "&amp;")}"`), "Funding source link missing from company page");
  console.log("Passed funding import and source link");
} finally {
  if (server && server.exitCode === null) {
    server.kill();
    await new Promise<void>((resolve) => server!.once("exit", () => resolve()));
  }
  await mongo.stop();
}
