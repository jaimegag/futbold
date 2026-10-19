---
phase: 124-roster-rework
verified: 2026-10-19T04:12:00Z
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
  - frontend/src/features/roster/columns.tsx
  - frontend/src/features/tournament/TournamentRowActions.tsx
  - frontend/src/types/player.ts
covered_digest: "v3:sha256:fd0f9923a0e1484b23d1476b22df397a51ea1b16fed843cf2ba4d1bba2b68f7b"
covered_files_note: "CLAUDE.md was dropped from the prior report's list. Plan 124-03's one-bullet edit to it (Position badges) is checked in the body below. CLAUDE.md is a repo-wide document that Phase 125 is scoped to edit, so listing it would make this report stale with no change to Phase 124's code (same reasoning as CLAUDE.md § Verification fingerprints). Added PlayerViewControllerIT.java (commit f254eb66) and the phase's UAT/VALIDATION/SECURITY evidence docs."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 6/8
  reason: "Prior report went stale after post-UAT commits f254eb66 and c36b0fa3 changed RosterPage.test.tsx (a covered file) and added PlayerViewControllerIT assertions. No production source changed since the prior report (git diff 288e955b HEAD -- backend frontend: test files only)."
  gaps_closed:
    - "SC2 / ROST-21: Actions header centred over the pills (UAT test 1 passed)"
    - "SC2 / ROST-20: mobile card stack fits at 360px with no horizontal scroll (UAT test 2 passed)"
    - "Prohibition 124-03 (test-tier): native confirm() on Deactivate/Delete now enforced by RosterPage.test.tsx 'destructive actions stay confirm()-guarded (ROST-20)'"
    - "Prohibition 124-01 (test-tier): no lastAppeared/joinedSeason on the token-reachable player-view API now enforced by PlayerViewControllerIT doesNotContainKey assertions"
  gaps_remaining: []
  regressions: []
---

# Phase 124: Roster Rework Verification Report

**Phase Goal:** `/roster` is built around the positions a player has actually played. The width preferred positions freed holds labeled action pills and two new columns, so a manager sees at a glance who plays where, who played last, and which season a player joined.
**Verified:** 2026-10-19T04:12:00Z
**Status:** passed
**Re-verification:** Yes. The prior report (human_needed, 6/8) went stale when post-UAT test commits changed a covered file. This run re-checks every truth and adds the UAT and new-test evidence.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / ROST-19: each Actual Positions badge has its GK/DEF/MID/FWD group colour, in the desktop table and the mobile card | ✓ VERIFIED | `columns.tsx` actualRole cell and `PlayerTable.tsx` card ACTUAL row render `PositionBadge`. `ActualRoleBadge.tsx` is gone (0 references in `frontend/src`). `actualRole.ts`/`.test.ts` byte-identical to 049f240a. Tests B1/B2 in `PlayerTable.test.tsx` (50/50 green in my run). Rendered tints: UAT test 3 passed at 1280 and 390 |
| 2 | SC2 / ROST-20: row actions are labeled text pills (Edit, Deactivate/Reactivate, Get Link, Delete), not icon buttons | ✓ VERIFIED | `PlayerRowActions.tsx` outline `rounded-full` pills with fixed text labels and unchanged aria-labels. Plan 03 artifact and key-link checks 4/4 and 3/3. Pill tests green |
| 3 | SC2 / ROST-21: the Actions header is centred over the pills | ✓ VERIFIED | Structure: `text-center` header wrapper over a `justify-center` pill container (test H1). Geometry is a backstop truth, and directly observed behaviour satisfies it: UAT test 1 passed (centres within 2px at 1280 and 768, no table scroll at 768) |
| 4 | SC2 / ROST-20: the mobile card stack fits at 360px with no horizontal scroll | ✓ VERIFIED | Fixed short labels, no `truncate` on any button (asserted). UAT test 2 passed: four pills on one row at 360x740, `scrollWidth <= clientWidth` |
| 5 | SC3 / ROST-22: a sortable "Last appeared" column shows the most recent match date, blank if never played | ✓ VERIFIED | `PlayerRepository.findLastAppearedDates` (MAX match date where minutes > 0) is mapped in `PlayerService.loadActivity`, used by all 7 response paths. **My run: `PlayerControllerIT` 13 tests, 0 failures, 0 errors.** Frontend: R1 tracer in `RosterPage.test.tsx` and S1/S2 sort tests, green. Real-data check: UAT test 7 passed |
| 6 | SC3 / ROST-23: a season tag shows the earliest squad's season, blank until the first squad | ✓ VERIFIED | `findJoinedSeasons` (MIN non-null season, any match status). IT cases in `PlayerControllerIT` (green in my run). "Joined" column and mobile activity line: tests S3/S4/J1 and the activity-line tests. Real data: UAT test 7 |
| 7 | SC4 / ROST-24: a deactivated name is not keyboard-reachable and not a link; active names still are links | ✓ VERIFIED | `<span>` (opacity-50 line-through) when inactive, `<Link>` otherwise, in both renderers. Tests N1/N2/A5. Real Tab order and VoiceOver: UAT test 4 passed |
| 8 | SC5: layout confirmed in a real browser; frontend gate passes; `mvn -B verify` since the API gained fields | ✓ VERIFIED | Browser half: UAT tests 1–4 passed. **My run on HEAD 05499075: `npm run lint` exit 0; `npm run test` 50 files / 652 tests passed; `npm run build` exit 0.** Backend: full `mvn -B verify` (9 ITs) by the 124-01 executor. Backend main source unchanged since then (diff since 288e955b touches only test files). My `mvn -B verify -Dit.test=PlayerControllerIT,PlayerViewControllerIT`: exit 0, 13/0 and 36/0 (fresh failsafe reports, 00:10 local) |

**Score:** 8/8 truths verified (0 present, behavior-unverified)

The two plan truths tagged `verification: backstop` (header centring; rendered tints and Tab skip) have no automated test. They are VERIFIED on directly observed behaviour (124-UAT.md tests 1, 3 and 4, a human in a real browser), which step 5b accepts as evidence. Presence and wiring alone would not have been enough.

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|-------------|------|-------------|----------|
| 124-01: MUST NOT add lastAppeared/joinedSeason to the token-reachable player-view API | test | ✓ enforced | `PlayerViewControllerIT.getStats_validToken_returns200WithAggregates` asserts `doesNotContainKey("lastAppeared")` and `doesNotContainKey("joinedSeason")` on raw JSON (36/0 in my run). The backend has no NON_NULL inclusion rule, so a null field would still show up as a key (124-REVIEW incremental). Structural: `PlayerViewDto.PlayerInfo(id, name, jerseyNumber, photoUrl)`, playerview main source unchanged since 049f240a, no `lastAppeared`/`joinedSeason` in main source outside `com.futbold.player`. UAT test 6 passed |
| 124-03: MUST NOT remove, bypass or reorder the native confirm() for Deactivate and Delete | test | ✓ enforced | `RosterPage.test.tsx` "destructive actions stay confirm()-guarded (ROST-20)": exact messages, decline sends no PATCH/DELETE (awaits a macrotask first, the WR-05 fix in c36b0fa3), accept sends both. 4/4 green in my run. Red-checked by the incremental review (both decline tests fail against a confirm-then-ignore handler). `RosterPage.tsx` byte-identical to 049f240a, `confirm(` at lines 66 and 76. UAT test 5 passed by hand |
| 124-03: MUST NOT hide a deactivated name from assistive technology | test | ✓ enforced | Test N1 checks for no `aria-hidden` on the name or any ancestor, in both renderers. UAT test 4 (VoiceOver reads it as text) |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../player/PlayerDto.java` | `LocalDate lastAppeared`, `String joinedSeason` appended | ✓ VERIFIED | `verify.artifacts` 124-01: 3/3 |
| `backend/.../player/PlayerRepository.java` | two aggregate queries | ✓ VERIFIED | lines 33, 49 |
| `backend/.../player/PlayerControllerIT.java` | `seedActivity` raw-JSON cases | ✓ VERIFIED | 13/0 |
| `frontend/src/types/player.ts` | `joinedSeason: string \| null` | ✓ VERIFIED | `verify.artifacts` 124-02: 4/4 |
| `frontend/src/features/roster/columns.tsx` | new columns, `sortUndefined: 'last'`, centred header | ✓ VERIFIED | |
| `frontend/src/features/roster/PlayerTable.tsx` | `player-activity` line, pills, span name | ✓ VERIFIED | |
| `frontend/src/features/roster/RosterPage.test.tsx` | tracer and confirm-guard tests | ✓ VERIFIED | 4 tests |
| `frontend/src/features/roster/PlayerRowActions.tsx` | `rounded-full` pill row | ✓ VERIFIED | `verify.artifacts` 124-03: 4/4 |
| `frontend/src/features/roster/PositionBadge.tsx` | `export const POSITION_GROUP` | ✓ VERIFIED | |
| `frontend/src/features/roster/PlayerTable.test.tsx` | pill/header/colour/name tests | ✓ VERIFIED | 50 tests |
| `frontend/src/features/roster/ActualRoleBadge.tsx` | deleted | ✓ VERIFIED | absent, 0 references |
| `backend/.../playerview/PlayerViewControllerIT.java` | absence assertions (Nyquist, f254eb66) | ✓ VERIFIED | 36/0 |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `PlayerService` | `PlayerRepository` | `findLastAppearedDates`/`findJoinedSeasons` once per request in `loadActivity` | ✓ WIRED |
| `PlayerDto` JSON | `types/player.ts` | `lastAppeared`/`joinedSeason` keys; R1 feeds IT-shaped JSON through the real `playersApi` | ✓ WIRED |
| `columns.tsx` | `PlayerTable.tsx` | new columns sort under the pinned active grouping | ✓ WIRED |
| `PlayerRowActions` | `RosterPage` | `onDeactivate`/`onDelete` → `confirm()` → mutate (now behaviourally tested) | ✓ WIRED |
| `columns.tsx` | `PositionBadge.tsx` | actualRole cell | ✓ WIRED |
| `PositionBreakdownTable.tsx` | `PositionBadge.tsx` | `import { POSITION_GROUP }` | ✓ WIRED |

`verify.key-links`: 2/2, 2/2, 3/3 across the three plans.

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| Last appeared cell / activity line | `player.lastAppeared` | `GET /api/players` → JPQL MAX over `player_match_stats` ⨝ `matches` | Yes: IT on Testcontainers Postgres; UAT 7 on dev data | ✓ FLOWING |
| Joined cell / activity line | `player.joinedSeason` | JPQL MIN over `match_squads` ⨝ `matches` ⨝ `tournaments` | Yes | ✓ FLOWING |
| Actual badges | `actualRoleByPlayerId` | existing `positionBreakdown` query → `deriveActualRoles` (unchanged) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Frontend gate | `cd frontend && npm run lint && npm run test && npm run build` | lint exit 0; 50 files / 652 tests passed; build exit 0 | ✓ PASS |
| Backend activity fields + player-view absence | `mvn -B -q verify -Dtest=NoSuchTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test='PlayerControllerIT,PlayerViewControllerIT'` (Docker up) | exit 0; PlayerControllerIT 13/0/0, PlayerViewControllerIT 36/0/0 | ✓ PASS |
| Unchanged-file invariants | `git diff --quiet 049f240a HEAD -- RosterPage.tsx usePlayerMutations.ts api/players.ts actualRole.ts actualRole.test.ts` | byte-identical | ✓ PASS |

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

All six IDs are claimed by a plan, and REQUIREMENTS.md maps each to Phase 124 (traceability rows 66–71, all `Complete`). No requirement is orphaned. The prior report noted that ROST-20/21 were marked Complete before their layout halves were proven. That gap is now closed by UAT 1 and 2.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all phase-modified source and test files) | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | — | None found |
| `CLAUDE.md` | UI Components, `truncate` bullet | "The working card stacks use … `PlayerTable` a `<Link>`" | ℹ️ Info | Still true for active names; a deactivated card name is now a `<span>` with `block truncate`. Optional cheap prose touch-up, carried from the prior report |

Code review (124-REVIEW.md plus the incremental addendum): WR-05 is fixed and red-checked. IN-01..IN-05 are info-only and `open`, and none blocks the goal. IN-04 (a divider can end a wrapped row) was watched in UAT 1 at 768px, which passed. CLAUDE.md's "Position badges" bullet (line 687) matches plan 124-03's required wording.

### Human Verification Required

None outstanding. All seven items from the prior report were run by the operator and passed (124-UAT.md: 7/7, 0 issues):

- header centring
- 360px pill fit
- rendered tints
- real Tab order and VoiceOver
- confirm() by hand
- player-view API fields
- real-data check, including the two flagged 124-01 edge assumptions

The two prohibitions that were flagged as unverified now have tests that enforce them, so nothing is re-raised.

### Gaps Summary

No gaps. Every artifact exists, is substantive and is wired, and data comes from real queries. Of the two truths the prior report left uncertain (header centring, 360px fit), both passed in a real browser. Both previously flagged test-tier prohibitions now have red-checked tests (confirm guard) or raw-JSON absence assertions (player-view API). I re-ran the frontend gate and both relevant ITs myself on HEAD, and they are green.

---

_Verified: 2026-10-19T04:12:00Z_
_Verifier: Claude (gsd-verifier)_
