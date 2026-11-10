Approved 2026-08-01

# Match Events Timeline — Approved Design Contract

This is the binding design contract for `76-02-PLAN.md` through `76-04-PLAN.md`. It was produced by
human review of `timeline-desktop.html` and `timeline-mobile.html` (final revision, commit
`ad9873e` — rendering the approved combination after an amendment to the GOAL glyph). Where this
document conflicts with `76-CONTEXT.md`, **this document wins** — except that D-01 (single column,
opponent entries offset and dimmed) and D-09 (one inline substitution arrow pair) are closed on
evidence and may not be overridden by anything, including this document.

## D-03 pick — AMENDED (split decision: three lucide glyphs + one custom SVG)

**Cards and substitution — Variant A, unchanged from the sketch comparison:**

| Event type      | Icon                              | Colour value |
|------------------|-----------------------------------|--------------|
| YELLOW_CARD      | lucide `RectangleVertical`        | `#f59e0b` (amber) |
| RED_CARD         | lucide `RectangleVertical`        | `#dc2626` (red) |
| SUBSTITUTION     | lucide `ArrowLeftRight`           | `#0f172a` (slate/neutral) |

**GOAL — NOT lucide. This is a deliberate, scoped amendment to D-03.** `76-CONTEXT.md` D-03 says
"lucide-react glyphs, colour-coded by event type." Neither lucide candidate actually rendered
convincingly at 18px: `Goal` depicts a pennant flag on a pole (reads as a checkpoint marker, not a
ball) and `CircleDot` is a generic circle with no football association. The human was shown three
replacement candidates — lucide `Volleyball`, lucide `Dribbble`, and a custom hand-drawn football
outline — and chose the **custom football SVG**. **The exception is scoped to the GOAL glyph
only** — the other three event types keep their lucide icons unchanged.

Exact geometry (inline in the codebase, not imported from `lucide-react`):

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="#8b1c1c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <path d="M12 7.2 15.8 10l-1.45 4.5h-4.7L8.2 10z"/>
  <path d="M12 7.2V2.6M15.8 10l4.3-1.5M14.35 14.5l2.8 3.6M9.65 14.5l-2.8 3.6M8.2 10 3.9 8.5"/>
</svg>
```

Colour value: `#8b1c1c` (maroon-light), `stroke-width: 2`, round caps/joins, `fill: none`, `viewBox="0 0 24 24"`.

**Build translation:** create one small local component (e.g. `GoalIcon.tsx` or an inline SVG
constant in `MatchEventTimeline.tsx` — Claude's discretion in 76-02) exporting this exact path data,
sized and colored identically to the lucide icons it sits beside (same `width`/`height` props,
`currentColor` or the literal `#8b1c1c`). Do **not** substitute a different lucide icon at build
time on the theory that "some `Goal`-like icon" is close enough — this exact geometry was the
approved pick, not an approximation of it.

## D-11 pick — Offset A (single answer)

**Chosen:** 24px indent, 0.55 opacity, applied to the playerless "Opponent goal" and "Own goal"
entries. Offset B (40px indent / 0.35 opacity) was reviewed and **rejected** — the sketch's
`timeline-desktop.html` marks it explicitly as REJECTED (dimmed + grayscale block) so it cannot be
mistaken for the shipped treatment.

- Exact indent: `margin-left: 24px` on the icon+body wrapper (the minute rail stays at its normal
  column position — only the glyph and text shift right).
- Exact dim: `opacity: 0.55` on the whole row.
- Label strings, exact: **"Opponent goal"** and **"Own goal"** — both entries are permanently
  playerless. This is a server-side invariant, not a styling choice: `MatchService.java:205-207`
  rejects any own goal carrying a `player_id`. No player name may ever render on either row.

## No other tweaks

Rail width, row density, card padding, the assist sub-line treatment, sticky-bar behaviour, and the
mobile substitution/guest-name handling were all reviewed against the sketch and accepted exactly as
rendered — no additional adjustments beyond the D-03 amendment and the D-11 pick above.

## Inherited and unchanged from the v4.0 / Phase 75 visual contract

- Section shell (D-04): `rounded-md border overflow-hidden bg-white` — **no maroon header bar** on
  this section (a maroon bar would read as a table header for something that is not tabular). The
  existing `<h2>Match Events</h2>` stays above the shell, unchanged.
- Page background `#f8fafc`, `min-height: 100vh`.
- `md` breakpoint (~768px) for the mobile card-stack conversion.
- Phase 75 card-stack surface: `bg-white rounded-md border p-3`.
- Muted secondary text `#64748b`; destructive red `#dc2626`; amber family for yellow cards
  (`#f59e0b`); red family for red cards (`#dc2626`).

## Locked and restated for the build (already decided in `76-CONTEXT.md`, merely rendered by the sketch — not reopened)

- **D-01** — single column, opponent-goal entries visually offset and dimmed, **never** a two-sided
  split timeline. Closed on evidence: every player picker draws from the roster, and the only
  representable opponent event is a goal (`isOpponentGoal` derived client-side, no server flag).
- **D-02** — earliest-first ordering (1' at the top), the match-narrative direction.
- **D-05** — the timeline is the default mode for manager and viewer alike, including at zero
  events. One default, one code path.
- **D-06** — "Edit events" REPLACES the timeline with the grid, mutually exclusive modes in one
  section. Never side-by-side, never a dialog.
- **D-07** — switching back from a **dirty** grid raises a blocking `window.confirm()` offering
  discard-or-stay — the project's existing `confirm()` convention, not a custom two-button dialog.
- **D-08** — the toggle is a text button right-aligned on the `<h2>Match Events</h2>` row, swapping
  to "Back to timeline" while editing. **A viewer never sees this control at all** (MATCH-09).
- **D-09** — substitution renders as ONE entry with an inline arrow pair (e.g. `Christopher Diaz ←
  Sebastian Ortiz`). Closed on evidence: 12 real players, longest name 15 chars, worst-case inline
  ~33 chars against a ~35-char phone budget. The free-text guest name field wraps gracefully,
  **never truncates** — proven at 375px with a 29-character fabricated guest name in the sketch.
- **D-10** — a goal's assist renders as a muted **sub-line** under the scorer (e.g. `assist: Tom
  Vance`), never inline beside it.
- **D-12** — null-minute events sort LAST, under a quiet "minute not recorded" divider. The minute
  rail shows `–'` (en dash + apostrophe) for these entries.
- **D-13** — below `md`, each edit-grid row becomes a stacked card (Type, Player, Minute,
  conditional field, delete) with full-width controls. This REPLACES horizontal scroll entirely —
  the grid today has `overflow-x-auto` with no `min-width` (squeezes rather than scrolls); a
  `min-width` fix is explicitly NOT the answer, MATCH-10 forbids horizontal scroll in this section.
- **D-14** — `MatchEventTable`'s read-only branch is **deleted**. **Correct range is
  `MatchEventTable.tsx:214-255`** (verified by reading the file: the `if (!canWrite) { ... }` block
  closes at 255; the manager grid's `return (` starts fresh at 257) — **not** `214-260`. A new
  `MatchEventTimeline.tsx` becomes the ONLY read rendering, shown to manager and viewer alike;
  `MatchEventTable` becomes manager-edit-only.
- **D-15** — while editing on mobile, "+ Add event" and "Save events" live in a sticky bottom action
  bar (`position: sticky; bottom: 0`, solid background, top border, z-10 — below Radix's z-50
  overlay tier) so the commit action stays reachable at any scroll position.
- **Minute rail rendering:** right-aligned, tabular figures (`font-variant-numeric: tabular-nums`),
  apostrophe suffix (`12'`). A null minute shows `–'` in the rail (en dash + apostrophe), not a plain
  dash and not left blank.

## No-Regress Conventions (explicit — must NOT regress in the React build)

- **`useCanWrite()` gates every write affordance.** The "Edit events" toggle is never rendered for a
  viewer (MATCH-09) — gate it with `{canWrite && (...)}` exactly like every other write affordance
  in `MatchDetailPage.tsx` (lines 12, 82, 214, 265, 392, 405, 417). A visibility prop may only ever
  **remove** capability, never grant it (Claude's Discretion note in `76-CONTEXT.md`: keep
  `MatchEventTable`'s `canWrite` prop as defense-in-depth even though only the manager path reaches
  it post-D-14).
- **Every icon-only button carries an `aria-label`** — `title` alone is insufficient for screen
  readers/keyboard users. This applies to the mobile card-stack's delete control (carrying
  `aria-label="Remove event"`, unchanged from today's inline button) and any icon-only control
  introduced by the toggle or the timeline.
- **The edit grid's save and validation behaviour is unchanged.** Bulk-replace via
  `useBulkReplaceEvents`, substitution still requires both player-on and player-off
  (`MatchEventTable.tsx`'s existing `validate()`), own-goal/opponent-goal nulling of `playerId` and
  `guestPlayerName` in `rowToRequest` (lines 43, 49) stays exactly as implemented.
- **The timeline is a read view over events ONLY.** It must never imply it drives the match score —
  the score is entered manually via the "Update result" section and is NOT derived from events
  (`MatchDetailPage.tsx:264-387`). The timeline renders only fields already present on `MatchEvent`
  (`types/match.ts:50-65`), which the token-viewer endpoint already returns — no new field, no new
  endpoint, no new join.
- **Assertion style:** this project has no `@testing-library/jest-dom` configured. New tests for
  `MatchEventTimeline.test.tsx` must use `.toBeTruthy()` / `.toBeNull()` / direct property reads,
  never `.toBeInTheDocument()` — it fails at runtime with "Invalid Chai property".
- **Frontend test gate (CLAUDE.md):** every plan touching `frontend/` in 76-02 through 76-04 must
  run `cd frontend && npm run lint && npm run test && npm run build` as part of its verification.

## Out of Scope (explicit — do not touch in 76-02 through 76-04)

- **No backend, DB, API, or migration change.** Opponent cards and opponent substitutions remain
  unrepresentable in the event model; own goals remain unattributable to a scorer
  (`MatchService.java:205-207` stays as-is). These are deferred to a future milestone per
  `76-CONTEXT.md`'s "Deferred Ideas" section.
- **The edit grid's entry flow is not redesigned.** The bulk-replace save/validation behaviour, the
  `<Select>`-based player pickers, and the row-add/row-remove interaction all keep working exactly
  as they do today — only the visual container changes (D-13's card-stack below `md`).
- **`MatchScoreboard`, `SquadPicker`, and `PlayerStatsTable` are untouched.** The timeline sits below
  the scoreboard and above/around the Squad and Player Stats sections without altering any of them.
- **Half-time / period separators are deliberately dropped.** There is no `half` field on
  `MatchEvent`, and inferring one from `minute` would break for the null-minute events D-12 handles.

## Reference Artifacts

- `.planning/phases/76-match-events-timeline/sketch/timeline-desktop.html` — approved desktop
  direction (commit `ad9873e`): "Timeline - baseline" section renders the actual approved
  combination (custom football goal, Variant A cards/substitution, Offset A); the D-03 and D-11
  comparison sections below it are kept for provenance, explicitly labelled Approved/Rejected.
- `.planning/phases/76-match-events-timeline/sketch/timeline-mobile.html` — approved mobile
  direction (commit `ad9873e`): the 375px timeline stress test (D-09 worst-case names, guest-name
  wrap) using the approved football glyph, the D-13 edit-grid card-stack, and the D-15 sticky bottom
  action bar.
