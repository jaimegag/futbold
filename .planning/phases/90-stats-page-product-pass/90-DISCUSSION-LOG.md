# Phase 90: Stats Page Product Pass - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-03
**Phase:** 90-stats-page-product-pass
**Areas discussed:** Comparability basis for position minutes, Top Performers form and category set, STAT-13 table route, STAT-14 phone verification

---

## Comparability basis for position minutes (STAT-11)

### Q1 — What quantity should a mark encode?

| Option | Description | Selected |
|--------|-------------|----------|
| % of own minutes + absolute minutes visible | Keep % as encoded value, scale globally 0–100%; surface absolute minutes so a 20-minute player isn't misread as a regular CB | |
| % of own minutes only, globally scaled | Minimal fix — drop the per-row rescale for a fixed 0–100% scale | |
| Absolute minutes, globally scaled | Encode raw minutes across the whole table | |
| You decide during the sketch | Render candidates on more than one basis and let the sketch settle it | |

**User's choice:** Free-text correction — none of the above as posed.

> "STAT-11 included something I missed and I wasn't aware of: 'Whatever form wins must not repeat the
> current chart's per-row opacity scaling, under which every player's own maximum renders identically
> and no value is comparable to the row above it.' I didn't intend to change the data and compare
> between rows, only the visualization. Maybe sketching #1 vs #2 can make me see the value of it."

**Notes:** The requirement text carries an intent the operator did not hold. Resolved by observing
that the global-scale fix is purely a rendering change — dividing by a fixed 100 rather than the row
maximum delivers cross-row comparability with zero change to the data. So criterion 2 is satisfiable
without touching the basis. Recorded as D-01 (basis stays % of own minutes) and D-02 (options 1 and 2
become sketch variants, same data underneath). Option 3 (absolute minutes as the encoded quantity)
is ruled out by the operator's "I didn't intend to change the data".

### Q2 — How should the position column set be bounded?

| Option | Description | Selected |
|--------|-------------|----------|
| Let the sketch decide, render real column counts | Feed the sketch the real position set so each candidate is judged at its true width | ✓ |
| Show only positions the player actually played | Drop zero cells per player; loses the aligned grid | |
| Cap to top N positions across the squad | Predictable width, hides a genuinely-played position | |

**User's choice:** Option 1, with a clarification.

> "I vote #1, but one clarification. Per tournament and per season view will never have 14 columns,
> only the All-Time might."

**Notes:** Verified — the position set is derived from the tab-filtered result, and `StatsPage.tsx:16`
defaults to `by-tournament`. So the 14-column case is confined to a non-default tab. Recorded as D-03,
with per-tournament as the sketch's primary case and All-Time as the stress case.

### Q3 — Which dataset should the sketch render?

| Option | Description | Selected |
|--------|-------------|----------|
| futbold_demo seed (Riverbend FC) | Fabricated dataset via scripts/seed-demo.sh — real shape, zero PII | ✓ |
| Real dev data, sketches stay uncommitted | Most faithful; one slip commits minors' names | |
| Hand-written fixture in the sketch HTML | Fastest; invites numbers that flatter a preferred candidate | |

**User's choice:** futbold_demo seed.
**Notes:** This is the Phase 73 mitigation reused. Recorded as D-04, rated one-way — a real name
committed under `.planning/sketches/` is in git history.

---

## Top Performers (STAT-12)

### Q1 — What should "reads as a designed element" become?

| Option | Description | Selected |
|--------|-------------|----------|
| Row of stat cards, one per category | Label, player name(s), value as dominant figure; stacks natively on a phone | |
| Styled table inside a card | Smallest diff; a 2-row table with a header is a lot of chrome for two facts | |
| Podium / hero treatment | Most weight; ties are frequent, so the "hero" is often three names at 1 goal each | |
| Let the sketch decide | Add Top Performers as a second question in the same sketch session | ✓ |

**User's choice:** Let the sketch decide.
**Notes:** Recorded as D-05. The three candidates above are carried into CONTEXT.md as raised-but-not-
decided, along with the tie-handling hazard (`TopPerformersTable.tsx:22,30` joins tied names with a
comma into one cell).

### Q2 — Should the category set stay at two?

| Option | Description | Selected |
|--------|-------------|----------|
| Keep Goals + Assists | No data change, no new API surface; sketch compares presentation not content | ✓ |
| Add Minutes and Appearances | Both already in the payload; but usually the same player and rarely a story | |
| Sketch both 2- and 4-category variants | Let the visual comparison decide; adds a third axis to the session | |

**User's choice:** Keep Goals + Assists.
**Notes:** Recorded as D-06. Widening is cheap to revisit once a designed form exists — noted as a
deferred idea rather than dropped.

---

## STAT-13 table route

### Q1 — Which route for the three stats tables?

| Option | Description | Selected |
|--------|-------------|----------|
| Per-component route | AggregateStatsTable adopts BrandTable in full; the other two take shapes their content dictates | ✓ |
| Full BrandTable for all three | Literal reading of the criterion; forces a card stack onto a 14-column matrix | |
| In-place restyle for all three | Smallest diff; drops card stacks entirely | |

**User's choice:** Per-component route.
**Notes:** Recorded as D-07 (rated costly — BrandTable adoption rewrites AggregateStatsTable's render
path and its test file) and D-08 (in-phase restatement of criterion 4, on the Phase 87 D-05
precedent). The deciding fact is that `AggregateStatsTable` already owns a `useReactTable` instance
and hand-rolls its own sortable `<th>`, which is exactly what the import tables did NOT have when
P87 D-03/D-04 turned adoption down for them.

### Q2 — What does the position view do below md?

| Option | Description | Selected |
|--------|-------------|----------|
| Sketch must show a phone variant per candidate | Narrow form chosen at the same moment as the wide one | ✓ |
| Desktop-only sketch, phone form decided in planning | Faster; a form can win on desktop with no good narrow answer | |
| Keep horizontal scroll below md | Honest and cheap; side-scrolling a grid is the canonical "not usable" | |

**User's choice:** Sketch must show a phone variant per candidate.
**Notes:** Recorded as D-09.

---

## STAT-14 phone verification

### Q1 — What counts as proof?

| Option | Description | Selected |
|--------|-------------|----------|
| Live /stats in Chrome at set widths, screenshots as evidence | Real component tree behind ProtectedRoute with real class lists | ✓ |
| Served scratch page with the real class lists | No auth needed; tests a copy of the markup, not the shipped component | |
| Live browser check, no screenshots committed | Same check, prose record only | |

**User's choice:** Live /stats in Chrome, screenshots as evidence.
**Notes:** Recorded as D-10. Widths ~390px and ~360px across all three tabs, against futbold_demo
(already seeded under D-04).

### Q2 — What should the vitest layer pin?

| Option | Description | Selected |
|--------|-------------|----------|
| Negative structural assertions on the bounding elements | Assert the truncating element is NOT the flex/button container | ✓ |
| Card-stack presence tests only | Catches deletion of the stack; says nothing about text bounding | |
| Both | Most coverage; weighed against the calibration rules | |

**User's choice:** Negative structural assertions only.
**Notes:** Recorded as D-12. Direct application of CLAUDE.md's rule that a "has the truncate class"
assertion passed for the entire life of the G-82-B bug, and that Phase 87's CR-01 shipped broken
behind an assertion naming the Badge positively.

### Q3 — Where should the screenshots live?

| Option | Description | Selected |
|--------|-------------|----------|
| Phase dir, archived with the phase | Travels to milestones/v4.4-phases/ at close; untouched by DOC-15 | |
| Phase dir, deleted at milestone close | Serves UAT, then the repo carries no binaries forward | ✓ |
| Outside the repo entirely | Zero repo weight; nothing survives for a later reader | |

**User's choice:** Phase dir, deleted at milestone close.
**Notes:** Recorded as D-11. `90-VERIFICATION.md` describes what was seen rather than linking an
image. Distinct from the `.planning/ui-reviews/` screenshots that Phase 91's DOC-15 clears.

---

## Claude's Discretion

Raised during the final check and explicitly not discussed — the operator chose "I'm ready for
context" over exploring them:

- Whether "Actual Positions" keeps the red scale (`rgba(239,68,68,…)`) or moves to a neutral/brand ramp.
- Whether `AggregateStatsTable`'s row-click-to-open-breakdown survives as a card tap in the `md:hidden` stack.
- How frequent ties render in Top Performers.
- Whether the three sections get consistent heading levels (today `<h2>` vs `<h3>`).
- Whether `SortableHeader` replaces the hand-rolled sortable `<th>` as part of D-07 adoption.

## Deferred Ideas

- Team-level rollup of squad position distribution — STAT-F2, already cut by the operator 2026-09-01.
- Deeper stats surface (season trends, per-opponent splits) — STAT-F1.
- Widening Top Performers to Minutes and Appearances — rejected as D-06 for this phase only.

### Reviewed Todos (not folded)

- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — tooling, standing monitor. Matched 0.6 on generic keywords.
- `2026-08-31-archive-all-finished-artifacts-under-milestones.md` — Phase 91's subject (DOC-14/15/16). Matched 0.6 on generic keywords.
