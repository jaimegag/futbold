---
phase: 124-roster-rework
verified: 2026-10-24T01:45:00Z
status: passed
score: 8/8 must-haves verified
covered_files:
  - .planning/phases/124-roster-rework/124-01-PLAN.md
  - .planning/phases/124-roster-rework/124-01-SUMMARY.md
  - .planning/phases/124-roster-rework/124-02-PLAN.md
  - .planning/phases/124-roster-rework/124-02-SUMMARY.md
  - .planning/phases/124-roster-rework/124-03-PLAN.md
  - .planning/phases/124-roster-rework/124-03-SUMMARY.md
  - .planning/phases/124-roster-rework/124-CONTEXT.md
  - .planning/phases/124-roster-rework/124-REVIEW-DISPOSITION.md
  - .planning/phases/124-roster-rework/124-REVIEW.md
  - .planning/phases/124-roster-rework/124-SECURITY.md
  - .planning/phases/124-roster-rework/124-UAT.md
  - .planning/phases/124-roster-rework/124-UI-SPEC.md
  - .planning/phases/124-roster-rework/124-VALIDATION.md
  - backend/src/main/java/com/futbold/player/PlayerDto.java
  - backend/src/main/java/com/futbold/player/PlayerRepository.java
  - backend/src/main/java/com/futbold/player/PlayerService.java
  - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - frontend/src/features/cards/CardsPage.test.tsx
  - frontend/src/features/match/MatchRowActions.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/roster/PlayerForm.test.tsx
  - frontend/src/features/roster/PlayerRowActions.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/PositionBadge.tsx
  - frontend/src/features/roster/RosterPage.test.tsx
  - frontend/src/features/roster/RosterPage.tsx
  - frontend/src/features/roster/actualRole.ts
  - frontend/src/features/roster/columns.tsx
  - frontend/src/features/tournament/TournamentRowActions.tsx
  - frontend/src/types/player.ts
covered_digest: "v3:sha256:c5511410440064eef7cbf52901f744c958c33d468f414e2ab134d0bdb568be3a"
covered_files_note: "Same 32-file set as the 2026-10-23T14:06 report; no covered file was renamed or deleted. Only two covered files changed since that report (commit 414b204d): frontend/src/features/roster/columns.tsx and PlayerTable.tsx, by Phase 128 review-fix commits 3d1ce9a9, bf5ad6ca and 785875d1. CLAUDE.md, REQUIREMENTS.md, ROADMAP.md and STATE.md stay out, per CLAUDE.md § Verification fingerprints."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 8/8
  reason: "The 2026-10-23T14:06 report went stale. Phase 128's second review-fix round edited two covered files: columns.tsx and PlayerTable.tsx. Every truth was re-checked against HEAD aa2b8751. The two changed files were re-read in full where the truths cite them."
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  intended_later_changes:
    - "Phase 128 3d1ce9a9 (128 IN-01): comment-only rewording of the nullsLastSortingFn doc block in columns.tsx (undefined handling). The comparator body at columns.tsx:35-47 is unchanged."
    - "Phase 128 bf5ad6ca (128 IN-02): comment-only. The jersey tiebreak comments in columns.tsx (jerseyTiebreak column) and PlayerTable.tsx (JERSEY_TIEBREAK_SORT) now say they also cover equal present values. Behaviour is unchanged."
    - "Phase 128 785875d1 (128 IN-03): buildColumns' `sorting` parameter lost its `= []` default and is now required. Its only call site, PlayerTable.tsx:74, already passes `sorting`. The type-check exits 0."
    - "Carried forward from the prior report: Phase 127 (ROST-25) moved the badge source to lastSeasonPositionMinutes. Phase 128 (124 IN-01..IN-04) replaced sortUndefined with nullsLastSortingFn plus a jersey tiebreak, added the create-path NO_ACTIVITY shortcut, and grouped the divider with Delete (headless Chrome measured the same geometry). Phase 127 also appended lastSeasonPositionMinutes to PlayerResponse."
---

# Phase 124: Roster Rework Verification Report

**Phase Goal:** `/roster` is built around the positions a player has actually played. The width preferred positions freed holds labeled action pills and two new columns, so a manager sees at a glance who plays where, who played last, and which season a player joined.
**Verified:** 2026-10-23T21:45:00Z
**Status:** passed
**Re-verification:** Yes. The prior report (passed, 8/8, 2026-10-23T14:06) went stale when Phase 128 commits 3d1ce9a9, bf5ad6ca and 785875d1 edited `columns.tsx` and `PlayerTable.tsx`. This run re-checks every truth against HEAD `aa2b8751`.

## What changed since the prior report

`git diff 414b204d HEAD` over the 32 covered files touches exactly two files, both small:

- `frontend/src/features/roster/columns.tsx`. There are two comment rewordings: the `nullsLastSortingFn` doc block, and the `jerseyTiebreak` column comment. The one code change is that `buildColumns(..., sorting: SortingState = [])` became `sorting: SortingState`, a required parameter.
- `frontend/src/features/roster/PlayerTable.tsx`. One comment was reworded above `JERSEY_TIEBREAK_SORT`.

None of these edits changes runtime behaviour. The comparator body, the sort wiring, the cell renderers, the pill markup and the name split are byte-identical to what the prior report verified. Only `columns.tsx` line numbers below line 66 shifted by +1. They are updated below.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / ROST-19: each Actual Positions badge has its GK/DEF/MID/FWD group colour, in the desktop table and the mobile card | ✓ VERIFIED | `columns.tsx:112-124` (the `actualRole` cell) and `PlayerTable.tsx:175-186` (the card ACTUAL row) both render `PositionBadge`. `PositionBadge.tsx` maps the four groups to yellow, blue, green and red classes and is unchanged. `ActualRoleBadge.tsx` is still absent. Tests B1, B2 and B4 in `PlayerTable.test.tsx` pass in this run. The roles' source is each player's last season (Phase 127, intended), covered by test R2. Rendered tints: UAT test 3 passed |
| 2 | SC2 / ROST-20: row actions are labeled text pills (Edit, Deactivate/Reactivate, Get Link, Delete), not icon buttons | ✓ VERIFIED | `PlayerRowActions.tsx` is unchanged since the prior report: outline `rounded-full` pills with fixed labels, no icons, and the per-name aria-labels intact. The "labeled pill actions" and P3 tests pass. `verify.artifacts` 124-03 passes 4/4 and `verify.key-links` 124-03 passes 3/3 |
| 3 | SC2 / ROST-21: the Actions header is centred over the pills | ✓ VERIFIED | `columns.tsx:180` has `header: () => <div className="text-center">Actions</div>`. The desktop pills use `align="center"` and a `justify-center` container (`PlayerRowActions.tsx`, unchanged). Test H1 passes. This is a backstop truth, satisfied by observed behaviour: UAT test 1 passed (centres within 2px at 1280 and 768). No markup or class changed since then, apart from the Phase 128 divider grouping, which a prior headless-Chrome run measured as geometry-identical |
| 4 | SC2 / ROST-20: the mobile card stack fits at 360px with no horizontal scroll | ✓ VERIFIED | The labels are fixed and short, and no button carries `truncate`. UAT test 2 passed (four pills on one row at 360x740, `scrollWidth <= clientWidth`). The pill markup is unchanged since the prior report's measurement (297.53px one-row width before and after Phase 128's grouping) |
| 5 | SC3 / ROST-22: a sortable "Last appeared" column shows the most recent match date, blank if never played | ✓ VERIFIED | Backend unchanged since the prior report: `PlayerRepository.findLastAppearedDates` (MAX `matchDate` where `minutesPlayed > 0`), mapped through `PlayerService.loadActivity`. Column `columns.tsx:126-151`: `MMM d, yyyy` format, an aria-hidden em dash plus sr-only "Not played yet", `sortDescFirst: true`, `sortingFn: nullsLastSortingFn('lastAppeared', isDesc('lastAppeared'))`. The comparator (`columns.tsx:35-47`) is unchanged and keeps missing values last in both directions. `withPinnedKeys` (`PlayerTable.tsx:47-53`) pins `{active, desc:true}` first and appends the jersey tiebreak. Frontend tests R1, S1, S2, S5 and S6 pass in this run. PlayerControllerIT `getAll_lastAppeared_isLatestMatchDateWithRecordedMinutes` is green in the orchestrator's HEAD `mvn -B verify`, with no backend change since. Real data: UAT test 7 |
| 6 | SC3 / ROST-23: a season tag shows the earliest squad's season, blank until the first squad | ✓ VERIFIED | `findJoinedSeasons` (MIN of non-null `t.season`) is unchanged. "Joined" column `columns.tsx:152-174` (`accessorFn: player.joinedSeason ?? null`, `sortDescFirst: false`, nullsLastSortingFn). Mobile line "Last: … · {season}" with an sr-only "Joined " prefix at `PlayerTable.tsx:189-206`. Tests S3, S4, J1 and "mobile activity line" pass in this run. The IT `getAll_joinedSeason_isLowestNonNullSeasonOfAnySquad` is green at HEAD. Real data: UAT test 7 |
| 7 | SC4 / ROST-24: a deactivated name is not keyboard-reachable and not a link; active names still are links | ✓ VERIFIED | An active name is a `<Link to=/players/{id}>` and a deactivated one a `<span className="... opacity-50 line-through">`, in both renderers: `columns.tsx:100-109` and `PlayerTable.tsx:159-169`, both unchanged. Test N1 (no link role, tagName SPAN, no `aria-hidden` on the name or any ancestor) passes, as do N2, A5 and A6. Real Tab order and VoiceOver: UAT test 4 passed |
| 8 | SC5: layout confirmed in a real browser; frontend gate passes; `mvn -B verify` since the API gained fields | ✓ VERIFIED | Browser: UAT tests 1-4 passed. No CSS class or markup changed since, so the measurements carry over. Gates at HEAD (orchestrator): `npm run lint`, `npm run build` and `npm run test -- --no-file-parallelism` (673 tests) are green, as is the full `mvn -B verify`. My own runs at HEAD: `npx vitest run --no-file-parallelism src/features/roster/PlayerTable.test.tsx src/features/roster/RosterPage.test.tsx` passed 2 files and 57 tests. `npx tsc -b --noEmit` exited 0, which covers the now-required `sorting` parameter |

**Score:** 8/8 truths verified (0 present, behavior-unverified)

Two plan truths are tagged `verification: backstop`: header centring, and the rendered tints plus Tab skip. They rest on directly observed behaviour: 124-UAT.md tests 1, 3 and 4, run by a human in a real browser (7/7 passed, 0 issues). Nothing under them changed in this round.

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|-------------|------|-------------|----------|
| 124-01: MUST NOT add lastAppeared/joinedSeason to the token-reachable player-view API | test | ✓ enforced | `PlayerViewControllerIT` (unchanged) asserts `doesNotContainKey` on raw JSON for `lastAppeared`, `joinedSeason` and `lastSeasonPositionMinutes`. It is green in the HEAD `mvn -B verify`. No playerview source changed in this round |
| 124-03: MUST NOT remove, bypass or reorder the native confirm() for Deactivate and Delete | test | ✓ enforced | `RosterPage.tsx` is unchanged since the prior report and still calls `confirm()` before `mutate`. The `RosterPage.test.tsx` "destructive actions stay confirm()-guarded (ROST-20)" tests pass in this run (5/5 in the file). UAT test 5 passed by hand |
| 124-03: MUST NOT hide a deactivated name from assistive technology | test | ✓ enforced | Test N1 passes. UAT test 4 passed |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../player/PlayerDto.java` | `LocalDate lastAppeared`, `String joinedSeason` appended | ✓ VERIFIED | `verify.artifacts` 124-01: 3/3 |
| `backend/.../player/PlayerRepository.java` | two aggregate queries | ✓ VERIFIED | unchanged |
| `backend/.../player/PlayerControllerIT.java` | `seedActivity` raw-JSON cases | ✓ VERIFIED | unchanged; green at HEAD |
| `frontend/src/types/player.ts` | `joinedSeason: string \| null` | ✓ VERIFIED | unchanged |
| `frontend/src/features/roster/columns.tsx` | new column definitions with null-last sorting | ✓ VERIFIED (pattern superseded) | `verify.artifacts` 124-02 still reports `Missing pattern: sortUndefined: 'last'` (3/4), the same result as the prior report. Phase 128 commit `5c06c0ff` (124 IN-01) removed that literal on purpose. `nullsLastSortingFn` replaces it and delivers the planned behaviour, which tests S1-S6 prove. This is a stale grep proxy, not a missing artifact |
| `frontend/src/features/roster/PlayerTable.tsx` | `player-activity` line, pills, span name | ✓ VERIFIED | Only a comment changed |
| `frontend/src/features/roster/RosterPage.test.tsx` | tracer and confirm-guard tests | ✓ VERIFIED | 5 tests pass |
| `frontend/src/features/roster/PlayerRowActions.tsx` | `rounded-full` pill row | ✓ VERIFIED | unchanged |
| `frontend/src/features/roster/PositionBadge.tsx` | `export const POSITION_GROUP` | ✓ VERIFIED | unchanged |
| `frontend/src/features/roster/PlayerTable.test.tsx` | pill/header/colour/name tests | ✓ VERIFIED | 52 tests pass |
| `frontend/src/features/roster/ActualRoleBadge.tsx` | deleted | ✓ VERIFIED | absent |
| `backend/.../playerview/PlayerViewControllerIT.java` | absence assertions | ✓ VERIFIED | unchanged; green at HEAD |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `PlayerService` | `PlayerRepository` | `findLastAppearedDates`/`findJoinedSeasons` in `loadActivity` | ✓ WIRED (`verify.key-links` 124-01 2/2) |
| `PlayerDto` JSON | `types/player.ts` | `lastAppeared`/`joinedSeason` keys; R1 feeds IT-shaped JSON through the real `playersApi` | ✓ WIRED |
| `columns.tsx` | `PlayerTable.tsx` | `buildColumns(..., sorting)` at `PlayerTable.tsx:74`; new columns sort under the pinned active grouping | ✓ WIRED. `sorting` is now required, and the single call site passes it. `verify.key-links` 124-02 reports 1/2 only because its pattern is the removed `sortUndefined` literal (unchanged from the prior report). The S1-S4 "deactivated below active" assertions exercise the link |
| `PlayerRowActions` | `RosterPage` | `onDeactivate`/`onDelete` → `confirm()` → mutate | ✓ WIRED (behaviourally tested) |
| `columns.tsx` | `PositionBadge.tsx` | actualRole cell (`columns.tsx:120`) | ✓ WIRED |
| `PositionBreakdownTable.tsx` | `PositionBadge.tsx` | `import { POSITION_GROUP }` | ✓ WIRED (unchanged) |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| Last appeared cell / activity line | `player.lastAppeared` | `GET /api/players` → JPQL MAX over `player_match_stats` ⨝ `matches` | Yes: IT on Testcontainers Postgres; UAT 7 on dev data | ✓ FLOWING |
| Joined cell / activity line | `player.joinedSeason` | JPQL MIN over `match_squads` ⨝ `matches` ⨝ `tournaments` | Yes | ✓ FLOWING |
| Actual badges | `actualRoleByPlayerId` | `player.lastSeasonPositionMinutes` → `deriveActualRoles` | Yes: Phase 127 ITs; R2 | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Roster unit and tracer tests | `npx vitest run --no-file-parallelism src/features/roster/PlayerTable.test.tsx src/features/roster/RosterPage.test.tsx` | 2 files, 57 tests passed | ✓ PASS |
| Required `sorting` parameter type-checks at its only call site | `npx tsc -b --noEmit` (frontend) | exit 0 | ✓ PASS |
| Change scope since the prior report | `git diff --stat 414b204d HEAD -- <32 covered files>` | 2 files: `columns.tsx` (13 lines, comments plus the default removal), `PlayerTable.tsx` (6 lines, comment) | ✓ PASS |
| Plan artifact and link checks | `verify.artifacts` / `verify.key-links` on 124-01, 02, 03 | 3/3, 2/2; 3/4, 1/2 (both misses are the superseded `sortUndefined` literal); 4/4, 3/3. Identical to the prior report | ✓ PASS (explained) |

### Probe Execution

Not applicable. No PLAN or SUMMARY declares a probe, and this is a feature phase, not a migration or tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| ROST-19 | 124-03 | Actual Positions badges carry group colours | ✓ SATISFIED | Truth 1; UAT 3 |
| ROST-20 | 124-03 | Labeled text pills; card stack fits at 360px | ✓ SATISFIED | Truths 2, 4; UAT 2; confirm guard tested |
| ROST-21 | 124-03 | Actions header centred over the pills | ✓ SATISFIED | Truth 3; UAT 1 |
| ROST-22 | 124-01, 124-02 | Sortable Last appeared, blank if never played | ✓ SATISFIED | Truth 5 |
| ROST-23 | 124-01, 124-02 | Season tag of the earliest squad, blank until the first | ✓ SATISFIED | Truth 6 |
| ROST-24 | 124-03 | Deactivated name not keyboard-reachable, not a link | ✓ SATISFIED | Truth 7; UAT 4 |

At least one plan's `requirements:` field claims each of the six IDs. No requirement is orphaned.

### Superseded Plan Clauses (intended later changes, not regressions)

Carried forward unchanged from the prior report:

- `RosterPage.tsx` byte-identity clauses (changed by Phase 127; the intent holds)
- the obsolete positionBreakdown console.error clause (Phase 127 removed the request)
- the `actualRole.ts` header comment (Phase 127)
- the "two nulls unordered" assumption, which Phase 128 strengthened to jersey order

This round adds none.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `columns.tsx`, `PlayerTable.tsx` (the two changed files) | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | — | None found (grep exit 1) |

### Human Verification Required

None outstanding. All seven 124-UAT.md tests passed (7/7, 0 issues). This round changed comments and a parameter's optionality only, so no UAT-covered surface moved.

### Gaps Summary

No gaps. All the Phase 124 deliverables still hold at HEAD `aa2b8751`:

- the group-coloured actual-position badges
- the labeled pills under a centred header
- the sortable Last appeared and Joined columns, plus the mobile activity line
- the non-link, non-tabbable deactivated name
- the confirm guards
- the player-view boundary

The three Phase 128 commits that made this report stale are two comment rewordings and a required-parameter change. The parameter's only call site already supplied it.

---

_Verified: 2026-10-23T21:45:00Z_
_Verifier: Claude (gsd-verifier)_
