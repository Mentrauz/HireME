import type { Collections } from "../db/client";
import type { AtsProvider, Stage } from "../db/schema";

export interface SeedCompany {
  name: string;
  domain: string;
  atsProvider?: AtsProvider;
  atsSlug?: string;
  careersUrl?: string;
  stage?: Stage;
  cohort?: string;
  seedSourceUrl?: string;
}

const seedFields = ["name", "atsProvider", "atsSlug", "careersUrl", "stage", "cohort", "seedSourceUrl"] as const;

export async function applySeed(c: Collections, rows: SeedCompany[], now = new Date()) {
  const domains = new Set<string>();
  for (const row of rows) {
    const domain = row.domain.toLowerCase();
    if (!row.name || !domain) throw new Error(`seed row needs name and domain: ${JSON.stringify(row)}`);
    if (domains.has(domain)) throw new Error(`duplicate seed domain: ${domain}`);
    domains.add(domain);
  }

  return c.companies.bulkWrite(rows.map(({ domain, ...fields }) => ({
    updateOne: {
      filter: { domain: domain.toLowerCase() },
      update: {
        $set: { ...fields, updatedAt: now },
        $unset: Object.fromEntries(seedFields.filter((field) => !(field in fields)).map((field) => [field, ""])),
        $setOnInsert: { officeStatus: "unknown" as const, claimedByFounder: false, createdAt: now },
      },
      upsert: true,
    },
  })));
}
