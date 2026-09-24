# Phase 103: Trading Card Filter Consolidation - Context

**Gathered:** 2026-09-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Move the three-way stats filter's defaults (the tab plus season and tournament selection, one-time
seeding, and the "no tournaments → All Time" fallback) out of `CardsPage`, `StatsPage` and
`PlayerTradingCard` and into one shared hook. The fix has to hold when switching between players
whose data is already cached: the filter re-seeds to the new player's defaults (WR-02). This is a
refactor plus one latent-defect fix. Nothing users see changes, apart from the one `/stats`
exception in D-04.

The options list itself is **already shared**: `frontend/src/lib/statsFilterOptions.ts`
(`STATS_FILTER_OPTIONS`, D-100-06) is used by `/cards` and the card's `Select`. What is still
duplicated:
- the one-time seeding code (a `useRef` guard plus a `useEffect`), copied into all three files
- the empty-tournament fallback, in `CardsPage` and `PlayerTradingCard`
- `StatsPage`'s own inline copy of the tabs array
- `defaultTournamentSelection`, which lives in `StatsPage.tsx` and is imported by the other two

</domain>

<decisions>
## Implementation Decisions

### Consolidation shape
- **D-01:** One shared hook (working name `useStatsFilterDefaults`) owns `tab`,
  `selectedSeasons` and `selectedTournamentIds` together with their setters. It also owns the
  one-time tournament and season seeding, the empty-tournament → All Time fallback, and
  `sortedSeasons`. Inputs are roughly `{ tournaments, seasons, tournamentsSuccess, enabled?,
  resetKey? }`. `enabled` defaults to true, and the card passes `!isControlled`. `resetKey` is
  optional, and the card passes something derived from `token` + `playerId`. The hook returns the
  state and the setters. All three copies of the seeding code are deleted, not wrapped.
- **D-02:** `defaultTournamentSelection` moves out of `StatsPage.tsx` into `lib/`, beside the
  hook. That also removes the `eslint-disable react-refresh/only-export-components` it currently
  needs. Existing tests that import it from `@/features/stats/StatsPage` are updated to the new
  path.
- **D-03:** Keep the CR-01 / WR-01 fallback rule unchanged inside the hook: switch to `all-time`
  only when `tab === 'by-tournament'`, and only after the tournament query succeeds with an empty
  list. The guard is consumed whether or not the switch happens. Carry the explanatory comments
  over from the current copies. Do not reword them into something new.

### StatsPage's part
- **D-04:** `StatsPage` uses the hook in full and renders its tab bar from `STATS_FILTER_OPTIONS`.
  Its inline `tabs` array is deleted. This gives `/stats` the empty-tournament → All Time fallback,
  a **deliberate behaviour change**: a team with zero tournaments lands on All Time instead of an
  inert By Tournament. It is the only user-visible change in the phase and it matches `/cards`.
  SC-2 ("no user-visible regression") still holds for every case where tournaments exist.

### WR-02 fix mechanism
- **D-05:** Replace the true/false `seeded*` flags with a ref that records which `resetKey` the
  seeding was done for (seed when `seededFor.current !== resetKey`). There is no separate reset
  effect, so the fix does not depend on effect order. This removes the WR-02 defect class instead
  of fixing one instance of it.
- **D-06:** Reword Roadmap SC-4 (done in the same commit as this file). New wording: "switching
  to a cached player re-seeds the filter, proven by a test that fails on the pre-fix code and
  passes after (red-checked per the WR-02 todo)." The red-check still applies: temporarily revert
  to the old true/false flag version and confirm the new test fails with the expected assertion
  before trusting the green run.
- **D-07:** A `resetKey` change resets the **whole** filter state to the new player's defaults,
  and that includes `tab` going back to `by-tournament` before the fallback is re-evaluated.
  Without this, a player whose empty tournament list forced All Time would leave the next player
  (who does have tournaments) stuck on All Time. That is the CR-01 follow-on risk the WR-02 todo
  names. Callers with no `resetKey` (`CardsPage`, `StatsPage`) never reset.

### UI-SPEC step
- **D-08:** Skip `/gsd-ui-phase 103` even though the ROADMAP marks this phase `UI hint: yes`.
  Nothing users see changes (SC-2), apart from the zero-tournament edge in D-04, so a design
  contract would have nothing to specify. The next step after this file is `/gsd-plan-phase 103`.

### Claude's Discretion
- Exact hook name, file layout under `frontend/src/lib/` (or merge into `statsFilterOptions.ts`),
  and the return-object shape.
- How `resetKey` is built from `token` / `playerId` (for example a template string, or the two
  values passed separately).
- Test placement: a hook-level test via `renderHook`, component-level tests, or both. There must
  be at least one test for the cached player-switch path described in the WR-02 todo, and it must
  be red-checked.

### Folded Todos
- **`.planning/todos/pending/2026-09-21-tradingcard-guard-reset-effect-order-wr-02.md`** (WR-02,
  `resolves_phase: 103`). This todo is where CARD-24 comes from. Its fix is replaced by D-05 (no
  reset effect exists any more), but its test recipe and red-check requirement still apply: render
  `playerId={1}`, pre-seed player 2's queries into the same `QueryClient`, `rerender` with
  `playerId={2}`, then assert player 2's defaults. Close it through `close_phase_todos` or by hand
  per CLAUDE.md, since UAT phases don't auto-close todos.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and scope
- `.planning/ROADMAP.md` § Phase 103 — goal and success criteria (SC-4 reworded per D-06)
- `.planning/REQUIREMENTS.md` — CARD-23, CARD-24
- `.planning/milestones/v5.2-REQUIREMENTS.md` — the original CARD-F1 wording (the three copies of
  the seeding code)
- `.planning/todos/pending/2026-09-21-tradingcard-guard-reset-effect-order-wr-02.md` — WR-02
  mechanism, why it is currently unreachable (only via `PlayerDetailPage`'s cached-data path),
  test recipe, red-check requirement

### Prior decisions this phase must preserve
- `.planning/milestones/v5.2-phases/100-filter-defaults-roster-ordering/` — D-100-05 (the
  empty-tournament fallback), D-100-06 (`STATS_FILTER_OPTIONS`), CR-01 / WR-01 review fixes
  (`100-REVIEW.md`)

### Project rules
- `CLAUDE.md` § Testing & Verification — the frontend gate (`npm run lint && npm run test && npm
  run build`) is mandatory
- Memory note: red-check every regression test. A bare `act()` around a resolved React Query
  promise can leave the test passing against unfixed code

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/lib/statsFilterOptions.ts` — `STATS_FILTER_OPTIONS`, already the single ordered
  options list for `/cards` and the card
- `frontend/src/features/stats/StatsPage.tsx:23` — `defaultTournamentSelection` (active
  tournament, else the first one) → moves to `lib/` (D-02)
- `PlayerTradingCard.test.tsx` — existing `renderCard` helper, and the `queryKeys.players.*`
  query-key shapes needed for cache pre-seeding

### Established Patterns
- Season default = newest season (`sortedSeasons[0]`, sorted by `localeCompare`, descending).
  Tournament default = the active tournament, else the first one. Initial tab = `by-tournament`
- The card is **controlled** on `/cards` (`controlledTab` / `controlledSeasons` /
  `controlledTournamentIds`, plus `key={player.id}`), so there the hook must be off
  (`enabled: false`) and its queries stay `enabled: !isControlled`
- The card is **uncontrolled** only on `PlayerDetailPage.tsx:211,252`. That is the only place
  WR-02 can happen: a `:id` change with cached `statsQuery.data` does not remount the card

### Integration Points
- `frontend/src/features/cards/CardsPage.tsx` — seeding blocks around lines 48–80, tab bar at 115
- `frontend/src/features/stats/StatsPage.tsx` — seeding at 52–66, inline `tabs` at 104
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — seed effects 169–210, reset
  effect 216–220, `Select` at 297

</code_context>

<specifics>
## Specific Ideas

- The filter order and default selection on `/cards`, `/stats` and `/players/:id` must be
  re-verified unchanged after the refactor (SC-2). The zero-tournament `/stats` case in D-04 is the
  one expected difference.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core tooling monitor, out
  of scope per REQUIREMENTS.md
- `2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` — tooling monitor, out of scope
- `2026-09-22-playerform-dialog-remains-mounted-after-close.md` — belongs to Phase 104 (ROST-12)

</deferred>

---

*Phase: 103-trading-card-filter-consolidation*
*Context gathered: 2026-09-22*
