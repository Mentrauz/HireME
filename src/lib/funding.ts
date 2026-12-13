import { ROUND_TYPES, type RoundType } from "../db/schema";
import type { Collections } from "../db/client";

export interface FundingInput {
  domain: string;
  roundType: RoundType;
  announcedOn: string;
  sourceType: string;
  sourceUrl: string;
  amountUsd?: number;
  investors: string[];
  leadInvestor?: string;
}

export function validateFunding(input: unknown): FundingInput[] {
  if (!Array.isArray(input)) throw new Error("Funding input must be an array");
  const keys = new Set<string>();
  return input.map((value, index) => {
    const fail = (message: string): never => { throw new Error(`Row ${index + 1}: ${message}`); };
    if (!value || typeof value !== "object" || Array.isArray(value)) return fail("expected an object");
    const r = value as Record<string, unknown>;
    const str = (v: unknown) => typeof v === "string" && v.trim().length > 0;
    if (!str(r.domain) || !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(r.domain as string)) return fail("invalid company domain");
    if (!ROUND_TYPES.includes(r.roundType as RoundType)) return fail("invalid round type");
    if (typeof r.announcedOn !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.announcedOn) || Number.isNaN(Date.parse(r.announcedOn)) || new Date(r.announcedOn).toISOString().slice(0, 10) !== r.announcedOn) return fail("invalid announcement date");
    if (!str(r.sourceType)) return fail("sourceType is required");
    if (!str(r.sourceUrl)) return fail("sourceUrl is required");
    let url: URL;
    try { url = new URL(r.sourceUrl as string); } catch { return fail("invalid source URL"); }
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return fail("source URL must be HTTP(S)");
    if (r.amountUsd !== undefined && (typeof r.amountUsd !== "number" || !Number.isFinite(r.amountUsd) || r.amountUsd <= 0)) return fail("amountUsd must be positive");
    if (!Array.isArray(r.investors) || !r.investors.every(str)) return fail("investors must be an array of names");
    if (r.leadInvestor !== undefined && !str(r.leadInvestor)) return fail("invalid leadInvestor");
    const domain = (r.domain as string).toLowerCase();
    const sourceUrl = url.href;
    const key = `${domain}\n${sourceUrl}`;
    if (keys.has(key)) return fail("duplicate company and source URL");
    keys.add(key);
    return { domain, roundType: r.roundType as RoundType, announcedOn: r.announcedOn, sourceType: (r.sourceType as string).trim(), sourceUrl, amountUsd: r.amountUsd as number | undefined, investors: (r.investors as string[]).map((s) => s.trim()), leadInvestor: typeof r.leadInvestor === "string" ? r.leadInvestor.trim() : undefined };
  });
}

export async function importFunding(rows: FundingInput[], c: Pick<Collections, "companies" | "fundingRounds">) {
  const companies = await c.companies.find({ domain: { $in: rows.map((r) => r.domain) } }).toArray();
  const ids = new Map(companies.map((company) => [company.domain, company._id]));
  const missing = [...new Set(rows.map((r) => r.domain).filter((domain) => !ids.has(domain)))];
  if (missing.length) throw new Error(`Unknown company domains: ${missing.join(", ")}`);
  await c.fundingRounds.createIndex({ companyId: 1, sourceUrl: 1 }, { unique: true });
  for (const row of rows) {
    const { domain, announcedOn, amountUsd, leadInvestor, ...facts } = row;
    const companyId = ids.get(domain)!;
    await c.fundingRounds.updateOne({ companyId, sourceUrl: facts.sourceUrl }, {
      $set: { ...facts, ...(amountUsd !== undefined ? { amountUsd } : {}), ...(leadInvestor !== undefined ? { leadInvestor } : {}), announcedOn: new Date(`${announcedOn}T00:00:00Z`), seenAt: new Date() },
      $setOnInsert: { companyId },
      ...(row.amountUsd === undefined || row.leadInvestor === undefined ? { $unset: { ...(row.amountUsd === undefined ? { amountUsd: "" } : {}), ...(row.leadInvestor === undefined ? { leadInvestor: "" } : {}) } } : {}),
    }, { upsert: true });
  }
}
