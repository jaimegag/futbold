# Phase 19: Unified Player Detail & Top Performers — Context

**Gathered:** 2026-03-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Two capabilities ship in this phase:

1. **Unified player detail page** — `/players/:id` replaces `/p/:token` as the canonical player URL. Managers access via session (full AppNav, action buttons). External users (players/parents) access via `?token=uuid` query param (read-only, standalone layout, no AppNav). The old `/p/:token` route is removed — those links 404.

2. **Top performers** — A mini-table added below the existing stats table on the Stats page showing top scorer and top assister. Responds to the existing tab filter (by-tournament / by-season / all-time).

</domain>

<decisions>
## Implementation Decisions

### Player Detail URL & Routing

- **D-01:** `/players/:id` is the new canonical URL. The `:id` is the numeric player ID.
- **D-02:** External users pass `?token=uuid` as a query param. The page checks auth state first; if no session, falls back to token validation.
- **D-03:** Old `/p/:token` route is **removed** — 404 for old links. No redirect. Existing token records remain valid in the DB (reused at the new URL when managers share the new format).
- **D-04:** "Get Link" in the roster table and on the detail page generates `/players/:id?token=uuid` (not `/p/:token`).

### Manager vs External View

- **D-05:** Same stats and match history content for both manager and external users.
- **D-06:** Manager (authenticated session) sees the full AppNav at the top.
- **D-07:** External users (token only, no session) see the standalone layout — no AppNav, same as the current `PlayerViewPage` design.
- **D-08:** Manager sees two action buttons in the player header: **Edit** (opens existing PlayerForm dialog) and **Get Link** (opens existing GetLinkDialog). External users see neither.

### Navigation to Player Detail

- **D-09:** In the roster table, the player **name cell becomes a clickable link** to `/players/:id`. No new icon or button needed.

### Top Performers Section (Stats Page)

- **D-10:** Top performers is a **mini-table** positioned **below** the main AggregateStatsTable (not above, not cards).
- **D-11:** Shows **two rows only**: Top Scorer and Top Assister. Most minutes is excluded.
- **D-12:** Responds to the existing tab filter — re-queries when the tab or tournament/season selector changes.
- **D-13:** If no stats exist for the current filter (e.g., empty tournament), the section is hidden or shows an empty state gracefully.

### Claude's Discretion

- Mini-table column structure (e.g., label | player name | value) — planner decides
- Whether the mini-table has a section heading ("Top Performers") — planner decides
- How the frontend determines manager vs external context (check `useAuth()` → if `user` is non-null = manager; if null but token in URL = external) — executor implements

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing player view implementation
- `frontend/src/features/player-view/PlayerViewPage.tsx` — current standalone player view (to be replaced/refactored)
- `frontend/src/features/player-view/usePlayerView.ts` — token-based query hooks
- `frontend/src/features/player-view/PlayerViewHeader.tsx` — header component
- `frontend/src/features/player-view/StatsTab.tsx` — stats tab content
- `frontend/src/features/player-view/MatchHistoryTab.tsx` — match history tab content

### Roster & player actions
- `frontend/src/features/roster/GetLinkDialog.tsx` — existing Get Link dialog (reuse as-is)
- `frontend/src/features/roster/PlayerForm.tsx` — existing Edit player dialog (reuse as-is)
- `frontend/src/features/roster/PlayerTable.tsx` — roster table (add name link here)
- `frontend/src/features/roster/columns.tsx` — TanStack Table column defs (name cell to become link)

### Stats page
- `frontend/src/features/stats/StatsPage.tsx` — existing stats page (add top performers below)
- `frontend/src/features/stats/AggregateStatsTable.tsx` — main stats table (top performers goes below this)

### Auth context
- `frontend/src/hooks/useAuth.ts` — `useAuth()` hook — use to distinguish manager vs external on the unified page
- `frontend/src/components/auth/ProtectedRoute.tsx` — NOT used for `/players/:id` (must be outside ProtectedRoute — accessible without session when token present)

### Backend player view API
- `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` — validates token at `/api/player/**`
- `backend/src/main/java/com/futbold/config/SecurityConfig.java` — `/api/player/**` is already permitted without auth (Phase 18)

### App routing
- `frontend/src/App.tsx` — add `/players/:id` route outside ProtectedRoute; remove `/p/:token` route

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerViewPage` components (Header, StatsTab, MatchHistoryTab): reuse directly — just move to new route and add auth-conditional actions
- `GetLinkDialog`: reuse as-is — just update the generated URL format from `/p/:token` to `/players/:id?token=uuid`
- `PlayerForm` dialog: reuse as-is for Edit action on detail page
- `useAuth()` hook: use to check session presence and conditionally render manager actions

### Established Patterns
- TanStack Query for all data fetching; token-based hooks already exist in `usePlayerView.ts`
- Manager data fetching uses session cookie automatically (no extra config needed)
- `useParams` + `useSearchParams` for extracting `:id` and `?token` from URL

### Integration Points
- `App.tsx`: `/players/:id` route added outside `ProtectedRoute` (must work for both auth states); `/p/:token` route removed
- `columns.tsx` in roster: name cell rendered as `<Link to="/players/:id">` (or the roster table needs player ID accessible in column def)
- `StatsPage.tsx`: top performers mini-table inserted after `<AggregateStatsTable />` and before `<PositionBreakdownTable />`
- `GetLinkDialog`: update `shareUrl` to generate `/players/${player.id}?token=${generatedToken}` instead of `/p/${generatedToken}`

</code_context>

<specifics>
## Specific Requirements

- Player name in roster table → clickable link to `/players/:id`
- Manager header actions: "Edit" button + "Get Link" button (both visible to manager, hidden to external users)
- External user layout: standalone (no AppNav), same as current PlayerViewPage
- Manager layout: full app shell with AppNav (since they're inside ProtectedRoute context)
- Top performers: mini-table, below main stats table, top scorer + top assister only
- Old `/p/:token` route: removed, 404

</specifics>

<deferred>
## Deferred Ideas

- Most minutes as a top performer stat (user explicitly excluded from this phase)
- Player detail page showing additional manager-only data beyond stats (e.g. internal notes)

</deferred>
