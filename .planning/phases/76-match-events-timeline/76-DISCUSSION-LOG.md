# Phase 76: Match Events Timeline - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-01
**Phase:** 76-match-events-timeline
**Areas discussed:** Timeline layout & orientation, Timeline ↔ edit grid toggle, Event rendering detail, Mobile treatment of the edit grid

---

## Timeline layout & orientation

### Q1 — Timeline shape (asked twice; first framing was rejected)

**First attempt — rejected by the user**, who asked whether the recommendation was driven by
implementation cost or mobile fit. It was partly both, and both were bad reasons:

- The mobile argument was weak — a two-sided layout collapsing to one column below `md` is a
  standard pattern (FotMob does exactly that), so both options satisfied MATCH-10.
- The cost argument ("two layouts to build and sketch") was optimising for Claude's effort and
  presenting it as design advice.

**Re-asked after checking the code.** The real constraint: every player picker draws from
`squadPlayers` / `allPlayers` (our roster, `MatchEventTable.tsx:35-36, 87-88`); `guestPlayerName` is
a guest playing *for us*. The only representable opponent event is a goal, derived as
`isOpponentGoal` (`:154`). A two-sided split's opponent side would be near-empty.

| Option | Description | Selected |
|--------|-------------|----------|
| Single column, icon rail | Opponent goals inline as ordinary entries | |
| Single column, opponent entries offset | Offset + dimmed, keeps an us-vs-them cue at the density the data supports | ✓ |
| Two-sided split anyway | Right layout if the model later grows opponent cards/subs | |

**User's choice:** Single column, opponent entries offset.
**Notes:** Keeps the run-of-play cue a two-sided layout would give, without paying for a lopsided split.

### Q2 — Ordering direction

| Option | Description | Selected |
|--------|-------------|----------|
| Earliest first (1' at top) | Match-narrative direction | ✓ |
| Latest first | Matches the date-desc convention on /matches and /tournaments | |
| You decide | | |

**User's choice:** Earliest first.
**Notes:** Deliberately opposite `/matches` — that list orders separate matches, this orders events within one.

### Q3 — Icon treatment

| Option | Description | Selected |
|--------|-------------|----------|
| Lucide, colour-coded by type | Stays in the app's existing icon language | ✓ |
| Literal card shapes + lucide | Most legible, mixes two icon idioms | |
| Emoji | Zero new components, renders inconsistently across platforms | |

**User's choice:** Lucide, colour-coded.

### Q4 — Section framing

| Option | Description | Selected |
|--------|-------------|----------|
| Bordered shell, no maroon header | Phase 75 shell, existing `<h2>` stays above | ✓ |
| Full BrandTable treatment | Maroon header strip | |
| Bare on the page | No shell | |

**User's choice:** Bordered shell, no maroon header.
**Notes:** A maroon bar reads as a table header for something non-tabular.

---

## Timeline ↔ edit grid toggle

### Q1 — Manager's default view

| Option | Description | Selected |
|--------|-------------|----------|
| Always timeline first | Same default for manager and viewer | ✓ |
| Timeline, grid when no events yet | Saves a click on the log-a-match path | |
| Remember last choice | Persist via localStorage | |

**User's choice:** Always timeline first.

### Q2 — What "Edit events" does

| Option | Description | Selected |
|--------|-------------|----------|
| Grid replaces the timeline | One section, two mutually exclusive modes | ✓ |
| Grid below, timeline stays | Cross-check while editing; doubles section height | |
| Grid in a dialog | Strong separation; cramped for a 457-line table | |

**User's choice:** Grid replaces the timeline.

### Q3 — Leaving a dirty grid

| Option | Description | Selected |
|--------|-------------|----------|
| Warn and let them choose | Confirm before discarding | ✓ |
| Discard silently | Simplest state model | |
| Keep edits in memory | Nothing lost until page unload | |

**User's choice:** Warn and let them choose.
**Notes:** The grid holds all edits locally until "Save events"; silent discard could erase a full match's entry.

### Q4 — Form of the control

| Option | Description | Selected |
|--------|-------------|----------|
| Text button on the heading row | Self-describing, mirrors PageShell's actions slot | ✓ |
| Icon-only pencil | Matches Phase 75 row actions; unclear for a section-wide mode switch | |
| Tab switcher | Discoverable, but presents editing as co-equal to reading | |

**User's choice:** Text button on the heading row.

---

## Event rendering detail

### Q1 — Substitution rendering (asked twice; first framing was rejected)

**First attempt — rejected by the user**, who asked whether stacked was recommended over inline
because inline is more complicated. It is not — same data, flex row vs flex column, negligible cost
difference. This was the second time implementation convenience had coloured a recommendation.

**Re-asked after measuring the real data** (aggregate query, no names retrieved): 12 players,
longest name **15** chars, average 13, none over 16. Worst-case inline ≈ 33 chars against a ~35-char
phone budget — so inline fits, and the original wrapping concern was largely unfounded.

| Option | Description | Selected |
|--------|-------------|----------|
| Inline arrow pair | Tidier, one line, fits the measured name lengths | ✓ |
| Stacked, out-player as muted sub-line | Immune to name length, costs two lines per sub | |
| Inline on desktop, stacked below md | Responsive swap | |

**User's choice:** Inline arrow pair.
**Notes:** Free-text `guestPlayerName` is the one overflow risk — wrap gracefully, never truncate.

### Q2 — Assist rendering

Same arithmetic gave the *opposite* answer, surfaced rather than defaulting to consistency with Q1:
scorer + assist inline ≈ 40 chars, past the ~35 budget.

| Option | Description | Selected |
|--------|-------------|----------|
| Muted sub-line under the scorer | Fits any width, ranks scorer above assister | ✓ |
| Inline, same as subs | Uniform with D-09 but wraps on a phone | |
| Assist name only, no label | Saves ~8 chars, relies on the icon being self-evident | |

**User's choice:** Muted sub-line.

### Q3 — Own goals and opponent goals

Grounded first: `MatchService.java:205-207` *enforces* that an own goal carries a null `player_id`,
so both kinds are permanently playerless — a server-side invariant, not a UI quirk.

| Option | Description | Selected |
|--------|-------------|----------|
| Both offset, distinct labels | Offset means one thing: a goal we conceded | ✓ |
| Own goal on our side, opponent offset | Truer to who acted; offset stops answering "who conceded" | |
| Both offset, own goal visually flagged | Clearest, one more visual state to define | |

**User's choice:** Both offset, distinct labels ("Own goal" / "Opponent goal").

### Q4 — Events with no minute

| Option | Description | Selected |
|--------|-------------|----------|
| Last, under a small divider | Clean chronological run, unplaced events clearly marked | ✓ |
| Last, inline with a dash | Lighter; implies they happened late | |
| First, before the timed run | Surfaces incomplete data; least-informative entries on top | |

**User's choice:** Last, under a "minute not recorded" divider.

---

## Mobile treatment of the edit grid

Surfaced before asking: the grid has `overflow-x-auto` (`MatchEventTable.tsx:262`) but **no
`min-width`** — the same defect just fixed in `LeagueStandingsTable` — so it squeezes rather than
scrolls.

### Q1 — Phone treatment

| Option | Description | Selected |
|--------|-------------|----------|
| Card per event below md | Full-width controls, no scroll, consistent with Phase 75 | ✓ |
| Give the table a min-width so it truly scrolls | The D-16 standings approach; MATCH-10 forbids h-scroll here | |
| Restyle in place, fluid controls | Least structural change; 5 form columns stay cramped at 375px | |

**User's choice:** Card per event below `md`.

### Q2 — Fate of the read-only viewer table

| Option | Description | Selected |
|--------|-------------|----------|
| Delete it — timeline is the only read view | Avoids two read renderings that can drift | ✓ |
| Keep as the manager's compact view | Still missing MATCH-08 detail; a third mode | |
| Keep it, extend to full detail | Doubles the surface that must stay correct | |

**User's choice:** Delete it.

### Q3 — Reaching Save in card mode

| Option | Description | Selected |
|--------|-------------|----------|
| Sticky bottom action bar | Add/Save reachable at any scroll position | ✓ |
| Leave it inline below the cards | No new pattern; long scroll to commit | |
| Also put Save on the heading row | Two Save buttons for one action | |

**User's choice:** Sticky bottom action bar.
**Notes:** Precedent verified at `CardsPage.tsx:92`; Phase 33 (v2.4) already fixed a sticky bug there.

---

## Claude's Discretion

- Exact lucide icon per event type and precise tint values, subject to the approved sketch.
- Timeline row spacing/density, offset indent depth, and divider styling.
- Whether `MatchEventTable` retains its `canWrite` prop after the read-only branch is deleted.
  Recommended: keep it as defence in depth (Phase 75's "a prop may only remove capability" rule).

## Deferred Ideas

- Extend the event model to record **opponent cards and substitutions** (backend + migration) — the
  honest prerequisite for a genuinely two-sided timeline.
- **Attributing own goals to a scorer** — currently forbidden by `MatchService.java:205-207`.
- **Half-time / period separators** — no `half` field exists; inferring from `minute` breaks for the
  null-minute events.

## Process Note

Two of four recommendations in this discussion were rejected by the user on the grounds that they
were justified by implementation convenience rather than by the design problem. Both were re-decided
against evidence gathered afterwards (the event model's attribution limits; measured roster name
lengths). Worth carrying into future discussions: ground recommendations in the user's data and
constraints, and treat build effort as Claude's problem, not an input to the user's design choice.
