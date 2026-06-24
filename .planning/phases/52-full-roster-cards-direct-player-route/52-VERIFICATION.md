---
phase: 52-full-roster-cards-direct-player-route
verified: 2026-06-23T19:20:00Z
status: passed
resolved_by: "52-UAT.md (2026-06-23) — all 5 UAT tests passed; the human-verification item below was confirmed in-browser (UAT Tests 1 & 2)"
score: 5/5 must-haves verified (SC-1–4 by code/IT; SC-5 visual confirmed via UAT)
overrides_applied: 0
human_verification:
  - test: "Open /cards with the 'By Tournament' tab active for a tournament filter that returns no data for one player. Verify that player's card shows dimmed stat cells (opacity-30 inner wrapper) AND the 'No stats for this selection' muted line. Then check a player who played but scored 0 — stats panel shows numeric zeros with NO muted line."
    expected: "Dimmed cells + muted line appear ONLY for appearances === 0 players; real-zero players (appearances > 0) show numeric zeros with no muted line."
    why_human: "The hasNoStats derivation and conditional render are confirmed in code, but the browser-paint behavior (opacity-30 visible, p text visible, distinct from real-zero) cannot be verified by grep alone. UI-SPEC mandates this distinction is visually perceptible."
    outcome: "PASSED — confirmed in browser during 52-UAT.md (Test 1 empty-state cue, Test 2 real-zero distinction), 2026-06-23."
---

# Phase 52: Full-Roster Cards & Direct Player Route — Verification Report

**Phase Goal:** The /cards grid represents the full active roster (including zero-data players) and any player's card is directly accessible by id — even after deactivation.
**Verified:** 2026-06-23T19:20:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | /cards grid shows a card for every active roster player, even players with no stats (rendered as zero/empty-state card) | VERIFIED | `CardsPage.tsx` fetches `playersApi.getAll` (all players), then `.filter(p => p.active)` before render (line 66). Every surviving player gets a `<PlayerTradingCard>`. `PlayerTradingCard.tsx` derives `hasNoStats` keyed on `appearances === 0` (line 130) and renders the full card with dimmed cells + "No stats for this selection" line — the card is NOT suppressed for zero-data players. |
| SC-2 | Deactivated players do NOT appear in the /cards grid | VERIFIED | `CardsPage.tsx` line 66: `.filter(p => p.active)` is applied before sort and before the `players.map(...)` render loop. No `showDeactivated` is passed in the grid. Confirmed by grep (no output). |
| SC-3 | A manager can open /players/:id for a deactivated player and see their card (no 404 or redirect) | VERIFIED | Backend: `PlayerViewService.getPlayerById` (line 33–36) uses plain `playerRepository.findById(id)` — no active filter. `PlayerService.findOrThrow` (line 115–118) also plain `findById`. `PlayerViewDeactivatedResolutionIT.managerResolvesDeactivatedPlayerById()` asserts HTTP 200 for a deactivated player via GET `/api/players/{id}/view/stats`. Frontend: `statsQuery.isError` path shows "Player not found" but that path is never hit for deactivated (backend returns 200). |
| SC-4 | The external token link /players/:id?token=... for a deactivated player still resolves — previously shared links keep working after deactivation | VERIFIED | `PlayerViewInterceptor.preHandle` (lines 23–61) checks only token existence and expiry — no `active` guard. `PlayerViewDeactivatedResolutionIT.validTokenResolvesDeactivatedPlayer()` asserts HTTP 200 for deactivated player token path. Token branch in `PlayerDetailPage.tsx` (lines 204–235) passes no `showDeactivated` to `<PlayerTradingCard>` (D-04 satisfied — public view identical to active). |
| SC-5 | Empty-state card visual distinction: `opacity-30` dimmed cells + "No stats for this selection" line visible to human; real-zero player shows numeric zeros with NO line | human_needed | Code structure verified (see Artifact checks), but visual correctness requires browser rendering with real data to confirm the two cases are perceptibly distinct. |

**Score:** 4/5 truths verified programmatically; 1 deferred to human UAT.

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | Empty-state cue + showDeactivated prop + Deactivated badge | VERIFIED | Exists, substantive, wired. `showDeactivated?: boolean` in props (line 31); `hasNoStats` derived (lines 126–132); inner stat wrapper `className={hasNoStats ? 'opacity-30' : ''}` (line 404); "No stats for this selection" `<p>` (line 495); "Deactivated" badge gated on `showDeactivated` (line 314). |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | Page-header Deactivated badge + showDeactivated wiring to manager card branch | VERIFIED | Exists, substantive, wired. `Badge` imported (line 14); manager branch page-header badge gated on `playerQuery.data && !playerQuery.data.active` (line 140–141); `showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}` passed to `<PlayerTradingCard>` (line 179); token branch `<PlayerTradingCard>` (lines 224–228) has no `showDeactivated`. |
| `frontend/src/features/cards/CardsPage.tsx` | Full active roster, no deactivated, no showDeactivated prop | VERIFIED | Exists unchanged. `playersApi.getAll` (line 24); `.filter(p => p.active)` (line 66); no `showDeactivated` in `players.map` render (lines 165–175). |
| `backend/src/test/java/com/futbold/playerview/PlayerViewDeactivatedResolutionIT.java` | Regression IT asserting deactivated player resolves via manager by-id and token paths | VERIFIED | Exists, substantive, passing. Two test methods: `managerResolvesDeactivatedPlayerById` and `validTokenResolvesDeactivatedPlayer`, both asserting HTTP 200. Seeds deactivated player + unexpired token. |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `PlayerTradingCard hasNoStats` | `stat cell wrapper opacity-30 + No stats line` | conditional render gated on `appearances === 0` | WIRED | `hasNoStats` references `cardStats.appearances === 0` (line 130); inner div `className={hasNoStats ? 'opacity-30' : ''}` (line 404); `{hasNoStats && <p>...}` (line 482). |
| `PlayerDetailPage manager branch` | `PlayerTradingCard showDeactivated prop` | `isManager && playerQuery.data != null && !playerQuery.data.active` | WIRED | Line 179: `showDeactivated={isManager && playerQuery.data != null && !playerQuery.data.active}`. Uses `playerQuery.data` (full Player DTO from `playersApi.getById`) NOT `statsQuery.data.player.active` — confirmed by absence of `statsQuery.data.player.active` in the file. |
| `deactivated player + valid token` | `public stats endpoint 200` | `PlayerViewInterceptor` (no active check) → `PlayerViewService.getPlayerById` (plain findById) | WIRED | Interceptor sets `resolvedPlayer = token.getPlayer()` at line 60 without any active guard. `PlayerViewService.getPlayerById` plain `findById`. IT asserts HTTP 200. |
| `CardsPage` | `only active players rendered` | `.filter(p => p.active)` before render | WIRED | Line 66: `.filter(p => p.active).sort(...)`. `players.map(...)` at line 165 iterates only the filtered list. |

---

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `PlayerTradingCard.tsx` | `cardStats` | `playerViewApi.getManagerStats(playerId, filterParams)` or `playerViewApi.getStats(token, filterParams)` | Yes — API call to backend, result assigned via `useQuery` | FLOWING |
| `CardsPage.tsx` | `allPlayers` | `playersApi.getAll` via `useQuery(['players'])` | Yes — API call, backend returns full roster | FLOWING |
| `PlayerDetailPage.tsx` | `playerQuery.data` (for badge gate) | `playersApi.getById(playerId)` via `useQuery(['player', playerId])` enabled only when `isManager` | Yes — API call returns full Player DTO including `active` field | FLOWING |

---

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| hasNoStats in PlayerTradingCard | `grep -n "hasNoStats" frontend/src/features/player-detail/PlayerTradingCard.tsx` | Lines 126, 402, 404, 481, 482 — derivation and usage present | PASS |
| CardsPage uses getAll + filter active | `grep -n "playersApi.getAll\|filter(p => p.active)" frontend/src/features/cards/CardsPage.tsx` | Lines 24 and 66 | PASS |
| showDeactivated not in CardsPage | `grep "showDeactivated" frontend/src/features/cards/CardsPage.tsx` | No output | PASS |
| showDeactivated in manager branch only | Line 179 of PlayerDetailPage.tsx — only occurrence; token branch (lines 224-228) has no such prop | Single correct occurrence | PASS |
| Token branch has no showDeactivated | Inspected lines 200-235 of PlayerDetailPage.tsx | `<PlayerTradingCard>` call has only `playerId`, `player`, and `token` props | PASS |
| Backend has no active filter on resolution paths | `grep -n "findByActive\|isActive\|active =" backend/src/main/java/com/futbold/playerview/PlayerViewService.java backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` | No active-filter pattern found in either file | PASS |
| Frontend lint | `cd frontend && npm run lint` | Exit 0, no warnings or errors | PASS |
| Frontend unit tests | `cd frontend && npm run test` | 41 tests, 9 files, all passed (including PlayerTradingCard.test.tsx 6 tests, CardsPage.test.tsx 4 tests) | PASS |
| Frontend build (type-check) | `cd frontend && npm run build` | Exit 0, 0 type errors (pre-existing chunk size warning, not new) | PASS |

---

### Probe Execution

No probe scripts declared or conventionally present for this phase. Backend IT functions as the regression probe — run separately via `mvn -B test -Dtest=PlayerViewDeactivatedResolutionIT`.

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|---------|
| CARD-01 | 52-02 | /cards grid shows a card for every active roster player | SATISFIED | `CardsPage.tsx` fetches all players, filters to active only, maps all to `<PlayerTradingCard>` |
| CARD-02 | 52-01 | Zero-data players render as empty-state card | SATISFIED | `hasNoStats` + `opacity-30` inner wrapper + "No stats for this selection" line in `PlayerTradingCard.tsx`; card renders for every player regardless of data |
| CARD-03 | 52-02 | Deactivated players excluded from /cards grid | SATISFIED | `.filter(p => p.active)` in `CardsPage.tsx` line 66 |
| CARD-04 | 52-02, 52-03 | Manager can open /players/:id for deactivated player, sees Deactivated badge | SATISFIED | Backend plain `findById` (no active filter); IT asserts HTTP 200; `PlayerDetailPage` renders badge when `!playerQuery.data.active` and passes `showDeactivated` to card |
| CARD-05 | 52-03 | /players/:id?token=... resolves for deactivated players | SATISFIED | `PlayerViewInterceptor` no active check; IT asserts HTTP 200 via token path; token branch renders identically to active player (no `showDeactivated`) |

---

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| No debt markers (TBD/FIXME/XXX) found in any phase-modified file | — | — | — | Clean |

No stub patterns found. No hardcoded empty data. No disconnected props. No TODO/HACK/PLACEHOLDER markers. The `showDeactivated` prop defaulting to `undefined` is intentional (falsy = no badge), not a stub.

---

### Human Verification Required

#### 1. Empty-State Card Visual Distinction

**Test:** With a tournament filter active on /cards, identify a player who has zero appearances in that tournament. Verify: (a) the stat cells appear visibly dimmed (opacity-30 wrapper), and (b) the "No stats for this selection" muted line appears below the cells. Then open a card for a player who played in that tournament but scored 0 goals and 0 assists — confirm the stat cells show numeric zeros (0 GLS, 0 AST, and their GP count) with NO muted line.

**Expected:** Dimmed cells + muted line appear only for the zero-appearances case. Real-zero players (appearances > 0) show numeric zeros with no special indicator and no opacity reduction on the stat cells.

**Why human:** The `hasNoStats` derivation is verified in code (`appearances === 0` is the primary signal per the comment at lines 124–125), and the `opacity-30` class and the `<p>` conditional render are both wired correctly. However, whether the visual appearance is perceptibly distinct and matches the UI-SPEC intent (specifically: does `opacity-30` on the inner wrapper read as "intentionally dimmed" vs accidentally low-contrast) requires eyes-on in a real browser with the actual dark card surface.

---

### Gaps Summary

No blocking gaps. All four programmatically-verifiable success criteria are fully implemented and wired. The one human-verification item is a visual quality check on the empty-state cue distinction, not a functional gap — the code structure for CARD-02 is correct.

---

_Verified: 2026-06-23T19:20:00Z_
_Verifier: Claude (gsd-verifier)_
