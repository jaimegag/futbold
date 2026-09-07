# Sketch Manifest

## Design Direction

Redesign the PlayerTradingCard from its current flat red gradient + yellow-gold scheme to a dark maroon + silver/platinum palette with full-card background image support. The card must feel premium — like a physical collectible — while staying legible across any background image. Key moves: remove the SVG wave divider, introduce a frosted-glass stats section (backdrop-blur), switch accent from yellow to silver, and add a configurable background image (`VITE_CARD_TEMPLATE_URL`) that falls back to a rich radial gradient.

### Stats Page Product Pass (sketches 006-008, Phase 90)

A second, unrelated surface: the `/stats` page becomes a designed product surface. This is **app
chrome, not card chrome** — light `PageShell` ground `#f8fafc`, `BrandTable`'s maroon `#8b1c1c`
header, white rows. Sketches 001-005 are the dark maroon + platinum trading card and share no
visual vocabulary with it, so these sketches link `themes/app-light.css` rather than
`themes/default.css`.

Three questions, judged in one session: what form makes per-player position minutes readable and
comparable (STAT-11); how Top Performers gains visual weight without new content (STAT-12); and
whether the two winners compose into one page at desktop and phone width (STAT-13/14). Gated by
ROADMAP Phase 90 Success Criterion 1 — no production stats component may be written first.

All three render `futbold_demo` (fabricated Riverbend FC), never real player data (D-04).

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
| 006 | stats-position-minutes | What visual form makes per-player position minutes readable, comparable across rows, and usable on a phone? | A — Heat Matrix (refined in 009: per-row scale KEPT, % default, pitch ships as a 2nd view) | stats, position-minutes, matrix, phone, STAT-11 |
| 007 | stats-top-performers | How does Top Performers gain real visual weight without inventing content? | A — Stat Cards (ties stack inside the card) | stats, top-performers, cards, ties, STAT-12 |
| 008 | stats-page-composed | Do the 006 and 007 winners compose into one coherent /stats page at desktop and phone width? | 006 A + pitch toggle · 007 A | stats, composition, brand-table, card-stack, STAT-13, STAT-14 |
| 009 | stats-position-view-refined | Default cell value, whether the pitch ships as a 2nd view, and whether a display toggle earns its place | A — % default + `% / % + min` toggle; Matrix AND Pitch both ship (pitch is the phone answer) | stats, position-minutes, matrix, pitch, toggle, phone, STAT-11 |
