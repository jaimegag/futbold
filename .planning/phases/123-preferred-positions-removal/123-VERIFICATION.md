---
phase: 123-preferred-positions-removal
verified: 2026-10-18T04:16:32Z
status: human_needed
score: 18/19 must-haves verified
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
  - "frontend/src/features/roster/ActualRoleBadge.tsx"
  - "frontend/src/features/roster/GetLinkDialog.test.tsx"
  - "frontend/src/features/roster/PlayerForm.test.tsx"
  - "frontend/src/features/roster/PlayerForm.tsx"
  - "frontend/src/features/roster/PlayerTable.test.tsx"
  - "frontend/src/features/roster/PlayerTable.tsx"
  - "frontend/src/features/roster/columns.tsx"
  - "frontend/src/features/tournament/TournamentDetailPage.test.tsx"
  - "frontend/src/features/tournament/TournamentPage.test.tsx"
  - "frontend/src/types/player.ts"
  - "scripts/__tests__/README.md"
  - "scripts/__tests__/db-migration-fixture.sql"
  - "scripts/__tests__/db-migration.integration.test.sh"
  - "scripts/seed-demo.sql"
covered_digest: "v3:sha256:94ea98668df12984e2af504b2bf9eb64659077bc4553805aa6071ce348b598ed"
covered_files_note: "Every non-.planning file changed since the pre-phase base 07437a49 is covered, except CLAUDE.md. CLAUDE.md is edited by nearly every phase and close, so listing it would make this report go stale with no change to Phase 123's code (the same failure mode as REQUIREMENTS.md, CLAUDE.md § Verification fingerprints). Its ROADMAP criterion 5 evidence is in the report body. Digest computed by verification.fingerprint, not hand-written."
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "D-10 real-browser UAT of /roster. WHERE: http://localhost:5173/roster, logged in as manager, at 1280px wide and at 360x740 (devtools device mode)."
    expected: "Desktop table headers are photo, #, Name, Actual Positions, Actions, with no Preferred Positions column and no blank column gap. Mobile cards show no PREF row; a player with actual minutes shows the ACTUAL row; a player without actual minutes shows no positions block and no residual gap under the name row."
    why_human: "jsdom has no layout engine. PlayerTable.test.tsx proves the headers, colSpan and the absence of the Pref text, but not empty containers or spacing."
  - test: "D-10 real-browser UAT of the Add Player and Edit Player dialogs. WHERE: http://localhost:5173/roster, Add Player button, then a row's Edit action, at 1280px and 360px."
    expected: "Only Name, Jersey Number and Photo (optional) fields; no Main positions label or toggles; no leftover spacing where the picker was. Saving a new player with only name and jersey succeeds and the player appears on the roster. Also resolves the plan's FLAGGED POS-12 assumption: confirm you are fine with a player now being saved with no position data at all."
    why_human: "Dialog layout and the operator's acceptance of a position-free player are not observable in jsdom; PlayerForm.test.tsx proves the request body only."
  - test: "D-10 real-browser UAT of the player page Stats tab. WHERE: http://localhost:5173/players/{id} for a player with minutes, Stats tab, at 1280px and 360px; then switch the stats filter to a mode with nothing selected (placeholder mode)."
    expected: "Four totals, then the Actual Positions bars; no Preferred Positions heading or badges and no empty block between totals and bars. In placeholder mode the totals read a dash and the message replaces the bars."
    why_human: "StatsTab.test.tsx proves the heading is absent in ready, empty and placeholder modes, but not visual gaps."
  - test: "Backstop truth (insufficient_spec): confirm no roster edit reached prod between the Cloud SQL export (CSV written 2026-10-17 23:08 local) and the deploy (push 23:19:53 local, run 39093237727)."
    expected: "Operator re-affirms the attestation recorded in 123-03-SUMMARY.md Task 2, or (optional) Cloud Run backend request logs show no PUT/POST to /api/players in that window."
    why_human: "Plan 03 tags this verification: backstop. The table is gone, so no test can re-check it; the only evidence is the operator's checkpoint attestation."
  - test: "Judgment-tier prohibition (Plan 03): confirm nothing was pushed or dispatched before you answered approve at the export decision checkpoint."
    expected: "Confirmed. Deterministic side already checked: CSV mtime 23:08, origin/main reflog push 23:19:53, the only Cloud Run run for 4e8d0d35 created 03:19:58Z (23:19:58 local)."
    why_human: "The ordering of export, push and dispatch is evidenced, but the approve itself happened in conversation and has no artifact."
  - test: "Judgment-tier prohibition (Plan 04): confirm no workflow file was edited, Flyway was not re-run, and Cloud SQL was not changed by hand to make the deploy pass."
    expected: "Confirmed. Deterministic side already checked: git diff 07437a49..HEAD -- .github is empty and the run passed on its first dispatch."
    why_human: "A manual Cloud SQL or Flyway action leaves no repo artifact."
---

# Phase 123: Preferred Positions Removal Verification Report

**Phase Goal:** A manager manages players without ever choosing preferred positions, and the data and table behind them are gone. Actual positions, which come from the minutes a player played, are the only positions the app shows. The `Position` vocabulary stays, because imports and actual positions use it.
**Verified:** 2026-10-18T04:16:32Z
**Status:** human_needed
**Re-verification:** No (initial verification)

Every automated check passed, and I re-ran each one myself. Status is `human_needed` for two reasons. The D-10 local real-browser UAT is still open. The phase's operator-only items (one backstop truth and two judgment-tier prohibitions) need explicit human confirmation under the verify protocol. Nothing failed.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / POS-12: a manager can add a player with only a name and a jersey number, and edit one, with no Main positions field and no position validation error | VERIFIED | `PlayerForm.tsx` schema is `{name, jerseyNumber}` only, with no position field. `PlayerForm.test.tsx` A/B/C assert no "Main positions" and an exact `{name, jerseyNumber}` POST/PUT body through the real form, Zod schema, mutation hook and `playersApi`. `PlayerDto` Create/UpdatePlayerRequest carry name and jersey only. `PlayerControllerIT.createPlayer_withNameAndJerseyOnly_returns201WithoutPositions` passed in my `mvn -B verify` run. Operator confirmed the prod Add Player dialog (123-04 Task 2) |
| 2 | SC2 / POS-13: no Preferred Positions on /roster (desktop and mobile) or the Stats tab, and no `positions` field in the player APIs. Actual Positions column, trading card and SubTime import unchanged | VERIFIED | `columns.tsx`: photo, #, Name, Actual Positions, plus Actions when canWrite. `PlayerTable.tsx` mobile card keeps only the `Actual` row, gated on `roles.length > 0`. `StatsTab.tsx` has totals plus `PositionBars` only. `PlayerResponse` and `PlayerInfo` have no positions component. Raw-JSON `doesNotContainKey("positions")` passes in PlayerControllerIT and PlayerViewControllerIT:209. The non-test frontend has no `.positions` read. `git diff 07437a49` is empty for csvimport/, stats/, PlayerTradingCard.tsx, cardBadges.ts, PositionBars.tsx, features/stats/, actualRole.ts and PositionBadge.tsx |
| 3 | SC3 / POS-14: the rows were exported to an untracked local file before V18 ran, and after V18 the table is gone with the app booted on pre-V18 data | VERIFIED | `local/preferred-positions-20261017.csv` exists, header `id,name,jersey_number,active,positions`. My count-only recount gives `rows=18 entries=65 bad=0`, matching the operator's `CSV_OK`. `.gitignore:31:local/` matches it, `git ls-files -- local` is empty, and `git log --all` never touched it. The CSV was written at 23:08, before the push at 23:19:53 (origin/main reflog). Operator prod read: `v18=1 table_gone=true players=18`. Run 39093237727 `deploy=success` |
| 4 | SC4: the DB-migration integration test passes with Docker, and the demo seed loads on V18 | VERIFIED | My run of `bash scripts/__tests__/db-migration.integration.test.sh` gave exit 0, `[SC-1] source/target has 11 application tables`, `Results: 56 passed, 0 failed`, `self-count OK ... 56 == README`, and 0 `FAIL:` lines. My seed check on a throwaway postgres:16 (port 55433) gave `SEED_ON_V18_OK players=13 v18=1 table_gone=true`, and the container and network were removed afterwards. `seed-demo.test.sh`: 55/0. `grep player_positions scripts` finds nothing |
| 5 | SC5: CLAUDE.md Database section matches the schema, and both gates pass | VERIFIED | CLAUDE.md: `11 application tables across` (1 hit), the table list has no player_positions, and it reads "V18 is the first migration to remove one: it drops..." then "so V19 is the next migration." My `mvn -B -f backend/pom.xml verify`: BUILD SUCCESS, 200 unit and 103 IT, all nine ITs run with 0 failures. My `npm run lint` (clean), `npm run test` (49 files, 629 passed) and `npm run build` (built, no TS error). doc-links: 6 passed |
| 6 | Plan 01: a stale client sending `positions` on update gets 200 and the field is ignored | VERIFIED | `updatePlayer_ignoresStalePositionsField` (raw Map PUT with `positions: ["ST"]` returns 200 with no positions key) passed in my run. No Jackson configuration was changed |
| 7 | Plan 01: after V18 the table does not exist, flyway_schema_history has a successful version 18 row, and every IT boots under ddl-auto=validate | VERIFIED | `v18_dropsPlayerPositionsTable` passed. `application.yml:9 ddl-auto: validate`. All nine ITs booted green. `Player.java` has no ElementCollection. V18 is the bare `DROP TABLE player_positions;` |
| 8 | Plan 02: unchanged surfaces stay byte-identical, and the POSITIONS line is unchanged | VERIFIED | `git diff --stat 07437a49` over the listed files shows only `ActualRoleBadge.tsx`, and that is a comment-only change from the code-review prose fix 16ae13e2 (IN-03), which is expected. The POSITIONS line in `types/player.ts` is intact, and `POSITION_GROUP` is still imported by `PositionBreakdownTable.tsx` |
| 9 | Plan 03: Cloud SQL read flyway max=17 before the export, and the CSV's counts equal players, COPY and position-row counts, with every code valid and in pitch order | VERIFIED | Operator pre-read `flyway max=17 players=18 position rows=65`, `COPY 18`, `CSV_OK rows=18 entries=65 bad=0` (123-03-SUMMARY). I re-derived rows/entries/bad from the local CSV myself, count-only: 18/65/0 |
| 10 | Plan 03: the CSV is gitignored and untracked, and no CSV row or player name is in a tracked file, SUMMARY or commit message | VERIFIED | `git check-ignore -v` matches `.gitignore:31:local/`. 0 tracked files under local/. Count-only scan of the CSV's 18 names against every added line in `git diff 07437a49..HEAD`, every commit message since 07437a49 and every phase doc: 0 hits in each |
| 11 | Plan 03: the operator chose approve at the blocking decision checkpoint before any push or dispatch | VERIFIED | Operator decision recorded in 123-03-SUMMARY Task 2. Ordering confirmed: CSV 23:08, push 23:19:53, run created 23:19:58 local. The judgment-tier prohibition is routed to human confirmation below |
| 12 | Plan 03: main pushed once and Cloud Run dispatched once on the pushed commit, with `pushed_sha:` recorded | VERIFIED | `pushed_sha: 4e8d0d35...` is in 123-03-SUMMARY. `gh run list` shows exactly one ci-cloudrun run for 4e8d0d35 (39093237727, workflow_dispatch). 4e8d0d35 is an ancestor of origin/main |
| 13 | Plan 03 (backstop): no roster edit reached prod between the export and the deploy | ? UNCERTAIN (insufficient_spec) | Tagged `verification: backstop`. The only evidence is the operator's checkpoint attestation. The table is dropped, so no test or read can re-check it. Routed to human verification |
| 14 | Plan 04: the run is workflow_dispatch, its headSha equals pushed_sha, and test-backend, test-frontend, test-scripts and deploy are all success | VERIFIED | `gh run view 39093237727`: conclusion success, event workflow_dispatch, headSha 4e8d0d357f0131ba5ca6beb9c40f78e090e42122, all four jobs success. Since 4e8d0d35 only CLAUDE.md, docs/DB-MIGRATION.md and comment lines in StatsTab.tsx and ActualRoleBadge.tsx changed (16ae13e2, prose-only, expected) |
| 15 | Plan 04: prod booted on V18 | VERIFIED | `deploy=success` (gcloud run deploy waits for a ready revision; Spring fails to start on a Flyway or validate error) and operator read `v18=1 table_gone=true players=18`, the same 18 as the export |
| 16 | Plan 04: prod /roster, Add Player dialog and Stats tab show no preferred positions after a hard reload | VERIFIED | Operator approved all four prod UI checks (123-04-SUMMARY Task 2). The local D-10 UAT is still open; see Human Verification |
| 17 | Plan 04: no Railway run exists for the pushed sha | VERIFIED | `gh run list --workflow ci-railway.yml`: latest run is e1b40266 (2026-10-16), none for 4e8d0d35 |
| 18 | Plan 04: a red test job keeps prod on V17 because deploy needs all three test jobs | VERIFIED | `yq '.jobs.deploy.needs'` on ci-cloudrun.yml gives `[test-backend, test-frontend, test-scripts]`, and `.jobs.deploy.if` is null |
| 19 | Plan 04 (backstop): a stale tab may error until reload, and after a reload the new bundle never reads the removed field | VERIFIED | Direct evidence for the load-bearing half. `Player` and `PlayerInfo` types have no `positions`, `tsc -b` (in `npm run build`) is green, so no typed read compiles, and grep finds no `.positions` read in non-test frontend code. Operator's prod check was after a hard reload. The pre-reload error is accepted behaviour, recorded as a lesson in CLAUDE.md (IN-04) |

**Score:** 18/19 truths verified (0 present-but-behavior-unverified; 1 insufficient_spec routed to human)

### Prohibitions

| Plan | Prohibition | Tier | Disposition | Evidence |
|------|-------------|------|-------------|----------|
| 01 | Must not edit applied migrations V1–V17 | test | VERIFIED | `git diff --stat 07437a49 -- backend/src/main/resources/db/migration` shows only the new V18 file. Prod Flyway checksum validation at boot passed (deploy=success) |
| 01 | Must not change SubTime import, actual-position stats, V16 IT, PositionTest or the enum's 16 codes | test | VERIFIED | `git diff 07437a49` over csvimport/, stats/, V16PositionRewriteMigrationIT, PositionTest and csvimport tests is empty. Position.java diff is the one comment clause, and the enum line is byte-identical |
| 02 | Must not touch PositionBadge/POSITION_GROUP, actual-position derivation/display, trading card, PositionBreakdownTable, POSITIONS | test | VERIFIED | Diff over those files is empty, except the comment-only ActualRoleBadge.tsx review fix. The `position.test.ts` drift guard is in the green 629 |
| 03 | Must not commit the CSV or copy any row or name into tracked output | test | VERIFIED | gitignored, 0 tracked, count-only name scan gives 0 hits (truth 10) |
| 03 | Must not push or dispatch before approve | judgment | FLAGGED: human confirmation | Ordering is evidenced. The approve itself needs your confirmation |
| 03 | Must not dispatch Railway | test | VERIFIED | No Railway run for 4e8d0d35 |
| 04 | Must not edit a workflow, re-run Flyway or hand-change Cloud SQL | judgment | FLAGGED: human confirmation | `.github` diff since 07437a49 is empty. Manual DB actions cannot be seen from the repo |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/resources/db/migration/V18__drop_player_positions.sql` | `DROP TABLE player_positions;` | VERIFIED | Present, no IF EXISTS, applied in ITs and prod |
| `backend/src/main/java/com/futbold/player/PlayerDto.java` | records without positions | VERIFIED | PlayerResponse(id, name, jerseyNumber, photoUrl, active); requests (name, jerseyNumber) |
| `backend/src/test/java/com/futbold/player/PlayerControllerIT.java` | raw-JSON tests and V18 assertion | VERIFIED | Three new tests present and passing |
| `scripts/__tests__/db-migration.integration.test.sh` | 11-table assertions | VERIFIED | Both SC-1 labels present, suite green |
| `frontend/src/features/roster/PlayerForm.test.tsx` | form tests | VERIFIED | A/B/C, in the 629 green |
| `frontend/src/types/player.ts` | Player/DTOs without positions, POSITIONS intact | VERIFIED | |
| `frontend/src/api/playerView.ts` | PlayerInfo (id, name, jerseyNumber, photoUrl) | VERIFIED | Lines 80-85 |
| `123-03-SUMMARY.md`, `123-04-SUMMARY.md` | counts-only export record, pushed_sha, run, prod read | VERIFIED | `gsd verify.artifacts` gives 1/1 for each |

`gsd_run query verify.artifacts` passed for all four plans (4/4, 3/3, 1/1, 1/1).

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| application.yml | V18 | ddl-auto validate at boot | WIRED (all nine ITs boot on V18) |
| db-migration.integration.test.sh | db-migration-fixture.sql | psql ON_ERROR_STOP load | WIRED (suite green) |
| scripts/__tests__/README.md | db-migration suite | verify_own_assertion_count | WIRED (`self-count OK 56`) |
| PlayerForm.tsx | api/players.ts | mutateAsync then fetch body | WIRED (PlayerForm.test asserts the fetch body) |
| types/player.ts | PlayerDto.java | JSON key mirror | WIRED (keys match exactly) |
| StatsTab.tsx | PositionBars.tsx | Actual Positions bars | WIRED |
| 123-03-SUMMARY | CSV / ci-cloudrun.yml | array_position export command; run URL | WIRED |
| ci-cloudrun.yml | V18 | gcloud run deploy boots Flyway | WIRED (deploy=success) |

`gsd_run query verify.key-links` verified every link in all four plans (3/3, 3/3, 2/2, 1/1).

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| columns.tsx / PlayerTable.tsx Actual Positions | `actualRoleByPlayerId` | position-breakdown stats query through `actualRole.ts` (unchanged since Phase 70) | Yes | FLOWING |
| StatsTab.tsx | `data.positionBreakdown` | `/api/player/{token}/stats`, from PlayerViewService's sum of position minutes | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend gate, all nine ITs | `mvn -B -f backend/pom.xml verify` | BUILD SUCCESS; 200 unit, 103 IT, 0 failures | PASS |
| Frontend gate | `npm run lint && npm run test && npm run build` | lint clean; 49 files / 629 tests passed; built | PASS |
| DB-migration suite on V18 | `bash scripts/__tests__/db-migration.integration.test.sh` | 56 passed, 0 failed, self-count OK | PASS |
| Demo seed loads on V18 | plan 01 Task 2 seed-check command (throwaway container) | `SEED_ON_V18_OK players=13 v18=1 table_gone=true` | PASS |
| Seed static suite | `bash scripts/__tests__/seed-demo.test.sh` | 55 passed, 0 failed | PASS |
| Doc links | `bash scripts/__tests__/doc-links.test.sh` | 6 passed, DOC-LINKS PASSED | PASS |
| Prod deploy run | `gh run view 39093237727 --json conclusion,jobs` | success; 4/4 jobs success | PASS |

### Probe Execution

Step 7c: not applicable. The phase declares no `probe-*.sh`. Its runnable checks are the suites above, all run in this verification.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| POS-12 | 01, 02 | Add/edit a player without choosing positions; Main positions field gone | SATISFIED | Truths 1, 6 |
| POS-13 | 01, 02, 04 | No preferred positions on /roster (desktop and mobile) or Stats tab; API returns no `positions` | SATISFIED | Truths 2, 16, 19 |
| POS-14 | 01, 03, 04 | Export to a local file, then V18 drops the table; app boots on V18; both suites pass | SATISFIED | Truths 3, 4, 5, 7, 9, 10, 15 |

REQUIREMENTS.md maps exactly POS-12, POS-13 and POS-14 to Phase 123, and every one is claimed by a plan, so there are no orphans. The traceability rows still read `Pending`. Flipping them is the phase-close step's job, not this report's.

### Anti-Patterns Found

None blocking. I scanned all 38 non-planning files changed since 07437a49: there are no TBD/FIXME/XXX markers and no TODO/HACK/PLACEHOLDER.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `V18__drop_player_positions.sql` | 5 | Comment "dropping it at boot races nothing" is inaccurate for the rollout window | Info | The migration is applied and checksum-pinned, so it cannot be edited. The correction lives in CLAUDE.md § Database (review IN-04, fixed in 16ae13e2) |
| `docs/images/roster.png` | n/a | Screenshot still shows the Preferred column | Info, named residual | Deferred by plan to after Phase 124's roster redesign. Not a must-have |
| `features/roster/PositionBadge.tsx` | n/a | Component with no rendering caller | Info, deliberate | Kept for Phase 124 ROST-19, and `POSITION_GROUP` is still live. Documented in CLAUDE.md § UI Components |

### Human Verification Required

#### 1. /roster in a real browser (D-10)

**Test:** Open http://localhost:5173/roster logged in as manager, at 1280px and at 360x740.
**Expected:** Desktop headers are photo, #, Name, Actual Positions, Actions, with no Preferred column and no gap. Mobile cards have no PREF row. The ACTUAL row appears only for players with actual minutes, and no residual gap is left for those without.
**Why human:** jsdom has no layout engine.

#### 2. Add and Edit Player dialogs in a real browser (D-10)

**Test:** http://localhost:5173/roster, Add Player, then a row's Edit, at 1280px and 360px. Save a new player with only name and jersey.
**Expected:** Only Name, Jersey Number and Photo (optional). No Main positions, no leftover spacing, and the save succeeds. Also confirm you accept a player being saved with no position data at all (the plan's FLAGGED POS-12 assumption).
**Why human:** Dialog layout and an operator acceptance call.

#### 3. Stats tab in a real browser (D-10)

**Test:** http://localhost:5173/players/{id} for a player with minutes, Stats tab, at 1280px and 360px, in ready mode and in placeholder mode.
**Expected:** Four totals, then the Actual Positions bars. No Preferred Positions block and no empty block between them. Placeholder mode shows dashes and the message.
**Why human:** Visual gaps are not observable in jsdom.

#### 4. Backstop: no roster edit between the export and the deploy (insufficient_spec)

**Test:** Re-affirm the 123-03 checkpoint attestation, or check the Cloud Run backend logs for player writes between 23:08 and 23:20 local on 2026-10-17.
**Expected:** No player create or update in that window.
**Why human:** The truth is tagged `backstop`. The table is gone, so only the operator's attestation remains.

#### 5. Judgment prohibition: no push or dispatch before approve (Plan 03)

**Test:** Confirm the approve came before the push.
**Expected:** Confirmed. The timestamps already show export, then push, then dispatch.
**Why human:** The approve has no artifact.

#### 6. Judgment prohibition: no workflow edit, Flyway re-run or manual Cloud SQL change (Plan 04)

**Test:** Confirm no manual database action was taken.
**Expected:** Confirmed. The `.github` diff is empty and the run passed on its first dispatch.
**Why human:** Manual database actions leave no repo artifact.

Items 4 to 6 are already attested in the operator-recorded SUMMARYs. They need only an explicit yes at UAT.

### Gaps Summary

There are no gaps. Every roadmap success criterion and every plan truth that can be checked automatically is met, and I re-ran each check during this verification: the full backend verify with all nine ITs, the frontend lint/test/build, the DB-migration suite, a seed load on V18, doc-links, and the prod run's provenance. The backend no longer reads or writes preferred positions. V18 dropped the table locally and in prod. The prod data was exported first to an untracked CSV whose counts match, and no CSV name appears in any tracked phase output. The `Position` enum, the SubTime import, actual-position derivation and the trading card are unchanged. What remains is the D-10 local real-browser UAT, and explicit confirmation of three operator-attested items (one backstop truth and two judgment-tier prohibitions), all routed to `/gsd-verify-work`.

---

_Verified: 2026-10-18T04:16:32Z_
_Verifier: Claude (gsd-verifier)_
