import { MongoClient, ObjectId } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { closeMongo, collections } from "../src/db/client";
import type { SearchFilters } from "../src/lib/filters";

let server: MongoMemoryServer;
let client: MongoClient;
let db: ReturnType<typeof collections>;
let searchCompanies: typeof import("../src/lib/queries")["searchCompanies"];

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  process.env.MONGODB_URI = server.getUri("hireme");
  client = await new MongoClient(server.getUri("hireme")).connect();
  db = collections(client.db("hireme"));
  ({ searchCompanies } = await import("../src/lib/queries"));
});

afterAll(async () => {
  await closeMongo();
  await client.close();
  await server.stop();
  delete process.env.MONGODB_URI;
});

beforeEach(async () => {
  await Promise.all([db.companies.deleteMany({}), db.jobs.deleteMany({})]);
  const now = Date.now();
  const ages = [12, 3 * 24, 15 * 24, 40 * 24];
  for (const [index, hours] of ages.entries()) {
    const companyId = new ObjectId();
    const domain = `${String.fromCharCode(97 + index)}.test`;
    await db.companies.insertOne({
      _id: companyId,
      name: `Company ${index}`,
      domain,
      officeStatus: "unknown",
      claimedByFounder: false,
      lastHiringSignalAt: new Date(now - hours * 3_600_000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await db.jobs.insertOne({
      _id: new ObjectId(), companyId, source: "ashby", externalId: `role-${index}`, title: `Role ${index}`,
      department: null, location: "Bengaluru", workMode: null, description: null, descriptionHash: null,
      applyUrl: null, sourceUrl: `https://example.test/${index}`, postedOn: new Date(), firstSeenOn: new Date(),
      lastSeenOn: new Date(), isActive: true, isGhostFlag: false,
      ...(index === 0 ? { ctcMinLpa: 8, ctcMaxLpa: 12 } : index === 1 ? { ctcMinLpa: 20, ctcMaxLpa: 25 } : index === 2 ? { ctcMinLpa: 30, ctcMaxLpa: 45 } : {}),
    });
  }
});

const filters = (window: SearchFilters["window"], company: string[] = []): SearchFilters => ({
  q: "", location: "anywhere", window, company, workMode: [], seniority: [], roleFamily: [], stack: [], salaryMin: null, founding: false, sort: "recent",
});

describe("searchCompanies hiring windows and company facet", () => {
  it("applies timestamp cutoffs to company and role counts", async () => {
    for (const [window, count] of [["24h", 1], ["7d", 2], ["30d", 3], ["any", 4]] as const) {
      const result = await searchCompanies(filters(window));
      expect(result.companies).toHaveLength(count);
      expect(result.matchingRoles).toBe(count);
    }
  });

  it("supports multiple selected companies while keeping unselected company options available", async () => {
    const result = await searchCompanies(filters("any", ["a.test", "c.test"]));
    expect(result.companies.map((company) => company.domain).sort()).toEqual(["a.test", "c.test"]);
    expect(result.matchingRoles).toBe(2);
    expect(result.facets.company).toHaveLength(4);
  });

  it("matches when an advertised upper bound reaches the salary threshold and excludes undisclosed pay", async () => {
    const result = await searchCompanies({ ...filters("any"), salaryMin: 30 });
    expect(result.companies.map((company) => company.domain)).toEqual(["c.test"]);
    expect(result.matchingRoles).toBe(1);
    expect(result.facets.salary).toEqual({ 10: 3, 20: 2, 30: 1, 50: 0 });
  });
});
