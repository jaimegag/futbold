# Phase 76: Match Events Timeline - Context

**Gathered:** 2026-08-01
**Status:** Ready for planning

<domain>
## Phase Boundary

Replace the always-on events **edit grid** on the match detail page
(`frontend/src/features/match/MatchDetailPage.tsx` → `MatchEventTable.tsx`) with a **read-first
chronological timeline** that anyone — manager or token viewer — sees by default. The timeline
carries the full event detail today's read-only viewer table silently drops. A manager can switch
the section to the existing edit grid via an "Edit events" control and back. Both the timeline and
the grid must be usable on a phone. Sketch-gated: a human-approved throwaway HTML mockup exists
before any React is written.

**In scope:** a new `MatchEventTimeline` read rendering; deletion of `MatchEventTable`'s read-only
branch; the timeline ↔ grid mode toggle and its unsaved-changes guard; mobile treatment of *both*
the timeline and the edit grid; the MATCH-11 sketch gate.

**Out of scope:** any backend/DB/API change to the match-event model (notably: recording opponent
cards or substitutions, or attributing an own goal to a player — see Deferred). The grid's
save/validation behaviour is unchanged. Squad, per-player Stats, and `MatchScoreboard` internals
are untouched.
</domain>

<decisions>
## Implementation Decisions

### Timeline layout & orientation
- **D-01:** **Single column with opponent entries visually offset and dimmed** — NOT a two-sided
  FotMob-style split. Rationale (verified in code, not assumed): every player picker in the events
  grid draws from `squadPlayers` / `allPlayers` — our roster (`MatchEventTable.tsx:35-36, 87-88`)
  — and `guestPlayerName` is a guest playing *for us*. The **only** representable opponent event is
  a goal, derived client-side as `isOpponentGoal` (`MatchEventTable.tsx:154`). A two-sided layout's
  opponent side would carry goals only, often one or two per match, sometimes zero.
- **D-02:** **Earliest-first ordering** (1' at top) — the match-narrative direction. Deliberately
  the opposite of the `date desc` convention on `/matches` and `/tournaments`; those order separate
  matches, this orders events *within* one match.
- **D-03:** **lucide-react glyphs, colour-coded by event type** (amber / red / neutral). Stays in
  the app's existing icon language (Phase 75's row actions are lucide). Not emoji, not literal card
  rectangles.
- **D-04:** Events section framed in the **Phase 75 `rounded-md` radius-clipped white shell, with
  NO maroon header bar**. The existing `<h2>Match Events</h2>` stays above it. A maroon header would
  read as a *table* header for something that isn't tabular.

### Timeline ↔ edit grid toggle
- **D-05:** **Manager and viewer both land on the timeline by default** — always, including when the
  match has zero events. Read-first is the phase premise; one default means one code path.
- **D-06:** **"Edit events" REPLACES the timeline with the grid** — mutually exclusive modes in one
  section. Not side-by-side (doubles the height of an already-long page, and the timeline would be
  stale until save) and not a dialog (the grid is a 457-line multi-row table, and MATCH-10 requires
  it phone-usable).
- **D-07:** Switching back from a **dirty** grid **warns and lets the manager choose** discard-or-stay.
  The grid holds all edits in local row state until "Save events", so a silent discard could erase a
  full match's entry. Mirrors the project's `confirm()` convention for irreversible actions.
- **D-08:** The control is a **text button right-aligned on the `<h2>Match Events</h2>` row**,
  swapping to "Back to timeline" while editing. Not an icon-only pencil (a bare pencil is unclear
  for a whole-section mode switch) and not a tab switcher (tabs present editing as co-equal to
  reading, cutting against read-first). **A viewer never sees it** (MATCH-09).

### Event rendering detail
- **D-09:** **Substitution = ONE entry with an inline arrow pair** (`Jae Kim ← Sam Oduya`).
  Grounded in the real roster, not a guess: 12 players, longest name **15** chars, average 13, none
  over 16 — worst-case inline is ~33 chars against a ~35-char phone budget. The free-text
  `guestPlayerName` is the only overflow risk; let it **wrap gracefully, never truncate**.
- **D-10:** **Goal assist = a muted SUB-LINE under the scorer**, deliberately NOT inline like D-09.
  Scorer + assist inline runs ~40 chars, past the same budget. It also ranks the scorer above the
  assister, matching how a goal is read.
- **D-11:** **Own goals AND opponent goals both render on the dimmed/offset side**, with distinct
  labels — "Own goal" vs "Opponent goal". Both are **permanently playerless**, and this is a
  server-side invariant, not a UI quirk: `MatchService.java:205-207` rejects any own goal carrying a
  `player_id`. Keeps the offset column meaning exactly one thing — *a goal we conceded*.
- **D-12:** Events with a **null minute sort LAST, under a quiet "minute not recorded" divider** —
  not inline with a dash (which would imply they happened late) and not first. Consistent with the
  `sortUndefined: 'last'` precedent on `/matches`.

### Mobile treatment of the edit grid
- **D-13:** Below `md`, **each event row becomes a stacked card** (type, player, minute, conditional
  field, delete) with full-width controls. Mirrors the Phase 75 card-stacks.
  **Defect to be aware of:** the grid today has `overflow-x-auto` (`MatchEventTable.tsx:262`) with
  **no `min-width`** — the exact defect just fixed in `LeagueStandingsTable` — so it *squeezes*
  rather than scrolls. MATCH-10 forbids horizontal scroll in this section, so the card path resolves
  it; do NOT "fix" it by adding a min-width and calling it done.
- **D-14:** **Delete `MatchEventTable`'s read-only branch** — the 3-column Type/Player/Minute viewer
  table. **Correct range is `MatchEventTable.tsx:214-255`**, verified by reading the file: the
  `if (!canWrite) { ... }` block closes at **255**, and the manager grid's `return (` starts at
  **257**. An earlier draft of this file said `214-260`; deleting through 260 would remove the
  retained grid's opening `return (`, its wrapper `<div>`, and its empty-state paragraph.
  A new **`MatchEventTimeline.tsx` is the ONLY read rendering**, shown to manager and viewer alike;
  `MatchEventTable` becomes manager-edit-only.
  Avoids two read renderings that can drift — the duplicate-table problem Phase 75 plan 05 spent
  effort eliminating.
- **D-15:** While editing on mobile, **"+ Add event" and "Save events" live in a sticky bottom
  action bar** so the commit action is reachable at any scroll position — important now that leaving
  a dirty grid warns (D-07).

### Claude's Discretion
- Exact icon choice per event type within lucide, and the precise tint values, subject to the
  approved sketch.
- Exact spacing/density of the timeline rows, the offset indent depth, and the divider styling.
- Whether `MatchEventTable` keeps its `canWrite` prop after D-14. Recommended: **keep it** as
  defence in depth, following Phase 75's rule that a visibility prop may only ever *remove*
  capability, never grant it.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & phase scope
- `.planning/REQUIREMENTS.md` — MATCH-07 … MATCH-11 (the five requirements this phase closes)
- `.planning/ROADMAP.md` § "Phase 76: Match Events Timeline" — goal + 5 success criteria

### Prior design decisions this phase builds on
- `.planning/milestones/v4.0-phases/72-match-view-redesign/72-CONTEXT.md` — `MatchScoreboard`
  (centred score, side-by-side names, home/away flip) and the low-prominence status pill. The
  timeline sits directly under this.
- `.planning/phases/75-table-design-rollout/sketch/APPROVED-SKETCH.md` — the v4.0 visual language
  MATCH-07 refers to: maroon `#8b1c1c` header, `rounded-md` radius-clipped shell, `#f8fafc` page
  background, card-stacks below `md`, `aria-label` on every icon-only button.
- `.planning/milestones/v2.4-phases/33-cards-page-sticky-fix/33-CONTEXT.md` — **read before
  implementing D-15.** A sticky bar on this codebase has already needed a dedicated bug-fix phase;
  the live precedent is `frontend/src/features/cards/CardsPage.tsx:92`
  (`sticky top-16 z-10 bg-background border-b ...`).

### Implementation surfaces
- `frontend/src/features/match/MatchEventTable.tsx` — 457 lines. Read-only branch at **214-255**
  (delete per D-14 — **not** 214-260; the block closes at 255 and the retained grid's `return (`
  starts at 257); manager grid from 257 (retain, restyle per D-13); `isOpponentGoal` derivation
  at **154**; own-goal/opponent-goal nulling at **43, 49**.
- `frontend/src/features/match/MatchDetailPage.tsx:395-407` — the "Match Events" section that hosts
  the toggle (D-08). **Correction:** an earlier draft said the `canWrite` ternary at 413-415 belongs
  to this section — it does not. That ternary is the **Player Stats** section's description text
  (`PlayerStatsTable` renders at 417). The Match Events section has **no existing `canWrite` branch**
  to imitate in place; the toggle's gating is new code.
- `frontend/src/types/match.ts:50-65` — the `MatchEvent` shape (all fields the timeline can show).
- `backend/src/main/java/com/futbold/match/MatchService.java:205-207` — the own-goal
  `null player_id` invariant behind D-11. **Do not design around attributing own goals.**

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `MatchScoreboard.tsx` — already exports `RESULT_CLASS` / `resultBadge`; the timeline sits beneath
  it and should not restate score information.
- `PageShell` / `PAGE_TITLE_CLASS` (`components/layout/PageShell.tsx`) and the shell conventions in
  `components/ui/brand-table.tsx` — D-04's bordered shell should reuse these values, not retype them.
- `MatchRowActions.tsx` (Phase 75) — the reference for icon buttons with `aria-label` and `sm`/`xs`
  size variants, if the card delete control (D-13) wants the same treatment.
- `CardsPage.tsx:92` — the working sticky-bar implementation to model D-15 on.

### Established Patterns
- **Sketch-first gate.** Phases 71, 72 and 75 each built a throwaway self-contained HTML mockup
  (no CDN, no build step, fabricated data) and got explicit human approval before any React.
  MATCH-11 mandates the same here. Fabricated names only — this repo has a real PII-leak history
  with minors' data (Phase 73).
- **Class composition without `cn()`/twMerge** in shared wrappers, so a caller's semantic class is
  never silently collapsed (Phase 75, `brand-table.tsx:66`).
- **`useCanWrite()` gates every write affordance**, and a visibility prop may only ever remove
  capability (`canWrite && !hideActions`), never grant it.
- **Assertion style:** this project has **no `@testing-library/jest-dom`**. Use `toBeTruthy()` /
  `toBeNull()`, never `toBeInTheDocument()` — it fails with "Invalid Chai property".
- **Test runs:** full-parallel `vitest run` is flaky on this machine; use `--no-file-parallelism`
  for the true result.

### Integration Points
- `MatchDetailPage.tsx` mounts `<MatchEventTable matchId squadPlayers allPlayers canWrite />` at
  395-417. The new timeline mounts in the same section; the toggle state lives here or in a small
  wrapper component.
- Goals and assists for per-player stats are **auto-computed from events** server-side
  (`MatchDetailPage.tsx:413-415`). The match score itself is entered manually and is NOT derived
  from events — the timeline is a read view over events only and must not imply it drives the score.

</code_context>

<specifics>
## Specific Ideas

- The user rejected two of my recommendations during discussion for the same reason: I had let
  **implementation convenience** colour the advice. Both were re-decided on evidence — D-01 on the
  event model's inability to attribute opponent cards/subs, D-09 on measured roster name lengths.
  **Downstream agents should not reopen D-01 or D-09 on effort grounds.**
- Timeline entry shape the user selected, verbatim from the chosen preview:

  ```
    12'  ⚽  Marco Ruiz
              assist: Tom Vance

    34'         ⚽  Opponent goal

    52'         ⚽  Own goal

    41'  ⇄  Jae Kim ← Sam Oduya

    ── minute not recorded ──

     –'  🟨  Andrés Vela
  ```
  (Emoji above are illustrative only — the build uses lucide glyphs per D-03.)

</specifics>

<deferred>
## Deferred Ideas

- **Extend the event model to record opponent cards and substitutions** (backend + migration). This
  is the honest prerequisite for a genuinely two-sided timeline; without it D-01's offset column is
  the right call. Own phase.
- **Attributing own goals to a scorer.** Currently forbidden by `MatchService.java:205-207`. Would
  require relaxing a server-side invariant — a deliberate data-model decision, not a UI change.
- **Half-time / period separators on the timeline.** Considered and dropped: there is no `half`
  field, so it would have to be inferred from `minute`, which breaks for the null-minute events D-12
  handles.

### Reviewed Todos (not folded)
- `2026-07-26-extract-confirm-target-guard-shared-helper.md` — matched on the keywords "type,
  phase" only. It is a bash/scripts refactor and belongs to **Phase 77**. Not folded.
- `2026-07-29-standings-inline-edit-missing-canwrite-gate.md` — matched on "edit, controls" only.
  It concerns `LeagueStandingsTable` on the tournament detail page, a different surface entirely.
  Tracked as `AR-75-03` in `75-SECURITY.md`. Not folded.

</deferred>

---

*Phase: 76-match-events-timeline*
*Context gathered: 2026-08-01*
