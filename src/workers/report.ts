// Prints where the index stands against the Phase 1 gate in PLAN.md §4.
import { closeMongo, getCollections } from "../db/client";

const c = await getCollections();
const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

const [companies, verifiedHiring, careerChanges, liveJobs, lastRuns] = await Promise.all([
  c.companies.countDocuments(),
  c.companies.find({ lastVerifiedHiringSignalAt: { $gte: cutoff } }).sort({ lastVerifiedHiringSignalAt: -1 }).toArray(),
  c.signals.aggregate([
    { $match: { kind: "careers_page_changed", observedOn: { $gte: cutoff } } },
    { $group: { _id: "$companyId" } },
    { $count: "companies" },
  ]).toArray(),
  c.jobs.countDocuments({ isActive: true }),
  c.sourceRuns.find().sort({ startedAt: -1 }).limit(5).toArray(),
]);

console.log(`companies: ${companies}`);
console.log(`with a verified recent ATS hiring signal in the last 30 days: ${verifiedHiring.length} unique companies (gate: 100)`);
console.log(`with a careers-page change in the last 30 days: ${careerChanges[0]?.companies ?? 0} unique companies (tracked separately; not a verified hiring signal)`);
console.log(`live jobs: ${liveJobs}`);
for (const co of verifiedHiring) console.log(`  ${co.lastVerifiedHiringSignalAt!.toISOString().slice(0, 10)}  ${co.name}`);
console.log("recent runs:");
for (const run of lastRuns) {
  console.log(`  ${run.startedAt.toISOString()}  ${run.source}  seen=${run.recordsSeen}  failed=${run.errors.length}${run.finishedAt ? "" : "  (did not finish)"}`);
  for (const error of run.errors) console.log(`    ${error.target}: ${error.message}`);
}
await closeMongo();
