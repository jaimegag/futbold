# Phase 34: Trading Card Sizing - Context

**Gathered:** 2026-05-03
**Status:** Ready for planning

<domain>
## Phase Boundary

Resize the trading card for a more impactful visual — larger player photo (w-44 h-44 square) and a bigger stats section (icons, numbers, labels) that fills the wasted vertical space currently sitting between the position badges and the stats row. Card dimensions stay fixed: `aspect-[3/4]`, `max-w-[357px]`. Single component change: `PlayerTradingCard.tsx`.

</domain>

<decisions>
## Implementation Decisions

### Photo Area
- **D-01:** Increase photo from `w-36 h-36` (144px) to `w-44 h-44` (176px). Keep `rounded-xl` shape and `border-2 border-red-300 mt-4 flex-shrink-0`.
- **D-02:** Photo stays square — portrait rectangle shape was considered and rejected.

### Card Dimensions
- **D-03:** Keep `aspect-[3/4]` and `max-w-[357px]` unchanged. No changes to card proportions or max width. The goal is to use existing wasted space, not grow the card.

### Stats Section
- **D-04:** Use fixed bigger sizes — not flex-grow. Target: icons **20×20px** (was 13×13), numbers **`text-3xl`** (30px, was `text-xl` 20px), labels **`text-sm`** (14px, was `text-xs` 12px).
- **D-05:** Increase stat box padding to give the larger numbers more breathing room (e.g., `py-3` or `py-4`, was `py-1.5`).
- **D-06:** The wave SVG and stats section stay at `mt-auto` — the wasted space between badges and wave is naturally consumed as the stats section grows taller.

### Claude's Discretion
- Exact stat box padding and `min-w` values can be tuned visually as long as D-04 size targets are hit and the stats don't overflow.
- Icon SVG viewBox dimensions can be scaled proportionally (20×20 SVG preserveAspectRatio).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Component Under Change
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — sole file to modify; contains all photo, info block, wave, and stats markup

### Pages That Render the Card
- `frontend/src/features/cards/CardsPage.tsx` — grid mode (controlled); wraps card in `mx-auto w-full max-w-[357px]`; no changes needed here
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — detail page (uncontrolled); renders card with its own tab selector above it; no changes needed here

### Requirements
- `.planning/REQUIREMENTS.md` §CARD-09 — "Trading card displays a larger player photo (taller image area, aspect ratio preserved)"
- `.planning/REQUIREMENTS.md` §CARD-10 — "Trading card stats section uses larger icons, numbers, and labels to fill the bottom of the card"

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerTradingCard.tsx:173` — photo `<div>`: `w-36 h-36 rounded-xl overflow-hidden border-2 border-red-300 mt-4 flex-shrink-0` → change `w-36 h-36` to `w-44 h-44`
- `PlayerTradingCard.tsx:258–298` — stats section: icons use inline `<svg width="13" height="13">` → change to `width="20" height="20"`; numbers use `text-xl` → change to `text-3xl`; labels use `text-xs` → change to `text-sm`
- `PlayerTradingCard.tsx:291` — stat box: `px-4 py-1.5 gap-0.5 min-w-[54px]` → increase `py-1.5` to `py-3` or `py-4`

### Established Patterns
- Card uses `aspect-[3/4] flex flex-col` — `mt-auto` on the stats wrapper pushes stats to the card bottom; wasted slack between badges and wave is currently ~80–100px depending on player data
- Stats are a 3-item horizontal flex row (`flex justify-around px-2 py-3`) — layout doesn't change, only the sizes inside each stat item
- Both card modes (controlled grid / uncontrolled detail) render the same stats markup — one change fixes both pages

### Integration Points
- Photo fallback (initials) uses `text-2xl` — may want to increase to `text-3xl` to match the larger avatar circle
- Logo (`h-14 w-14`) and jersey number (`text-lg`) in the photo header are not scoped to this phase — leave unchanged

</code_context>

<specifics>
## Specific Ideas

- User explicitly rejected aspect ratio change: "keep current ratio and max width — this phase is about using wasted space below the badges."
- Portrait rectangle photo was considered and rejected in favor of a bigger square.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 34-Trading Card Sizing*
*Context gathered: 2026-05-03*
