# Phase 145: Import Refusals & Client-Major Checks - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-29
**Phase:** 145-import-refusals-client-major-checks
**Areas discussed:** Where '16' lives, When the refusal fires, Version-header edge cases, Test placement

---

## Where '16' lives

| Option | Description | Selected |
|--------|-------------|----------|
| Sourced lib | `scripts/lib/pg-major.sh` with `PG_EXPECTED_MAJOR=16` and a helper | ✓ |
| Plain text file | A file holding just `16`, read with `cat` | |

| Option | Description | Selected |
|--------|-------------|----------|
| Checks only | Install step and `PG_IMAGE` stay literal (Postgres 18 todo items 5–6) | ✓ |
| Install + image too | Derive apt package, PATH line and image tag from the value | |

| Option | Description | Selected |
|--------|-------------|----------|
| Both psql and pg_dump | Matches TEST-29/TEST-30 | ✓ |
| pg_dump only | Only pg_dump writes the incompatible SQL | |

**User's choice:** All recommended.

---

## When the refusal fires

| Option | Description | Selected |
|--------|-------------|----------|
| Before any DB contact | File-only checks after input validation, before proxy and prompts | ✓ |
| Right before TRUNCATE | After the confirmations | |

| Option | Description | Selected |
|--------|-------------|----------|
| Dump only | Scripts don't check the importing psql's major | ✓ |
| Also the client | Refuse when the importing psql is not 16 | |

**User's choice:** All recommended.

---

## Version-header edge cases

| Option | Description | Selected |
|--------|-------------|----------|
| Refuse on missing header | Fail loud | ✓ |
| Allow with a warning | Proceed on an unknown dump | |

| Option | Description | Selected |
|--------|-------------|----------|
| Allow older majors | Refuse only major > 16 | ✓ |
| Refuse anything not 16 | Exact match | |

| Option | Description | Selected |
|--------|-------------|----------|
| Header in first lines, block anywhere | Anchored `^COPY public\.player_positions ` like the sed strip | ✓ |
| You decide | Planner picks scan bounds | |

**User's choice:** All recommended.

---

## Test placement

| Option | Description | Selected |
|--------|-------------|----------|
| Split by need | local and railway in the integration test, cloudsql DB-free in `confirm-target.test.sh` | ✓ |
| Integration test only | cloudsql rests on the shared lib untested | |

| Option | Description | Selected |
|--------|-------------|----------|
| sed the header | mktemp-derived fixtures from a real 16 dump | ✓ |
| Committed fixture files | Static .sql fixtures | |

| Option | Description | Selected |
|--------|-------------|----------|
| Red-check by PATH shim | One-time proof recorded in the SUMMARY, nothing committed | ✓ |
| Committed shim test | A new assertion (a new guard) | |

**User's choice:** All recommended.

---

## Claude's Discretion

- Refusal wording beyond its required content; helper names; whether dump checks share `pg-major.sh` or get their own lib; the DOC-35 prose.

## Deferred Ideas

None.
