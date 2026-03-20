# Phase 5: Player Views - Context

**Gathered:** 2026-03-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Manager can generate and share a private read-only link for each player. Players access their own stats and match results via that link — no registration, no password. Token-based UUID access, scoped server-side to the individual player.

</domain>

<decisions>
## Implementation Decisions

### Spring Security approach
- Use a custom `HandlerInterceptor` — no Spring Security at all
- Interceptor registered only for `/api/player/**` (no impact on existing manager routes)
- Token extracted from path variable (no header fallback)
- Interceptor validates token against `player_access_tokens` table, resolves player, and attaches player entity/ID as a request attribute — controllers read from the attribute, no redundant DB lookups
- Expired tokens return a distinct `401` with an `EXPIRED` error code (not generic 401) — frontend shows "This link has expired" message
- Invalid/unknown tokens return generic `401 Unauthorized`
- Same origin as the manager app — no CORS changes needed

### Player-facing API
- Endpoints at `/api/player/{token}/stats` and `/api/player/{token}/matches`
- Token in path, scoped per request

### Content scope
- Player sees their own aggregate stats: appearances, goals, assists, minutes played
- Aggregate position breakdown: total minutes per position (FW: 450m, MF: 270m etc.)
- Only matches they appeared in (not all team matches)
- Per match: date, opponent, result (W/D/L + score), their stat line (goals, assists, minutes), position breakdown for that match, and personal match events (goals, assists, cards they were involved in)
- No team-wide data: no other players' stats, no standings, no squad list

### Token lifecycle
- One active token per player at a time
- Token expiry: 1 year from generation
- Manager can regenerate — replaces the existing token immediately; old link stops working
- Token is generated on demand (not auto-generated when a player is created)

### Manager UI for link sharing
- "Get Link" action on the player roster row (existing RosterPage table)
- Click opens a small dialog showing the full shareable URL with a copy-to-clipboard button
- If no token exists: dialog shows "Generate Link" button that creates one
- If token exists: dialog shows the URL + copy button + "Regenerate" option (with confirmation that old link will stop working)

### Player UI layout
- Route: `/p/{token}` — completely separate from the manager shell (no AppNav)
- Minimal header: app logo image + app name ("Futbold") + team name — both logo and team name come from application config (env variables, e.g. `app.team.name` and `app.team.logo-url`)
- Player identity shown below header: player name + jersey number
- Tabbed layout: **Stats** tab (default) + **Match History** tab
  - Stats tab: aggregate stat cards (apps, goals, assists, minutes) + position breakdown
  - Match History tab: list of matches they appeared in, newest first; each entry shows date, opponent, result, and their stat line + events for that match
- Error states: expired link → "This link has expired. Ask your manager for a new one." / invalid link → "Link not found."

### Claude's Discretion
- Exact shadcn/ui components for the stat cards and match list
- Loading skeleton or spinner design
- Exact copy of error messages
- Whether to reuse `AggregateStatsTable` component or build a simpler stat card layout for the player view (player view is read-only and single-player — a simpler card layout is likely more appropriate than TanStack Table)

</decisions>

<specifics>
## Specific Ideas

- Team name and logo are configurable via application config (env vars) — not hardcoded, not a DB table
- Logo image URL from config — displayed in the player view header
- Manager sees the link in a small dialog on the roster row — one click to copy, one click to regenerate
- "Regenerate" should require a confirmation step since the old link stops working immediately

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerMatchBreakdownDialog` (frontend/src/features/stats/): Already fetches and displays per-match stat breakdown + position minutes — the player view Match History tab mirrors this data, but as a full page section rather than a dialog
- `AggregateStatsTable` (frontend/src/features/stats/): Shows aggregate stats via TanStack Table — likely overkill for single-player read-only view; simpler stat cards preferred
- `player_access_tokens` DB table: Already in V1 schema with `token UUID`, `player_id`, `expires_at`, `created_at` — and `idx_player_access_tokens_token` index. No new migration needed to support token storage.
- `GlobalExceptionHandler` (backend/src/main/java/com/futbold/config/): Existing error handling — EXPIRED token response should follow the same JSON error body pattern
- `WebConfig` (backend/src/main/java/com/futbold/config/): Existing `WebMvcConfigurer` — interceptor registration goes here via `addInterceptors()`

### Established Patterns
- Backend feature slices: `com.futbold.<feature>/` — new player-view feature will live in `com.futbold.playerview/` (or `com.futbold.player/` extended)
- `ResponseStatusException` from service → `GlobalExceptionHandler` → JSON response — token validation errors follow this pattern
- Frontend: `useQuery` + `@tanstack/react-query` for data fetching — player view page uses the same pattern, just with token in the URL

### Integration Points
- `RosterPage` table (frontend/src/features/roster/RosterPage.tsx): Add "Get Link" action column or row action to trigger the link dialog
- `App.tsx`: Add `/p/:token` route outside the existing layout (no `AppNav` wrapper)
- Backend `WebConfig`: Register the token interceptor for `/api/player/**`

</code_context>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope

</deferred>

---

*Phase: 05-player-views*
*Context gathered: 2026-03-09*
