---
phase: 131-frontend-upgrade-node-wording
plan: 02
subsystem: infra
tags: [npm, dependencies, zod, react-router, vitest, trivy, lockfile]

requires:
  - phase: 131-01
    provides: green baseline gate (53 test files, 673 tests) and the pre-upgrade browser baseline
provides:
  - Every direct frontend dependency at its latest release within its current major, floors equal to the installed versions, no overrides
  - zod 4.6.7 and react-router(-dom) 7.18.5 in the lockfile (CVE-2023-54404 and CVE-2026-53669 gone from the runtime path)
  - Post-sweep scratch scan under one trivy DB snapshot with an empty runtime-fixable CRITICAL/HIGH list (D-04 checkpoint not raised)
affects: [131-03, 131-04]

actuals:
  tokens: 68694
  tasks: 2
  commits: 2
plan_head_before: 1927e9e86166c3950047bc456658c28a6e09075d
plan_head_after: 66c5c0df17cfbaae98ac052d83ed015c93b0fcda

tech-stack:
  added: []
  patterns:
    - "Bumps land with npm 11.21.1 via npx when npm 11.5.1 crashes (see Deviation 1)"
    - "Direct-dependency floors equal the installed lockfile version; typescript keeps ~5.9.x"

key-files:
  created: []
  modified:
    - frontend/package.json
    - frontend/package-lock.json

key-decisions:
  - "Used npm 11.21.1 (npx npm@11.21.1) for the tree refresh because npm 11.5.1 throws 'Cannot read properties of null (reading edgesOut)' on any vitest 4.1.x install"
  - "Raised @eslint/js and tailwindcss floors by hand (npm update left them below the installed version), then re-synced with npm install"

requirements-completed: []

coverage:
  - id: D1
    description: "zod and react-router-dom bumped past their CVEs; the runtime path has no CVE-2023-54404 on a 4.x zod and no CVE-2026-53669"
    requirement: DEP-03
    verification:
      - kind: other
        ref: "Task 1 verifies: T1-GATE-OK and CVE-CARRIERS-OK"
        status: pass
    human_judgment: false
  - id: D2
    description: "All direct dependencies at Wanted with matching floors, tree refreshed in place, gate green with no test weakened, signatures verified, runtime-fixable list empty"
    requirement: DEP-03
    verification:
      - kind: other
        ref: "Task 2 verifies: GATE-NO-WEAKENING-OK, MANIFEST-OK, POSTBUMP-SCAN-OK"
        status: pass
    human_judgment: false

duration: 26 min
completed: 2026-10-28
status: complete
---

# Phase 131 Plan 02: Frontend dependency sweep Summary

**All 36 direct frontend dependencies at their latest release within their current major (zod 4.6.7, react-router-dom 7.18.5, react 19.3.1, vitest 4.1.12), floors raised, tree refreshed in place, gate green at 53 files / 673 tests, trivy findings 158 -> 2 with no runtime-fixable CRITICAL or HIGH left**

DEP-03 is only partly served by this plan (the image rescan, the browser re-check and the record are Plans 03 and 04), so it is not marked complete here.

## Performance

- **Duration:** 26 min (start 2026-10-28T11:46:52Z)
- **Tasks:** 2 executed; Task 3 (D-04 checkpoint) not raised
- **Files modified:** 2 (`frontend/package.json`, `frontend/package-lock.json`); no `frontend/src` change, no `backend/` change

## Accomplishments

- **Tracer (Task 1):** zod 4.3.6 -> 4.6.7 and react-router-dom 7.13.1 -> 7.18.5 (react-router 7.18.5). Printed: `zod 4.6.7, react-router 7.18.5, react-router-dom 7.18.5`, `T1-GATE-OK`, `CVE-CARRIERS-OK`. Gate lines after the tracer: `Test Files: baseline 53, now 53`, `Tests: baseline 673, now 673`. Commit `86ae140c`.
- **Sweep (Task 2):** every other direct dependency to Wanted and the whole tree refreshed in place. `GATE-NO-WEAKENING-OK`, `MANIFEST-OK`, `POSTBUMP-SCAN-OK` all printed. Commit `66c5c0df`.
- **Gate (final):** lint exit 0, build exit 0, vitest ` Test Files  53 passed (53)` and `      Tests  673 passed (673)` (baseline 53 / 673). The parallel run was green on both tasks, so no serial re-run was needed. `git diff 54fdb9a1 -- frontend/src` is empty: no test file deleted, no skip/only/todo/x-prefixed test added.
- **Trivy DB snapshot (one for the phase):** `VulnerabilityDB.UpdatedAt` = `2026-10-28T07:10:42.861393948Z` (DownloadedAt 2026-10-28T11:47:40Z, trivy 0.76.1), stored in `local/131/trivy-db.json`. Every scan below asserted the cached DB still equals it.
- **Scratch lockfile scan (`--include-dev-deps`):** 158 findings at the tracer step (before the sweep, on the T1 tree) -> 2 after the sweep. The 2 remaining rows are one HIGH, `zod 3.25.76` CVE-2023-54404 (fixed 4.6.6), which is the `node_modules/shadcn/node_modules/zod` nested copy, `dev: true`. It is the known dev-only not-affected row from CONTEXT (its only fix is on the 4.x line).
- **Runtime-fixable CRITICAL/HIGH after the sweep (`local/131/131-02-runtime-open.tsv`):** empty (0 rows). `npm audit` also dropped from 30 to 3 vulnerabilities (1 low, 2 high).
- **Signatures (T-131-04):** `670 packages have verified registry signatures` and `232 packages have verified attestations`; no invalid or missing line.
- **D-04 outcome:** checkpoint not raised: no runtime fixable CRITICAL or HIGH after the sweep.

## Before and After (installed lockfile version, floor)

Plan-time and day-of `npm outdated` Wanted columns were identical (checked 2026-10-28). Read on 2026-10-28.

| Package | Before | After | Floor |
|---|---|---|---|
| @hookform/resolvers | 5.2.2 | 5.9.2 | ^5.9.2 |
| @tanstack/react-query | 5.90.21 | 5.105.0 | ^5.105.0 |
| @tanstack/react-table | 8.21.3 | 8.21.3 | ^8.21.3 |
| class-variance-authority | 0.7.1 | 0.7.1 | ^0.7.1 |
| clsx | 2.1.1 | 2.1.1 | ^2.1.1 |
| date-fns | 4.1.0 | 4.4.0 | ^4.4.0 |
| html-to-image | 1.11.13 | 1.11.13 | ^1.11.13 |
| lucide-react | 0.575.0 | 0.575.0 | ^0.575.0 |
| qrcode.react | 4.2.0 | 4.2.0 | ^4.2.0 |
| radix-ui | 1.5.0 | 1.8.1 | ^1.8.1 |
| react | 19.2.4 | 19.3.1 | ^19.3.1 |
| react-dom | 19.2.4 | 19.3.1 | ^19.3.1 |
| react-hook-form | 7.71.2 | 7.91.0 | ^7.91.0 |
| react-router-dom | 7.13.1 | 7.18.5 | ^7.18.5 |
| tailwind-merge | 3.5.0 | 3.7.0 | ^3.7.0 |
| zod | 4.3.6 | 4.6.7 | ^4.6.7 |
| @eslint/js | 9.39.3 | 9.39.5 | ^9.39.5 |
| @tailwindcss/vite | 4.2.1 | 4.3.3 | ^4.3.3 |
| @testing-library/jest-dom | 6.9.1 | 6.9.1 | ^6.9.1 |
| @testing-library/react | 16.3.2 | 16.3.3 | ^16.3.3 |
| @types/node | 24.11.0 | 24.19.2 | ^24.19.2 |
| @types/react | 19.2.14 | 19.3.0 | ^19.3.0 |
| @types/react-dom | 19.2.3 | 19.3.0 | ^19.3.0 |
| @vitejs/plugin-react | 5.1.4 | 5.2.0 | ^5.2.0 |
| eslint | 9.39.3 | 9.39.5 | ^9.39.5 |
| eslint-plugin-react-hooks | 7.0.1 | 7.1.1 | ^7.1.1 |
| eslint-plugin-react-refresh | 0.4.26 | 0.4.26 | ^0.4.26 |
| globals | 16.5.0 | 16.5.0 | ^16.5.0 |
| jsdom | 29.0.1 | 29.1.1 | ^29.1.1 |
| shadcn | 3.8.5 | 3.8.5 | ^3.8.5 |
| tailwindcss | 4.2.1 | 4.3.3 | ^4.3.3 |
| tw-animate-css | 1.4.0 | 1.4.0 | ^1.4.0 |
| typescript | 5.9.3 | 5.9.3 | ~5.9.3 |
| typescript-eslint | 8.56.1 | 8.72.1 | ^8.72.1 |
| vite | 7.3.1 | 7.3.7 | ^7.3.7 |
| vitest | 4.0.18 | 4.1.12 | ^4.1.12 |

`npm outdated --json` after the sweep: current equals wanted for every direct dependency; only Latest-column majors remain (D-04). `npm ls` (depth 0) exits 0. No `overrides` key. The 14 Linux platform-optional packages are all still in the lockfile. The direct-dependency name set equals 54fdb9a1's. No direct dependency changed major line (the `MAJOR-CHANGED` check printed nothing), and `@types/node` stays on 24.

## Lag count (D-03)

`npm outdated --all` lists 112 rows with `current: null` (platform-optional packages of other OSes that are not installed here; not lag) and **31 rows for installed entries whose current differs from wanted**. None is an in-major update that was left undone, apart from two exact pins:

- **Majors of direct dependencies, seen through their dependents (29 rows, D-04 excluded by design):** `@types/node` 24.19.2 (wanted 26.6.5; dependents @inquirer/confirm, @inquirer/core, @inquirer/type, @types/set-cookie-parser, vite, vitest), `eslint` 9.39.5 (wanted 10.13.0; dependents @eslint-community/eslint-utils, @typescript-eslint/eslint-plugin, parser, type-utils, utils, eslint-plugin-react-hooks, eslint-plugin-react-refresh, typescript-eslint), `typescript` 5.9.3 (wanted 6.0.3 or 7.0.2; dependents @typescript-eslint/*, typescript-eslint, cosmiconfig, msw, ts-api-utils) and `vite` 7.3.7 (wanted 8.3.5; dependents @tailwindcss/vite, @vitejs/plugin-react, @vitest/mocker, vitest). These are the peer ranges of those packages reaching the next major, not tree lag.
- **Exact pins by a parent (2 rows):** `aria-query` 5.3.0 (wanted 5.3.2; dependent `@testing-library/jest-dom`; the real holder is `@testing-library/dom`, which pins `5.3.0` exactly) and `lightningcss` 1.32.0 (wanted 1.33.0; dependent `vite`'s optional peer range; the real holder is `@tailwindcss/node`, which pins `1.32.0` exactly). Neither is moved without an `overrides` entry, which D-03 forbids. Neither carries a finding in the scan.

## Task Commits

1. **Task 1 (tracer): zod and react-router-dom past their CVEs** - `86ae140c` (fix)
2. **Task 2: every other direct dependency to Wanted, floors raised, tree refreshed** - `66c5c0df` (chore)
3. **Task 3: D-04 decision** - not raised, no commit

## Files Created/Modified

- `frontend/package.json` - floors raised to the installed versions; no overrides, no new names
- `frontend/package-lock.json` - tree refreshed in place (713 -> 742 lockfile entries; includes `@tailwindcss/oxide-wasm32-wasi` bundled optional entries that the newer tailwind brings, `lockfileVersion` still 3)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] npm 11.5.1 crashes on vitest 4.1.x; tree refreshed with npm 11.21.1**
- **Found during:** Task 2
- **Issue:** `npm update --save` (and every `npm install` that names vitest 4.1.x) failed on the installed npm 11.5.1 with `Cannot read properties of null (reading 'edgesOut')` (`@npmcli/arborist` `#loadPeerSet`). Reproduced from 54fdb9a1's untouched lockfile in a scratch copy, so it is not caused by this plan's state. Every other bump installed fine one at a time. vitest 4.1.x declares `vite` as both a dependency and a peer dependency, which 11.5.1 cannot place; vitest 4.0.18 does not. `--legacy-peer-deps` was rejected: it drops `@testing-library/dom`, `pretty-format` and other peer-resolved packages from the lockfile.
- **Fix:** Reset the two files to the Task 1 commit, ran `npx npm@11.21.1 update --save` in `frontend/` (same major line, official registry package, no new dependency), then raised the two floors `npm update` left behind by hand (`@eslint/js` ^9.39.1 -> ^9.39.5, `tailwindcss` ^4.2.1 -> ^4.3.3) and re-synced the lockfile root with `npx npm@11.21.1 install`. Afterwards `npm ls`, `npm outdated`, `npm audit signatures` and `npm ci --dry-run` all ran clean under the installed npm 11.5.1, and `lockfileVersion` is unchanged (3).
- **Side effect to know:** npm 11.21 reports `esbuild`, `fsevents` and `msw` install scripts as "not yet covered by allowScripts" and does not run them. Lint, tests and build are green without them, so nothing was approved. No `.npmrc` or package.json policy was added.
- **Files modified:** `frontend/package.json`, `frontend/package-lock.json`
- **Commit:** `66c5c0df`
- **Follow-up for Plan 03:** the Docker build runs `npm ci` with the npm that ships in `node:24-alpine`, which must accept this lockfile. `npm ci --dry-run` under 11.5.1 passes locally.

**2. [Rule 3 - Blocking] ANSI colour codes in vitest output (same as Plan 01)**
- **Found during:** Task 1
- **Issue:** the plan's `Test Files ... passed` greps break on colour codes.
- **Fix:** every vitest run in this plan set `FORCE_COLOR=0 NO_COLOR=1` (as the orchestrator instructed). Counts are unaffected.
- **Files modified:** none (logs only)

**Total deviations:** 2 auto-fixed (both blocking). **Impact:** none on scope. The sweep, floors and evidence are exactly what the plan specified; only the npm binary that wrote the lockfile differs.

### Held back (D-05)

None. The gate stayed green on the first run for both tasks, so no code fix and no hold-back were needed; zod and react-router-dom were not held back.

## Issues Encountered

- `eslint@9.39.5` prints `npm warn deprecated: This version is no longer supported`. 9.39.5 is the Wanted release within eslint 9, and eslint 10 is a D-04 excluded major, so it stays. Recorded for the deferred-majors list.
- Rendered build output still carries the pre-existing Vite "chunks larger than 500 kB" notice (not a failure, unchanged by this plan).

## Known Stubs

None. No source file was created or modified.

## Threat Flags

None. No new network endpoint, auth path or trust-boundary file. Register check: T-131-04 (signatures verified, name set unchanged), T-131-05 (counts equal baseline, no weakening), T-131-06 (the 14 platform packages present, lockfile refreshed in place) all hold.

## Next Phase Readiness

- Plan 03 (image rebuild and rescan) can use `local/131/trivy-db.json` as the DB snapshot and `local/131/131-02-postbump-lockfile.json` as the post-sweep lockfile scan; the only remaining lockfile HIGH is the dev-only `zod 3.25.76` under shadcn.
- Plan 03 should confirm `npm ci` inside `node:24-alpine` accepts the lockfile written by npm 11.21.1 (Deviation 1).
- Plan 04 diffs the browser matrix against the Plan 01 baseline; the `/matches/17` 390px overflow (scrollWidth 407) is pre-existing.
- Backend on :8080 was not touched.

---
*Phase: 131-frontend-upgrade-node-wording*
*Completed: 2026-10-28*

## Self-Check: PASSED
