# Sketch Wrap-Up Summary

Cumulative record — one section per wrap-up session, newest first. Two independent surfaces have
been sketched: the PlayerTradingCard (001-005) and the Stats page (006-009). They share no visual
vocabulary and the skill carries a separate, non-interchangeable theme for each.

---

## Session 2 — Stats Page Product Pass (2026-09-04)

**Date:** 2026-09-04
**Sketches processed:** 4 (006-009) — appended to the existing skill, which already held 001-005
**Design areas:** Stats — Position View · Stats — Top Performers · Stats Page — Chrome & Composition
**Skill output:** `.claude/skills/sketch-findings-futbold/`

### Included Sketches

| # | Name | Winner | Design Area |
|---|------|--------|-------------|
| 006 | stats-position-minutes | A — Heat Matrix (refined by 009) | Stats — Position View |
| 007 | stats-top-performers | A — Stat Cards | Stats — Top Performers |
| 008 | stats-page-composed | 006 A + pitch toggle · 007 A | Stats Page — Chrome & Composition |
| 009 | stats-position-view-refined | A — % default + `% / % + min` toggle; Matrix AND Pitch ship | Stats — Position View |

### Excluded Sketches

None. All four winners were operator-selected during the 2026-09-04 session.

Sketches 001-005 (PlayerTradingCard) were wrapped previously on 2026-06-07 and are unchanged.

### Design Direction

The Stats page becomes a designed product surface in the **app's own light chrome** — page
`#f8fafc`, white surfaces, brand maroon `#8b1c1c` with `#fdecec` labels, radius `10px`, every value
lifted from the shipped frontend rather than invented. This is a second, independent surface: it
shares no visual vocabulary with the dark maroon + platinum trading card of sketches 001-005, and
the skill now carries two non-interchangeable themes.

### Key Decisions

- **Two views ship for position minutes** — a heat matrix and a pitch diagram, behind a segmented
  control. The pitch is the phone answer, not a second opinion: at 390px the matrix still scrolls
  horizontally while the pitch lays out as a clean 2-column grid with no page overflow.
- **`%` is the default cell value**, with a `% + minutes` toggle. Minutes-only was built and
  dropped. Both toggles fit one line beside the heading at 390px (26px tall, measured).
- **The colour scale stays per-row** — opacity relative to each player's own maximum, encoding
  percentage of that player's own minutes. Both layers within-player.
- **Top Performers becomes a row of stat cards**, value as the dominant figure, ties as stacked
  rows inside the card rather than a comma-joined string. Category set stays Goals + Assists.
- **Per-component table route** — `AggregateStatsTable` adopts `BrandTable` plus an `md:hidden`
  card stack; the matrix and the card row take the shapes their content dictates.
- **Zero cells render as a muted `—`**, keeping the aligned grid.

### Requirements Amended in This Session

`90-CONTEXT.md` D-01 concluded that the per-row opacity scaling was the defect to fix, and three
documents inherited that reading — to the point that STAT-11 **prohibited** the design ultimately
approved. The operator confirmed the original report had been misconstrued (*"I didn't intend to
change the data and compare between rows, only the visualization"*), and all three were amended on
2026-09-04 on the Phase 87 D-05 in-phase restatement precedent:

| Document | Change |
|---|---|
| `.planning/REQUIREMENTS.md` STAT-11 | Prohibition removed; encoded quantity named; rationale in the new `[^stat11]` footnote |
| `.planning/REQUIREMENTS.md` STAT-F2 note | "loses the rollup, not the fix" corrected — there was no defect to retain |
| `.planning/ROADMAP.md` Phase 90 criterion 2 | "which is the defect" removed; criterion 1 marked satisfied by sketches 006-009 |

Traceability-table Status cells were not touched and remain within the `Pending`/`Complete` enum
(CLAUDE.md). `scripts/__tests__/doc-links.test.sh` passes after the edits.

### Seed Change Enabling This Session

`futbold_demo` could not exercise the questions as it stood: it rendered 14 position columns in
every tab, while the real dev database renders 7 in every tab. Commit `f52d76b` made tournament 2
(the newer, default tab) a genuine 9v9 nine-position vocabulary and left tournament 1 wide, so the
default tab is the realistic width and All-Time is the 14-column stress case. Verified: 0 minutes
mismatches, 0 single-position players, top share 37 / 49 / 60 against real 35 / 47 / 60, all three
documented anchors preserved, `seed-demo.test.sh` 48/48.

### Open Questions Carried Forward

- **Ramp colour** — red-500 `rgba(239,68,68,…)` vs brand maroon `rgba(139,28,28,…)` for the heat.
  Both wired into sketch 008; only judgeable in composition, since the heat sits between two maroon
  headers.
- **Top Performers empty state** — render a "no goals or assists yet" card, or keep today's
  `return null`. Should match whatever the other two sections do.
- **Heading levels** — `PositionBreakdownTable` uses `<h2>`, `TopPerformersTable` uses `<h3>`.
  Unify during implementation.
- **D-05 overstates ties** — it calls them "the realistic case, not the exception"; measured, ties
  occurred in 1 of 4 category-tournament pairs and only on assists. Does not change the chosen
  form, but the wording is wrong on the evidence.

---

## Session 1 — PlayerTradingCard Redesign (2026-06-07)

**Date:** 2026-06-07
**Sketches processed:** 5 total (001 in prior session, 002–005 in this session)
**Design areas:** Trading Card Design, Grid Layout, Photo Zone, Public Player Page, Implementation Constraints
**Skill output:** `./.claude/skills/sketch-findings-futbold/`

### Included Sketches

| # | Name | Winner | Design Area |
|---|------|--------|-------------|
| 001 | card-redesign | C — Silver Forward (platinum #b8b8c8, frosted rgba(0,0,0,0.25)) | Trading Card Design |
| 002 | card-in-grid | A — 3-col Spacious (357px, 32px gap, hover lift) | Grid Layout |
| 003 | card-with-real-photo | A — Photo in Zone (176px, platinum border ring) | Photo Zone |
| 004 | card-public-view | C — Rich + Sidebar (card + season stats + position bars + match history) | Public Player Page |
| 005 | card-edge-cases | B — Badge Extremes (cap at 4 badges; name wrap at >24 chars; triple-digit stat 19px) | Implementation Constraints |

### Excluded Sketches

None — all 5 sketches included.

### Design Direction

The PlayerTradingCard is redesigned from its flat red-gradient + yellow-gold scheme to a **dark maroon + platinum silver** premium collectible card. The card lives in a 3-column grid at full 357px width with generous 32px gaps. Player photos slot into a fixed 176×176px zone with a platinum border ring — the card background stays as the team template image. The `/p/:token` public page wraps the card in a rich sidebar layout with season stats, position breakdown bars, and match history.

### Key Decisions

**Card design:**
- Accent: `#b8b8c8` cool platinum; maroon base `rgb(69,10,10)` preserved
- Card border: `4px solid #b8b8c8`; size: 357×476px
- Three z-index layers: background image / gradient overlay / content flex column
- Frosted glass stats: `rgba(0,0,0,0.25)` + `blur(10px)` — do not exceed 0.25 opacity
- Name block: `rgba(69,10,10,0.65)` semi-transparent, `border-radius: 12px`
- Position badges: primary `#8b1c1c` bg / 17px, secondary `rgba(184,184,200,0.18)` / 14px, tertiary muted / 14px

**Grid layout:** 3-col, `repeat(3, 357px)`, 32px gap, `justify-content: center`. Hover: `translateY(-10px)` + `drop-shadow(0 28px 44px rgba(0,0,0,0.7))` at 0.22s ease.

**Photo zone:** 176×176px fixed, `border-radius: 12px`, `border: 2px solid rgba(184,184,200,0.45)`. Card background stays as template image. Initials fallback: 50px/700 on maroon gradient.

**Public page (`/p/:token`):** Two-column: card col (brand + card + share/save) + 320px info col with `padding-top: 52px` (Season Stats, Position Breakdown bars, Match History). Page bg `#0a0a0a`, column gap 48px. Info panels: `rgba(255,255,255,0.04)` surface, `1px solid rgba(255,255,255,0.08)` border.

**Implementation constraints:**
- Badge cap: 4 max (5th badge causes photo-zone compression — discard silently)
- Name >24 chars: switch to `white-space: normal; word-break: break-word; font-size: 15px`
- Stat value ≥3 digits: reduce font from 25px to 19px
- Zero stats: render "0" as-is — no placeholder or dash
- Card height: always `476px` fixed

**Anti-patterns:**
- No yellow-gold accent; no flat linear-gradient card bg; no SVG wave divider
- No frosted panel opacity above 0.25; no bright/warm silver (`#e0e0e0`, `#c0c0c0`)
- No CSS zoom scaling of cards; no grid gap < 32px
- No 5+ badges rendered; no growing card height
