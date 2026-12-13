import { describe, expect, it } from "vitest";
import { adapters } from "../src/ats";
import { recentAtsSnapshot } from "../src/lib/atsSnapshot";

const day = "2026-11-21";

describe("ATS snapshots", () => {
  it.each([
    ["greenhouse", "first_published"],
    ["ashby", "publishedAt"],
    ["workable", "published_on"],
    ["lever", "createdAt"],
    ["keka", "publishedOn"],
  ] as const)("keeps only recent dated %s records in a replayable response", (provider, dateField) => {
    const rows = ["2026-10-22", "2026-10-21", null].map((date, id) => ({
      id, shortcode: String(id), title: "Role", text: "Role", absolute_url: "https://example.test", hostedUrl: "https://example.test", jobUrl: "https://example.test", [dateField]: date,
    }));
    const payload = provider === "greenhouse" || provider === "ashby" || provider === "workable" ? { jobs: rows, marker: "preserved" } : rows;
    const snapshot = recentAtsSnapshot(provider, payload, "example/board", day);
    expect(adapters[provider].parse(snapshot, "example/board").map((job) => job.externalId)).toEqual(["0"]);
    if (!Array.isArray(snapshot)) expect(snapshot).toMatchObject({ marker: "preserved" });
  });
});
