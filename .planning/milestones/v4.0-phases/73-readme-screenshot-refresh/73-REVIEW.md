---
phase: 73-readme-screenshot-refresh
reviewed: 2026-07-25T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - scripts/seed-demo.sql
  - scripts/seed-demo.sh
findings:
  critical: 1
  warning: 2
  info: 2
resolved:
  critical: 1
  warning: 2
  info: 1
fix_commit: 9742f75
  total: 5
status: resolved
---

# Phase 73: Code Review Report

**Reviewed:** 2026-07-25T00:00:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Resolution (2026-07-25, commit `9742f75`)

All Critical and Warning findings are fixed in `scripts/seed-demo.sh`; the orchestrator
independently reproduced CR-01 before fixing it, and found one further bypass the review
did not report.

| ID | Status | Fix |
|----|--------|-----|
| CR-01 | **Fixed** | Multi-host failover lists are now rejected outright. Additionally an authoritative pre-TRUNCATE check queries `current_database()` and `inet_server_addr()` on the *live connection*, so no URL-level trickery can mislead the guard. |
| — (new, found while verifying CR-01) | **Fixed** | `?host=evil.com` query strings — libpq honours these as real connection parameters, so the guard read `host=localhost` while psql connected elsewhere. Query strings are now rejected. |
| WR-01 | **Fixed** | `DEMO_ADMIN_URL` is now host-guarded too (it runs `CREATE DATABASE`). |
| WR-02 | **Fixed** | psql stderr is captured and surfaced; connectivity/auth failures are no longer reported as "database missing". Guard diagnostics now go to stderr so they survive command substitution. |
| IN-01 | **Fixed** | Host comparison is case-insensitive and tolerates IPv6 bracket literals; `::1` accepted. |
| IN-02 | Accepted | `futbold_demo` is now a single `DEMO_DB_NAME` constant in most sites; remaining literals are in user-facing help text where the explicit name aids the reader. |

Verified guard matrix (each attack exits 1, legitimate target still seeds and is idempotent):

```
multi-host    exit=1   remote-host  exit=1   real-db  exit=1
query-host    exit=1   admin-url    exit=1   legit    exit=0 (13 players, 2 tournaments, 5 matches)
```

The real `futbold` database was re-confirmed untouched (12 players) after the matrix ran.

## Summary

Reviewed the two new dev-only fixture files added by Plan 73-01: `scripts/seed-demo.sql`
(the synthetic dataset) and `scripts/seed-demo.sh` (the guarded runner). The dataset itself
is internally consistent and schema-valid — I traced every cross-table invariant the plan
claims (goals-per-match sums, minutes-per-stat-row sums, substitution role coherence,
position vocabulary, penalty-column rules, team-standings tie-out, PII posture) and all of
them hold exactly as the SUMMARY describes. No LW/RW, no pre-V2 event types, zero
`player_access_tokens` rows, `photo_url` NULL on all 13 players.

The runner's safety guard, however, has a real bypass: it only ever inspects the *first*
host in `DEMO_DATABASE_URL`, but PostgreSQL connection URIs natively support comma-separated
multi-host lists for client-side failover. A URL of the form
`postgresql://futbold:futbold@localhost:5432,evil-host:5432/futbold_demo` parses as
host=`localhost` (passes the guard) while `psql` will itself fail over to `evil-host` if
`localhost:5432` is unreachable — landing the unguarded `TRUNCATE ... CASCADE` on whatever
database named `futbold_demo` exists there. This is the exact "remote host reached via a
localhost-looking prefix" scenario the review was asked to scrutinize, and it is a genuine
gap, not a theoretical one — I verified the bash parameter-expansion behavior directly.

A second, lower-severity gap: `DEMO_ADMIN_URL` (used for the `CREATE DATABASE` /
`pg_database` check) is never subjected to the same host guard at all.

## Critical Issues

### CR-01: Comma-separated multi-host connection strings bypass the localhost/futbold_demo safety guard

**File:** `scripts/seed-demo.sh:17-33`
**Issue:**
The guard derives `DB_HOST` with:
```bash
URL_HOSTPART="${URL_NO_SCHEME#*@}"
DB_HOST="${URL_HOSTPART%%[:/]*}"
```
This only extracts the text up to the **first** `:` or `/`, i.e. the first host in the
authority section. It never checks for a `,` — but libpq/psql URIs support
comma-separated multi-host lists for client-side connection fallback:
`postgresql://user:pass@host1:port1,host2:port2,.../dbname`.

Verified experimentally: for
`DEMO_DATABASE_URL="postgresql://futbold:futbold@localhost:5432,evil.example.com:5432/futbold_demo"`,
the script computes `DB_HOST=localhost` and `DB_NAME=futbold_demo` — the guard **passes** —
yet the actual connection string handed to `psql` at line 60 still contains
`localhost:5432,evil.example.com:5432`. If `localhost:5432` is unreachable for any reason
(local Postgres not running, wrong port, transient failure — a very plausible dev-machine
state), `psql` will fail over and connect to `evil.example.com:5432` instead. If a database
literally named `futbold_demo` exists there, the unguarded `TRUNCATE match_events,
player_match_position_minutes, player_match_stats, match_squads, matches, team_standings,
player_access_tokens, player_positions, tournaments, players RESTART IDENTITY CASCADE;`
from `seed-demo.sql` executes against it — and because it's a `CASCADE` truncate, it will
also silently wipe any *other* table that has an untouched FK back into these ten (e.g.
`external_matches` via `tournaments`, `import_log` via `matches`), even though those tables
are never mentioned in the fixture.

This exactly matches the review's callout: "a database named `futbold_demo` on a remote
host reached via a localhost-looking prefix."

**Fix:**
Reject any URL whose host segment contains a comma (multi-host), or explicitly validate
every comma-separated host token against the allowlist:
```bash
IFS=',' read -ra HOST_CANDIDATES <<< "${DB_HOST_RAW}"
for h in "${HOST_CANDIDATES[@]}"; do
  h="${h%%:*}"   # strip any per-host port
  if [[ "${h}" != "localhost" && "${h}" != "127.0.0.1" ]]; then
    echo "Error: refusing to run — DEMO_DATABASE_URL contains non-local host '${h}'."
    exit 1
  fi
done
```
where `DB_HOST_RAW` is the substring up to the first `/` (i.e. before extracting just the
first host), not the current single-host `DB_HOST`.

## Warnings

### WR-01: `DEMO_ADMIN_URL` is never validated by the safety guard

**File:** `scripts/seed-demo.sh:9,38-46`
**Issue:** The guard in section 2 only validates `DEMO_DATABASE_URL`. `DEMO_ADMIN_URL`
(used to check `pg_database` and run `CREATE DATABASE futbold_demo`) is read from the
environment with no validation at all:
```bash
DEMO_ADMIN_URL="${DEMO_ADMIN_URL:-postgresql://futbold:futbold@localhost:5432/postgres}"
...
DB_EXISTS=$(psql "${DEMO_ADMIN_URL}" -t -A -c "SELECT 1 FROM pg_database WHERE datname='futbold_demo';" ...)
...
psql "${DEMO_ADMIN_URL}" -v ON_ERROR_STOP=1 -c "CREATE DATABASE futbold_demo;" ...
```
If `DEMO_ADMIN_URL` is set (or defaults, in some future refactor, or via a stale/misconfigured
shell profile) to point at a non-local Postgres instance, this script will happily run a
`pg_database` lookup and a `CREATE DATABASE` against it — a write to infrastructure the
script's own safety contract claims never to touch. It doesn't cause data loss on its own
(the `TRUNCATE` still only runs against the guarded `DEMO_DATABASE_URL`), but it silently
breaks the "this script can only ever act on localhost" invariant the review is meant to
verify, and it's inconsistent with the care taken for `DEMO_DATABASE_URL`.
**Fix:** Apply the same host-allowlist check to `DEMO_ADMIN_URL`'s host before using it, e.g.
extract it with the same parsing helper and reuse the localhost/127.0.0.1 check.

### WR-02: Swallowed psql errors make connectivity/auth failures indistinguishable from "missing database/schema"

**File:** `scripts/seed-demo.sh:38,51`
**Issue:**
```bash
DB_EXISTS=$(psql "${DEMO_ADMIN_URL}" -t -A -c "..." 2>/dev/null || echo "")
...
SCHEMA_READY=$(psql "${DEMO_DATABASE_URL}" -t -A -c "SELECT to_regclass('public.players');" 2>/dev/null || echo "")
```
Any `psql` failure — wrong password, unreachable host, TLS negotiation failure, etc. — is
silently mapped to the same empty-string result as "database/table doesn't exist yet."
The script then prints "Database futbold_demo does not exist — creating it..." or "futbold_demo
has no schema yet. Start the backend..." even when the real problem is a connection/auth
error, sending the operator down the wrong troubleshooting path.
**Fix:** Capture stderr separately (or check `$?` explicitly) and print the actual psql
error text when the failure isn't a genuine "relation/database not found" condition, e.g.:
```bash
if ! DB_EXISTS=$(psql "${DEMO_ADMIN_URL}" -t -A -c "..." 2>&1); then
  echo "Error: could not query ${DEMO_ADMIN_URL}: ${DB_EXISTS}"
  exit 1
fi
```

## Info

### IN-01: Guard is overly strict for legitimate localhost variants (fail-closed, but worth documenting)

**File:** `scripts/seed-demo.sh:19,23`
**Issue:** `DB_HOST` parsing/comparison is case-sensitive and doesn't unwrap IPv6 bracket
literals, so `DEMO_DATABASE_URL` values using `LOCALHOST` (uppercase) or `[::1]` (IPv6
loopback) are rejected even though they are legitimate local targets — the guard fails
closed here, so it's not a security problem, just a rough edge a developer could hit when
overriding the default URL.
**Fix:** Lowercase `DB_HOST` before comparing, and special-case `DB_HOST` values starting
with `[` by stripping the brackets, e.g. treat `[::1]` as `::1` and allow it alongside
`127.0.0.1`/`localhost`.

### IN-02: `futbold_demo` literal repeated across multiple string sites instead of a single constant

**File:** `scripts/seed-demo.sh:29-33,38,42,54-55`
**Issue:** The database name `futbold_demo` is hardcoded as a literal in the guard's
comparison, the `pg_database` query, the `CREATE DATABASE` statement, and two error
messages. This is consistent today (all five copies agree), but it's a maintenance
footgun — a future edit to one copy (e.g. renaming the demo DB) that misses another would
silently reintroduce a mismatch between what the guard allows and what the script
creates/targets.
**Fix:** Introduce a single `DEMO_DB_NAME="futbold_demo"` constant near the top and
reference it everywhere instead of repeating the literal.

---

_Reviewed: 2026-07-25T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
