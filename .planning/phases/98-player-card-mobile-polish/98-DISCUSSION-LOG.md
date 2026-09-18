# Phase 98: Player Card & Mobile Polish - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-18
**Phase:** 98-player-card-mobile-polish
**Areas discussed:** Manager's tournament source, Empty tournament filter state, Pitch dot sizing on phones, Actions header fix scope

---

## Manager's tournament source

**Q1 — Where should the manager branch get its played-in tournament list?**

| Option | Description | Selected |
|--------|-------------|----------|
| New /view/tournaments sibling | Add `GET /api/players/{playerId}/view/tournaments` delegating to the existing `tournamentService.findByPlayerId`; follows the established `/view/stats` and `/view/matches` mirrors with zero new business logic | ✓ |
| Let the token route accept a session | Reuse `GET /api/player/{token}/tournaments` for both modes; fewest lines but muddies the `resolvedPlayer` defense-in-depth boundary | |
| Derive client-side | Compute from data the card already fetches; no backend change, but the stats response is filtered *by* tournament so it cannot enumerate them | |

**Q2 — What should "played in" mean for the manager's list?**

| Option | Description | Selected |
|--------|-------------|----------|
| Same as token: squad membership | Reuse `findByPlayerSquadMembership` verbatim — the Phase 93 (D-01/D-02/D-04) definition; guarantees both modes byte-identical | ✓ |
| Tighten to actual minutes played | Only tournaments where the player accrued minutes; drops squad-but-never-played, but diverges from the token endpoint | |

**Q3 — Does the /cards page's own By Tournament filter change too?**

| Option | Description | Selected |
|--------|-------------|----------|
| No — leave /cards global | CardsPage mounts the card controlled, so it is untouched; its filter spans many players where per-player scoping is meaningless | ✓ |
| Yes — scope it too | Consistent-feeling but a second surface with different semantics, beyond CARD-20's wording | |

**Notes:** CARD-20's *direction* was already locked upstream — `.planning/REQUIREMENTS.md` records
"option 2, converge on player-scoped" — so only the *how* was open. The discussion found the
convergence is unusually cheap: the scoping query is already token-free and an established
session-gated mirror pattern already exists in the same controller.

---

## Empty tournament filter state

**Q1 — Keep the empty state a player with zero played-in tournaments now produces?**

| Option | Description | Selected |
|--------|-------------|----------|
| Leave as-is | Manager mode reaches the state token mode has had since Phase 93; already pinned by the existing D-05 export test; consistent across both modes for free | ✓ |
| Hide the By Tournament option | Drop the dead choice from the mode Select; tidier but makes options vary per player, which reads as a bug | |
| Show an explicit message | Most self-explaining, but genuinely new UI on a card with a fixed 357×476 footprint | |

**Q2 — Is `createdAt DESC` the right default seed?**

| Option | Description | Selected |
|--------|-------------|----------|
| Keep createdAt DESC | Reuse the shared query so both modes seed identically; tournaments are typically created in roughly play order | ✓ |
| Order by most recent match date | More intuitive if tournaments were entered out of order, but changes the shared query and must change for the token path too | |

**Notes:** The key finding was that this empty state is **not new** — `PlayerTradingCard.tsx:286`
already guards the dropdown on `tournaments.length > 0`, the stats query is
`enabled: !isEmptySelection`, and a D-05 test already covers the disabled export. Convergence only
means manager mode reaches an existing, tested state.

---

## Pitch dot sizing on phones

**Q1 — Which lever makes the circles bigger relative to the pitch?**

| Option | Description | Selected |
|--------|-------------|----------|
| Size dots relative to the pitch | Replace fixed px with a proportion of the pitch container; the only option that makes both phone widths behave the same | ✓ |
| Cap the pitch card width | Smallest change and desktop untouched, but fixes the ratio by shrinking the pitch where space is scarcest | |
| Bump the px values on phones | Most surgical, but hard-codes a second magic set of numbers and breaks again if the column count changes | |

**Q2 — How readable does the label need to be?**

| Option | Description | Selected |
|--------|-------------|----------|
| Scale font with the dot | Keeps the sketch's "never leave a dot unlabelled — shrink the font instead" rule while making the common case readable | ✓ |
| Set an absolute minimum size | Guarantees legibility but couples dot size to text size, weakening size-as-the-encoding | |
| Keep 7/8.5px, rely on bigger dots | Least churn, but 7px may satisfy "circles are large" while still failing "text is readable" | |

**Q3 — All widths, or phones only?**

| Option | Description | Selected |
|--------|-------------|----------|
| Phone widths only | STAT-17 is explicitly a phone requirement and desktop was browser-verified in Phase 90 | ✓ |
| All widths, one formula | Cleaner code and no breakpoint branch, but changes a verified desktop design needing re-verification | |

**Q4 — What should the `size >= 34` value threshold do?**

| Option | Description | Selected |
|--------|-------------|----------|
| Scale the threshold with the dots | Preserves current behaviour — roughly the same dots carry numbers as today | ✓ |
| Always show the value | Most informative but overflows small dots or forces the font below the readable floor | |
| Leave the 34px cutoff fixed | Zero thought, but if dots grow nearly every dot suddenly prints a value | |

**Notes:** The measurement drove the answer. `PageShell` is `px-4` below `md`, so the
`minmax(168px,1fr)` grid fits 2 columns at 390px (348 ≤ 358) but only 1 at 360px (348 > 328) — the
pitch nearly doubles to ~328×437px while dots stay fixed at 21–47px, dropping the largest dot from
27% to 14% of pitch width. The complaint therefore bites hardest at the *narrower* width, which is
backwards from intuition.

It was also established that growing the label does **not** reopen D-15's `DOT_ALPHA = 0.55` lock:
that was measured against a 7–8.5px label under AA small text (4.5:1), and these labels are
`font-bold`, so at ≥14px they fall under AA large text (3:1) — more headroom, not less.

Q1 and Q3 together imply a breakpoint branch rather than one universal formula. That consequence is
recorded explicitly in CONTEXT.md D-98-08 so the planner implements it deliberately.

---

## Actions header fix scope

**Q1 — Which side moves?**

| Option | Description | Selected |
|--------|-------------|----------|
| Move the header right | ROST-10's own wording puts the header over the buttons; preserves the Phase 71 sketch-approved appearance | ✓ |
| Move the buttons left | Would make all three actions columns identical and need no header mechanism, but changes the shipped design and reads against ROST-10's wording | |

**Q2 — Where should the header change live?**

| Option | Description | Selected |
|--------|-------------|----------|
| Per-column in columns.tsx | Zero blast radius, one file, ROST-10's literal scope; avoids a general mechanism for a single caller | ✓ |
| Shared meta.align in SortableHeader | Reusable and drift-proof, but serves exactly one column today and sits in all four BrandTable consumers' render path | |

**Q3 — Should MatchTable and TournamentTable change too?**

| Option | Description | Selected |
|--------|-------------|----------|
| No — leave them | Both already internally consistent; recorded as an explicit non-action so it is not mistaken for an oversight | ✓ |
| Right-align all three | Defensible as design, but changes two tables with no defect and goes beyond ROST-10 | |

**Notes:** An earlier framing in this session suggested `MatchTable` and `TournamentTable` might
share the defect. Checking the code **reversed that**: `MatchTable.tsx:145-152` wraps its actions
cell in a bare `stopPropagation` div and `TournamentTable.tsx:98-110` renders the bare component —
both header-left + cell-left, consistent. The only `justify-end` in either file is
`MatchTable.tsx:223`, the *mobile card stack*. Roster is the sole outlier, caused by its own
`PlayerRowActions` `SIZE_CONFIG.sm.container = 'gap-1 justify-end'`. That measurement is what
removed the case for shared alignment infrastructure.

---

## Claude's Discretion

- The exact breakpoint dividing the phone and desktop pitch paths.
- The unit mechanism for relative dot sizing (percentage vs container-query units).
- The proportional constants for dot size, label size and the value threshold.
- Query-key naming for the new manager tournaments query.

## Deferred Ideas

- Shared column `meta.align` support for `BrandTable` / `SortableHeader` — infrastructure for a
  single caller; revisit only if a second right-aligned column appears.
- Scoping the `/cards` shared By Tournament filter — separate surface, multi-player semantics.
- Tightening "played in" to tournaments with real minutes — would have to change both auth paths
  together or re-create the divergence CARD-20 removes.
