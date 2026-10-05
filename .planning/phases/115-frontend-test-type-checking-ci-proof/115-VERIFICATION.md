---
phase: 115-frontend-test-type-checking-ci-proof
verified: 2026-10-05T02:45:00Z
status: human_needed
score: 16/16 must-haves verified
covered_files:
  - .planning/phases/115-frontend-test-type-checking-ci-proof/115-01-PLAN.md
  - .planning/phases/115-frontend-test-type-checking-ci-proof/115-01-SUMMARY.md
  - .planning/phases/115-frontend-test-type-checking-ci-proof/115-02-PLAN.md
  - .planning/phases/115-frontend-test-type-checking-ci-proof/115-02-SUMMARY.md
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/player-view/MatchHistoryTab.test.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/tournament/TournamentPage.test.tsx
  - frontend/src/features/tournament/TournamentTable.test.tsx
  - frontend/src/lib/queryClient.test.ts
  - frontend/tsconfig.json
  - frontend/tsconfig.node.json
  - frontend/tsconfig.test.json
covered_digest: "v2:sha256:4566a1cce8315996dbd9b2cffda66816cea0f34605798ae4cc107f1bee601bb4"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Confirm the push/dispatch provenance for TEST-26 (judgment-tier prohibitions, 115-01 and 115-02)"
    expected: "You accept that the single `git push origin main` (19698d15..9c6834bb, 2026-10-05T02:18:36Z) and the single `gh workflow run ci-cloudrun.yml --ref main` (run 37254892608, created 02:18:40Z) were run by the orchestrator in your interactive session at your direction. That satisfies ROADMAP SC-4's 'operator-run push and dispatch' and the plans' 'MUST NOT push/dispatch from an executor' prohibitions."
    why_human: "Both prohibitions are judgment-tier. The plan assigned the push and dispatch to the operator by hand, and they were actually run by the orchestrator agent at your direction. Whether that counts as operator action is your decision. Verifier's non-authoritative verdict: holds. The reflog shows exactly one push, after Plan 01 completed, so the red-first Task 1 commit was never pushed on its own. The push preceded the dispatch, and no Railway run was triggered."
---

# Phase 115: Frontend Test Type-Checking & CI Proof Verification Report

**Phase Goal:** `tsc -b` type-checks every frontend test file, the latent errors are fixed, and one real Cloud Run workflow run shows `test-frontend` green on a cold runner.
**Verified:** 2026-10-05T02:45:00Z
**Status:** human_needed (all automated checks pass; one judgment-tier provenance item for the user)
**Re-verification:** No. This is the initial verification.

## Goal Achievement

Every check below was run by the verifier in this session. None of them relies on SUMMARY claims.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | ROADMAP SC-1 / TEST-24: `tsconfig.test.json` exists and is referenced from `frontend/tsconfig.json`, so `npx tsc -b` type-checks every `*.test.ts(x)`. Neither workflow file is edited | ✓ VERIFIED | `tsconfig.test.json` extends `./tsconfig.app.json`. It sets `tsBuildInfoFile` to `./node_modules/.tmp/tsconfig.test.tsbuildinfo`, includes the test globs and `src/**/*.d.ts`, and sets `exclude: []`. `tsconfig.json` lists it as the third reference. `npx tsc -b` gives rc=0. `git diff --quiet d19713f9 HEAD -- .github` reports GH_UNCHANGED. `tsconfig.app.json` is byte-identical to the base (APP_UNCHANGED). |
| 2 | Coverage edge: `--listFilesOnly` lists every tracked test file exactly once, including the shadowed `CupBracketSection.test.tsx` | ✓ VERIFIED | The listed set and the `git ls-files` set are both 46 files, `diff` finds them equal (LIST_EQUAL), and `uniq -d` finds no duplicates. Both CupBracketSection files are present. |
| 3 | ROADMAP SC-2 / D-09: a deliberate test-file type error makes `tsc -b` fail, and reverting it restores green | ✓ VERIFIED | The verifier re-ran this in an isolated scratch copy, which had its own `node_modules/.tmp` and no symlink to the real one. With `const x: number = "x"` appended to `CupBracketSection.test.tsx` (the files-entry path), `tsc -b` gave rc=2 with TS2322 naming that file. With the same line appended to `queryClient.test.ts` (the include path), it gave rc=2 with TS2322 naming that file. After restoring the files, rc=0. No sentinel was found in the committed diff. |
| 4 | ROADMAP SC-3 / TEST-25: latent errors are fixed and `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | lint rc=0. test rc=0, with 46 test files and 590 tests passing on a parallel run (no serial fallback needed). build rc=0 (only the pre-existing chunk-size advisory). `tsc -b` rc=0. |
| 5 | ROADMAP SC-4 / TEST-26: one push plus one `workflow_dispatch` of Cloud Run shows `test-frontend` green on a real runner, and the URL is recorded | ✓ VERIFIED | `gh run view 37254892608` reports `Cloud Run CI/CD`, `workflow_dispatch`, headSha `9c6834bb…`, status completed, conclusion success. In `test-frontend`, the Type-check, Lint and Unit tests steps all succeeded. The runner is `ubuntu-latest`. The job log shows `Run npx tsc -b` under `working-directory: frontend`, and the step took about 13s, so it was a real check. The URL is recorded in 115-02-SUMMARY.md. Provenance is routed to human review (see Human Verification). |
| 6 | D-03: types are exactly `vite/client`, `vitest/globals` and `node`. There is no jest-dom entry, `brandColorSingleSource.test.ts` is untouched, and the `vi.spyOn(global, …)` calls remain | ✓ VERIFIED | The `types` array matches exactly. `brandColorSingleSource.test.ts` is absent from the phase diff. `GetLinkDialog.test.tsx` still has `vi.spyOn(global, …)` at lines 803 and 815. |
| 7 | D-10: the error count is re-derived at 17 in 7 files, then 0 | ✓ VERIFIED | The verifier re-derived this on the base tree (d19713f9) with the HEAD `tsconfig.json` and `tsconfig.test.json`: 17 errors. By file: PlayerTradingCard 5, GetLinkDialog 7, and one each in MatchHistoryTab, StatsPage, TournamentPage, TournamentTable and queryClient. This matches the SUMMARY map exactly. At HEAD there are 0. The roadmap's "27 in 8" was explicitly a re-count-at-execution figure. |
| 8 | D-05/D-06: fixtures are completed with intent-matching values, with no escapes, no loosened types and no shared fixtures module | ✓ VERIFIED | The diff shows `positions: [], active: true` on all three GetLinkDialog players, `positions: []` on both PlayerTradingCard PlayerInfo literals and on MatchHistoryTab's PLAYER, and `squadSize: null` (plus `isActive: false` in TournamentPage) in both factories. A grep of the added lines for `as any` or `@ts-(expect-error\|ignore\|nocheck)` returns nothing. No non-test source file changed, so no type was loosened. |
| 9 | D-07: four whole-API mock casts become `as unknown as { … }` and keep their literal types | ✓ VERIFIED | The diff shows `as unknown as` at PlayerTradingCard (mockPlayerViewApi, mockStatsApi, mockTournamentsApi) and StatsPage (mockStatsApi). None was rewritten to `vi.mocked`. |
| 10 | TS1484: `MutationFunctionContext` is imported type-only | ✓ VERIFIED | `queryClient.test.ts:3` reads `type MutationFunctionContext`. |
| 11 | D-08: `tsconfig.node.json` includes `vitest.config.ts` and `tsc -b` stays green | ✓ VERIFIED | `"include": ["vite.config.ts", "vitest.config.ts"]`, and `tsc -b` rc=0. |
| 12 | Phase scope: only the 10 `files_modified` paths changed under frontend/, backend/ and .github/. No workflow edit, no new suite or guard, no untracked files | ✓ VERIFIED | Outside `.planning/`, `git diff --name-only d19713f9 HEAD` lists exactly the 10 planned files. `git status --porcelain` is clean. |
| 13 | TEST-26 provenance edge: the run headSha equals origin/main, the frontend/.github trees equal HEAD, and the tsconfig wiring is present at that sha | ✓ VERIFIED | origin/main is `9c6834bb` (after fetch), which matches the run headSha. `git diff --quiet 9c6834bb HEAD -- frontend .github` reports TREE_EQUAL_HEAD (later commits are docs-only). `git show 9c6834bb:frontend/tsconfig.json` contains the test reference. |
| 14 | TEST-26 record: the run URL, id, headSha, test-frontend and Type-check conclusions, and the deploy conclusion are recorded in 115-02-SUMMARY.md | ✓ VERIFIED | All are present, along with `CI_PROOF_OK`. The SUMMARY recorded deploy as "in progress". The verifier's re-read shows the final `deploy` conclusion as **success** (started 02:20:56Z). |
| 15 | D-12: the deploy is an accepted consequence, and the deployed product is unchanged since 19698d15 | ✓ VERIFIED | `git diff --name-only 19698d15 9c6834bb -- frontend/src backend` finds no non-test file. |
| 16 | D-12 ordering edge: the push happened before the dispatch | ✓ VERIFIED | The origin/main reflog shows `update by push` at 2026-10-04 22:18:36 -0400 (02:18:36Z). The run was created at 02:18:40Z. |

**Score:** 16/16 truths verified (0 present-but-behavior-unverified)

### Prohibitions (ADR-550)

| Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|
| No edit to either workflow file | test | Holds at HEAD (verifier-run check) | GH_UNCHANGED from d19713f9..HEAD |
| No `as any` / `@ts-*` suppression, no loosened type | test | Holds at HEAD (verifier-run check) | grep of the added lines is empty, and no non-test source file changed |
| Red-check error not committed | test | Holds at HEAD (verifier-run check) | Diff inspected and no sentinel found. `tsc -b` is green at HEAD |
| Mock casts not restructured to `vi.mocked` or partials | test | Holds at HEAD (verifier-run check) | Diff shows only `as unknown as` |
| No `global` to `globalThis` rewrite, `brandColorSingleSource.test.ts` untouched | test | Holds at HEAD (verifier-run check) | Lines 803/815 are unchanged and the file is not in the diff |
| No new test suite, guard or committed tsconfig check | test | Holds at HEAD (verifier-run check) | Non-planning diff is exactly 10 files, with nothing under `scripts/` |
| No Railway dispatch | test | Holds (verifier-run check) | The newest Railway run is 37087453800 at 19698d15 (2026-10-03), which predates the phase |
| Executor must not push or dispatch (115-01, 115-02) | judgment | **Flagged: human review recommended.** Non-authoritative verdict: holds | One push only, after Plan 01 completed. The orchestrator ran the push and dispatch at the user's direction |

None of the test-tier prohibitions has durable committed enforcement. That is deliberate: CLAUDE.md calibration rules 1 and 5, and Plan 01's own prohibition against adding a guard. Each was checked deterministically at HEAD by the verifier, so none is recorded as an evidence-free pass.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/tsconfig.test.json` | Test project that extends the app config | ✓ VERIFIED | 13 lines, substantive. It is wired through the `tsconfig.json` reference and is reached by `npm run build` and by CI Type-check in both workflows |
| `frontend/tsconfig.json` | Third reference | ✓ VERIFIED | `{ "path": "./tsconfig.test.json" }` |
| `frontend/tsconfig.node.json` | `vitest.config.ts` included | ✓ VERIFIED | `include` matches exactly |
| `115-02-SUMMARY.md` | Run URL and `CI_PROOF_OK` | ✓ VERIFIED | Present |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `tsconfig.json` references | `tsconfig.test.json` | `tsc -b` follows references | ✓ WIRED | Red-check via the include path fails `tsc -b` |
| `tsconfig.test.json` | `tsconfig.app.json` | `extends` | ✓ WIRED | The TS1484 error surfaced at base, which proves `verbatimModuleSyntax` was inherited |
| `tsconfig.test.json` `files` | `CupBracketSection.test.tsx` | literal entry | ✓ WIRED | Red-check via that file fails `tsc -b` |
| `git push` main | run headSha | `workflow_dispatch` on main | ✓ WIRED | headSha matches origin/main |
| CI Type-check (`npx tsc -b`) | `tsconfig.test.json` at the run sha | references | ✓ WIRED | The file and reference exist at `9c6834bb`. The step ran under `working-directory: frontend` |

### Data-Flow Trace (Level 4)

Not applicable. This phase has no runtime data rendering; it changes compiler configuration and test fixtures.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| `tsc -b` covers tests and is green | `cd frontend && npx tsc -b` | rc=0 | ✓ PASS |
| All test files are in the project | `npx tsc -p tsconfig.test.json --listFilesOnly` vs `git ls-files` | 46 = 46, equal, no duplicates | ✓ PASS |
| Red-check (both inclusion paths) | Scratch copy, appended TS2322, `tsc -b` | rc=2, rc=2, then 0 after restore | ✓ PASS |
| Frontend gate | `npm run lint && npm run test && npm run build` | 0 / 0 (46 files, 590 tests) / 0 | ✓ PASS |
| Pre-fix count | Base tree plus the new tsconfigs, `tsc -b` | 17 errors in 7 files | ✓ PASS |
| CI run | `gh run view 37254892608 --json …` | All four jobs succeeded, including Type-check | ✓ PASS |

### Probe Execution

No probes are declared or implied by this phase. Step 7c: SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TEST-24 | 115-01 | `tsc -b` type-checks every test file through a referenced `tsconfig.test.json`, with no workflow edit, and the red-check works | ✓ SATISFIED | Truths 1, 2, 3, 6 |
| TEST-25 | 115-01 | Latent errors fixed, lint/test/build green | ✓ SATISFIED | Truths 4, 7, 8, 9, 10 |
| TEST-26 | 115-02 | One push and dispatch of Cloud Run with `test-frontend` green, URL recorded | ✓ SATISFIED (provenance item routed to human) | Truths 5, 13, 14, 15, 16 |

All three IDs in the plan frontmatter map to Phase 115 in the REQUIREMENTS.md traceability table. No orphaned requirement maps to Phase 115.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (all 10 modified files) | - | TBD/FIXME/XXX, TODO/HACK/PLACEHOLDER | none found | - |
| `frontend/tsconfig.test.json` | 7-9 | WR-01 (from 115-REVIEW.md): a future same-basename `X.test.ts`/`X.test.tsx` pair would be silently dropped from type-checking | ⚠️ Warning (advisory) | Not a current gap, because all 46 of today's files are covered. It is the named residual Plan 01 recorded. The reviewer's suggested fix is to rename `CupBracketSection.test.ts` and drop the `files` entry, which would remove the special case. The disposition is still `open` in 115-REVIEW-DISPOSITION.md |
| `GetLinkDialog.test.tsx` | 50 | IN-01: untyped PLAYER fixture, so `positions` infers as `never[]` | ℹ️ Info | A future drift would be reported at the JSX call site, not at the fixture. It is still caught |
| `frontend/tsconfig.test.json` | 10 | IN-02: `src/**/*.d.ts` glob matches nothing today | ℹ️ Info | Harmless and deliberate (D-02 discretion) |

### Human Verification Required

#### 1. Push/dispatch provenance for TEST-26

**Test:** Confirm that the orchestrator ran the push (`19698d15..9c6834bb`) and the Cloud Run dispatch (run 37254892608) in your interactive session at your direction, and that you accept this in place of the plan's "operator by hand".
**Expected:** Accepted. There was one push, one dispatch, push before dispatch, and no Railway run.
**Why human:** These are judgment-tier prohibitions ("MUST NOT push/dispatch from an executor"), and judgment-tier prohibitions are never silently passed. The verifier's verdict (holds) is non-authoritative.

### Gaps Summary

There are no gaps. The phase goal is achieved in the codebase and in CI:

- `tsc -b` now covers all 46 frontend test files. This was proven by list equality and by a red-check through both the include path and the literal `files` path.
- The 17 latent errors, which the verifier re-derived on the base tree, are fixed without escapes or loosened types. The CLAUDE.md frontend gate is green.
- A cold-runner Cloud Run run at the pushed sha shows `test-frontend` and its `npx tsc -b` Type-check step succeeding. The run also succeeded overall, deploy included.

The only open items are advisory:

- **WR-01:** the same-basename residual. Consider the reviewer's rename fix, or record it as a named residual in the disposition file.
- **The human provenance confirmation above.**

Housekeeping, outside the verification verdict: the origin todo `.planning/todos/pending/2026-10-02-frontend-test-files-never-type-checked.md` is still pending. After UAT it should move to `completed/`. The ROADMAP Phase 115 checkbox is still `[ ]`, which is correct before UAT.

---

_Verified: 2026-10-05T02:45:00Z_
_Verifier: Claude (gsd-verifier)_
