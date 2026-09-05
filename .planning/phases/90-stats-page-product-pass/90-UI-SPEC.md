---
phase: "90"
slug: "stats-page-product-pass"
status: draft
shadcn_initialized: true
preset: "new-york / slate"
created: "2026-09-04"
---

# Phase 90 — UI Design Contract

> Visual and interaction contract for `AggregateStatsTable`, `PositionBreakdownTable`, and
> `TopPerformersTable` under `frontend/src/features/stats/`. Every visual decision below is
> **already locked** by the human-approved throwaway sketches (006–009,
> `.planning/sketches/`, wrapped into `.claude/skills/sketch-findings-futbold/`) per ROADMAP
> Phase 90 success criterion 1. This document does not re-open sketch-gated questions — it
> restates them as an implementation contract and resolves the handful of items the sketch
> session explicitly left as "raised, not decided" (CONTEXT.md `Claude's Discretion`).

---

## Design System

| Property | Value |
|----------|-------|
| Tool | shadcn |
| Preset | new-york, slate base color, `cssVariables: true`, no class prefix — already initialized project-wide (`frontend/components.json`); **not re-run this phase** |
| Component library | Radix UI primitives via shadcn; Tailwind v4 (no `tailwind.config.*`, CSS-first config in `src/index.css`) |
| Icon library | lucide-react (`iconLibrary: "lucide"` in `components.json`) — this phase adds no new icons |
| Font | System default sans stack — no `@font-face` / custom font declared in `src/index.css`; Tailwind's default `font-sans` |

---

## Locked Sketch Decisions (sketches 006–009 — do not re-litigate)

These are facts, not options. Planner and executor implement against them directly.

### STAT-11 — Position minutes (`PositionBreakdownTable`)
- **Two views ship, behind a segmented-control toggle**: a heat **matrix** (today's grid, restyled)
  and a **pitch diagram** (new). The pitch is the phone-width answer — the matrix still scrolls
  horizontally at 390px; the pitch renders a clean 2-column grid with no page overflow.
- **Default view on load: Matrix.** (Sketch findings list Matrix first as `on` in the segmented
  control; no operator override recorded.)
- **Cell value is `%` of the player's own total minutes**, with a second toggle for
  `% + minutes` (e.g. `60%` vs `60%` over a smaller `108′`). **`%` is the default.**
- **Colour scale is PER-ROW, deliberately — do not change to a global `/100` scale.** Opacity
  scales relative to each player's own maximum. This was previously mis-recorded as a defect;
  see `[^stat11]` in `.planning/REQUIREMENTS.md`. Both the matrix and the pitch use the same
  per-row rule so the two views stay visually consistent.
- **Zero cells are UNCHANGED from production: `0%` text on a blank (unfilled) background.**
  No requirement asked for this to change and it must not change in this phase. Sketch 009's
  README recorded a muted em-dash as an outcome; that was a sketch-side note, never a requested
  change, and it is explicitly NOT adopted (operator ruling, 2026-09-04). The existing
  `{pct > 0 ? \`${pct.toFixed(0)}%\` : '0%'}` behaviour and the empty `bgStyle` at `pct === 0`
  in `PositionBreakdownTable.tsx` stay exactly as they are. The aligned grid (all positions as
  columns, even at 0) is kept — dropping zero columns loses the ability to scan one position
  down the whole squad.
- **Column set is never capped.** Derived from positions present in the filtered result, ordered
  by total minutes desc. Verified at both a per-tournament count (7–9 columns, the default tab)
  and the 14-column All-Time stress case. No "Other" bucket.
- **Pitch dots always carry a text label** (the position code); label font-size drops from 8.5px
  to 7px below a 30px dot diameter rather than being omitted.

### STAT-12 — Top Performers (`TopPerformersTable`)
- **Form: a row of stat cards, one per category** (`Top Scorer(s)` / `Top Assister(s)`), value as
  the dominant 44px figure, players listed beneath. Not a table-in-a-card, not a podium/hero.
- **Category set stays Goals + Assists.** No new categories, no data/API change.
- **Ties stack as separate rows inside the card**, each with its own avatar — never comma-joined.
  Verified at 5 tied names including a 32-character name, no overflow at 360px.
- **Empty state (new): render, don't hide.** Today's component returns `null` when there are no
  goals/assists; that changes to a single card rendering the sketch's own copy verbatim (see
  Copywriting Contract).
- **Card row needs no `md:hidden` variant** — `grid-template-columns: repeat(auto-fit, minmax(240px,1fr))`
  reflows natively at phone width. This is why Top Performers does **not** follow the `BrandTable`
  route.

### STAT-13 — Table treatment (per-component route, D-07/D-08)
- **`AggregateStatsTable` adopts `BrandTable` in full**, plus a `md:hidden` card stack mirroring
  `PlayerTable.tsx:72+`. This also means adopting `SortableHeader` and deleting the hand-rolled
  sortable `<th>` block (`AggregateStatsTable.tsx:85-121`) — no discretion left once `BrandTable`
  is adopted, `SortableHeader` is what `BrandTable` renders internally.
- **`PositionBreakdownTable` and `TopPerformersTable` do NOT adopt `BrandTable`.** A 14-column
  matrix cannot card-stack meaningfully, and Top Performers is already becoming cards. Both instead
  carry the app-light chrome tokens (surface, border, radius) directly.
- **Restated criterion (D-08):** "all three tables carry the app-wide roster treatment, including
  card-stacks below `md`" is satisfied as *the three stats tables read as the roster treatment,
  the maroon header/row values keep exactly one definition, and every section is usable at phone
  width* — not as "all three literally wrap `BrandTable`."

### STAT-14 — Phone-width verification
- Proof is the **live `/stats` page in a real browser** at ~390px and ~360px, across all three
  tabs, driven against the `futbold_demo` seed (D-04/D-04a — reseed with `bash scripts/seed-demo.sh`
  before capturing; drop the database after). Screenshots live in the phase directory during the
  phase and are **deleted at v4.4 milestone close** (D-11) — `90-VERIFICATION.md` describes what
  was seen.
- jsdom cannot observe overflow/truncation. The vitest layer pins **negative structural
  assertions only** (D-12) — see UI Considerations → overflow, below.

### Resolved discretion items (CONTEXT.md `Claude's Discretion`)
Four items were raised and explicitly not decided in discussion. Resolved here so the plan has no
open design question:

1. **Actual-Positions heat colour: stays red-500 `rgba(239,68,68,…)`, unchanged.** The sketch
   wrap-up left this genuinely "Open" (both a red-500 and a brand-maroon ramp are wired in
   `sources/008-stats-page-composed/`). Default-resolved to the colour already shipping today,
   which also matches the standing CLAUDE.md convention ("Position badge red-scale gradient: use
   inline `rgba(239,68,68,opacity)`… mirrors `PositionBreakdownTable` approach") — zero visual
   regression risk, and the app already carries two reds on the page today. Reversible at zero
   cost if a future pass wants to try the maroon ramp.
2. **`AggregateStatsTable` card-stack tap survives as the row-click.** The design skill itself
   settles this, it is not open: "the row-click that opens `PlayerMatchBreakdownDialog` must
   survive as a card tap." The whole `.stackcard` div gets `onClick` + `cursor-pointer`, mirroring
   the CSS pattern in `stats-page-chrome.md`.
3. **Heading levels: unify to `<h2>` with one class across all three sections.** Also settled by
   the skill, not open: today `PositionBreakdownTable` uses `<h2>` and `TopPerformersTable` uses
   `<h3>` — unify both (and `AggregateStatsTable`'s currently-headingless section, if one is added)
   to `<h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">`
   — this is `PositionBreakdownTable`'s existing class string, kept as the one definition.
4. **`SortableHeader` replaces the hand-rolled `<th>`.** Settled by D-07/STAT-13 above — not a
   separate choice once `BrandTable` is adopted.

---

## Component Inventory

> Enumerated from the installed package — never from recall.

Enumerated by `ls frontend/src/components/ui/*.tsx` — 16 files on disk (14 shadcn-installed
primitives + 2 project-built wrappers: `brand-table.tsx`, `multi-select-dropdown.tsx`) —
shadcn CLI 3.8.5 (`npx shadcn --version`) — 2026-09-04.

This is a **non-exhaustive** list of known-good components. Reaching for a shadcn primitive not
listed here (via `npx shadcn add`) is the expected path if a real need appears, not an exception.

| Component | Import path | Notes |
|-----------|-------------|-------|
| Table | `@/components/ui/table` | shadcn primitive; consumed internally by `BrandTable`. Do not import directly in `AggregateStatsTable` — go through `BrandTable`. |
| Avatar | `@/components/ui/avatar` | shadcn primitive; wrapped by the feature-level `PlayerAvatar` (roster). **Do not** force `PlayerAvatar` into Top Performers cards — its smallest size (`sm` = `size-9` = 36px) doesn't match the sketch's 24px card avatar. Reuse only the exported `PALETTE` array and `initials()` helper from `@/features/roster/PlayerAvatar.tsx` and build a small inline `<span>` avatar per the sketch's `.avatar` CSS (24×24px, `border-radius: 9999px`, 10px/700 initials, `background: PALETTE[player.id % PALETTE.length]`). |
| BrandTable | `@/components/ui/brand-table` | The shared maroon table wrapper (`hidden md:block`). `AggregateStatsTable` adopts this in full per D-07/STAT-13; `PositionBreakdownTable`/`TopPerformersTable` do not. |
| SortableHeader | `@/components/SortableHeader` | Consumed automatically once `AggregateStatsTable` adopts `BrandTable` — do not keep the hand-rolled sortable `<th>` block alongside it. |
| Badge | `@/components/ui/badge` | Not used by this phase's touched components. Listed because CLAUDE.md's flex-`display` truncation trap applies to it — relevant if a future stats iteration adds badges here. |

Do **not** introduce shadcn `Tabs` (`@/components/ui/tabs`, installed but unused today) for the
two segmented controls (view: Matrix/Pitch; value: `%`/`% + min`). The sketch's plain
button-group markup (`.seg-ctl`, below) is already fully specified and needs no Radix state — a
two-option toggle over local `useState` is simpler than wiring `Tabs`' controlled-value API for
the same result.

---

## Spacing Scale

Declared values (must be multiples of 4):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Stat-card `.names` gap (rounded from 5px), segmented-control button vertical padding (rounded from 5px) |
| sm | 8px | Card-stack gap (`space-y-2`), `.who` gap, stat-card `.names` `margin-top` |
| md | 16px | Stat-card padding (rounded from the sketch's 18px — see below), segmented-control button horizontal padding (rounded from 11px) |
| lg | 24px | Section-to-section spacing (`mt-6`/`mt-8`, already shipping) |
| xl | 32px | Not used in this phase's touched surfaces |

`.cardrow { gap: 12px; }` is a multiple of 4 that falls between `sm` and `md` and does not need its
own named token — the rule is "multiples of 4," not "one of these six labels."

Exceptions: none. Three sketch-measured pixel values were not multiples of 4; sketches 006–009
locked FORM, ENCODING and INTERACTION only (matrix+pitch toggle, `%`/`% + min`, the per-row scale)
— never exact pixel spacing — so rounding these to the grid does not re-open a locked decision:

- `.statcard { padding: 16px 18px; }` → **`padding: 16px;`** (`stats-top-performers.md`'s 18px
  horizontal value rounds down to the same 16px already used for the vertical value).
- `.seg-ctl button { padding: 5px 11px; }` → **`padding: 4px 12px;`** (`stats-position-view.md`).
- `.names { gap: 5px; }` → **`gap: 4px;`** — vertical gap between stacked tied names inside a stat card.
- `.cardrow { gap: 12px; }` and `.who { gap: 8px; }` were already multiples of 4 — unchanged.

STAT-14's live phone-width verification (D-10, ~390px/~360px, real browser) re-confirms no
wrapping/overflow regression at these rounded values before the phase closes — if a rounded value
does overflow, tighten spacing elsewhere on the card rather than reintroducing an off-grid value.

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Micro label | 7–11px, context-dependent — 11px default (stat-card category label `.statcard .cat`, avatar initials); drops to 8.5px on medium pitch dots and 7px on the smallest dots, per the sketch's own size-threshold rule so a label is never omitted | 700 (bold) | 1.2 |
| Small / UI control | 12px | 400 regular (700 when active) | 1.3 — stat unit text (muted), segmented-control button labels |
| Body / Label | 14px | 400 (data), 700 (card-stack player name, unified section heading) | 1.5 |
| Display | 44px | 700 (bold) | 1.0 — stat-card dominant figure, `tabular-nums` |

This phase's new/touched surfaces (stat cards, both segmented controls, the unified section
heading, and `AggregateStatsTable`'s new card-stack name) declare exactly **2 weights: 400
(regular) and 700 (bold)**. The sketch's own CSS specified some of these at 600 (section heading),
800 (stat-card value) and 500 (card-stack name, mirroring `PlayerTable`'s convention); this
contract rounds all three to 700 so the phase holds a 2-weight scale. Sketches 006–009 locked
FORM, ENCODING and INTERACTION only (matrix+pitch toggle, `%`/`% + min`, the per-row scale) — never
exact font-weight numbers — so this rounding does not re-open a locked decision, and a 44px/700
figure still reads as the dominant element STAT-12 asks for.

**Pre-existing, unchanged, explicitly OUTSIDE this phase's declared 2-weight scale:** the page
`<h1>` (`PAGE_TITLE_CLASS`, 700 — coincidentally already inside the scale) and `BrandTable`'s own
header weight override (`BRAND_TABLE_HEADER_CLASS`'s `[&_th]:font-bold` = 700, inherited
automatically by `AggregateStatsTable` adopting the wrapper, not chosen by this phase).

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | `#f8fafc` | Page ground (`PageShell`) — unchanged, not touched this phase |
| Secondary (30%) | `#ffffff` | Table rows (`BRAND_TABLE_ROW_CLASS`), card-stack cards, stat cards, pitch card background |
| Accent (10%) | `#8b1c1c` | See reserved list below — **one definition only**, import `BRAND_TABLE_HEADER_CLASS`, never retype the hex |
| Destructive | shadcn `--destructive` token (unchanged) | The existing "Failed to load stats…" message only — this phase adds no new destructive action |

Accent (`#8b1c1c`) reserved for, and ONLY for:
- `BrandTable`'s header row background + `#fdecec` header label text (`AggregateStatsTable`, once adopted).
- The `.cat` category label text color inside each Top Performers stat card.
- The active (`.on`) state of both segmented controls: `background:#8b1c1c; color:#fdecec;`.
- The pre-existing page `<h1>` bottom border (`PAGE_TITLE_CLASS`) — untouched, listed for completeness when counting maroon blocks down the page.

**Data-encoding color (not a UI-chrome role — do not conflate with Accent above):** the
position-heat ramp is `rgba(239, 68, 68, opacity)` (red-500), used only for matrix cell
backgrounds and pitch-dot fills, scaled per-row per STAT-11. This is a chart/data color, not a
surface or accent color, and it is explicitly resolved to stay red (see "Resolved discretion
items" above) rather than switching to the `#8b1c1c` accent.

Border: `#e2e8f0` (all card/table borders, unchanged app-wide token). Text: `#020617` foreground /
`#64748b` muted-foreground (unchanged app-wide tokens). Radius: `10px` (`--radius: 0.625rem`,
unchanged app-wide token — `.statcard`'s `border-radius:10px` is this token, not a new value).

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Primary CTA | None — this phase is a read-only display redesign, no create/edit/delete surface. The two segmented-control toggles are the only new interactive copy, both locked verbatim by the sketch: **Matrix / Pitch** and **% / % + min**. |
| Empty state heading | None — Top Performers' empty state is a single card with no separate heading, matching the sketch's `renderA` empty branch exactly. |
| Empty state body | **New, Top Performers only:** "No goals or assists recorded yet." — sourced verbatim from `sources/007-stats-top-performers/index.html`'s own `.empty-note` markup, replacing today's silent `return null`. `AggregateStatsTable`'s "No stats available for this filter." and `PositionBreakdownTable`'s silent `return null` are pre-existing and **unchanged** by this phase. |
| Error state | Pre-existing, unchanged: "Failed to load stats. Check your connection and refresh." (page-level, `StatsPage.tsx`). Neither `PositionBreakdownTable` nor `TopPerformersTable` has an independent error state — both render from the same two page-level queries. |
| Destructive confirmation | None — no destructive action exists in the touched components. |

---

## UI Considerations

> Generated by the UI-consideration probe (`ui-consideration-probe.cjs`) over the 6 surfaces this
> phase touches, then resolved. Element kinds were confirmed by the operator, not left to the
> heuristic classifier: the pitch view was corrected from `static-content` to
> `static-content + list-collection + media`, and `AggregateStatsTable` from `list-collection` to
> `list-collection + nav` — 36 applicable considerations, up from the 29 the classifier alone raised.
> Empty- and error-state COPY lives in `## Copywriting Contract`; the rows below reference it
> rather than restating it.

**Coverage: 36 applicable — 33 resolved (explicit), 1 backstop, 2 dismissed, 0 unresolved.**

| Category | Element | Status | Resolution / Reason |
|----------|---------|--------|---------------------|
| empty | E1 matrix | ✅ explicit | Unchanged: `data.length === 0` returns `null` — the whole section is omitted, both views with it |
| loading | E1 matrix | ✅ explicit | Page-level `isLoading` in `StatsPage.tsx` gates all three components — unchanged |
| error | E1 matrix | ✅ explicit | Page-level `aggregateError` gates all three components — no independent error state |
| populated | E1 matrix | ✅ explicit | Heat matrix + view/value toggles, verified against 7-, 9- and 14-column real-shaped data |
| partial | E1 matrix | ✅ explicit | **Unchanged from production**: a position with zero minutes renders `0%` on a blank background. Not a Phase 90 change — see Locked Sketch Decisions |
| overflow | E1 matrix | ✅ explicit | `overflow-x-auto` stays scoped to the matrix's own container, never the page body; horizontal scroll is explicitly NOT the phone answer (the pitch is, per D-09) |
| zero-one-many | E1 matrix | ✅ explicit | Column count derived from positions present, never capped (D-03); no "Other" bucket |
| empty | E2 pitch | ✅ explicit | Governed by the same `data.length === 0` guard as the matrix — neither view renders |
| loading | E2 pitch | ✅ explicit | Page-level gate, as above |
| error | E2 pitch | ✅ explicit | Page-level gate, as above |
| populated | E2 pitch | ✅ explicit | The `PITCH` coordinate map covers all 14 position codes; rendered at both the 9-column default and the 14-column All-Time stress case (sketch 009 scope control) |
| partial | E2 pitch | ✅ explicit | Inherits sketch 009 as rendered — a zero-minute position draws a 21px dot at 0.34 opacity carrying its position label. Recorded descriptively, **not** as a new rule: no requirement asked for zero-state treatment to change, and none does |
| overflow | E2 pitch | ✅ explicit | `.pitchgrid` is `repeat(auto-fill, minmax(168px,1fr))`; measured at 390px it lays out as a clean 2-column grid with no page overflow |
| zero-one-many | E2 pitch | ✅ explicit | The same auto-fill grid lays out one card or many without a special case |
| long-text | E2 pitch | ✅ explicit | `.pitchname` truncates on a block `<div>`, not a flex container or a `<button>` — CLAUDE.md-safe by construction |
| loading | E3 toggles | ✅ explicit | Page-level gate — the controls do not render until data resolves, so there is no in-flight control state |
| error | E3 toggles | ✅ explicit | Page-level gate, as above |
| long-text | E3 toggles | ⊘ dismissed | Copy is fixed and locked verbatim by the sketch (**Matrix / Pitch**, **% / % + min**); no dynamic or user-supplied text can reach these labels |
| empty | E4 Top Performers | ✅ explicit | New: a single stat card reading "No goals or assists recorded yet." (see Copywriting Contract), replacing today's silent `return null` |
| loading | E4 Top Performers | ✅ explicit | Page-level gate |
| error | E4 Top Performers | ✅ explicit | Page-level gate |
| populated | E4 Top Performers | ✅ explicit | Stat-card row, Goals + Assists categories, verified against real dev-database tie frequency |
| partial | E4 Top Performers | ✅ explicit | Existing per-category `maxGoals > 0` / `maxAssists > 0` guards unchanged — a category with no qualifying data is omitted; both absent is the empty state above |
| overflow | E4 Top Performers | ✅ explicit | `overflow/text-overflow/white-space` on the inner `<span class="nm">` only, never the flex `.who` row; verified at a 32-character name and 5 tied names at 360px |
| zero-one-many | E4 Top Performers | ✅ explicit | One tied player is one row inside the card; many (verified at 5) stack as further rows and the card grows downward — never comma-joined |
| empty | E5 AggregateStatsTable | ✅ explicit | Unchanged: "No stats available for this filter." |
| loading | E5 AggregateStatsTable | ✅ explicit | Page-level gate |
| error | E5 AggregateStatsTable | ✅ explicit | Page-level gate |
| populated | E5 AggregateStatsTable | ✅ explicit | `BrandTable` on desktop + `md:hidden` card stack mirroring `PlayerTable.tsx:72+` |
| partial | E5 AggregateStatsTable | 🧪 backstop | The existing `minPerGame`/`pctMinutes` null fallback (`'—'`, `by-tournament`-only columns) must still render correctly after `BrandTable` adoption. No sketch re-verified this edge post-adoption, so it is a held-out assertion for the executor's suite rather than a sketch-confirmed truth |
| overflow | E5 AggregateStatsTable | ✅ explicit | Card-stack player name truncates on the inner `<Link>`/`<span>`, never the flex row or a `<button>` — `PlayerTable.tsx`'s exact pattern; D-12's negative structural assertion is the enforcement mechanism |
| zero-one-many | E5 AggregateStatsTable | ✅ explicit | A single player row and many render through the same `BrandTable` / card-stack path; no singular-vs-plural copy exists to diverge |
| long-text | E5 AggregateStatsTable | ✅ explicit | Same inner-`<Link>` truncation as the overflow row above — the nav affordance and the truncating element are the same node |
| loading | E6 StatsPage shell | ✅ explicit | "Loading stats..." — unchanged, owns the gate for all three child components |
| error | E6 StatsPage shell | ✅ explicit | "Failed to load stats. Check your connection and refresh." — unchanged, page-level |
| long-text | E6 StatsPage shell | ⊘ dismissed | The only variable-length text in the shell is the tournament filter's option labels, which are pre-existing and untouched by this phase |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | `table` (via `BrandTable`), `avatar` (helpers only — see Component Inventory) | not required |

No third-party registries declared for this phase. No new shadcn component installs are needed —
the segmented controls and stat cards are hand-rolled per the locked sketch CSS (see Locked Sketch
Decisions and the CSS/HTML patterns cited in `.claude/skills/sketch-findings-futbold/references/`).

---

## Checker Sign-Off

- [ ] Dimension 1 Copywriting: PASS
- [ ] Dimension 2 Visuals: PASS
- [ ] Dimension 3 Color: PASS
- [ ] Dimension 4 Typography: PASS
- [ ] Dimension 5 Spacing: PASS
- [ ] Dimension 6 Registry Safety: PASS
- [ ] Dimension 7 Inventory Provenance: PASS

**Approval:** pending
