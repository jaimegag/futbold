# Phase 97: CSV Import — OUT-only Substitution - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-16
**Phase:** 97-CSV Import — OUT-only Substitution
**Areas discussed:** Timeline rendering, Edit grid regression, Parser semantics, Test fixture strategy

---

## Timeline rendering

### Primary line

| Option | Description | Selected |
|--------|-------------|----------|
| Name alone | Just 'Archie'. Direction carried by a distinct glyph plus the screen-reader label. Cleanest; an arrow with nothing on the other side is what reads badly today | ✓ |
| 'Archie off' | Explicit word after the name, no arrow. Unambiguous in a screenshot but introduces a text convention no other event type uses | |
| '↓ Archie' | Down-arrow prefix replacing the '←'. Keeps an inline directional cue but doubles up with the icon-column glyph | |

**User's choice:** Name alone

### Glyph

| Option | Description | Selected |
|--------|-------------|----------|
| ArrowDown | Reads as 'going off' at 18px, same visual family as the existing arrow glyph, keeps tint #0f172a | ✓ |
| UserMinus | Most semantically precise (player removed, not replaced) but busier at 18px | |
| LogOut | Door-and-arrow exit metaphor; reads more like 'sign out' than 'leaves the pitch' | |
| Keep ArrowLeftRight | Simplest change, but the glyph claims an exchange that didn't happen | |

**User's choice:** ArrowDown
**Notes:** Verified present in the installed lucide-react 0.575.0 before being offered, along with all other candidates.

### Screen-reader label

| Option | Description | Selected |
|--------|-------------|----------|
| 'Player off' | Accurate, and distinguishes it from a normal sub in audio where the glyph carries nothing | ✓ |
| 'Substitution, no replacement' | Most explicit, keeps the word 'substitution'; verbose to hear repeatedly | |
| Keep 'Substitution' | No change; a screen-reader user then cannot tell this from a normal sub | |

**User's choice:** 'Player off'

### Prominence

| Option | Description | Selected |
|--------|-------------|----------|
| No — full prominence | Render like any other team event; the offset+dimmed treatment means 'no attributable player on our side', which does not apply here | ✓ |
| Yes — offset and dimmed | Signals visually that the team played a player down, at the cost of that treatment's existing meaning | |

**User's choice:** No — full prominence

---

## Edit grid regression

### The 'Player on is required' block

| Option | Description | Selected |
|--------|-------------|----------|
| Require only player-off | Drop the rule so the grid matches what MatchService already enforces; one deleted branch fixes both the import regression and manual entry | ✓ |
| Relax only for imported rows | Needs a new `source` field plumbed through MatchEvent's DTO and the frontend type purely to support the exception | |
| Leave the rule as-is | Import succeeds and the timeline renders, but the match's event grid becomes unsaveable | |

**User's choice:** Require only player-off
**Notes:** Surfaced by the codebase scout, not by the ROADMAP's success criteria. `MatchEventTable`
seeds rows from existing events and checks player-on *before* player-off, so criteria 1 and 2 would
otherwise have shipped green over a match whose event grid could not be saved. Accepted consequence:
manual OUT-only entry becomes possible too.

### Empty 'On:' field

| Option | Description | Selected |
|--------|-------------|----------|
| Add a 'None' placeholder | Reuses the pattern the Assist select already uses in the same file, so empty reads as deliberate | ✓ |
| Silently permitted | Smallest diff, but an empty select looks like a field the manager forgot to fill in | |

**User's choice:** Add a 'None' placeholder

---

## Parser semantics

### Recognition strictness

| Option | Description | Selected |
|--------|-------------|----------|
| Require the ' OUT' suffix | 'Sub: Archie OUT' parses with playerIn=null; 'Sub: Archie' still throws. Preserves the three existing error-path diagnostics and matches the real captured line exactly | ✓ |
| Accept any no-IN line | More forgiving of hand-edited files, but converts every malformed Subs line into a silent half-event instead of a loud error | |

**User's choice:** Require the ' OUT' suffix
**Notes:** Scoped as a decision about line *grammar*; does not reopen D-96-08, which concerns
permissiveness about position *codes*.

### The mirror-image IN-only shape

| Option | Description | Selected |
|--------|-------------|----------|
| Out of scope | Never captured, and the ROADMAP scopes OUT-only. Recorded as a deferred idea rather than dismissed | ✓ |
| Handle it symmetrically now | Cheap while the parsing code is open, but the backend would reject the result — MatchService requires player-off for every SUBSTITUTION | |

**User's choice:** Out of scope

---

## Test fixture strategy

### Coverage location

| Option | Description | Selected |
|--------|-------------|----------|
| 9v9 fixture + inline synthetic | Fixture proves the real-world shape end-to-end; inline cases pin the error boundary without touching fixture data | ✓ |
| 9v9 fixture only | Faithful and cheap, but error-boundary cases have nowhere natural to live | |
| Inline synthetic only | Zero fixture churn, but the committed fixture still wouldn't match the real export it was derived from | |

**User's choice:** 9v9 fixture + inline synthetic
**Notes:** Safety checked rather than assumed — the 9v9 fixture carries no `subEvents` count
assertion, and its only sub-side assertion (PD-01) uses `.contains`. The 7v7 fixture is pinned to
exactly 13 subs and must not receive the line.

### The test that pins today's throw

| Option | Description | Selected |
|--------|-------------|----------|
| Repoint to a still-throwing shape | Keeps the diagnostic guarded and makes the behaviour change explicit in the diff; a new test asserts the OUT-only line now parses | ✓ |
| Delete it | Smaller diff, but the repo loses its only guard that a malformed Subs line fails loudly | |

**User's choice:** Repoint to a still-throwing shape

### Verification depth

| Option | Description | Selected |
|--------|-------------|----------|
| Parser/service + jsdom component test | jsdom can observe text and structure here (not a layout question), matching how the existing sub rendering is already tested | ✓ |
| Add a Testcontainers IT too | Highest confidence, but an eighth IT for a path two unit layers already cover | |
| Backend only | Leaves success criterion 2 — the visible timeline behaviour — unpinned by any test | |

**User's choice:** Parser/service + jsdom component test

---

## Claude's Discretion

- Exact new test method names, and the specific still-malformed literal used in the repointed test.
- Whether the OUT-only branch inside `SubstitutionLine` is an inline conditional or a small named
  component.
- Import placement and ordering for the `ArrowDown` symbol.

## Deferred Ideas

- IN-only substitution (`Sub: Archie IN`) — plausible but never captured; would also require a
  `MatchService` rule change.
- Show substitutions in the CSV import preview — the preview renders no sub events at all today, so
  the manager confirms without seeing the OUT-only line. Pairs with Phase 96's deferred
  "show position labels in the preview".
