---
phase: 115-frontend-test-type-checking-ci-proof
verified: 2026-10-05T02:58:39Z
status: passed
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
  - frontend/src/features/tournament/CupBracketSection.test.tsx
  - frontend/src/features/tournament/TournamentPage.test.tsx
  - frontend/src/features/tournament/TournamentTable.test.tsx
  - frontend/src/features/tournament/cupBracketPenaltyGuard.test.ts
  - frontend/src/lib/queryClient.test.ts
  - frontend/tsconfig.json
  - frontend/tsconfig.node.json
  - frontend/tsconfig.test.json
covered_digest: "v2:sha256:e031499ff1db89befda88e465d6ae9cda7ad4fb82c45441c3d1ccf2648f32531"
covered_files_note: "Re-fingerprinted after quick-261004-5ta (8d08b31c). CupBracketSection.test.ts no longer exists (renamed to cupBracketPenaltyGuard.test.ts, 100% similarity); CupBracketSection.test.tsx added because it is the red-check target now reached via the wildcard. Shared planning docs (REQUIREMENTS/ROADMAP/STATE) deliberately excluded per CLAUDE.md."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 16/16
  reason: "Report went stale after quick-261004-5ta (8d08b31c) fixed review WR-01/IN-01 post-phase"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  changed_since_previous:
    - "WR-01 fixed: CupBracketSection.test.ts renamed to cupBracketPenaltyGuard.test.ts; the literal `files` entry dropped from frontend/tsconfig.test.json; wildcard include only, with a comment forbidding same-basename .ts/.tsx test pairs"
    - "IN-01 fixed: GetLinkDialog.test.tsx PLAYER/PLAYER_B typed as Player; renderDialog/setProps take Player | null"
    - "Plan 01 key link 'tsconfig.test.json files array -> CupBracketSection.test.tsx' is superseded by design (no pair left to shadow); coverage is re-proven through the wildcard"
    - "Truth 13 (TEST-26 provenance edge) no longer reads TREE_EQUAL_HEAD: HEAD's frontend tree is ahead of the run sha by 8d08b31c. See advisory ADV-1"
advisory:
  - finding: "ADV-1: the cold-runner CI proof (run 37254892608, headSha a5c3d33a) predates 8d08b31c. HEAD's wildcard-only tsconfig.test.json, the renamed cupBracketPenaltyGuard.test.ts and the retyped GetLinkDialog fixtures have not run on a cold runner. origin/main is still a5c3d33a (8d08b31c unpushed, manual push policy)"
    category: other
    reason: "TEST-26 as written is satisfied: one push + one dispatch ran test-frontend green and proved v5.7's tsc -b and TEST-24's widened scope as the phase delivered them (run tree == phase-close tree 4c639d20). The post-phase change is a 3-file, test-only/config simplification, proven locally (46/46 list equality, red-check through both the .tsx and a .ts file, full gate green). Closes on the next Cloud Run run of main. NOTE: both workflows are `workflow_dispatch` only, so pushing main alone runs nothing; the v5.8 audit's 'push main and let the resulting run serve as the proof' needs a push AND a dispatch. Not a new gap-closure round (CLAUDE.md calibration rule 2); operator's call whether to do it before /gsd-complete-milestone v5.8"
    evidence_status: "local deterministic evidence only; no cold-runner run at HEAD"
---

# Phase 115: Frontend Test Type-Checking & CI Proof Verification Report

**Phase Goal:** A frontend test fixture can no longer drift from its type without a compiler error, because `tsc -b` (the step behind `npm run build` and CI's Type-check) covers the test files, and one real run of the Cloud Run workflow proves that wider check, along with v5.7's `tsc -b` fix, on a cold runner.
**Verified:** 2026-10-05T02:58:39Z
**Status:** passed (one advisory residual, ADV-1)
**Re-verification:** Yes. The prior report (passed, 16/16) went stale when quick task 261004-5ta (`8d08b31c`) changed `tsconfig.test.json`, renamed a test file and retyped GetLinkDialog fixtures after the phase closed.

Every check below was run by the verifier in this session at HEAD `88ae8afa`. None relies on SUMMARY claims.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC-1 / TEST-24: `tsconfig.test.json` is referenced from `frontend/tsconfig.json`, so `npx tsc -b` type-checks every `*.test.ts(x)`. Neither workflow file is edited | ✓ VERIFIED | `tsconfig.test.json` extends `./tsconfig.app.json`, has its own `tsBuildInfoFile`, includes `src/**/*.test.ts`, `src/**/*.test.tsx`, `src/**/*.d.ts`, `exclude: []`, and now has **no `files` entry**. `tsconfig.json` lists it as the third reference. `git diff --quiet 33d191b2 HEAD -- .github` → GH_UNCHANGED. `tsconfig.app.json` → APP_UNCHANGED |
| 2 | Coverage edge: `--listFilesOnly` lists every tracked test file exactly once | ✓ VERIFIED | Re-checked after the rename: listed 46, `git ls-files` 46, `diff` equal (LIST_EQUAL), `uniq -d` 0. Both `CupBracketSection.test.tsx` and `cupBracketPenaltyGuard.test.ts` are listed. `CupBracketSection.test.tsx` is now reached via the wildcard. Zero same-basename `.ts`/`.tsx` test pairs remain in the tree |
| 3 | SC-2 / D-09: a deliberate test-file type error makes `tsc -b` fail; reverting restores green | ✓ VERIFIED | Re-run in an isolated scratch copy (session scratchpad, git-tracked files only; per-entry `node_modules` symlinks, with `.tmp` a real separate directory). Baseline rc=0. TS2322 appended to `CupBracketSection.test.tsx` → rc=2, `CupBracketSection.test.tsx(174,7): error TS2322`. Restore → rc=0. TS2322 appended to `cupBracketPenaltyGuard.test.ts` → rc=2, `cupBracketPenaltyGuard.test.ts(108,7): error TS2322`. Restore → rc=0. Scratch copy removed; repo `git status --porcelain` clean |
| 4 | SC-3 / TEST-25: latent errors fixed, and `npm run lint && npm run test && npm run build` pass | ✓ VERIFIED | lint rc=0. test rc=0: 46 files, 590 tests, parallel run (no serial fallback needed). build rc=0, with only the pre-existing chunk-size advisory |
| 5 | SC-4 / TEST-26: one push + one `workflow_dispatch` of Cloud Run shows `test-frontend` green on a real runner, URL recorded | ✓ VERIFIED | `gh run view 37254892608`: `Cloud Run CI/CD`, `workflow_dispatch`, headSha `a5c3d33a`, conclusion success. Jobs test-backend, test-frontend (Type-check step success), test-scripts and deploy all success. URL recorded in 115-02-SUMMARY.md. Provenance was accepted by the user in 115-UAT.md (1/1 pass). Not re-raised |
| 6 | D-03: types exactly `vite/client`, `vitest/globals`, `node`; `brandColorSingleSource.test.ts` untouched; `vi.spyOn(global, …)` kept | ✓ VERIFIED | `types` array matches. `src/features/stats/brandColorSingleSource.test.ts` is unchanged since 33d191b2. `GetLinkDialog.test.tsx:804,816` still `vi.spyOn(global, …)` (shifted by 1 line from the new `import type { Player }`) |
| 7 | D-10: error count re-derived at 17 in 7 files, then 0 | ✓ VERIFIED (regression only) | Carried from the prior report's base-tree re-derivation. Not re-run: 8d08b31c does not touch the base tree. `tsc -b` at HEAD is 0 (part of the build in truth 4) |
| 8 | D-05/D-06: fixtures completed with intent-matching values, with no escapes, no loosened types and no shared module | ✓ VERIFIED | Grepping the added lines of `git diff -M 33d191b2 HEAD -- frontend` for `as any` and `@ts-(expect-error\|ignore\|nocheck)` finds nothing. No non-test file under `frontend/src` changed. The `positions: []`, `squadSize: null` and `isActive: false` values are present. IN-01 strengthened this: the GetLinkDialog fixtures are now annotated `Player`, so a future required field fails at the fixture |
| 9 | D-07: four whole-API mock casts are `as unknown as { … }` | ✓ VERIFIED | `PlayerTradingCard.test.tsx:64,71,72` and `StatsPage.test.tsx:24`. The `as unknown as Tournament` at `StatsPage.test.tsx:84-85` predates the phase (27abe63c, Phase 92), so the phase did not add it |
| 10 | TS1484: `MutationFunctionContext` is imported type-only | ✓ VERIFIED | `queryClient.test.ts:3` |
| 11 | D-08: `tsconfig.node.json` includes `vitest.config.ts` | ✓ VERIFIED | `"include": ["vite.config.ts", "vitest.config.ts"]`, and the build is green |
| 12 | Phase scope: only planned paths changed under frontend/, backend/ and .github/; no workflow edit, guard or untracked file | ✓ VERIFIED | `33d191b2..HEAD`: the 10 Plan 01 files plus the 8d08b31c rename target `cupBracketPenaltyGuard.test.ts`, which is a post-phase quick task with a 100%-similarity rename. Nothing under `backend/`, `.github/` or `scripts/`. Working tree clean |
| 13 | TEST-26 provenance edge: run headSha equals origin/main, the run tree is the phase's delivered tree, and the wider config exists at that sha | ✓ VERIFIED (with advisory ADV-1) | origin/main = `a5c3d33a` = run headSha. `git diff --quiet a5c3d33a 4c639d20 -- frontend .github` gives RUN_TREE_EQ_PHASE_CLOSE: the run exercised exactly the tree the phase delivered. `a5c3d33a:frontend/tsconfig.json` references the test project. **Not TREE_EQUAL_HEAD any more.** HEAD is ahead by 8d08b31c (`GetLinkDialog.test.tsx`, the rename, `tsconfig.test.json`), which is unpushed. See ADV-1 |
| 14 | TEST-26 record: URL, id, headSha, conclusions in 115-02-SUMMARY.md | ✓ VERIFIED | Present with `CI_PROOF_OK`. Final deploy conclusion re-read as success |
| 15 | D-12: the deploy is accepted; the deployed product is unchanged since 4b43d0b7 | ✓ VERIFIED | No non-test file under `frontend/src` or `backend` changed between 4b43d0b7 and a5c3d33a (prior check). 8d08b31c is test/config-only as well |
| 16 | D-12 ordering: push before dispatch | ✓ VERIFIED (regression only) | Carried from the prior report: reflog push at 02:18:36Z, run created at 02:18:40Z (re-read: `createdAt 2026-10-05T02:18:40Z`) |

**Score:** 16/16 truths verified (0 present-but-behavior-unverified)

### TEST-26 decision (requested by orchestrator)

**TEST-26 as written is still satisfied.** The requirement asks for one operator push and dispatch of Cloud Run that runs `test-frontend` green on a real runner, with the URL recorded. That run must prove v5.7's `tsc -b` change and TEST-24's widened scope. Run 37254892608 did all of that against `a5c3d33a`. That tree is byte-identical under `frontend/` and `.github/` to the phase-close commit `4c639d20`, so the run covered the phase's delivered check, `files` entry included.

What is **not** true is that HEAD's current config has been cold-runner proven. After the phase closed, quick task 261004-5ta changed the mechanism that reaches `CupBracketSection.test.tsx`: the literal `files` entry is gone, and the wildcard now reaches it because the shadowing `.ts` sibling was renamed. It also retyped the GetLinkDialog fixtures. All three changes are proven locally (truths 2, 3, 4). I see no plausible way for that to diverge on Linux. TypeScript is lockfile-pinned. Extension-priority shadowing depends on the basename only, and `cupBracketPenaltyGuard` and `CupBracketSection` differ on both case-sensitive and case-insensitive filesystems. So this is recorded as **advisory ADV-1**, not a gap.

**Correction to the v5.8 milestone audit:** `ci-cloudrun.yml` and `ci-railway.yml` both trigger only on `workflow_dispatch`. Pushing `main` by itself runs nothing. Closing ADV-1 takes a push **and** a Cloud Run dispatch, and that run deploys, which D-12 already accepted.

### Prohibitions (ADR-550)

| Prohibition | Tier | Disposition | Evidence |
|---|---|---|---|
| No edit to either workflow file | test | Holds at HEAD (verifier check) | GH_UNCHANGED 33d191b2..HEAD |
| No `as any` / `@ts-*` / loosened type | test | Holds at HEAD (verifier check) | Added-line grep empty, including 8d08b31c. No non-test `src` change |
| Red-check error not committed | test | Holds at HEAD (verifier check) | `tsc -b` green at HEAD. Verifier's own red-check was done in a scratch copy, removed afterwards, and the repo is clean |
| Mock casts not restructured | test | Holds at HEAD (verifier check) | Only `as unknown as` |
| No `global` → `globalThis` rewrite; brandColor test untouched | test | Holds at HEAD (verifier check) | Lines 804/816; file unchanged |
| No new suite, guard, or committed tsconfig check | test | Holds at HEAD (verifier check) | 8d08b31c added a config comment only, with no checker (calibration rule 5). The future-pair case is a named residual in 115-SECURITY.md T-115-03 |
| No Railway dispatch | test | Holds (verifier check) | Newest Railway run is still 37087453800 at 4b43d0b7 (2026-10-03) |
| Executor must not push or dispatch (115-01, 115-02) | judgment | **Resolved by human**: accepted in 115-UAT.md test 1 (pass) | No new push or dispatch since. origin/main still `a5c3d33a`. Not re-raised |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `frontend/tsconfig.test.json` | Test project extending the app config | ✓ VERIFIED | 11 lines, with a wildcard include and a comment forbidding same-basename pairs. Wired via the reference and reached by `npm run build` and the CI Type-check |
| `frontend/tsconfig.json` | Third reference | ✓ VERIFIED | `{ "path": "./tsconfig.test.json" }` |
| `frontend/tsconfig.node.json` | `vitest.config.ts` included | ✓ VERIFIED | Exact match |
| `115-02-SUMMARY.md` | Run URL and `CI_PROOF_OK` | ✓ VERIFIED | Present |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `tsconfig.json` references | `tsconfig.test.json` | `tsc -b` | ✓ WIRED | Red-check through `cupBracketPenaltyGuard.test.ts` fails `tsc -b` |
| `tsconfig.test.json` | `tsconfig.app.json` | `extends` | ✓ WIRED | Unchanged |
| `tsconfig.test.json` `files` | `CupBracketSection.test.tsx` | literal entry | SUPERSEDED (by design) | Entry removed by 8d08b31c because the shadowing pair no longer exists. The intent (the file is type-checked) is re-proven through the wildcard: it is listed in `--listFilesOnly`, and the red-check through it gives rc=2 |
| `git push` main | run headSha | `workflow_dispatch` | ✓ WIRED | headSha = origin/main = `a5c3d33a` |
| CI Type-check (`npx tsc -b`) | `tsconfig.test.json` at run sha | references | ✓ WIRED (at `a5c3d33a`) | The HEAD variant is not yet run in CI (ADV-1) |

### Data-Flow Trace (Level 4)

Not applicable. The phase changes compiler configuration and test fixtures only.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Test files all in project, no duplicates | `npx tsc -p tsconfig.test.json --listFilesOnly` vs `git ls-files` | 46 = 46, LIST_EQUAL, 0 dups | ✓ PASS |
| No same-basename test pair remains | `git ls-files` test basenames, `uniq -d` | 0 | ✓ PASS |
| Red-check via `.tsx` (wildcard path) | scratch copy, TS2322 in `CupBracketSection.test.tsx` | rc=2 naming file, then rc=0 | ✓ PASS |
| Red-check via `.ts` | scratch copy, TS2322 in `cupBracketPenaltyGuard.test.ts` | rc=2 naming file, then rc=0 | ✓ PASS |
| Frontend gate | `npm run lint && npm run test && npm run build` | 0 / 0 (46 files, 590 tests) / 0 | ✓ PASS |
| CI run | `gh run view 37254892608 --json …` | all 4 jobs success; Type-check success | ✓ PASS |

### Probe Execution

No probes are declared or implied. Step 7c: SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TEST-24 | 115-01 | `tsc -b` type-checks every test file via a referenced `tsconfig.test.json`, no workflow edit, red-check | ✓ SATISFIED | Truths 1, 2, 3, 6 |
| TEST-25 | 115-01 | Latent errors fixed; lint/test/build green | ✓ SATISFIED | Truths 4, 7, 8, 9, 10 |
| TEST-26 | 115-02 | One push and dispatch of Cloud Run; `test-frontend` green; URL recorded; proves the v5.7 `tsc -b` change and TEST-24's scope | ✓ SATISFIED (advisory ADV-1) | Truths 5, 13, 14, 15, 16 and the TEST-26 decision above |

All three plan-frontmatter IDs map to Phase 115 in the REQUIREMENTS.md traceability table (each `Complete`). No orphaned requirement maps to Phase 115.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| all phase-modified files, incl. 8d08b31c | - | TBD/FIXME/XXX, TODO/HACK/PLACEHOLDER, `as any`, `@ts-*` in added lines | none found | - |
| `frontend/tsconfig.test.json` | 9 | IN-02: `src/**/*.d.ts` glob matches nothing | ℹ️ Info | Skipped by operator (115-REVIEW-DISPOSITION.md). Harmless |
| `frontend/tsconfig.test.json` | 7 | A future same-basename `.test.ts`/`.test.tsx` pair would still be silently dropped | ℹ️ Info | Named residual (115-SECURITY.md T-115-03), with no guard per calibration rule 5. A comment at the include warns against it. No pair exists today |

### Human Verification Required

None. The prior provenance item was accepted in 115-UAT.md. ADV-1 is advisory, an optional operator action, and not a verification blocker.

### Gaps Summary

There are no gaps, and the phase goal holds at HEAD:

- `tsc -b` covers all 46 frontend test files through the wildcard alone. The one-off `files` special case is gone, and no same-basename pair remains.
- A type error in a test file, whether `.ts` or `.tsx`, fails the build.
- The CLAUDE.md frontend gate is green.
- A real cold-runner Cloud Run run proved the phase's delivered check together with v5.7's `tsc -b` fix.

There is one residual, ADV-1: the post-phase quick-task tree (`8d08b31c`) is proven locally but has not run in CI. It closes on the next push **plus** Cloud Run dispatch of `main`. A push alone runs nothing, because both workflows are dispatch-only.

---

_Verified: 2026-10-05T02:58:39Z_
_Verifier: Claude (gsd-verifier)_
