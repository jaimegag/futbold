---
phase: 124-roster-rework
verified: 2026-10-23T14:06:00Z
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
covered_digest: "v3:sha256:b87614c07fecce917a53f687676860f9710f7d22c9ca58ee068d0fb65c08ca00"
covered_files_note: "Same set as the 2026-10-19 report, plus 124-REVIEW-DISPOSITION.md (Phase 128 marked all six findings fixed in it) and frontend/src/features/roster/actualRole.ts (Phase 127 edited its header comment, and this report cites it). No covered file was renamed or deleted. CLAUDE.md, REQUIREMENTS.md, ROADMAP.md and STATE.md stay out, per CLAUDE.md § Verification fingerprints; the CLAUDE.md bullet plan 124-03 required is checked in the body."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 8/8
  reason: "The 2026-10-19 report went stale. Phases 126, 127 and 128 edited 15 covered source and test files. Every truth below was re-derived from the code at HEAD 64b1b120."
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  intended_later_changes:
    - "Phase 127 (ROST-25): Actual Positions badges now come from each player's own last season, carried on GET /api/players as lastSeasonPositionMinutes. RosterPage no longer fetches the all-time position breakdown. Badge rendering (PositionBadge, group colours) is unchanged."
    - "Phase 128 (124 IN-01, D-128-04): sortUndefined 'last' was replaced by nullsLastSortingFn plus a hidden jersey tiebreak. Missing values still sort last in both directions, and now in a fixed jersey order."
    - "Phase 128 (124 IN-02, D-128-05): create returns an empty activity snapshot instead of running the team-wide aggregates. A new player has no squads or stats, so both values are still null."
    - "Phase 128 (124 IN-04, D-128-07): the divider and the Delete pill now sit in one inline-flex group. Headless Chrome measured the same one-row width (297.53px) and the same min-content width (86.86px) as the pre-128 markup."
    - "Phase 127 appended lastSeasonPositionMinutes to PlayerResponse after joinedSeason. This is still additive, the field order is otherwise unchanged, and the player-view API gained no key."
---

# Phase 124: Roster Rework Verification Report

**Phase Goal:** `/roster` is built around the positions a player has actually played. The width preferred positions freed holds labeled action pills and two new columns, so a manager sees at a glance who plays where, who played last, and which season a player joined.
**Verified:** 2026-10-23T14:06:00Z
**Status:** passed
**Re-verification:** Yes. The prior report (passed, 8/8) went stale when Phases 126, 127 and 128 edited covered files. This run re-checks every truth against HEAD `64b1b120`. It judges the later edits against what Phase 124 delivered.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / ROST-19: each Actual Positions badge has its GK/DEF/MID/FWD group colour, in the desktop table and the mobile card | ✓ VERIFIED | `columns.tsx:113-123` (the `actualRole` cell) and `PlayerTable.tsx:175-186` (the card ACTUAL row) both render `PositionBadge`. `PositionBadge.tsx:12-17` maps the four groups to yellow, blue, green and red classes. `ActualRoleBadge.tsx` is absent, with 0 references in `frontend/src`. Tests B1, B2 and B4 in `PlayerTable.test.tsx` pass (B1 also asserts no `bg-secondary`). Phase 127 changed where the roles come from (last season, `RosterPage.tsx:30-36`). That is intended, and test R2 covers it. Rendering is untouched. Rendered tints: UAT test 3 passed |
| 2 | SC2 / ROST-20: row actions are labeled text pills (Edit, Deactivate/Reactivate, Get Link, Delete), not icon buttons | ✓ VERIFIED | `PlayerRowActions.tsx`: outline `rounded-full` pills with fixed labels and no icon. The aria-labels are unchanged: `Edit {name}`, `Deactivate {name}`, `Reactivate {name}`, `Get Link for {name}`, `Delete {name}`. Delete has a destructive border. Since Phase 128, the divider and Delete sit in one `inline-flex` group (intended, IN-04). Tests "labeled pill actions" and P3 pass. `verify.artifacts` 124-03: 4/4; `verify.key-links` 124-03: 3/3 |
| 3 | SC2 / ROST-21: the Actions header is centred over the pills | ✓ VERIFIED | `columns.tsx:179` puts the header label in a `<div className="text-center">`. The desktop pill container is `justify-center` (`PlayerRowActions.tsx:34-36`, `align="center"`). Test H1 passes. Geometry is a backstop truth, and observed behaviour satisfies it: UAT test 1 passed (centres within 2px at 1280 and 768, no table scroll at 768). The Phase 128 grouping leaves both measurements unchanged. Headless Chrome against the built CSS measured a min-content width of 86.86px before and after. Every wrapped line is still `justify-center` in the same cell |
| 4 | SC2 / ROST-20: the mobile card stack fits at 360px with no horizontal scroll | ✓ VERIFIED | Fixed short labels, and no `truncate` on any button. UAT test 2 passed: four pills on one row at 360x740, `scrollWidth <= clientWidth`. After Phase 128's change, the one-row pill width is still 297.53px, identical to the markup UAT measured. Both layouts keep four 4px gaps (3 outer and 1 inside the group), so the UAT result carries over |
| 5 | SC3 / ROST-22: a sortable "Last appeared" column shows the most recent match date, blank if never played | ✓ VERIFIED | `PlayerRepository.findLastAppearedDates` (MAX `matchDate` where `minutesPlayed > 0`) is mapped in `PlayerService.loadActivity` for findAll, findById, update, deactivate, reactivate and uploadPhoto. Create returns `NO_ACTIVITY` (intended, Phase 128). Column at `columns.tsx:125-150`: `MMM d, yyyy`, plus an aria-hidden em dash and sr-only "Not played yet". `sortDescFirst: true`. `nullsLastSortingFn` keeps missing values last in both directions, under the pinned active grouping (`PlayerTable.tsx:47-53`). `PlayerControllerIT` passes 17/0/0 (fresh failsafe report, this session): `getAll_lastAppeared_isLatestMatchDateWithRecordedMinutes` covers the D-01 rules (squad-only and 0-minute rows read null) and D-02 (a null-season match still counts). Frontend R1, S1, S2, S5 and S6 pass. Real data: UAT test 7 |
| 6 | SC3 / ROST-23: a season tag shows the earliest squad's season, blank until the first squad | ✓ VERIFIED | `findJoinedSeasons` (MIN of non-null `t.season`, any match status). `getAll_joinedSeason_isLowestNonNullSeasonOfAnySquad` asserts 2024-25, 2025-26 from a SCHEDULED squad, and null for a null-season-only player. "Joined" column at `columns.tsx:151-173` (`sortDescFirst: false`). Mobile line "Last: … · {season}" with an sr-only "Joined " prefix (`PlayerTable.tsx:189-206`). Tests S3, S4, J1 and "mobile activity line" pass. Real data: UAT test 7 |
| 7 | SC4 / ROST-24: a deactivated name is not keyboard-reachable and not a link; active names still are links | ✓ VERIFIED | A deactivated name renders as `<span>` (opacity-50 line-through) and an active one as `<Link to=/players/{id}>`, in both renderers (`columns.tsx:98-108`, `PlayerTable.tsx:159-169`). Test N1 asserts no link role, `tagName` SPAN (not A, not BUTTON), and no `aria-hidden` on the name or any ancestor. N2, A5 and A6 pass. Real Tab order and VoiceOver: UAT test 4 passed. No later phase touched this code |
| 8 | SC5: layout confirmed in a real browser; frontend gate passes; `mvn -B verify` since the API gained fields | ✓ VERIFIED | Browser: UAT tests 1-4 passed, and the one later layout edit is measured equal above. Session regression gate on HEAD: `mvn -B verify` ran 201 unit tests and 118 integration tests, 0 failures, BUILD SUCCESS. Failsafe reports dated today: PlayerControllerIT 17/0/0, PlayerViewControllerIT 36/0/0. Frontend: `npm run lint` exit 0, `npm run build` exit 0, `npm run test -- --no-file-parallelism` 53 files and 670 tests passed. My own targeted run, `npx vitest run --no-file-parallelism PlayerTable.test.tsx RosterPage.test.tsx`: 2 files, 57 tests passed |

**Score:** 8/8 truths verified (0 present, behavior-unverified)

Two plan truths are tagged `verification: backstop`: header centring, and the rendered tints plus Tab skip. They rest on directly observed behaviour: 124-UAT.md tests 1, 3 and 4, run by a human in a real browser. Of the code under them, only the pill-row markup changed since then. A headless-Chrome measurement against the production CSS (below) shows that change leaves the measured geometry the same.

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|-------------|------|-------------|----------|
| 124-01: MUST NOT add lastAppeared/joinedSeason to the token-reachable player-view API | test | ✓ enforced | `PlayerViewControllerIT` asserts `doesNotContainKey` on raw JSON for `lastAppeared`, `joinedSeason` and, since Phase 127, `lastSeasonPositionMinutes` (lines 211-214); 36/0/0. `PlayerViewDto.PlayerInfo(id, name, jerseyNumber, photoUrl)`; `git diff 049f240a HEAD -- backend/src/main/java/com/futbold/playerview` is empty. None of the three field names appears in main source outside `com.futbold.player` |
| 124-03: MUST NOT remove, bypass or reorder the native confirm() for Deactivate and Delete | test | ✓ enforced | `RosterPage.tsx:47-61` (moved by Phase 127's edit, logic unchanged) still calls `confirm()` with the exact messages before `mutate`. Reactivate has no confirm. `RosterPage.test.tsx` "destructive actions stay confirm()-guarded (ROST-20)": decline sends no PATCH or DELETE, and accept sends both. Since Phase 128 (IN-05) it clicks every rendered button on both surfaces. 3/3 pass in my run. UAT test 5 passed by hand |
| 124-03: MUST NOT hide a deactivated name from assistive technology | test | ✓ enforced | Test N1 (no `aria-hidden` on the name or any ancestor, both renderers). UAT test 4 (VoiceOver reads the name as text) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../player/PlayerDto.java` | `LocalDate lastAppeared`, `String joinedSeason` appended | ✓ VERIFIED | `verify.artifacts` 124-01: 3/3. Phase 127 added a further trailing field (additive) |
| `backend/.../player/PlayerRepository.java` | two aggregate queries | ✓ VERIFIED | `findLastAppearedDates` line 33, `findJoinedSeasons` line 49 |
| `backend/.../player/PlayerControllerIT.java` | `seedActivity` raw-JSON cases | ✓ VERIFIED | 17/0/0; seeds now use generated ids (Phase 128, IN-03) |
| `frontend/src/types/player.ts` | `joinedSeason: string \| null` | ✓ VERIFIED | lines 19, 21 |
| `frontend/src/features/roster/columns.tsx` | new column definitions with null-last sorting | ✓ VERIFIED (pattern superseded) | `verify.artifacts` 124-02 reports `Missing pattern: sortUndefined: 'last'`, 3/4. That literal was removed on purpose by Phase 128 commit `75e781db` (124 IN-01). The review found it made the comparator inconsistent for two missing rows. Its replacement, `nullsLastSortingFn` (`columns.tsx:35-47`), delivers the planned behaviour: missing values last in both directions under the pinned grouping. Tests S1-S6 prove it. This is a stale grep proxy, not a missing artifact |
| `frontend/src/features/roster/PlayerTable.tsx` | `player-activity` line, pills, span name | ✓ VERIFIED | |
| `frontend/src/features/roster/RosterPage.test.tsx` | tracer and confirm-guard tests | ✓ VERIFIED | 5 tests (R1, R2 from Phase 127, 3 confirm tests) |
| `frontend/src/features/roster/PlayerRowActions.tsx` | `rounded-full` pill row | ✓ VERIFIED | |
| `frontend/src/features/roster/PositionBadge.tsx` | `export const POSITION_GROUP` | ✓ VERIFIED | Takes only `position` |
| `frontend/src/features/roster/PlayerTable.test.tsx` | pill/header/colour/name tests | ✓ VERIFIED | 52 tests; contains `queryByRole('link', { name: 'Cara' })` |
| `frontend/src/features/roster/ActualRoleBadge.tsx` | deleted | ✓ VERIFIED | absent, 0 references |
| `backend/.../playerview/PlayerViewControllerIT.java` | absence assertions | ✓ VERIFIED | 36/0/0 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `PlayerService` | `PlayerRepository` | `findLastAppearedDates`/`findJoinedSeasons` once per request in `loadActivity` | ✓ WIRED (`verify.key-links` 124-01 2/2) |
| `PlayerDto` JSON | `types/player.ts` | `lastAppeared`/`joinedSeason` keys; R1 feeds IT-shaped JSON through the real `playersApi` | ✓ WIRED |
| `columns.tsx` | `PlayerTable.tsx` | new columns sort under the pinned active grouping | ✓ WIRED. `verify.key-links` 124-02 reports 1/2 because its pattern is the removed `sortUndefined` literal. The link holds through `nullsLastSortingFn` and `withPinnedKeys` (`PlayerTable.tsx:47-53`), which keep `{active, desc:true}` first and append the jersey tiebreak. The "deactivated below active" assertions in S1-S4 exercise it |
| `PlayerRowActions` | `RosterPage` | `onDeactivate`/`onDelete` → `confirm()` → mutate | ✓ WIRED (behaviourally tested) |
| `columns.tsx` | `PositionBadge.tsx` | actualRole cell | ✓ WIRED |
| `PositionBreakdownTable.tsx` | `PositionBadge.tsx` | `import { POSITION_GROUP }` | ✓ WIRED (also `types/position.test.ts`) |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| Last appeared cell / activity line | `player.lastAppeared` | `GET /api/players` → JPQL MAX over `player_match_stats` ⨝ `matches` | Yes: IT on Testcontainers Postgres; UAT 7 on dev data | ✓ FLOWING |
| Joined cell / activity line | `player.joinedSeason` | JPQL MIN over `match_squads` ⨝ `matches` ⨝ `tournaments` | Yes | ✓ FLOWING |
| Actual badges | `actualRoleByPlayerId` | `player.lastSeasonPositionMinutes` (Phase 127, `findSeasonPositionMinutes`) → `deriveActualRoles` (logic unchanged since 049f240a; only its header comment changed) | Yes: Phase 127 ITs `getAll_lastSeasonPositionMinutes_*`; R2 | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Roster unit and tracer tests | `npx vitest run --no-file-parallelism src/features/roster/PlayerTable.test.tsx src/features/roster/RosterPage.test.tsx` | 2 files, 57 tests passed | ✓ PASS |
| Backend activity fields and player-view absence | read `backend/target/failsafe-reports` from this session's `mvn -B verify` | PlayerControllerIT 17/0/0/0, PlayerViewControllerIT 36/0/0/0 | ✓ PASS |
| Phase 128 pill grouping keeps the UAT-measured geometry | headless Chrome on a scratch page using `frontend/dist/assets/index-BlpCIS3A.css` (built 10:01, after the last `frontend/src` change at 09:29), with the pre-128 and current pill markup side by side | one-row width 297.53px vs 297.53px; min-content width 86.86px vs 86.86px; pill height 28px, 12px text, rounded-full | ✓ PASS |
| Unchanged-file invariants | `git diff --stat 049f240a HEAD -- playerview/ actualRole.test.ts api/players.ts usePlayerMutations.ts` | empty | ✓ PASS |
| Plan artifact and link checks | `verify.artifacts` / `verify.key-links` on 124-01, 02, 03 | 3/3, 2/2; 3/4, 1/2 (both misses are the superseded `sortUndefined` literal, see above); 4/4, 3/3 | ✓ PASS (explained) |

### Probe Execution

Not applicable: no PLAN or SUMMARY declares a probe, and this is a feature phase, not a migration/tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| ROST-19 | 124-03 | Actual Positions badges carry group colours | ✓ SATISFIED | Truth 1; UAT 3 |
| ROST-20 | 124-03 | Labeled text pills; card stack fits at 360px | ✓ SATISFIED | Truths 2, 4; UAT 2; confirm guard tested |
| ROST-21 | 124-03 | Actions header centred over the pills | ✓ SATISFIED | Truth 3; UAT 1 |
| ROST-22 | 124-01, 124-02 | Sortable Last appeared, blank if never played | ✓ SATISFIED | Truth 5 |
| ROST-23 | 124-01, 124-02 | Season tag of the earliest squad, blank until the first | ✓ SATISFIED | Truth 6 |
| ROST-24 | 124-03 | Deactivated name not keyboard-reachable, not a link | ✓ SATISFIED | Truth 7; UAT 4 |

At least one plan's `requirements:` field claims each of the six IDs. REQUIREMENTS.md maps each one to Phase 124. No requirement is orphaned.

### Superseded Plan Clauses (intended later changes, not regressions)

- 124-02 / 124-03 truths citing "`RosterPage.tsx` byte-identical to 049f240a": Phase 127 changed it, and the clauses' intent still holds. There is still no new request; the all-time breakdown request was removed (R2 asserts it is never made). The confirm guards are unchanged, and the error branch "Failed to load roster. Is the backend running?" is still at line 79.
- 124-03 truth "a failed positionBreakdown fetch leaves the badges empty and fires console.error": obsolete. Since Phase 127 the roster makes no breakdown request. Roles ride the players query, and `?? []` renders empty cells against an old backend.
- 124-03 truth "`actualRole.ts` byte-identical": only the header comment changed (Phase 127), and `actualRole.test.ts` is byte-identical. Derivation order and the floor are unchanged.
- 124-02 assumption "two null values are NOT ordered by contract": Phase 128 made them ordered (jersey ascending, test S5). This strengthens the plan; nothing is lost.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all covered source and test files) | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | — | None found (grep exit 1) |

The prior report's one Info item is resolved. CLAUDE.md's `truncate` bullet (line 691) now reads "`PlayerTable` a `<Link>` for an active player and a plain `<span>` for a deactivated one (Phase 124, ROST-24)". The "Position badges" bullet (line 688) still names `PositionBadge` as the roster's only position badge and names `PositionBreakdownTable` as a `POSITION_GROUP` importer. All six 124-REVIEW findings are dispositioned `fixed` in `124-REVIEW-DISPOSITION.md` (WR-05, IN-05 in the incremental review; IN-01 to IN-04 by Phase 128 commits `75e781db`, `c777ca49`, `5f490250`, `fe10460e`).

### Human Verification Required

None outstanding for Phase 124. All seven 124-UAT.md tests passed (7/7, 0 issues). The only later edit to a UAT-covered surface is Phase 128's divider grouping. It is measured above as leaving the one-row and min-content widths identical, so no UAT item is re-raised.

Phase 128 queued its own real-browser check (D-128-07) for 128-UAT.md: no wrapped line ends on a lone divider at 360px and 768px. That check belongs to Phase 128's verification, not to this phase's goal.

### Gaps Summary

No gaps. Every Phase 124 deliverable holds at HEAD:

- the group-coloured actual-position badges
- the labeled pills under a centred header
- the sortable Last appeared and Joined columns with the mobile activity line
- the non-link, non-tabbable deactivated name
- the confirm guards and the player-view boundary

Phases 126-128 edited these files on purpose: last-season badge source, a consistent null-last comparator, the create-path activity shortcut, and the divider grouping. None of those edits breaks the phase goal. The two `verify.*` misses are a plan grep for a literal (`sortUndefined: 'last'`) that Phase 128 deliberately replaced. Tests S1-S6 prove the behaviour it stood for.

---

_Verified: 2026-10-23T14:06:00Z_
_Verifier: Claude (gsd-verifier)_
