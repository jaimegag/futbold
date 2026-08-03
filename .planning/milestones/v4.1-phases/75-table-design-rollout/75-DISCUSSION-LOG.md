# Phase 75: Table Design Rollout - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-28
**Phase:** 75-table-design-rollout
**Areas discussed:** Style reuse & page shell, In-tournament matches table, Standings table structure, Mobile card-stacks

---

## Area Selection

| Option | Description | Selected |
|--------|-------------|----------|
| Style reuse & page shell | Roster's treatment is inline magic strings; 4 more copies coming. Extract a shared primitive? Does `#f8fafc` go app-wide? | ✓ |
| In-tournament matches table | Duplicates MatchTable's six columns + its result-color helpers. Replace with `<MatchTable>` or restyle the duplicate? | ✓ |
| Standings table structure | Raw `<table>` + inline editing, same situation that deferred AggregateStatsTable. Restyle or convert? What about its `bg-muted/50` our-team tint? | ✓ |
| Mobile card-stacks | Which of the 7 / 5 columns survive on a card, where do actions go, does tournament detail get one? | ✓ |

**User's choice:** All four.

---

## Style reuse & page shell

### Q1 — How should the shared styling live?

| Option | Description | Selected |
|--------|-------------|----------|
| Shared table components | `<BrandTable>`-shaped wrappers over the shadcn primitives; palette in one file; roster refactored onto it | ✓ |
| Shared class constants only | Export class strings; each table keeps its own JSX | |
| Copy the classes per table | Fastest, zero refactor risk, five copies to keep in sync | |

**User's choice:** Shared table components.
**Notes:** Copy-paste was framed as the exact drift class Phase 70 centralized the position vocabulary to kill.

### Q2 — Refactor the shipped roster onto it?

| Option | Description | Selected |
|--------|-------------|----------|
| Refactor roster onto it | One definition, no drift; output should be byte-identical since classes only move | ✓ |
| Leave roster alone for now | Zero risk to a shipped page, but two definitions from day one | |

**User's choice:** Refactor roster onto it.

### Q3 — How far does the page shell spread?

| Option | Description | Selected |
|--------|-------------|----------|
| App-wide shared layout | Every manager page, so /stats, /cards, /import stop looking like a different app | ✓ |
| Only this phase's pages | 4 of 7 pages restyled, visibly inconsistent | |
| Build the shell, apply narrowly | Extract now, wire later | |

**User's choice:** App-wide shared layout.
**Notes:** Flagged at ask-time as touching pages outside the phase's named scope; accepted deliberately.

### Q4 — Where's the line on stats/import pages?

| Option | Description | Selected |
|--------|-------------|----------|
| Shell only, tables untouched | Background + title on those pages; their tables keep current styling. White table on new background is the intended intermediate state | ✓ |
| Shell + pull the tables in too | Overrides the milestone's Out of Scope entry; AggregateStatsTable needs a structural conversion | |
| Skip those three pages entirely | Reverses the app-wide answer | |

**User's choice:** Shell only, tables untouched.
**Notes:** Asked specifically because REQUIREMENTS.md defers those tables as TBL-F1/F2 — needed an explicit boundary so a downstream agent doesn't overreach into AggregateStatsTable.

### Q5 — Standardize max-width?

| Option | Description | Selected |
|--------|-------------|----------|
| Keep per-page widths | Shell takes max-width as a prop; matches stays max-w-6xl for its 7 columns | ✓ |
| Standardize on max-w-5xl | Matches narrows, risking horizontal scroll on smaller laptops | |
| You decide | | |

**User's choice:** Keep per-page widths.

---

## In-tournament matches table

### Q1 — How to handle the hand-rolled duplicate?

| Option | Description | Selected |
|--------|-------------|----------|
| Reuse `<MatchTable>` | Delete the copy; one table definition, one set of result colors; inherits restyle + card-stack | ✓ |
| Restyle the copy in place | Lower risk, but duplication and twin color helpers survive | |
| Extract the shared parts only | Kills color drift, keeps two table implementations | |

**User's choice:** Reuse `<MatchTable>`.
**Notes:** The duplication is concrete — `TournamentDetailPage.tsx` re-declares `resultClass` and `resultBadgeClass` with the same values as `MatchTable.tsx`.

### Q2 — How configurable should MatchTable become?

| Option | Description | Selected |
|--------|-------------|----------|
| Column-visibility props | `hideTournamentColumn` / `hideActions`; follows the existing `canWrite` precedent | ✓ |
| Auto-detect from the data | No new props, but implicit behavior | |
| Show every column | Redundant Tournament column repeating one value | |

**User's choice:** Column-visibility props.

### Q3 — Does Delete appear on tournament detail?

| Option | Description | Selected |
|--------|-------------|----------|
| No Delete — keep today's behavior | Reuse is a restyle, not a behavior change | ✓ |
| Let Delete appear | New capability on this surface — scope creep for a styling phase | |

**User's choice:** No Delete.

### Q4 — Sorting side-effect acceptable?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, sortable is an upgrade | Gains date-desc default + keyboard-operable headers; v3.5 section order untouched | ✓ |
| Preserve the current order exactly | Suppress MatchTable's default sort | |

**User's choice:** Sortable is an upgrade.

---

## Standings table structure

### Q1 — Restyle or convert?

| Option | Description | Selected |
|--------|-------------|----------|
| Restyle in place | Keep the raw `<table>` + inline-edit machinery; apply header/shell classes directly | ✓ |
| Convert to shadcn Table | Cleaner end state, rewrites working inline-edit code with no dedicated test file | |
| Decide it in the sketch | Visible difference is near zero — it's a code-structure call the sketch can't show | |

**User's choice:** Restyle in place.

### Q2 — Row tinting instinct going into the sketch?

| Option | Description | Selected |
|--------|-------------|----------|
| Semantic tints survive | Both tints encode real information, unlike the roster case | |
| Fully neutral everywhere | Strict consistency; our-team would need another cue | |
| Truly open in the sketch | No prior lean — mock tinted and neutral side by side and decide from the rendering | ✓ |

**User's choice:** Truly open in the sketch.
**Notes:** The user declined the recommended option and refused to pre-commit — this is the phase's one genuinely open design question.

### Q3 — What must the sketch show? *(multi-select)*

| Option | Description | Selected |
|--------|-------------|----------|
| Matches: tinted vs neutral | Under the maroon header with a realistic W/L/D + scheduled mix | ✓ |
| Standings: our-team row variants | Tinted vs neutral-with-another-cue, so neutral isn't judged as losing the signal | ✓ |
| Retuned tint shades | Lower opacity / shifted hues, in case today's values are just too strong | ✓ |
| Both tables on one page | Judge the two tinting systems together | ✓ |

**User's choice:** All four.

---

## Mobile card-stacks

### Q1 — What leads a match card?

| Option | Description | Selected |
|--------|-------------|----------|
| Opponent + score | Mirrors MatchScoreboard's result-first framing | ✓ |
| Date-led | Matches the table's date-desc default sort | |
| Decide in the sketch | | |

**User's choice:** Opponent + score.

### Q2 — Which fields survive?

| Option | Description | Selected |
|--------|-------------|----------|
| Drop Tournament and Status | Keep opponent, score, W/L/D, date, H/A | |
| Keep everything, two rows of metadata | ~130px+ cards, works against the tightening the roster sketch did | |
| Decide in the sketch | | |
| **Free text** | "Drop status, keep tournament when table is in the /matches view" | ✓ |

**User's choice:** Free text — a refinement of option 1.
**Notes:** Ties the card's field set to the same `hideTournamentColumn` prop from the MatchTable decision, so table and card stay consistent by construction rather than by independent specification. Reflected back and confirmed before continuing.

### Q3 — Tournament card shape?

| Option | Description | Selected |
|--------|-------------|----------|
| Name + actions on top, rest underneath | Directly mirrors roster's Compact A | |
| Name + format badge on top | Reads more like a label | |
| Decide in the sketch | Mock both and pick | ✓ |

**User's choice:** Decide in the sketch.

### Q4 — What about the other two tables on mobile?

| Option | Description | Selected |
|--------|-------------|----------|
| Standings scrolls, tournament-detail inherits | 11 numeric columns suit a wide table; detail list gets cards free via MatchTable reuse | ✓ |
| Card-stack the standings too | Expands the phase | |
| Suppress cards on tournament detail | Needs an extra prop to turn behavior off | |

**User's choice:** Standings scrolls, tournament-detail inherits.

### Q5 — Card action treatment?

| Option | Description | Selected |
|--------|-------------|----------|
| Same icon buttons as desktop | Pencil/trash, destructive-red last, `aria-label` each — identical to roster's cards | ✓ |
| No actions on mobile cards | Breaks TBL-05's "every desktop row action reachable from the card" | |
| Decide in the sketch | | |

**User's choice:** Same icon buttons as desktop.

---

## Claude's Discretion

- Names, file locations, and prop surfaces of the extracted table components and page shell
- Exact card heights and internal spacing within the ~96–104px "Compact A" density target
- Empty-state and loading-state styling on restyled pages
- Whether the page shell renders the title or accepts it as a slot
- Where `resultClass` / `resultBadgeClass` live once the duplicate is deleted
- Number of sketch variants beyond the four mandatory sets

## Deferred Ideas

- Restyling the stats and import tables (TBL-F1/F2) — shell only this phase
- Converting `LeagueStandingsTable` to shadcn Table — declined; companion to a future AggregateStatsTable conversion
- Card-stacking the standings on mobile — declined
- Match deletion from the tournament detail page — declined as scope creep

## Reviewed Todos (not folded)

- `2026-07-26-extract-confirm-target-guard-shared-helper.md` — matched at 0.4 on the literal keywords "resolves, phase"; already tagged `resolves_phase: 77`. False positive, not folded, not presented to the user.
