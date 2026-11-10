---
phase: 116-position-roles-format-aware-translation
plan: 01
subsystem: database
tags: [flyway, migration, position-vocabulary, testcontainers, demo-seed]

requires:
  - phase: 70-position-model
    provides: tournaments.squad_size (V13), the format source for V16
provides:
  - V16 format-aware rewrite of player_match_position_minutes (LB/RB to LCB/RCB in 7v7 and 9v9, CM to CDM in 9v9 only)
  - V16PositionRewriteMigrationIT, the eighth IT under Failsafe
  - Demo seed position minutes in post-V16 codes
affects: [116-04]

actuals:
  tokens: 5660
  tasks: 3
  commits: 3
plan_head_before: c1346971fe8fdbb07d10e5f24575abc2224e0416
plan_head_after: 98f660309b4321b4ebb06edcb5720a51886bc292

tech-stack:
  added: []
  patterns:
    - "Migration IT pinned to target 16, not LATEST, so a later migration cannot change what it observes (deliberate deviation from V13BackfillMigrationIT)"

key-files:
  created:
    - backend/src/main/resources/db/migration/V16__format_aware_position_rewrite.sql
    - backend/src/test/java/com/futbold/stats/V16PositionRewriteMigrationIT.java
  modified:
    - CLAUDE.md
    - scripts/seed-demo.sql

key-decisions:
  - "D-116-04 honoured: V16 was written only after the operator's read-only prod pre-check returned collisions=0"
  - "D-116-06/07/08: format from tournaments.squad_size, 11v11 excluded, NULL treated as 7, 9v9 rewritten unconditionally"
  - "player_positions (Preferred Positions) deliberately untouched by V16 and by the demo seed"

requirements-completed: [POS-10, POS-11]

status: complete
---

# Phase 116 Plan 01: Format-aware position rewrite (V16) Summary

**Flyway V16 rewrites stored match history per tournament format (LB/RB to LCB/RCB in 7v7 and 9v9, CM to CDM in 9v9 only), proven through real Flyway on real Postgres, with the demo seed moved to post-V16 codes.**

## D-116-04 gate (Task 1, operator action)

The operator ran the read-only pre-check against prod Cloud SQL on 2026-10-06. V16 did not exist before the reply (verified).

Operator reply, verbatim:

```
collisions=0 null_squad_size=0
```

Query 3 output, verbatim:

```
 fmt | position | rows
-----+----------+------
   7 | CM       |   99
   7 | LB       |   93
   7 | RB       |   89
   9 | CM       |   11
   9 | LB       |   13
   9 | RB       |   10
```

Collisions was 0, so V16 was written. No 11v11 rows exist, and no NULL-format tournament exists.

## Accomplishments

- V16: two `UPDATE ... FROM player_match_stats JOIN matches JOIN tournaments` statements on `player_match_position_minutes` only. Header quotes the counts above and cites D-116-04, D-116-06, D-116-07 and D-116-08.
- `V16PositionRewriteMigrationIT` (package `com.futbold.stats`): own postgres:16 container, raw Flyway to V15, seed 7v7 / 9v9 / 11v11 / NULL history, Flyway to target 16 (one migration executed), exact per-stat maps, 17 rows before and after, the six `player_positions` rows unchanged.
- CLAUDE.md: eight ITs, `V16PositionRewriteMigrationIT` listed, V17 is the next migration.
- Demo seed: position minutes read post-V16 codes; no LB/RB/CM, no repeated pair, Silas Orwin still tops at a non-preferred CAM.

## Task Commits

1. Task 1: D-116-04 gate, operator action, no commit
2. Task 2 (tracer): `a541fb94` feat(116-01): V16 format-aware match-history position rewrite (tracer)
3. Task 3: `86b78078` docs(116-01): V17 is next; eight ITs incl. V16PositionRewriteMigrationIT
4. Task 3: `98f66030` fix(116-01): demo seed position minutes in post-V16 codes

## Verification evidence

**RED run (V16 absent, IT written first).** The seed and V15 assertion passed; the failure is at the V16 migrate call:

```
[ERROR] Tests run: 1, Failures: 0, Errors: 1, Skipped: 0 ... <<< FAILURE! -- in com.futbold.stats.V16PositionRewriteMigrationIT
[ERROR]   V16PositionRewriteMigrationIT.v16RewritesMatchHistoryPerTournamentFormat:109 » Flyway No migration with a target version 16 could be found.
```

**GREEN run:** `Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 26.21 s -- in com.futbold.stats.V16PositionRewriteMigrationIT`. `V16_IT_OK`, and `V16_SHAPE_OK` with `updates=2 on_pmp=2`. `@SpringBootTest` count in the IT is 0 and `MigrationVersion.LATEST` count is 0.

**Red-check (REDCHECK_OK).** Mutating V16's 9v9 predicate to 11 printed `mutated=0 red_rc=1`, with the assertion line:

```
org.opentest4j.AssertionFailedError:
expected: {"CDM"=22, "LCB"=20, "LCM"=24, "RCB"=21, "ST"=23}
```

V16 was restored with `git checkout` and equals HEAD. The mutation was never committed.

**Full gate (VERIFY_OK).** `mvn -B verify`: unit `Tests run: 131, Failures: 0, Errors: 0, Skipped: 0`; Failsafe `Tests run: 94, Failures: 0, Errors: 0, Skipped: 0`; `BUILD SUCCESS`; `Total time: 02:08 min`. Eight ITs ran, including `Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 9.870 s -- in com.futbold.stats.V16PositionRewriteMigrationIT`. The 2:08 figure is a local full `verify` (compile, 131 unit tests, eight ITs), not the cold-CI `test-backend` job. CLAUDE.md's D-01/D-02 bar is a +180s delta on that job; one more single-test container is far below it, so no shared-container refactor is triggered.

**Docs (DOCS_OK).** `doc-links.test.sh` passed, 0 failed.

**Seed.**

```
rows=164 stats=60 lb_rb_cm=0 dup_pairs=0 sum_mismatch=0 silas_top=CAM
SEED_CODES_OK
redistributed: 5:CAM:38 5:CDM:11 5:LM:6 6:CAM:10 6:CDM:35 6:LM:5 29:CAM:35 29:CDM:16 29:LM:7 53:CAM:33 53:CDM:7 53:LM:15
SEED_SCOPE_OK
Results: 55 passed, 0 failed
SEED_SUITE_OK
```

Each comment grep (`GK LCB CB RCB LM CDM RM CAM ST`, `CAM > CDM > RM`, `actual CAM though preferred CDM and CM`) prints 1. No edit to `failsafe-binding.test.sh`, `seed-demo.test.sh`, `seed-demo.sh`, `backend/pom.xml` or `.github`. The real-database proof of the seed is 116-04 Task 1.

## Deviations from Plan

**CLAUDE.md numstat is `4 4`, not the plan's `3 3`.** Plan criterion expected three changed lines. Edit (b) (IT-list) spans two lines in the file: the bold "The eight ITs" header line and the line that appends `V16PositionRewriteMigrationIT`. No reflow occurred. Edits (a) and (c) are one line each. Not a defect.

**IT Javadoc wording.** The first draft's Javadoc mentioned the literal `@SpringBootTest`, which made the plan's `grep -c '@SpringBootTest'` acceptance check print 1. Reworded to "the shared Spring Boot test context" before the commit. No behaviour change.

Otherwise: none. The plan executed as written. No auth gates beyond the planned Task 1 operator checkpoint.

## Flagged assumptions carried forward for UAT

- **POS-11 unclassified by the edge probe.** Reviewed manually; its four boundary cases (7v7 CM kept, 9v9 CM to CDM, 11v11 CM kept, NULL as 7 with CM kept) are all asserted by the IT. No further edge identified.
- **Accepted window (D-116-04).** Prod data can change between the pre-check and the deploy that runs V16. If the manual stats editor adds LCB to a stat holding LB, V16 fails on the new revision's boot and Cloud Run keeps serving the previous revision. This is the loud failure D-116-04 accepts.
- **Scope of D-116-04.** The pre-check covered prod Cloud SQL only. The manual-only Railway database and the local `futbold` dev database were not pre-checked; a collision there fails that boot loudly, which is the same accepted behaviour.
- **Seed header sentence.** The "37-60% band" sentence did not hold for every player before this phase and still does not (GK Owen Marsh 64%); left alone as the plan directs.

## Known Stubs

None.

## Threat Flags

None. The plan takes no untrusted input; V16 touches one table, and the shape check proves no statement names another table.

## Self-Check: PASSED

- FOUND: backend/src/main/resources/db/migration/V16__format_aware_position_rewrite.sql
- FOUND: backend/src/test/java/com/futbold/stats/V16PositionRewriteMigrationIT.java
- FOUND commits: a541fb94, 86b78078, 98f66030
