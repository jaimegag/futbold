---
phase: 131-frontend-upgrade-node-wording
verified: 2026-11-01T23:35:58Z
status: passed
score: 5/5 must-haves verified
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
  - .planning/phases/131-frontend-upgrade-node-wording/131-UAT.md
  - .planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-image.json
  - .planning/phases/131-frontend-upgrade-node-wording/131-trivy-frontend-lockfile.json
  - .planning/todos/completed/2026-10-24-readme-node-24-primary-prerequisite.md
  - README.md
  - frontend/Dockerfile
  - frontend/package-lock.json
  - frontend/package.json
  - frontend/src/features/match/MatchDetailPage.test.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
covered_digest: "v3:sha256:02751b703157b7203987d897d922f40e1bcab028cd3232bce56f93cea98152ca"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  staleness_cause: "Two commits after the previous report (3de1e846) changed four covered or phase-owned files. fdde0ecc (fix(131), IN-04): frontend/src/features/match/MatchDetailPage.tsx header row gap-y-2 -> gap-y-1 (wrapped gap 12px -> 8px with the group's mt-1) plus a comment noting the wrapped group is left-aligned; operator-requested fix of the IN-04 named residual. 9b4d4932 (docs(phase-131)): 131-REVIEW-DISPOSITION.md IN-04 row now fixed | fdde0ecc; 131-04-SUMMARY.md requirements-completed: [DOC-31]; 131-05-SUMMARY.md gains requirements-completed: [DEP-03]. No other covered file changed; the only other file changed on main since 3de1e846 is .planning/v6.1-MILESTONE-AUDIT.md, which is not covered."
  gaps_closed: []
  residuals_closed:
    - "IN-04 (131-REVIEW.md): wrapped match-header gap was 12px (gap-y-2 + mt-1); now 8px (gap-y-1 + mt-1), left alignment noted in the comment. Was a NAMED RESIDUAL; fixed in fdde0ecc."
  human_items_resolved:
    - "Criterion 3 real-browser spot-check: 131-UAT.md test 1, result pass (desktop, 390px and 360px; carried, see Truth 3 for why IN-04 does not reopen it)"
    - "Judgment-tier prohibitions (no confirm() click, no DB write, no second server, interactive non-forced main-only pushes, ci-cloudrun-only dispatches, read-only live checks): 131-UAT.md test 2, result pass (carried)"
  gaps_remaining: []
  regressions: []
---

# Phase 131: Frontend Upgrade & Node Wording Verification Report

**Phase Goal:** The frontend's dependencies and runtime image are current within their majors, with a major only where a CVE requires one, a rescan shows nothing fixable and untriaged, and the README tells a new contributor to use the Node version the project actually runs.
**Verified:** 2026-11-01T23:35:58Z
**Status:** passed
**Re-verification:** Yes. The previous report (2026-11-01T23:12:11Z, `passed` 5/5) read `stale` from `verification.status`, with `moved_files` naming 131-04-SUMMARY.md, 131-05-SUMMARY.md, 131-REVIEW-DISPOSITION.md and `frontend/src/features/match/MatchDetailPage.tsx`.

## Why the previous report went stale (checked, not adopted)

`git diff --quiet 3de1e846 HEAD -- <file>` over every previously covered file flags exactly those four files. `git diff --stat 3de1e846 HEAD` shows only those four plus `.planning/v6.1-MILESTONE-AUDIT.md` (not covered, not a Phase 131 file). `git log 3de1e846..HEAD -- frontend/` shows a single commit, fdde0ecc.

**fdde0ecc (runtime CSS change).** The whole diff in MatchDetailPage.tsx is the header row's class list, `gap-y-2` → `gap-y-1` (line 243), plus two added comment lines (240-242). The `flex-wrap` on the row, the `min-w-0` group without `shrink-0` (line 259), the Badge's `max-w-[12rem] min-w-0 shrink` (line 273) and the inner `<span className="truncate block min-w-0">` (line 274) are all untouched. This is exactly the fix 131-REVIEW.md IN-04 proposed ("use `gap-y-1` on the row (giving 4px plus `mt-1` = 8px)"), and the comment also takes the review's other option (note the left alignment).

**9b4d4932 (bookkeeping).** 131-04-SUMMARY.md `requirements-completed: []` → `[DOC-31]`; 131-05-SUMMARY.md adds `requirements-completed: [DEP-03]` with a trailing YAML comment; the disposition's IN-04 row is now `fixed | fdde0ecc`, and its intro now says IN-04 changes runtime CSS, so production differs from `main` until the next deploy. No claim in these edits contradicts the code.

**No Phase 131 truth regresses.** Details below.

## Goal Achievement

### Observable Truths (ROADMAP success criteria; PLAN must-haves merged in)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `cd frontend && npm run lint && npm run test && npm run build` passes, with no test deleted, skipped or weakened (DEP-03) | ✓ VERIFIED | Gate after fdde0ecc, run by the orchestrator on 2026-11-01 (not re-run, by instruction): lint OK, `vitest run --no-file-parallelism` 53 files / 675 tests passed, build OK. The verifier's own targeted run: `npx vitest run src/features/match/MatchDetailPage.test.tsx` gives `Test Files 1 passed (1)`, `Tests 32 passed (32)`. fdde0ecc touches no test file, so no test was deleted, skipped or weakened. No test asserts the `gap-y-*` class (grep of MatchDetailPage.test.tsx), so the change cannot have been made green by loosening an assertion. |
| 2 | Rescan of lockfile and rebuilt image shows no fixable HIGH/CRITICAL that is not triaged not-affected with a reason; every major bump names its CVE; `nginx:alpine` and `node:24-alpine` bumped or confirmed current (DEP-03) | ✓ VERIFIED (regression check) | Inputs unchanged since the previous report: package.json, package-lock.json, Dockerfile (`FROM node:24-alpine AS build` line 1, `FROM nginx:alpine AS runtime` line 16, CVE-commented `RUN apk upgrade --no-cache brotli-libs curl libcurl` line 20), 131-RESCAN.md (`### DEP-03` worklist `None.`) and the trivy JSON pair. A Tailwind class change adds no dependency. The earlier full derivation stands: the lockfile's only fixable HIGH is the dev-only nested `shadcn/node_modules/zod@3.25.76` (CVE-2023-54404), triaged not-affected with a reason; the image has 0 findings; no major was taken. |
| 3 | Built bundle checked in a real browser at desktop and 390px: login, /roster, /matches, /stats, /cards, token view, with no new console errors and no broken layout (DEP-03) | ✓ VERIFIED (human-attested UAT, plus a re-measure of the changed header) | 131-UAT.md test 1 (`result: pass`, desktop, 390px and 360px) is carried. IN-04 does not reopen it. `gap-y` sets `row-gap`, which only acts between wrapped flex lines on the block axis. It cannot change any inline-axis width, so it cannot cause or cure horizontal overflow, and on a one-line (desktop) row it has no effect at all. The orchestrator also re-measured the exact header class list in Chrome (Tailwind 3.4 CDN scratch page): the wrapped gap is 8px at 390px and at 360px (it was 12px with `gap-y-2` at 390px), `documentElement.scrollWidth == clientWidth` at both widths, and at 1000px the row stays on one line with the group right-aligned (x 689–984). The 390px header-wrap fix (flex-wrap row, `min-w-0` group, Badge inner-span truncation) is structurally intact (lines 243, 259, 273-274) and its regression tests are green (truth 1). |
| 4 | README Prerequisites bullet leads with a bolded Node.js 24 (CI and image), then 20.19+ and 22.13+ also supported, 21 and 23 not, keeping the engine-range reason; ranges re-derived from the upgraded toolchain (DOC-31) | ✓ VERIFIED (regression check) | README.md and package-lock.json are unchanged since the previous report, which re-derived the floors independently with `semver` over the lockfile's 470 `engines.node` entries: 20.19.0 / none / 22.13.0 / none / 24.0.0, matching the bullet. README.md:47 still begins `- **Node.js 24** — what CI and the frontend Docker image use` and is the only `- **Node` bullet. The previous report's "Engine-range sentence" analysis (including the in-phase, user-confirmed exclusion of the optional glibc-x64 `@napi-rs/lzma` binary) stands unchanged. |
| 5 | After one push and Cloud Run dispatch the live site works: manager login, /roster, /stats, and a player token link (DEP-03) | ✓ VERIFIED (human-attested) | Unchanged: run 40697017846 on 80c28b24 and run 40876143719 on a281fdd2 both had all jobs succeed, with the six-surface live check approved by the user (131-05-SUMMARY `## Live check` plus Addendum). ℹ️ Production does not yet carry fdde0ecc (no deploy since). The criterion asks that the phase's deploy produced a working live site, and it did. The IN-04 change is cosmetic CSS that ships with the next Cloud Run deploy, and 131-REVIEW-DISPOSITION.md records that production differs from `main` until then. That is expected and not a gap. |

**Score:** 5/5 truths verified (0 present, behavior-unverified).

### PLAN must-have detail (regression spot-check)

| Plan | Must-have | Status | Evidence |
|---|---|---|---|
| 02 | D-03 no `overrides` | ✓ | package.json unchanged since the previous check (`'overrides' in p` → false) |
| 02 | D-02 floors equal installed; no new direct dep | ✓ | package.json and the lockfile unchanged |
| 03 | D-06 Phase 129 baseline frozen; D-07 floating tags | ✓ | Dockerfile unchanged; `node:24-alpine` and `nginx:alpine` unpinned |
| 04 | D-12 ranges derived from lockfile `engines.node` | ✓ | lockfile unchanged; the previous re-derivation stands |
| 04 | D-13/D-14 exactly one Node bullet, bold 24 lead, nvm link, engine-range reason | ✓ | README.md:47 unchanged |
| 05 | D-19 todo in completed/ | ✓ | `.planning/todos/completed/2026-10-24-readme-node-24-primary-prerequisite.md` present, unchanged |
| (fix) | 390px header wrap: flex-wrap row, `min-w-0` group (no `shrink-0`), Badge `shrink` override, truncation on an inner span not the Badge | ✓ | lines 243, 259, 273-274; tests at MatchDetailPage.test.tsx:383-396 (`closest('button')` null, `data-slot` not `badge`, inner span `truncate`) and :405-433 (group no `shrink-0`, has `min-w-0`, Badge no `shrink-0`, row `flex-wrap`, Edit button `shrink-0`) green |
| (fix) | 320px score/status wrap with a red-checked regression test | ✓ | `flex flex-wrap items-end gap-4` (now line 326) and `flex flex-wrap items-center gap-3` (now line 396), shifted 2 lines by the IN-04 comment, otherwise unchanged; tests at :444 and :447 green |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/package.json` | deps at latest within major, floors = installed, no overrides | ✓ VERIFIED | unchanged; truth 2 |
| `frontend/package-lock.json` | refreshed tree | ✓ VERIFIED | unchanged |
| `frontend/Dockerfile` | runtime-stage apk line with CVE comment; floating tags | ✓ VERIFIED | lines 1, 16, 20 |
| `README.md` | `**Node.js 24**` bullet | ✓ VERIFIED | line 47 unchanged |
| `131-RESCAN.md`, trivy JSON pair | triage record and scans | ✓ VERIFIED | unchanged; DEP-03 worklist `None.` |
| `131-BROWSER-CHECK.md` | Baseline, Post-upgrade, Diff, Verdict, Addendum | ✓ VERIFIED | unchanged; user spot-check passed (131-UAT.md test 1) |
| `MatchDetailPage.tsx` (+ test) | 390px header and 320px wrap fixes with regression tests | ✓ VERIFIED | only `gap-y-2` → `gap-y-1` and comment lines changed (fdde0ecc); 32/32 tests green |
| `131-REVIEW-DISPOSITION.md` | one row per review finding | ✓ VERIFIED | IN-01..IN-04 all `fixed`; IN-04 → fdde0ecc, which matches the diff |
| `131-UAT.md` | resolution of the earlier human items | ✓ VERIFIED | `status: complete`, 2 passed, 0 issues; unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `frontend/package.json` | `frontend/package-lock.json` | floors equal lockfile versions | ✓ WIRED | unchanged |
| `frontend/package-lock.json` | `README.md` | engines.node intersection | ✓ WIRED | unchanged; 20.19.0 / none / 22.13.0 / none / 24.0.0 |
| `README.md` "what CI ... use" | `.github/workflows/ci-*.yml`, `frontend/Dockerfile` | `node-version: '24'`, `node:24-alpine` | ✓ WIRED | unchanged |
| `frontend/Dockerfile` | `131-trivy-frontend-image.json` | build `--pull`, then trivy image | ✓ WIRED | unchanged |
| `MatchDetailPage.test.tsx` | `MatchDetailPage.tsx` | `closest('[data-slot="badge"]')` / `parentElement` / `closest('form')` class assertions | ✓ WIRED | the DOM shape the assertions walk (inner span → Badge → group → row) is unchanged; 32/32 green |

### Data-Flow Trace (Level 4)

Not applicable. No artifact renders new dynamic data; fdde0ecc is a class-list change.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Staleness cause | `verification.status` on the phase dir | `stale`, `moved_files` = the two SUMMARYs, the disposition, MatchDetailPage.tsx | ✓ confirmed |
| Only those files changed among covered files | `git diff --quiet 3de1e846 HEAD -- <file>` per covered file | the same four, nothing else | ✓ PASS |
| IN-04 diff scope | `git show fdde0ecc` | one class token (`gap-y-2` → `gap-y-1`) plus comment lines | ✓ PASS |
| Header wrap regression tests | `npx vitest run src/features/match/MatchDetailPage.test.tsx` | 1 file, 32 tests passed | ✓ PASS |
| Full frontend gate | orchestrator run after fdde0ecc (not re-run, by instruction) | lint OK; 53 files, 675 tests; build OK | ✓ PASS |
| Phone-width overflow and wrapped gap | orchestrator Chrome measurement on the exact class list (not re-run) | 8px wrapped gap at 390 and 360px; scrollWidth == clientWidth at both; one line at 1000px | ✓ PASS |
| Summary keys parse | `summary-extract` on 131-04 and 131-05 SUMMARY | `requirements_completed: ["DOC-31"]` and `["DEP-03"]`; the inline YAML comment on 131-05 does not break parsing | ✓ PASS |

### Probe Execution

No probe is declared by the phase plans, and this is not a migration phase. Step 7c: SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DEP-03 | 131-01, 02, 03, 04, 05 | Frontend deps and base image bumped within majors unless a CVE requires one; rescan shows no untriaged fixable HIGH/CRITICAL; lint, test, build green | ✓ SATISFIED | truths 1, 2, 3, 5; `requirements-completed: [DEP-03]` in 131-05-SUMMARY |
| DOC-31 | 131-04, 131-05 | README Node prerequisite leads with 24 and lists 20.19+ / 22.13+ as also supported (21 and 23 not) | ✓ SATISFIED | truth 4; `requirements-completed: [DOC-31]` in 131-04-SUMMARY |

No orphaned requirements. REQUIREMENTS.md maps only DEP-03 (row 55) and DOC-31 (row 56) to Phase 131, and both read `Complete` with `[x]` checkboxes (lines 21, 25). Every plan's `requirements:` field claims one or both.

**Summary keys now agree with the requirements table.** The union of `requirements-completed` across the five SUMMARYs is {DEP-03, DOC-31}, which equals the phase's rows in the traceability table. Each ID is closed exactly once, and in the plan that closed it: DOC-31 in 131-04 (the README edit and floor derivation), DEP-03 in 131-05 (the live deploy check, criterion 5). 131-01 to 131-03 keep `[]`, which is correct, because each of them contributes to DEP-03 without closing it. The previous report's info note about the empty or missing keys is resolved and dropped.

### Prohibitions

| Plan | Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|---|
| 01 | No frontend change before the baseline commit | test | verified | unchanged (7915fc18 precedes 3dd77416) |
| 01/04/05 | No token or screenshot in a tracked file, commit or SUMMARY | test | verified | the two new commits add a class token, comments and frontmatter keys only |
| 02 | No test deleted, skipped or weakened | test | verified | truth 1; fdde0ecc touches no test |
| 02 | No `overrides`; no unapproved major; zod and react-router-dom current | test | verified | package.json unchanged |
| 02 | No new direct dependency, no backend change | test | verified | neither commit touches package.json or backend/ |
| 03 | Phase 129 record not edited; no base tag pinned; image not pushed | test | verified | unchanged |
| 03 | not-affected only with an affirmative reason | judgment | resolved | zod 3.25.76 reason cites `dev: true` and no runtime import; covered by the UAT pass |
| 04 | Floors not copied without the derivation | test | verified | previous independent re-derivation stands; lockfile unchanged |
| 05 | No Railway dispatch, no workflow edit | test | verified | neither commit touches `.github/` |
| 05 | No production password, token link, GCP identity or host recorded | test | verified | unchanged |
| 01/04 + 320px re-check | No confirm() click; no DB write; no second server | judgment | resolved by human | 131-UAT.md test 2, pass (carried); the IN-04 measurement used a scratch page, not the app |
| 05 (both deploys) | Interactive, main-only, non-forced pushes; ci-cloudrun-only dispatches; read-only live checks | judgment | resolved by human | 131-UAT.md test 2, pass (carried); no deploy since |

No judgment-tier prohibition remains flagged.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `frontend/src/features/match/MatchDetailPage.tsx` (the only source file changed since the previous report) | - | TBD/FIXME/XXX/TODO/HACK | none found | - |

The IN-04 NAMED RESIDUAL row is gone: fdde0ecc fixed it (`gap-y-1` + `mt-1` = 8px wrapped gap, left alignment noted in the comment), and the disposition records it as `fixed`. The `requirements-completed` info row is gone too (see Requirements Coverage).

ℹ️ Info, not a gap: production runs a281fdd2's bundle and does not yet carry fdde0ecc. The live header wrap gap stays 12px until the next Cloud Run deploy. No phase criterion depends on it.

### Human Verification Required

None. The two earlier items (criterion 3 browser spot-check, judgment-tier prohibitions) were resolved by 131-UAT.md tests 1 and 2, both `pass`. The IN-04 change cannot reopen test 1. It changes `row-gap` only, which cannot affect horizontal overflow or the one-line desktop layout. The changed header was also re-measured in a real browser at 390, 360 and 1000px. It does not touch session conduct, so test 2 stays closed too.

### Gaps Summary

No gaps. The staleness came from an operator-requested fix of the IN-04 named residual (one Tailwind token plus comments) and from the matching bookkeeping. The 390px header-wrap fix is structurally intact: the flex-wrap row, the `min-w-0` group without `shrink-0`, the Badge `shrink` override and the inner-span truncation are all unchanged, and its regression tests pass (32/32 in the file, 675/675 in the orchestrator's full run). There is no horizontal overflow at 390 or 360px, and the wrapped gap is now the intended 8px. The SUMMARY `requirements-completed` keys now match the traceability table exactly. All five criteria hold. Production still has to pick up fdde0ecc at the next deploy, which is expected and recorded in the disposition.

---

_Verified: 2026-11-01T23:35:58Z_
_Verifier: Claude (gsd-verifier)_
