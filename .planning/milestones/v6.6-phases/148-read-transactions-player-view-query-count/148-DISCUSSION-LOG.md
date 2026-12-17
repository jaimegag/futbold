# Phase 148: Read Transactions & Player-View Query Count - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-14
**Phase:** 148-read-transactions-player-view-query-count
**Areas discussed:** getStats lazy-init writes, PERF-01 measurement, ImportLogService shape

---

## Todo fold

| Option | Description | Selected |
|--------|-------------|----------|
| Fold and close at phase end | Parts 1–2 shipped in 146/147; tag resolves_phase: 148 | ✓ |
| Leave it pending | Close at milestone close | |

## getStats lazy-init writes

| Option | Description | Selected |
|--------|-------------|----------|
| Measure, then delete | Count COMPLETED matches with zero stat rows; delete the branch if none, backfill first if some | ✓ |
| Split read from init | Writable ensureStatRows + readOnly getStats, two transactions per request | |
| Keep writable, record why | Amend BE-01, named residual | |

| Option | Description | Selected |
|--------|-------------|----------|
| Prod Cloud SQL, read-only | One SELECT, approval before running | ✓ |
| Local dev DB only | Assume dev mirrors prod | |
| Both | Dev dry run, then prod | |

| Option | Description | Selected |
|--------|-------------|----------|
| One new IT case | GET /api/matches/{id}/stats on a COMPLETED match | ✓ |
| Existing ITs only | AggregateStatsControllerIT does not touch the method | |

**Notes:** The conflict (readOnly vs lazy-init writes) was found while scouting; the todo had said the method only reads.

## PERF-01 measurement

| Option | Description | Selected |
|--------|-------------|----------|
| Hibernate stats, local run | generate_statistics one-shot override, dev DB, two real players | ✓ |
| Throwaway IT measurement | Seeded 2 vs 20 matches, probe deleted after | |

| Option | Description | Selected |
|--------|-------------|----------|
| No, record only | No permanent statement-count assertion | ✓ |
| Yes, one assertion | IT asserting constant count | |

| Option | Description | Selected |
|--------|-------------|----------|
| Any per-match growth | ~1 statement per match triggers the fix | ✓ |
| Latency-based | Fix only if noticeably slow | |

## ImportLogService shape

| Option | Description | Selected |
|--------|-------------|----------|
| Query + DTO mapping | Service returns ImportLogEntry list; label formatting moves too | ✓ |
| Query only | Controller maps (would hit lazy getMatch() outside a session; open-in-view is false) | |

| Option | Description | Selected |
|--------|-------------|----------|
| One unit test | Mockito ImportLogServiceTest | ✓ |
| One IT case | Extend an IT to GET /api/import-log | |
| No new test | Pure move | |

## Claude's Discretion

- Plan split; IT placement and fixture shape for the getStats regression case; name of the IN-list repository method.

## Deferred Ideas

None.
