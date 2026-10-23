---
phase: 128-address-tech-debt-v6-0-review-residuals
plan: 03
subsystem: backend-player-tournament
tags: [spring, jdbc, testcontainers, review-residuals, copy]

requires:
  - phase: 124-roster-rework
    provides: "124 IN-02 and IN-03 review findings (whole-team activity queries on create, literal ids in IT seeds)"
  - phase: 126-residuals-paydown
    provides: "126 IN-02 and IN-03 review findings (tier comparator comment, lock note drifting from the 409 message)"
provides:
  - "PlayerService.NO_ACTIVITY: empty activity snapshot used by create only"
  - "PlayerControllerIT insertTournament and insertMatch helpers (INSERT ... RETURNING id); both seed blocks reference only captured ids"
  - "squad-size lock note and TournamentService.SQUAD_SIZE_FIXED_MESSAGE as one byte-identical sentence with keep-in-sync comments"
  - "tier comparator comment stating pct is monotone in minutes"
affects: [128-04 disposition files (greps commit subjects for 124 IN-02, 124 IN-03, 126 IN-02, 126 IN-03)]

actuals:
  tokens: 3850
  tasks: 3
  commits: 4
plan_head_before: c82fa195f67574afe2a1bee406c4e35588f6ee28
plan_head_after: e3a258b0ac4338a23153f03b5bc33c21c365aeb4
commits: 4

tech-stack:
  added: []
  patterns:
    - "Test seeds take database-assigned ids through INSERT ... RETURNING id helpers, so sequences always know the highest id"
    - "Cross-language shared copy kept byte-identical by a keep-in-sync comment at each end, no new guard"

key-files:
  created: []
  modified:
    - backend/src/main/java/com/futbold/player/PlayerService.java
    - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
    - backend/src/main/java/com/futbold/tournament/TournamentService.java
    - frontend/src/features/tournament/TournamentForm.tsx
    - frontend/src/features/tournament/TournamentForm.test.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.tsx

key-decisions:
  - "D-128-05 applied as written: create answers from NO_ACTIVITY; the other six single-player paths keep loadActivity()"
  - "D-128-10 keeps the trailing period in both copies (supersedes D-126-05's period-less inline wording)"

requirements-completed: []

coverage:
  - id: D1
    description: "Player create no longer runs whole-team activity queries; POST response still carries lastAppeared null, joinedSeason null and an empty lastSeasonPositionMinutes list, and a duplicate jersey still returns 409 (124 IN-02, D-128-05)"
    verification:
      - kind: integration
        ref: "backend/src/test/java/com/futbold/player/PlayerControllerIT.java#createPlayer_returnsCreatedWithId, duplicateJerseyNumber_returns409"
        status: pass
    human_judgment: false
  - id: D2
    description: "PlayerControllerIT seeds use database-assigned tournament and match ids via RETURNING id; no literal id left (124 IN-03, D-128-06)"
    verification:
      - kind: integration
        ref: "mvn -B -f backend/pom.xml verify (all 9 ITs, 118 Failsafe tests, 0 failures)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Tier comparator comment says order is effectively by minutes; comparator line byte-identical (126 IN-02, D-128-09)"
    verification:
      - kind: other
        ref: "git diff 9b0677e9 -- PlayerTradingCard.tsx shows only comment lines changed (non-comment diff count 0)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Lock note and 409 message are byte-identical with keep-in-sync comments at both ends (126 IN-03, D-128-10)"
    verification:
      - kind: unit
        ref: "frontend/src/features/tournament/TournamentForm.test.tsx (7 tests) plus node byte-identity check across TournamentForm.tsx and TournamentService.java"
        status: pass
    human_judgment: false
  - id: D5
    description: "Frontend gate and backend unit suite green after the string and comment changes"
    verification:
      - kind: other
        ref: "npm run lint && npm run build && npm run test -- --no-file-parallelism (FRONTEND_GATE_OK, 53 files, 670 tests); mvn -B test (201 tests, BUILD SUCCESS)"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-10-23
status: complete
---

# Phase 128 Plan 03: Empty activity on create, generated-id IT seeds, one lock sentence

**Player create answers from a NO_ACTIVITY constant instead of whole-team aggregates, the player IT seeds take database-assigned tournament and match ids through RETURNING id helpers, the tier comparator comment says pct follows minutes, and the squad-size lock note matches the 409 message byte for byte.**

## Performance

- **Duration:** about 5 min
- **Started:** 2026-10-23T13:25Z
- **Completed:** 2026-10-23T13:30Z
- **Tasks:** 3 (Task 3 landed as two commits, one per finding)
- **Files modified:** 6

## Accomplishments

- `PlayerService.create` passes `NO_ACTIVITY` (`new PlayerActivity(Map.of(), Map.of(), Map.of())`) to `toResponse`. The six other single-player paths still call `loadActivity()`; no per-player query variant was added (124 IN-02).
- `createPlayer_returnsCreatedWithId` now pins `lastAppeared()` null, `joinedSeason()` null and `lastSeasonPositionMinutes()` non-null and empty on the POST body.
- `seedActivity` and `seedPositionMinutes` build tournaments `t1..t3`/`t1..t5` and matches `m1..m5` through the new `insertTournament` and `insertMatch` helpers (`RETURNING id`, date passed as an ISO string cast to DATE). `match_squads`, `player_match_stats` and every `insertStat` call use the captured ids. No assertion changed (124 IN-03).
- `PlayerTradingCard.tsx` carries a two-line comment that pct is monotone in minutes over one shared total; the comparator line is untouched (126 IN-02).
- The form's lock note gained its trailing period, so it equals `SQUAD_SIZE_FIXED_MESSAGE`; each side has a "keep byte-identical" comment naming the other file. `TournamentForm.test.tsx` `LOCK_NOTE` follows (the 409 case now uses `new Error(LOCK_NOTE)` and `findByText(LOCK_NOTE)`); no test was added (126 IN-03).

## Task Commits

Commit subjects carrying the finding ids (for 128-04):

1. **Task 1 (tracer): empty activity snapshot** - `c777ca49` (`refactor(128-03): empty activity snapshot on player create (124 IN-02)`)
2. **Task 2: generated-id IT seeds** - `5f490250` (`test(128-03): seed player IT tournaments and matches on database-assigned ids (124 IN-03)`)
3. **Task 3a: tier comparator comment** - `6390b29f` (`docs(128-03): say the tier comparator orders effectively by minutes (126 IN-02)`)
4. **Task 3b: lock note and 409 message** - `e3a258b0` (`fix(128-03): make the squad-size lock note and the 409 message one sentence (126 IN-03)`)

## Verification results

- **Task 1:** `mvn -B -f backend/pom.xml verify -Dit.test=PlayerControllerIT` exit 0, Failsafe `Tests run: 17, Failures: 0, Errors: 0`. `duplicateJerseyNumber_returns409` passed (its log shows the expected `players_jersey_number_key` violation raised at the IDENTITY insert, inside the try). No red-check, as the plan states: D-128-05 changes no observable output.
- **Task 2:** the same IT class again, 17/0/0. Then full `mvn -B -f backend/pom.xml verify`: exit 0, Surefire 201 tests, Failsafe 118 tests, 0 failures, 0 errors across all nine ITs (PlayerViewControllerIT 36, PlayerViewDeactivatedResolutionIT 2, MatchControllerIT 23, V17MatchFormationMigrationIT 1, V13BackfillMigrationIT 1, TournamentControllerIT 32, V16PositionRewriteMigrationIT 1, AggregateStatsControllerIT 5, PlayerControllerIT 17). BUILD SUCCESS.
- **Task 3:** the two touched frontend files, 2 files / 38 tests passed. `npm run lint && npm run build && npm run test -- --no-file-parallelism && echo FRONTEND_GATE_OK` exited 0: `FRONTEND_GATE_OK`, no `error TS`, `Test Files 53 passed (53)`, `Tests 670 passed (670)`. `mvn -B -f backend/pom.xml test`: 201 tests, 0 failures, BUILD SUCCESS.

## Acceptance criteria (re-run)

- Task 1: `NO_ACTIVITY` occurrences 2; `loadActivity()` inside `create` 0; `loadActivity()` total 7 (six calls plus the declaration); `lastSeasonPositionMinutes()).isNotNull().isEmpty()` present.
- Task 2: `INSERT INTO (tournaments|matches) (id` 0; `insertStat([0-9]` 0; `(N, ?` literal-beside-placeholder 0; `RETURNING id` 3; both helpers present.
- Task 3: the lock sentence appears once in each of `TournamentForm.tsx` and `TournamentService.java`; no `change it$` line in the form; node byte-identity check exits 0; `D-128-10` present in both; `LOCK_NOTE` has the period and no `LOCK_NOTE}.` remains; comparator line byte-identical and `D-128-09` present; non-comment diff lines in `PlayerTradingCard.tsx` against `9b0677e9`: 0.

## Deviations from Plan

None - plan executed exactly as written. Task 3 was committed as two commits (one per finding) so each commit subject carries exactly one finding id; the plan allowed subjects "carrying" both ids.

## Known Stubs

None.

## Threat Flags

None. No new network surface, auth path or schema change; T-128-05 and T-128-06 are mitigated as planned (IDENTITY insert still raises inside the try and the IT pins the POST shape; the two lock strings are byte-identical with comments at both ends).

## Self-Check: PASSED

- All six modified files exist and are committed (`git status --short` clean before this SUMMARY).
- Commits `c777ca49`, `5f490250`, `6390b29f`, `e3a258b0` are ancestors of HEAD.
