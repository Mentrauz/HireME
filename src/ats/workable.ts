import type { AtsAdapter, NormalizedJob } from "./types";
import { htmlToText, isoDay, str } from "./text";

// Workable documents this unauthenticated widget feed for published jobs on
// custom careers pages. `published_on` is the board's publication date.
export const workable: AtsAdapter = {
  url: (slug) => `https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(slug)}?details=true`,
  parse(payload) {
    const jobs = (payload as { jobs?: unknown })?.jobs;
    if (!Array.isArray(jobs)) throw new Error("workable: no jobs array");
    return jobs.map((j: any): NormalizedJob => {
      const locations = Array.isArray(j.locations) ? j.locations.filter((l: any) => l?.hidden !== true) : [];
      const location = locations.length
        ? locations.map((l: any) => [l.city, l.region, l.country].map(str).filter(Boolean).join(", ")).filter(Boolean).join("; ")
        : [j.city, j.state, j.country].map(str).filter(Boolean).join(", ") || null;
      const url = str(j.url) ?? `https://apply.workable.com/j/${encodeURIComponent(String(j.shortcode))}`;
      return {
        source: "workable",
        externalId: String(j.shortcode),
        title: String(j.title).trim(),
        department: str(j.department),
        location,
        workMode: j.telecommuting === true ? "remote" : null,
        description: str(j.description) ? htmlToText(String(j.description)) : null,
        applyUrl: str(j.application_url) ?? url,
        sourceUrl: url,
        postedOn: isoDay(j.published_on),
      };
    });
  },
};
