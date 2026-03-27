# Phase 14: Backend & Config - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-03-25
**Phase:** 14-backend-config
**Areas discussed:** HikariPool fix approach

---

## HikariPool Fix Approach

| Option | Description | Selected |
|--------|-------------|----------|
| Suppress the log | Add logback-spring.xml setting com.zaxxer.hikari.pool.HikariPool to ERROR. Fast, safe — warning is benign noise | |
| Set minimum-idle: 0 | Pool drains completely when idle; slightly higher latency on first request after idle | ✓ |
| Both | Suppress log AND set minimum-idle: 0 | |

**User's choice:** Set minimum-idle: 0
**Notes:** User prefers the principled config fix over log suppression. Pool draining on idle is appropriate for a single-user app with no continuous traffic.

---

## Claude's Discretion

None — all decisions captured above.

## Deferred Ideas

None.
