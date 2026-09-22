# Requirements: Futbold — v5.2 Filter Defaults, Roster Ordering & Validation Backfill

**Defined:** 2026-09-20
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.2 Requirements

Requirements for this milestone. Each maps to exactly one roadmap phase.

### Cards & Player View

- [x] **CARD-21**: On `/cards`, the filter tabs read **By Tournament**, **By Season**, **All Time** in that left-to-right order (All Time rightmost), and the page opens on **By Tournament** with a tournament preselected rather than on All Time.[^d-100-10]
- [x] **CARD-22**: The trading card's own filter control — the one token viewers and the manager player-detail page see, rendered by `PlayerTradingCard` in uncontrolled mode — offers the same three options in the same order and opens on By Tournament. Verified in both the token and manager-session paths.[^d-100-10]

### Roster

- [x] **ROST-11**: On `/roster`, deactivated players appear below every active player regardless of which column is sorted or in which direction; within each group the user's chosen column ordering still applies. Holds for both the desktop table and the `md:hidden` card stack.

### Testing & Validation

- [x] **TEST-22**: Every phase in the set {79, 81, 82, 83, 84, 85, 87, 92, 94, 95} is audited for genuine automated-coverage gaps. Real gaps are closed with tests; phases whose coverage already exists get their audit outcome recorded. Bounded by CLAUDE.md's calibration rules — one gap-closure round, then remaining findings are recorded as named residuals.

### Documentation & Planning Hygiene

- [x] **DOC-17**: The resolved `SEED-002` is archived out of `.planning/seeds/`, and CLAUDE.md's archive-policy classification table distinguishes a **dormant** seed (stays live — unstarted work) from a **resolved** one (archives — finished work). Any citation of the moved path is repointed in the same commit as the move.

## Future Requirements

Acknowledged but deferred. Not in this roadmap.

### Cards & Player View

- **CARD-F1**: Collapse the two duplicate three-way filter implementations (`CardsPage.tsx` tab bar, `PlayerTradingCard.tsx` internal `Select`) and the three copy-pasted season-seeding blocks (`CardsPage`, `StatsPage`, `PlayerTradingCard`) onto one shared definition, so the order and default cannot drift apart again. Real debt; deferred because v5.2's ask is a behavior fix, and CARD-21/CARD-22 make the duplication *visible* without depending on removing it.

### Testing & Validation

- **TEST-F1**: Keep writing a `VALIDATION.md` per phase going forward. A habit enforced at phase close, not a milestone requirement — TEST-22 clears the backlog, it does not install a gate.

## Out of Scope

Explicitly excluded, with reasoning, so these are not re-litigated at the next scoping.

| Feature | Reason |
|---------|--------|
| `SEED-001` — GCP identity history scrub | Dormant. Its trigger (repo made public, or an outside collaborator granted read access) has not fired. Excluded at v4.3, v4.4, v5.0 and v5.1 scoping for the same reason; operator excluded it again for v5.2. |
| gsd-core monitor todo (`milestone_name` read-path, defect 2) | Operator call: nothing actionable today. Standing monitor only, deliberately not filed upstream per the 2026-08-22 decision. Still open on 1.14.0. |
| Further `failsafe-binding.test.sh` paydown | Operator call: no action this milestone. Paid down once in v5.0 Phase 95 (2,136 → 2,051 lines, verdict functions byte-identical); paydown direction stays recorded should it grow disproportionate again. |
| Any Flyway / schema change | No v5.2 requirement needs one. **V16 stays free.** |
| Documentation drift from Phase 87's CR-01 | `87-01-PLAN.md` still describes the superseded pre-CR-01 badge mechanism. A shipped plan is a historical record — recorded, not silently rewritten. |

## Traceability

Which phases cover which requirements. Phase column populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CARD-21 | 100 | Complete |
| CARD-22 | 100 | Complete |
| ROST-11 | 100 | Complete |
| TEST-22 | 101 | Complete |
| DOC-17 | 101 | Complete |

[^d-100-10]: Phase 100 amended CARD-21 and CARD-22 in-phase under D-100-10. The original text
specified the order By Season, By Tournament, All Time with a By Season default. D-100-01 and
D-100-02 overrode both so the shipped order and default match
`frontend/src/features/stats/StatsPage.tsx` lines 104-108 and line 31, which already shipped them
and is therefore left unmodified. Recorded deliberately in `100-CONTEXT.md`: nothing in this phase
makes "opens on By Season" true, because By Season is now the middle option and is never the
default. Precedent for an in-phase criteria restatement: 85-06, 87-02.

**Coverage:**

- v5.2 requirements: 5 total
- Mapped to phases: 5 (Phase 100: CARD-21, CARD-22, ROST-11; Phase 101: TEST-22, DOC-17)
- Unmapped: 0 ✓

## Scope Notes

Context the planner needs that does not belong in a requirement line.

**CARD-21 / CARD-22 touch duplicated code, not a shared component.** The three-way
All Time / By Season / By Tournament control exists twice and independently: as a hand-rolled tab
bar in `frontend/src/features/cards/CardsPage.tsx` (tabs array, default `useState<Tab>('all-time')`)
and as a `Select` inside `frontend/src/features/player-detail/PlayerTradingCard.tsx`, rendered only
in uncontrolled mode. On `/cards` the card's own row is suppressed because `CardsPage` passes
controlled props. Only the low-level `MultiSelectDropdown` widget is genuinely shared. Both call
sites therefore change, and CARD-22 reaches the **token-viewer** path — so it needs verification
under a token as well as a manager session, not just one of the two.

**ROST-11 is a sort-precedence change, not a styling change.** Row order is decided client-side by
TanStack Table (`getSortedRowModel`, initial state jersey-ascending) in
`frontend/src/features/roster/PlayerTable.tsx`; the backend's `findAllByOrderByJerseyNumberAsc()`
only sets the arrival order and is overridden by any header click. The desktop table and the mobile
card stack both iterate the same `table.getRowModel().rows`, so one correct fix covers both — but a
fix applied to the *data array* before the table, rather than to the sort itself, would be defeated
by the first header click. Deactivated players are already styled distinctly (`opacity-60`,
`bg-muted/30`, struck-through disabled name link); that treatment stays as-is.

**TEST-22's gap set was re-derived from disk, and the previously recorded set was wrong.** STATE.md
and PROJECT.md both carried *79, 81, 82, 84, 85, 87 (86 partial)*. The actual set of phases with no
`VALIDATION.md` is **79, 81, 82, 83, 84, 85, 87, 92, 94, 95** — ten, not six. Two corrections: **83**
was omitted entirely, and **v5.0 shipped 1/4** (only Phase 93 has one) while the note claimed the
habit had "held for two milestones running." Phases 80 and 86 do have one; 86's is the deliberate
partial. Correcting those two notes is part of TEST-22, not a separate requirement.

**TEST-22 is measurement-first by explicit operator decision.** The instruction is to find out
whether real coverage holes exist, fill only those, and record the rest — not to mass-produce
traceability artifacts. The v4.0 precedent is that this audit finds substance rather than
rubber-stamping (it once surfaced a shipped destructive `TRUNCATE` script with ~12 rejection
branches and zero tests). If the audit returns a large gap list, the calibration rules bound the
response: one gap-closure round, then named residuals — not an unbounded second pass.

## Roadmap Mapping

- **Phase 100 — Filter Defaults & Roster Ordering**: CARD-21, CARD-22, ROST-11. All three are
  independent frontend-only fixes (two duplicated filter controls plus one sort-precedence change)
  verified together under the mandatory `cd frontend && npm run lint && npm run test && npm run build`
  gate, with the sort and both filter defaults confirmed in a real browser since jsdom cannot
  observe rendered row/tab order.
- **Phase 101 — Validation Backfill & Planning Hygiene**: TEST-22, DOC-17. A measurement-first
  retroactive Nyquist audit across the ten named phases, bounded to one gap-closure round with
  remaining findings recorded as named residuals, riding alongside the small seed-archival and
  CLAUDE.md classification-table amendment DOC-17 asks for — both are planning/testing backlog
  items with no coupling to Phase 100's product surface.

---
*Requirements defined: 2026-09-20*
*Last updated: 2026-09-20 at v5.2 roadmap creation — traceability populated, 5/5 mapped*
