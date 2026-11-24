# Phase 142: Tournament Top Performers - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-24
**Phase:** 142-tournament-top-performers
**Areas discussed:** Cup page section order, Empty and no-match states, Section heading and look, Shared row shape and endpoint

---

## Cup page section order

| Option | Description | Selected |
|--------|-------------|----------|
| Move bracket up | Info, Cup Bracket, Top Performers, Matches. Matches criterion 1 as written | |
| Keep order, cards first | Info, Top Performers, Matches, Cup Bracket. Criterion amended | |
| Keep order, cards last | Info, Matches, Cup Bracket, Top Performers. Least disruption, criterion amended | ✓ |

**User's choice:** Keep order, cards last, on the league page too.
**Notes:** "I want least disruption and also don't want to give the top performers more prominance than the existing data in both views. I did not think the criterion 1 was set to stone wrt ordering, I expected to discuss here." This led to the TOUR-07 and criterion 1 wording amendment (D-01).

---

## Empty and no-match states

| Option | Description | Selected |
|--------|-------------|----------|
| Always show it | The section always renders, with the empty copy when nobody has scored or assisted | ✓ |
| Hide when no matches | Hide the section on a tournament with no matches yet | |

| Option | Description | Selected |
|--------|-------------|----------|
| Same as /stats | 3 names per tied place, `+N more` / `Show less` | ✓ |
| Show all names | No collapse on the tournament page | |

**User's choice:** Always show it, with ties handled the same as /stats.

---

## Section heading and look

| Option | Description | Selected |
|--------|-------------|----------|
| Match the page | A `text-lg font-semibold` h2, the same as League Standings, Matches and Cup Bracket | ✓ |
| Keep the /stats heading | Small uppercase muted heading | |

**User's choice:** Match the page.

---

## Shared row shape and endpoint

| Option | Description | Selected |
|--------|-------------|----------|
| .../top-performers, AggregateStat names | `{playerId, playerName, goals, assists}`, no mapping | ✓ |
| .../scorers, id/name fields | `{id, name, goals, assists}`, manager rows mapped | |
| You decide | Left to the planner | |

| Option | Description | Selected |
|--------|-------------|----------|
| Hide until loaded | Nothing while loading. A failed request hides the section and logs a console.error | ✓ |
| Inline error text | A muted error line in the section | |

**User's choice:** `.../top-performers` with the AggregateStat field names, and hide until loaded.

---

## Claude's Discretion

- How the opt-in empty state and the page-matching heading are threaded through `TopPerformersTable`
- The backend query shape for the endpoint
- The query keys, and the response order

## Deferred Ideas

None.
