# Phase 51: Cup Penalty Shootouts - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-23
**Phase:** 51-cup-penalty-shootouts
**Areas discussed:** Entry UX, Notation, Bracket scope, Stats ripple

---

## Entry UX — when penalty inputs appear

| Option | Description | Selected |
|--------|-------------|----------|
| Live on tie | Penalty inputs appear while editing the score the moment regulation values are equal (cup knockout); one save. | ✓ |
| After saving tie | Save regulation first; a separate penalty entry then appears for tied knockouts. | |
| Always visible, disabled | Penalty fields always render on cup knockouts, disabled until tied. | |

**User's choice:** Live on tie
**Notes:** Penalty inputs extend the existing MatchDetailPage score form (goalsFor/goalsAgainst).

---

## Notation — how a shootout-decided match reads

| Option | Description | Selected |
|--------|-------------|----------|
| Parenthetical pens | `2 (4) – 2 (3)`, result letter flips to W/L. Standard football notation. | ✓ |
| Suffix label | `2-2 (won on penalties)`. | |
| Pens-only badge | Regulation score + small 'P'/'pens' badge; full penalty score only on detail. | |

**User's choice:** Parenthetical pens
**Notes:** Applied across lists, detail, player views, and bracket.

---

## Bracket scope — external matches too?

| Option | Description | Selected |
|--------|-------------|----------|
| Our matches only | Only our team's tied knockouts get penalties; external ties stay drawn. | |
| Both ours + external | External tied bracket matches also get penalty fields so the bracket fully resolves every winner. | ✓ |

**User's choice:** Both ours + external
**Notes:** Expands V12 migration to add penalty columns to `external_matches` as well as `matches`; bracket DTO + winner highlight become penalty-aware for both types.

---

## Stats ripple — does a penalty win count as a W?

| Option | Description | Selected |
|--------|-------------|----------|
| Count as W/L | Penalty winner counts as a Win in aggregate W/D/L stats. Simplest, matches success criterion 2. | ✓ |
| Keep as Draw in stats | Show a winner but treat as a draw in aggregate stats (FIFA-style). | |

**User's choice:** Count as W/L
**Notes:** Result letter already flips to W/L on read, so result consumers inherit this automatically.

## Claude's Discretion

- Styling/placement of revealed penalty inputs within the score form.
- Client vs server validation split for penalty values (recommend both).
- DTO field naming for penalty fields.

## Deferred Ideas

None — discussion stayed within phase scope.
