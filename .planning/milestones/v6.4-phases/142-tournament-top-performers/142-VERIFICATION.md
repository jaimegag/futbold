---
phase: 142-tournament-top-performers
verified: 2026-11-24T15:54:06Z
status: passed
score: 42/45 must-haves verified (5/5 roadmap success criteria; 3 plan-02 clauses superseded by recorded review fixes, override decision requested)
covered_files:
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-01-PLAN.md"
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-01-SUMMARY.md"
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-02-PLAN.md"
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-02-SUMMARY.md"
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-03-PLAN.md"
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-03-SUMMARY.md"
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-BROWSER-CHECK.md"
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-REVIEW-DISPOSITION.md"
  - ".planning/milestones/v6.4-phases/142-tournament-top-performers/142-SECURITY.md"
  - "backend/src/main/java/com/futbold/config/SecurityConfig.java"
  - "backend/src/main/java/com/futbold/playerview/PlayerViewController.java"
  - "backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java"
  - "backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java"
  - "backend/src/main/java/com/futbold/stats/StatsDto.java"
  - "backend/src/main/java/com/futbold/stats/StatsService.java"
  - "backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java"
  - "backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java"
  - "backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java"
  - "frontend/src/api/playerView.ts"
  - "frontend/src/features/import/useImportMutations.ts"
  - "frontend/src/features/match/useMatchMutations.test.ts"
  - "frontend/src/features/match/useMatchMutations.ts"
  - "frontend/src/features/match/useStatsMutations.ts"
  - "frontend/src/features/stats/StatsPage.tsx"
  - "frontend/src/features/stats/TopPerformersTable.test.tsx"
  - "frontend/src/features/stats/TopPerformersTable.tsx"
  - "frontend/src/features/tournament/TournamentDetailPage.test.tsx"
  - "frontend/src/features/tournament/TournamentDetailPage.tsx"
  - "frontend/src/lib/queryKeys.ts"
  - "frontend/src/types/stats.ts"
covered_digest: "v4:sha256:6425212a0887bf76db888794a1bb1c6774e248bfe44dfee031623a82947c65aa"
covered_files_note: "Paths repointed after the v6.4 archive move (.planning/phases/ to .planning/milestones/v6.4-phases/) and re-fingerprinted at the close; every covered file was byte-identical to its blob at the commit that wrote the previous digest (1176363f)."
behavior_unverified: 0
overrides_applied: 3
overrides:
  - must_have: "D-05 / UC-2: a failed request renders nothing and calls console.error ... including the token endpoint's 404 and 401 answers"
    reason: "142 IN-02 (58347033): EXPIRED/INVALID_TOKEN is already explained by the page's token-error copy, so it is not logged twice; 404 and other failures still log"
    accepted_by: "Jaime Gonzalez Aguilar"
    accepted_at: "2026-11-24T16:03:27Z"
  - must_have: "TOUR-07 / D-09: the same key and request /stats sends for that one tournament, so the cache entry is shared, never conflicting"
    reason: "142 WR-02: same request, non-colliding key, but not a shared entry in practice; comment corrected and aggregateAll invalidation added (WR-01)"
    accepted_by: "Jaime Gonzalez Aguilar"
    accepted_at: "2026-11-24T16:03:27Z"
  - must_have: "D-04: /stats does not change"
    reason: "UI review fix 0e3be722 dropped the hover shadow from the shared empty box per UI-SPEC; all enumerated /stats pins hold"
    accepted_by: "Jaime Gonzalez Aguilar"
    accepted_at: "2026-11-24T16:03:27Z"
human_verification:
  - test: "Decide whether to accept three Plan 02 must-have clauses as superseded by the post-plan review fixes (see 'Superseded clauses' in the report; suggested override YAML is given there)"
    expected: "Each clause is either accepted as an override (the phase can then read passed) or rejected (it becomes a gap to re-plan)"
    why_human: "The code deliberately no longer matches the plan text, by fixes the review disposition records as approved. Only a human can accept a deviation from a must-have"
  - test: "Confirm the three judgment-tier prohibitions (no real player names in fixtures, comments or commit messages in Plans 01 and 02; Plan 03 never put a name, token, screenshot or DOM dump in the repo and never opened a tournament page against the real futbold database)"
    expected: "Confirmed. The verifier's non-authoritative evidence: 0 matches of the 186 local/134-expressions.txt patterns over the phase's backend+frontend diff, its 21 commit messages and all phase docs (positive control: 83 matches on local/134-names.tsv); no image file added; 0 UUIDs and 0 markup tags in 142-BROWSER-CHECK.md; its Setup records the ps eww check of SPRING_DATASOURCE_URL=.../futbold_demo before any page opened"
    why_human: "Judgment-tier prohibitions are never silently passed. The datasource binding during the check is recorded, not re-observable after teardown"
---

# Phase 142: Tournament Top Performers Verification Report

**Phase Goal:** A manager opening `/tournaments/:id` sees who scored and who assisted in that tournament, as Top Scorers and Top Assisters cards ranked by the same rules as `/stats`. A player opening the same tournament through their link sees the same cards, served by a new token endpoint that returns only what the cards need.
**Verified:** 2026-11-24T15:54:06Z
**Status:** human_needed
**Re-verification:** No (initial verification)

The phase goal is achieved in the codebase. All five roadmap success criteria are verified by code read plus tests I re-ran
on HEAD (`f14e92df`), and by the real-browser record for the layout facts jsdom cannot see. The fix pass (325a454f,
7b6a303a, 1763701b, 58347033, 0e3be722) broke no roadmap criterion. It did make three Plan 02 must-have clauses literally
untrue, each on purpose and each recorded as an approved fix, so they need an explicit override decision rather than a
silent pass.

## Goal Achievement

### Roadmap Success Criteria (the contract)

| # | Success criterion | Status | Evidence |
|---|-------------------|--------|----------|
| SC-1 | Manager sees Top Scorers/Top Assisters counting only that tournament, placed last after every existing section (league after Matches, cup after Cup Bracket), existing order kept | ✓ VERIFIED | `TournamentDetailPage.tsx` renders `{topPerformersQuery.isSuccess && <TopPerformersTable … variant="section" />}` as the last child of `div.space-y-6`; manager query is `statsApi.getAggregateStats({ tournamentIds: [String(tournamentId)] })`, and `findAggregateStats` filters `m.tournament.id IN :tournamentIds`. Tests "TOUR-07/D-01 … last on a league tournament" and "D-01: on a cup tournament … last" pass. Browser: `isLast:true`, headings `[League Standings, Matches, Top Performers]` / `[Matches, Cup Bracket, Top Performers]` in all 13 rows |
| SC-2 | `/stats` ranking rules: 5 places, ties share a place, zeros never ranked; deactivated scorer still ranked | ✓ VERIFIED | Unchanged `rankPlayers` (filter `> 0`, distinct values sliced to 5 ordinals, name then id tie order) ranks both modes. Deactivated: `findAggregateStats` has no active filter (file unchanged since base); ITs `getTournamentTopPerformers_includesDeactivatedPlayer` and `singleTournament_includesDeactivatedPlayer` pass (re-run by me). Browser: inactive players 13-16 shown in a 4-way tie at 2nd with `+1 more` |
| SC-3 | No goals/assists shows "No goals or assists recorded yet." | ✓ VERIFIED | Section variant renders `TOP_PERFORMERS_EMPTY_COPY` when no card ranks; tests "TOUR-08/D-03 …" (manager, all-zero rows) and "TOUR-08/VIEW-19 …" (token, `[]`) pass; browser `m-empty` at 390/360: `empty:true`, `labels:[]`, last section |
| SC-4 | Token holder sees the same cards in the same place, names as plain text, no login, no horizontal overflow at 390/360 | ✓ VERIFIED | Token branch reads `playerViewApi.getTournamentTopPerformers(token!, tournamentId)`; test "VIEW-19/D-02 …" pins last child, 0 `<a>`, aggregate API never called. CR-01's MANAGER rule is scoped to `/api/player/{playerId:\d+}/token` only; `ViewerAuthorizationTest.unauthenticatedUuidTokenRoutes_stayPublic` proves `/api/player/{uuid}/tournaments/1/top-performers` still reaches the interceptor with no session (passed in my run). Browser `t-league`/`t-cup` at 390 and 360: `pageOverX:0`, `cardRightOut:-16`, `links:0` |
| SC-5 | Token endpoint refuses invalid/expired token like its siblings, 404 for unknown tournament, returns only playerId/name/goals/assists for players with a goal or assist | ✓ VERIFIED | Handler in `PlayerViewController` repeats the `resolvedPlayer` guard; interceptor pattern `/api/player/{token}/**` covers the route; `StatsService.getTournamentTopPerformers` 404s via `existsById`, filters `goals > 0 \|\| assists > 0`, projects to the 4-field `TopPerformerResponse`. ITs (exact key-set equality, other-tournament exclusion, 0/0 row absent, 401 INVALID_TOKEN, 401 EXPIRED, 404, `[]`) all pass in my run: PlayerViewControllerIT 42/42 |

### Plan must-have truths

**Plan 01 (11 truths): all ✓ VERIFIED.** Route, placement after `getTournamentMatches`, 4-key shape, non-zero filter and
tournament scope, guard and 401s, `existsById` 404 with "Tournament not found", unscoped read (the IT's token holder has
no squad or stat row in the tournament), TOUR-09 on both sides, `getAggregateStats(List.of(tournamentId), null)` reuse,
`[]` for a fixture-less tournament, stored name round-trip, `@Transactional(readOnly = true)` with no write, no migration
(highest is V18) and still eleven `*IT.java` files, backend gate green.

**Plan 02 (16 truths): 13 ✓ VERIFIED, 3 ⚠️ superseded (human decision).** Verified include league/cup placement, the
unchanged ranking path, adjacency and tie ordering, empty state in both modes, D-05/UC-1 pending renders nothing and is
not in `isLoading`, D-06 heading class and `space-y-3` root, D-07 toggle unchanged and zero links, VIEW-19 token branch,
WR-01 session-wins, D-09 `TopPerformerRow` typing one ranking path, and the frontend gate. The test-count clause ("28
tests") now reads 29: the 28 are all present plus the IN-02 regression test; nothing was removed.

**Plan 03 (13 truths): all ✓ VERIFIED** from `142-BROWSER-CHECK.md` (direct, recorded observation; Verdict: PASS), plus
my teardown checks: `local/142` absent, `futbold_demo` not in `psql -l`, `scripts/seed-demo.sql` and `seed-demo.sh`
unchanged since base. The two `backstop` truths (UC-8 truncation, SC-4 overflow) rest on observed behavior, not presence:
`namesTruncated:1`, `ellipsis:true`, `nameTags:["SPAN"]`, `pageOverX:0`, `cardRightOut ≤ 0` in every relevant row. The
later fix 0e3be722 added only `title` and `aria-hidden` attributes and dropped a hover shadow, none of which changes
layout, so the measurements still describe HEAD.

**Score:** 42/45 truths verified (0 present-but-behavior-unverified; 3 awaiting an override decision).

### Superseded clauses (override decision requested)

Each clause below is part of a Plan 02 must-have that the code no longer satisfies **as written**, because a later fix
recorded in `142-REVIEW-DISPOSITION.md` / `142-UI-REVIEW.md` changed it on purpose. None affects a roadmap criterion.

1. **D-05/UC-2: "… including the token endpoint's 404 and 401 answers" are logged with `console.error`.** Since 58347033
   (IN-02, red-checked test "142 IN-02: an expired token …") a token-mode `EXPIRED`/`INVALID_TOKEN` failure is **not**
   logged, because the page already shows the expired/invalid copy. A 404 or any other failure is still logged (test
   "D-05/UC-2: a failed token request …" passes), and a failure never shows the empty copy.
2. **D-09: "… the same key and request /stats sends for that one tournament, so the cache entry is shared."** The
   request is the same and the key cannot collide with a different request, but WR-02 showed the entry is not shared in
   practice (`/stats` also keys the seeded season). The comment was corrected in 58347033, and 7b6a303a added the
   `queryKeys.stats.aggregateAll` prefix invalidation so both pages refresh after edits.
3. **D-04: "/stats does not change."** Every enumerated pin holds (`StatsPage.tsx` byte-identical to base, no variant,
   `null` on empty data, `mt-6`, `mb-3`, `SECTION_HEADING_CLASS`, the original tests kept). However, 0e3be722 removed
   `transition-shadow hover:shadow-sm` from the shared empty box, which `/stats` also renders when every row is 0/0. That
   is a cosmetic change, and it aligns the box with the UI-SPEC.

To accept, add to this file's frontmatter:

```yaml
overrides:
  - must_have: "D-05 / UC-2: a failed request renders nothing and calls console.error ... including the token endpoint's 404 and 401 answers"
    reason: "142 IN-02 (58347033): EXPIRED/INVALID_TOKEN is already explained by the page's token-error copy, so it is not logged twice; 404 and other failures still log"
    accepted_by: "<name>"
    accepted_at: "<ISO timestamp>"
  - must_have: "TOUR-07 / D-09: the same key and request /stats sends for that one tournament, so the cache entry is shared, never conflicting"
    reason: "142 WR-02: same request, non-colliding key, but not a shared entry in practice; comment corrected and aggregateAll invalidation added (WR-01)"
    accepted_by: "<name>"
    accepted_at: "<ISO timestamp>"
  - must_have: "D-04: /stats does not change"
    reason: "UI review fix 0e3be722 dropped the hover shadow from the shared empty box per UI-SPEC; all enumerated /stats pins hold"
    accepted_by: "<name>"
    accepted_at: "<ISO timestamp>"
```

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../stats/StatsDto.java` | `record TopPerformerResponse` (4 fields) | ✓ VERIFIED | `(Long playerId, String playerName, long goals, long assists)` |
| `backend/.../stats/StatsService.java` | `getTournamentTopPerformers` | ✓ VERIFIED | 404, reuse, filter, projection |
| `backend/.../playerview/PlayerViewController.java` | token handler | ✓ VERIFIED | after `getTournamentMatches`, guard repeated |
| `backend/.../PlayerViewControllerIT.java` | six top-performers ITs | ✓ VERIFIED | all pass |
| `backend/.../AggregateStatsControllerIT.java` | manager TOUR-09 pin | ✓ VERIFIED | `singleTournament_includesDeactivatedPlayer` passes |
| `frontend/src/types/stats.ts` | `TopPerformerRow` | ✓ VERIFIED | `Pick<AggregateStat, 'playerId' \| 'playerName' \| 'goals' \| 'assists'>` |
| `frontend/src/features/stats/TopPerformersTable.tsx` | `variant === 'section'` | ✓ VERIFIED | section always renders, own h2 |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | query, log effect, last section | ✓ VERIFIED | |
| `frontend/src/api/playerView.ts` | `getTournamentTopPerformers` | ✓ VERIFIED | fetches `/top-performers` |
| `frontend/src/lib/queryKeys.ts` | `viewTopPerformers` | ✓ VERIFIED | plus `aggregateAll` (WR-01) |
| both test files | Phase 142 describes | ✓ VERIFIED | 29 and 32 tests |
| `142-BROWSER-CHECK.md` | 13 M rows, `Verdict: PASS` | ✓ VERIFIED | |

`verify.artifacts`: 5/5, 7/7, 1/1 (exit 0 for all three plans).

### Key Link Verification

`verify.key-links`: 3/3, 5/5, 3/3 (exit 0). Manually confirmed as well: the controller calls the service, the service
reuses `getAggregateStats` → `findAggregateStats`, `WebConfig` binds the interceptor to `/api/player/**`, the page passes
`topPerformersQuery.data` straight into the component (no mapping, no active filter), and `StatsPage.tsx` still renders
`<TopPerformersTable data={aggregateStats} />`.

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| Section (manager) | `topPerformersQuery.data` | `/api/stats?tournamentIds=` → `findAggregateStats` JPQL | yes | ✓ FLOWING |
| Section (token) | `topPerformersQuery.data` | `/api/player/{token}/tournaments/{id}/top-performers` → same JPQL | yes (ENDPOINT_OK curl, 7/4/0 rows) | ✓ FLOWING |

### Behavioral Spot-Checks (run by the verifier on HEAD f14e92df)

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend gate | `cd frontend && npm run lint && npm run test && npm run build` | lint clean; 53 files, 720/720; build OK | ✓ PASS |
| Backend unit + phase ITs | `cd backend && mvn -B verify -Dit.test='PlayerViewControllerIT,AggregateStatsControllerIT'` | unit 205/205 (incl. ViewerAuthorizationTest 19/19); ITs 42 + 6 = 48/48; BUILD SUCCESS | ✓ PASS |

The full 11-IT `mvn -B verify` was not re-run. The only backend main-code change after the fix pass's verify run
(127 ITs, 0 failures) is the comment-only 1763701b, and `SecurityConfig` is `@Profile("!it")`, so the ITs cannot observe it.

### Probe Execution

No probes declared or implied for this phase. Step 7c not applicable.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| TOUR-07 | 02, 03 | ✓ SATISFIED | SC-1, SC-2 |
| TOUR-08 | 02, 03 | ✓ SATISFIED | SC-3 |
| TOUR-09 | 01, 02, 03 | ✓ SATISFIED | deactivated pins on both sides |
| VIEW-19 | 02, 03 | ✓ SATISFIED | SC-4 |
| VIEW-20 | 01, 03 | ✓ SATISFIED | SC-5; "a tournament the holder can already open" means any existing tournament (93-02 D-08, AR-142-01) |

All five IDs appear in plan frontmatter and map to Phase 142 in REQUIREMENTS.md. No orphaned requirement.

### Prohibitions

| Prohibition | Tier | Verdict |
|-------------|------|---------|
| P01: must not widen the token response beyond 4 fields for non-zero players | test | ✓ enforced: exact key-set IT + 0/0-absent IT, both passing |
| P02: must not show the empty copy for a failed or loading request | test | ✓ enforced: UC-1 and both UC-2 tests assert the empty copy is absent |
| P01/P02: no real player names in fixtures, comments or commit messages | judgment | non-authoritative pass (0 pattern hits, see human item 2): human confirmation requested |
| P03: no name/token/screenshot/DOM dump in repo; no page against the real DB | judgment | non-authoritative pass (record + checks): human confirmation requested |

### Anti-Patterns Found

No TBD/FIXME/XXX/TODO/HACK in any file modified by the phase. No stubs: the empty-box branch is the spec'd state, and
`onDelete={() => {}}` in `TournamentDetailPage` predates the phase and is inert under `hideActions`.

| File | Note | Severity |
|------|------|----------|
| `SecurityConfig.java` | CR-01 makes GET/POST `/api/player/{id}/token` MANAGER-only. Callers checked: `GetLinkDialog` opens only under `canWrite` (RosterPage and PlayerDetailPage), and `useGenerateToken` has no caller, so no VIEWER or token-holder flow loses a feature | ℹ️ Info |
| `142-SECURITY.md` T-142-11 | Closed in the repo, but the live Cloud Run deploy stays exposed until this commit is deployed | ℹ️ Info |

### Human Verification Required

### 1. Accept or reject the three superseded Plan 02 clauses

**Test:** Read "Superseded clauses" above and add the suggested `overrides:` entries, or reject any of them.
**Expected:** Accepted → the phase reads passed on re-check. Rejected → that clause becomes a gap.
**Why human:** These are deliberate deviations from must-have text. Only a human can accept one.

### 2. Confirm the judgment-tier prohibitions

**Test:** Confirm that no real player name, token, screenshot or DOM dump entered the repo during Phase 142, and that
the browser check ran only against `futbold_demo`.
**Expected:** Confirmed. Evidence: 0 of 186 expression patterns matched the phase diff, commit messages or phase docs
(the positive control matched); no image was added; the record holds no UUID and no markup; the datasource was checked
with `ps eww` before any page opened.
**Why human:** Judgment-tier prohibitions are never auto-passed, and the datasource binding can no longer be observed
after teardown.

### Gaps Summary

No gaps. The goal is achieved end to end: the backend endpoint, both page modes, ranking, the empty state, the
deactivated-player rule and real-browser layout all check out. The status is `human_needed` only because the fix pass
deliberately changed three Plan 02 clauses (IN-02, WR-02, the UI-review empty box) and because the judgment-tier
prohibitions need a human sign-off.

---

_Verified: 2026-11-24T15:54:06Z_
_Verifier: Claude (gsd-verifier)_
