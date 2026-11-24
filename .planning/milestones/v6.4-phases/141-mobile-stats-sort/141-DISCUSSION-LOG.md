# Phase 141: Mobile Stats Sort - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-23
**Phase:** 141-mobile-stats-sort
**Areas discussed:** Unsorted state, Direction on column change, Hidden sort values, Tab switch fallback

---

## Unsorted state

| Option | Description | Selected |
|--------|-------------|----------|
| Always sorted | Turn off sort removal; a header click flips asc/desc; the select always has a value | ✓ |
| Select gets a 'None' option | Keep the desktop 3-step cycle; 'None' in the select, toggle disabled | |
| You decide | Leave to planning | |

**User's choice:** Always sorted

---

## Direction on column change

| Option | Description | Selected |
|--------|-------------|----------|
| Column's natural default | Player A→Z, numbers high→low, same as a first desktop header click | ✓ |
| Keep current direction | Toggle state stays put across column changes | |

**User's choice:** Column's natural default

---

## Hidden sort values

| Option | Description | Selected |
|--------|-------------|----------|
| Swap the Mins tile | 4th tile shows Min/Game or % Min while sorted by it; keeps the 4-tile cap | ✓ |
| Leave cards as they are | Order changes with no visible reason | |
| Add a small line | One line under the name; adds height to every card | |

**User's choice:** Swap the Mins tile

---

## Tab switch fallback

| Option | Description | Selected |
|--------|-------------|----------|
| Reset to Goals desc | Sort returns to the default when its column disappears | ✓ |
| Remember it | Restore the Min/Game sort on return to by-tournament | |

**User's choice:** Reset to Goals desc
**Notes:** The question stated that null values (—) sort last in both directions under every option; not objected to (recorded as D-06).

---

## Claude's Discretion

- How the lost-column reset is implemented (no flash of wrong order).
- Whether select options are derived from visible columns or hand-listed.
- How nulls-last is achieved.

## Deferred Ideas

None.
