# CLAUDE.md

Only Use Haiku and Sonnet Agents depending on the work requirements.

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

**Rule:** Always refer to this file before processing any request. Update whats new if frontend or workflow related changes are done.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

## What's new
- **2026-12-13** - Workflow: Workable joins the nightly ATS poll through its public published-jobs widget; Abundant, Trail and Lokal have verified current Bengaluru openings on supported public boards.
- **2026-12-13** - Workflow: nightly ATS polling keeps only postings with verified publication dates within the last 30 days, and purges expired or undated stored jobs; new ATS snapshots contain only eligible postings.
- **2026-12-13** - Frontend: text inputs and text areas no longer show an inner focus box; checkboxes, radios, buttons and links keep their focus indicator.
- **2026-12-13** - Frontend: opening a company from search now lists only the roles matching the active filters ("x of y", with a link to show all); a direct visit to a company page still lists every live role.
- **2026-12-13** - Frontend: the filter Apply and Reset buttons stay pinned to the bottom of the viewport over a blurred backdrop while the filter list is on screen, and settle into place at its end.
- **2026-12-13** - Frontend: shared filter scroll areas keep 12px of clear space between option count badges and the scrollbar.
- **2026-12-13** - Frontend: sidebar filter categories show ten rows at a time in accessible, keyboard-focusable scroll areas; company search and salary guidance stay outside their option lists.
- **2026-12-13** - Frontend: select popups close on window resize without a browser error while remaining scrollable internally.
- **2026-12-13** - Frontend: company search filters support advertised salary thresholds based on the stated upper range, with URL-backed selection, chips, counts and undisclosed pay excluded when active.
- **2026-12-13** - Frontend: hiring signal filters cover the last 24 hours, 7 days, 30 days and any time; company search supports multiple searchable company selections with URL-backed chips and counts.
- **2026-12-13** — Frontend: controls and links share a subtle focus-visible indicator without a bright field-wide focus shadow.
- **2026-12-13** — Frontend: the HireME UI uses graphite surface steps, neutral facet counts, static filter links, consistent 8px actions and a responsive filter drawer with aligned mobile controls.


- **2026-12-13** — Frontend: shared Button component supplies rounded styles for site controls.

- **2026-12-13** — Frontend: the selected company sort option uses the bright primary action style.

- **2026-12-13** — Frontend: corrected select indicators, popup placement and field focus outlines.

- **2026-12-13** — Frontend: shared primary, secondary and quiet action styles now cover the homepage, navigation, company cards and details, sort controls, not-found and recovery actions. Search fields and filters also gain styled facets, a clearable query and a custom select popup.

- **2026-12-13** — Frontend: site-wide Lenis smooth scrolling uses its natural animation frame lifecycle and respects reduced motion; decorative animations retain their original timing.

- **2026-12-13** — Workflow: added four Greenhouse companies and recorded a read-only ATS coverage recheck, including the remaining gap to 100, in `seed/BENGALURU-SEED-EVIDENCE.md`.

- **2026-12-13** — Workflow: `seed/companies.json` adds 15 companies with active Bengaluru postings verified on official Greenhouse, Lever or Ashby public boards. Evidence and the point-in-time verification method are recorded in `seed/BENGALURU-SEED-EVIDENCE.md`.

Newest first. Add an entry when the frontend or the workflow changes.

- **2026-12-13** — Workflow: nightly imports curated funding after seeding, and the production smoke checks repeat imports and the company source link using disposable MongoDB.

- **2026-12-13** — Workflow: sample 200 jobs for independent labelling and score saved classifier responses offline with `npm run classifier:eval`; see README for the format.

- **2026-12-13** — Workflow: Type checking generates Next.js route types first, and CI verifies the production build. The disposable local MongoDB tooling and vulnerable transitive dependencies were updated.

- **2026-12-13** — Workflow: nightly refresh reapplies the seed list before polling and reports source-run failures afterward. The report separates verified recent ATS hiring from careers-page changes; rerunning seed refreshes seed-owned fields by normalized domain.

- **2026-12-13** — Workflow: `seed/funding-rounds.json` contains five curated, source-linked funding rounds for seeded companies; validation and usage are documented in `FUNDING.md`.

- **2026-12-13** — Frontend and workflow: company pages show the latest sourced funding round; curated funding JSON can be validated and imported as documented in FUNDING.md.

- **2026-11-22** — Workflow: Tailwind now runs through its standard PostCSS plugin (`postcss.config.mjs`, `@tailwindcss/postcss`) instead of a custom Turbopack loader, so edits to `globals.css` reach a running dev server. Frontend: the company page labels Stage as coming from the seed list until funding rounds are sourced.

- **2026-11-22** — Frontend: Lenis smooth scrolling on every page (`src/components/SmoothScroll.tsx`, mounted in `layout.tsx`; off under reduced motion; in-page links offset by the header). The native page scrollbar is replaced by a floating thumb (`src/components/Scrollbar.tsx`, styles under `.scrollbar` in `globals.css`) that shows while scrolling or near the right edge, and can be dragged.

- **2026-11-22** — Frontend, dark redesign:
  - The site is dark only (tokens in `src/app/globals.css`).
  - `/` is a new landing page built on live index data.
  - The search moved from `/` to `/companies` and has a hero band.
  - `GlyphField` is the animated dot backdrop; the header and footer are in `SiteHeader.tsx`.

- **2026-11-22** — Frontend:
  - `/` is now a company search. The search bar holds keyword, location (Bengaluru or any) and hiring window. The left column filters by work mode, level, role family, stack and founding roles, each option with a live role count. Results are company cards listing their matching roles.
  - New `/company/[domain]` page lists every live role, each linked to its posting.
  - Filters live in the URL (`src/lib/filters.ts`).
  - Product context is in `PRODUCT.md`, and the visual system in `DESIGN.md`.
- **2026-11-22** — Workflow: Keka is a fourth job board. A Keka `atsSlug` is `<subdomain>/<board id>`; the board id is the GUID on `https://<subdomain>.keka.com/careers/`. Frontend: cards can show "Keka board" as the source.
- **2026-11-22** — Workflow: `npm run classify` (Gemini fills role family, seniority, work mode, hub, pay, equity and stack on each job; every claim must quote the posting). Nightly GitHub Actions run (`.github/workflows/nightly.yml`) and CI (`ci.yml`). The Gemini key is read from `GEMINI_API_KEY`.
- **2026-11-21** — Stack set to Next.js (App Router), TypeScript and MongoDB. Workflow: `npm run db:local`, `seed`, `poll:ats`, `poll:careers`, `report`, `probe`. Frontend: home page lists companies with a hiring signal in the last 30 days.
