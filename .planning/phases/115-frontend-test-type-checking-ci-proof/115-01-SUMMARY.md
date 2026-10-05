---
phase: 115-frontend-test-type-checking-ci-proof
plan: 01
subsystem: testing
tags: [typescript, tsc, tsconfig, vitest, project-references, fixtures]

requires:
  - phase: 114
    provides: none (independent of the backups phase)
provides:
  - "frontend/tsconfig.test.json: third tsc -b project type-checking all 46 *.test.ts(x) files"
  - "17 latent test-file type errors fixed (stale fixtures, whole-API mock casts, TS1484 import)"
  - "vitest.config.ts under the node project's type-check"
affects: [115-02 CI proof, any future change that adds a required field to Player/PlayerInfo/Tournament]

actuals:
  tokens: 2100
  tasks: 3
  commits: 4

plan_head_before: d60ee5ce29f806d75eabf5adf7d00c0583e0b15f
plan_head_after: 4f690674f9d4c815e0218ea72bb74d3a37114232

tech-stack:
  added: []
  patterns:
    - "Test files get their own tsc project that extends the app config and re-adds vitest/globals + node types; app code stays checked without test globals"
    - "Literal files entry in a tsconfig to bypass the .ts-over-.tsx same-basename include drop"

key-files:
  created:
    - frontend/tsconfig.test.json
  modified:
    - frontend/tsconfig.json
    - frontend/tsconfig.node.json
    - frontend/src/lib/queryClient.test.ts
    - frontend/src/features/stats/StatsPage.test.tsx
    - frontend/src/features/roster/GetLinkDialog.test.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
    - frontend/src/features/player-view/MatchHistoryTab.test.tsx
    - frontend/src/features/tournament/TournamentPage.test.tsx
    - frontend/src/features/tournament/TournamentTable.test.tsx

key-decisions:
  - "tsconfig.test.json extends the app config (no drift), types vite/client + vitest/globals + node, exclude [] (D-01..D-04)"
  - "CupBracketSection.test.tsx listed literally in files: TypeScript drops X.test.tsx when X.test.ts exists"
  - "Fixtures completed with intent-matching values (positions [], active true, squadSize null, isActive false); no type loosened, no escapes, no shared fixtures module (D-05, D-06)"
  - "Whole-API mock casts become 'as unknown as { ... }' keeping their literal types (D-07)"

patterns-established:
  - "Adding a required field to a type now fails tsc -b (build + CI Type-check) at every stale test fixture"

requirements-completed: [TEST-24, TEST-25]

coverage:
  - id: D1
    description: "tsc -b type-checks every frontend test file via tsconfig.test.json (46 of 46), with no workflow edit"
    requirement: TEST-24
    verification:
      - kind: other
        ref: "cd frontend && npx tsc -p tsconfig.test.json --listFilesOnly vs git ls-files (listed=46 tracked=46); npx tsc -b exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "A deliberate test-file type error reds tsc -b and its removal greens it"
    requirement: TEST-24
    verification:
      - kind: other
        ref: "D-09 red-check command: red_rc=2 with one TS2322 on src/lib/queryClient.test.ts, green_rc=0 after restore"
        status: pass
    human_judgment: false
  - id: D3
    description: "Latent test type errors fixed (17 in 7 files to 0) and the frontend gate is green"
    requirement: TEST-25
    verification:
      - kind: other
        ref: "cd frontend && npm run lint && npm run test && npm run build (GATE_OK; 46 files, 590 tests)"
        status: pass
    human_judgment: false

duration: 82min
completed: 2026-10-05
status: complete
---

# Phase 115 Plan 01: Test files under tsc -b Summary

**New `frontend/tsconfig.test.json` (third `tsc -b` reference) type-checks all 46 frontend test files; the 17 latent errors it exposed in 7 files are fixed with intent-matching fixtures and double-casts, and the lint/test/build gate is green.**

## Performance

- **Duration:** 82 min wall-clock (includes a pause on the protected-branch guard until the user set `git.allow_default_branch_commits`)
- **Started:** 2026-10-05T00:36:46Z
- **Completed:** 2026-10-05T01:59Z
- **Tasks:** 3
- **Files modified:** 10 (1 new, 9 modified), all under `frontend/`

## Accomplishments

- `cd frontend && npx tsc -b` (behind `npm run build` and CI's Type-check in both workflows) now covers every `*.test.ts` / `*.test.tsx`. No workflow file was edited.
- The 17 latent errors are cleared; `tsc -b` exits 0.
- Red-check proves the wiring is live in both directions; nothing from it was committed.

## Verification lines

- **TRACER_OK** (Task 1): `listed=46 tracked=46`, `rc=2`, map = 15 errors in 5 files.
- **FIXTURES_OK** (Task 2): `TSC_GREEN`; casts = mockPlayerViewApi, mockStatsApi x2, mockTournamentsApi; `player_lines=50 552 711`; `global_spy_lines=803 815`.
- **REDCHECK_OK** (Task 3), plus `NODE_INCLUDES_VITEST_CONFIG`.
- **GATE_OK** (Task 3): lint, test, build all exit 0.
- **SCOPE_OK** (Task 3): exactly the ten `files_modified` paths changed under `frontend/`, `backend/`, `.github/`; no untracked files there; no type-escape, suppression comment or red-check sentinel among added lines.

### D-10 per-file error maps

| Point | PlayerTradingCard | MatchHistoryTab | GetLinkDialog | StatsPage | TournamentPage | TournamentTable | queryClient | Total |
|---|---|---|---|---|---|---|---|---|
| Before any fix (wiring only) | 5 | 1 | 7 | 1 | 1 | 1 | 1 | **17 in 7 files** |
| After Task 1 | 5 | 1 | 7 | 0 | 1 | 1 | 0 | **15 in 5 files** |
| After Task 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | **0** |

This matches the planner's map and the 2026-10-04 probe exactly. No error appeared in a non-test file, no TS6xxx, no "Cannot find name/module".

### D-09 red-check (captured)

A deliberately mistyped export was appended to `src/lib/queryClient.test.ts`, `tsc -b` was run, and the file was restored with `git checkout`:

```
src/lib/queryClient.test.ts(116,14): error TS2322: Type 'string' is not assignable to type 'number'.
red_rc=2
green_rc=0
```

Exactly one error, naming the file; after restore the file equals HEAD and `tsc -b` exits 0. `git grep RED_CHECK_SENTINEL_115 -- src` is empty.

### D-11 gate

`npm run lint` clean; `npm run test` (parallel run passed, **serial retry did not fire**):

```
Test Files  46 passed (46)
     Tests  590 passed (590)
```

`npm run build` exits 0 (only the pre-existing Vite chunk-size advisory).

## Task Commits

1. **Task 1 (tracer): tsconfig.test.json wired into tsc -b, TS1484 + one cast fixed** - `432b32a3` (build). Red-first by design: `tsc -b` exits non-zero on the 15 pre-existing errors at this commit.
2. **Task 2: stale fixtures and remaining casts completed** - `4b073307` (test). `tsc -b` green.
3. **Task 3: vitest.config.ts under the node project** - `4f690674` (build). Red-check, gate and scope check run on top of it.

**Plan metadata:** the `docs(115-01)` commit that carries this SUMMARY, STATE.md and ROADMAP.md.

Note: `commits: 4` in the frontmatter is the measured `rev-list` count from the ledger base. It includes `0cbcb923 chore(config)`, the coordinator's commit that set `git.allow_default_branch_commits`; the plan itself made three task commits.

## Files Created/Modified

- `frontend/tsconfig.test.json` - new test project: extends app config; `vite/client`, `vitest/globals`, `node` types; literal `CupBracketSection.test.tsx` in `files`; test + `.d.ts` globs; `exclude: []`
- `frontend/tsconfig.json` - third reference
- `frontend/tsconfig.node.json` - `vitest.config.ts` added to `include` (D-08; type-checks clean)
- `frontend/src/lib/queryClient.test.ts` - type-only `MutationFunctionContext` import
- `frontend/src/features/stats/StatsPage.test.tsx` - one `as unknown as` cast
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` - three double casts; `positions: []` in `makeStats` and the zero-stats literal
- `frontend/src/features/roster/GetLinkDialog.test.tsx` - `positions: [], active: true` on PLAYER and both PLAYER_B
- `frontend/src/features/player-view/MatchHistoryTab.test.tsx` - `positions: []` on PLAYER
- `frontend/src/features/tournament/TournamentPage.test.tsx` - `squadSize: null`, `isActive: false` in factory
- `frontend/src/features/tournament/TournamentTable.test.tsx` - `squadSize: null` default ahead of `...overrides`

## Decisions Made

None beyond the plan's D-01..D-11, implemented as specified. The `types` set (`vite/client`, `vitest/globals`, `node`) needed no jest-dom entry and no test-file edit for the environment errors (D-03).

## Deviations from Plan

None - plan executed exactly as written.

The only interruption was procedural, not a deviation: the first dispatch halted before any commit because the pre-commit protected-branch guard treats `main` as protected and `git.allow_default_branch_commits` was unset. The user then set it (commit `0cbcb923`), and execution resumed from Task 1's verified working-tree edits.

## Flagged assumptions carried forward for UAT

- **CupBracketSection same-basename finding (NAMED RESIDUAL).** TypeScript's wildcard `include` ranks `.ts` above `.tsx` for the same basename, so `CupBracketSection.test.tsx` is silently dropped while `CupBracketSection.test.ts` exists. Fixed with a literal `files` entry (fails loudly with TS6053 if that file is renamed or removed). A future same-basename `.test.ts`/`.test.tsx` pair would be dropped the same way; no guard is added (calibration rule 5).
- **Red-first tracer.** Task 1's commit leaves `tsc -b` red on 15 pre-existing errors; Task 2's commit turns it green. Nothing was pushed in between. Pushing and dispatching remain operator-only, in Plan 02.
- **`src/**/*.d.ts` in include** is harmless today (no `.d.ts` under `src/`) and keeps ambient declarations visible to tests later.
- **PlayerTradingCard `PLAYER` (line 74) and `PLAYER_TWO` (line 791)** deliberately unchanged: their target is the component's narrower prop, and `tsc` does not flag them.
- The origin todo `.planning/todos/pending/2026-10-02-frontend-test-files-never-type-checked.md` is **not** moved; it closes by hand after UAT.

## Issues Encountered

None in the work itself. The protected-branch guard pause above.

## Known Stubs

None.

## Threat Flags

None. No new network, auth, file-access or schema surface; compiler config and test fixtures only.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 115-02 (operator checkpoint): push `main`, dispatch `ci-cloudrun.yml` once, confirm `test-frontend` and its Type-check step green. The local gate is green, so the type-check step should pass on a cold runner. Nothing has been pushed or dispatched.

---
*Phase: 115-frontend-test-type-checking-ci-proof*
*Completed: 2026-10-05*

## Self-Check: PASSED
