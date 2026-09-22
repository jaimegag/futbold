# Phase 100: Filter Defaults & Roster Ordering - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-20
**Phase:** 100-filter-defaults-roster-ordering
**Areas discussed:** Tab order vs /stats, Empty/zero-tournament default, Roster grouping visibility, Shared order constant, Verification approach

---

## Tab order vs. /stats

| Option | Description | Selected |
|--------|-------------|----------|
| Ship CARD-21, leave /stats | `/cards` and card get By Season, By Tournament, All Time; `/stats` keeps its own order. Two orders coexist. | |
| Also realign /stats | One order everywhere: By Season, By Tournament, All Time. A rider outside CARD-21/22's wording. | |
| Match /stats instead | By Tournament, By Season, All Time on all three surfaces. Amends CARD-21's stated order. | ✓ |

**User's choice:** Match /stats instead
**Notes:** Surfaced during scouting that `StatsPage.tsx:104-108` already ships this exact order and
`:31` already defaults to `by-tournament`. The consequence of this choice is that `/stats` needs
**no change at all** — only the two card surfaces move, and all three end up consistent on both
order and default. All Time goes rightmost either way, which was the operator's original complaint.

---

## Empty / zero-tournament default

| Option | Description | Selected |
|--------|-------------|----------|
| All Time fallback when list is empty | Open on By Tournament normally; fall back to All Time only when the list resolves empty. | ✓ |
| Accept as-is | By Tournament unconditionally; D-98-04's empty state becomes the landing state. | |
| Suppress the flash only | Don't paint until seeding runs; a genuinely empty list still lands on By Tournament. | |

**User's choice:** All Time fallback when list is empty
**Notes:** The question was originally framed around *seasons*, because CARD-21 as written defaults
to By Season. The operator's answer to the tab-order question — *"it's clear that 'by tournament'
goes first so it defaults to the latest tournament"* — changed the default tab, so the question was
re-asked against the tournament list instead. Reaches a brand-new team and, on the card, a squad
player with no appearances yet.

---

## What "latest tournament" means

| Option | Description | Selected |
|--------|-------------|----------|
| Active flag first, else newest | Reuse `/stats`' `defaultTournamentSelection` (D-92-06). | ✓ |
| Most recently created | Bare `tournaments[0]`, which both card sites already do. | |

**User's choice:** Active flag first, else newest
**Notes:** The operator first asked a factual question — *"As a user I literally cannot activate or
deactivate a tournament. So I'm not sure what that flag is and when it gets activated, is it after
the first game is created/imported?"* — and leaned toward option 1 pending the answer. Investigation
established: the flag is **manual-only** (`TournamentService.activate()`/`.deactivate()` are its only
writers anywhere in the backend; nothing on create or on CSV import touches it); the control is an
unlabeled ghost `Star` icon in the `/tournaments` row actions; at most one tournament may be active
(V15 partial unique index); and **none of the four dev tournaments is currently flagged**, so the
rule has never actually fired and both options are behaviourally identical today. Choice confirmed
with that known. The discoverability gap was captured as a deferred idea.

---

## Card fallback when the active tournament isn't in a player's list

| Option | Description | Selected |
|--------|-------------|----------|
| Fall back to that player's newest | Use the active tournament when present, else their most recent played-in one. | ✓ |
| Fall back to All Time | Open that card on All Time instead. | |
| Ignore the flag on the card | Card keeps pure newest-played-in; only `/cards` and `/stats` honour the star. | |

**User's choice:** Fall back to that player's newest
**Notes:** Arises because the card's tournament list is player-scoped (D-98-02). The fallback is
exactly today's D-98-05 behaviour, so no player loses a meaningful default.

---

## Roster grouping visibility

| Option | Description | Selected |
|--------|-------------|----------|
| Silent reorder | No new UI; existing dimming and strikethrough already mark deactivated rows. | ✓ |
| Visible boundary | A separator or "Deactivated" label between the two groups. | |

**User's choice:** Silent reorder
**Notes:** A visible boundary would be new UI on a surface shipped from Phase 71's approved sketch,
and would need a correct form in both the desktop table and the `md:hidden` card stack.

---

## Shared order constant

| Option | Description | Selected |
|--------|-------------|----------|
| Extract the ordered list only | One shared const both call sites import; components stay separate. | ✓ |
| Keep fully independent | Hand-edit both call sites, no new shared module. | |

**User's choice:** Extract the ordered list only
**Notes:** Makes the order — the thing that drifted — impossible to diverge again, while leaving
CARD-F1 (the full collapse) genuinely deferred rather than partly done.

---

## Requirements amendment

| Option | Description | Selected |
|--------|-------------|----------|
| Amend REQUIREMENTS.md + ROADMAP in-phase | Rewrite CARD-21/CARD-22 and criteria 1–2 to what is being built. | ✓ |
| Record in CONTEXT.md only | Leave live docs as written; the decision trail carries the override. | |

**User's choice:** Amend REQUIREMENTS.md + ROADMAP in-phase
**Notes:** Precedent cited: 85-06 and 87-02 both restated criteria in-phase. Without the amendment
`/gsd-verify-work` would read criteria the shipped code deliberately contradicts — specifically
"opens on By Season", which this phase makes permanently false.

---

## Verification approach

| Option | Description | Selected |
|--------|-------------|----------|
| Real dev futbold, augmented through the app | Create the missing states via the UI; reversible, no SQL. | ✓ |
| futbold_demo | The throwaway Riverbend FC database; keeps real dev data untouched. | |
| Real dev futbold, as-is | Verify only what current data shows; two behaviours ship unit-tested only. | |

**User's choice:** Real dev futbold, augmented through the app
**Notes:** Driven by a data probe showing the dev database cannot demonstrate two of the decisions:
**zero** tournaments are flagged active (so D-100-03's chosen branch never runs) and **zero**
players lack a `match_squads` row (so D-100-05's empty-list case is unreachable). `futbold_demo`
still exists but was not chosen; D-99-10's warning that `seed-demo.sh` is destructive was carried
into the decision.

### ROST-11 fixture strength

| Option | Description | Selected |
|--------|-------------|----------|
| Deactivate a second, low-jersey player | So "deactivated below active" visibly moves a row. | ✓ |
| One inactive player is enough | Verify with the existing single inactive row across several columns. | |

**User's choice:** Deactivate a second, low-jersey player
**Notes:** Refined during write-up against measured data and recorded as such in D-100-12: the
existing inactive player (**#6 Dorian Wells**) is *already* low in the sort range, so a second low
one adds little — under a descending sort a low number already sits near the bottom. A **high**
second pick (e.g. #50 Owen Marsh) brackets the range so every sort direction has an inactive row
the old behaviour would place near the top. Motivated by D-99-07, where all four of Test E's
fixtures ranked identically before and after the change and the test stayed green while proving
nothing.

### Unit-test depth

| Option | Description | Selected |
|--------|-------------|----------|
| Pin all four behaviours | Order, default tab, active-flag-wins, empty-list fallback, plus a flipping roster fixture. | ✓ |
| Pin only what the browser can't reach | Two tests; leave order and default to the browser check. | |

**User's choice:** Pin all four behaviours

---

## Claude's Discretion

- Mechanism for pinning deactivated-last in TanStack sorting state (hidden column vs wrapped
  `onSortingChange`) — the property is fixed, the mechanism is not.
- Where the shared option-order const lives, and whether `defaultTournamentSelection` relocates out
  of `StatsPage.tsx`.
- Query-key naming, test names, and the shape of the empty-list fallback path.
- Which specific high-sorting player is deactivated for the D-100-12 fixture.

## Deferred Ideas

- The active-tournament star control is undiscoverable — unlabeled ghost icon, no legend, and the
  concept is invisible until after you have found it. Its own phase.
- CARD-F1 — collapse both filter implementations and the three season-seeding blocks onto one
  definition. Already recorded under REQUIREMENTS § Future Requirements.
- CLAUDE.md § Authentication cites the stale `/p/:token` route; the live shape is
  `/players/:id?token=`.
