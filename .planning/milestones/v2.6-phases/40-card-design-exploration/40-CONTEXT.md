# Phase 40: Card Design Exploration - Context

**Gathered:** 2026-06-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Build a self-contained throwaway HTML mockup that validates the new trading card visual direction. The mockup demonstrates the new color palette (dark maroon + silver), full-card background image bleed with overlay, frosted-glass stats panel, and no SVG wave — rendered in two side-by-side states (image present / fallback gradient). Design must be human-approved before Phase 41 touches any React code.

</domain>

<decisions>
## Implementation Decisions

### Color Palette
- **D-01:** Dark-base stays in the maroon family — keep close to the current `#450a0a`/`rgb(69,10,10)` base rather than switching to navy or charcoal. Modernize the shade but preserve the red/maroon identity.
- **D-02:** Accent color switches from yellow-gold (`rgb(234,179,8)`) to silver/platinum — used on stat borders, stat labels, jersey number, and any metallic-feel elements.
- **D-03:** Card border: 4px solid silver/platinum (replaces current `border-red-900`). Creates a metallic frame effect against the dark maroon body.
- **D-04 (provisional):** All three palette decisions above are STARTING DIRECTIONS for the mockup, not locked. User explicitly noted these must be confirmed after seeing the rendered mockup.

### Background Image Treatment
- **D-05:** Background image placement: full card bleed — `VITE_CARD_TEMPLATE_URL` covers the entire 3/4 card as a CSS `background-image`.
- **D-06:** Readability overlay: dark gradient on the bottom half — `linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)` layered over the image. Keeps the image visible at the top while darkening the stats/name area. This is provisional — user noted they want to see it before confirming.
- **D-07:** Fallback (no image): dark maroon radial gradient — lighter maroon at center fading to near-black maroon at edges. User was uncertain between gradient options; radial was selected as the starting point.
- **D-08:** Mockup presentation: two cards side by side — left card shows image-present state, right card shows fallback-gradient state. Enables direct comparison during approval review.

### Panel Layout (wave removal)
- **D-09:** The SVG wave is removed with no replacement divider. Layout becomes: photo zone (top) → name/positions block → small gap → frosted stats panel (bottom).
- **D-10:** Panel scope: frosted-glass treatment applies to the stats section only (bottom panel). The name + positions block remains a separate distinct zone — they do NOT merge into one unified panel.
- **D-11:** Spacing: small gap/margin between the name/positions block and the frosted stats panel, allowing the background image to peek through slightly and keeping the two zones visually distinct.
- **D-12:** Frosted stats panel opacity: medium — `rgba(0,0,0,0.4)` background with `backdrop-blur` (e.g. `backdrop-filter: blur(8px)`). Balanced between legibility and showing the background through the panel.

### Claude's Discretion
- Specific maroon shade values (exact hex for dark-base, exact silver/platinum hex for accent)
- Exact backdrop-blur pixel value (8px, 12px, etc.) — pick what looks best
- Name/positions block background — can apply a matching `rgba(dark,0.5)` or keep it as a semi-transparent maroon; Claude picks the most cohesive treatment
- Exact gap size between name block and stats panel
- Position badges tint colors — adjust to fit silver + dark maroon palette (current uses warm amber/cream for secondary badges)
- Whether to add rounded corners to the frosted stats panel
- Text shadow values for name and jersey number (CARD-14 requires them, values at Claude's discretion)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Existing Component (being redesigned)
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — current card implementation; the mockup must cover all visual zones this component renders (header with team logo + jersey number, photo circle, name/positions block, stats section with GLS/AST/GP)

### Requirements
- `.planning/REQUIREMENTS.md` — CARD-11 through CARD-15 define the acceptance criteria for the card redesign; CARD-15 is this phase's requirement (mockup + approval)
- `.planning/ROADMAP.md` — Phase 40 success criteria (three conditions: self-contained HTML, user-approved, demonstrates image-present and fallback states)

### Related Consumer
- `frontend/src/features/cards/CardsPage.tsx` — the `/cards` grid that renders cards in `isControlled` mode; the mockup should visually represent how the card looks in grid context (smaller, no filter row)

</canonical_refs>

<code_context>
## Existing Code Insights

### Current Card Structure (zones top to bottom)
1. **Header zone:** team logo (upper-left circle), jersey number (upper-right), photo (176px rounded-xl, centered)
2. **Name/positions block:** `rgb(69,10,10)` dark panel — player name (text-[21px] font-bold), position badges (primary/secondary/tertiary tier system)
3. **Wave:** SVG `<path>` that transitions from card bg to the stats bg color — BEING REMOVED
4. **Stats section:** `rgb(69,10,10)` panel — three stat boxes (GLS, AST, GP) with yellow (`rgb(234,179,8)`) icon/border/label, white stat numbers

### Established Patterns
- Card aspect ratio: `aspect-[3/4]` — must be preserved in the mockup
- Max-width cap: `max-w-[357px]` in self-managed mode — reference dimensions for the mockup
- Position badge tier system: primary (larger, vivid), secondary (warm cream), tertiary (muted) — adjust colors to new palette but keep the tier structure
- `PALETTE[player.id % PALETTE.length]` for avatar bg fallback — the photo circle initials fallback; mockup can use a placeholder color

### Integration Points
- The mockup is throwaway HTML — no React, no Tailwind, no npm. Pure CSS + HTML only.
- Phase 41 will port the approved mockup decisions into `PlayerTradingCard.tsx`

</code_context>

<specifics>
## Specific Ideas

- User wants the design to stay in the **maroon/red identity** — not a full rebrand to navy or charcoal, just a modernization of the existing palette
- Side-by-side cards in the mockup: label each clearly ("With background image" / "Fallback: no image") so the approval review is unambiguous
- The frosted stats panel should have visible `backdrop-filter: blur` — this is a key aesthetic requirement, not just a readability trick
- User was genuinely uncertain about the fallback gradient options (couldn't visualize the difference between radial vs linear before seeing it) — the mockup should make this obvious so the final call is easy

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 40-Card Design Exploration*
*Context gathered: 2026-06-06*
