---
phase: 117-formation-aware-9v9-import
plan: 01
subsystem: database
tags: [flyway, postgres, jpa, spring-boot, testcontainers, migration]
status: complete

requires:
  - phase: 116-position-model
    provides: "tournaments.squad_size as the format source; D-116-08 (all 9v9 history in 1-2-1-2-2-1)"
provides:
  - "Flyway V17: nullable matches.formation (VARCHAR(16), CHECK matches_formation_check on '1-2-1-2-2-1' / '1-3-2-3'), backfilled to 1-2-1-2-2-1 for 9v9 matches"
  - "Match.formation entity field and MatchResponse.formation on GET /api/matches and GET /api/matches/{id}"
  - "V17MatchFormationMigrationIT, the ninth IT under Failsafe"
affects: [117-02 import writes the formation at confirm, 117-03 import dialog attach mode reads it]

actuals:
  tokens: 2500
  tasks: 2
  commits: 3
plan_head_before: aeebd840db2b3bf97f7817f0156913ffe6e19569
commits: 3
plan_head_after: b3e30c64ae924ff023c25f499a698a138d7941f3

tech-stack:
  added: []
  patterns:
    - "Raw-Flyway migration IT pinned to an exact target version (V16 precedent), now also for V17"

key-files:
  created:
    - backend/src/main/resources/db/migration/V17__add_match_formation.sql
    - backend/src/test/java/com/futbold/match/V17MatchFormationMigrationIT.java
  modified:
    - backend/src/main/java/com/futbold/match/Match.java
    - backend/src/main/java/com/futbold/match/MatchDto.java
    - backend/src/main/java/com/futbold/match/MatchService.java
    - backend/src/test/java/com/futbold/match/MatchControllerIT.java
    - CLAUDE.md

key-decisions:
  - "D-117-02 stored spelling: the formation string itself in a VARCHAR(16) with a named CHECK, held as a plain String on Match (neither value is a valid Java identifier); plan 02 owns the Java constants"
  - "No prod pre-check gates V17: it adds a nullable column and writes one constant that satisfies the column's own CHECK"
  - "scripts/seed-demo.sql left unedited: seeded 9v9 matches store NULL, which D-117-02 reads as 1-2-1-2-2-1"

requirements-completed: [IMPT-17, IMPT-18]

duration: 4 min
completed: 2026-10-07

coverage:
  - deliverable: "V17 adds matches.formation and backfills exactly the 9v9 matches"
    verification:
      - {kind: test, ref: "backend/src/test/java/com/futbold/match/V17MatchFormationMigrationIT.java#v17AddsFormationAndBackfillsNineVNineMatchesOnly", status: pass}
      - {kind: command, ref: "V17_SHAPE_OK (statements=2 alter_matches=1 update_matches=1)", status: pass}
    human_judgment: false
  - deliverable: "Match API returns the stored formation; match-form create/PUT never set or clear it"
    verification:
      - {kind: test, ref: "backend/src/test/java/com/futbold/match/MatchControllerIT.java#matchResponse_carriesStoredFormation_andTheMatchFormNeverChangesIt", status: pass}
    human_judgment: false
  - deliverable: "mvn -B verify green with nine ITs; CLAUDE.md names nine ITs and V18 next"
    verification:
      - {kind: command, ref: "cd backend && mvn -B verify (VERIFY_OK, 96 tests, 9 ITs)", status: pass}
      - {kind: command, ref: "bash scripts/__tests__/doc-links.test.sh (DOCS_OK)", status: pass}
    human_judgment: false
---

# Phase 117 Plan 01: Store the Match Formation (V17) Summary

**Flyway V17 adds a nullable, CHECK-constrained `matches.formation`, backfills every 9v9 match to `1-2-1-2-2-1`, and the match API now returns it read-only, with the backfill pinned per match by a real-Flyway IT that goes red under a wrong predicate.**

## Accomplishments

- V17 is exactly two statements, `ALTER TABLE matches ADD COLUMN formation ... CONSTRAINT matches_formation_check` and `UPDATE matches ... FROM tournaments ... COALESCE(t.squad_size, 7) = 9`. No other table is written. Its header cites D-117-01, D-117-02, D-116-06/07/08.
- `Match.formation`, `MatchResponse.formation` (between `round` and `result`) and `m.getFormation()` in `toMatchResponse`. `CreateMatchRequest`/`UpdateMatchRequest` are unchanged (D-117-03); a match-form PUT keeps a stored `1-3-2-3`.
- `V17MatchFormationMigrationIT`: migrate to V16, seed a 7v7, two 9v9, an 11v11 and a NULL-squad_size match, migrate to 17 (exactly one migration executed), assert the exact map `{1=(null), 2=1-2-1-2-2-1, 3=1-2-1-2-2-1, 4=(null), 5=(null)}`, then the CHECK accepts `1-3-2-3` and rejects `1-3-2-4` with SQLState 23514.
- CLAUDE.md: nine ITs (two places) and `V10–V17 ... so V18 is the next migration`. Four changed lines.

## Evidence

- **Task 1 RED** (before any production change): `mvn -B test -Dtest=MatchControllerIT` gave `COMPILATION ERROR ... MatchControllerIT.java:[129,37] cannot find symbol` (six such errors: `formation()` on `MatchResponse`, `setFormation` on `Match`), `BUILD FAILURE`.
- **Task 1 GREEN**: `Tests run: 23, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 39.91 s -- in com.futbold.match.MatchControllerIT`, `MATCH_IT_OK`. `V17_SHAPE_OK` printed after `statements=2 alter_matches=1 update_matches=1`.
- **Tracer gate**: `HUMAN_VERIFY_MODE` is end-of-phase and the tracer verify is automated-only, so it was re-run on the committed tree: green, expansion continued.
- **Task 2 IT**: `Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 18.67 s -- in com.futbold.match.V17MatchFormationMigrationIT`, `V17_IT_OK`. The IT has `MigrationVersion.fromVersion("16")` and `("17")`, no `LATEST`, no `@SpringBootTest`.
- **Red-check**: `mutated=0 red_rc=1`; assertion line `org.opentest4j.AssertionFailedError: expected: {1L="(null)", 2L="1-2-1-2-2-1", 3L="1-2-1-2-2-1", 4L="(null)", 5L="(null)"}`; `REDCHECK_OK`. V17 restored with `git checkout`, mutation never committed, scratch log written under the session scratchpad and deleted.
- **Full gate**: `mvn -B verify` exit 0, `Tests run: 96, Failures: 0, Errors: 0, Skipped: 0`, `BUILD SUCCESS`, `Total time: 58.138 s` (wall 59 s, warm local Docker). Nine ITs ran under Failsafe, including `V17MatchFormationMigrationIT`, `V16PositionRewriteMigrationIT` and `MatchControllerIT` (`VERIFY_OK`). Against CLAUDE.md's D-01/D-02 note, one more small raw-Flyway container is far below the +180s shared-container refactor bar.
- **Docs**: `DOCS_OK`, doc-links suite `DOC-LINKS PASSED`. No path moved or deleted, so a working-tree run is adequate.
- **No guard/pom/workflow/seed edit**: `git diff 1441e7bd -- scripts/__tests__/failsafe-binding.test.sh backend/pom.xml .github scripts/seed-demo.sql` is empty.

## Task Commits

1. Task 1 (tracer): `95a4ce24` feat(117-01): store the match formation (V17) and expose it on the match API
2. Task 2: `785c7b19` test(117-01): V17MatchFormationMigrationIT pins the 9v9-only backfill; `b3e30c64` docs(117-01): nine ITs incl. V17MatchFormationMigrationIT; V18 is next

## Deviations from Plan

None - plan executed exactly as written. (Minor: the red-check scratch log was created under the session scratchpad rather than a bare `mktemp`, per CLAUDE.md's scratch-file rule.)

## Assumptions carried forward for UAT

- The column is VARCHAR(16) with CHECK `matches_formation_check`; stored spelling is the formation string, held as a plain `String` on `Match`. Plan 02 owns the two Java constants in `PositionLabelTranslator`.
- No D-116-04-style prod pre-check gates V17 (nullable add plus a constant satisfying its own CHECK).
- The migration IT lives in `com.futbold.match` and pins target 17, asserting exactly one migration executed.
- `scripts/seed-demo.sql` is not edited: a seed loaded after V17 stores NULL on 9v9 matches, read as `1-2-1-2-2-1`.
- Prod 9v9 history means V17's backfill writes real prod rows at the next deploy boot (T-117-01/02 mitigations: exact-map IT, two-statement shape check, red-check).

## Known Stubs

None.

## Threat Flags

None. The only new surface is one read-only JSON field on an authenticated endpoint, already covered by the plan's threat model.

## Next

Ready for 117-02 (CSV import writes and reads the formation).

## Self-Check: PASSED

- V17 file, `V17MatchFormationMigrationIT.java` present on disk; commits `95a4ce24`, `785c7b19`, `b3e30c64` found in `git log`.
- All task acceptance criteria re-run green (V17_SHAPE_OK, MATCH_IT_OK, V17_IT_OK, REDCHECK_OK, VERIFY_OK, DOCS_OK, no guard edit, `git status --porcelain -- backend CLAUDE.md` empty).
