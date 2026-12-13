# HireME (currently Limited to BLR)

Which Bengaluru startups are hiring right now. The plan is in [PLAN.md](PLAN.md); the research behind it is in [RESEARCH.md](RESEARCH.md).

Next.js (App Router), TypeScript and MongoDB. The web app and the daily workers share `src/db` and `src/lib`.

## Run it locally

```sh
npm install
npm run db:local      # terminal 1: a local mongod, data in ./.data/mongo
npm run seed          # terminal 2: load seed/companies.json
npm run poll:ats      # pull every company's job board
npm run poll:careers  # check careers pages for companies with no board
npm run classify      # extract work mode, role family, stack and pay with Gemini (needs GEMINI_API_KEY)
npm run report        # progress against the Phase 1 gate
npm run dev           # the site, at http://localhost:3000
```

To use another database, copy `.env.example` to `.env` and set `MONGODB_URI`.

## Adding companies

Each entry in `seed/companies.json` needs a `name`, a `domain`, and either an `atsProvider` with its `atsSlug`, or `"atsProvider": "careers_page"` with a `careersUrl`.

To find which board a company uses, try likely slugs:

```sh
npm run probe -- sarvam composio
```

It prints one line per board that answers, with how many postings are in India and in Bengaluru. A slug with no Indian postings usually belongs to a different company of the same name.

## Layout

| Path | What |
|---|---|
| `src/app` | The Next.js site |
| `src/db` | Collection types, connection, indexes |
| `src/ats` | One adapter per job board, each turning a raw response into the same job shape |
| `src/lib` | HTTP rules, raw-response store, job reconciliation, read queries |
| `src/workers` | The daily jobs, run with `npm run …` |
| `seed` | The hand-built company list |
| `tests` | `npm test` |

## Nightly run

`.github/workflows/nightly.yml` applies `seed/companies.json`, runs both pollers and the classifier, then prints a report every day at 02:00 IST. It needs three repository secrets (Settings → Secrets and variables → Actions): `MONGODB_URI`, `GEMINI_API_KEY` and `CONTACT_EMAIL`. Atlas must also accept connections from GitHub's runners, whose addresses change, so its network access list has to allow `0.0.0.0/0`. Seed refresh updates seed-owned fields by normalized domain and removes seed-owned values omitted from a later row while preserving collected data. Source run errors are retained in MongoDB and printed by `npm run report`.

ATS polling keeps postings with a verified publication date within 30 UTC calendar days (including the cutoff day). It removes older, future-dated and undated jobs from MongoDB, including when a board cannot be fetched. New ATS snapshots retain the provider response shape but exclude those postings; earlier snapshots are unchanged. Careers-page HTML snapshots are separate.

The report counts unique companies with recent ATS-confirmed hiring separately from careers-page text changes. Careers-page changes do not count toward the 100-company verified-hiring gate.

## Checks

```sh
npm run typecheck && npm run lint && npm test && npm run build
```

## Classifier evaluation

Phase 1 requires 200 independently hand-labelled descriptions. The evaluation tooling does not make model calls or supply labels. Snapshot a reproducible sample of 200 active, nonempty descriptions from MongoDB with a fixed seed (the database is read only):

```sh
npm run classifier:eval -- sample phase1-2026-12-13 .data/classifier-labels.json
```

The command fails if there are fewer than 200 descriptions or the output file exists. Sampling ranks IDs by SHA-256 of the seed and ID; it is reproducible for the same database snapshot, not after the eligible population changes. Keep the generated file as the frozen evaluation set. Descriptions may contain third-party content; store it appropriately. Label independently without looking at model predictions. Replace each `label: null` with all fields below; use `null` for an unknown optional value, `false` when the posting does not establish a boolean, and an empty array for no stack. A single stated salary should be both minimum and maximum, in annual LPA.

```json
{"roleFamily":"engineering","seniority":null,"workMode":null,"officeDaysPerWeek":null,"blrHub":null,"isFoundingRole":false,"ctcMinLpa":null,"ctcMaxLpa":null,"equity":false,"preOffice":false,"techStack":[]}
```

Use the values in `src/lib/classifyJob.ts` and `src/db/schema.ts`; `blrHub` excludes `Other`. `equity` means role-specific equity beyond a bare benefits-list mention; `preOffice` means explicit no-office, flat, apartment, or hacker-house evidence. Follow the classifier schema for the remaining fields. These example values illustrate the format and are not labels for any job.

Separately obtain and save one raw model response per frozen job as a JSON array of `{"id":"<job id>","raw":{...}}`. Each `raw` must be the model's JSON response to `classificationPrompt(job)` using `CLASSIFICATION_SCHEMA`, before `cleanClassification`; record model/version and run details separately. Do not use stored job fields as predictions: board-provided work modes can override model output. Obtaining predictions may incur costs and is a separate, deliberate step. Then run the offline scorer:

```sh
npm run classifier:eval -- score .data/classifier-labels.json .data/classifier-predictions.json > .data/classifier-report.json
```

It requires exactly 200 complete labels and matching unique prediction IDs, applies the production cleaning function, and reports exact per-field accuracy (including nulls), plus case-insensitive exact-set accuracy and micro precision/recall for stack. Equity and pre-office are scored as presence rather than exact quote matching. Null precision or recall means its denominator is zero. Accuracy includes absent values and can mask weak positive detection; inspect mismatches and class distribution before deciding whether the model is adequate. The plan defines no numerical pass threshold, so this report does not declare a pass or mark the evaluation complete.
