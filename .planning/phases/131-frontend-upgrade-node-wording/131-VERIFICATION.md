---
phase: 131-frontend-upgrade-node-wording
verified: 2026-10-29T13:02:27Z
status: human_needed
score: 4/5 must-haves verified
covered_files:
  - .planning/phases/131-frontend-upgrade-node-wording/131-01-PLAN.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-01-SUMMARY.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-02-PLAN.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-02-SUMMARY.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-03-PLAN.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-03-SUMMARY.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-04-PLAN.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-04-SUMMARY.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-05-PLAN.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-05-SUMMARY.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-BROWSER-CHECK.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-RESCAN.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-REVIEW-DISPOSITION.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-image.json
  - .planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-lockfile.json
  - .planning/todos/completed/2026-10-24-readme-node-24-primary-prerequisite.md
  - README.md
  - frontend/Dockerfile
  - frontend/package-lock.json
  - frontend/package.json
  - frontend/src/features/match/MatchDetailPage.test.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
covered_digest: "v3:sha256:d18ff879e5a8e201516d87636f8b8f5624fa83217d1afae9fbd8ce000d6f5cc2"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 4/5
  gaps_closed: []
  human_items_resolved:
    - "320px /matches/:id overflow disposition: fixed in-phase (49676be8), regression test red-checked by the verifier, shipped in run 40876143719"
  info_items_resolved:
    - "Stale Post-upgrade matches@390 row: addendum in 131-BROWSER-CHECK.md (b70ddfb8)"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Spot-check the real-browser matrix (ROADMAP criterion 3). Run `cd frontend && npm run build && npx vite preview --port 5173 --strictPort` against the local backend on :8080, then open http://localhost:5173/login, /roster, /matches and /matches/17, /stats, /cards and a token player view (/players/:id?token=..., logged out) at desktop width and at 390px (DevTools device toolbar or a 390px same-origin iframe). Optionally also /matches/17 at 320px."
    expected: "Each surface renders with no console errors and no horizontal scroll (documentElement.scrollWidth equals clientWidth at 390). On /matches/17 the header badge group wraps under the date at 390, and at 320 the Update result score form wraps to two lines with only the stats table scrolling inside its own box. Layout matches the 131-BROWSER-CHECK.md rows and its Addendum."
    why_human: "jsdom has no layout engine and no real console. The matrix was captured by Claude-in-Chrome, and Plan 04 (D-09) defers the screenshot spot-check to the user in UAT. The screenshots stayed in a session scratchpad, so the verifier cannot re-inspect them, and the verifier ran without a browser by instruction."
  - test: "Resolve the judgment-tier prohibitions (ADR-550 soft gate). Confirm from your own recollection of the sessions: (a) no native confirm() button was clicked in the Plan 01, 04 or 05 browser passes or the 320px re-checks; (b) nothing was written to the local dev database (only SELECTs and the read-only GET /api/player/4/token, plus login and logout); (c) no second backend or frontend server was started on a spare port; (d) both pushes (to 0c5909a4 and to b70ddfb8) and both dispatches were made by the interactive session, main only, not forced; (e) both live checks edited nothing and submitted no form apart from your own login."
    expected: "Each of (a) to (e) held. Verifier's non-authoritative read: no evidence of a violation in any tracked file, commit or SUMMARY. origin/main is b70ddfb8 and 0c5909a4 is its ancestor (consistent with a fast-forward, non-forced push). The 131-05 addendum states the second live check was read-only and the user logged in themselves."
    why_human: "These are session conduct facts, not code properties; no artifact can prove a negative about what was clicked or run."
---

# Phase 131: Frontend Upgrade & Node Wording Verification Report

**Phase Goal:** The frontend's dependencies and runtime image are current within their majors, with a major only where a CVE requires one, a rescan shows nothing fixable and untriaged, and the README tells a new contributor to use the Node version the project actually runs.
**Verified:** 2026-10-29T13:02:27Z
**Status:** human_needed
**Re-verification:** Yes. It follows the 2026-10-28 report (human_needed, 4/5). That report had no `gaps:`. Its third human item (the 320px overflow disposition) was resolved by an in-phase fix.

## What changed since the previous report (checked, not adopted)

`git diff --stat f792f318 HEAD` touches exactly four files: `MatchDetailPage.tsx` (+5/-2), `MatchDetailPage.test.tsx` (+14), `131-BROWSER-CHECK.md` (+16) and `131-05-SUMMARY.md` (+21). README, the Dockerfile, package.json, the lockfile and the rescan record are unchanged since the previous report, so truths 2 and 4 were regression-checked rather than re-derived.

- **Fix 49676be8.** The score `<form>` changes from `flex items-end gap-4` to `flex flex-wrap items-end gap-4`, and the status row `<div>` from `flex items-center gap-3` to `flex flex-wrap items-center gap-3`. A comment gives the reason. The page has no other change.
- **Regression test.** It asserts `saveBtn.closest('form')` and `statusBtn.parentElement` both carry `flex-wrap`. The verifier read the markup: the `Update status` button's parent is the inner status `<div>`, not the outer `flex flex-wrap items-end gap-6` wrapper, so the second assertion does not pass trivially.
- **Red-check (run by the verifier).** In a throwaway worktree with only the component change reverse-applied, `vitest run ... -t "320px overflow regression"` gave `AssertionError: expected false to be true` and `Tests 1 failed | 31 skipped`. The worktree was removed afterwards. So the test fails against the unfixed component.
- **The minutes table.** The previous report also named the Position Minutes table as a 320px contributor. That table renders inside `PlayerStatsTable.tsx:120`'s `<div className="overflow-x-auto">`, so it scrolls in its own box and does not widen the page. This matches the addendum's "no element past the viewport outside the stats table's own `overflow-x-auto` scroller".
- **Second deploy.** `gh run view 40876143719` (read-only) returns `Cloud Run CI/CD|workflow_dispatch|success|b70ddfb8|test-frontend=success,test-scripts=success,test-backend=success,deploy=success`. `origin/main` is `b70ddfb8`, and `0c5909a4` is its ancestor. The latest `ci-railway.yml` run is still 2026-10-16. Between `0c5909a4` and `b70ddfb8`, only `README.md` (IN-01), `MatchDetailPage.tsx` and its test changed among shipped paths. HEAD differs from `b70ddfb8` only by the 131-05-SUMMARY addendum, so production runs HEAD's code.

## Goal Achievement

### Observable Truths (ROADMAP success criteria; PLAN must-haves merged in)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `cd frontend && npm run lint && npm run test && npm run build` passes, with no test deleted, skipped or weakened (DEP-03) | ✓ VERIFIED | The verifier ran it on HEAD aa203cd5 with `FORCE_COLOR=0 NO_COLOR=1`: lint exit 0; test exit 0 with `Test Files  53 passed (53)` and `Tests  675 passed (675)` (baseline 53 / 673, and both added tests are new); build exit 0. `git diff 54fdb9a1 HEAD -- frontend/src` contains only `MatchDetailPage.tsx` and `MatchDetailPage.test.tsx`. No file was deleted (`--diff-filter=D` empty), and no `.skip`, `.only`, `.todo` or `x`-prefixed test was added. |
| 2 | Rescan of lockfile and rebuilt image shows no fixable HIGH/CRITICAL that is not triaged not-affected with a reason; every major bump names its CVE; `nginx:alpine` and `node:24-alpine` bumped or confirmed current (DEP-03) | ✓ VERIFIED (regression check) | The inputs are unchanged since the previous full derivation (no diff to package.json, the lockfile, the Dockerfile, 131-RESCAN.md or the trivy JSON since f792f318). Sanity-checked: package.json has no `overrides`, with zod `^4.6.7` and react-router-dom `^7.18.5`. The Dockerfile has `FROM node:24-alpine AS build`, `FROM nginx:alpine AS runtime` and line 20 `RUN apk upgrade --no-cache brotli-libs curl libcurl`. The previous derivation still stands: the lockfile's only fixable HIGH is the dev-only nested `shadcn/node_modules/zod@3.25.76` (CVE-2023-54404), triaged not-affected with a reason; the image shows 0 findings; no major was taken across the 36 direct deps; and the `### DEP-03` worklist reads `None.`. The 320px fix changes no dependency. |
| 3 | Built bundle checked in a real browser at desktop and 390px: login, /roster, /matches, /stats, /cards, token view, with no new console errors and no broken layout (DEP-03) | ? UNCERTAIN (human) | 131-BROWSER-CHECK.md holds a 12-row Baseline, a 12-row Post-upgrade and a Diff section ending with the Verdict line. The new Addendum (b70ddfb8) corrects the stale matches@390 row: 390 → scrollWidth 390 after 88488966; 320 → scrollWidth 320 after 49676be8; desktop 1728; no console errors. The fix to a pre-existing defect improves the layout, so it cannot regress this criterion. All captures were automated (Claude-in-Chrome, iframe scrollWidth), and D-09 leaves the screenshot spot-check to the user. The verifier cannot re-run it (no browser by instruction). |
| 4 | README Prerequisites bullet leads with a bolded Node.js 24 (CI and image), then 20.19+ and 22.13+ also supported, 21 and 23 not, keeping the engine-range reason; ranges re-derived from the upgraded toolchain (DOC-31) | ✓ VERIFIED (regression check) | README.md:47 still begins `- **Node.js 24** — what CI and the frontend Docker image use. Node 20.19+ and 22.13+ are also supported (the toolchain's engine ranges accep...`. README and the lockfile are unchanged since the previous independent semver re-derivation (20.19.0 / none / 22.13.0 / none / 24.0.0). The doc-links gate in a clean worktree at HEAD prints `=== DOC-LINKS PASSED ===`. |
| 5 | After one push and Cloud Run dispatch the live site works: manager login, /roster, /stats, and a player token link (DEP-03) | ✓ VERIFIED (human-attested) | First deploy: run 40697017846 on 0c5909a4, all jobs success (previous report). The six-surface live render is recorded in 131-05-SUMMARY's `## Live check` table with the user's "approved". Second deploy: run 40876143719 on b70ddfb8, all four jobs success (re-confirmed read-only above). Its only shipped frontend change is two class strings in MatchDetailPage. Login, /roster, /stats, /cards and the token view do not render that component, so the first live check still holds for them. /matches/:id was re-checked live at 320/390/desktop (131-05-SUMMARY Addendum). The "one push" wording was satisfied by the first push. The second push is a rule 2(b) defect fix, not a scope change. |

**Score:** 4/5 truths verified (0 present, behavior-unverified). Truth 3 routes to human verification.

### PLAN must-have detail (regression spot-check)

| Plan | Must-have | Status | Evidence |
|---|---|---|---|
| 02 | D-03 no `overrides` | ✓ | `'overrides' in package.json` → false |
| 02 | D-02 floors equal installed; no new direct dep | ✓ | package.json and the lockfile unchanged since the previous full check |
| 02 | No `backend/` change in phase | ✓ | `git diff 0c5909a4 b70ddfb8 -- backend` empty; nothing after |
| 03 | D-06 Phase 129 baseline frozen; D-07 floating tags | ✓ | Dockerfile unchanged; tags unpinned |
| 04 | D-12 ranges derived from lockfile `engines.node` | ✓ | inputs unchanged |
| 05 | D-19 todo in completed/ | ✓ | file present (covered) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/package.json` | deps at latest within major, floors = installed, no overrides | ✓ VERIFIED | unchanged; see truth 2 |
| `frontend/package-lock.json` | refreshed tree | ✓ VERIFIED | unchanged; consumed by the green gate |
| `frontend/Dockerfile` | runtime-stage apk line with CVE comment, tags floating | ✓ VERIFIED | lines 1, 16, 20 |
| `README.md` | `**Node.js 24**` bullet | ✓ VERIFIED | line 47 |
| `131-RESCAN.md`, trivy JSON pair | triage record and scans | ✓ VERIFIED | unchanged since the previous jq recount |
| `131-BROWSER-CHECK.md` | Baseline, Post-upgrade, Diff, Verdict; now an Addendum | ✓ VERIFIED (content); human spot-check pending | the Addendum names both fix commits and their measurements; no token, host or identity value |
| `frontend/src/features/match/MatchDetailPage.tsx` (+ test) | 390px header fix and 320px score/status wrap, each with a regression test | ✓ VERIFIED | `flex-wrap` on the form (line 324) and the status row (line 394); the test passes in the 675-test run and fails with the fix reverted |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `frontend/package.json` | `frontend/package-lock.json` | floors equal lockfile versions | ✓ WIRED | unchanged |
| `frontend/package-lock.json` | `README.md` | engines.node intersection | ✓ WIRED | unchanged |
| `frontend/Dockerfile` | `131-trivy-frontend-image.json` | build `--pull` then trivy image | ✓ WIRED | unchanged |
| `MatchDetailPage.test.tsx` | `MatchDetailPage.tsx` | `closest('form')` / `parentElement` class assertions | ✓ WIRED | red without the fix, green with it |
| `.github/workflows/ci-cloudrun.yml` | pushed tree | dispatch on b70ddfb8 | ✓ WIRED | run 40876143719, all four jobs success |

### Data-Flow Trace (Level 4)

Not applicable. No artifact renders new dynamic data, and the only source changes are CSS class strings in `MatchDetailPage.tsx`.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Frontend gate | `npm run lint && npm run test && npm run build` (frontend/) | exit 0 / 0 / 0; 53 files, 675 tests | ✓ PASS |
| 320px regression test is a real guard | worktree at HEAD, `git apply -R` of the 49676be8 component hunk, `npx vitest run src/features/match/MatchDetailPage.test.tsx -t "320px overflow regression"` | `1 failed | 31 skipped`, `expected false to be true` | ✓ PASS (red as required) |
| Doc-links | `bash scripts/__tests__/doc-links.test.sh` in a clean worktree at HEAD | `=== DOC-LINKS PASSED ===` | ✓ PASS |
| Second deploy | `gh run view 40876143719 --json ...` | all four jobs success on b70ddfb8 | ✓ PASS |
| Pushed state | `git merge-base --is-ancestor b70ddfb8 origin/main`; `git rev-parse origin/main` | ancestor; origin/main = b70ddfb8 | ✓ PASS |
| Leak scan of the new records | grep for `run.app`, `gserviceaccount` and `token=<value>` in the BROWSER-CHECK and 131-05 addenda and the fix commit message | no match | ✓ PASS |

### Probe Execution

No probe is declared by the phase plans, and this is not a migration phase. Step 7c: SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DEP-03 | 131-01..05 | Frontend deps and base image bumped within majors unless a CVE requires one; rescan shows no untriaged fixable HIGH/CRITICAL; lint, test, build green | ✓ SATISFIED (criterion 3's human spot-check pending) | truths 1, 2, 3, 5 |
| DOC-31 | 131-04, 131-05 | README Node prerequisite leads with 24 and lists 20.19+ / 22.13+ as also supported (21 and 23 not) | ✓ SATISFIED | truth 4 |

No orphaned requirements: REQUIREMENTS.md maps only DEP-03 and DOC-31 to Phase 131 (rows 55 and 56), and plans claim both. Both still read `Pending` and `[ ]`, which `phase.complete` flips. They are valid enum values.

### Prohibitions

| Plan | Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|---|
| 01 | No frontend change before the baseline commit | test | verified | unchanged (2bd7bb93 precedes 86ae140c) |
| 01/04/05 | No token or screenshot in a tracked file, commit or SUMMARY | test | verified | the new addenda and the fix commit message carry no token, host or identity value; no image tracked |
| 02 | No test deleted, skipped or weakened | test | verified | truth 1; the new test only adds assertions |
| 02 | No `overrides`; no unapproved major; zod and react-router-dom current | test | verified | unchanged |
| 02 | No new direct dependency, no backend change | test | verified | the second push carried no backend or dependency change |
| 03 | Phase 129 record not edited; no base tag pinned; image not pushed | test | verified | unchanged |
| 03 | not-affected only with an affirmative reason | judgment | LLM-judge: holds (non-authoritative) | the zod 3.25.76 reason cites `dev: true` and the absence of a runtime import |
| 04 | Floors not copied without the derivation | test | verified | unchanged |
| 05 | No Railway dispatch, no workflow edit | test | verified | latest ci-railway run 2026-10-16; `.github` untouched in the second push |
| 05 | No production password, token link, GCP identity or host recorded | test | verified | leak scan above |
| 01/04 + 320px re-check | No confirm() click; no DB write; no second server | judgment | flagged: unverified-prohibition, human review recommended | human item 2 |
| 05 (both deploys) | No push/dispatch from a headless executor; main only, not forced; live checks read-only | judgment | flagged: unverified-prohibition, human review recommended | human item 2; origin/main ancestry is consistent with a non-forced push |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (all phase-modified files, including the four changed since the previous report) | - | TBD/FIXME/XXX/TODO/HACK | none found | - |
| `MatchDetailPage.tsx` | 257 | IN-04 `mt-1` adds to `gap-y-2` when wrapped | ℹ️ Info | NAMED RESIDUAL in 131-REVIEW-DISPOSITION.md with a reason (unchanged) |

The previous report's ⚠️ Warning (320px overflow, no disposition) is **resolved**: the overflow was fixed in-phase, with a red-checked regression test and a live re-check. Its ℹ️ Info (the stale matches@390 row) is **resolved** by the Addendum in 131-BROWSER-CHECK.md.

### Human Verification Required

### 1. Real-browser screenshot spot-check (criterion 3)

**Test:** Serve the built dist with `vite preview` on http://localhost:5173 against the local backend on :8080. Open /login, /roster, /matches and /matches/17, /stats, /cards and a logged-out token view at desktop width and at 390px. Optionally open /matches/17 at 320px as well.
**Expected:** No console errors and no horizontal scroll at 390. On /matches/17 the badge group wraps under the date at 390, and at 320 the score form wraps to two lines with only the stats table scrolling in its own box. Layout matches 131-BROWSER-CHECK.md and its Addendum.
**Why human:** jsdom cannot observe layout. The capture was automated, and D-09 leaves the screenshot check to the user.

### 2. Judgment-tier prohibitions

**Test:** Confirm five things. No confirm() button was clicked. No local DB write was made. No second server was started. Both pushes and both dispatches came from the interactive session (main only, not forced). Both live checks were read-only.
**Expected:** All held. The verifier found no contrary evidence in any artifact.
**Why human:** These are session conduct facts, and no file can prove them.

### Gaps Summary

There is no blocking gap, and none was carried from the previous report. Every element of the goal is backed by code evidence:
- The dependencies are current within their majors and no major was taken.
- The runtime image rescans clean.
- The single fixable lockfile HIGH is a dev-only nested copy, triaged not-affected.
- The README leads with a bolded Node.js 24, with floors matching an independent derivation.
- The gate is green at 53 files / 675 tests.
- Production runs b70ddfb8 from a green deploy.

Since the previous report, the found 320px defect was fixed in-phase per CLAUDE.md rule 2(b). The verifier confirmed its regression test is red without the fix. What remains is the two UAT items above. Both are human by construction: the criterion 3 screenshot spot-check that D-09 defers to the user, and the judgment-tier conduct prohibitions.

---

_Verified: 2026-10-29T13:02:27Z_
_Verifier: Claude (gsd-verifier)_
