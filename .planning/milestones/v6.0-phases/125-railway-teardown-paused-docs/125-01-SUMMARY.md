---
phase: 125-railway-teardown-paused-docs
plan: 01
subsystem: infra
tags: [railway, cloud-run, docs, runbook, ci-guards]
requires:
  - phase: 124-roster-actual-positions-badge
    provides: n/a (docs-only plan, no code dependency)
provides:
  - docs/RAILWAY-TEARDOWN.md, the dashboard-plus-gh teardown and restart runbook (OPS-21, OPS-22)
  - Railway reads as paused and Cloud Run as the only live deploy target across ten live docs (OPS-23)
affects: [125-02 operator teardown checkpoint]
status: complete
commits: 3
plan_head_before: 2532de224aae43c8cbd84d8a0da6c450e14003e3
plan_head_after: 1dc4d48db3f76054988f0f8231f0628bae614bc8
actuals:
  tokens: 7440
  tasks: 3
  commits: 3
tech-stack:
  added: []
  patterns: ["paused-note blockquote at the top of each Railway section, procedures left intact"]
key-files:
  created: [docs/RAILWAY-TEARDOWN.md]
  modified:
    - .github/workflows/ci-railway.yml
    - README.md
    - docs/RAILWAY-SETUP.md
    - CLAUDE.md
    - .planning/PROJECT.md
    - docs/DB-MIGRATION.md
    - docs/CLOUDFLARE-R2-SETUP.md
    - frontend/README.md
    - backend/README.md
key-decisions:
  - "No teardown script and no test (D-01, D-02): dashboard delete behind Railway's type-the-name prompt, then one gh secret delete RAILWAY_TOKEN"
  - "ci-railway.yml gets a comment header only; name, triggers, jobs and steps stay byte-identical (D-05)"
requirements-completed: [OPS-21, OPS-22, OPS-23]
---

# Phase 125 Plan 01: Railway Teardown Runbook and Paused Docs Summary

A script-free Railway teardown runbook (dashboard project delete, `gh secret delete RAILWAY_TOKEN`, plan to $0, DNS cleanup with a Cloud Run keep-check, restart path), plus paused wording in ten live files with every Railway artifact left in place.

## Accomplishments

- **Task 1 (tracer), `f15e59de`:** wrote `docs/RAILWAY-TEARDOWN.md` with the seven required headings, each step ending in a check; added the seven-line PAUSED header (E1) to `ci-railway.yml`; replaced the README Railway section with the paused section (E2). Guards green on the committed HEAD.
- **Task 2, `599ae647`:** README badge removed and lines 29/139/158/162/164 reworded (E3 to E7); RAILWAY-SETUP paused banner at lines 3-7 (E8); CLAUDE.md `**Deploy:**` bullet, test-frontend gating clause and Railway frontend-port line (E9 to E11, numstat `3 2`); PROJECT.md Railway-off bullet corrected (E12).
- **Task 3, `1dc4d48d`:** paused notes and corrected intro lines in DB-MIGRATION, CLOUDFLARE-R2-SETUP, frontend/README and backend/README (E13 to E24c); all headings unchanged.

## Gates

Task 1 (after commit `f15e59de`):
- Runbook/header/README checks: `TRACER_DOCS_OK`
- `failsafe-binding`: `Results: 31 passed, 0 failed`; `ci-wiring`: `Results: 41 passed, 0 failed`; `CI_GUARDS_OK`
- Clean-worktree doc-links: `PASS: all 128 checkable cited paths resolve`, `Results: 6 passed, 0 failed`, `DOCLINKS_OK`

Task 2 (after commit `599ae647`):
- `PAUSED_WORDING_OK`
- `seed-demo`: `Results: 55 passed, 0 failed`; `archive-policy`: `Results: 11 passed, 0 failed`; `README_CLAUDE_GUARDS_OK`
- Clean-worktree doc-links: 128 checkable paths, `Results: 6 passed, 0 failed`, `DOCLINKS_OK`

Task 3 (after commit `1dc4d48d`):
- `OTHER_DOCS_OK` (numstats `6 2`, `8 4`, `3 1`, `4 2`; headings unchanged)
- `identity-scrub`: `Results: 45 passed, 0 failed`; `IDENTITY_SCRUB_OK`
- Frontend gate: `npm run lint`, `npm run build` and `npm run test -- --no-file-parallelism` all exit 0; `Test Files 50 passed (50)`, `Tests 652 passed (652)`
- Clean-worktree doc-links: 128 checkable paths, `Results: 6 passed, 0 failed`, `DOCLINKS_OK`

## Scope

`git diff --numstat 0b5a7ac6bfda553b46a11ce7b719d81b0f72f54a HEAD -- . ':(exclude).planning'`:

```
7	0	.github/workflows/ci-railway.yml
3	2	CLAUDE.md
9	15	README.md
4	2	backend/README.md
8	4	docs/CLOUDFLARE-R2-SETUP.md
6	2	docs/DB-MIGRATION.md
5	0	docs/RAILWAY-SETUP.md
89	0	docs/RAILWAY-TEARDOWN.md
3	1	frontend/README.md
```

Exactly the nine non-planning files in `files_modified`. No script, test, guard or CI step was added (D-01, D-02), `ci-cloudrun.yml` is untouched, and no Railway artifact was deleted or moved.

## Notes

1. Discretion choice: the RAILWAY-SETUP banner does not mention the architecture diagram. The README paused section and the runbook's Restart section do.
2. Two items were added beyond D-03's list: step 0's record-the-domains pre-flight (D-04 needs it, because the dashboard stops showing the domains once the project is deleted), and step 2's removal of the Railway GitHub App's repository access.
3. The planning-time baseline commit `0b5a7ac6` is the diff base for all byte-identity checks; the only commits between it and this plan's start touched `.planning/` only.

## Deviations from Plan

None - plan executed exactly as written. `gh secret delete` and every other live-account action were deliberately not run (that is plan 125-02's operator checkpoint).

## Known Stubs

None.

## Threat Flags

None. Docs and a comment block only; no new endpoint, auth path, file access or schema change. T-125-01 to T-125-04 mitigations verified by the gates above.

## UAT view path

Open `docs/RAILWAY-TEARDOWN.md` on GitHub or locally and read it top to bottom. Then open `README.md` at `## Railway (paused)` and follow both links.

## Self-Check: PASSED

- FOUND: docs/RAILWAY-TEARDOWN.md
- FOUND commits: f15e59de, 599ae647, 1dc4d48d (all ancestors of HEAD)
