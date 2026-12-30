# Phase 154: Login Hardening - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md; this log preserves the alternatives considered.

**Date:** 2026-12-26
**Phase:** 154-Login Hardening
**Areas discussed:** Who gets locked; How many tries, how long; What a refused person sees

---

## Who gets locked

| Option | Description | Selected |
|--------|-------------|----------|
| Internet address alone | Simplest, matches criterion 1; shared wifi shares the lock | ✓ |
| Address plus username | Viewer typos never block the manager; separate allowance per username | |

**User's choice:** Internet address alone (recommended)

## How many tries, how long

| Option | Description | Selected |
|--------|-------------|----------|
| 5 tries | About 480 guesses a day per address | ✓ |
| 10 tries | More forgiving | |
| 3 tries | Strictest | |

| Option | Description | Selected |
|--------|-------------|----------|
| 15 minutes | Retrying does not extend it | ✓ |
| 5 minutes | Less annoying, about three times the guesses | |
| 1 hour | Strongest slowdown | |

**User's choice:** 5 tries, 15 minutes (both recommended)

## What a refused person sees

| Option | Description | Selected |
|--------|-------------|----------|
| "Too many attempts" message | 429 plus a small `LoginPage.tsx` change and test | ✓ |
| Keep the current message | Backend only | |

**User's choice:** "Too many attempts" message (recommended)

---

## Claude's Discretion

Decided by Claude without asking, and flagged to the user: IPv6 keyed by /64 (D-03), failures forgotten
after 15 minutes (D-07), only a manager login clears the count (D-08), in-memory count (D-09), several
devices stay signed in (D-15). Class layout, clock mechanism and `Retry-After` are left to the planner.

## Deferred Ideas

None.
