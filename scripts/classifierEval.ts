import { readFile, writeFile } from "node:fs/promises";
import { closeMongo, getCollections } from "../src/db/client";
import { sampleJobs, scoreEvaluation, type EvaluationJob } from "../src/lib/classifierEvaluation";

const [command, first, second] = process.argv.slice(2);
try {
  if (command === "sample" && first && second) {
    let jobs: EvaluationJob[];
    try {
      const c = await getCollections();
      const records = await c.jobs.find({ isActive: true, description: { $type: "string", $ne: "" } }).project({ title: 1, location: 1, description: 1, sourceUrl: 1 }).toArray();
      jobs = records.map((j) => ({ id: j._id.toHexString(), title: j.title, location: j.location, description: j.description!, sourceUrl: j.sourceUrl })).filter((j) => j.description.trim());
    } finally { await closeMongo(); }
    const rows = sampleJobs(jobs, first);
    await writeFile(second, JSON.stringify(rows, null, 2) + "\n", { flag: "wx" });
    console.log(`Wrote ${rows.length} blank labels to ${second}`);
  } else if (command === "score" && first && second) {
    const rows = JSON.parse(await readFile(first, "utf8"));
    const predictions = JSON.parse(await readFile(second, "utf8"));
    console.log(JSON.stringify(scoreEvaluation(rows, predictions), null, 2));
  } else throw new Error("Usage: classifier-eval sample <seed> <output.json> | score <labels.json> <predictions.json>");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
