---
phase: 123-preferred-positions-removal
verified: 2026-10-23T13:53:56Z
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
covered_digest: "v3:sha256:990bc3d4c044d2d527abb41216f21c300574e52dc2b8d60ab1122a06d02a3e36"
covered_files_note: "Same set as the 2026-10-18 report, with one change: frontend/src/features/roster/ActualRoleBadge.tsx was deleted in 6bd0c349 (Phase 124, ROST-19), so it is dropped and its successor frontend/src/features/roster/PositionBadge.tsx (which now renders the Actual Positions badges) is covered instead. CLAUDE.md, REQUIREMENTS.md, ROADMAP.md and STATE.md are left out on purpose (CLAUDE.md § Verification fingerprints); CLAUDE.md's criterion 5 evidence is in the report body. Digest computed by verification.fingerprint, not hand-written."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 18/19
  reason: "verification.status read stale: Phases 124-128 edited 18 covered files (README.md, PlayerDto.java, PlayerService.java, PlayerControllerIT.java, PlayerViewControllerIT.java, docs/DB-MIGRATION.md, roster/player-detail/tournament tests, PlayerTable.tsx, columns.tsx, types/player.ts, and the deleted ActualRoleBadge.tsx)"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 123: Preferred Positions Removal Verification Report

**Phase Goal:** A manager manages players without ever choosing preferred positions, and the data and table behind them are gone. Actual positions, which come from the minutes a player played, are the only positions the app shows. The `Position` vocabulary stays, because imports and actual positions use it.
**Verified:** 2026-10-23T13:53:56Z
**Status:** passed
**Re-verification:** Yes. The 2026-10-18 report (commit 3765d1a3, `passed` after UAT 6/6) went stale because Phases 124 to 128 edited covered files. I re-derived every verdict from the current code at f97bf314.

The phase goal still holds on current main. No later phase brought back preferred positions: there is no position choice in the form, no `positions` field in any player DTO or frontend type, no Preferred column or Pref row in the UI, and no `player_positions` table or migration that recreates it. The `Position` vocabulary (backend enum and frontend `POSITIONS`) is byte-identical to the pre-phase base 07437a49.

The later changes are deliberate and in scope of their own phases. None of them is a regression against this goal:

- **Phase 124 (Roster Rework).** Added the `Last appeared` and `Joined` roster columns. Made `PositionBadge` render the Actual Positions badges in group colours, and deleted `ActualRoleBadge.tsx`. Dropped `PositionBadge`'s `selected` prop, which only the old preferred-position picker used.
- **Phase 127.** Scoped Actual Positions to the player's last season played, through `PlayerResponse.lastSeasonPositionMinutes`. That field comes from `player_match_position_minutes` (minutes played), not from preferred positions.
- **Phases 126 and 128.** Changed the trading card's tier tie-break and some comments.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence (current code) |
|---|-------|--------|----------|
| 1 | SC1 / POS-12: a manager can add a player with only a name and a jersey number, and edit one, with no Main positions field and no position validation error | VERIFIED | `PlayerForm.tsx:20-22` schema is `{name, jerseyNumber}` only. The form's other field is `Photo (optional)`. `PlayerDto.CreatePlayerRequest` and `UpdatePlayerRequest` carry only `name` and `jerseyNumber`. `PlayerForm.test.tsx:44` asserts no "Main positions". `:61` and `:81` assert `toStrictEqual({name, jerseyNumber})` for the POST and PUT fetch bodies. I re-ran the file: 3/3 pass. `PlayerControllerIT:280 createPlayer_withNameAndJerseyOnly_returns201WithoutPositions` is green in this session's `mvn -B verify` (118 IT, 0 failures) |
| 2 | SC2 / POS-13: no Preferred Positions on /roster (desktop and mobile) or the Stats tab, and no `positions` field in the player APIs. Actual Positions column, trading card and SubTime import unchanged in behaviour | VERIFIED | `columns.tsx` headers: (active), (jerseyTiebreak), photo, `#`, `Name`, `Actual Positions`, `Last appeared`, `Joined`, `Actions`. The two new columns are Phase 124's, and none is preferred. `PlayerTable.tsx:172-186` mobile card keeps only the `Actual` row, gated on `roles.length > 0`. `StatsTab.tsx` renders totals plus `PositionBars` only. `PlayerResponse` is (id, name, jerseyNumber, photoUrl, active, lastAppeared, joinedSeason, lastSeasonPositionMinutes) and `PlayerInfo` is (id, name, jerseyNumber, photoUrl). Neither has `positions`. The raw-JSON `doesNotContainKey("positions")` checks at `PlayerControllerIT:289/306` and `PlayerViewControllerIT:209` are green. Non-test frontend grep for `.positions` / `positions:` / `Preferred` / `Main positions` / `Pref`: 0 hits. The only backend `positions` identifier is `CsvParser`'s SubTime CSV header list (import columns, not preferred) |
| 3 | SC3 / POS-14: rows exported to an untracked local file before V18 ran, and after V18 the table is gone with the app booted on pre-V18 data | VERIFIED | `local/preferred-positions-20261017.csv` is still present (mtime 2026-10-17 23:08) with header `id,name,jersey_number,active,positions`. My count-only recount today: `rows=18 entries=65 bad=0`. `git check-ignore` matches `.gitignore:31:local/`, and `git ls-files -- local` lists 0 files. The prod read `v18=1 table_gone=true players=18` and run 39093237727 `deploy=success` are historical records (123-04-SUMMARY). `gh run view` re-confirmed the run today |
| 4 | SC4: the DB-migration integration test passes with Docker, and the demo seed loads on V18 | VERIFIED | Re-run today with Docker up: `bash scripts/__tests__/db-migration.integration.test.sh` exit 0, `[SC-1] source/target has 11 application tables`, `Results: 56 passed, 0 failed`, `self-count OK ... 56 == README`, 0 `FAIL:` lines. `seed-demo.test.sh`: 55 passed, 0 failed. `scripts/` and `backend/.../db/migration` are unchanged since 3765d1a3, so the 2026-10-18 live seed load (`SEED_ON_V18_OK players=13 v18=1 table_gone=true`) still applies. `grep player_positions scripts`: 0 hits |
| 5 | SC5: CLAUDE.md Database section matches the schema, and both gates pass | VERIFIED | CLAUDE.md:715 reads `11 application tables across V1–V9 migrations`, the list has no player_positions, and it says "V18 is the first migration to remove one: it drops `player_positions`" and "so V19 is the next migration". The migration dir still ends at V18. Gates from this session: `mvn -B verify` BUILD SUCCESS, 201 unit and 118 IT, all nine ITs, 0 failures. `npm run lint` exit 0, `npm run build` exit 0, and `npm run test -- --no-file-parallelism` gave 53 files / 670 tests passed. doc-links: `DOC-LINKS PASSED` |
| 6 | Plan 01: a stale client sending `positions` on update gets 200 and the field is ignored | VERIFIED | `PlayerControllerIT:293 updatePlayer_ignoresStalePositionsField` green in this session's verify |
| 7 | Plan 01: after V18 the table does not exist, flyway_schema_history has a successful version 18 row, and every IT boots under ddl-auto=validate | VERIFIED | `PlayerControllerIT:413 v18_dropsPlayerPositionsTable` is green. `application.yml:9 ddl-auto: validate`. All nine ITs boot. `Player.java` has no `ElementCollection`/`CollectionTable`/positions. V18 is the bare `DROP TABLE player_positions;` |
| 8 | Plan 02: unchanged surfaces byte-identical to 07437a49, and the POSITIONS line unchanged | VERIFIED | At phase close (`git diff --stat 07437a49 3765d1a3`) the only change over the listed files is the comment-only ActualRoleBadge.tsx review fix. Since then Phases 124, 126 and 127 changed `PlayerTradingCard.tsx` (tier tie-break), `PositionBadge.tsx` (now the Actual badge, `selected` prop removed), `actualRole.ts` (last-season source) and deleted `ActualRoleBadge.tsx`. All are deliberate and none reintroduces preferred positions. The `POSITIONS` line diffs empty against 07437a49. `POSITION_GROUP` is still imported by `PositionBreakdownTable.tsx:6`. `position.test.ts` 5/5 pass |
| 9 | Plan 03: Cloud SQL read flyway max=17 before the export, and the CSV's counts equal players, COPY and position-row counts, with every code valid and in pitch order | VERIFIED | Operator record in 123-03-SUMMARY (`flyway max=17 players=18 position rows=65`, `COPY 18`). My count-only recount today matches: 18/65, 0 rows with an invalid or out-of-order code |
| 10 | Plan 03: the CSV is gitignored and untracked, and no CSV row or player name is in a tracked file, SUMMARY or commit message | VERIFIED | Ignored and untracked (truth 3). The 2026-10-18 count-only name scan gave 0 hits. This report prints no CSV row or name |
| 11 | Plan 03: operator approve at the blocking checkpoint before any push or dispatch | VERIFIED | Ordering: CSV 23:08, push 23:19:53, run created 23:19:58 local. The approve itself was confirmed by the operator in 123-UAT.md test 5 (pass) |
| 12 | Plan 03: main pushed once and Cloud Run dispatched once on the pushed commit, with `pushed_sha:` recorded | VERIFIED | `123-03-SUMMARY.md:76 pushed_sha: 4e8d0d357f0131ba5ca6beb9c40f78e090e42122`. `git merge-base --is-ancestor` against origin/main: OK |
| 13 | Plan 03 (backstop): no roster edit reached prod between the export and the deploy | VERIFIED (operator attestation) | Tagged `verification: backstop`, so presence and wiring cannot qualify it. The table is dropped, so no test can re-check it. The explicit evidence is the operator's re-affirmation in 123-UAT.md test 4 (pass, 2026-10-18). Nothing since then can change a past window |
| 14 | Plan 04: the run is workflow_dispatch, headSha equals pushed_sha, and all four jobs are success | VERIFIED | Re-queried today with `gh run view 39093237727`: conclusion success, event workflow_dispatch, headSha 4e8d0d35..., and test-backend, test-frontend, test-scripts and deploy are all success |
| 15 | Plan 04: prod booted on V18 | VERIFIED | `deploy=success`, and the operator read `v18=1 table_gone=true players=18` (123-04-SUMMARY) |
| 16 | Plan 04: prod /roster, Add Player dialog and Stats tab show no preferred positions after a hard reload | VERIFIED | Operator prod check (123-04-SUMMARY Task 2) and local real-browser UAT 123-UAT.md tests 1 to 3 (pass). Current code still renders no preferred surface (truth 2) and the targeted tests are green |
| 17 | Plan 04: no Railway run for the pushed sha | VERIFIED | `gh run list --workflow ci-railway.yml`: latest run e1b40266 (2026-10-16), none for 4e8d0d35 or later |
| 18 | Plan 04: a red test job keeps prod on V17 because deploy needs all three test jobs | VERIFIED | `yq '.jobs.deploy.needs'` on ci-cloudrun.yml gives `[test-backend, test-frontend, test-scripts]`, and `.jobs.deploy.if` is `null` |
| 19 | Plan 04 (backstop): a stale tab may error until reload, and after a reload the new bundle never reads the removed field | VERIFIED | Direct evidence for the load-bearing half. `Player` and `PlayerInfo` have no `positions`, `tsc -b` is green in `npm run build`, and non-test code has 0 `.positions` reads. The pre-reload error is accepted behaviour, recorded in CLAUDE.md § Database |

**Score:** 19/19 truths verified (0 present-but-behavior-unverified). Truth 13 rests on the operator attestation in UAT, not on code.

### Prohibitions

| Plan | Prohibition | Tier | Disposition | Evidence |
|------|-------------|------|-------------|----------|
| 01 | Must not edit applied migrations V1–V17 | test | VERIFIED | `git diff --stat 07437a49 HEAD -- backend/src/main/resources/db/migration` shows only the new V18 file. All nine ITs boot (Flyway validate) |
| 01 | Must not change SubTime import, actual-position stats, V16 IT, PositionTest or the enum's 16 codes | test | VERIFIED | At phase close, the diff over csvimport/ and stats/ was empty. The enum line `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, ST, RW` diffs empty against 07437a49 today. PositionTest.java is present and green |
| 02 | Must not touch PositionBadge/POSITION_GROUP, actual-position display, trading card, PositionBreakdownTable, POSITIONS | test | VERIFIED (at phase close) | Empty diff at 3765d1a3 apart from the comment-only review fix. Later edits belong to Phases 124, 126 and 127 by design and are outside this phase's prohibition |
| 03 | Must not commit the CSV or copy any row or name into tracked output | test | VERIFIED | Truth 10 |
| 03 | Must not push or dispatch before approve | judgment | RESOLVED by human | 123-UAT.md test 5 pass |
| 03 | Must not dispatch Railway | test | VERIFIED | Truth 17 |
| 04 | Must not edit a workflow, re-run Flyway or hand-change Cloud SQL | judgment | RESOLVED by human | 123-UAT.md test 6 pass. `git diff --stat 07437a49 3765d1a3 -- .github` is empty. The later `ci-railway.yml` edits (f15e59de, 1ee6fef3, 5ed1e9b1) are Phase 125's paused-header comments, made after the deploy |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/resources/db/migration/V18__drop_player_positions.sql` | `DROP TABLE player_positions;` | VERIFIED | Present, no IF EXISTS, last migration on disk |
| `backend/src/main/java/com/futbold/player/PlayerDto.java` | records without positions | VERIFIED | Phase 127's `lastSeasonPositionMinutes` is actual-position data |
| `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` | raw-JSON tests and V18 assertion | VERIFIED | Lines 280, 293, 413 |
| `scripts/__tests__/db-migration.integration.test.sh` | 11-table assertions | VERIFIED | Lines 241, 244; re-run green |
| `frontend/src/features/roster/PlayerForm.test.tsx` | form tests | VERIFIED | 3/3 re-run |
| `frontend/src/types/player.ts` | Player/DTOs without positions, POSITIONS intact | VERIFIED | |
| `frontend/src/api/playerView.ts` | PlayerInfo (id, name, jerseyNumber, photoUrl) | VERIFIED | Lines 80-85 |
| `123-03-SUMMARY.md`, `123-04-SUMMARY.md` | counts-only export record, pushed_sha, run, prod read | VERIFIED | |

`gsd_run query verify.artifacts` re-run today: 4/4, 3/3, 1/1, 1/1, all exit 0.

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| application.yml | V18 | ddl-auto validate at boot | WIRED (all nine ITs boot) |
| db-migration.integration.test.sh | db-migration-fixture.sql | psql ON_ERROR_STOP load | WIRED (suite green today) |
| scripts/__tests__/README.md | db-migration suite | verify_own_assertion_count | WIRED (`self-count OK 56`) |
| PlayerForm.tsx | api/players.ts | mutateAsync, then fetch body | WIRED (PlayerForm.test asserts the body) |
| types/player.ts | PlayerDto.java | JSON key mirror | WIRED (id, name, jerseyNumber, photoUrl, active, lastAppeared, joinedSeason, lastSeasonPositionMinutes on both sides) |
| StatsTab.tsx | PositionBars.tsx | Actual Positions bars | WIRED (`StatsTab.tsx:32`) |
| 123-03-SUMMARY | CSV / ci-cloudrun.yml | array_position export command; run URL | WIRED |
| ci-cloudrun.yml | V18 | gcloud run deploy boots Flyway | WIRED |

`gsd_run query verify.key-links` re-run today: 3/3, 3/3, 2/2, 1/1, all exit 0.

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| columns.tsx / PlayerTable.tsx Actual Positions | `actualRoleByPlayerId` | `RosterPage.tsx:33` calls `deriveActualRoles(p.lastSeasonPositionMinutes)`. That comes from `PlayerService.pickLastSeasonPositionMinutes`, which reads `PlayerRepository.findSeasonPositionMinutes` (JPQL over `PlayerMatchPositionMinute`, i.e. minutes played). This is Phase 127's source; before that it was the stats position breakdown | Yes | FLOWING |
| StatsTab.tsx | `data.positionBreakdown` | `PlayerViewService:79-91` sums `stat.getPositionMinutes()` | Yes | FLOWING |

Neither flow touches preferred positions. Actual positions remain the only positions displayed.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend gate, all nine ITs | `cd backend && mvn -B verify` (this session, orchestrator) | BUILD SUCCESS; 201 unit, 118 IT, 0 failures/errors | PASS |
| Frontend gate | `npm run lint`, `npm run build`, `npm run test -- --no-file-parallelism` (this session, orchestrator) | lint 0, build 0, 53 files / 670 tests | PASS |
| Form, roster, Stats tab, vocabulary drift | `npx vitest run PlayerForm.test.tsx PlayerTable.test.tsx StatsTab.test.tsx position.test.ts --no-file-parallelism` | 4 files, 64 tests passed | PASS |
| DB-migration suite on V18 | `bash scripts/__tests__/db-migration.integration.test.sh` (Docker up) | exit 0, 56 passed, 0 failed, self-count OK | PASS |
| Seed static suite | `bash scripts/__tests__/seed-demo.test.sh` | 55 passed, 0 failed | PASS |
| Doc links | `bash scripts/__tests__/doc-links.test.sh` (working tree) | 6 == README, DOC-LINKS PASSED | PASS |
| Prod run provenance | `gh run view 39093237727 --json conclusion,event,headSha,jobs` | success, workflow_dispatch, headSha = pushed_sha, 4/4 jobs success | PASS |
| CSV integrity (count-only) | python `csv.DictReader` recount, no rows printed | rows=18 entries=65 bad=0 | PASS |

### Probe Execution

Step 7c is not applicable. The phase declares no `probe-*.sh`, and its runnable checks are the suites above.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| POS-12 | 01, 02 | Add/edit a player without choosing positions; Main positions field gone | SATISFIED | Truths 1, 6 |
| POS-13 | 01, 02, 04 | No preferred positions on /roster (desktop and mobile) or the Stats tab; the API returns no `positions` | SATISFIED | Truths 2, 16, 19 |
| POS-14 | 01, 03, 04 | Export to a local file, then V18 drops the table; the app boots on V18; both suites pass | SATISFIED | Truths 3, 4, 5, 7, 9, 10, 15 |

REQUIREMENTS.md maps exactly POS-12, POS-13 and POS-14 to Phase 123, and every one is claimed by a plan, so there are no orphans. The traceability rows read `Complete`.

### Anti-Patterns Found

No blockers. There are no TBD, FIXME or XXX markers in the phase's key source files (DTOs, entity, services, V18, PlayerForm, columns, PlayerTable, StatsTab, types/player.ts, api/playerView.ts).

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `V18__drop_player_positions.sql` | 5 | Comment "dropping it at boot races nothing" is inaccurate for the rollout window | Info | Applied and checksum-pinned, so it cannot be edited. The correction lives in CLAUDE.md § Database |

The 2026-10-18 report listed two more Info items. `docs/images/roster.png` showing the Preferred column was a residual deferred to after Phase 124, and README.md has changed since. `PositionBadge.tsx` having no rendering caller is resolved: Phase 124 made it the Actual Positions badge, rendered from `columns.tsx` and `PlayerTable.tsx`.

### Human Verification Required

None outstanding. All six items from the 2026-10-18 report passed UAT (123-UAT.md, 6/6). That covers the three D-10 real-browser checks, the backstop attestation and the two judgment-tier prohibitions. Current code has not changed the behaviour they covered: the form, the roster preferred-position absence and the Stats tab are still as tested, and the targeted tests are green.

### Gaps Summary

No gaps. Every roadmap success criterion and plan truth holds on current main. Later phases (124 to 128) changed covered files deliberately: new roster columns, actual-position badges in group colours, last-season-scoped Actual Positions, and a trading-card tie-break. None of them restores a preferred-position choice, field, column, row or table, and none removes the `Position` vocabulary.

---

_Verified: 2026-10-23T13:53:56Z_
_Verifier: Claude (gsd-verifier)_
