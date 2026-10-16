# Phase 120: Import Guard for Non-9v9 Tournaments - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-14
**Phase:** 120-import-guard-for-non-9v9-tournaments
**Areas discussed:** 9v9 signature (incl. 11v11 scope), NULL squad size, Refusal message

---

## Todo cross-reference

| Option | Description | Selected |
|--------|-------------|----------|
| Refuse a 9v9 CSV (source) | 2026-10-12 todo, origin of the phase, `resolves_phase: 120` | ✓ |
| gsd-core defect 2 | milestone_name read-path tooling monitor, keyword match only | |

## 9v9 signature

Evidence presented first: the position-column headers of the real exports (7v7 GreenAsphalt, 9v9
SAT-MUSC 1-2-1-2-2-1, 9v9 Princeton 1-3-2-3, 5v5 futsal).

| Option | Description | Selected |
|--------|-------------|----------|
| Minutes in LF or RF | In both 9v9 formations, absent from the 7v7 and 5v5 exports; robust to skipped/guest players | ✓ |
| Nine position columns used | Format-agnostic, but a skipped/guest player or a red card drops the count to 8 | |
| Nine starters (isStarter) | Same weakness as the column count | |
| LF/RF OR CB+CF | Union; CB+CF catches no case LF/RF misses | |

**User's choice:** Minutes in LF or RF.
**Notes:** The user asked what "LF/RF as the signature" meant, and then whether the guard second-guesses
what the manager sets at import time. Clarified: the dialog never asks for the format, which comes from
the tournament's `squad_size`. The Formation picker exists only for 9v9 tournaments and is already
checked by Phase 117. This guard runs only for tournaments without a picker, and checks the CSV against
the tournament choice.

### 11v11 follow-up

| Option | Description | Selected |
|--------|-------------|----------|
| 7v7 only for now | Guard where the incident happened and a real export exists; reword IMPT-19/SC1 | ✓ |
| 7v7 and 11v11 | Roadmap as written; risks refusing the first genuine 11v11 game | |

**User's choice:** 7v7 only for now.

## NULL squad size

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, treat as 7v7 | Same as translation's effectiveSquadSize | |
| No, skip NULL | Only explicit 7 | |

**User's choice:** Free text: "There are no tournaments without squad size stored. Is it an optional field?"
**Notes:** Checked: `TournamentService.validateSquadSize` requires it (400 "Squad size is required",
7/9/11 only), V13 backfilled every row to 7, and V16 recorded `null_squad_size=0`. The column is only
nullable at the DB level. Recorded as a non-case. `effectiveSquadSize` makes NULL count as 7 for free.

## Refusal message

| Option | Description | Selected |
|--------|-------------|----------|
| Mirror Phase 117 style | Evidence column, mismatch, fix | ✓ |
| Short, no evidence | Mismatch and fix only | |
| Name the tournament too | Phase 117 style plus the tournament name | |

**User's choice:** Mirror Phase 117 style: "This CSV has minutes in its LF column, which only a 9v9
SubTime export has, but the tournament is 7v7 — pick a 9v9 tournament and import again."

## Claude's Discretion

- Method shape (new method vs a branch of the existing check), naming, and the test fixture construction.

## Deferred Ideas

- Guarding 11v11 tournaments, once a real 11v11 export exists.
- Phase 122's DOC-27 should describe this guard as 7v7-only.
