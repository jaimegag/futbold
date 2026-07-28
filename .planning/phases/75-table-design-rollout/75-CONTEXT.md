# Phase 75: Table Design Rollout - Context

**Gathered:** 2026-07-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Roll the **already-approved** Phase 71 roster table treatment out to the remaining primary table
views: `/matches`, `/tournaments`, and the tournament detail page's standings + matches tables —
plus mobile card-stacks for the two list pages. Delivers TBL-01 through TBL-05.

This is a **restyle-and-reuse** phase. The visual language is not being invented here — it was
locked by `71-roster-redesign/sketch/APPROVED-SKETCH.md` and shipped. The one genuinely open
design question is row tinting (TBL-01), which the sketch must resolve.

**In scope:**
- A human-approved throwaway HTML mockup gating all React work (TBL-01), resolving the row-tint
  question with the four variant sets in D-12.
- Shared table components extracted from the roster's inline styling, with the roster itself
  refactored onto them (D-01, D-02).
- A shared page-shell component applied **app-wide** to manager pages (D-03).
- `/matches` and `/tournaments` restyled + mobile card-stacks (TBL-02, TBL-03, TBL-05).
- Tournament detail: `LeagueStandingsTable` restyled in place; the hand-rolled matches table
  replaced by `<MatchTable>` (TBL-04).

**Out of scope (hard boundaries):**
- **Do NOT restyle the stats or import tables** — `AggregateStatsTable`, `TopPerformersTable`,
  `PositionBreakdownTable`, `ImportHistoryTable`, `ImportPreviewTable` are deferred as TBL-F1/F2.
  Those pages receive the page **shell** only (D-04). A white table on the new background is the
  intended, accepted intermediate state.
- **Do NOT add capabilities.** No Delete on the tournament detail page (D-07); no new columns, no
  new filters, no new actions anywhere.
- **Do NOT regress** the v3.5 UX-08 section order (LEAGUE = standings above matches; CUP =
  matches then bracket) — an RTL regression test guards it.
- **Do NOT regress** existing table behaviors: `/matches` date-desc default + nulls-last,
  `/tournaments` start-date-desc + nulls-last, `sortDescFirst: true` on `accessorFn` date columns,
  `SortableHeader`'s button-in-`th` + `aria-sort` a11y contract.
- No backend changes, no schema changes, no new API calls.

</domain>

<decisions>
## Implementation Decisions

### Style reuse & page shell

- **D-01:** **Extract shared table components.** The roster's treatment currently lives as inline
  Tailwind magic strings in `PlayerTable.tsx` (e.g.
  `bg-[#8b1c1c] hover:bg-[#8b1c1c] border-b-0 [&_th]:!text-[#fdecec] [&_th]:font-bold`). Rolling
  out to four more tables by copying would create five copies of the palette. Instead, extract
  components (a `<BrandTable>` / `<BrandTableHeader>`-shaped wrapper over the shadcn primitives)
  carrying the maroon header + radius-clipped shell. **Rejected:** exporting bare class constants
  (each table still wires its own structure) and per-table copy-paste (the exact drift class
  Phase 70 centralized the position vocabulary to eliminate).
- **D-02:** **Refactor the roster onto the shared components.** `/players` is shipped and UAT'd, but
  leaving it on its inline copy means two definitions exist from day one — defeating D-01.
  Rendered output should be byte-identical since the classes only move; `PlayerTable.test.tsx`
  plus the frontend gate are the safety net.
- **D-03:** **App-wide shared page shell.** Extract a page-shell component (the `min-h-screen
  bg-[#f8fafc] px-4 py-6 md:p-6` background + maroon-underlined title) and apply it to **every**
  manager page, not just this phase's — so `/stats`, `/cards`, and `/import` stop reading as a
  different app. This is a deliberate, user-approved extension beyond the three pages named in
  TBL-02/03/04.
- **D-04:** **The shell spreads; the deferred tables do not.** On `/stats`, `/cards`, and `/import`
  apply the page background and underlined title **only**. Their tables keep their current
  styling entirely. `AggregateStatsTable` in particular is a raw `<table>` needing a structural
  conversion, which is precisely why TBL-F1 deferred it. Do not touch it.
- **D-05:** **Per-page max-widths are preserved.** The shell takes max-width as a prop. `/matches`
  stays `max-w-6xl` (7 columns), the others stay `max-w-5xl`. Nothing gets narrower than today.

### In-tournament matches table

- **D-06:** **Delete the hand-rolled copy; reuse `<MatchTable>`.** `TournamentDetailPage.tsx`
  (~lines 126–186) hand-rolls a `<table>` duplicating `MatchTable`'s exact six columns
  (Date/Opponent/Score/Result/H-A/Status) **and** re-declaring its own `resultClass` /
  `resultBadgeClass` helpers with the same color values. Replace it with `<MatchTable>` so there
  is one table definition and one set of result colors, and so the restyle + mobile card-stack
  come for free. **Rejected:** restyling the duplicate in place (drift survives) and extracting
  only the color helpers (two table implementations survive).
- **D-07:** **`MatchTable` gains explicit column-visibility props** — e.g. `hideTournamentColumn` /
  `hideActions` — which tournament detail passes. Follows the precedent of the existing
  `canWrite` prop. **Rejected:** auto-detecting a single shared `tournamentName` from the data
  (implicit behavior that surprises later readers).
- **D-08:** **No Delete action on the tournament detail page.** Today match deletion happens only
  from `/matches`; reuse must not smuggle a destructive action onto a surface that never had one.
  Pass the hide-actions prop.
- **D-09:** **Sortable headers on the tournament matches list are an accepted upgrade.** The list is
  currently unsorted with static headers; via `<MatchTable>` it gains date-desc default plus
  keyboard-operable sortable headers, consistent with `/matches`. The v3.5 section order is
  unaffected.

### Standings table

- **D-10:** **Restyle `LeagueStandingsTable` in place — do NOT convert it to shadcn Table.** It is a
  raw `<table>` (11 columns) with inline row editing that swaps `<Input>` fields into cells, plus
  an add-team form, and it has **no dedicated test file**. Apply the maroon header + shell classes
  directly to the existing markup. TBL-04 asks for visual consistency, not a structural rewrite;
  the visible difference between the two approaches is near zero while the risk is not.
- **D-11:** **The standings table does not adopt the shared table components** — it keeps its own
  markup by construction of D-10. Accepted asymmetry: the shared components are for the shadcn
  tables. Note this explicitly wherever the components are documented so a later reader does not
  mistake it for an oversight.

### Row tinting (TBL-01 — the open question)

- **D-12:** **Genuinely open — the sketch decides, with no prior lean.** Two tints are in play:
  `MatchTable`'s W/L/D row tinting (`bg-green-50` / `bg-red-50` / `bg-amber-50`) and
  `LeagueStandingsTable`'s `bg-muted/50` on the `isOurTeam` row. The approved roster contract says
  data rows stay neutral, but that was decided where tinting carried no meaning; here both tints
  encode real information. The user declined to pre-commit either way.

  **The sketch MUST present all four of these to be decidable:**
  1. `/matches` rendered **tinted vs neutral** under the maroon header, with a realistic mix of
     W/L/D and scheduled rows — to see whether green/red/amber fights the maroon.
  2. Standings with the our-team row **tinted vs neutral-with-another-cue** (bold, left marker,
     or a small badge) — so "neutral" is not evaluated as simply losing the signal.
  3. **Retuned tint shades** — lower-opacity or hue-shifted variants that coexist better with the
     maroon header, in case today's `bg-*-50` values are merely too strong rather than wrong.
  4. **Both tables on one page** — so the two tinting systems are judged together. They would
     never appear side by side in the real app, but inconsistency between them would be obvious.

### Mobile card-stacks

- **D-13:** **Match card leads opponent + score + W/L/D badge** in the top row; date and H/A tuck
  underneath as muted metadata. Mirrors how the Phase 72 `MatchScoreboard` already frames a match —
  result first. **Rejected:** date-led.
- **D-14:** **Status is dropped from the match card; Tournament is conditional.** Status is
  low-value — the same judgment Phase 72 made when it demoted status to a low-prominence pill.
  Tournament appears on the card **only when the table is showing its Tournament column** (i.e.
  on `/matches`, not on tournament detail) — the card's field set follows the same
  `hideTournamentColumn` prop from D-07, so table and card stay consistent by construction.
- **D-15:** **The tournament card's shape is decided in the sketch.** Two candidates to mock: (a)
  name + the two action icons in the top row with format badge / season / start date underneath —
  directly mirroring roster's Compact A; (b) name + format badge on top with actions on the row
  below. Not pre-locked.
- **D-16:** **Standings stays a horizontally-scrolling table on mobile.** Eleven numeric columns are
  one of the few things a wide scrolling table genuinely does better than cards. No card-stack.
- **D-17:** **The tournament-detail matches list inherits the card-stack** automatically as a
  consequence of D-06 — no extra prop, no suppression.
- **D-18:** **Card actions use the same icon buttons as desktop** — pencil = Edit, trash = Delete,
  destructive-red and positioned last, each with an `aria-label`. Identical to roster's cards; tap
  targets keep roster's proven sizing. Satisfies TBL-05's "every desktop row action reachable from
  the card."

### Claude's Discretion

- Exact names/shape of the extracted table components and page shell (D-01, D-03) — naming,
  file location, prop surface, and whether header styling is a component or a variant.
- Exact card heights and internal spacing, within roster's ~96–104px "Compact A" density target.
- Empty-state and loading-state styling on the restyled pages — restyle lightly to match; keep
  the existing copy.
- Whether the shared page shell renders the title itself or accepts it as a slot.
- How `resultClass` / `resultBadgeClass` are hosted once the duplicate is deleted (D-06).
- Number of sketch variants per comparison, beyond the four mandatory sets in D-12.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & roadmap
- `.planning/REQUIREMENTS.md` — TBL-01..TBL-05 (this phase), the **Future Requirements** entries
  TBL-F1/TBL-F2 (stats + import tables — deferred, do not touch), and the **Out of Scope** table
- `.planning/ROADMAP.md` §"Phase 75: Table Design Rollout" — goal + 5 success criteria

### The binding design contract (MANDATORY — this is the source of the visual language)
- `.planning/milestones/v4.0-phases/71-roster-redesign/sketch/APPROVED-SKETCH.md` — the approved
  roster contract: maroon `#8b1c1c` **inverted onto the header row** (`#450a0a` explicitly
  rejected for this placement), `#fdecec` header label text, neutral white data rows, `#f8fafc`
  page background, 3px maroon title underline, 12px vertical cell padding, icon-button row actions
  with divider-separated destructive Delete, `md` breakpoint for the card-stack, "Compact A"
  card density (~96–104px)
- `.planning/milestones/v4.0-phases/71-roster-redesign/sketch/roster-desktop.html` — approved
  desktop rendering
- `.planning/milestones/v4.0-phases/71-roster-redesign/sketch/roster-mobile.html` — approved
  mobile rendering, Compact A variant
- `.planning/milestones/v4.0-phases/71-roster-redesign/71-CONTEXT.md` — the decisions behind the
  contract (note: D-01's active-row-tint description there was **superseded** by APPROVED-SKETCH.md)

### Sketch-first workflow (MANDATORY for TBL-01)
- `.claude/skills/sketch-findings-futbold/SKILL.md` — validated palette (maroon `#450a0a` /
  `#8b1c1c`, platinum `#b8b8c8`), shadows, theme CSS; the skill to run for the throwaway sketch
- `.claude/skills/sketch-findings-futbold/sources/themes/default.css` — theme CSS variables

### Prior phase (adjacent visual work)
- `.planning/milestones/v4.0-phases/72-match-view-redesign/72-CONTEXT.md` — the "relocate status
  rather than remove it" reasoning that D-14 leans on
- `.planning/milestones/v4.0-phases/72-match-view-redesign/sketch/APPROVED-SKETCH.md` —
  `MatchScoreboard`'s framing, which D-13's card ordering mirrors

### Conventions
- `CLAUDE.md` §UI Components — avatar `player.id % PALETTE.length` in card contexts,
  `(hash >>> 0) % N` for unsigned hash modulo, position badge red-scale gradient
- `CLAUDE.md` §API Conventions — Delete requires a `confirm()` guard (irreversible);
  Deactivate/Reactivate reversible
- `CLAUDE.md` §"Testing & Verification" — **mandatory frontend gate:
  `cd frontend && npm run lint && npm run test` plus `npm run build` for the type-check, all green
  before the phase is complete.** CI's `test-frontend` job gates deploy in both workflows.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/roster/PlayerTable.tsx` — the reference implementation of the approved
  treatment (desktop table + mobile card-stack in one component). Source for the extraction in
  D-01/D-02.
- `frontend/src/features/roster/RosterPage.tsx` — the reference page shell
  (`min-h-screen bg-[#f8fafc] px-4 py-6 md:p-6`, `max-w-5xl`, maroon-underlined `<h1>`). Source
  for the shell extraction in D-03.
- `frontend/src/features/roster/PlayerRowActions.tsx` — icon-button row actions with `size`
  variants (`sm`/`xs`) already supporting both desktop and card contexts; the model for D-18.
- `frontend/src/components/SortableHeader.tsx` — shared button-in-`th` + `aria-sort` header, already
  consumed by MatchTable, TournamentTable, and PlayerTable. Must keep working through the restyle.
- `frontend/src/components/ui/table.tsx` — shadcn Table primitives the shared components wrap.
- `frontend/src/types/match.ts` — `formatMatchScore` (the single source for `2 (4) : 2 (3)`
  penalty notation), already used by both MatchTable and the duplicate being deleted.

### Established Patterns
- Maroon is applied by **inverting the header row**, never by tinting data rows (per the approved
  contract) — the open question in D-12 is only about *semantic* tints that predate it.
- Mobile switches at the Tailwind `md` breakpoint (`hidden md:block` / `md:hidden`), consistent
  with the AppNav mobile-nav convention.
- TanStack Table date columns use `accessorFn` + explicit `sortDescFirst: true` and
  `sortUndefined: 'last'` — v3.3 Phase 58 established both; neither may regress.
- Query keys come exclusively from the `queryKeys` factory (an ESLint rule bans raw array literals).

### Integration Points
- `/matches` → `MatchesPage` → `MatchTable`; `/tournaments` → `TournamentPage` → `TournamentTable`;
  `/tournaments/:id` → `TournamentDetailPage` → `LeagueStandingsTable` + the hand-rolled matches
  table (being deleted) + `CupBracketSection` (untouched).
- After D-06, `TournamentDetailPage` imports `MatchTable` — a new cross-feature import from
  `features/tournament` into `features/match`.
- Existing test files that will need updating or will act as regression nets:
  `MatchTable.test.tsx`, `TournamentTable.test.tsx`, `PlayerTable.test.tsx`,
  `TournamentDetailPage.test.tsx` (holds the v3.5 section-order assertions).

### Watch-outs
- `TournamentDetailPage.test.tsx` asserts LEAGUE section order — replacing the matches table must
  keep those assertions passing without relaxing them.
- `LeagueStandingsTable` has no dedicated test file; D-10's restyle-in-place keeps that risk low,
  but any change to its inline-edit flow is unguarded.
- `MatchesPage`/`TournamentPage` currently return bare `<div className="p-6 …">` for loading and
  error states — those need the shell too, or the background will flash on load (roster already
  handles this correctly; copy its approach).

</code_context>

<specifics>
## Specific Ideas

- "Apply the new UI table format we just released in the roster view (maroon header, selection
  highlight, page background color, etc.) to the other views with a table: tournaments, matches"
  — the user's framing of this phase.
- The match card's field set should track the table's columns automatically rather than being
  independently specified — the user's refinement of D-14: keep Tournament on the card *when the
  table is in the `/matches` view*, drop it on tournament detail.
- The row-tint sketch is explicitly a **decision-making artifact**, not a rubber stamp: the user
  asked for all four variant sets (tinted-vs-neutral matches, our-team-row alternatives, retuned
  shades, and both tables combined) rather than a single recommended rendering.

</specifics>

<deferred>
## Deferred Ideas

- **Restyling the stats and import tables** — `AggregateStatsTable` (raw `<table>`, needs a
  structural conversion), `TopPerformersTable`, `PositionBreakdownTable`, `ImportHistoryTable`,
  `ImportPreviewTable`. Tracked as TBL-F1/TBL-F2 in REQUIREMENTS.md. Those pages get the shell
  only this phase (D-04).
- **Converting `LeagueStandingsTable` to shadcn Table** — considered and declined (D-10). A
  natural companion to TBL-F1's `AggregateStatsTable` conversion whenever that happens.
- **Card-stacking the standings table on mobile** — declined (D-16); a wide scrolling table suits
  an 11-column league table better.
- **Match deletion from the tournament detail page** — declined as scope creep (D-08).

### Reviewed Todos (not folded)
- `2026-07-26-extract-confirm-target-guard-shared-helper.md` — matched Phase 75 at score 0.4, but
  only on the literal keywords "resolves, phase". It is already tagged `resolves_phase: 77` and
  belongs to the DB Import Guard track. Not folded.

</deferred>

---

*Phase: 75-table-design-rollout*
*Context gathered: 2026-07-28*
