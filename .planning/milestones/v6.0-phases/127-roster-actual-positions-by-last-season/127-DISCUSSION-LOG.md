# Phase 127: Roster Actual Positions by Last Season - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-21
**Phase:** 127-roster-actual-positions-by-last-season
**Areas discussed:** Null-season minutes, Season visibility, Where the pick happens, Other surfaces stay all-time

---

## Null-season minutes

| Option | Description | Selected |
|--------|-------------|----------|
| All-time fallback | Player with only null-season minutes is scored on all their minutes; empty cell stays "never played" | ✓ |
| No badges | Strict: no season means no last season; shows `—` | |

| Option | Description | Selected |
|--------|-------------|----------|
| Ignore them | Null-season minutes never join a real last season (same as Joined, 124 D-09) | ✓ |
| Count them in | Add null-season minutes to the last season's totals (a guess) | |

**User's choice:** All-time fallback; ignore null-season minutes when a real season exists.
**Notes:** Dev data has no minutes in null-season tournaments, so this is policy for future data.

---

## Season visibility

| Option | Description | Selected |
|--------|-------------|----------|
| Bare badges | No label/tooltip/column, as today | ✓ |
| Tooltip with season | Desktop-only hover showing the season | |
| Note only when stale | Muted "from 2024-25" when older than the team's newest season | |

**User's choice:** Bare badges.

---

## Where the pick happens

| Option | Description | Selected |
|--------|-------------|----------|
| Server, on PlayerResponse | Backend picks the season, returns its minutes on GET /api/players; roster drops the breakdown query | ✓ |
| New stats endpoint, frontend picks | Per-player per-season rows; RosterPage picks in TS | |
| You decide | Leave to research/planning | |

| Option | Description | Selected |
|--------|-------------|----------|
| Lexical MAX | Mirrors Joined's lexical MIN | ✓ |
| By latest match date | Season of the most recent match with minutes | |

**User's choice:** Server on PlayerResponse; lexical MAX.

---

## Other surfaces stay all-time

| Option | Description | Selected |
|--------|-------------|----------|
| All stay all-time | Only /roster changes | ✓ |
| Card follows roster too | Would be a new CARD requirement, deferred | |

**User's choice:** All stay all-time.

---

## Claude's Discretion

- Field name/shape on PlayerResponse; SQL-side vs service-side season pick.
- D-127-05 (last season derived from position minutes, the badges' own source) was added while writing the context, to keep the chosen season consistent with the badge data.

## Deferred Ideas

None.
