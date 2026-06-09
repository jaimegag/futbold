# Phase 41: Card React Implementation - Context

**Gathered:** 2026-06-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Port the approved Phase 40 card design into `PlayerTradingCard.tsx`. This phase delivers:
1. Background image wired via `VITE_CARD_TEMPLATE_URL` (full-card bleed, fallback radial gradient)
2. SVG wave divider removed; frosted-glass stats panel installed
3. Palette updated: yellow-gold → platinum silver (`#b8b8c8`), red gradient → dark maroon layers
4. Text shadow on player name and jersey number
5. Card works correctly in all three consumers: `/players/:id` (self-managed), `/cards` grid (controlled), `/players/:id?token=xxx` (external token)

No backend changes. No new routes. No filter bar restyling. No new npm packages.

</domain>

<decisions>
## Implementation Decisions

### Card Shell Architecture
- **D-01:** Full structural rewrite — replace the current single gradient div with a 3-layer absolute-position stack: Layer 0 (bg image or fallback gradient, z:0), Layer 1 (gradient overlay, z:1, image state only), Layer 2 (content flex column, z:2). Match the sketch HTML structure in `trading-card-design.md` exactly.
- **D-02:** No overlay gradient in fallback state — when `VITE_CARD_TEMPLATE_URL` is not set, render Layer 0 (fallback gradient) and Layer 2 (content) only. Layer 1 (overlay) is conditionally rendered only when the image is set. The fallback gradient provides its own depth and the overlay would double-darken.
- **D-03:** Wire `VITE_CARD_TEMPLATE_URL` via JS conditional at component level — `const cardBgUrl = import.meta.env.VITE_CARD_TEMPLATE_URL as string | undefined;`. Same pattern as existing `VITE_TEAM_LOGO_URL`. Background state (image vs. fallback) is determined once at the component top.

### Card Dimensions
- **D-04:** Fixed `357px × 476px` — matches the approved mockup exactly and stays consistent across all consumer contexts. Remove `aspect-[3/4]` and `max-w-[357px]`. Use explicit width and height on the card shell div.
- **D-05:** CardsPage grid cells are already `357px` wide per the `grid-layout.md` sketch finding — no CardsPage layout changes needed for card sizing. The fixed card width matches the grid cell width exactly.

### Loading/Fetching State
- **D-06:** When `isFetching && !isLoading`, dim only the frosted stats panel div (`opacity-50`) — not the entire card. The background image and name block remain fully visible. This signals stat re-fetching without darkening the card background.

### Filter Bar
- **D-07:** Filter bar (Select dropdowns for All Time / By Season / By Tournament) keeps default shadcn styling — out of CARD-11 through CARD-14 scope. No changes to the Select components above the card.

### Locked Design Values (from Phase 40 / sketch findings — not re-discussed)
All palette, CSS, and visual decisions below are locked via sketch findings and carry forward:
- **Accent color:** `#b8b8c8` (cool platinum silver) — replaces yellow-gold `rgb(234,179,8)` entirely
- **Card border:** `4px solid #b8b8c8`
- **Card border-radius:** `16px`
- **Card box-shadow:** `0 20px 50px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5)`
- **Fallback bg:** `radial-gradient(circle at 40% 32%, #8b1c1c 0%, #560d0d 36%, #2d0606 66%, #0d0101 100%)` + crosshatch repeating gradients
- **Overlay gradient:** `linear-gradient(to top, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0) 62%)`
- **Name block bg:** `rgba(69,10,10,0.65)`, border-radius `12px`, margin-bottom `8px`
- **Player name:** `font-size: 20px; font-weight: 700; text-shadow: 0 1px 8px rgba(0,0,0,0.85)` — long names (>24 chars): `white-space: normal; word-break: break-word; font-size: 15px`
- **Jersey number:** `font-size: 19px; font-weight: 900; color: #b8b8c8; text-shadow: 0 1px 8px rgba(0,0,0,0.8)`
- **Stats panel:** `background: rgba(0,0,0,0.25); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-radius: 12px; border-top: 1px solid rgba(184,184,200,0.12)`
- **Stat box border:** `2px solid #b8b8c8`, border-radius `10px`, padding `9px 14px`, min-width `56px`
- **Stat value:** `font-size: 25px; font-weight: 800; color: #fff` — 3+ digit values: `font-size: 19px`
- **Stat label:** `font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #b8b8c8`
- **SVG icon stroke:** `#b8b8c8` (replaces `rgb(234,179,8)`)
- **Position badges:** 3-tier system — primary (`#8b1c1c` bg, `#b8b8c8` text, 17px), secondary (`rgba(184,184,200,0.18)` bg, `#b8b8c8` text, 14px), tertiary (`rgba(255,255,255,0.07)` bg, `rgba(255,255,255,0.4)` text, 14px)
- **Badge cap:** Hard cap at 4 — sort by percentage descending, take top 4 (`slice(0, 4)`)
- **Photo zone border:** `2px solid rgba(184,184,200,0.45)` — replaces `border-red-300`
- **Photo initials fallback bg:** `linear-gradient(140deg, #7f1d1d 0%, #3a0808 100%)` — replaces `PALETTE[player.id % PALETTE.length]` Tailwind class

### Claude's Discretion
- CSS implementation choice per property: use Tailwind arbitrary values where idiomatic (`backdrop-blur-[10px]`), inline styles where Tailwind doesn't map cleanly (text-shadow, exact rgba values not in Tailwind scale)
- Exact Tailwind class names for the new shell divs — follow the sketch HTML structure's semantic intent, not exact class names
- How to handle `overflow: hidden` on the outer card to clip the absolutely-positioned background layers

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design Contract (primary reference)
- `.claude/skills/sketch-findings-futbold/SKILL.md` — master design overview; theme CSS vars; all reference file index
- `.claude/skills/sketch-findings-futbold/references/trading-card-design.md` — complete palette, layer structure, CSS patterns, HTML structure, "what to avoid"
- `.claude/skills/sketch-findings-futbold/references/implementation-constraints.md` — badge cap (4), name overflow rules, 3-digit stat font reduction, fixed 476px height rule
- `.claude/skills/sketch-findings-futbold/references/photo-zone.md` — photo zone 176×176px, platinum border, initials fallback
- `.claude/skills/sketch-findings-futbold/sources/themes/default.css` — canonical CSS variable values

### Component Being Rewritten
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — current implementation; executor must read before touching

### Consumers (read to verify no regressions)
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — renders card in self-managed mode (no controlledTab) and external token mode (token prop); public `?token=xxx` access handled here
- `frontend/src/features/cards/CardsPage.tsx` — renders cards in controlled mode (controlledTab='all-time'/'by-season'/'by-tournament')

### Requirements
- `.planning/REQUIREMENTS.md` — CARD-11 through CARD-14 (the acceptance criteria for this phase)
- `.planning/ROADMAP.md` — Phase 41 success criteria

### Phase 40 Artifacts (context for decisions made)
- `.planning/phases/40-card-design-exploration/40-CONTEXT.md` — original design decisions (D-01 through D-12)
- `mockup/card-design-phase40.html` — the approved two-state HTML mockup; ground truth for visual reference

</canonical_refs>

<code_context>
## Existing Code Insights

### Component Structure (current, being rewritten)
- `PlayerTradingCard.tsx` is ~307 lines; exports one named function component
- Props interface includes: `playerId`, `player` (id/name/jerseyNumber/photoUrl), `token?`, `controlledTab?`, `controlledSeason?`, `controlledTournamentId?`
- `isControlled = controlledTab !== undefined` drives two rendering modes
- Stats fetching via TanStack Query — `queryKey` includes token and filter params
- `isFetching && !isLoading` already computed for loading state dimming

### Established Patterns
- Env vars read at component top: `const teamLogoUrl = import.meta.env.VITE_TEAM_LOGO_URL` — same pattern for `VITE_CARD_TEMPLATE_URL`
- Inline styles used for exact color values that don't map to Tailwind tokens
- SVG icons inline in JSX (no external icon library for card icons)
- `PALETTE` and `initials` imported from `PlayerAvatar` for avatar fallback — `PALETTE[player.id % PALETTE.length]` for non-table contexts per CLAUDE.md

### Integration Points
- `PlayerDetailPage.tsx` passes `token` prop for external users; card uses it in query key and fetcher selection
- `CardsPage.tsx` passes `controlledTab`, `controlledSeason`, `controlledTournamentId` — card hides its own filter row
- No backend changes needed — stat API endpoints unchanged

</code_context>

<specifics>
## Specific Ideas

- Full structural rewrite preferred — match the 3-layer HTML structure from `trading-card-design.md` exactly so the approved mockup CSS maps directly to JSX
- The `isControlled` distinction only affects the filter row visibility and query behavior — the card visual itself is identical in all three consumer contexts (same fixed 357×476px, same palette, same layers)
- Phase 40 mockup at `mockup/card-design-phase40.html` is the visual ground truth — if in doubt about a CSS value, check the mockup file

</specifics>

<deferred>
## Deferred Ideas

- Filter bar dark/platinum restyling — user confirmed out of scope for this phase; could be a future UX polish task
- CARD-16 through CARD-19 (gradient border, 3D hover tilt, nameplate zone, foil shimmer) — explicitly deferred in REQUIREMENTS.md as Post-MVP

</deferred>

---

*Phase: 41-card-react-implementation*
*Context gathered: 2026-06-07*
