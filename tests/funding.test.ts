import { describe, expect, it } from "vitest";
import { ObjectId } from "mongodb";
import { importFunding, validateFunding } from "../src/lib/funding";
import type { Collections } from "../src/db/client";

const valid = { domain: "example.com", roundType: "seed", announcedOn: "2025-01-15", sourceType: "Example publication", sourceUrl: "https://example.org/article", investors: [] };

describe("funding import", () => {
  it("rejects invalid and duplicate rows before import", () => {
    for (const patch of [{ sourceUrl: "javascript:alert(1)" }, { announcedOn: "2025-02-30" }, { amountUsd: -1 }, { roundType: "made_up" }, { investors: [""] }]) {
      expect(() => validateFunding([{ ...valid, ...patch }])).toThrow();
    }
    expect(() => validateFunding([valid, valid])).toThrow(/duplicate/);
  });

  it("upserts the same source once and applies corrections", async () => {
    const id = new ObjectId();
    const records = new Map<string, Record<string, unknown>>();
    const c = {
      companies: { find: () => ({ toArray: async () => [{ domain: "example.com", _id: id }] }) },
      fundingRounds: {
        createIndex: async () => "index",
        updateOne: async (filter: { sourceUrl: string }, update: { $set: Record<string, unknown>; $unset?: Record<string, unknown> }) => {
          const row = { ...records.get(filter.sourceUrl), ...update.$set };
          for (const key of Object.keys(update.$unset ?? {})) delete row[key];
          records.set(filter.sourceUrl, row);
        },
      },
    } as unknown as Pick<Collections, "companies" | "fundingRounds">;
    await importFunding(validateFunding([{ ...valid, amountUsd: 100, leadInvestor: "Investor" }]), c);
    await importFunding(validateFunding([valid]), c);
    expect(records.size).toBe(1);
    expect(records.get(valid.sourceUrl)).not.toHaveProperty("amountUsd");
    expect(records.get(valid.sourceUrl)).not.toHaveProperty("leadInvestor");
    await expect(importFunding(validateFunding([{ ...valid, domain: "missing.com" }]), c)).rejects.toThrow(/Unknown company/);
    expect(records.size).toBe(1);
  });
});
