# Phase 108: Token View Header - Context

**Gathered:** 2026-09-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Rework the shared token-mode header (`frontend/src/features/player-view/PlayerViewHeader.tsx`) so
a token viewer sees the player's identity as the prominent heading (name at h1 weight, muted
jersey beneath), and the nav control moves off the team-name row onto the player row so the team
name has the full header width and is never clipped. Frontend-only; no backend, no schema, no new
route. Covers VIEW-10 and VIEW-11.

Because `PlayerViewHeader` is shared, the change lands on **all three** token-mode pages:
`/players/{id}?token=` (`PlayerDetailPage`), `/tournaments?token=` (`TournamentPage`) and
`/tournaments/{id}?token=` (`TournamentDetailPage`). The manager layout and the session-viewer
layout (both inside `PlayerDetailPage`'s manager branch, which renders `AppNav` + its own `<h1>`)
are out of scope and must be visually unchanged.

</domain>

<decisions>
## Implementation Decisions

### Tournament-page headers
- **D-01:** The new prominent player row renders on every token page, not only `/players/{id}?token=`. One header layout, no "old style" variant.
- **D-02:** Heading semantics differ by page. On `/players/{id}?token=` the player name is an `<h1>`. On the two tournament pages the name keeps the same visual weight but is **not** an `<h1>` element (e.g. `<p>`/`<div>`), because those pages already render their own `<h1>` (PageShell's "Tournaments" title; TournamentDetailPage's tournament-name heading). Exactly one `<h1>` per page.
- **D-03:** The `navLink` slot always renders on the player row (right side), for both emphases — the `Tournaments` button (`emphasis: 'button'`) and the `← My Card` link. The team-name row never carries a nav control on any token page.

### Player row layout
- **D-04:** Player name matches the manager layout's heading weight: `text-lg font-semibold` (`PlayerDetailPage.tsx:180`).
- **D-05:** A long player name **wraps** to additional lines; it is never truncated. The nav control keeps its width (`shrink-0`) and the name block takes `min-w-0 flex-1`.
- **D-06:** Jersey shown beneath the name as muted `#N` — `text-sm text-muted-foreground`, identical to `PlayerDetailPage.tsx:181`. The old `#N — Name` line is removed.
- **D-07:** Row order is photo (if present, existing `h-12 w-12 rounded-full`) → name/jersey block → nav control, vertically centered (`items-center`), mirroring the manager layout's Edit/Get Link row.

### Team-name row
- **D-08:** Team name keeps `font-semibold text-lg`. The only change is removing `truncate` so it wraps to a second line when it doesn't fit — full width of the header, no ellipsis at any width.
- **D-09:** Logo stays vertically centered against a wrapped team name (keep `items-center`).

### Browser proof & tests
- **D-10:** The 360px and 390px real-browser pass proves **two** team names: the configured one (CLAUDE.md cites `Riverbend FC`) and a deliberately long stress name (40+ chars) supplied as a one-shot `VITE_TEAM_NAME='…' npm run dev` prefix — never by editing `.env.local`, never an exported shell var. Each must display in full, wrapping if needed, with no ellipsis. Also confirm a long player name wraps on the player row, and that the manager/session-viewer layouts are unchanged.
- **D-11:** jsdom tests use negative + role assertions: (a) no element in the team row carries `truncate`/`text-ellipsis`; (b) the name is `getByRole('heading', { level: 1 })` on the `/players` token view and is **not** an h1 on the two tournament token pages; (c) the nav control is inside the player row, not the team row. Each assertion is red-checked against the pre-change header before being trusted (see memory note on red-checking regressions).
- **D-12:** No separate `/gsd-ui-phase 108` / UI-SPEC.md. The ROADMAP's `UI hint: yes` is deliberately waived: D-01…D-09 fully fix the visual contract for this single-component change. Route discuss → plan.

### Claude's Discretion
- How D-02's per-page heading element is expressed in the component API (e.g. a `headingLevel`/`as` prop or a boolean) — the planner picks; the default should be whatever keeps the call sites simplest.
- Vertical spacing/padding between the team row and player row, as long as the header stays compact at 360px.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & scope
- `.planning/REQUIREMENTS.md` — VIEW-10, VIEW-11 (this phase); Out of Scope table (no backend change)
- `.planning/ROADMAP.md` §"Phase 108: Token View Header" — the four success criteria

### Truncation / flex rules
- `CLAUDE.md` §"UI Components" — `truncate` inert on `<button>` and on flex containers; check computed `display`; prove in a real browser (Tailwind-CDN scratch page or the live app); assert the negative
- `CLAUDE.md` §"UI Components" → "Shell env BEATS `.env.local`" — one-shot `VITE_TEAM_NAME` prefix rule used by D-10

### Code
- `frontend/src/features/player-view/PlayerViewHeader.tsx` — the component being reworked (93-01 D-14 `navLink` slot)
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — manager layout heading (lines ~170–185) as the visual reference; token layout call site (~243)
- `frontend/src/features/tournament/TournamentPage.tsx` (~187) and `frontend/src/features/tournament/TournamentDetailPage.tsx` (~165) — the other two call sites (`← My Card`)
- `frontend/src/components/layout/PageShell.tsx` — renders the page `<h1>` on TournamentPage (reason for D-02)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerViewHeader` `navLink` discriminated slot (`emphasis: 'button' | 'link'`) — keep it; only its placement moves.
- `buildTokenHref` (`frontend/src/lib/playerViewLinks.ts`) — call sites already use it; unchanged.
- shadcn `Button asChild variant="outline" size="sm"` for the Tournaments control — unchanged.

### Established Patterns
- Manager/viewer identity block: photo + `<h1 text-lg font-semibold>` + muted `#N`, `flex items-center gap-3`, actions on the right.
- Truncation classes, when used at all, live on an inner `<span className="truncate block min-w-0">` — this phase removes truncation from the team name entirely instead.

### Integration Points
- Tests touching the header: `frontend/src/features/player-detail/PlayerDetailPage.test.tsx`, `frontend/src/features/tournament/TournamentPage.test.tsx`, `frontend/src/features/tournament/TournamentDetailPage.test.tsx` — any assertion on the old `#N — Name` text must be updated.
- Frontend gate per CLAUDE.md: `npm run lint && npm run test` and `npm run build`.

</code_context>

<specifics>
## Specific Ideas

- The token header should read as: brand bar (logo + full team name) on top, then the player's identity row that looks like the manager layout's heading block, with the one nav control on its right.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (gsd-core defect 2) — keyword-only match; explicitly Out of Scope in REQUIREMENTS.md and monitor-only by operator decision.

</deferred>

---

*Phase: 108-token-view-header*
*Context gathered: 2026-09-26*
