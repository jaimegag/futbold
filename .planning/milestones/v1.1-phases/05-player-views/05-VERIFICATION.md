---
phase: 05-player-views
verified: 2026-03-12T00:00:00Z
status: passed
score: 13/13 must-haves verified
re_verification: false
human_verification:
  - test: "Manager flow — generate, copy, regenerate link"
    expected: "Dialog opens with Generate button; after click URL + Copy + Regenerate appear; regenerate shows confirmation; old link returns 401"
    why_human: "Interactive clipboard API and dialog state transitions cannot be verified by grep"
  - test: "Player view at /p/{validToken} shows no AppNav"
    expected: "No nav bar visible; header shows team name + player name + jersey number; Stats tab default"
    why_human: "Route rendering and visual layout require a running browser session"
  - test: "Expired token error message displayed"
    expected: "\"This link has expired. Ask your manager for a new one.\" shown; no nav bar"
    why_human: "Requires live DB manipulation (UPDATE expires_at) and browser navigation"
  - test: "Match History tab shows only the player's matches, newest first"
    expected: "Only matches where player appeared are listed; ordered newest-to-oldest; date/opponent/result/stat line visible"
    why_human: "Requires real match data in DB and visual inspection of ordering"
---

# Phase 5: Player Views Verification Report

**Phase Goal:** Manager can share a private read-only link with each player so they can see their own stats and results.
**Verified:** 2026-03-12T00:00:00Z
**Status:** passed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Success Criteria (from ROADMAP.md)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | Manager can generate a read-only link for any player — no player registration required | VERIFIED | `PlayerViewController.generateToken()` POST endpoint; `GetLinkDialog` wired to roster; `columns.tsx` has "Get Link" button |
| 2 | Player sees own per-match and season aggregate stats, scoped server-side to their identity | VERIFIED | `PlayerViewService.getPlayerStats()` scopes by `player.getId()`; `StatsTab` renders 4 stat cards + position breakdown |
| 3 | Player can view past match results via their link | VERIFIED | `PlayerViewService.getMatchHistory()` queries by player; `MatchHistoryTab` renders match list |

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | Manager can click "Get Link" on any roster row | VERIFIED | `columns.tsx` line 78-80: `Get Link` button calls `actions.onGetLink(player)`; `RosterPage.tsx` line 87 wires `onGetLink` to `setGetLinkPlayer` |
| 2 | Dialog shows "Generate Link" when no token exists; URL + copy + Regenerate when token exists | VERIFIED | `GetLinkDialog.tsx` lines 76-139: three-branch conditional on `generatedToken`; `useQuery` pre-populates via `playerViewApi.getExistingToken()` |
| 3 | Clicking Generate creates token via API; Regenerate shows confirmation then replaces token | VERIFIED | `generateMutation` calls `playerViewApi.generateToken(player.id)`; `confirmRegenerate` state drives confirmation branch |
| 4 | Copy button copies the full shareable URL to clipboard | VERIFIED | `handleCopy()` calls `navigator.clipboard.writeText(shareUrl)`; `shareUrl` = `window.location.origin + /p/ + token` |
| 5 | Regenerating a token invalidates the old one (old returns 401) | VERIFIED | `PlayerViewService.generateToken()`: `tokenRepository.deleteByPlayerId(playerId)` + `flush()` before save; `PlayerViewControllerIT.regenerateToken_invalidatesOldToken()` asserts old token returns 401 |
| 6 | POST /api/player/{playerId}/token creates token; GET returns existing or 404 | VERIFIED | `PlayerViewController` lines 17-38; `PlayerViewService.getExistingToken()` returns `Optional` → 200 or `notFound().build()` |
| 7 | GET /api/player/{token}/stats returns 200 with aggregate stats for a valid token | VERIFIED | `PlayerViewController.getStats()` + `PlayerViewService.getPlayerStats()`: appearances/goals/assists/minutesPlayed + positionBreakdown |
| 8 | GET /api/player/{token}/matches returns 200 with match history for a valid token | VERIFIED | `PlayerViewController.getMatchHistory()` + `PlayerViewService.getMatchHistory()` scoped by player; ordered by `findByPlayerIdWithMatch()` which fetches stats ordered by match date |
| 9 | Expired token returns 401 with JSON body {"error":"EXPIRED"} | VERIFIED | `PlayerViewInterceptor.preHandle()` line 56: `writeError(response, 401, "EXPIRED", "Token has expired")` |
| 10 | Unknown/invalid UUID token returns generic 401 | VERIFIED | Interceptor lines 45, 51: `INVALID_TOKEN` code for both malformed UUID and unknown UUID |
| 11 | UNIQUE(player_id) constraint enforced at DB level | VERIFIED | `V5__unique_token_per_player.sql`: `ADD CONSTRAINT uq_player_access_tokens_player UNIQUE (player_id)` |
| 12 | /p/:token route outside AppNav — no nav bar on player view | VERIFIED | `App.tsx` lines 26: `<Route path="/p/:token" element={<PlayerViewPage />} />` placed BEFORE the `ManagerLayout` layout route |
| 13 | Expired token shows correct error message; unknown shows "Link not found." | VERIFIED | `PlayerViewPage.tsx` lines 13-22: `error.code === 'EXPIRED'` branches to "This link has expired..."; else "Link not found." |

**Score:** 13/13 truths verified

---

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/resources/db/migration/V5__unique_token_per_player.sql` | DB constraint — one active token per player | VERIFIED | Contains `UNIQUE (player_id)` constraint |
| `backend/src/main/java/com/futbold/playerview/PlayerAccessToken.java` | JPA entity for player_access_tokens table | VERIFIED | `@Entity`, `@PrePersist` sets UUID + createdAt |
| `backend/src/main/java/com/futbold/playerview/PlayerAccessTokenRepository.java` | JPA repository | VERIFIED | `findByToken`, `findByPlayerId`, `deleteByPlayerId` |
| `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` | HandlerInterceptor validating token from path | VERIFIED | `implements HandlerInterceptor`; AntPathMatcher extraction; numeric pass-through; EXPIRED vs INVALID_TOKEN |
| `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` | Token lifecycle + stats/matches aggregation | VERIFIED | `generateToken`, `getExistingToken`, `getPlayerStats`, `getMatchHistory` — all substantive |
| `backend/src/main/java/com/futbold/playerview/PlayerViewDto.java` | Response records | VERIFIED | `StatsResponse`, `MatchHistoryResponse`, `TokenResponse`, `MatchEntry`, `PlayerInfo` |
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` | 4 endpoints: POST/GET token + stats + matches | VERIFIED | `@RestController`; all 4 mappings present and wired to service |
| `backend/src/main/java/com/futbold/config/WebConfig.java` | Registers interceptor for /api/player/** | VERIFIED | `addInterceptors()` wires `playerViewInterceptor` to `/api/player/**` |
| `backend/src/test/java/com/futbold/playerview/PlayerViewInterceptorTest.java` | 4 passing unit tests | VERIFIED | All 4 tests implemented (no @Disabled); Mockito-based; assert preHandle return + response body |
| `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` | 7 IT tests (skip without Docker) | VERIFIED | `@Testcontainers(disabledWithoutDocker=true)`; 7 real test methods implemented |
| `frontend/src/components/ui/tabs.tsx` | shadcn/ui Tabs wrapper | VERIFIED | Exports `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` wrapping `radix-ui` Tabs |
| `frontend/src/api/playerView.ts` | playerViewApi with EXPIRED error handling | VERIFIED | `getStats`, `getMatchHistory`, `generateToken`, `getExistingToken`; `PlayerApiError` with `.code` |
| `frontend/src/features/player-view/usePlayerView.ts` | TanStack Query hooks | VERIFIED | `usePlayerStats`, `usePlayerMatchHistory` both have `retry: false`; `useGenerateToken` with `invalidateQueries` |
| `frontend/src/features/roster/GetLinkDialog.tsx` | Manager link generation dialog | VERIFIED | `useQuery` pre-populates existing token; `useMutation` generates; `navigator.clipboard`; regenerate confirmation |
| `frontend/src/features/roster/columns.tsx` | "Get Link" button in action column | VERIFIED | `onGetLink` in `ColumnActions` interface; "Get Link" button calls `actions.onGetLink(player)` |
| `frontend/src/features/roster/RosterPage.tsx` | Wires getLinkPlayer state and GetLinkDialog | VERIFIED | `getLinkPlayer` state; `GetLinkDialog` rendered at bottom of JSX |
| `frontend/src/features/player-view/PlayerViewPage.tsx` | Standalone player view page | VERIFIED | `useParams` for token; error/loading/success states; Tabs with StatsTab + MatchHistoryTab |
| `frontend/src/features/player-view/PlayerViewHeader.tsx` | Minimal header with team identity | VERIFIED | Reads `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL`; shows player name + jersey |
| `frontend/src/features/player-view/StatsTab.tsx` | 4 stat cards + position breakdown | VERIFIED | Grid of Appearances/Goals/Assists/Minutes; position list; empty state |
| `frontend/src/features/player-view/MatchHistoryTab.tsx` | Match list with stat line and events | VERIFIED | Per-match: date, opponent, result colour, stat line, positionMinutes badges; empty state |
| `frontend/src/App.tsx` | Route /p/:token outside AppNav | VERIFIED | `/p/:token` route before `ManagerLayout` layout route |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `WebConfig` | `PlayerViewInterceptor` | `addInterceptors()` + `addPathPatterns("/api/player/**")` | WIRED | Lines 27-30 of WebConfig.java |
| `PlayerViewInterceptor` | `PlayerAccessTokenRepository` | `findByToken()` in `preHandle()` | WIRED | Line 49 of PlayerViewInterceptor.java |
| `PlayerViewController` | `PlayerViewService` | `request.getAttribute("resolvedPlayer")` passed to service | WIRED | Lines 46-47, 52-53 of PlayerViewController.java |
| `App.tsx` | `PlayerViewPage` | `<Route path="/p/:token" element={<PlayerViewPage />}>` outside AppNav | WIRED | Line 26 of App.tsx |
| `PlayerViewPage` | `usePlayerStats` | `token` from `useParams()`; `retry: false` surfaces 401 as error | WIRED | Lines 8-9 of PlayerViewPage.tsx |
| `PlayerViewPage` | `error.code` | `(error as Error & { code?: string }).code === 'EXPIRED'` | WIRED | Line 13 of PlayerViewPage.tsx |
| `GetLinkDialog` | `GET /api/player/{playerId}/token` | `useQuery` keyed on `['player-token', player?.id]` | WIRED | Lines 26-31 of GetLinkDialog.tsx |
| `GetLinkDialog` | `POST /api/player/{playerId}/token` | `useMutation` calls `playerViewApi.generateToken(player.id)` | WIRED | Lines 46-53 of GetLinkDialog.tsx |
| `GetLinkDialog` | `navigator.clipboard` | `navigator.clipboard.writeText(shareUrl)` | WIRED | Line 60 of GetLinkDialog.tsx |
| `columns.tsx` | `GetLinkDialog` | `onGetLink` in `ColumnActions`; `RosterPage` wires to `setGetLinkPlayer` | WIRED | columns.tsx line 12; RosterPage.tsx line 87 |

---

## Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|---------|
| PLAY-01 | 05-01, 05-02, 05-03, 05-05 | Manager generates a read-only link for any player; no player registration required | SATISFIED | `POST /api/player/{playerId}/token` creates UUID token; `GetLinkDialog` provides generate/copy/regenerate flow; old token deleted on regenerate |
| PLAY-02 | 05-01, 05-02, 05-04, 05-05 | Player sees own per-match and aggregate stats scoped server-side | SATISFIED | `PlayerViewService.getPlayerStats()` scoped by player entity resolved from token; `StatsTab` renders 4 stat cards; `PlayerViewPage` handles EXPIRED vs generic 401 |
| PLAY-03 | 05-01, 05-02, 05-04, 05-05 | Player can view past match results via their link | SATISFIED | `PlayerViewService.getMatchHistory()` fetches only player-relevant matches; `MatchHistoryTab` renders per-match rows; ordering via `findByPlayerIdWithMatch()` which is ordered by date |

No orphaned requirements — REQUIREMENTS.md has been archived. All three PLAY-01/02/03 requirements claimed in every plan's `requirements` frontmatter are accounted for and verified.

---

## Anti-Patterns Found

No blockers or stub anti-patterns found.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `PlayerViewService.java` | 131 | `return null` in `computeResult()` | Info | Intentional — matches with no score return null result; correctly handled by frontend as `'—'` |

---

## Human Verification Required

### 1. Manager Link Generation Flow (PLAY-01)

**Test:** Open `http://localhost:5173/roster`, click "Get Link" on any active player, verify Generate → URL → Copy → Regenerate with confirmation.
**Expected:** Dialog opens; Generate creates URL with UUID; Copy button writes to clipboard; Regenerate shows warning ("The old link will stop working immediately.") then issues new POST; old URL becomes 401.
**Why human:** Clipboard API (`navigator.clipboard.writeText`) cannot be tested by grep; Radix Dialog open/close state transitions require a browser.

### 2. Player View Page — No AppNav (PLAY-02)

**Test:** Navigate to `http://localhost:5173/p/{validToken}` in a new tab.
**Expected:** No manager nav bar visible; header shows VITE_TEAM_NAME + `#<jersey> — <player name>`; Stats tab is active by default with 4 stat cards.
**Why human:** Visual layout and route isolation require a running browser session.

### 3. Expired Token Error State (PLAY-02)

**Test:** `UPDATE player_access_tokens SET expires_at = NOW() - INTERVAL '1 day'`, then navigate to that player's link.
**Expected:** "This link has expired. Ask your manager for a new one." — no nav bar, no stats content.
**Why human:** Requires live DB state manipulation followed by browser navigation.

### 4. Match History Tab Ordering and Scoping (PLAY-03)

**Test:** Navigate to `/p/{validToken}`, click "Match History" tab for a player who has appeared in multiple matches.
**Expected:** Only matches where this player appeared are shown; newest match is first; each entry has date/opponent/result badge/stat line.
**Why human:** Requires real match data in the DB and visual confirmation of ordering and scoping.

---

## Notes

- **V5 migration (not V2):** Plan 05-02 specified `V2__unique_token_per_player.sql` but the executor correctly created `V5__unique_token_per_player.sql` because V2-V4 already existed. The SQL content is identical to the plan specification. This is a non-issue.
- **`getExistingToken` IT coverage:** The `PlayerViewControllerIT` does not have a dedicated test for `GET /api/player/{playerId}/token`. The endpoint is implemented and wired; the happy-path is exercised indirectly by the `getStats_validToken` and `regenerateToken` tests (which implicitly rely on token existence). Full coverage would require an explicit test asserting 200 when token exists and 404 when none.
- **PlayerTable intermediate wiring:** Plan 05-03 added `onGetLink` to `PlayerTable.tsx` (not listed in the plan's `files_modified`) as a necessary fix to thread the prop from `RosterPage` through `PlayerTable` to `buildColumns`. This was correctly auto-fixed and verified as TypeScript-clean.

---

_Verified: 2026-03-12T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
