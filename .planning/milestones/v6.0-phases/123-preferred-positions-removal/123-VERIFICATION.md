---
phase: 123-preferred-positions-removal
verified: 2026-10-24T01:39:58Z
status: passed
score: 19/19 must-haves verified (18 by code and test evidence, 1 backstop by operator attestation in 123-UAT.md test 4)
covered_files:
  - ".planning/phases/123-preferred-positions-removal/123-01-PLAN.md"
  - ".planning/phases/123-preferred-positions-removal/123-01-SUMMARY.md"
  - ".planning/phases/123-preferred-positions-removal/123-02-PLAN.md"
  - ".planning/phases/123-preferred-positions-removal/123-02-SUMMARY.md"
  - ".planning/phases/123-preferred-positions-removal/123-03-PLAN.md"
  - ".planning/phases/123-preferred-positions-removal/123-03-SUMMARY.md"
  - ".planning/phases/123-preferred-positions-removal/123-04-PLAN.md"
  - ".planning/phases/123-preferred-positions-removal/123-04-SUMMARY.md"
  - "README.md"
  - "backend/src/main/java/com/futbold/player/Player.java"
  - "backend/src/main/java/com/futbold/player/PlayerDto.java"
  - "backend/src/main/java/com/futbold/player/PlayerService.java"
  - "backend/src/main/java/com/futbold/player/Position.java"
  - "backend/src/main/java/com/futbold/playerview/PlayerViewDto.java"
  - "backend/src/main/java/com/futbold/playerview/PlayerViewService.java"
  - "backend/src/main/resources/db/migration/V18__drop_player_positions.sql"
  - "backend/src/test/java/com/futbold/match/MatchControllerIT.java"
  - "backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java"
  - "backend/src/test/java/com/futbold/player/PlayerControllerIT.java"
  - "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java"
  - "backend/src/test/java/com/futbold/playerview/PlayerViewDeactivatedResolutionIT.java"
  - "backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java"
  - "docs/DB-MIGRATION.md"
  - "frontend/src/api/playerView.ts"
  - "frontend/src/features/cards/CardsPage.test.tsx"
  - "frontend/src/features/player-detail/PlayerDetailPage.test.tsx"
  - "frontend/src/features/player-detail/PlayerPitchView.test.tsx"
  - "frontend/src/features/player-detail/PlayerTradingCard.test.tsx"
  - "frontend/src/features/player-view/MatchHistoryTab.test.tsx"
  - "frontend/src/features/player-view/StatsTab.test.tsx"
  - "frontend/src/features/player-view/StatsTab.tsx"
  - "frontend/src/features/roster/GetLinkDialog.test.tsx"
  - "frontend/src/features/roster/PlayerForm.test.tsx"
  - "frontend/src/features/roster/PlayerForm.tsx"
  - "frontend/src/features/roster/PlayerTable.test.tsx"
  - "frontend/src/features/roster/PlayerTable.tsx"
  - "frontend/src/features/roster/PositionBadge.tsx"
  - "frontend/src/features/roster/columns.tsx"
  - "frontend/src/features/tournament/TournamentDetailPage.test.tsx"
  - "frontend/src/features/tournament/TournamentPage.test.tsx"
  - "frontend/src/types/player.ts"
  - "scripts/__tests__/README.md"
  - "scripts/__tests__/db-migration-fixture.sql"
  - "scripts/__tests__/db-migration.integration.test.sh"
  - "scripts/seed-demo.sql"
covered_digest: "v3:sha256:79cb0096ba79cadaafce1547ef739736f3b0acde01ddf69e069728769cd81696"
covered_files_note: "Same set as the 2026-10-23T13:53:56Z report (commit 64b1b120); every listed file still exists, so nothing was added or dropped. That set already replaced the deleted frontend/src/features/roster/ActualRoleBadge.tsx (Phase 124, 6bd0c349) with its successor PositionBadge.tsx. CLAUDE.md, REQUIREMENTS.md, ROADMAP.md and STATE.md are left out on purpose (CLAUDE.md § Verification fingerprints); CLAUDE.md's criterion 5 evidence is in the report body. Digest computed by verification.fingerprint, not hand-written."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 19/19
  reason: "verification.status read stale: Phase 128's review-fix commits b3ea027a, ad967817 and d5c9e122 edited two covered files, frontend/src/features/roster/columns.tsx and frontend/src/features/roster/PlayerTable.tsx (comment rewording, and buildColumns' sorting parameter made required)"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 123: Preferred Positions Removal Verification Report

**Phase Goal:** A manager manages players without ever choosing preferred positions, and the data and table behind them are gone. Actual positions, which come from the minutes a player played, are the only positions the app shows. The `Position` vocabulary stays, because imports and actual positions use it.
**Verified:** 2026-10-24T01:39:58Z
**Status:** passed
**Re-verification:** Yes. The 2026-10-23T13:53:56Z report (commit 64b1b120, `passed` 19/19) went stale because three Phase 128 review-fix commits edited two covered files. I re-derived the verdicts from the current code at e697ecc9.

## What changed since the previous report

`git diff 64b1b120 HEAD` over `frontend/`, `backend/`, `scripts/`, `README.md` and `docs/` touches six files. Only two are covered by this report:

- **`frontend/src/features/roster/columns.tsx`**: two comment blocks reworded (b3ea027a, ad967817), and `buildColumns`' fourth parameter changed from `sorting: SortingState = []` to `sorting: SortingState` (d5c9e122). The column list is unchanged.
- **`frontend/src/features/roster/PlayerTable.tsx`**: one comment reworded (ad967817). Its only `buildColumns` call (line 74) already passes `sorting`, which is the only caller in `frontend/src`.

The other four changed files (`useMatchMutations.ts` and its test, `TournamentTable.tsx` and its test) are outside this phase's surface. No backend, migration, script or doc file changed. None of the edits touches a position field, column, row or table, so none can affect this goal.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence (current code, e697ecc9) |
|---|-------|--------|----------|
| 1 | SC1 / POS-12: a manager can add a player with only a name and a jersey number, and edit one, with no Main positions field and no position validation error | VERIFIED | `PlayerForm.tsx` schema is `{name, jerseyNumber}` only. `PlayerDto.CreatePlayerRequest` and `UpdatePlayerRequest` carry only `name` and `jerseyNumber`. `PlayerForm.test.tsx` asserts no "Main positions" and the exact `{name, jerseyNumber}` POST and PUT bodies; re-run today, green. `PlayerControllerIT createPlayer_withNameAndJerseyOnly_returns201WithoutPositions` is green in the orchestrator's `mvn -B verify` at HEAD (no backend change since the last report) |
| 2 | SC2 / POS-13: no Preferred Positions on /roster (desktop and mobile) or the Stats tab, and no `positions` field in the player APIs. Actual Positions column, trading card and SubTime import unchanged in behaviour | VERIFIED | `columns.tsx` headers today: three blank (active, jerseyTiebreak, photo), `#`, `Name`, `Actual Positions`, `Last appeared`, `Joined`, `Actions`; none preferred. `PlayerTable.tsx` mobile card keeps only the `Actual` row (line 178). `StatsTab.tsx` renders totals plus `PositionBars` (line 32). `PlayerResponse` is (id, name, jerseyNumber, photoUrl, active, lastAppeared, joinedSeason, lastSeasonPositionMinutes) and `PlayerInfo` is (id, name, jerseyNumber, photoUrl); neither has `positions`. Non-test frontend grep for `.positions` / `positions:` / `Preferred` / `Main positions` / `Pref`: 0 hits. Backend `positions` identifiers appear only in `csvimport` (SubTime CSV header columns, not preferred positions) |
| 3 | SC3 / POS-14: rows exported to an untracked local file before V18 ran, and after V18 the table is gone with the app booted on pre-V18 data | VERIFIED | `local/preferred-positions-20261017.csv` present (Oct 17 23:08), header `id,name,jersey_number,active,positions`. Count-only recount today: `rows=18 entries=65 bad=0`. `git check-ignore` matches `.gitignore:31:local/`; `git ls-files -- local` lists 0 files. The prod read `v18=1 table_gone=true players=18` and run 39093237727 `deploy=success` are historical records (123-04-SUMMARY) |
| 4 | SC4: the DB-migration integration test passes with Docker, and the demo seed loads on V18 | VERIFIED | `scripts/` is unchanged since the previous report (which re-ran the suite green: 56 passed, 0 failed, self-count OK; seed-demo 55 passed) and is still unchanged since the 2026-10-18 live seed load. `grep -rl player_positions scripts`: 0 hits |
| 5 | SC5: CLAUDE.md Database section matches the schema, and both gates pass | VERIFIED | CLAUDE.md:715 reads `11 application tables across V1–V9 migrations` with no player_positions in the list, says V18 drops `player_positions`, and names V19 as next. `sort -V` of the migration dir ends at `V18__drop_player_positions.sql`. Gates at HEAD (orchestrator): frontend lint, build and 673 vitest tests with `--no-file-parallelism` green; backend `mvn -B verify` green |
| 6 | Plan 01: a stale client sending `positions` on update gets 200 and the field is ignored | VERIFIED | `PlayerControllerIT updatePlayer_ignoresStalePositionsField`, green in `mvn -B verify` at HEAD |
| 7 | Plan 01: after V18 the table does not exist, flyway_schema_history has a successful version 18 row, and every IT boots under ddl-auto=validate | VERIFIED | `PlayerControllerIT v18_dropsPlayerPositionsTable` green. `Player.java` has no `ElementCollection` / `CollectionTable` / positions. V18 body is the bare `DROP TABLE player_positions;` |
| 8 | Plan 02: unchanged surfaces byte-identical to 07437a49, and the POSITIONS line unchanged | VERIFIED | Held at phase close (previous reports). Later edits to the trading card, `PositionBadge.tsx`, `actualRole.ts` and the deletion of `ActualRoleBadge.tsx` belong to Phases 124, 126 and 127 by design. Today the `POSITIONS` line in `types/player.ts` and the enum line in `Position.java` both diff empty against 07437a49. `position.test.ts` 5/5 green today |
| 9 | Plan 03: Cloud SQL read flyway max=17 before the export, and the CSV's counts equal players, COPY and position-row counts, with every code valid and in pitch order | VERIFIED | Operator record in 123-03-SUMMARY (`flyway max=17 players=18 position rows=65`, `COPY 18`). Today's count-only recount matches: 18/65, 0 rows with an invalid or out-of-order code |
| 10 | Plan 03: the CSV is gitignored and untracked, and no CSV row or player name is in a tracked file, SUMMARY or commit message | VERIFIED | Ignored and untracked (truth 3). This report prints no CSV row or name |
| 11 | Plan 03: operator approve at the blocking checkpoint before any push or dispatch | VERIFIED | Ordering: CSV 23:08, push 23:19:53, run created 23:19:58 local. Approve confirmed by the operator in 123-UAT.md test 5 (pass) |
| 12 | Plan 03: main pushed once and Cloud Run dispatched once on the pushed commit, with `pushed_sha:` recorded | VERIFIED | `123-03-SUMMARY.md` records `pushed_sha: 4e8d0d357f0131ba5ca6beb9c40f78e090e42122`; historical, unaffected by later commits |
| 13 | Plan 03 (backstop): no roster edit reached prod between the export and the deploy | VERIFIED (operator attestation) | Tagged `verification: backstop`; presence and wiring cannot qualify it and the table is gone. Explicit evidence is the operator's re-affirmation in 123-UAT.md test 4 (pass, 2026-10-18). A past window cannot be changed by later code |
| 14 | Plan 04: the run is workflow_dispatch, headSha equals pushed_sha, and all four jobs are success | VERIFIED | Historical record (123-04-SUMMARY), re-queried with `gh run view 39093237727` in the previous report: success, workflow_dispatch, headSha 4e8d0d35..., four jobs success. Unaffected by later commits |
| 15 | Plan 04: prod booted on V18 | VERIFIED | `deploy=success` and the operator read `v18=1 table_gone=true players=18` (123-04-SUMMARY) |
| 16 | Plan 04: prod /roster, Add Player dialog and Stats tab show no preferred positions after a hard reload | VERIFIED | Operator prod check (123-04-SUMMARY Task 2) and real-browser UAT 123-UAT.md tests 1 to 3 (pass). Current code still renders no preferred surface (truth 2); targeted tests green today |
| 17 | Plan 04: no Railway run for the pushed sha | VERIFIED | Historical; previous report's `gh run list --workflow ci-railway.yml` showed none for 4e8d0d35 or later. Railway has been paused since Phase 125 |
| 18 | Plan 04: a red test job keeps prod on V17 because deploy needs all three test jobs | VERIFIED | `yq` on ci-cloudrun.yml today: `.jobs.deploy.needs` = `[test-backend, test-frontend, test-scripts]`, `.jobs.deploy.if` = `null` |
| 19 | Plan 04 (backstop): a stale tab may error until reload, and after a reload the new bundle never reads the removed field | VERIFIED | `Player` and `PlayerInfo` have no `positions`, `tsc -b` is green in `npm run build` at HEAD, and non-test code has 0 `.positions` reads. The pre-reload error is accepted behaviour, recorded in CLAUDE.md § Database |

**Score:** 19/19 truths verified (0 present-but-behavior-unverified). Truth 13 rests on the operator attestation in UAT, not on code.

### Prohibitions

| Plan | Prohibition | Tier | Disposition | Evidence |
|------|-------------|------|-------------|----------|
| 01 | Must not edit applied migrations V1–V17 | test | VERIFIED | No migration file changed since the previous report, which showed `git diff --stat 07437a49 HEAD` over the migration dir lists only V18. All ITs boot under Flyway validate at HEAD |
| 01 | Must not change SubTime import, actual-position stats, V16 IT, PositionTest or the enum's 16 codes | test | VERIFIED | Enum line diffs empty against 07437a49 today. No backend change since the previous report |
| 02 | Must not touch PositionBadge/POSITION_GROUP, actual-position display, trading card, PositionBreakdownTable, POSITIONS | test | VERIFIED (at phase close) | Empty diff at 3765d1a3 apart from the comment-only review fix. Later edits belong to Phases 124, 126 and 127 by design. Phase 128's edits here are comments and a parameter default |
| 03 | Must not commit the CSV or copy any row or name into tracked output | test | VERIFIED | Truth 10 |
| 03 | Must not push or dispatch before approve | judgment | RESOLVED by human | 123-UAT.md test 5 pass |
| 03 | Must not dispatch Railway | test | VERIFIED | Truth 17 |
| 04 | Must not edit a workflow, re-run Flyway or hand-change Cloud SQL | judgment | RESOLVED by human | 123-UAT.md test 6 pass |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/resources/db/migration/V18__drop_player_positions.sql` | `DROP TABLE player_positions;` | VERIFIED | Present, no IF EXISTS, last migration by version |
| `backend/src/main/java/com/futbold/player/PlayerDto.java` | records without positions | VERIFIED | `lastSeasonPositionMinutes` is Phase 127's actual-position data |
| `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` | raw-JSON tests and V18 assertion | VERIFIED | |
| `scripts/__tests__/db-migration.integration.test.sh` | 11-table assertions | VERIFIED | Unchanged |
| `frontend/src/features/roster/PlayerForm.test.tsx` | form tests | VERIFIED | Green today |
| `frontend/src/types/player.ts` | Player/DTOs without positions, POSITIONS intact | VERIFIED | |
| `frontend/src/api/playerView.ts` | PlayerInfo (id, name, jerseyNumber, photoUrl) | VERIFIED | Lines 80-85 |
| `123-03-SUMMARY.md`, `123-04-SUMMARY.md` | counts-only export record, pushed_sha, run, prod read | VERIFIED | |

`gsd_run query verify.artifacts` today: 4/4, 3/3, 1/1, 1/1 for plans 01 to 04, all exit 0.

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| application.yml | V18 | ddl-auto validate at boot | WIRED (ITs boot at HEAD) |
| db-migration.integration.test.sh | db-migration-fixture.sql | psql ON_ERROR_STOP load | WIRED |
| scripts/__tests__/README.md | db-migration suite | verify_own_assertion_count | WIRED |
| PlayerForm.tsx | api/players.ts | mutateAsync, then fetch body | WIRED (PlayerForm.test asserts the body, green today) |
| types/player.ts | PlayerDto.java | JSON key mirror | WIRED (same eight keys on both sides) |
| StatsTab.tsx | PositionBars.tsx | Actual Positions bars | WIRED (`StatsTab.tsx:32`) |
| 123-03-SUMMARY | CSV / ci-cloudrun.yml | array_position export command; run URL | WIRED |
| ci-cloudrun.yml | V18 | gcloud run deploy boots Flyway | WIRED |

`gsd_run query verify.key-links` today: 3/3, 3/3, 2/2, 1/1, all exit 0.

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| columns.tsx / PlayerTable.tsx Actual Positions | `actualRoleByPlayerId` | `RosterPage` derives it from `Player.lastSeasonPositionMinutes`, which `PlayerService` builds from `player_match_position_minutes` (minutes played). Unchanged by Phase 128 | Yes | FLOWING |
| StatsTab.tsx | `data.positionBreakdown` | `PlayerViewService` sums per-position minutes | Yes | FLOWING |

Neither flow touches preferred positions.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend gate at HEAD | `npm run lint`, `npm run build`, `npm run test -- --no-file-parallelism` (orchestrator) | green, 673 tests | PASS |
| Backend gate at HEAD | `mvn -B verify` (orchestrator) | green, no backend change since | PASS |
| Form, roster, Stats tab, vocabulary drift | `npx vitest run PlayerForm.test.tsx PlayerTable.test.tsx StatsTab.test.tsx position.test.ts --no-file-parallelism` | 4 files, 64 tests passed | PASS |
| buildColumns required `sorting` has every caller passing it | `grep -rn "buildColumns(" frontend/src` | one caller, `PlayerTable.tsx:74`, passes `sorting` | PASS |
| CSV integrity (count-only) | python `csv.DictReader` recount, no rows printed | rows=18 entries=65 bad=0 | PASS |
| Deploy gate shape | `yq '.jobs.deploy.needs, .jobs.deploy.if' ci-cloudrun.yml` | three test jobs, `null` | PASS |

### Probe Execution

Step 7c is not applicable. The phase declares no `probe-*.sh`.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| POS-12 | 01, 02 | Add/edit a player without choosing positions; Main positions field gone | SATISFIED | Truths 1, 6 |
| POS-13 | 01, 02, 04 | No preferred positions on /roster (desktop and mobile) or the Stats tab; the API returns no `positions` | SATISFIED | Truths 2, 16, 19 |
| POS-14 | 01, 03, 04 | Export to a local file, then V18 drops the table; the app boots on V18; both suites pass | SATISFIED | Truths 3, 4, 5, 7, 9, 10, 15 |

No orphaned requirements: REQUIREMENTS.md maps exactly POS-12, POS-13 and POS-14 to Phase 123, all claimed by plans.

### Anti-Patterns Found

No blockers. No TBD, FIXME or XXX markers in the two files changed since the previous report (`columns.tsx`, `PlayerTable.tsx`).

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `V18__drop_player_positions.sql` | 5 | Comment "dropping it at boot races nothing" is inaccurate for the rollout window | Info | Applied and checksum-pinned, so it cannot be edited. The correction lives in CLAUDE.md § Database |

### Human Verification Required

None outstanding. All six items passed UAT (123-UAT.md, 6/6, 2026-10-18): the three real-browser checks, the backstop attestation and the two judgment-tier prohibitions. Phase 128's edits are comments and a parameter default, so they do not change the behaviour UAT covered.

### Gaps Summary

No gaps. The refresh was triggered by comment rewording and a now-required `sorting` parameter in `columns.tsx` and `PlayerTable.tsx`. Neither restores a preferred-position choice, field, column, row or table, and neither touches the `Position` vocabulary. Every roadmap success criterion and plan truth still holds at e697ecc9.

---

_Verified: 2026-10-24T01:39:58Z_
_Verifier: Claude (gsd-verifier)_
