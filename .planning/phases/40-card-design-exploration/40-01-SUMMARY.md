---
phase: 40-card-design-exploration
plan: 01
subsystem: ui
tags: [html, css, mockup, trading-card, design-exploration, platinum-silver, maroon]

# Dependency graph
requires:
  - phase: 35-player-trading-card-fixes
    provides: PlayerTradingCard.tsx — the live React component whose zones this mockup mirrors
provides:
  - "mockup/card-design-phase40.html — self-contained two-state card mockup (image + fallback)"
  - "Approved visual direction for Phase 41 React port: dark maroon #450a0a + platinum silver #b8b8c8 palette (D-01, D-02, D-03)"
  - "Locked CSS values: overlay rgba(0,0,0,0.64), fallback radial-gradient, frosted panel rgba(0,0,0,0.25)+blur(10px)"
affects: [41-card-design-implementation]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Three-layer z-index card stack: bg (z:0) / legibility overlay (z:1, image-only) / content (z:2)"
    - "Frosted stats panel: backdrop-filter blur(10px) + rgba(0,0,0,0.25) — opacity max 0.25"
    - "Name block: rgba(69,10,10,0.65) semi-transparent so image bleeds through"
    - "Stadium background simulation via multi-layer CSS gradients (no external image URL dependency)"

key-files:
  created:
    - mockup/card-design-phase40.html
  modified: []

key-decisions:
  - "D-01: Dark maroon #450a0a identity preserved and modernized — confirmed in mockup"
  - "D-02: Yellow-gold rgb(234,179,8) fully replaced by platinum silver #b8b8c8 — confirmed in mockup"
  - "D-03: 4px solid #b8b8c8 card border — confirmed in mockup"
  - "D-05: Full-bleed CSS background-image (simulated by STADIUM_BG gradient) — confirmed in mockup"
  - "D-06: Bottom-up legibility overlay linear-gradient(to top, rgba(0,0,0,0.64)…) on image state only — awaiting user approval"
  - "D-07: Radial fallback gradient radial-gradient(circle at 40% 32%, #8b1c1c…) + crosshatch — awaiting user approval"
  - "D-08: Two-up comparison layout with 'With background image' / 'Fallback: no image' labels — confirmed in mockup"
  - "D-09: SVG wave divider removed; stats panel follows name block directly — confirmed in mockup"
  - "D-10: Stats section and name block are separate zones — confirmed in mockup"
  - "D-11: 8px margin-bottom between name block and stats panel — confirmed in mockup"
  - "D-12: Frosted stats panel with medium opacity rgba(0,0,0,0.25) + backdrop-blur(10px) — awaiting user approval"

patterns-established:
  - "Throwaway HTML mockup pattern: single self-contained .html with inline <style>, no CDN/npm/React, opens via file://"
  - "Two-up comparison layout: card-stage flex with 48px gap, card-wrapper columns, state-label above each card"

requirements-completed: [CARD-15]

# Metrics
duration: 10min
completed: 2026-06-07
---

# Phase 40 Plan 01: Card Design Mockup Summary

**Self-contained two-state HTML mockup of the redesigned PlayerTradingCard using dark maroon #450a0a + platinum silver #b8b8c8 Variant C palette with frosted-glass stats panel and no SVG wave divider — awaiting human approval at checkpoint before Phase 41 React port**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-06-07T00:00:00Z
- **Completed:** 2026-06-07T00:10:00Z
- **Tasks:** 1 of 2 complete (Task 2 is a human-verify checkpoint — awaiting approval)
- **Files modified:** 1

## Accomplishments
- Built `mockup/card-design-phase40.html` — a fully self-contained vanilla HTML/CSS file with no external dependencies, CDN links, React, or Tailwind
- Implemented the three-layer z-index card stack (bg/overlay/content) for both card states side by side (D-08)
- Left card: simulated stadium background via multi-layer CSS gradients + bottom-up legibility overlay (D-05, D-06)
- Right card: dark maroon radial gradient + crosshatch texture, no overlay (D-07)
- Frosted stats panel (D-09, D-10, D-12) with 8px gap separating it from the name block (D-11)
- All four content zones covered: header row (team logo + jersey number), 176×176 photo zone, name/positions block (3-tier badges), stats panel (GLS/AST/GP with SVG icons)
- No yellow-gold (D-02), no flat-red gradient, no SVG wave divider (D-09)

## Task Commits

Each task was committed atomically:

1. **Task 1: Build the two-state card mockup HTML** - `9f4a5d8` (feat)
2. **Task 2: Human approval checkpoint** - PENDING (awaiting user review)

**Plan metadata:** (committed with SUMMARY.md)

## Files Created/Modified
- `mockup/card-design-phase40.html` — Self-contained HTML mockup rendering two trading card states (image + fallback) with the Variant C platinum/maroon palette

## Decisions Made
- Lifted the STADIUM_BG multi-layer CSS gradient from `.claude/skills/sketch-findings-futbold/sources/001-card-redesign/index.html` to simulate the team template image without any external URL dependency (satisfies T-40-02 threat mitigation)
- Used the exact Variant C config values from the sketch skill (marked "★ Selected"): overlay `rgba(0,0,0,0.64)`, fallback `radial-gradient(circle at 40% 32%, #8b1c1c…)`, name block `rgba(69,10,10,0.65)`, stats panel `rgba(0,0,0,0.25)` + `blur(10px)`
- Added optional hover `translateY(-10px)` transition per CONTEXT D-04 / UI-SPEC Interaction Contract for review realism

## Deviations from Plan
None — plan executed exactly as written. All CSS values, HTML structure, and layer stack follow the locked Variant C constraints from the sketch skill and UI-SPEC.

## Issues Encountered
None — the PATTERNS.md file provided complete copy-ready CSS and HTML patterns from the primary analog, eliminating any ambiguity.

## Approved Values for Phase 41

**NOTE: These are provisional until the user approves at checkpoint Task 2.**

Once the user approves, Phase 41 should port these exact values to `PlayerTradingCard.tsx`:

| Property | Value |
|----------|-------|
| Card border | `4px solid #b8b8c8` |
| Card border-radius | `16px` |
| Card box-shadow | `0 20px 50px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5)` |
| Image overlay | `linear-gradient(to top, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.22) 40%, rgba(0,0,0,0) 62%)` |
| Fallback bg | `radial-gradient(circle at 40% 32%, #8b1c1c 0%, #560d0d 36%, #2d0606 66%, #0d0101 100%)` + two crosshatch repeating-linear-gradient layers |
| Name block bg | `rgba(69,10,10,0.65)` |
| Name block margin-bottom | `8px` |
| Stats panel bg | `rgba(0,0,0,0.25)` |
| Stats panel blur | `backdrop-filter: blur(10px)` + `-webkit-backdrop-filter: blur(10px)` |
| Stats panel border-top | `1px solid rgba(184,184,200,0.12)` |
| Accent / silver | `#b8b8c8` |
| Primary badge bg | `#8b1c1c` |
| Secondary badge bg | `rgba(184,184,200,0.18)` |
| Tertiary badge bg | `rgba(255,255,255,0.07)` |
| Stat box border | `2px solid #b8b8c8` |
| Photo zone border | `2px solid rgba(184,184,200,0.45)` |

## User Setup Required
None — throwaway local HTML file, no external service configuration required.

## Next Phase Readiness
- `mockup/card-design-phase40.html` is ready for browser review
- Phase 41 (React port) is BLOCKED until the user approves this mockup (CARD-15 gate)
- After approval, all CSS values above are locked for Phase 41 to port verbatim into `PlayerTradingCard.tsx`

## Threat Surface Scan
No new threat surface introduced — throwaway local HTML with placeholder data only, no external URLs, no network requests, no real PII. T-40-02 mitigated by construction (no CDN links, no external image URLs).

## Known Stubs
None — the mockup uses representative static placeholder data ("Marco Rossi", "#9", GLS 12 / AST 7 / GP 24) intentionally. This is a throwaway design-review artifact, not a data-connected component.

---

## Self-Check: PASSED

- [x] `mockup/card-design-phase40.html` exists (535 lines, verified)
- [x] Commit `9f4a5d8` exists (feat(40-01): build two-state card mockup HTML)
- [x] Automated grep gate passed (backdrop-filter, #b8b8c8, both state labels, no yellow-gold)
- [x] Extended checks passed (radial-gradient, overlay, width/height, border, margin-bottom, stat labels, no flat-red, no wave element, webkit-backdrop-filter, min 120 lines)

---
*Phase: 40-card-design-exploration*
*Completed: 2026-06-07 (checkpoint pending user approval)*
