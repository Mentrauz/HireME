import { describe, expect, it } from "vitest";
import { parseFilters, searchHref, usesClassifierFields } from "../src/lib/filters";

describe("parseFilters", () => {
  it("defaults to Bengaluru roles from companies hiring in the last 30 days", () => {
    expect(parseFilters({})).toEqual({
      q: "",
      location: "bengaluru",
      window: "30d",
      company: [],
      workMode: [],
      seniority: [],
      roleFamily: [],
      stack: [],
      salaryMin: null,
      founding: false,
      sort: "recent",
    });
  });

  it("keeps known values, drops unknown and repeated ones", () => {
    const f = parseFilters({
      q: "  platform  ",
      workMode: ["remote", "remote", "moon"],
      seniority: "senior",
      roleFamily: ["ai_ml", "sales"],
      stack: ["Go", " ", "Go"],
      founding: "1",
      location: "anywhere",
      window: "any",
      company: [],
      sort: "roles",
    });
    expect(f).toMatchObject({
      q: "platform",
      workMode: ["remote"],
      seniority: ["senior"],
      roleFamily: ["ai_ml"],
      stack: ["Go"],
      salaryMin: null,
      founding: true,
      location: "anywhere",
      window: "any",
      sort: "roles",
    });
  });
});

describe("searchHref", () => {
  it("leaves defaults out of the URL", () => {
    expect(searchHref(parseFilters({}))).toBe("/companies");
  });

  it("round-trips through parseFilters", () => {
    const f = parseFilters({ q: "data", workMode: ["remote", "hybrid"], stack: "Python", sort: "roles" });
    const href = searchHref(f);
    expect(href).toBe("/companies?q=data&workMode=remote&workMode=hybrid&stack=Python&sort=roles");
    const params = new URLSearchParams(href.split("?")[1]);
    const back = parseFilters(Object.fromEntries([...new Set(params.keys())].map((k) => [k, params.getAll(k)])));
    expect(back).toEqual(f);
  });

  it("removes one value without touching the rest", () => {
    const f = parseFilters({ workMode: ["remote", "hybrid"] });
    expect(searchHref(f, { workMode: ["hybrid"] })).toBe("/companies?workMode=hybrid");
  });

  it("supports recent hiring windows and repeated company selections", () => {
    const f = parseFilters({ window: "24h", company: ["Example.com", "other.io", "Example.com", "bad domain"] });
    expect(f.window).toBe("24h");
    expect(f.company).toEqual(["example.com", "other.io"]);
    expect(searchHref(f)).toBe("/companies?window=24h&company=example.com&company=other.io");
    expect(parseFilters({ window: "7d" }).window).toBe("7d");
    expect(parseFilters({ window: "30d" }).window).toBe("30d");
  });

  it("accepts only advertised salary thresholds", () => {
    expect(parseFilters({ salaryMin: "30" }).salaryMin).toBe(30);
    expect(parseFilters({ salaryMin: "15" }).salaryMin).toBeNull();
    expect(searchHref(parseFilters({ salaryMin: "50" }))).toBe("/companies?salaryMin=50");
    expect(searchHref(parseFilters({ salaryMin: "50" }), { salaryMin: null })).toBe("/companies");
    expect(usesClassifierFields(parseFilters({ salaryMin: "10" }))).toBe(true);
  });

});

describe("usesClassifierFields", () => {
  it("is false for keyword and location only", () => {
    expect(usesClassifierFields(parseFilters({ q: "x", location: "anywhere" }))).toBe(false);
    expect(usesClassifierFields(parseFilters({ founding: "1" }))).toBe(true);
  });
});
