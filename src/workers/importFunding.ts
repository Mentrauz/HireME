import { readFile } from "node:fs/promises";
import { closeMongo, getCollections } from "../db/client";
import { importFunding, validateFunding } from "../lib/funding";

const file = process.argv[2];
if (!file) throw new Error("Usage: npm run import:funding -- <file.json> [--validate-only]");
const rows = validateFunding(JSON.parse(await readFile(file, "utf8")));
if (process.argv.includes("--validate-only")) {
  console.log(`Validated ${rows.length} funding rows; no database connection made.`);
} else {
  try {
    await importFunding(rows, await getCollections());
    console.log(`Imported ${rows.length} funding rows.`);
  } finally {
    await closeMongo();
  }
}
