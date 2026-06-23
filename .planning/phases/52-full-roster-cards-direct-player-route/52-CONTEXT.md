# Phase 52: Full-Roster Cards & Direct Player Route - Context

**Gathered:** 2026-06-23
**Status:** Ready for planning

<domain>
## Phase Boundary

The `/cards` grid represents the full **active** roster (including zero-data players, which
render as a distinct empty-state card); any player's card is directly accessible by id even
after deactivation — via the manager session (`/players/:id`) and the external token link
(`/players/:id?token=...`).

**CRITICAL SCOPING FINDING — most of this is already implemented. This phase is primarily
"verify existing behavior + close small UX gaps," NOT a rebuild.** The STATE.md note claiming
"CardsPage currently fetches only players with stats" is **stale/incorrect** — verify against
the live code below before changing anything.

What the scout found already working:
- **CARD-01 / CARD-03:** `CardsPage` already fetches ALL players (`playersApi.getAll`, key `['players']`)
  and renders a `PlayerTradingCard` for each after `.filter(p => p.active)` — full active roster,
  deactivated excluded. Likely already satisfied; verify only.
- **CARD-02:** `PlayerTradingCard` already degrades to `0` / `—` when a player has no stats for the
  selected filter (`cardStats?.goals ?? 0`, `isEmptySelection ? '—'`) — renders without crashing.
  The GAP is purely visual (no distinct empty-state cue). See D-01.
- **CARD-04:** `PlayerService.findById` → `findOrThrow` uses `playerRepository.findById(id)` with NO
  `active` filter → returns deactivated players. `/players/:id` route + `PlayerDetailPage` do not
  redirect on `active`. Likely already works; verify + add D-02 badge.
- **CARD-05:** `PlayerViewInterceptor.preHandle` validates token existence + expiry but does NOT
  check `active` → deactivated players' tokens still resolve. Likely already works; verify.

</domain>

<decisions>
## Implementation Decisions

### Zero-state card (CARD-02)
- **D-01:** A player with no stats for the current filter still renders a card, but with a **distinct
  empty-state treatment** — a muted "No stats for this selection" line and a dimmed stat block — so it
  reads as intentional, not broken/loading. Keep the existing card layout (photo, name, jersey); only
  add the empty-state cue when the player has zero data for the active selection. (Distinguish from a
  real `0` where the player played but didn't score.)

### Deactivated-player access + indicator (CARD-04)
- **D-02:** When viewed in the **manager session**, a deactivated player's card/detail renders fully
  and shows a clear **"Deactivated"** (a.k.a. former-player) badge so the manager knows the status.
- **D-03 (cross-cutting — viewer-context gate):** The deactivated badge is shown ONLY in the manager
  context and MUST be hidden on the public token view (see D-04). Visibility = `manager session`
  AND `player.active === false`. The component needs to know whether it's rendering in a manager
  session vs a token/public view to decide. `GET /api/players/{id}` already returns `active` for the
  manager path; the public token path must not surface it.

### Public token view (CARD-05)
- **D-04:** The external token link for a deactivated player **keeps resolving** (required) and the
  public view renders **identically** to before deactivation — NO "deactivated/former player" wording
  is shown to the link recipient. Least surprising for the player who holds the shared link.

### Backend access (CARD-04 / CARD-05)
- **D-05:** Do NOT add an `active` filter to the by-id manager fetch (`PlayerService.findById`) or to
  the token interceptor — both must continue to resolve deactivated players. If any layer currently
  rejects deactivated players (verify the player-view stats endpoints in `PlayerViewService`), that
  rejection must be removed. The `/cards` grid exclusion of deactivated players stays a
  **client-side** `.filter(p => p.active)` (or equivalent) — do not globally exclude deactivated from
  `GET /api/players`, since the grid and the by-id view have opposite needs.

### Claude's Discretion
- Exact empty-state copy/styling within the card (muted line + dimmed block per D-01), consistent with
  the existing PlayerTradingCard dark-maroon/platinum palette.
- Badge placement/styling for the "Deactivated" indicator (near the name/header), consistent with
  existing badge patterns.
- How the manager-vs-token context is detected in the shared card/detail components (prop, route, or
  auth context) — pick the cleanest fit for the existing code.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external ADRs/specs — requirements + decisions above plus the in-codebase files below.

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — CARD-01..CARD-05
- `.planning/ROADMAP.md` §"Phase 52" — goal + 4 success criteria
- `.planning/STATE.md` §"Phase 52" — ⚠ note is partly STALE (CardsPage fetch claim); verify against code

### Frontend
- `frontend/src/features/cards/CardsPage.tsx` — grid; already fetches all players + filters active (CARD-01/03); renders PlayerTradingCard per player (lines ~22, 65-67, 157-176)
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — card; stats query + `?? 0` / `—` empty handling (~107-134, 367-385); add D-01 empty-state cue + D-02/D-03 conditional badge
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — `/players/:id` route target; "Player not found." on error (~88); add badge in manager context
- `frontend/src/features/player-view/PlayerViewHeader.tsx` — header shown in player-view context (relevant to D-03/D-04 manager-vs-public)
- `frontend/src/App.tsx` — `<Route path="/players/:id" element={<PlayerDetailPage />} />` (line 41)
- `frontend/src/api/players.ts` (`playersApi.getAll`, `getById`), `frontend/src/api/playerView.ts`

### Backend
- `backend/src/main/java/com/futbold/player/PlayerService.java` — `findById` → `findOrThrow` (no active filter, ~26, 116-117); `findAll` returns all
- `backend/src/main/java/com/futbold/player/PlayerController.java` — `GET /{id}` (line 24-26)
- `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` — token auth; no active check (good — keep)
- `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` — ⚠ has NOT_FOUND throws (~35, 41); VERIFY these are id-not-found, not active-filtering that would block deactivated players (CARD-05)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **CardsPage grid + active filter** — already implements CARD-01/03; reuse as-is, add the per-card empty-state.
- **PlayerTradingCard `?? 0` / `—` handling** — empty-data already non-crashing; build the D-01 cue on top.
- **`useCanWrite` / AuthContext (Phase 50)** — likely the cleanest signal for "manager session" to gate the D-02/D-03 badge (manager vs public token view).
- **Existing badge styling** (result badges, viewer read-only badge) — analog for the "Deactivated" badge.

### Established Patterns
- TanStack Query list/detail keys: `['players']`, `['match', id]`, etc. (invalidation conventions).
- Client-side active filtering on the grid; server returns all players from `findAll`.
- Player-view (token) endpoints under `/api/player/{token}/**`; manager endpoints under `/api/players/**`.

### Integration Points
- The "Deactivated" badge straddles manager vs public contexts (D-03/D-04) — the same card/header
  component renders in both, so context detection is the key wiring.
- Backend by-id + token paths must NOT filter active; the grid must exclude deactivated — opposite
  needs on the same data, kept separate (D-05).

</code_context>

<specifics>
## Specific Ideas

- Empty-state card line: "No stats for this selection" (muted) + dimmed stat block.
- Manager deactivated indicator: a "Deactivated" badge near the player name/header.
- Public token view: unchanged from active appearance (no status wording).

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (Per-user accounts / granular permissions remain in
REQUIREMENTS.md "Future Requirements", out of scope for v3.0.)

</deferred>

---

*Phase: 52-Full-Roster Cards & Direct Player Route*
*Context gathered: 2026-06-23*
