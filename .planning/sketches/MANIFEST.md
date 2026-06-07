# Sketch Manifest

## Design Direction

Redesign the PlayerTradingCard from its current flat red gradient + yellow-gold scheme to a dark maroon + silver/platinum palette with full-card background image support. The card must feel premium — like a physical collectible — while staying legible across any background image. Key moves: remove the SVG wave divider, introduce a frosted-glass stats section (backdrop-blur), switch accent from yellow to silver, and add a configurable background image (`VITE_CARD_TEMPLATE_URL`) that falls back to a rich radial gradient.

## Reference Points

- Current card: flat `linear-gradient(135deg, rgb(220,38,38), rgb(127,29,29))` with yellow `rgb(234,179,8)` accents
- Target feel: premium sports collectible card — dark, metallic, depth through layering
- Background image concept: team-branded template image (stadium / team graphic) that tiles consistently across all player cards

## Sketches

| # | Name | Design Question | Winner | Tags |
|---|------|----------------|--------|------|
| 001 | card-redesign | Does the dark maroon + silver palette with frosted-glass stats look right? | C — Silver Forward (platinum #b8b8c8, light frosted rgba(0,0,0,0.25), more image shows through) | card, palette, frosted-glass, trading-card |
| 002 | card-in-grid | Does the platinum border + shadow hold up when 6–8 cards sit side by side? | A — 3-col Spacious (357px cards, 32px gap, hover lift) | grid, layout, spacing, hover |
| 003 | card-with-real-photo | How does a real player face interact with the frosted glass and gradient overlay? | A — Photo in Zone (176px) | photo, card, image, photo-zone |
| 004 | card-public-view | What does the standalone public player page look like — optimized for sharing? | C — Rich + Sidebar (card + season stats + position bars + match history) | public-view, page-layout, sharing |
| 005 | card-edge-cases | Does the card layout hold up under data extremes — long names, many badges, 3-digit stats? | B — Badge Extremes (badge wrapping compresses photo zone — cap at 4 badges in impl) | edge-cases, overflow, stress-test |
