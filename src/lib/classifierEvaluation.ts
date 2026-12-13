import { createHash } from "node:crypto";
import { BLR_HUBS, WORK_MODES } from "../db/schema";
import { cleanClassification, CLASSIFICATION_SCHEMA, ROLE_FAMILIES, SENIORITIES, type JobText } from "./classifyJob";

export interface EvaluationJob extends JobText { id: string; sourceUrl: string }
export interface EvaluationRow { job: EvaluationJob; label: unknown }
const scalarFields = ["roleFamily", "seniority", "workMode", "officeDaysPerWeek", "blrHub", "isFoundingRole", "ctcMinLpa", "ctcMaxLpa", "equity", "preOffice"] as const;
const allowed: Record<string, readonly string[]> = { roleFamily: ROLE_FAMILIES, seniority: SENIORITIES, workMode: WORK_MODES, blrHub: BLR_HUBS.filter((h) => h !== "Other") };

export function sampleJobs(jobs: EvaluationJob[], seed: string, count = 200): EvaluationRow[] {
  if (!seed || !Number.isInteger(count) || count < 1) throw new Error("A seed and positive sample size are required");
  const ids = new Set<string>();
  for (const job of jobs) {
    if (!job.id || ids.has(job.id) || typeof job.title !== "string" || typeof job.description !== "string" || !job.description.trim() || (job.location !== null && typeof job.location !== "string") || typeof job.sourceUrl !== "string") throw new Error("Invalid job or duplicate job ID");
    ids.add(job.id);
  }
  if (jobs.length < count) throw new Error(`Need ${count} eligible descriptions; found ${jobs.length}`);
  const rank = (id: string) => createHash("sha256").update(JSON.stringify([seed, id])).digest("hex");
  return [...jobs].sort((a, b) => rank(a.id).localeCompare(rank(b.id)) || a.id.localeCompare(b.id)).slice(0, count).map((job) => ({ job, label: null }));
}

function validateLabel(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Every row needs a completed label object");
  const label = value as Record<string, unknown>;
  for (const field of [...scalarFields, "techStack"]) if (!(field in label)) throw new Error(`Missing label field: ${field}`);
  for (const [field, values] of Object.entries(allowed)) {
    if ((field === "roleFamily" || label[field] !== null) && !values.includes(label[field] as string)) throw new Error(`Invalid label: ${field}`);
  }
  for (const field of ["isFoundingRole", "equity", "preOffice"]) if (typeof label[field] !== "boolean") throw new Error(`Invalid label: ${field}`);
  for (const field of ["officeDaysPerWeek", "ctcMinLpa", "ctcMaxLpa"]) if (label[field] !== null && (typeof label[field] !== "number" || !Number.isFinite(label[field]) || (label[field] as number) <= 0)) throw new Error(`Invalid label: ${field}`);
  if (label.officeDaysPerWeek !== null && (label.workMode !== "hybrid" || !Number.isInteger(label.officeDaysPerWeek) || (label.officeDaysPerWeek as number) > 6)) throw new Error("Invalid office days");
  if ((label.ctcMinLpa === null) !== (label.ctcMaxLpa === null) || (label.ctcMinLpa !== null && (label.ctcMaxLpa as number) < (label.ctcMinLpa as number))) throw new Error("Invalid pay range");
  if (!Array.isArray(label.techStack) || !label.techStack.every((s: unknown) => typeof s === "string" && s.trim().length > 0)) throw new Error("Invalid label: techStack");
  return label;
}

export function scoreEvaluation(rows: EvaluationRow[], predictions: { id: string; raw: unknown }[], expected = 200) {
  if (!Array.isArray(rows) || rows.length !== expected || !Array.isArray(predictions) || predictions.length !== expected) throw new Error(`Expected exactly ${expected} labels and predictions`);
  const byId = new Map<string, unknown>();
  for (const p of predictions) {
    if (!p || typeof p.id !== "string" || !p.id || byId.has(p.id) || !p.raw || typeof p.raw !== "object" || Array.isArray(p.raw)) throw new Error("Invalid or duplicate prediction");
    if (CLASSIFICATION_SCHEMA.required.some((field) => !(field in (p.raw as Record<string, unknown>)))) throw new Error("Incomplete raw prediction");
    byId.set(p.id, p.raw);
  }
  const correct = Object.fromEntries(scalarFields.map((field) => [field, 0])) as Record<string, number>;
  let tp = 0, fp = 0, fn = 0, exactStack = 0;
  const ids = new Set<string>();
  for (const row of rows) {
    if (!row?.job?.id || ids.has(row.job.id) || !byId.has(row.job.id) || typeof row.job.title !== "string" || typeof row.job.description !== "string" || (row.job.location !== null && typeof row.job.location !== "string")) throw new Error("Invalid, duplicate or unmatched job");
    ids.add(row.job.id);
    const label = validateLabel(row.label);
    const result = cleanClassification(row.job, byId.get(row.job.id));
    const actual: Record<string, unknown> = { ...result, equity: Boolean(result.equityText), preOffice: Boolean(result.preOfficeEvidence) };
    for (const field of scalarFields) if ((actual[field] ?? null) === label[field]) correct[field]++;
    const norm = (items: string[]) => new Set(items.map((s) => s.trim().toLowerCase()));
    const expectedStack = norm(label.techStack as string[]), predictedStack = norm(result.techStack);
    for (const item of predictedStack) {
      if (expectedStack.has(item)) tp++;
      else fp++;
    }
    for (const item of expectedStack) if (!predictedStack.has(item)) fn++;
    if (expectedStack.size === predictedStack.size && [...expectedStack].every((item) => predictedStack.has(item))) exactStack++;
  }
  return { count: rows.length, fields: Object.fromEntries(scalarFields.map((field) => [field, { correct: correct[field], accuracy: correct[field] / rows.length }])), techStack: { exact: exactStack, exactAccuracy: exactStack / rows.length, truePositive: tp, falsePositive: fp, falseNegative: fn, precision: tp + fp ? tp / (tp + fp) : null, recall: tp + fn ? tp / (tp + fn) : null } };
}
