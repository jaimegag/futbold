---
phase: 131-frontend-upgrade-node-wording
verified: 2026-11-01T23:12:11Z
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
covered_digest: "v3:sha256:3e17ecb1f1e195d017c399c8a4fa139ea54fbe30dbef712afea7c241dce6eda7"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 4/5
  staleness_cause: "README.md, a covered file, changed in cfbd2184 (Phase 132-02): the single sentence at README.md:157 now names the security-scan job and says deploy waits on all four jobs. No other covered file changed since the previous report (e75f0d70); the only other frontend change on main since then is 668a1219 (Phase 133, GetLinkDialog.test.tsx), which is not a Phase 131 file."
  gaps_closed: []
  human_items_resolved:
    - "Criterion 3 real-browser spot-check: 131-UAT.md test 1, result pass (desktop, 390px and 360px; two tables scroll inside their own boxes, both previously accepted)"
    - "Judgment-tier prohibitions (no confirm() click, no DB write, no second server, interactive non-forced main-only pushes, ci-cloudrun-only dispatches, read-only live checks): 131-UAT.md test 2, result pass"
  gaps_remaining: []
  regressions: []
---

# Phase 131: Frontend Upgrade & Node Wording Verification Report

**Phase Goal:** The frontend's dependencies and runtime image are current within their majors, with a major only where a CVE requires one, a rescan shows nothing fixable and untriaged, and the README tells a new contributor to use the Node version the project actually runs.
**Verified:** 2026-11-01T23:12:11Z
**Status:** passed
**Re-verification:** Yes. The previous report (2026-10-29, frontmatter `status: passed` after UAT, body score 4/5 with two human items) read `stale` from `verification.status` with `moved_files: ["README.md"]`.

## Why the previous report went stale (checked, not adopted)

`git diff e75f0d70 HEAD` over every previously covered file shows exactly one change: README.md, from commit cfbd2184 (Phase 132-02). The whole README diff is one line:

- old: `Both deploy workflows run all three suites and deploy only when all three pass: ...`
- new: `Both deploy workflows run all three suites plus a \`security-scan\` job (trivy over the backend and frontend dependencies and both images, \`scripts/security-scan.sh\`), and deploy only when all four jobs pass: ...`

This sits at README.md:157, in the testing section. It is 110 lines from the DOC-31 bullet at README.md:47, and that bullet is byte-identical to the one the previous report verified. The new sentence is also true at HEAD: both `ci-cloudrun.yml:137` and `ci-railway.yml:146` read `needs: [test-backend, test-frontend, test-scripts, security-scan]`, and `scripts/security-scan.sh` (header, line 11) scans `backend/pom.xml`, `frontend/package-lock.json` and the backend and frontend images. **No Phase 131 truth regresses.**

The Dockerfile, package.json, the lockfile, MatchDetailPage.tsx and its test, 131-RESCAN.md, the trivy JSON pair and the completed todo are all unchanged since the previous report. Since then, 131-UAT.md (status complete, 2/2 pass), 131-SECURITY.md and 131-VALIDATION.md were added, and the previous report's frontmatter status was flipped (30f2c982).

## Goal Achievement

### Observable Truths (ROADMAP success criteria; PLAN must-haves merged in)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | `cd frontend && npm run lint && npm run test && npm run build` passes, with no test deleted, skipped or weakened (DEP-03) | ✓ VERIFIED | Regression gate at HEAD d85c238e on 2026-11-01, run by the orchestrator (logs in `.../scratchpad/regress/fe-*.log`, read by the verifier): lint OK, `Test Files  53 passed (53)` and `Tests  675 passed (675)`, build OK. Since the previous report the Phase 131 frontend sources have not changed. The one frontend change on main since then (668a1219, Phase 133) is a one-line mock reset in `GetLinkDialog.test.tsx`, outside this phase. The previous report's no-delete / no-skip check over `git diff 54fdb9a1 -- frontend/src` still stands. |
| 2 | Rescan of lockfile and rebuilt image shows no fixable HIGH/CRITICAL that is not triaged not-affected with a reason; every major bump names its CVE; `nginx:alpine` and `node:24-alpine` bumped or confirmed current (DEP-03) | ✓ VERIFIED (regression check) | Inputs unchanged. Re-read at HEAD: package.json has no `overrides` (`'overrides' in p` → false), with zod `^4.6.7` and react-router-dom `^7.18.5`. The Dockerfile has `FROM node:24-alpine AS build`, `FROM nginx:alpine AS runtime`, and the CVE-commented `RUN apk upgrade --no-cache brotli-libs curl libcurl` (line 20). `131-RESCAN.md:172-174` `### DEP-03` reads `None.`. The earlier full derivation stands: the lockfile's only fixable HIGH is the dev-only nested `shadcn/node_modules/zod@3.25.76` (CVE-2023-54404), triaged not-affected with a reason; the image has 0 findings; no major was taken. |
| 3 | Built bundle checked in a real browser at desktop and 390px: login, /roster, /matches, /stats, /cards, token view, with no new console errors and no broken layout (DEP-03) | ✓ VERIFIED (human-attested, UAT) | 131-BROWSER-CHECK.md has the Baseline, Post-upgrade, Diff, Verdict and Addendum sections (unchanged). The user's spot-check is `131-UAT.md` test 1, `result: pass`. It covered desktop, 390px and 360px. Its note says the `/matches/{id}` stats table (below 380px) and the `/stats` Actual Positions matrix (below 430px) scroll inside their own boxes, which are both earlier accepted dispositions, and the page itself does not scroll sideways. The README edit touches no rendered surface, so it cannot reopen this. |
| 4 | README Prerequisites bullet leads with a bolded Node.js 24 (CI and image), then 20.19+ and 22.13+ also supported, 21 and 23 not, keeping the engine-range reason; ranges re-derived from the upgraded toolchain (DOC-31) | ✓ VERIFIED (re-derived) | README.md:47 is the only `- **Node` bullet (count 1). It begins `- **Node.js 24** — what CI and the frontend Docker image use. Node 20.19+ and 22.13+ are also supported (the toolchain's engine ranges accept them, but CI does not run them, and Node 20 reached end of life in April 2026); Node 21 and 23 are not, because those ranges exclude them; [nvm]...`. CI pins `node-version: '24'` (ci-cloudrun.yml:62; ci-railway.yml:71, 153), and the Dockerfile builds on `node:24-alpine`. The verifier independently re-derived the floors with `semver` over the lockfile's 470 `engines.node` entries; see "Engine-range sentence" below. |
| 5 | After one push and Cloud Run dispatch the live site works: manager login, /roster, /stats, and a player token link (DEP-03) | ✓ VERIFIED (human-attested) | Unchanged since the previous report: run 40697017846 on 0c5909a4 and run 40876143719 on b70ddfb8 both had all jobs succeed, with the six-surface live check approved by the user (131-05-SUMMARY `## Live check` plus Addendum). b70ddfb8 is an ancestor of HEAD. The only frontend change since it is the Phase 133 test file, so Phase 131's shipped code is unchanged. |

**Score:** 5/5 truths verified (0 present, behavior-unverified). Truth 3 moves from UNCERTAIN to VERIFIED because the user's UAT spot-check passed.

### Engine-range sentence (v6.1 audit integration-checker flag)

The audit flagged README.md:47's `the toolchain's engine ranges accept them`, because `frontend/package.json` has no `engines` field (confirmed: `grep engines frontend/package.json` gives nothing; there is no `packageManager` either). Verdict: **the sentence is accurate.** It refers to the toolchain's ranges, not to a project-level `engines` field, and those ranges live in the lockfile's dependency entries.

Re-derivation (verifier's own script, `semver` from `frontend/node_modules`, run over `frontend/package-lock.json` with dev dependencies included and `optional: true` entries excluded, the method recorded and user-confirmed in 131-04-SUMMARY, Deviation 1):

| Probe | Result | Binding ranges |
|---|---|---|
| 20.18.9 | rejected (17 pkgs) | `@asamuzakjp/*`, `@exodus/bytes`, `data-urls`, `html-encoding-sniffer`: `^20.19.0 \|\| ^22.12.0 \|\| >=24.0.0`; `@csstools/*`, `entities`: `>=20.19.0` |
| 20.19.0 | accepted | |
| 21.x (21.0.0, 21.7.0) | rejected | the `^20.19.0 \|\| ^22.x \|\| >=24` ranges exclude every 21.x |
| 22.12.0 | rejected (7 pkgs) | `@inquirer/*`: `>=23.5.0 \|\| ^22.13.0 \|\| ^20.17.0`; jsdom `^20.19.0 \|\| ^22.13.0 \|\| >=24.0.0`; eslint-visitor-keys |
| 22.13.0 | accepted | |
| 23.x (23.0.0, 23.11.0) | rejected | same `^…\|\| >=24` ranges |
| 24.0.0 | accepted | |

That is 20.19.0 / none / 22.13.0 / none / 24.0.0, matching the README, DOC-31 and criterion 4. Over the 16 production-only entries every probe from 20.0.0 up is accepted (react-router `>=20.0.0`), so the binding constraints come from the dev toolchain (vite, vitest, jsdom, eslint), which is what "the toolchain" names.

ℹ️ **Info: one caveat, which the user already decided in-phase.** If `optional: true` entries are included, one entry binds: `@napi-rs/lzma-linux-x64-gnu@1.5.1` (`dev`, `optional`, `os: linux`, `cpu: x64`, `libc: glibc`, a dependency of rollup), with `engines.node: ^22.20 || ^24.12 || >=25`. It rejects 20.19.0, 22.13.0 and 24.0.0. This applies only on glibc x64 Linux: not on macOS, and not in the musl `node:24-alpine` build stage. npm does not fail `npm ci` on an engines mismatch unless `engine-strict` is set (it prints an EBADENGINE warning). 131-04-SUMMARY records this strict result and the user's confirmation to exclude optional platform binaries ("Node-floors decision (user confirmed)"). The wording is correct. At most, a glibc-Linux contributor on Node 20 or 22.13 to 22.19 would see one npm warning. No fix is needed. This is not a defect under rule 2(b).

### PLAN must-have detail (regression spot-check)

| Plan | Must-have | Status | Evidence |
|---|---|---|---|
| 02 | D-03 no `overrides` | ✓ | `'overrides' in package.json` → false |
| 02 | D-02 floors equal installed; no new direct dep | ✓ | package.json and the lockfile unchanged since the previous full check |
| 03 | D-06 Phase 129 baseline frozen; D-07 floating tags | ✓ | Dockerfile unchanged; `node:24-alpine` and `nginx:alpine` unpinned |
| 04 | D-12 ranges derived from lockfile `engines.node` | ✓ | re-derived above, same floors |
| 04 | D-13/D-14 exactly one Node bullet, bold 24 lead, nvm link, engine-range reason | ✓ | README.md:47; bullet count 1 |
| 05 | D-19 todo in completed/ | ✓ | `.planning/todos/completed/2026-10-24-readme-node-24-primary-prerequisite.md` present, unchanged |
| (fix) | 320px score/status wrap with a red-checked regression test | ✓ | `flex flex-wrap items-end gap-4` (MatchDetailPage.tsx:324) and `flex flex-wrap items-center gap-3` (:394) unchanged; the previous report's red-check stands, and the test is green in the 675-test run |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/package.json` | deps at latest within major, floors = installed, no overrides | ✓ VERIFIED | unchanged; truth 2 |
| `frontend/package-lock.json` | refreshed tree | ✓ VERIFIED | unchanged; consumed by the green gate and the engines re-derivation |
| `frontend/Dockerfile` | runtime-stage apk line with CVE comment; floating tags | ✓ VERIFIED | lines 1, 16, 18-20 |
| `README.md` | `**Node.js 24**` bullet | ✓ VERIFIED | line 47 unchanged; the only change is line 157, outside DOC-31 |
| `131-RESCAN.md`, trivy JSON pair | triage record and scans | ✓ VERIFIED | unchanged; DEP-03 worklist `None.` |
| `131-BROWSER-CHECK.md` | Baseline, Post-upgrade, Diff, Verdict, Addendum | ✓ VERIFIED | unchanged; user spot-check passed (131-UAT.md test 1) |
| `MatchDetailPage.tsx` (+ test) | 390px header and 320px wrap fixes with regression tests | ✓ VERIFIED | unchanged |
| `131-UAT.md` | resolution of the previous human items | ✓ VERIFIED | `status: complete`, 2 passed, 0 issues |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `frontend/package.json` | `frontend/package-lock.json` | floors equal lockfile versions | ✓ WIRED | unchanged |
| `frontend/package-lock.json` | `README.md` | engines.node intersection | ✓ WIRED | re-derived at HEAD: 20.19.0 / none / 22.13.0 / none / 24.0.0 |
| `README.md` "what CI ... use" | `.github/workflows/ci-*.yml`, `frontend/Dockerfile` | `node-version: '24'`, `node:24-alpine` | ✓ WIRED | grep at HEAD |
| `frontend/Dockerfile` | `131-trivy-frontend-image.json` | build `--pull`, then trivy image | ✓ WIRED | unchanged |
| `MatchDetailPage.test.tsx` | `MatchDetailPage.tsx` | `closest('form')` / `parentElement` class assertions | ✓ WIRED | unchanged |

### Data-Flow Trace (Level 4)

Not applicable. No artifact renders new dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Staleness cause | `verification.status` on the phase dir | `stale`, `moved_files: ["README.md"]` | ✓ confirmed |
| Only README changed among covered files | `git diff --quiet e75f0d70 HEAD -- <file>` per covered file | only README.md differs; diff is the one line at :157 | ✓ PASS |
| DOC-31 bullet intact | `sed -n 47p README.md`; `grep -c '^- \*\*Node' README.md` | bullet unchanged; count 1 | ✓ PASS |
| Engine floors | verifier's semver intersection over the lockfile (script in session scratchpad) | 20.19.0 / none / 22.13.0 / none / 24.0.0 | ✓ PASS |
| New line 157 claim true | grep `needs:` in both workflows; `scripts/security-scan.sh` header | four-job `needs:` in both; script scans pom, lockfile, both images | ✓ PASS |
| Frontend gate | orchestrator regression logs at HEAD (not re-run, by instruction) | lint OK; 53 files, 675 tests; build OK | ✓ PASS |
| Doc-links | orchestrator log `doc-links.test.sh.log` | `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===` | ✓ PASS |

### Probe Execution

No probe is declared by the phase plans, and this is not a migration phase. Step 7c: SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DEP-03 | 131-01, 02, 03, 04, 05 | Frontend deps and base image bumped within majors unless a CVE requires one; rescan shows no untriaged fixable HIGH/CRITICAL; lint, test, build green | ✓ SATISFIED | truths 1, 2, 3, 5 |
| DOC-31 | 131-04, 131-05 | README Node prerequisite leads with 24 and lists 20.19+ / 22.13+ as also supported (21 and 23 not) | ✓ SATISFIED | truth 4, re-derived |

No orphaned requirements. REQUIREMENTS.md maps only DEP-03 (row 55) and DOC-31 (row 56) to Phase 131, and both now read `Complete` with `[x]` checkboxes. Every plan's `requirements:` field claims one or both.

ℹ️ Info: every 131 SUMMARY (01 to 04) carries `requirements-completed: []`, and 131-05-SUMMARY has no such key, although the plan frontmatter and coverage blocks name DEP-03 and DOC-31. This is bookkeeping only. The traceability table is the record and is correct. SUMMARYs were left unedited, by instruction.

### Prohibitions

| Plan | Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|---|
| 01 | No frontend change before the baseline commit | test | verified | unchanged (2bd7bb93 precedes 86ae140c) |
| 01/04/05 | No token or screenshot in a tracked file, commit or SUMMARY | test | verified | unchanged; the README edit adds no identity, host or token value |
| 02 | No test deleted, skipped or weakened | test | verified | truth 1 |
| 02 | No `overrides`; no unapproved major; zod and react-router-dom current | test | verified | truth 2 |
| 02 | No new direct dependency, no backend change | test | verified | unchanged |
| 03 | Phase 129 record not edited; no base tag pinned; image not pushed | test | verified | unchanged |
| 03 | not-affected only with an affirmative reason | judgment | resolved | zod 3.25.76 reason cites `dev: true` and the absence of a runtime import; covered by the UAT pass |
| 04 | Floors not copied without the derivation | test | verified | re-derived independently above |
| 05 | No Railway dispatch, no workflow edit | test | verified | unchanged |
| 05 | No production password, token link, GCP identity or host recorded | test | verified | unchanged |
| 01/04 + 320px re-check | No confirm() click; no DB write; no second server | judgment | resolved by human | 131-UAT.md test 2, pass |
| 05 (both deploys) | Interactive, main-only, non-forced pushes; ci-cloudrun-only dispatches; read-only live checks | judgment | resolved by human | 131-UAT.md test 2, pass |

No judgment-tier prohibition remains flagged.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| README.md (the only file changed since the previous report) | - | TBD/FIXME/XXX | none found | - |
| `MatchDetailPage.tsx` | 257 | IN-04 `mt-1` adds to `gap-y-2` when wrapped | ℹ️ Info | NAMED RESIDUAL in 131-REVIEW-DISPOSITION.md with a reason (unchanged) |
| 131-0*-SUMMARY.md | frontmatter | `requirements-completed: []` / missing key | ℹ️ Info | bookkeeping only (see Requirements Coverage) |

### Human Verification Required

None. The previous report's two items (the criterion 3 browser spot-check and the judgment-tier prohibitions) were resolved by 131-UAT.md tests 1 and 2, both `pass`. The README edit at line 157 is prose about CI jobs. It touches no rendered surface and no session-conduct fact, so neither item reopens.

### Gaps Summary

There are no gaps. The staleness was caused only by README.md:157 (Phase 132-02), which names the security-scan job and four gate jobs. That sentence is accurate at HEAD and is unrelated to DOC-31. The DOC-31 bullet at README.md:47 is unchanged, and its floors re-derive to the same values from the unchanged lockfile. The audit's "engine ranges accept" concern does not hold up: the ranges are the toolchain's dependency `engines.node` entries, not a project `engines` field. The one optional glibc-x64 binary that would bind is excluded by a decision the user confirmed in-phase, and it can only produce an npm warning, never an install failure. All five criteria hold, with the two human-attested criteria backed by 131-05-SUMMARY's live check and 131-UAT.md.

---

_Verified: 2026-11-01T23:12:11Z_
_Verifier: Claude (gsd-verifier)_
