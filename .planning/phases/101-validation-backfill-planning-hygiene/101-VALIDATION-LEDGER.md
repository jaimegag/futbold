# TEST-22 Validation Backfill — Triage Ledger

This ledger records the D-101-02 mechanical triage screen applied to each of the ten phases that
never received a `VALIDATION.md` (79, 81, 82, 83, 84, 85, 87, 92, 94, 95). For each phase's
recorded requirements it answers three mechanical questions only — (1) do the phase's own
SUMMARY/VERIFICATION artifacts name an automated test plus a runnable command, (2) does that test
file exist in the live tree today, (3) does that command pass today — never re-deriving from
requirement text what coverage *ought* to exist (D-101-02). Missing at any of the three is
FLAGGED. A test that exists and passes but cannot distinguish the state it claims to guard is
RESIDUAL-VACUITY (D-101-05) — recorded, never closed, and does not count toward the flag count.

| Phase | Requirement | Named automated test | Command run | Result | Verdict |
|---|---|---|---|---|---|
| 79 | OPS-15 | `scripts/__tests__/db-migration.integration.test.sh` (Docker-backed end-to-end proof of `db-import-cloudsql.sh`/`db-export-cloudsql.sh`'s `SQL_INSTANCE_CONN`-driven behavior) | `bash scripts/__tests__/db-migration.integration.test.sh` | `Results: 57 passed, 0 failed` — `self-count OK: db-migration.integration.test.sh — 57 == README` | CLEAN |
| 79 | OPS-16 | `scripts/__tests__/identity-scrub.test.sh` | `bash scripts/__tests__/identity-scrub.test.sh` | `Results: 45 passed, 0 failed` — `self-count OK: identity-scrub.test.sh — 45 == README` | CLEAN |
| 81 | BACK-02 | `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java` | `mvn -B test -Dtest=NoDeprecatedMockAnnotationsTest,PlayerBuilderDefaultsTest` | `Tests run: 2, Failures: 0` (this class); overall `Tests run: 6, Failures: 0, Errors: 0, Skipped: 0` — `BUILD SUCCESS` | CLEAN |
| 81 | BACK-03 | `backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java` | `mvn -B test -Dtest=NoDeprecatedMockAnnotationsTest,PlayerBuilderDefaultsTest` | `Tests run: 4, Failures: 0` (this class); overall `Tests run: 6, Failures: 0, Errors: 0, Skipped: 0` — `BUILD SUCCESS` | CLEAN |
| 82 | VIEW-06 | `frontend/src/features/tournament/LeagueStandingsTable.test.tsx` | `npx vitest run --no-file-parallelism src/features/tournament/LeagueStandingsTable.test.tsx` (run from `frontend/`) | `LeagueStandingsTable.test.tsx (17 tests)` — all 17 passed | CLEAN |
| 82 | UX-09 | `frontend/src/features/tournament/TournamentTable.test.tsx` | `npx vitest run --no-file-parallelism src/features/tournament/TournamentTable.test.tsx` (run from `frontend/`) | `TournamentTable.test.tsx (13 tests)` — all 13 passed | CLEAN |
| 82 | UX-10 | `frontend/src/features/match/MatchDetailPage.test.tsx` (`resolveBackTarget` origin-aware navigation) | `npx vitest run --no-file-parallelism src/features/match/MatchDetailPage.test.tsx` (run from `frontend/`) | `MatchDetailPage.test.tsx (30 tests)` — all 30 passed | CLEAN |
| 83 | TOOL-01 | `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` (fixture sweep proving the patched `countReal` accumulator against the real installed `audit-open --json` verb) | `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` | `PASS [non-vacuity] executed 10/10 assertions, 0 failed` — `=== SWEEP PASSED ===` | CLEAN |
| 83 | TOOL-02 | none — no automated test or runnable command names TOOL-02 (triage-before-patch discipline) anywhere in 83-01/83-02/83-03's SUMMARY or 83-VERIFICATION.md. Its sole evidence is the `83-TRIAGE.md` document and the todo's prose "Route taken" sections, verified by direct reading, not by execution. | none exists to run | none exists to run | FLAGGED |
| 84 | TEST-07 | `scripts/__tests__/failsafe-binding.test.sh` (Failsafe binding to `integration-test`+`verify`, `failIfNoTests=true`) | `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 31 passed, 0 failed` — `self-count OK: failsafe-binding.test.sh — 31 == README` — `=== FAILSAFE-BINDING PASSED ===` | CLEAN |
| 84 | TEST-08 | `scripts/__tests__/failsafe-binding.test.sh` (bypass-corpus non-vacuity guard) | `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 31 passed, 0 failed` — `self-count OK: failsafe-binding.test.sh — 31 == README` — `=== FAILSAFE-BINDING PASSED ===` | CLEAN |
| 84 | TEST-09 | `scripts/__tests__/failsafe-binding.test.sh` (`[its]` no `disabledWithoutDocker`/`@Disabled` escape hatch on any `*IT.java`) | `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 31 passed, 0 failed` — `self-count OK: failsafe-binding.test.sh — 31 == README` — `=== FAILSAFE-BINDING PASSED ===` | CLEAN |
| 85 | TEST-10 | `scripts/__tests__/ci-wiring.test.sh` (`[D-07(1)]`/`[D-11]` on-disk-vs-invoked-vs-README suite enumeration) | `bash scripts/__tests__/ci-wiring.test.sh` | `Results: 41 passed, 0 failed` — `self-count OK: ci-wiring.test.sh — 41 == README` | CLEAN |
| 85 | TEST-11 | `scripts/__tests__/ci-wiring.test.sh` (`[D-07(2)]` executable-bit enforcement) | `bash scripts/__tests__/ci-wiring.test.sh` | `Results: 41 passed, 0 failed` — `self-count OK: ci-wiring.test.sh — 41 == README` | CLEAN |
| 85 | TEST-12 | `scripts/__tests__/ci-wiring.test.sh` + `scripts/__tests__/_helpers.sh`'s `verify_own_assertion_count` (self-count-vs-README drift detection) | `bash scripts/__tests__/ci-wiring.test.sh` | `Results: 41 passed, 0 failed` — `self-count OK: ci-wiring.test.sh — 41 == README` | CLEAN |
| 87 | UX-11 | `frontend/src/features/match/MatchDetailPage.test.tsx` (tournament-badge truncation element-identity assertions) | `npx vitest run --no-file-parallelism src/features/match/MatchDetailPage.test.tsx` (run from `frontend/`) | `MatchDetailPage.test.tsx (30 tests)` — all 30 passed | CLEAN |
| 87 | UX-12 | `frontend/src/components/ScrollToTop.test.tsx` | `npx vitest run --no-file-parallelism src/components/ScrollToTop.test.tsx` (run from `frontend/`) | `ScrollToTop.test.tsx (5 tests)` — all 5 passed | CLEAN |
| 87 | UX-13 | `frontend/src/features/import/ImportHistoryTable.test.tsx` + `frontend/src/features/import/ImportPreviewTable.test.tsx` | `npx vitest run --no-file-parallelism src/features/import/ImportHistoryTable.test.tsx src/features/import/ImportPreviewTable.test.tsx` (run from `frontend/`) | `ImportHistoryTable.test.tsx (3 tests)` + `ImportPreviewTable.test.tsx (3 tests)` — all 6 passed | CLEAN |
| 92 | TOUR-06 | `backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java` | `mvn -B verify -Dit.test=TournamentControllerIT -DfailIfNoTests=false` (run from `backend/`; Docker confirmed up) | `Tests run: 19, Failures: 0, Errors: 0, Skipped: 0` — `BUILD SUCCESS` | CLEAN |
| 92 | STAT-15 | `frontend/src/features/stats/StatsPage.test.tsx` (`defaultTournamentSelection` unit coverage) | `npx vitest run --no-file-parallelism src/features/stats/StatsPage.test.tsx` (run from `frontend/`) | `StatsPage.test.tsx (7 tests)` — all 7 passed | CLEAN |
| 92 | STAT-16 | `backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java` (incl. `seasonWithTournamentButNoStats_appearsInSeasonList`) | `mvn -B verify -Dit.test=AggregateStatsControllerIT -DfailIfNoTests=false` (run from `backend/`; Docker confirmed up) | `Tests run: 5, Failures: 0, Errors: 0, Skipped: 0` — `BUILD SUCCESS` | CLEAN |
| 92 | UX-14 | `frontend/src/features/stats/PlayerMatchBreakdownDialog.test.tsx` | `npx vitest run --no-file-parallelism src/features/stats/PlayerMatchBreakdownDialog.test.tsx` (run from `frontend/`) | `PlayerMatchBreakdownDialog.test.tsx (6 tests)` — all 6 passed | CLEAN |
| 94 | UX-15 | `frontend/src/features/match/MatchesPage.test.tsx` | `npx vitest run --no-file-parallelism src/features/match/MatchesPage.test.tsx` (run from `frontend/`) | `MatchesPage.test.tsx (38 tests)` — all 38 passed | CLEAN |
| 95 | TEST-20 | `scripts/__tests__/failsafe-binding.test.sh` (corpus-machinery paydown; verdict functions proven byte-identical to pre-phase baseline) | `bash scripts/__tests__/failsafe-binding.test.sh` | `Results: 31 passed, 0 failed` — `self-count OK: failsafe-binding.test.sh — 31 == README` — `=== FAILSAFE-BINDING PASSED ===` | CLEAN |

## Triage Result

**Flag count: 1.** Exactly one row across all ten phases carries `FLAGGED`: **Phase 83, requirement
TOOL-02** ("triage each defect against upstream before patching; record the route"). No automated
test or runnable command names TOOL-02 anywhere in the phase's own SUMMARY/VERIFICATION
artifacts — its sole evidence is the `83-TRIAGE.md` narrative document and the folded todo's prose
"Route taken" sections, both verified by direct reading during the phase's own verification, never
by execution. That satisfies D-101-02's "missing... automated test" flag condition exactly: this is
process/decision discipline, not a code-level correctness property a test can assert.

**RESIDUAL-VACUITY count: 0.** No row was found, while running these twenty-four requirement checks
across ten phases, where a test both passed and was structurally unable to distinguish the state it
claims to guard. This triage did not open test bodies to hunt for vacuity (D-101-02 rules that out as
a mini-audit) — it recorded what surfaced "for free" while running each named command, per D-101-05 —
and nothing surfaced. Zero vacuity rows is a real, reported outcome, not an unexamined gap.

**Selected D-101-03 branch: INLINE.** The measured flag count (1) is ≤ 3, so plan 101-04 audits the
one flagged phase — **Phase 83, TOOL-02** — inline, by the orchestrator, with no operator-issued
`/gsd-validate-phase` dispatch required. This is the smaller of the two branches D-101-03 defines,
selected purely because the measured input (1) sits under the threshold (3 or fewer), not by
preference.

**Location note (D-101-08):** this ledger deliberately lives inside the phase directory
(`.planning/phases/101-validation-backfill-planning-hygiene/`) rather than directly under
`.planning/`. A tracked file directly under `.planning/` would be a new top-level entry, and
`scripts/__tests__/archive-policy.test.sh` group 2 enumerates those from `git ls-tree HEAD
.planning/` and requires a backtick-quoted classification row in CLAUDE.md for each one — landing
this file there would red that suite, which gates `test-scripts`, which gates `deploy` in both
`.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`. Placing it inside the
phase directory adds no top-level `.planning/` entry, so no table edit is required, and it
archives with the phase at the v5.2 close like every other phase-scoped artifact.
