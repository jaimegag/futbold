# Phase 56: Token Card-View Auth Fix - Context

**Gathered:** 2026-06-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix the regression where a **token (non-authenticated) viewer** who switches to the trading-card view on `/players/:id?token=` gets bounced to `/login`, and clarify the invalid-link message.

Root cause: `PlayerTradingCard` (uncontrolled mode) fires the filter-dropdown queries `statsApi.getSeasons()` (`/api/stats/seasons`) and `tournamentsApi.getAll()` (`/api/tournaments`) — both **manager-protected**. For a token viewer these return 401, and v3.2's global `shouldRedirectOn401` (Phase 55 / AUTH-05) does NOT exempt them → `window.location.replace('/login')`.

**In scope:**
- AUTH-06 — token-scoped filter-option endpoints so the card's season/tournament filters work for token viewers without a `/login` bounce.
- AUTH-07 — a distinct, clear "invalid link" message for an invalid (non-expired) token.

**Out of scope:** the card-view toggle/UX redesign (UX-07, Phase 57), penalty notation (CUP-07, Phase 57), table a11y/sort (Phase 58), any change to token validity/expiry semantics, any new DB table/migration.
</domain>

<decisions>
## Implementation Decisions

### Token filter-option endpoints (AUTH-06)
- **D-01:** Add two public, token-authenticated endpoints — `GET /api/player/{token}/seasons` and `GET /api/player/{token}/tournaments` — in `PlayerViewController`, governed by the existing `PlayerViewInterceptor` (UUID token validation; numeric segment still passes through to the manager `/api/player/{id}/token` routes).
- **D-02:** **Return GLOBAL lists** — the same full data the manager card uses, NOT player-scoped. The token endpoints are thin wrappers that delegate to the **same existing service methods** behind `/api/stats/seasons` and `/api/tournaments` (e.g. `StatsService` seasons + `TournamentService.getAll`). **No duplicated business logic** and **no player filtering.** (User chose consistency with the manager card over player-scoping; accepts that anon viewers can see the full tournament list and may pick a competition the player never played → card shows its existing empty state.)
- **D-03:** Frontend `PlayerTradingCard` calls **token variants** of the season/tournament queries when a `token` prop is present, and the manager variants otherwise. Add `getSeasons(token)` / `getTournaments(token)` to `playerViewApi` (mirroring the existing `getStats(token)` / `getMatchHistory(token)` pattern, `BASE = /api/player`). The card's own stats query is already token-aware and unchanged.

### 401-redirect exemption update (AUTH-06)
- **D-04:** **Generalize** the `shouldRedirectOn401` exemption to cover the entire public token boundary: any GET under `/api/player/{token}/*` is exempt (not just `stats|matches`). Replace the verb-specific regex `/\/api\/player\/[^/]+\/(stats|matches)(?=[/?#]|$)/` with a path-prefix match for `/api/player/{token}/…`. The manager share-link path `/api/player/{id}/token` (numeric id segment) and the plural manager view `/api/players/{id}/view/*` must STILL redirect — preserve those guard tests and add a test for the generalized rule. Note the regex must keep distinguishing singular `/api/player/` from plural `/api/players/`.

### Invalid-token copy (AUTH-07)
- **D-05:** In `PlayerDetailPage` stats-error branch, add a distinct message for an **invalid** token, keyed on the `INVALID_TOKEN` error code (mirroring the existing `EXPIRED` handling). Three outcomes:
  - `EXPIRED` → keep current: "This link has expired. Ask your manager for a new one."
  - `INVALID_TOKEN` → new: a clear "this player link is invalid" message (e.g. "This player link is invalid. Ask your manager for a new one.").
  - everything else (genuinely missing player / unexpected) → keep "Player not found."
  The backend `PlayerViewInterceptor` already returns `{ error: "INVALID_TOKEN" }` (401) and `{ error: "EXPIRED" }` (401); confirm the frontend `ApiError`/error object surfaces `code` for both (the EXPIRED path already reads `.code`).

### Claude's Discretion
- Exact wording of the invalid-link copy (keep it consistent in tone with the expired message).
- Whether the generalized exemption is expressed as a tightened regex or a small URL-parsing helper — planner/executor choice, as long as the manager-path guard tests pass.
- Backend test placement (extend `ViewerAuthorizationTest` / `PlayerView*IT` vs a new IT) — follow the existing Testcontainers IT pattern.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase requirements & milestone context
- `.planning/REQUIREMENTS.md` — AUTH-06, AUTH-07 (v3.3) wording + Out of Scope fences (no duplicated logic; no exemption of `/api/stats`/`/api/tournaments`).
- `.planning/ROADMAP.md` — Phase 56 goal + success criteria.

### Prior-phase work this builds on (v3.2 / Phase 55)
- `.planning/milestones/v3.2-phases/55-frontend-defect-fixes-auth-redirect-penalty-display/55-01-SUMMARY.md` — the `shouldRedirectOn401` predicate + `ApiError.url` threading that this phase extends (AUTH-05).
- `frontend/src/lib/queryClient.ts` — the exemption predicate to generalize (D-04).
- `frontend/src/api/client.ts` — `ApiError` shape (carries `url`; confirm `code` surfacing for D-05).

### Backend token/auth boundary
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — where the new token endpoints go.
- `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` — token validation; returns `INVALID_TOKEN`/`EXPIRED` (401); numeric-segment pass-through.
- `backend/src/main/java/com/futbold/stats/AggregateStatsController.java` (`/api/stats/seasons`) + `backend/src/main/java/com/futbold/stats/StatsService.java` — seasons source to reuse.
- `backend/src/main/java/com/futbold/tournament/TournamentController.java` (`getAll`) + `TournamentService.java` — tournaments source to reuse.

### Project guardrails
- `./CLAUDE.md` — canonical CRUD/API conventions, **frontend test gate** (lint + test + build) and backend `mvn -B test`.
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `playerViewApi.getStats(token)` / `getMatchHistory(token)` in `frontend/src/api/playerView.ts` — exact template for the new `getSeasons(token)` / `getTournaments(token)` (same `BASE`, `credentials: 'include'`, `handleResponse`).
- `StatsService` seasons method + `TournamentService.getAll` — reuse as-is from the token controller (D-02, no new logic).
- `PlayerViewInterceptor` already validates the token and sets `resolvedPlayer` for `/api/player/{token}/**`; the new endpoints get token validation for free.
- The `EXPIRED`-code branch in `PlayerDetailPage.tsx:83` is the pattern for the new `INVALID_TOKEN` branch (D-05).

### Established Patterns
- Token vs manager API split in `playerViewApi`: singular `/api/player/{token}/…` (public, interceptor) vs plural `/api/players/{id}/view/…` (manager, session). New endpoints follow the singular public form.
- `shouldRedirectOn401` is the single global gate for 401 → `/login`; exemptions live there (D-04).

### Integration Points
- `PlayerTradingCard.tsx` — swap the two filter queries to token-aware variants when `token` is present (the only consumer that fires these in token mode).
- `queryClient.ts` exemption predicate — generalized to the token path prefix.
- New backend routes wired through the existing `PlayerViewInterceptor` registration (confirm the interceptor path pattern `/api/player/{token}/**` already covers `seasons`/`tournaments`).
</code_context>

<specifics>
## Specific Ideas

- Token filter endpoints must reuse existing service logic — explicitly NOT a parallel implementation (REQUIREMENTS Out of Scope fence).
- Do NOT "fix" this by exempting `/api/stats` or `/api/tournaments` from the redirect — that was explicitly rejected (leaks manager data shape to anon users; queries still 401/fail).
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (Card-view toggle redesign, penalty notation, and table a11y/sort are already separate phases 57–58.)
</deferred>

---

*Phase: 56-token-card-view-auth-fix*
*Context gathered: 2026-06-28*
