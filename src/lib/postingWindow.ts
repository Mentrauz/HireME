import type { Collections } from "../db/client";

/** UTC calendar-day boundary used by the nightly 30-day posting window. */
export function postingCutoff(day: string): Date {
  return new Date(Date.parse(`${day}T00:00:00Z`) - 30 * 24 * 60 * 60 * 1000);
}

export function isRecentPosting(postedOn: string | null, day: string): boolean {
  if (!postedOn || !/^\d{4}-\d{2}-\d{2}$/.test(postedOn)) return false;
  const date = new Date(`${postedOn}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === postedOn &&
    date >= postingCutoff(day) && postedOn <= day;
}

/** Clean the whole collection even when a board is unavailable or no longer configured. */
export async function purgeExpiredJobs(c: Collections, day: string): Promise<number> {
  const result = await c.jobs.deleteMany({ $or: [
    { postedOn: { $lt: postingCutoff(day) } },
    { postedOn: { $gt: new Date(`${day}T00:00:00Z`) } },
    { $expr: { $ne: [{ $type: "$postedOn" }, "date"] } },
  ] });
  return result.deletedCount;
}
