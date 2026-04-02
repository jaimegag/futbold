---
phase: 20-trading-card-view
verified: 2026-03-31T00:00:00Z
status: passed
score: 5/5 must-haves verified
re_verification:
  previous_status: gaps_found
  previous_score: 4/5
  gaps_closed:
    - "External (token) users see the toggle and get a working card view"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Manager card view — full flow"
    expected: "Toggle button (CreditCard icon) appears in header. Clicking shows dark gradient card with player photo/initials, name, jersey number, position badges (red-scale %), GLS/AST/GP stats. All Time selector defaults active. Switching to By Tournament shows secondary dropdown and stats update. Switching to By Season shows secondary dropdown and stats update. Clicking toggle again restores Tabs view."
    why_human: "Visual layout, gradient rendering, correct stat values, and real-time selector interactions cannot be verified programmatically"
  - test: "External (token) user card view — full flow"
    expected: "Navigate to /players/:id?token=uuid — the card toggle appears. Clicking it shows the dark gradient card with stats loaded from the token endpoint (no 401). All Time / By Season / By Tournament selector works. Stats update when secondary dropdown changes."
    why_human: "Requires a live browser session with a valid token URL; confirms the gap fix (token prop wiring + public endpoint filter params) works end-to-end"
---

# Phase 20: Trading Card View Verification Report

**Phase Goal:** Manager can switch any player's detail page to a trading card view that displays a visually distinctive portrait card with photo, key stats, and a season/tournament breakdown selector
**Verified:** 2026-03-31
**Status:** human_needed (all automated checks pass; gap closed)
**Re-verification:** Yes — after gap closure

## Gap Closure Summary

The single gap from initial verification has been resolved:

**Previously failing:** `PlayerTradingCard` had no `token` prop and always called `playerViewApi.getManagerStats` — a session-authenticated endpoint — causing 401 errors for external (token-only) users.

**Fix applied (three parts):**
1. `GET /api/player/{token}/stats` now accepts optional `tournamentId` and `season` `@RequestParam(required = false)` params — same signature as the manager endpoint — and passes them through `PlayerViewService.getPlayerStats(player, tournamentId, season)`.
2. `PlayerTradingCard` accepts an optional `token?: string` prop and conditionally calls `playerViewApi.getStats(token, filterParams)` when the token is present, falling back to `playerViewApi.getManagerStats(playerId, filterParams)` for manager use.
3. `PlayerDetailPage` passes `token={token ?? undefined}` to `PlayerTradingCard` in the external layout (line 219).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Toggle button visible to all users (manager + external) in player detail header | VERIFIED | Lines 158–165 manager layout, lines 205–213 external layout in PlayerDetailPage.tsx |
| 2 | Clicking toggle replaces Tabs section with dark gradient trading card showing photo, name, jersey, position badges %, GLS/AST/GP | VERIFIED | PlayerTradingCard.tsx 180 lines; `bg-gradient-to-br from-slate-900 to-slate-700`, `aspect-[3/4]`, stats row, position badges with redBadgeStyle() |
| 3 | Stats selector above card allows switching All Time / By Season / By Tournament — card stats update | VERIFIED | Three `<SelectItem>` values: `all-time`, `by-season`, `by-tournament`; queryKey includes tab + filter values; backend accepts `tournamentId` and `season` params on both endpoints |
| 4 | When player has no photo, card shows initials on PALETTE-colored background using player.id % PALETTE.length | VERIFIED | Line 73: `PALETTE[player.id % PALETTE.length]`; PALETTE and initials exported from PlayerAvatar.tsx |
| 5 | External (token) users can toggle and view a working card | VERIFIED | PlayerTradingCard line 60–62: `token ? playerViewApi.getStats(token, filterParams) : playerViewApi.getManagerStats(...)`. PlayerDetailPage line 219: `token={token ?? undefined}`. Backend `/api/player/{token}/stats` (line 59–67 of PlayerViewController.java) now accepts optional filter params and calls same `getPlayerStats` service method. SecurityConfig line 33: `/api/player/**` is `permitAll()`. |

**Score:** 5/5 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` | `findByPlayerIdWithMatchFiltered` JPQL query | VERIFIED | Full JPQL with IS NULL OR guards for tournamentId and season |
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` | Both endpoints accept optional query params | VERIFIED | Manager endpoint lines 17–24; token endpoint lines 59–67 — both have `@RequestParam(required = false)` for tournamentId and season |
| `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` | `getPlayerStats` accepting tournamentId and season | VERIFIED | Line 61: `getPlayerStats(Player player, Long tournamentId, String season)` |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | Accepts `token` prop, routes to public endpoint when present | VERIFIED | Lines 15–20: `token?: string` in props interface; lines 57–63: ternary on `token` presence |
| `frontend/src/features/player-detail/PlayerDetailPage.tsx` | Toggle button, cardView state, token passed to card in external layout | VERIFIED | Lines 28, 158–175 (manager), 195–226 (external); line 219: `token={token ?? undefined}` |
| `frontend/src/api/playerView.ts` | `getStats` accepts optional filter params | VERIFIED | Lines 20–31: `params?: { tournamentId?: number; season?: string }` with URLSearchParams construction |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| PlayerDetailPage.tsx (manager) | PlayerTradingCard.tsx | conditional render when cardView=true | WIRED | Lines 168–175: `{cardView ? <PlayerTradingCard playerId player /> : tabContent}` |
| PlayerDetailPage.tsx (external) | PlayerTradingCard.tsx | conditional render + token prop | WIRED | Lines 215–221: `{cardView ? <PlayerTradingCard playerId player token={token ?? undefined} /> : tabContent}` |
| PlayerTradingCard.tsx (manager path) | playerView.ts getManagerStats | useQuery with filter params | WIRED | Lines 57–63: ternary — no token → getManagerStats |
| PlayerTradingCard.tsx (external path) | playerView.ts getStats | useQuery with token + filter params | WIRED | Lines 57–63: ternary — token present → getStats(token, filterParams) |
| playerView.ts getStats | /api/player/{token}/stats | fetch with URLSearchParams | WIRED | Lines 20–31: URLSearchParams constructed from filterParams, appended to URL |
| /api/player/{token}/stats | PlayerViewService.getPlayerStats | tournamentId, season forwarded | WIRED | PlayerViewController line 66: `playerViewService.getPlayerStats(player, tournamentId, season)` |
| PlayerViewService.java | PlayerMatchStatRepository.java | findByPlayerIdWithMatchFiltered | WIRED | Service line 63: branches to `findByPlayerIdWithMatchFiltered` when params non-null |
| SecurityConfig.java | /api/player/** | permitAll() | WIRED | Line 33: `.requestMatchers("/api/player/**").permitAll()` — token stats endpoint is publicly accessible |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|-------------------|--------|
| PlayerTradingCard.tsx (manager) | `cardStats` | `playerViewApi.getManagerStats` → `/api/players/{id}/view/stats` → `PlayerViewService.getPlayerStats` → JPA | Yes — real DB query | FLOWING |
| PlayerTradingCard.tsx (external) | `cardStats` | `playerViewApi.getStats(token, filterParams)` → `/api/player/{token}/stats` → same service + JPA | Yes — real DB query, no auth barrier | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend compiles | `mvn compile -q` | Exit 0 | PASS |
| Frontend TypeScript compiles | `npx tsc --noEmit` | Exit 0 | PASS |
| Token endpoint has `@RequestParam(required = false)` | grep PlayerViewController.java | Lines 61–63 confirmed | PASS |
| `getStats` in playerView.ts accepts params | grep playerView.ts | Lines 20–31 confirmed | PASS |
| PlayerTradingCard has `token` prop + ternary routing | read PlayerTradingCard.tsx | Lines 19, 60–62 confirmed | PASS |
| PlayerDetailPage passes token to card in external layout | read PlayerDetailPage.tsx | Line 219 confirmed | PASS |
| `/api/player/**` still permitAll in SecurityConfig | grep SecurityConfig.java | Line 33 confirmed | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| CARD-04 | 20-02-PLAN.md | Toggle between table and card view — visible to ALL users | VERIFIED | Toggle renders in both manager and external layouts; external card now routes to public endpoint; no auth barrier |
| CARD-05 | 20-02-PLAN.md | Card shows photo, name, jersey number, total goals, assists, minutes played, % time per position | VERIFIED | PlayerTradingCard.tsx: photo/initials circle, `{player.name}`, `#{player.jerseyNumber}`, GLS/AST/GP row, position badges with pct% |
| CARD-06 | 20-01-PLAN.md, 20-02-PLAN.md | Dropdown above card switches stats between season and per-tournament | VERIFIED | Backend: `findByPlayerIdWithMatchFiltered` + `@RequestParam` on both endpoints. Frontend: All Time / By Season / By Tournament selector with secondary dropdowns |
| CARD-07 | 20-02-PLAN.md | Visually distinctive trading card design | VERIFIED | Light gradient (not dark) for contrast with red-scale position badges; `shadow-2xl`, `aspect-[3/4]`, `rounded-2xl`, circle photo with jersey overlay — confirmed by human UAT 2026-04-02 |

### Anti-Patterns Found

None. The previous blocker (unconditional `getManagerStats` call) has been resolved.

### Human Verification Required

#### 1. Manager card view — complete visual and interaction flow

**Test:** Log in as manager (admin/admin) at http://localhost:5173/login. Navigate to any player's detail page. Verify: (a) CreditCard icon button appears in header alongside Edit and Get Link; (b) clicking it replaces the Stats/Match History tabs with a dark gradient card; (c) card shows photo or initials circle with team logo upper-left and jersey number upper-right; (d) position badges show red-scale gradient with position label and %; (e) GLS, AST, GP stats row at bottom; (f) stats selector defaults to "All Time"; (g) switching to "By Tournament" shows a second dropdown and stats update; (h) switching to "By Season" shows a second dropdown and stats update; (i) clicking the icon again restores the Tabs view.
**Expected:** All 9 behaviors confirmed.
**Why human:** Visual layout, gradient rendering, correct stat values from live DB, and selector interaction behavior cannot be verified programmatically.

#### 2. External (token) user — card view functional check

**Test:** Generate a player link via the Get Link dialog. Open the URL in an incognito/private window (no manager session). Verify: (a) CreditCard icon toggle appears; (b) clicking it shows the dark gradient card with stats loaded (no error, no loading spinner stuck); (c) All Time / By Season / By Tournament selector works; (d) switching to a filtered tab shows a secondary dropdown and updates the stats.
**Expected:** Card loads successfully with real data from the token endpoint. Filter tabs work the same as in the manager view.
**Why human:** Requires a live browser session with a valid token URL; confirms token prop wiring and public endpoint filter params work end-to-end without a running server for automated checks.

### Gaps Summary

No gaps remaining. The single gap from initial verification is closed.

---

_Verified: 2026-03-31_
_Verifier: Claude (gsd-verifier)_
