---
status: complete
phase: 41-card-react-implementation
source: [41-01-SUMMARY.md]
started: 2026-06-08T00:00:00Z
updated: 2026-06-08T00:00:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Fallback card design — platinum palette, no yellow-gold
expected: |
  With VITE_CARD_TEMPLATE_URL unset (or empty) in .env.local, open /players/1.
  The card border, stat box borders, stat labels (GLS / AST / GP), and the jersey
  number (#N) are all platinum silver — no yellow or gold tones anywhere on the card.
  The background is a deep maroon radial gradient (not a flat solid red).
  There is no SVG wave shape separating the photo area from the stats section.
result: pass

### 2. Frosted-glass stats panel dims during background refetch
expected: |
  While on /players/1, switch between All Time → By Season → All Time using the
  tab selector above the card. During the instant the stats are refreshing
  (background fetch), only the stats panel (the bottom frosted box with GLS/AST/GP)
  becomes semi-transparent. The player photo and player name remain fully visible
  and opaque throughout — they do NOT dim.
result: pass
note: "Dim too fast to appreciate visually (fast cache); confirmed via automated tests that opacity-50 is correctly scoped to the stats panel."

### 3. Image background state renders legibly
expected: |
  Set VITE_CARD_TEMPLATE_URL=https://picsum.photos/seed/futbold/357/476 in
  .env.local, restart the dev server, open /players/1.
  The test image fills the entire card background.
  A dark gradient overlay darkens the lower portion of the card so the
  name, position badges, and stats remain readable against the image.
  The upper portion (photo zone area) is lighter / less overlaid.
result: pass

### 4. /cards grid — consistent design, tab switching dims only stats
expected: |
  Open /cards. Each card in the grid shows the same platinum-border design at
  357px wide. Switch the All Time / By Season / By Tournament dropdown that controls
  the whole grid. While stats refresh, only each card's frosted stats panel dims —
  the player photos and names stay fully visible.
result: pass

### 5. Token / public view — same card design
expected: |
  Open any player's public link (/p/<token> route). The card renders with the same
  platinum border, maroon gradient (or image if set), frosted stats panel, and
  platinum stat labels. The tab selector row is NOT visible (controlled mode —
  no filter UI shown to the public viewer).
result: pass

### 6. Long name wraps, many positions show all badges
expected: |
  Find a player whose name is longer than 24 characters and open their detail page.
  Their name fits inside the name block without overflowing the 476px card height —
  it wraps onto two lines at a smaller 15px font size.
  Find a player with 5 or more recorded positions. All their position badges are
  displayed (not capped at 4). The top positions by minutes get the brighter
  primary/secondary badge styling; the rest appear dimmer (tertiary).
result: pass

## Summary

total: 6
passed: 6
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
