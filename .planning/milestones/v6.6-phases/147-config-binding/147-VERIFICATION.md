---
phase: 147-config-binding
verified: 2026-12-14T06:40:00Z
status: passed
score: 43/43 must-haves verified
covered_files:
  - ".planning/milestones/v6.6-phases/147-config-binding/147-01-PLAN.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-01-SUMMARY.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-02-PLAN.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-02-SUMMARY.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-03-PLAN.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-03-SUMMARY.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-04-PLAN.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-04-SUMMARY.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-05-CACHE-MATRIX.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-05-PLAN.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-05-SUMMARY.md"
  - ".planning/milestones/v6.6-phases/147-config-binding/147-REVIEW-DISPOSITION.md"
  - "backend/README.md"
  - "backend/src/main/java/com/futbold/config/CorsProperties.java"
  - "backend/src/main/java/com/futbold/config/ManagerProperties.java"
  - "backend/src/main/java/com/futbold/config/RequiredProperty.java"
  - "backend/src/main/java/com/futbold/config/SecurityConfig.java"
  - "backend/src/main/java/com/futbold/config/ViewerProperties.java"
  - "backend/src/main/java/com/futbold/config/WebConfig.java"
  - "backend/src/main/java/com/futbold/storage/R2Properties.java"
  - "backend/src/main/java/com/futbold/storage/StorageConfig.java"
  - "backend/src/main/java/com/futbold/storage/UploadProperties.java"
  - "backend/src/main/resources/application-local.yml"
  - "backend/src/main/resources/application-prod.yml"
  - "backend/src/main/resources/application.yml"
  - "backend/src/test/java/com/futbold/config/SecurityPropertiesTest.java"
  - "backend/src/test/java/com/futbold/storage/StorageConfigTest.java"
  - "docs/CLOUD-RUN-SETUP.md"
  - "docs/CLOUDFLARE-R2-SETUP.md"
  - "docs/RAILWAY-SETUP.md"
  - "frontend/src/features/import/useImportMutations.ts"
  - "frontend/src/features/match/useMatchMutations.test.ts"
  - "frontend/src/features/match/useMatchMutations.ts"
  - "frontend/src/features/match/useStatsMutations.test.ts"
  - "frontend/src/features/match/useStatsMutations.ts"
  - "frontend/src/features/player-detail/PlayerDetailPage.test.tsx"
  - "frontend/src/features/roster/usePlayerMutations.ts"
  - "frontend/src/features/tournament/useTournamentMutations.ts"
  - "frontend/src/lib/queryKeys.ts"
covered_digest: "v4:sha256:f956aa11a836dd36f821ce9c61e9577b544184f733fd9d3f9136b754287a41a6"
covered_files_note: "CLAUDE.md (one-line IN-04 wording fix, f31aa195/09c69112), .planning/debug/resolved/card-photo-stale-after-upload.md and 147-UAT.md are deliberately not covered: the first two are shared records edited outside this phase's code, and 147-UAT.md is still to be updated by the /gsd-verify-work re-test. ROADMAP.md, REQUIREMENTS.md and STATE.md are excluded per CLAUDE.md § Verification fingerprints. Paths repointed to .planning/milestones/v6.6-phases/ after the v6.6 archive move and re-fingerprinted; every covered file is byte-identical to its state at the commit that wrote the previous digest."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 26/26
  gaps_closed:
    - "Human item 1 of the previous report (G-147-1 real-browser re-test): passed in 147-UAT.md test 3"
    - "Human item 2 of the previous report (route review finding IN-02): routed at UAT test 4 to gap-closure plan 147-04 (G-147-4), executed; regression test red-checked independently by this verifier"
    - "Round-3 review findings WR-01, WR-02, WR-03, IN-01, IN-02 and R3-X-01, plus sweep gaps S-01..S-09: fixed by gap-closure plan 147-05; regression test red-checked independently by this verifier"
    - "Round-4 review finding WR-01 (S-10, import log stale after match edit or delete): fixed by the round-4 fixer pass; regression test red-checked independently by this verifier"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Cup bracket after a match delete (147-05 plan manual check 2). WHERE: http://localhost:5173/tournaments/{cupId}, logged in as manager, desktop viewport. Note one of our matches in the bracket. Go to http://localhost:5173/matches and delete that match; click the native confirm() by hand (browser automation cannot drive it, per CLAUDE.md § API Conventions). Within 60s, with no reload, reopen /tournaments/{cupId}."
    expected: "The deleted match is gone from the bracket at once. Revert the test data afterwards (re-create the match)."
    why_human: "The 147-05 regression test proves useDeleteMatch refetches a mounted bracket query (red-checked here), but the real flow has a native confirm() that automation cannot click, so the browser path was not run this session."
  - test: "Season edit reaches the player page's By Season filter (147-05 plan manual check 3, R3-X-01 / S-07). WHERE: http://localhost:5173/tournaments, logged in as manager, desktop viewport. Edit a tournament's season and save. Within 60s, with no reload, open http://localhost:5173/roster and click a player of that tournament (/players/{id}); open the card's By Season tab."
    expected: "The By Season filter lists the new season (and no longer the old one if no other tournament uses it). Revert the season afterwards."
    why_human: "useUpdateTournament's stats.seasons(), players.detailAll and players.viewTournamentsManagerAll lines are present and their onSuccess block was seen to run in the browser (the tournament-header refresh after a rename, S-04), but no test and no browser check exercised the season path itself; 147-05 deliberately carries one regression test (delete path only)."
---

# Phase 147: Config Binding Verification Report

**Phase Goal:** Backend configuration is read through typed properties records, so a key in `application.yml` or `application-prod.yml` configures what it says it configures, and a key nothing reads no longer exists.
**Verified:** 2026-12-14T06:40:00Z (against HEAD `05fec673`)
**Status:** human_needed
**Re-verification:** Yes. The previous report (26/26, human_needed, against `4b2a672f`) covered plans 01-03. Since then UAT tests 3-4 ran, gap-closure plans 147-04 (G-147-4) and 147-05 (round-3 findings plus sweep gaps S-01..S-09) executed, and a round-4 fixer pass closed WR-01 (S-10). 26 commits landed after `4b2a672f`.

## Goal Achievement

**The config-binding goal still holds at HEAD.** `git diff --stat 05302762 HEAD -- backend docs` is empty, and `git diff --stat 4b2a672f HEAD -- . ':(exclude).planning'` lists only eight frontend files (the 147-04/05 cache work). No backend, yml or doc byte moved since the last verification. Regression checks re-run here:
- `grep -rn '@Value' backend/src/main/java`: 0 hits.
- `git grep -e 'app\.team' -e 'APP_TEAM' -- . ':(exclude).planning'`: exit 1.
- `yq '.app|keys'` reads `[upload, r2]` for application.yml and `[allowed-origin]` for application-prod.yml.
- Five `@ConfigurationProperties` records: `app.r2`, `app.upload`, `app`, `manager`, `viewer`. They are consumed through `@EnableConfigurationProperties` in StorageConfig, WebConfig and SecurityConfig.
- `./mvnw -B test`: 214 run, 0 failures, 0 errors, exit 0, from the surefire reports. The `Could not bind properties to 'R2Properties'` WARN in the log comes from StorageConfigTest's deliberate partial-config case.

**The gap-closure plans fix pre-existing frontend cache defects that UAT and review turned up during the phase.** They are fixed in-phase under CLAUDE.md rule 2(b) and linked to CONF-04 the way 147-03 was. They do not touch config binding. I checked each of their must-haves against the code:
- The two regression tests were seen red against the pre-fix hooks, each in its own throwaway worktree.
- The prohibitions hold.
- The frontend gate is green, run once here.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / CONF-04: R2 through the `app.r2` record, same five env names; 5 set binds, 1-4 fails with the unchanged message, 0 gives local storage; StorageConfigTest binds through `app.r2.*` | ✓ VERIFIED | `R2Properties.java` `@ConfigurationProperties("app.r2")`. Backend byte-identical since `05302762`. StorageConfigTest is green in today's 214/214 run. R2 upload is operator-confirmed (UAT test 1). |
| 2 | SC2 / CONF-05: manager login, viewer limits and allowed origin read through records by SecurityConfig; ViewerAuthorizationTest keys unchanged | ✓ VERIFIED | `SecurityConfig.java:29-37` holds `@EnableConfigurationProperties({ManagerProperties, ViewerProperties, CorsProperties})` plus constructor fields. ViewerAuthorizationTest is in today's green run. Cloud Run login is operator-confirmed. |
| 3 | SC3 / CONF-06: WebConfig and StorageConfig read the upload dir through one record; WebConfig constructor-injected; no `@Value` | ✓ VERIFIED | `WebConfig.java:13,18,23` uses `UploadProperties`. `StorageConfig.java:22,26` also uses it. The `@Value` grep finds 0. |
| 4 | SC4 / CONF-07: every key in both yml files is read; `app.team.*` gone with its doc mentions | ✓ VERIFIED | The `app.team` grep exits 1. The yq key sets are as above. The 42-row audit in 147-02-SUMMARY is unchanged (yml byte-identical). |
| 5 | SC5 / D-10: after the next Cloud Run deploy, manager login works and a photo upload lands in R2 | ✓ VERIFIED (operator-observed) | 147-UAT.md test 1: login, clean startup log (`futbold-backend-00060-qsl`), `.png` objects in the bucket. |
| 6-13 | 147-01 must-haves (no prod `app.r2`; `isActive()`; absent/empty keys give local storage; upload default; yml parse; backstop boundary cases; immutability) | ✓ VERIFIED | Byte-identical since the original verification. StorageConfigTest green today. The prod yml has no `app.r2` (yq above). |
| 14-21 | 147-02 must-haves (D-01 manager checks, D-05 CORS list, D-02 viewer, ViewerAuthorizationTest unchanged, no `@Value`, D-07 audit table, D-04 placement, SecurityPropertiesTest boundary cases) | ✓ VERIFIED | Byte-identical. SecurityPropertiesTest and ViewerAuthorizationTest green today. |
| 22 | 147-03 / G-147-1: photo upload on `/players/:id` shows in card and header with no refresh; test `G-147-1` proves it | ✓ VERIFIED | `PlayerDetailPage.test.tsx` passes (in today's 36/36 targeted run and the full gate). Real browser: 147-UAT.md test 3, result pass. |
| 23 | useUploadPhoto, useUpdatePlayer, useDeactivatePlayer, useReactivatePlayer finish through module-private `invalidatePlayerQueries` (`players.all`, `detail(id)`, `detailStats(id)`) | ✓ VERIFIED | `usePlayerMutations.ts:12-18`, not exported. 5 non-comment `invalidatePlayerQueries(` occurrences (1 definition plus 4 calls). useUpdatePlayer now adds the S-09 roots beside the helper and still `return`s its promise. |
| 24 | `/roster` and `/cards` still refresh after every player mutation | ✓ VERIFIED | `queryKeys.players.all` non-comment count in usePlayerMutations.ts is 3: create, delete, helper. |
| 25 | G-147-1 test seen red against the `7bf5bdfe` hooks | ✓ VERIFIED (carried) | Independently reproduced in the previous report. The test and the helper's key list are unchanged in substance (only S-09 lines added beside it). |
| 26 | 147-04 truth 1 / G-147-4: a match-stat save refetches the mounted `detailStats` and `cardStats` at once; test `G-147-4` proves it under a 60s staleTime | ✓ VERIFIED | `useStatsMutations.test.ts:58-107` asserts a precondition of 1 call each, then waits for 2 calls each, all on concrete key functions. Passes today. Browser: the orchestrator saw the player card's goals go 1→2 after a stat save with no reload, this session. |
| 27 | `players.detailAll = ['player-detail']`, documented like `stats.aggregateAll`, prefixes detailStats, detailMatches and cardStats; the header note names the prefix roots | ✓ VERIFIED | `queryKeys.ts:26-33` (JSDoc), `:35-36`, `:63-80` (cardStats leads with `'player-detail'`). The header at `:11-15` names `stats.aggregateAll`, `players.detailAll` and the 147-05 roots, so the Phase 60 "exact keys" sentence is now qualified. |
| 28 | The nine 147-04 hooks invalidate `players.detailAll`; useCreateMatch and useParseCsv do not | ✓ VERIFIED | Non-comment sites: match file 6 (UpdateMatch, UpdateScore, UpdateStatus, DeleteMatch, UpdateSquad, BulkReplaceEvents), stats file 2, import file 1. useCreateMatch and useParseCsv have none. A tenth site, useUpdateTournament, was added later by 147-05 for R3-X-01. That is a planned extension, not a contradiction of "exactly nine" at 147-04's close. |
| 29 | No invalidation lost in 147-04: `players.all` stays 2 / 3 / 1 in stats / match / import files; existing spy tests pass | ✓ VERIFIED | Counts read 2 / 3 / 1 today. All spy tests are green in the full gate. |
| 30 | The G-147-4 test was seen red against the `05302762` hook | ✓ VERIFIED (independently reproduced) | In a throwaway worktree with `useStatsMutations.ts` at its `05302762` bytes, `-t 'G-147-4'` failed with `AssertionError: expected "detailStatsFn" to be called 2 times, but got 1 times` (`1 failed \| 2 skipped`). Restored to HEAD it passes. |
| 31 | 147-05 matrix written: every useMutation (33, W-01..W-33), readers R-01..R-22, every gap with its fix commit, deliberate non-invalidations with reasons | ✓ VERIFIED | `147-05-CACHE-MATRIX.md` has 33 W rows, 22 R rows, 16 gap rows and 18 N rows. All 16 gap rows (15 plus round-4 S-10) cite an 8-hex commit, and all cited commits are ancestors of HEAD. Live `useMutation(` count outside tests is 33. There are no raw `queryKey: [` literals and no `setQueryData`/`removeQueries`/`refetchQueries` in `frontend/src`. |
| 32 | WR-01: match delete and confirmed import refetch the manager By Tournament list | ✓ VERIFIED | `players.viewTournamentsManagerAll` (`['player-view','tournaments-manager']`, a positional prefix of `viewTournamentsManager(id)` and not of the token key) is in useDeleteMatch (`useMatchMutations.ts:104`) and useConfirmImport. The delete path is exercised by the 147-05 test (`tournamentsManagerFn` 1→2, red-checked). The import path is the same one-line invalidation. |
| 33 | WR-02: score, status, delete and import refetch League standings | ✓ VERIFIED | `tournaments.standingsAll` has 4 sites (UpdateScore, UpdateStatus, DeleteMatch, ConfirmImport). Reader at `LeagueStandingsTable.tsx:48-50` is keyed `standings(tournamentId)`. The delete path is in the 147-05 test (`standingsFn` 1→2). Browser: the orchestrator saw standings go 2W1D/7pts→3W0D/9pts after a score change, this session. |
| 34 | WR-03: stat, squad, delete and import refetch the position breakdown; those plus reset and event replace refetch the per-player breakdown dialog | ✓ VERIFIED | `positionBreakdownAll` has 6 sites: Delete, Squad, Save, Import, plus UpdateTournament and UpdatePlayer (S-06, S-09). `playerBreakdownAll` has 8 sites: UpdateMatch, Delete, Squad, BulkReplace, Save, Reset, Import, UpdateTournament. These match the matrix, and N-04 explains why Reset and BulkReplace leave the position breakdown alone. Both readers are in the 147-05 test (1→2 each). |
| 35 | R3-X-01: a tournament edit refetches `players.detailAll`, `stats.seasons()` and `players.viewTournamentsManagerAll` | ✓ VERIFIED | `useTournamentMutations.ts:29-32`. Each line is in the same unconditional onSuccess block as `tournaments.detail(id)` (S-04), which the orchestrator saw refresh the tournament header after a rename in the browser. The season-filter path itself has no test or browser run, so it is listed as human item 2. |
| 36 | Sweep gaps S-01..S-09 fixed | ✓ VERIFIED | Every gap row's invalidation is present in the named hook, and every root is a positional prefix of exactly its reader's key (read in `queryKeys.ts`). S-01 (`bracketAll` in delete) is exercised by the 147-05 test (`bracketFn` 1→2). S-04 was seen in the browser. S-02, S-03 and S-05..S-09 rest on presence plus the static prefix property: `['match']`→`detail(id)`, `['squad']`, `['events']`, `['match-stats']`, `stats.seasons()` exact, `tournaments.detail(id)` exact. The TanStack refetch-on-invalidate step is the one the two red-checked tests exercise. This boundary is deliberate (147-05 SUMMARY "Test coverage boundary", CLAUDE.md rules 2(b) and 5). |
| 37 | IN-01 and IN-02 comment fixes | ✓ VERIFIED | `useMatchMutations.ts:155-162`: per-player scoping is for the `'player-view'` key only, and `'player-detail'` is invalidated for every player on purpose (G-147-4, T-147-11). The `queryKeys.ts:27-31` detailAll JSDoc phrases the trigger as what the root renders, names a tournament's season and does not list match create. |
| 38 | 147-05 regression test mounts the delete path's readers under a 60s staleTime, seen red against `e812fd2f`, green after | ✓ VERIFIED (independently reproduced) | `useMatchMutations.test.ts:227-311` uses concrete key functions, asserts a precondition of 1 call each, and uses one `waitFor` per reader with no bare `act()`. In a throwaway worktree with the hook at `e812fd2f`, `-t '147-05'` failed `expected "tournamentsManagerFn" to be called 2 times, but got 1 times` (`1 failed \| 9 skipped`). Restored to HEAD it passes. |
| 39 | No invalidation lost in 147-05: non-comment `invalidateQueries(` counts 41 / 11 / 15 / 19 / 10 (match / stats / import / tournament / player) at plan close | ✓ VERIFIED | Today: 43 / 11 / 15 / 19 / 10. The match file's +2 are the two round-4 S-10 lines (`useMatchMutations.ts:44,113`). useUpdateSquad still loops `viewTournamentsManager(playerId)` (`:169-172`). Existing spy tests are green. |
| 40 | Round-4 WR-01 / S-10: a match edit or delete refetches the import log (Match column) | ✓ VERIFIED (independently reproduced) | `imports.log()` was added to useUpdateMatch (`:44`) and useDeleteMatch (`:113`). The reader is `ImportPage.tsx:13`. The 147-05 test's sixth observer (`importLogFn`) failed `expected "importLogFn" to be called 2 times, but got 1 times` with the hook at its `ee270ecb` (pre-fix) bytes, in a throwaway worktree, and passes at HEAD. The edit path is the same one-line exact-key invalidation. |
| 41 | 147-04/05 review findings recorded closed | ✓ VERIFIED | `147-REVIEW-DISPOSITION.md` frontmatter reads `open: 0`, `total: 16`, with every row `fixed` and its commits. 147-05's `total: 15` truth was extended to 16 by the round-4 row. `147-REVIEW.md` still says `status: issues_found`. Per CLAUDE.md § "REVIEW.md `status:` is not the record after `--fix`", the disposition is the record. |
| 42 | 147-04/05 scope prohibitions | ✓ VERIFIED | `git diff --name-only 05302762 5cfa17f7 -- frontend/src` lists exactly the five 147-04 files, and the backend is clean. `git diff --name-only e812fd2f 39d00b48 -- frontend/src` lists exactly the seven 147-05 files. Backend and `147-REVIEW.md` are unchanged across 147-05. `e812fd2f..HEAD` adds no reader component, and `queryKeys.test.ts` and the other spy-test files are untouched. No package or lockfile change. |
| 43 | Frontend gate green | ✓ VERIFIED | Run once here at HEAD `05fec673`: `npm run lint` exit 0; `npm run test` `Test Files 53 passed (53)`, `Tests 730 passed (730)` (default parallel run); `npm run build` `built in 2.12s`. This matches the orchestrator's run this session. |

**Score:** 43/43 truths verified (0 present-but-behavior-unverified)

### Prohibitions

| # | Prohibition | Result | Evidence |
|---|-------------|--------|----------|
| P1-P5 | Plans 01/02 judgment-tier prohibitions | Holds | Operator-confirmed, 147-UAT.md test 2 (pass) |
| P6-P7 | 147-03: no `queryKeys.ts` change in that plan; one test only | Holds | Carried from the previous report (checked against the 147-03 range) |
| P8 | 147-04: one regression test, no spy-test extension, no queryKeys.test.ts case, no static check | Holds | Five-file diff (truth 42) |
| P9 | 147-04/05: no existing invalidation removed | Holds | Truths 29, 39 |
| P10 | 147-04: usePlayerMutations, useTournamentMutations, PlayerDetailPage, PlayerTradingCard and backend untouched by 147-04 | Holds | Five-file diff (05302762..5cfa17f7) |
| P11 | 147-05: no second test, no matrix checker; no reader component, backend or 147-REVIEW.md edit | Holds | Seven-file diff; round 4 extended the plan's own 147-05 test as the review prescribed for S-10 (rule 2(b) regression test, not a new guard) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| Plans 01/02 backend records, configs and tests | as in the original report | ✓ VERIFIED | Byte-identical since `05302762`; 214/214 today |
| `frontend/src/lib/queryKeys.ts` | `detailAll` plus nine 147-05 roots, each documented | ✓ VERIFIED | 10 new roots with JSDoc. Each is the leading element(s) of its reader key only. `['match']` does not reach `'match-stats'`/`'matches'`, because TanStack compares whole elements. |
| `frontend/src/features/match/useMatchMutations.ts` | 147-04/05/S-10 invalidations; IN-01 comment | ✓ VERIFIED | Read in full; contains `standingsAll` |
| `frontend/src/features/match/useStatsMutations.ts` | detailAll plus WR-03 roots | ✓ VERIFIED | Read in full |
| `frontend/src/features/import/useImportMutations.ts` | detailAll, WR-01/02/03, S-02 | ✓ VERIFIED | Read in full |
| `frontend/src/features/tournament/useTournamentMutations.ts` | R3-X-01, S-04..S-08; block bodies still return the `tournaments.all` promise | ✓ VERIFIED | Read in full; contains `stats.seasons()` |
| `frontend/src/features/roster/usePlayerMutations.ts` | S-09 roots; helper comment reworded | ✓ VERIFIED | Contains `matches.squadAll` |
| `frontend/src/features/match/useStatsMutations.test.ts` | G-147-4 test | ✓ VERIFIED | Red-checked here |
| `frontend/src/features/match/useMatchMutations.test.ts` | 147-05 test (six readers incl. import log) | ✓ VERIFIED | Red-checked here at two pre-fix points |
| `.planning/phases/147-config-binding/147-05-CACHE-MATRIX.md` | W-01..W-33, R-01..R-22, gaps with commits, N rows | ✓ VERIFIED | Contains `W-33`; counts in truth 31 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| application.yml / application-prod.yml | R2Properties, UploadProperties, Manager/Viewer/CorsProperties | `@ConfigurationProperties` prefixes | ✓ WIRED | unchanged |
| StorageConfig, WebConfig, SecurityConfig | the records | `@EnableConfigurationProperties` plus constructor params | ✓ WIRED | lines cited in truths 2-3 |
| useStatsMutations / useMatchMutations / useImportMutations / useTournamentMutations | `queryKeys.players.detailAll` | onSuccess `invalidateQueries` | ✓ WIRED | 10 non-comment sites |
| PlayerDetailPage.tsx | `detailStats(playerId)`, `detailMatches(playerId)` | `useQuery` keys under `'player-detail'` | ✓ WIRED | `PlayerDetailPage.tsx:55-57, 67-69` |
| PlayerTradingCard.tsx / usePlayerStatsFilter.ts | `cardStats(...)` | `useQuery` | ✓ WIRED | `PlayerTradingCard.tsx:204`, `usePlayerStatsFilter.ts:110` |
| useDeleteMatch | standingsAll, bracketAll, viewTournamentsManagerAll, positionBreakdownAll, playerBreakdownAll, imports.log() | onSuccess | ✓ WIRED | `useMatchMutations.ts:104-113` |
| LeagueStandingsTable.tsx | `tournaments.standings(tournamentId)` | `useQuery` | ✓ WIRED | `:47-50` |
| usePlayerStatsFilter.ts | `players.viewTournamentsManager(playerId)` | `useQuery` | ✓ WIRED | `:68-71` |
| StatsPage.tsx | `stats.positionBreakdown(...)` | `useQuery` | ✓ WIRED | `:79` |
| ImportPage.tsx | `imports.log()` | `useQuery` | ✓ WIRED | `:13` |
| useUpdateTournament | `tournaments.detail(id)`, `stats.seasons()`, `players.detailAll`, `players.viewTournamentsManagerAll`, `matches.all`, `matches.detailAll`, `stats.aggregateAll`, `positionBreakdownAll`, `playerBreakdownAll` | onSuccess | ✓ WIRED | `useTournamentMutations.ts:24-40` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| StorageService bean / user store / CORS | R2 creds, upload dir, credentials, origins | env -> yml -> records | Yes | ✓ FLOWING (unchanged) |
| Player page card and Stats view | `detailStats` / `cardStats` data | `playerViewApi` under `'player-detail'` keys, refetched after a stat save | Yes (G-147-4 test; browser goals 1→2) | ✓ FLOWING |
| League standings Our Team row | `standings(id)` data | `getStandings`, refetched after score/status/delete/import | Yes (147-05 test; browser 7→9 pts) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend unit suite | `cd backend && ./mvnw -B -q test` | 214 run, 0 failures, 0 errors (surefire reports), exit 0 | ✓ PASS |
| Three regression-test files | `npx vitest run --no-file-parallelism useMatchMutations.test.ts useStatsMutations.test.ts PlayerDetailPage.test.tsx` | 3 files, 36 tests passed | ✓ PASS |
| 147-05 test red against `e812fd2f` hook | throwaway worktree, `-t '147-05'` | `tournamentsManagerFn ... 2 times, but got 1` | ✓ PASS (red as intended) |
| S-10 observer red against `ee270ecb` hook | throwaway worktree, `-t '147-05'` | `importLogFn ... 2 times, but got 1` | ✓ PASS (red as intended) |
| G-147-4 test red against `05302762` hook | throwaway worktree, `-t 'G-147-4'` | `detailStatsFn ... 2 times, but got 1` | ✓ PASS (red as intended) |
| Restored worktree | both match/stats test files at HEAD bytes | 2 files, 13 tests passed; worktree removed; main `git status --porcelain` empty | ✓ PASS |
| Frontend gate | `npm run lint && npm run test && npm run build` | exit 0; 53 files / 730 tests; built | ✓ PASS |
| No `@Value`, `app.team` gone | greps above | 0 hits; exit 1 | ✓ PASS |

`./mvnw -B verify` (the 11 ITs) was not re-run. The backend has been byte-identical since `05302762`, and the round-1 post-fix `./mvnw -B verify` recorded in 147-REVIEW-DISPOSITION.md (214 surefire, 129 failsafe, 0 failures) still applies.

### Probe Execution

Not applicable. No plan declares a probe, and this is not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| CONF-04 | 147-01, 147-03, 147-04, 147-05 | R2 config through an `app.r2` record; env names unchanged; exact fail-fast message; StorageConfigTest binds through the record | ✓ SATISFIED | Truths 1, 5-13. 147-03/04/05 claim CONF-04 only as linkage, because their defects surfaced during the R2 UAT and the follow-on reviews. Their fixes are frontend cache invalidation, not R2 binding (truths 22-43). |
| CONF-05 | 147-02 | Credentials and allowed origin through records consumed by SecurityConfig; ViewerAuthorizationTest unchanged; manager login works on Cloud Run | ✓ SATISFIED | Truths 2, 14-21 |
| CONF-06 | 147-01, 147-02 | `app.upload.dir` through one record; WebConfig constructor injection; no `@Value` | ✓ SATISFIED | Truths 3, 6-13, 18 |
| CONF-07 | 147-01, 147-02 | Every yml key read; `app.team.*` deleted with doc mentions | ✓ SATISFIED | Truth 4 |

No orphaned requirements. REQUIREMENTS.md maps exactly CONF-04..07 to Phase 147 (all `Complete`), and each is claimed by at least one plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | | | | `grep -nE 'TBD\|FIXME\|XXX\|TODO\|HACK\|PLACEHOLDER'` over all eight frontend files changed since `4b2a672f`: no hits (exit 1). Backend files unchanged and clean in earlier reports. |

Code-review state: rounds 1-4 total 16 findings, all `fixed` in `147-REVIEW-DISPOSITION.md` (`open: 0`). The previous report's IN-02 item is closed through G-147-4/147-04.

### Human Verification Required

Neither item is a gap. Each code path is present and wired. The cup-bracket path is also exercised by a red-checked test, and the season path's onSuccess block was seen to run in the browser. These are the two browser re-tests that 147-05 itself lists and that were not run this session.

#### 1. Cup bracket after a match delete

**Where:** http://localhost:5173/tournaments/{cupId}, logged in as manager, desktop viewport. Then http://localhost:5173/matches.
**Test:** Note one of our matches in the bracket. Delete it from /matches, clicking the native `confirm()` by hand. Within 60s, with no reload, reopen /tournaments/{cupId}.
**Expected:** The match is gone from the bracket. Re-create it afterwards.
**Why human:** The native `confirm()` blocks browser automation (CLAUDE.md § API Conventions).

#### 2. Season edit reaches the By Season filter

**Where:** http://localhost:5173/tournaments, logged in as manager, desktop viewport.
**Test:** Edit a tournament's season and save. Within 60s, with no reload, open /roster, click a player of that tournament, and open the card's By Season tab.
**Expected:** The new season is listed. Revert the season afterwards.
**Why human:** No test covers this path (147-05 carries one regression test, delete path only). The browser check this session covered the rename-to-header refresh (S-04), not the seasons list.

### Bookkeeping notes (not gaps)

- `147-UAT.md` still reads `status: diagnosed`, with G-147-4 `status: failed`. 147-04 is executed, and the orchestrator's browser check (player card goals 1→2 after a stat save) is the UAT test 4 re-test. The `/gsd-verify-work` pass should record G-147-4 `resolved` (`resolved_by: 147-04-PLAN.md`) when it runs the two items above.
- 147-04 says "exactly nine" detailAll hooks and 147-05 says "`total: 15`". Later plans in this phase extended both, to ten (R3-X-01) and to sixteen (round-4 WR-01). Today's figures are recorded in truths 28 and 41.

### Gaps Summary

No gaps against the phase goal.
- Typed-record config binding, the key audit and the deletion of unread keys all hold at HEAD, with green backend and frontend gates.
- The defects that UAT and review found during the phase are fixed in-phase: G-147-1, G-147-4, the round-3 findings, the sweep gaps S-01..S-09, and round-4 S-10. Each fix has a regression test that this verifier saw fail against the pre-fix hook.
- The review disposition reads `open: 0`.

The status is `human_needed`, not `passed`, only because of the two browser re-tests above.

---

_Verified: 2026-12-14T06:40:00Z_
_Verifier: Claude (gsd-verifier)_
