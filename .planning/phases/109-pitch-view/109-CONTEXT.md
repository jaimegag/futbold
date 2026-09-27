# Phase 109: Pitch View - Context

**Gathered:** 2026-09-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Every player page — manager, session-viewer (manager layout, `useCanWrite()` false) and token
(`/players/{id}?token=`) — replaces its Stats/Card toggle with a Stats / Card / Pitch control. Pitch
renders that one player's position minutes on the pitch graphic `/stats` uses. One shared
By Tournament / By Season / All Time filter, rendered once at page level, drives **all three** views
(Stats included — folded in during discussion as VIEW-15). Pitch shows explicit messages for
"no minutes" and "nothing selected". Frontend-only: no backend, schema or endpoint change; V16 stays
free.

</domain>

<decisions>
## Implementation Decisions

### Shared filter
- **D-01:** One filter selection shared by Stats, Card and Pitch. Switching views preserves the
  user's pick, so the three views always describe the same games. Filter state is lifted out of
  `PlayerTradingCard` to `PlayerDetailPage` via the existing `useStatsFilterDefaults` hook
  (with a `resetKey` of the player/token context, as the card uses today), and the card is driven
  through its existing `controlledTab` / `controlledSeasons` / `controlledTournamentIds` props.
  This satisfies SC-2 ("opens on the same default the Card uses") by construction — there is only
  one default.
- **D-02:** The filter control is visually identical to the card's current row — the
  `STATS_FILTER_OPTIONS` `Select` plus the Season / Tournament `MultiSelectDropdown`, max 357px,
  centered. Not the `/stats` segmented tab bar.
- **D-03:** The filter row renders **once**, at page level, directly under the Stats/Card/Pitch
  toggle, in both the manager and token layouts. The card no longer draws its own row on this page
  (it already hides it when controlled). The card image export is unaffected — the filter row was
  never inside `cardRef`.
- **D-04 (scope addition, user-approved):** The Stats view is filtered too. `StatsTab` renders from
  the same filtered stats response Card and Pitch use (`getStats(token, params)` /
  `getManagerStats(id, params)` return the same `StatsResponse` type `StatsTab` already takes).
  The page's existing unfiltered `statsQuery` keeps its job as the header/loading/error gate.
  Recorded as new requirement **VIEW-15** in REQUIREMENTS.md and as ROADMAP SC-5.
- **D-05:** Token viewers keep using the public token endpoints for filter options and stats (the
  card's current D-03 split: `playerViewApi.getSeasons/getTournaments(token)` vs the manager
  endpoints) — changing the filter must never bounce a token viewer to login (SC-3).

### Pitch rendering
- **D-06:** Single pitch capped at **357px** wide, centered — the trading card's footprint, so
  switching Card ↔ Pitch doesn't jump the layout. Shrinks on narrower viewports.
- **D-07:** Drop the `/stats` pitch card's player-name line (the page heading already names the
  player). **Keep** the top-position summary line (e.g. `CM · 62%`, or with minutes in `% + min`
  mode).
- **D-08:** Include the `%` / `% + min` value-mode switch, same segmented control as `/stats`.
- **D-09:** Reuse `PitchView`'s rendering (coordinates, group colours, `DOT_ALPHA`, desktop sizing
  and the viewport-gated phone sizing from STAT-17) rather than re-implementing it. `/stats`'s
  existing behavior and markup must stay unchanged.

### Empty, selection and loading states
- **D-10:** Filter valid but zero position minutes → a muted message **in place of** the pitch
  (e.g. "No position minutes for this selection."), same width as the pitch. No empty/dot-less
  pitch outline (SC-4).
- **D-11:** Nothing selected (multi-select cleared) is a **distinct** state from no-data: a prompt
  such as "Select a tournament to see positions." / "Select a season…". No fetch fires (mirrors the
  card's `isEmptySelection`). Stats shows `—` values in this state, as the Card does.
- **D-12:** While a filter change is loading, keep showing the previous result (optionally dimmed)
  until the new data arrives, then swap — no spinner flash. Applies to Pitch and Stats.

### Default view & process
- **D-13:** Card remains the default view; the chosen view is not persisted (plain component state,
  no `?view=` URL param). Toggle order is Stats / Card / Pitch.
- **D-14:** No `/gsd-ui-phase 109` / UI-SPEC.md. The ROADMAP's `UI hint: yes` is deliberately
  waived: D-01…D-13 fix the visual contract using existing components. Route discuss → plan with
  `--skip-ui` (same as Phase 108 D-12).
- **D-15:** Real-browser verification at 360px and 390px for the Pitch view (dot labels legible,
  no horizontal scroll, filter row fits) and at desktop width — jsdom cannot observe layout
  (CLAUDE.md "UI Components"). Regression tests for the shared filter must be red-checked against
  the pre-change page before being trusted.

### Claude's Discretion
- How `PitchView`'s single-card rendering is extracted/exported for reuse (e.g. a
  `SinglePlayerPitch` component, or exporting the per-card body) and how the card's
  `PositionMinute[]` is adapted to `PlayerPositionBreakdown` — as long as `/stats` is unchanged.
- Whether Stats/Pitch share the card's `queryKeys.players.cardStats(...)` cache entry or the page
  issues one filtered query and passes data down — prefer whichever avoids duplicate fetches.
- Placement of the `%` / `% + min` switch within the 357px column, and exact empty-state copy.
- How Stats renders the zero-data (valid filter, no appearances) case — real zeros are truthful;
  mirror the card's muted "no stats" treatment if it reads better.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — keyword-only match
  (gsd/phase); tooling monitor, explicitly out of scope in REQUIREMENTS.md.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope
- `.planning/ROADMAP.md` §"Phase 109: Pitch View" — goal and success criteria (SC-5 added for VIEW-15)
- `.planning/REQUIREMENTS.md` — VIEW-12, VIEW-13, VIEW-14, VIEW-15

### Pitch design
- `.claude/skills/sketch-findings-futbold/references/stats-position-view.md` — pitch coordinates, per-row scaling, dot sizing, "What to Avoid" (never unlabelled dots, no stacked bars)
- `.claude/skills/sketch-findings-futbold/references/public-player-page.md` — token player page design notes
- `.claude/skills/sketch-findings-futbold/references/trading-card-design.md` — 357×476 card footprint the pitch width matches

### Prior phase decisions
- `.planning/phases/108-token-view-header/108-CONTEXT.md` — token header layout (not touched here); D-12 UI-SPEC waiver precedent
- `.planning/milestones/` v5.1 Phase 98 artifacts (STAT-17, D-98-06..09) — phone pitch sizing, viewport gating

### Project rules
- `CLAUDE.md` §"UI Components" — truncate/flex traps, real-browser proof for layout
- `CLAUDE.md` §"Testing & Verification" — frontend gate: `npm run lint && npm run test && npm run build`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/stats/PositionBreakdownTable.tsx` — `PitchView` (not exported; takes `PlayerPositionBreakdown[]`), `PITCH` coordinates, `dotFill`/`DOT_ALPHA`, `phonePitchSizing`, `useIsPhoneViewport`, segmented-button classes.
- `frontend/src/lib/statsFilterOptions.ts` — `STATS_FILTER_OPTIONS`, `defaultTournamentSelection()`, `useStatsFilterDefaults({ tournaments, seasons, tournamentsSuccess, enabled, resetKey })`.
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — filter-row markup (lines ~250–285), token/manager option queries, `isEmptySelection`, `filterParams`, `cardStats` query, controlled props.
- `frontend/src/features/player-view/StatsTab.tsx` — takes a `StatsResponse`; renders totals, Preferred Positions, `PositionBars`.
- `frontend/src/components/ui/multi-select-dropdown.tsx`, shadcn `Select`, `Tabs`.

### Established Patterns
- Controlled vs uncontrolled card: `controlledTab !== undefined` hides the card's own filter row and disables its option queries (used by `/cards` grid).
- Filter `resetKey` of `${token ?? 'manager'}:${playerId}` re-seeds defaults when the player context changes.
- Token viewers hit `/api/player-view/...` token endpoints; managers the session endpoints.

### Integration Points
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — `activeView` state (`'stats' | 'card'` → add `'pitch'`), `viewControls` cluster shared by both layouts, the two `activeView === 'card' ? … : <StatsTab/>` branches.
- `frontend/src/lib/queryKeys.ts` — `players.cardStats(...)` key.
- Tests: `PlayerDetailPage.test.tsx`, `PlayerTradingCard.test.tsx`, `PositionBreakdownTable` tests.

</code_context>

<specifics>
## Specific Ideas

- The pitch should read as "the same graphic as `/stats`", just alone and at card width.
- Example summary line: `CM · 62%`; example empty copy: "No position minutes for this selection."

</specifics>

<deferred>
## Deferred Ideas

None — the one out-of-scope idea raised (filtering the Stats view) was folded in as VIEW-15 at the
user's direction rather than deferred.

</deferred>

---

*Phase: 109-pitch-view*
*Context gathered: 2026-09-26*
