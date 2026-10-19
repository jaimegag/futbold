---
phase: 124-roster-rework
verified: 2026-10-19T02:53:18Z
status: human_needed
score: 6/8 must-haves verified
covered_files:
  - .planning/phases/124-roster-rework/124-01-PLAN.md
  - .planning/phases/124-roster-rework/124-01-SUMMARY.md
  - .planning/phases/124-roster-rework/124-02-PLAN.md
  - .planning/phases/124-roster-rework/124-02-SUMMARY.md
  - .planning/phases/124-roster-rework/124-03-PLAN.md
  - .planning/phases/124-roster-rework/124-03-SUMMARY.md
  - .planning/phases/124-roster-rework/124-CONTEXT.md
  - .planning/phases/124-roster-rework/124-REVIEW.md
  - .planning/phases/124-roster-rework/124-UI-SPEC.md
  - CLAUDE.md
  - backend/src/main/java/com/futbold/player/PlayerDto.java
  - backend/src/main/java/com/futbold/player/PlayerRepository.java
  - backend/src/main/java/com/futbold/player/PlayerService.java
  - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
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
covered_digest: "v3:sha256:a3d33c536347f9653583cfd74ce796bd9b8a19e70809a2cd517e1b70706147a1"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "WHERE: http://localhost:5173/roster, signed in as manager, viewport 1280x800 and then 768x1024, the desktop table's Actions header and the pill rows under it. Compare the horizontal centre of the 'Actions' header text with the centre of each pill row (devtools: getBoundingClientRect on the header div and on the pill container)."
    expected: "Centres within 2px at both widths. At 1280 the four pills sit on one row; at 768 they may wrap 2x2 but the BrandTable overflow-x-auto wrapper has scrollWidth <= clientWidth (no horizontal scroll inside the table)."
    why_human: "ROST-21 / ROADMAP criterion 5. jsdom has no layout engine; tests only prove a text-center wrapper over a justify-center container (H1). Plan 124-03 marks this truth verification: backstop."
  - test: "WHERE: http://localhost:5173/roster, viewport 360x740 (devtools device toolbar), the mobile card stack, the pill row at the bottom of each card (an active and a deactivated player)."
    expected: "Edit, Deactivate (or Reactivate), Get Link and Delete sit on ONE row with the divider before Delete; document.documentElement.scrollWidth <= clientWidth (no horizontal page scroll). A wrapped row is not a pass; the pre-authorized remedy is px-2 on the pill for both layouts."
    why_human: "ROST-20 / ROADMAP criterion 5. Pill fit is a layout fact jsdom cannot observe."
  - test: "WHERE: http://localhost:5173/roster, viewport 1280x800 (desktop table, Actual Positions column) and 390x844 (card stack, ACTUAL row)."
    expected: "Badges show light group tints with coloured text and border: GK yellow, DEF blue, MID green, FWD red. No grey neutral badge remains. Adjacent same-group badges (e.g. CB, LCB) stay two separate pills."
    why_human: "ROST-19 / ROADMAP criterion 5, plan backstop truth. Tests assert class names; only a browser shows the rendered tint."
  - test: "WHERE: http://localhost:5173/roster, viewport 1280x800 then 390x844, a roster with at least one deactivated player (dimmed, struck-through row). Click in the address bar and press Tab repeatedly through the rows."
    expected: "Focus lands on each active player's name link and on the pills, but never on a deactivated player's name. A screen reader (VoiceOver) still reads the deactivated name as text, not as a link."
    why_human: "ROST-24 / ROADMAP criterion 5, plan backstop truth. jsdom proves span/no tabindex/no link role (N1, A5), not the real browser tab order."
  - test: "WHERE: http://localhost:5173/roster, any viewport, an active player's Deactivate pill and Delete pill. Drive BY HAND: native confirm() blocks browser automation (CLAUDE.md § API Conventions). Click each and choose Cancel."
    expected: "Deactivate shows 'Deactivate {name}? They will remain in the roster history.' and Delete shows 'Permanently delete {name}? This cannot be undone.'; Cancel changes nothing. Then Reactivate on a deactivated player works with no confirm."
    why_human: "Plan 124-03 prohibition (test-tier) 'MUST NOT remove, bypass or reorder the native confirm()': no automated test asserts the confirm guard. Structural evidence: RosterPage.tsx is byte-identical to 049f240a (confirm at lines 66 and 76) and the pills call the same onDeactivate/onDelete props. Fail-closed: flagged as an unverified prohibition until a human confirms."
  - test: "WHERE: a player-view link from the Get Link dialog on http://localhost:5173/roster (opens /players/{id}?token=...); in devtools Network, inspect the JSON of the /api/player/{token}/** responses."
    expected: "No lastAppeared or joinedSeason key appears in any token-reachable response."
    why_human: "Plan 124-01 prohibition (test-tier): no test asserts the absence. Structural evidence: PlayerViewDto.PlayerInfo is a closed 4-field record (id, name, jerseyNumber, photoUrl) and grep finds lastAppeared/joinedSeason in no main-source file outside com.futbold.player. Fail-closed: flagged as an unverified prohibition; accept on the structural evidence or confirm in a browser."
  - test: "WHERE: http://localhost:5173/roster at 1280x800 against local dev data (match 32 SCHEDULED 2026-05-10 with a 10-player squad and 0 minutes; tournament 8 with a null season). Click 'Last appeared' twice, then 'Joined' twice."
    expected: "Last appeared shows 'MMM d, yyyy' dates, '—' for never-played players, descending on the first click and ascending on the second, '—' last both ways, deactivated rows always below active. Match 32 does not move anyone's Last appeared date but does give its squad a Joined season. Joined shows the season as stored (e.g. 2025-26). Also judge the two plan-flagged edges: a stats row with minutes on a SCHEDULED/CANCELLED match counts toward Last appeared; a blank-string season would sort lowest."
    why_human: "Real-data sanity check and the two FLAGGED edge assumptions 124-01 explicitly left for the operator at UAT. Sorting and formatting are already proven by tests (S1-S4, R1, PlayerControllerIT)."
---

# Phase 124: Roster Rework Verification Report

**Phase Goal:** `/roster` is built around the positions a player has actually played. The width preferred positions freed holds labeled action pills and two new columns, so a manager sees at a glance who plays where, who played last, and which season a player joined.
**Verified:** 2026-10-19T02:53:18Z
**Status:** human_needed
**Re-verification:** No (initial verification)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / ROST-19: each Actual Positions badge carries its GK/DEF/MID/FWD group colour, desktop table and mobile card | ✓ VERIFIED | `columns.tsx` actualRole cell and `PlayerTable.tsx` card ACTUAL row both render `<PositionBadge position={pos}/>`; `PositionBadge.tsx` applies `GROUP_CLASSES[POSITION_GROUP[position]]`. `ActualRoleBadge.tsx` deleted, no reference left; the `selected` prop is gone. Test B1 asserts group classes in both renderers and no `bg-secondary`; B2 covers adjacency/order. `actualRole.ts`/`.test.ts` byte-identical to 049f240a (D-19). Real tint in browser: human item 3 |
| 2 | SC2 / ROST-20: row actions are labeled text pills (Edit, Deactivate/Reactivate, Get Link, Delete) instead of icon buttons | ✓ VERIFIED | `PlayerRowActions.tsx`: four `variant="outline"` Buttons, `h-7 rounded-full px-3 text-xs`, text labels, no icons, divider before Delete, Delete `text-destructive border-destructive/50`, aria-labels unchanged. Used by desktop (`align="center"`) and card (`align="start"`, own row, `mt-3`). Tests "labeled pill actions", P3, Reactivate swap, C1/C2 |
| 3 | SC2 / ROST-21: Actions header is centred over the pills | ? UNCERTAIN | Structure present: header `() => <div className="text-center">Actions</div>`, pill container `justify-center` (test H1). Whether the two centres coincide is a layout fact (plan backstop truth) — human item 1 |
| 4 | SC2 / ROST-20: mobile card stack still fits at 360px with no horizontal scroll | ? UNCERTAIN | Pills are fixed short labels (name only in aria-label), container `flex flex-wrap gap-1`, no `truncate` on any button (asserted). Actual 360px fit not observable in jsdom — human item 2 |
| 5 | SC3 / ROST-22: sortable "Last appeared" shows the latest match date, blank for never played | ✓ VERIFIED | Backend: `PlayerRepository.findLastAppearedDates` (MAX matchDate where minutesPlayed > 0), mapped by id in `PlayerService.loadActivity` for list and all single-player paths; `PlayerDto.PlayerResponse` appends `LocalDate lastAppeared`. **I ran `PlayerControllerIT` myself: 13 tests, 0 failures, 0 errors** (Regular 2026-03-21, null-season match counts, unused sub / squad-only / never → null). Frontend: column with `sortDescFirst: true`, `sortUndefined: 'last'`, `MMM d, yyyy`, aria-hidden dash + sr-only "Not played yet"; RosterPage R1 tracer (real query, stubbed fetch) and S1/S2 sort order under pinned active grouping, both renderers |
| 6 | SC3 / ROST-23: season tag shows the earliest squad's season, blank until first squad | ✓ VERIFIED | `findJoinedSeasons` (MIN season, non-null, any match status); IT asserts 2024-25 lowest, SCHEDULED-only squad gets 2025-26, null-season-only → null. Desktop "Joined" column (ascending first, null last) — S3/S4/J1; mobile `Last: … · season` line with sr-only "Joined " — activity-line tests |
| 7 | SC4 / ROST-24: deactivated name not keyboard-reachable nor a link; active names still links | ✓ VERIFIED | Both renderers render `<span className="… opacity-50 line-through">` when `!active`, `<Link to=/players/{id}>` otherwise. Tests N1 (no link role, SPAN, no tabindex, no aria-hidden on it or any ancestor), N2, A5. Real-browser Tab walk: human item 4 |
| 8 | SC5: frontend gate (lint, test, build) passes; `mvn -B verify` since the API gained fields | ✓ VERIFIED | Orchestrator on final HEAD: lint clean, 50 files / 649 tests, build green, `mvn -B test` exit 0; 124-01 executor full `mvn -B verify` (9 ITs). Backend untouched after 409f08fc (`git log 409f08fc..HEAD -- backend` empty). My own run: roster + PositionBreakdownTable + position vitest (8 files, 124 tests) green with `--no-file-parallelism`; `PlayerControllerIT` 13/13. The browser half of SC5 is items 1–4 |

**Score:** 6/8 truths verified (0 present, behavior-unverified; 2 uncertain, routed to human)

### Prohibitions

| Prohibition | Tier | Disposition | Evidence |
|-------------|------|-------------|----------|
| 124-01: MUST NOT add lastAppeared/joinedSeason to the token-reachable player-view API | test | ⚠️ unverified, flagged (no enforcing test) | Structurally absent: `PlayerViewDto.PlayerInfo(id, name, jerseyNumber, photoUrl)`; no main-source hit outside `com.futbold.player`. Human item 6 |
| 124-03: MUST NOT remove/bypass/reorder the native confirm() for Deactivate and Delete | test | ⚠️ unverified, flagged (no enforcing test) | `RosterPage.tsx` byte-identical to 049f240a, `confirm(` at lines 66 and 76; pills call the same props. Human item 5 |
| 124-03: MUST NOT hide a deactivated name from assistive technology | test | ✓ enforced | Test N1 asserts no `aria-hidden` on the name and `closest('[aria-hidden="true"]')` is null, both renderers |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/.../player/PlayerDto.java` | `LocalDate lastAppeared`, `String joinedSeason` appended | ✓ VERIFIED | Field order id, name, jerseyNumber, photoUrl, active, then the two new ones |
| `backend/.../player/PlayerRepository.java` | two aggregate JPQL queries | ✓ VERIFIED | `findLastAppearedDates`, `findJoinedSeasons` |
| `backend/.../player/PlayerService.java` | maps both into every response | ✓ VERIFIED | `loadActivity()` used by findAll, findById, create, update, deactivate, reactivate, uploadPhoto |
| `backend/.../player/PlayerControllerIT.java` | raw-JSON cases | ✓ VERIFIED | `seedActivity`, 3 new tests, all green in my run |
| `frontend/src/types/player.ts` | `lastAppeared`/`joinedSeason: string \| null` | ✓ VERIFIED | |
| `frontend/src/features/roster/columns.tsx` | two new columns, centred header, span name | ✓ VERIFIED | |
| `frontend/src/features/roster/PlayerTable.tsx` | activity line, pill row, span name | ✓ VERIFIED | `data-testid="player-activity"` |
| `frontend/src/features/roster/PlayerRowActions.tsx` | pill row with `align` | ✓ VERIFIED | |
| `frontend/src/features/roster/PositionBadge.tsx` | group-coloured badge, `POSITION_GROUP` exported | ✓ VERIFIED | Still imported by `PositionBreakdownTable.tsx` and `types/position.test.ts` |
| `frontend/src/features/roster/RosterPage.test.tsx` | tracer test | ✓ VERIFIED | |
| `frontend/src/features/roster/ActualRoleBadge.tsx` | deleted | ✓ VERIFIED | Absent; zero references |

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| `PlayerService` | `PlayerRepository` | `findLastAppearedDates` / `findJoinedSeasons` once per request, mapped by id | ✓ WIRED |
| `PlayerDto` JSON | `types/player.ts` | keys `lastAppeared` (ISO date) and `joinedSeason`; R1 tracer feeds IT-shaped JSON through the real `playersApi` | ✓ WIRED |
| `columns.tsx` | `PlayerTable.tsx` | new columns sort under the pinned `ACTIVE_GROUP_SORT` (S1–S4) | ✓ WIRED |
| `PlayerRowActions` | `RosterPage` | `onDeactivate`/`onDelete` → `handleDeactivate`/`handleDelete` → `confirm()` | ✓ WIRED (RosterPage unchanged) |
| `columns.tsx` | `PositionBadge.tsx` | actualRole cell renders `PositionBadge` | ✓ WIRED |
| `PositionBreakdownTable.tsx` | `PositionBadge.tsx` | `import { POSITION_GROUP }` | ✓ WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
|----------|------|--------|-----------|--------|
| Last appeared cell / activity line | `player.lastAppeared` | `GET /api/players` → JPQL MAX over `player_match_stats` ⨝ `matches` | Yes (IT on seeded Postgres) | ✓ FLOWING |
| Joined cell / activity line | `player.joinedSeason` | JPQL MIN over `match_squads` ⨝ `matches` ⨝ `tournaments` | Yes | ✓ FLOWING |
| Actual badges | `actualRoleByPlayerId` | existing `positionBreakdown` query → `deriveActualRoles` (unchanged) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend activity fields | `mvn -B -q verify -Dtest=NoSuchTest -Dsurefire.failIfNoSpecifiedTests=false -Dit.test=PlayerControllerIT` | failsafe report: tests=13 failures=0 errors=0 (fresh, 22:52 local) | ✓ PASS |
| Roster UI tests | `npx vitest run --no-file-parallelism src/features/roster src/features/stats/PositionBreakdownTable.test.tsx src/types/position.test.ts` | 8 files, 124 tests passed | ✓ PASS |
| Full frontend gate, `mvn -B test` | orchestrator on final HEAD | lint clean, 649 tests, build green; backend exit 0 | ✓ PASS (orchestrator evidence) |

### Probe Execution

Not applicable: no probe declared in any PLAN/SUMMARY; this is a feature phase, not a migration/tooling phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| ROST-19 | 124-03 | Actual Positions badges carry group colours | ✓ SATISFIED | Truth 1 (browser tint: human item 3) |
| ROST-20 | 124-03 | Labeled text pills; card stack fits at 360px | ? NEEDS HUMAN | Pills verified (truth 2); 360px fit is human item 2 |
| ROST-21 | 124-03 | Actions header centred over pills | ? NEEDS HUMAN | Structure verified; geometry is human item 1 |
| ROST-22 | 124-01, 124-02 | Sortable Last appeared, blank if never played | ✓ SATISFIED | Truth 5 |
| ROST-23 | 124-01, 124-02 | Season tag of earliest squad, blank until first | ✓ SATISFIED | Truth 6 |
| ROST-24 | 124-03 | Deactivated name not keyboard-reachable, not a link | ✓ SATISFIED | Truth 7 (browser Tab walk: human item 4) |

All six IDs are claimed by a plan and mapped to Phase 124 in REQUIREMENTS.md; no orphaned requirement. Note: REQUIREMENTS.md already shows ROST-20 and ROST-21 as Complete/[x]; their layout halves are still pending the browser UAT below.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all phase-modified source files) | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | — | None found |
| `CLAUDE.md` | UI Components, `truncate` bullet | "The working card stacks use … `PlayerTable` a `<Link>`" | ℹ️ Info | Still true for active names; a deactivated card name is now a `<span>` with `block truncate`. Optional prose touch-up |

Code review (124-REVIEW.md): 0 critical, 0 warning, 4 info (IN-01..IN-04), all `open` in the disposition record; none blocks the goal. IN-04 (a divider can end a wrapped pill row on its own) is worth watching during human item 1 at 768px.

### Human Verification Required

Seven items, listed in full in the frontmatter `human_verification` block. Each starts with a WHERE line.

1. **Actions header centring.** At 1280 and 768, the header centre and the pill-row centre are within 2px, with no scroll inside the table at 768.
2. **360px pill fit.** The four pills sit on one card row with no horizontal page scroll.
3. **Badge tints.** At 1280 and 390, the yellow, blue, green and red group tints render.
4. **Tab order.** Tab skips a deactivated name and still reaches active names.
5. **confirm() is still in place** (drive by hand). This is a flagged test-tier prohibition with no enforcing test.
6. **No activity fields on the player-view API.** This is a flagged test-tier prohibition with no enforcing test. The structural evidence is strong.
7. **Real-data sanity check of both new columns, plus the two FLAGGED edges.** 124-01 left these edges for the operator.

### Gaps Summary

No gaps. Every artifact exists, is substantive and is wired, and the new data flows from real queries. A backend IT I ran myself and the frontend tests prove ROST-19, 22, 23 and 24 and the pill markup of ROST-20. What remains is what the ROADMAP's criterion 5 reserves for a real browser:

- header centring (ROST-21)
- 360px pill fit (ROST-20)
- rendered tints
- the real Tab order

There are also two test-tier prohibitions. Both are structurally satisfied, but no test enforces them, so they stay flagged rather than silently passed.

---

_Verified: 2026-10-19T02:53:18Z_
_Verifier: Claude (gsd-verifier)_
