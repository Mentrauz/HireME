import { MongoClient } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { collections, ensureIndexes, type Collections } from "../src/db/client";
import { applySeed } from "../src/lib/seedCompanies";

let server: MongoMemoryServer;
let client: MongoClient;
let c: Collections;

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  client = await new MongoClient(server.getUri()).connect();
  c = collections(client.db("test"));
  await ensureIndexes(c);
});

afterAll(async () => {
  await client.close();
  await server.stop();
});

beforeEach(async () => {
  await c.companies.deleteMany({});
});

describe("applySeed", () => {
  it("updates seed fields idempotently, clears removed seed fields, and preserves collected data", async () => {
    await applySeed(c, [{ name: "Acme", domain: "ACME.test", atsProvider: "ashby", atsSlug: "acme" }]);
    const first = await c.companies.findOne({ domain: "acme.test" });
    await c.companies.updateOne({ domain: "acme.test" }, { $set: { lastHiringSignalAt: new Date("2026-11-01"), cohort: "old" } });

    const now = new Date("2026-12-13");
    const result = await applySeed(c, [{ name: "Acme Updated", domain: "acme.test" }], now);
    const company = await c.companies.findOne({ domain: "acme.test" });

    expect(result.upsertedCount).toBe(0);
    expect(company?.name).toBe("Acme Updated");
    expect(company?.atsProvider).toBeUndefined();
    expect(company?.atsSlug).toBeUndefined();
    expect(company?.cohort).toBeUndefined();
    expect(company?.lastHiringSignalAt).toEqual(new Date("2026-11-01"));
    expect(company?._id).toEqual(first?._id);
    expect(await c.companies.countDocuments()).toBe(1);
  });

  it("rejects duplicate normalized domains before writing", async () => {
    await expect(applySeed(c, [
      { name: "One", domain: "acme.test" },
      { name: "Two", domain: "ACME.test" },
    ])).rejects.toThrow("duplicate seed domain");
    expect(await c.companies.countDocuments()).toBe(0);
  });
});
