# Phase 90: Stats Page Product Pass - Context

**Gathered:** 2026-09-03
**Status:** Ready for planning

<domain>
## Phase Boundary

The three components under `frontend/src/features/stats/` become a designed product surface:
the per-player position-minutes view gets a visual form chosen by sketch comparison, Top Performers
gains real visual weight, and all three tables carry the app-wide roster treatment — proven at real
phone widths in an actual browser, not by a jsdom class assertion.

**Frontend-only.** No backend change, no new endpoint, no migration. Every value the phase renders
already exists in the `AggregateStat` and `PlayerPositionBreakdown` payloads.

**Not in this phase:** new stats content (season trends, per-opponent splits — STAT-F1); a
team-level rollup of squad position distribution (STAT-F2, cut by the operator 2026-09-01); any
change to the tab/filter behaviour or to `PlayerMatchBreakdownDialog`; any change to `BrandTable`
itself or to `badgeVariants`.

**Sequencing fence:** ROADMAP Success Criterion 1 requires a human-approved throwaway sketch, gated
by `/gsd-ui-phase`, BEFORE any production component is written. Planning must not pre-select the
position-view form.

</domain>

<decisions>
## Implementation Decisions

### Position-minutes view (STAT-11)

- **D-01: The defect is the per-row rescale, and the fix is a rendering change only — the underlying data does NOT change.** `PositionBreakdownTable.tsx:46` computes
  `const maxPct = Math.max(0, ...Object.values(pctByPos))` per row and scales opacity
  `10 + (pct / maxPct) * 60` (`:54`), so every player's own maximum renders at opacity 70 whether it is 30%
  or 95%. Dividing by a fixed 100 instead of the row maximum makes values comparable across rows
  with zero change to what is computed or fetched.
  **Operator correction, recorded verbatim in intent:** the user did not intend STAT-11's
  "comparable across players and positions" clause to mean changing the data or introducing a
  cross-row comparison — only the visualization. That intent is compatible with criterion 2 as
  written precisely because the global-scale fix is visual. **The encoded quantity stays
  "% of that player's own minutes."**
  **Rejected:** encoding absolute minutes (a bench player's whole row renders near-empty, making
  "where does he play" least readable for exactly the players whose role is least known); encoding
  % of team minutes (answers a different question — squad coverage — which is STAT-F2 and was cut).
  — **Reversibility:** reversible.

- **D-02: Whether absolute minutes appear ALONGSIDE the percentage is the sketch's call, carried as variants #1 (percentage + absolute minutes) and #2 (percentage only).** Both variants sit on the
  same data; the difference is what is displayed. The open risk variant #1 addresses is that a
  one-appearance player at 100% ST reads identically to a striker who started every game.
  — **Reversibility:** reversible.

- **D-03: Do not pre-bound the position column set — the sketch renders the real counts.** Columns
  are derived from positions present in the filtered result, ordered by total minutes desc.
  **Operator clarification:** per-tournament and per-season views will never approach 14 columns;
  only All-Time might. `StatsPage.tsx:16` defaults to `by-tournament`, so the wide case is not what a
  manager lands on. The sketch therefore renders a realistic per-tournament column count as the
  PRIMARY case and All-Time as the STRESS case.
  **Rejected:** dropping zero cells per player (loses the aligned grid, so you can no longer scan one
  column down the squad); capping to the top N positions with an "Other" bucket (hides a position
  someone genuinely played, and solves a width problem that the default tab does not have).
  — **Reversibility:** reversible.

- **D-04: The sketch renders the `futbold_demo` seed (fabricated "Riverbend FC"), never real data.**
  Run `bash scripts/seed-demo.sh` first. Sketches under `.planning/sketches/` are committed, and
  Phase 73 built this exact mitigation after the README screenshots leaked real names of minors.
  Per CLAUDE.md, drop the `futbold_demo` database when the capture session is done.
  **Rejected:** real dev data with uncommitted sketches (one slip commits minors' names, and the
  sketch wrap-up would need to carry no real names into `.claude/skills/`); a hand-written fixture
  (invites picking numbers that flatter a preferred candidate, which is the one thing a comparison
  sketch exists to prevent).
  — **Reversibility:** one-way — a real name committed under `.planning/sketches/` or into the
  `sketch-findings-futbold` skill is in git history; undoing it means rewriting history, not a revert.

- **D-04a: The demo seed was UNUSABLE for this sketch as it stood, and was fixed before sketching (commit `53003a2`, 2026-09-03).** `futbold_demo` gave 11 of 12 players a single position at 100% —
  the one shape in which the D-01 defect is invisible, because the per-row rescale only shows when
  top shares differ. Measured against the real dev database the same day (aggregates only, no names):
  real has **0** players at a single position, avg 7.0 positions per player, and top share
  **35 / 47 / 60** (min/median/max). `scripts/seed-demo.sql` now splits each appearance across 2–3
  positions and lands at **0** single-position players, top share **29 / 48 / 57**, and 14 distinct
  positions — which additionally produces D-03's 14-column All-Time stress case, absent before.
  Minutes per `stat_id` still sum exactly to that row's `minutes_played` (0 mismatches verified), and
  the documented preferred-vs-actual anchors are preserved (Jasper Quinn CAM > CM > RM; Silas Orwin
  actual CM though preferred CDM; Otto Lindqvist actual RM though preferred ST).
  `scripts/__tests__/seed-demo.test.sh` — which is CI-wired in both workflows — passes 48/48.
  **Do not flatten the seed back to one position per appearance**; the SQL carries a comment saying so.
  — **Reversibility:** reversible.

### Top Performers (STAT-12)

- **D-05: The form is the sketch's SECOND question, judged in the same session and on the same page as the position view.** Candidates raised and not decided here: a row of stat cards (one per
  category, value as the dominant figure, stacks natively on a phone); a styled table inside a card;
  a podium/hero treatment. The known hazard any winning form must handle is that ties are frequent in
  youth soccer — `TopPerformersTable.tsx:22,30` joins tied names with `', '` into one cell, so
  "three names at 1 goal each" is the realistic case, not the exception.
  — **Reversibility:** reversible.

- **D-06: The category set stays Goals + Assists. No data change, no new API surface.** STAT-12 is
  about how the element reads, not what it says. The sketch compares presentation, not content.
  **Rejected:** adding Minutes and Appearances (both already in the `AggregateStat` payload, so it is
  cheap — but "most minutes" and "most appearances" are usually the same player and rarely a story,
  i.e. real visual weight carrying filler content); sketching 2-category and 4-category variants
  (adds a third axis to an already two-question session).
  — **Reversibility:** reversible.

### Table treatment route (STAT-13)

- **D-07: Per-component route — each of the three tables is routed on its own merits, following the Phase 87 precedent rather than applying one rule to all three.**
  - `AggregateStatsTable` **adopts `BrandTable` in full**, with an `md:hidden` card stack. It already
    owns a `useReactTable` instance (`AggregateStatsTable.tsx:67`) and hand-rolls its own sortable
    `<th>` block (`:85-121`) duplicating `SortableHeader`, so adoption deletes duplication rather
    than adding a wrapper. This is the case the import tables were NOT (P87 D-03/D-04 turned those
    down precisely because they had no TanStack instance to reuse).
  - `PositionBreakdownTable` and `TopPerformersTable` take the shapes their content dictates — a
    matrix with dynamic columns cannot card-stack meaningfully, and Top Performers is becoming cards
    under D-05 regardless.
  **Rejected:** full `BrandTable` for all three (`brand-table.tsx:45` is `hidden md:block`, so the
  14-column matrix would need an invented `md:hidden` card stack, and Top Performers would be forced
  back into a table exactly as the sketch turns it into cards — the largest diff, fighting two of the
  three components); in-place restyle for all three (smallest diff, keeps the maroon single-defined,
  but drops card stacks entirely, which is the half of STAT-13 and STAT-14 that phones need).
  — **Reversibility:** costly — `BrandTable` adoption rewrites `AggregateStatsTable`'s entire render
  path and its test file; reverting means restoring the hand-rolled header and the raw `<table>`.

- **D-08: Restate ROADMAP criterion 4 and STAT-13's REQUIREMENTS.md text IN-PHASE, on the Phase 87 D-05 precedent.** Under D-07 the shared wording — all three tables carrying the treatment
  "including card-stacks below `md`" — names a mechanism deliberately not built for two of the three.
  Amend both to the property actually required: *the three stats tables read as the roster treatment,
  the maroon header and row values still have exactly one definition, and every section is usable at
  phone width* — with the D-07 rationale inline and a pointer to shipped evidence.
  **Rejected:** recording the divergence in the plan SUMMARY only — leaves the roadmap asserting an
  unbuilt mechanism, the exact drift Phases 85, 86 and 87 restated to avoid.
  — **Reversibility:** reversible.

- **D-09: The sketch must show a PHONE VARIANT (~390px) for every candidate, not desktop only.** The
  narrow form is chosen at the same moment as the wide one, so "what happens on a phone" is never a
  leftover for the planner to invent against an already-locked form.
  **Rejected:** desktop-only sketch with the responsive treatment decided in planning (a form can win
  on desktop and have no good narrow answer, discovered after the decision is locked); keeping
  `overflow-x-auto` horizontal scroll below `md` (`PositionBreakdownTable.tsx:26`, what ships today)
  — honest and cheap, but STAT-14 requires "legible and usable" at phone width, and side-scrolling a
  grid is the canonical example of not usable.
  — **Reversibility:** reversible.

### Phone-width verification (STAT-14)

- **D-10: Proof is the LIVE `/stats` page driven in Chrome at set widths, with screenshots as evidence.** Run the app against `futbold_demo` (already seeded under D-04), log in, drive `/stats`
  behind `ProtectedRoute` at ~390px and ~360px across all three tabs. This exercises the real
  component tree with the real class lists — the only thing that would have caught the Phase 87
  `<Badge>` defect, where a passing test and a correct-looking computed style coexisted with a broken
  render.
  **Rejected:** a served scratch page with the Tailwind CDN (CLAUDE.md's quickest route and it needs
  no auth — but it tests a copy of the markup, so it can pass while the shipped page differs).
  — **Reversibility:** reversible.

- **D-11: Screenshots live in the phase directory during the phase and are DELETED at v4.4 milestone close.** They serve UAT; `90-VERIFICATION.md` then describes what was seen rather than linking an
  image, and the repo carries no binaries forward. Note this is a different location from the
  `.planning/ui-reviews/` screenshots that Phase 91's DOC-15 clears — do not conflate the two.
  — **Reversibility:** reversible.

- **D-12: The vitest layer pins NEGATIVE structural assertions on the bounding elements — nothing else.** For each text that must bound, assert the truncating element is NOT the flex/button
  container: `expect(el.getAttribute('data-slot')).not.toBe('badge')` plus a
  `closest('[data-slot="badge"]')` ancestor check, the durable form `MatchDetailPage.test.tsx`
  already uses. CLAUDE.md's rule applies directly — a "the element has a `truncate` class" assertion
  passed for the entire life of the G-82-B bug, and Phase 87's CR-01 shipped broken behind an
  assertion that named the Badge positively.
  **Rejected:** card-stack presence tests alone (catches an accidental deletion of the stack, says
  nothing about whether text bounds inside it); both together (weighed against CLAUDE.md's
  calibration rules — a guard may not outgrow what it guards, and these are three small presentational
  components).
  — **Reversibility:** reversible.

### Claude's Discretion

- Whether the "Actual Positions" section keeps the red scale (`rgba(239,68,68,…)`) or moves to a
  neutral/brand ramp — raised, not discussed. Note CLAUDE.md's standing rule that this red-scale
  gradient uses inline `rgba` and NOT Tailwind gradient classes.
- Whether `AggregateStatsTable`'s row-click-to-open-`PlayerMatchBreakdownDialog` survives as a card
  tap in the `md:hidden` stack.
- Whether the three sections get consistent heading levels — today `PositionBreakdownTable` uses
  `<h2>` and `TopPerformersTable` uses `<h3>`.
- Whether `SortableHeader` replaces the hand-rolled sortable `<th>` as part of D-07 adoption.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### This phase's requirements and scope
- `.planning/ROADMAP.md` §"Phase 90: Stats Page Product Pass" — goal and the five success criteria;
  criterion 1 is the sketch-before-code fence, criterion 4 is the one D-08 restates.
- `.planning/REQUIREMENTS.md` §"Stats Page — Product Pass" — STAT-11 through STAT-14 in full, plus
  STAT-F1/STAT-F2 under "Future Requirements" (STAT-F2 records the 2026-09-01 operator cut and why
  the per-row-opacity defect was retained inside STAT-11).

### Prior decisions this phase is bound by
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-CONTEXT.md` — D-03/D-04 (import tables
  restyled in place, NOT `BrandTable`, with the reasoning D-07 inverts for `AggregateStatsTable`);
  D-05 (the in-phase criterion-restatement pattern D-08 follows); D-06 (thin styling assertions).
- `CLAUDE.md` §"UI Components" — the `truncate`-on-`<button>` and `truncate`-on-flex-`<Badge>`
  lessons, "check computed `display`, not the tag", "assert the negative, not the positive", and the
  position-badge red-scale inline-`rgba` rule. D-12 is a direct application.
- `CLAUDE.md` §"Testing & Verification" — the calibration rules that bound D-12, and the mandatory
  frontend gate (`cd frontend && npm run lint && npm run test`, plus `npm run build` for the
  type-check) that this phase must run and stay green on.
- `CLAUDE.md` §"Database" — `scripts/seed-demo.sh` / `futbold_demo` is throwaway; drop it when the
  capture session ends (D-04, D-10).
- `CLAUDE.md` §"UI Components" (env vars) — shell env BEATS `.env.local` and is invisible to file
  inspection; use one-shot prefixes and a throwaway terminal for any capture session.

### Design precedent
- `.claude/skills/sketch-findings-futbold/SKILL.md` — the project's existing sketch findings. Scope
  is entirely `PlayerTradingCard` (maroon `#450a0a` + platinum `#b8b8c8`, frosted glass); it carries
  NO Stats-page precedent, so this phase's sketch session is new work, and its wrap-up should extend
  this skill.
- `.planning/sketches/MANIFEST.md` — the five wrapped sketch sessions (all card-related), and the
  manifest format a Phase 90 session appends to.

### Code the phase touches
- `frontend/src/features/stats/PositionBreakdownTable.tsx` — 76 lines; `:46,54` is the per-row `maxPct`
  defect (D-01), `:26` the `overflow-x-auto` shell (D-09).
- `frontend/src/features/stats/AggregateStatsTable.tsx` — 140 lines; `:67` the `useReactTable`
  instance, `:85-121` the hand-rolled sortable `<th>` (D-07).
- `frontend/src/features/stats/TopPerformersTable.tsx` — 53 lines; `:22,30` the comma-joined tie
  handling (D-05).
- `frontend/src/features/stats/StatsPage.tsx` — 177 lines; `:16` the `by-tournament` default tab
  (D-03), `:154-161` where the three components render.
- `frontend/src/components/ui/brand-table.tsx` — `BRAND_TABLE_HEADER_CLASS`,
  `BRAND_TABLE_ROW_CLASS`, and `:45`'s `hidden md:block` (the constraint behind D-07).
- `frontend/src/features/roster/PlayerTable.tsx` `:72+` — the reference `md:hidden` card-stack
  implementation (`data-testid="roster-cards"`).
- `frontend/src/features/match/MatchDetailPage.test.tsx` — the durable negative-assertion form D-12
  copies.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `BrandTable` + `BRAND_TABLE_HEADER_CLASS` / `BRAND_TABLE_ROW_CLASS` — the shared maroon treatment;
  the maroon value has exactly one definition and D-07 must keep it that way.
- `SortableHeader` (`components/SortableHeader.tsx`) — already consumed by `BrandTable`;
  `AggregateStatsTable` currently duplicates its behaviour inline.
- `PageShell` — already applied to `/stats` (`StatsPage.tsx:96`), so that half of the roster
  treatment is already true and needs no work.
- `PlayerTable.tsx:72+` — the card-stack shape (`md:hidden space-y-2`, `data-testid`, per-card
  `bg-white rounded-md border p-3`) to mirror for `AggregateStatsTable`.
- `scripts/seed-demo.sh` — the fabricated Riverbend FC dataset, already built for exactly this kind
  of capture session.

### Established Patterns
- Two sanctioned table routes, not one: full `BrandTable` adoption (roster, tournaments, matches) and
  in-place class application (`LeagueStandingsTable` P75 D-11, both import tables P87 D-03/D-04).
  D-07 uses both in the same phase.
- `BrandTable` is `hidden md:block`, so adopting it always obligates a matching `md:hidden` stack —
  this is the single fact that makes the table route a real decision rather than a formality.
- jsdom has no layout engine: no vitest test in this repo can observe overflow or truncation. Assert
  structure negatively; verify layout in a browser.
- Avatar colours use `row.index % PALETTE.length` in table contexts and `player.id % PALETTE.length`
  outside them — relevant if the card stack or Top Performers cards show avatars.

### Integration Points
- `statsApi.getPositionBreakdown` and `statsApi.getAggregateStats` are both already filtered by the
  active tab; the position column set is derived downstream of that filter, which is why D-03's
  per-tab column-count claim holds.
- `PlayerMatchBreakdownDialog` is opened by `AggregateStatsTable`'s row click — the one behaviour
  that must survive `BrandTable` adoption and reappear in the card stack.

</code_context>

<specifics>
## Specific Ideas

- The operator's own reading of STAT-11, in their words: *"I didn't intend to change the data and
  compare between rows, only the visualization."* D-01 is written to honour that, and the requirement
  is satisfiable without a data change because the per-row rescale is a rendering concern. Planning
  must not reopen this as a data-model question.
- *"Maybe sketching #1 vs #2 can make me see the value of it"* — the percentage-only vs
  percentage-plus-absolute-minutes comparison is explicitly wanted as a sketch variant (D-02), not as
  a decision to be argued on paper.
- *"Per tournament and per season view will never have 14 columns, only the All-Time might"* — the
  column-count stress case is real but confined to a non-default tab (D-03).

</specifics>

<deferred>
## Deferred Ideas

- **Team-level rollup of squad position distribution** — STAT-F2, already cut by the operator on
  2026-09-01 to keep the visualization strictly per-player. Not reopened here.
- **Deeper stats surface** (season trends, per-opponent splits) — STAT-F1, acknowledged and not in
  this roadmap.
- **Widening Top Performers to Minutes and Appearances** — rejected as D-06 for this phase; the data
  is already in the payload, so it is cheap to revisit once a designed form exists.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core defect 2
  (`milestone_name` read path). Tooling, not frontend; standing monitor under the 2026-08-22 operator
  decision. Matched at 0.6 on generic keywords only.
- `2026-08-31-archive-all-finished-artifacts-under-milestones.md` — milestone-close archiving of
  quick tasks, seeds and research. This is Phase 91's subject (DOC-14/15/16). Matched at 0.6 on
  generic keywords only.

</deferred>

---

*Phase: 90-stats-page-product-pass*
*Context gathered: 2026-09-03*

## Post-UAT decisions (2026-09-05)

Recorded during `/gsd-verify-work 90`, after the phone-width UAT surfaced three findings on the
position breakdown. D-13 and D-14 supersede earlier records; both are logged here rather than in a
plan SUMMARY, on the D-08 precedent.

- **D-13: The matrix column order is STATIC and never derived from the data. SUPERSEDES the
  ordering clause of D-03.**
  The order is:
  `GK | LB LCB CB RCB RB | LM CDM CM CAM RM | LW ST RW` — defense to offense, left to right within
  each band, with the wingers flanking the striker as the attacking front line.
  **Why D-03's clause does not stand:** D-03's subject was whether to *cap* the column set — its
  headline is "Do not pre-bound the position column set" and every entry in its Rejected list is
  about capping (dropping zero cells, top-N with an "Other" bucket). "ordered by total minutes desc"
  was a subordinate clause in its second sentence: never posed as a question, never given
  alternatives, and absent from all ten decision tables in `90-DISCUSSION-LOG.md`. It was never
  decided, so it is not being reversed — it is being decided for the first time.
  **The defect it caused:** a data-derived order means the same position lands in a different column
  depending on which tournament or season is selected, so the header row reshuffles under the reader
  as they change filters.
  **The capping half of D-03 is UNCHANGED and still holds:** columns are still derived from the
  positions present in the filtered result, still never capped, still no "Other" bucket, and zero
  cells are still kept so a column can be scanned down the squad. Static order applies to the
  columns that render; it does not force absent positions to render.
  — **Reversibility:** reversible.

- **D-14: `LWB`/`RWB` are replaced by `LW`/`RW`, grouped as midfielders (green). REVERSES the
  wing-back half of Phase 70's position widening.**
  Operator: the wing-back codes were not wanted and are redundant with `LB`/`RB`. Wingers are the
  distinction actually missing from the vocabulary.
  **This is safe on real data — verified, not assumed:** the real dev database has **zero** `LWB`/
  `RWB` rows in both `player_positions` and `player_match_position_minutes` (counts only, no names
  read). So the V14 rename reinterprets nothing; only the fabricated `futbold_demo` seed uses them
  (10 references in `scripts/seed-demo.sql`).
  **Relevant history:** `LW`/`RW` existed before `V7__rename_lw_rw_positions.sql` collapsed them
  into `LM`/`RM` to keep the vocabulary generic rather than formation-specific.
  `.planning/research/FEATURES.md:85` anticipated this exact reversal and required it be deliberate
  rather than accidental — this decision is that deliberate reversal.
  **Surface touched:** `Position.java`, `types/player.ts`, `POSITION_GROUP` (to `mid`/green), a V14
  Flyway rename mirroring V7, both drift guards, `scripts/seed-demo.sql`, and the `PITCH` coordinate
  map in `PositionBreakdownTable.tsx` — where `LW`/`RW` need new coordinates, since wingers sit
  higher up the pitch than the wing-backs they replace (y=60).
  — **Reversibility:** reversible in code; the V14 migration is a no-op against real data, so
  reverting it is also a no-op there.
