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
| 83 | TOOL-02 | none — no automated test or runnable command names TOOL-02 (triage-before-patch discipline) anywhere in 83-01/83-02/83-03's SUMMARY or 83-VERIFICATION.md. Its sole evidence is the `83-TRIAGE.md` document and the todo's prose "Route taken" sections, verified by direct reading, not by execution. | none exists to run | none exists to run | FLAGGED → **RESIDUAL** (deep-audited by plan 101-04; see Deep-Pass Outcome below) |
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

## Deep-Pass Outcome (plan 101-04)

**Phase 83, requirement TOOL-02 — outcome: RESIDUAL.** Not a genuine zero-coverage GAP under
D-101-04's bar (a requirement a real, passing test is owed), and not COVERED (no test exists
anywhere that triage could have missed). Recorded as a named residual with the structural reason
below, per D-101-05's vocabulary extended to non-vacuity findings by this plan's own instruction.

**Evidence read during the deep pass**, beyond what the triage screen already surfaced:
- `83-TRIAGE.md` — the full per-defect triage table, three detail sections, and an
  `## Authorization Verdict` section recording the route taken for each of the three gsd-core
  defects the phase patched, filed-upstream-declined, or left unpatched.
- `83-02-PLAN.md`, Task 1 `<precondition>` — literally quotes "Defect 1 — LOCAL PATCH AUTHORIZED"
  from `83-TRIAGE.md`'s verdict, gating the one code change (the local `audit.cjs` patch) on the
  triage having already run and reached that verdict.
- `83-VERIFICATION.md` — Observable Truth #5, "Triage strictly precedes any patch to the installed
  toolchain", verified `✓ VERIFIED` with evidence "`detect-custom-files --config-dir ~/.claude`
  asserted `custom_count: 0` in every 83-01 task's acceptance criteria, before 83-02 touched
  `audit.cjs`" — an ordering fact checked by direct execution during that phase's own verification
  pass, not by re-reading prose. Truth #2 similarly confirms every route cites concrete upstream
  evidence (search-hit counts or issue/PR numbers with state), by direct inspection of the triage
  document's citations.

**Why this is a residual, not a gap owed a new test:** TOOL-02 states a requirement about the
*order and evidentiary basis* of a one-time human decision sequence during a specific, now-closed
and archived phase (83, closed 2026-08-20) — not an ongoing code behavior with a forward-looking
accident or regression path. Two kinds of automated check were considered and both were rejected
on structural, not effort, grounds:

1. **A document-shape check** (e.g., assert `83-TRIAGE.md` exists and contains an
   `## Authorization Verdict` heading, or that `83-02-PLAN.md` quotes it). This would prove only
   that specific words appear in specific files — it cannot distinguish a genuinely-triaged
   decision from one where the same words were written after the fact. That is exactly the
   "checker for the checker" CLAUDE.md calibration rule 5 warns against: a test that only confirms
   documentation is shaped correctly, never that the underlying discipline was followed.
2. **A git-history-ordering check** (e.g., assert the commit adding `83-TRIAGE.md` precedes the
   commit modifying the out-of-repo `~/.claude/gsd-core/bin/lib/audit.cjs`). The patched file lives
   entirely outside this repository — there is no commit in this repo's history to compare against
   — and even a same-repo formulation would assert a fact about immutable, already-closed history
   that cannot recur or regress. CLAUDE.md calibration rule 1 asks "could this happen by mistake,
   in a hurry, or via a dependency bump?" — for a specific past event with no future occurrence in
   scope, the answer is structurally no: there is no accident path left to guard.

Building either check would therefore add a new guard whose only possible failure mode is "the
words differ from what was written once, in the past" — never an accident this project could make
going forward. The evidence that TOOL-02 was actually honored already exists in the three artifacts
above, verified once by direct reading during Phase 83's own `/gsd-verify-work` pass — the same
evidentiary standard `91-VALIDATION.md` and `93-VALIDATION.md` use for their own Manual-Only rows
(a structural reason, never "wasn't prioritized"). No second round is warranted to manufacture a
test that would only restate what is already on record.

## Closing Summary

| Metric | Count |
|---|---|
| Phases triaged | 10 |
| Requirement rows triaged | 24 |
| Flagged by triage | 1 (Phase 83 / TOOL-02) |
| Deep-audited | 1 |
| GAP outcomes (closed with a new test) | 0 |
| COVERED outcomes (coverage triage could not see) | 0 |
| RESIDUAL outcomes (structural reason recorded, not closed) | 1 (Phase 83 / TOOL-02, this section) |
| RESIDUAL-VACUITY rows (from the triage pass itself) | 0 |
| Gap-closure rounds run | 1 |
| Phases with a written `{NN}-VALIDATION.md` | 0 — no GAP outcome was produced, so D-101-07's hybrid rule writes no validation file for any of the ten phases; this ledger is the complete record for all ten |

All ten phases now carry exactly one recorded audit outcome: nine as CLEAN ledger rows with fresh
passing-test evidence, and Phase 83 as a FLAGGED row resolved to RESIDUAL by this section. No
phase has neither. No new bash suite, Java test, or vitest file was added by this plan — neither
`frontend/` nor `backend/` was touched, so ROADMAP success criterion 5's frontend gate does not
apply to this plan's own changes.
