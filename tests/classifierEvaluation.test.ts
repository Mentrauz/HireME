import { describe, expect, it } from "vitest";
import { sampleJobs, scoreEvaluation, type EvaluationJob } from "../src/lib/classifierEvaluation";

const job = (id: string): EvaluationJob => ({ id, title: "Engineer", location: null, description: "Remote role using TypeScript.", sourceUrl: "https://example.com/" + id });
const label = { roleFamily: "engineering", seniority: null, workMode: "remote", officeDaysPerWeek: null, blrHub: null, isFoundingRole: false, ctcMinLpa: null, ctcMaxLpa: null, equity: false, preOffice: false, techStack: ["typescript", "Rust"] };
const raw = { seniority: null, officeDaysPerWeek: null, blrHub: null, ctcMinLpa: null, ctcMaxLpa: null, payEvidence: null, equityText: null, preOfficeEvidence: null, roleFamily: "engineering", workMode: "remote", workModeEvidence: "Remote role", isFoundingRole: false, techStack: ["TypeScript", "Python"] };

describe("classifier evaluation", () => {
  it("samples deterministically regardless of input order and leaves labels blank", () => {
    const jobs = Array.from({ length: 210 }, (_, i) => job(String(i)));
    expect(sampleJobs(jobs, "seed")).toEqual(sampleJobs(jobs.reverse(), "seed"));
    expect(sampleJobs(jobs, "seed")).toHaveLength(200);
    expect(sampleJobs(jobs, "seed")[0].label).toBeNull();
    expect(() => sampleJobs([job("1")], "seed")).toThrow("Need 200");
    expect(() => sampleJobs([job("1"), job("1")], "seed", 1)).toThrow("duplicate");
  });
  it("scores cleaned predictions and reports stack precision and recall", () => {
    const report = scoreEvaluation([{ job: job("1"), label }], [{ id: "1", raw }], 1);
    expect(report.fields.workMode.accuracy).toBe(1);
    expect(report.techStack).toMatchObject({ truePositive: 1, falsePositive: 0, falseNegative: 1, precision: 1, recall: 0.5 });
    expect(scoreEvaluation([{ job: job("1"), label }], [{ id: "1", raw: { ...raw, workModeEvidence: "invented" } }], 1).fields.workMode.accuracy).toBe(0);
  });
  it("rejects incomplete labels and mismatched or duplicate predictions", () => {
    expect(() => scoreEvaluation([{ job: job("1"), label: null }], [{ id: "1", raw }], 1)).toThrow("label");
    expect(() => scoreEvaluation([{ job: job("1"), label }], [{ id: "2", raw }], 1)).toThrow("unmatched");
    expect(() => scoreEvaluation([{ job: job("1"), label }, { job: job("2"), label }], [{ id: "1", raw }, { id: "1", raw }], 2)).toThrow("duplicate");
  });
});
