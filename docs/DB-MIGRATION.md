# DB Migration Runbook

This runbook covers copying data between the three Postgres targets used by this project:
**Cloud SQL** (the live Cloud Run deploy), **Railway** (paused, see `docs/RAILWAY-TEARDOWN.md`), and a **local** Postgres instance.
Both directions between Railway and Cloud SQL are supported once Railway is restarted; local is always an import-only target.

## Choose a Direction

| Direction | Export script | Import script(s) |
|-----------|---------------|-------------------|
| **Railway → Cloud SQL / Local** | `scripts/db-export-railway.sh` | `scripts/db-import-cloudsql.sh` and/or `scripts/db-import-local.sh` |
| **Cloud SQL → Railway / Local** | `scripts/db-export-cloudsql.sh` | `scripts/db-import-railway.sh` and/or `scripts/db-import-local.sh` |

Set these once if you're taking a Cloud SQL path — every instance-connection-name reference in
this document below resolves from them, and they're the same names `scripts/db-export-cloudsql.sh`
and `scripts/db-import-cloudsql.sh` now require, so setting up for one sets up for the other:

```bash
export PROJECT_ID=<your-gcp-project-id>
export REGION=us-central1
export SQL_INSTANCE_CONN="${PROJECT_ID}:${REGION}:futbold-db"
```

All exports are **data-only** (`flyway_schema_history` excluded — the target instance manages
its own Flyway history) and all imports use the same **TRUNCATE-and-reload** safety pattern:
confirm the table list, wipe public tables, replay the dump. Every prod-target import
(Cloud SQL, Railway) additionally requires **typing the target database name** before
proceeding — see [Prod-Import Safety Guard](#prod-import-safety-guard-type-to-confirm) below.

Importers are **target-specific, not source-specific**: because every export is the same
data-only dump of the app tables, any export file works with any importer regardless of
where it came from. The rows above list the common paths, but e.g. a Cloud SQL export
imports into local via `scripts/db-import-local.sh` exactly as a Railway export does — the
local DB is a valid target from either source.

- `scripts/db-export-railway.sh` — exports from Railway; produces `railway-export-YYYYMMDD.sql`.
- `scripts/db-export-cloudsql.sh` — exports from Cloud SQL via the Cloud SQL Proxy; produces `cloudsql-export-YYYYMMDD.sql` (proxy leg manually verified only — see [Test Coverage](#test-coverage)).
- `scripts/db-import-cloudsql.sh` — imports into Cloud SQL via the Cloud SQL Proxy (**prod target — type-to-confirm required**) (proxy leg manually verified only; the guard itself is directly tested DB-free — see [Test Coverage](#test-coverage) and the dated manual-run transcript there).
- `scripts/db-import-railway.sh` — imports into Railway directly (no proxy — Railway is a public connection URL) (**prod target — type-to-confirm required**).
- `scripts/db-import-local.sh` — imports into a local Postgres DB directly (no proxy, no GCP credentials, plain y/N confirm).

Jump to: [Railway → Cloud SQL / Local](#railway--cloud-sql--local-postgres) · [Cloud SQL → Railway / Local](#cloud-sql--railway--local)

## Prerequisites

### Shared: PostgreSQL client tools

`pg_dump` and `psql` must be in PATH. They come with the Homebrew Postgres install:

```bash
brew install postgresql@16
```

If they aren't on PATH after install:

```bash
echo 'export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Use the major-16 client (`pg_dump --version` prints 16). The servers are Postgres 16 (Cloud SQL,
local Postgres, and the integration test's `postgres:16` container), and a `pg_dump` from 17 or
later writes a dump that a 16 server rejects.

The expected major is written once, as `PG_EXPECTED_MAJOR` in `scripts/lib/pg-major.sh`. The import
scripts check the dump's header, not your `psql` (a newer `psql` loads a 16 dump fine). The CI
version step and the integration test's preflight fail on a `psql` or `pg_dump` of any other major,
naming the binary, the major found and the expected major.

### Cloud SQL path only (export from or import into Cloud SQL)

The following prereqs apply **only** when exporting from or importing into Cloud SQL. They
are **not needed** for Railway-only or local-only operations.

#### Cloud SQL Proxy

The export/import scripts manage the proxy lifecycle automatically, but the binary must be
installed:

```bash
brew install cloud-sql-proxy
```

#### Application Default Credentials

The proxy authenticates as your Google identity — no key file required. Run this once if you
haven't already:

```bash
gcloud auth application-default login
```

> This is separate from `gcloud auth login`. Both are needed: `auth login` for the CLI, `auth application-default login` for the proxy.

#### Stop local Postgres before touching Cloud SQL

The Cloud SQL Proxy binds to `127.0.0.1:5432` — the same port as your local Homebrew Postgres.
Stop the local instance before running any Cloud SQL export or import:

```bash
brew services stop postgresql@16
# ... run the export or import ...
brew services start postgresql@16
```

### Local Postgres path only

For local imports, you need:

- A local `futbold` Postgres DB running on `localhost:5432` with Flyway migrations already applied (start the backend once with `cd backend && ./mvnw spring-boot:run`; Flyway applies the schema at startup).
- No Cloud SQL Proxy, no ADC credentials, and no need to stop the local Postgres instance.

---

## Prod-Import Safety Guard (type-to-confirm)

Both **prod** import targets (`db-import-cloudsql.sh` and `db-import-railway.sh`) perform a
destructive `TRUNCATE … RESTART IDENTITY CASCADE` against a **live production database**. In
addition to the existing `[y/N]` confirmation, each script now:

1. Derives the target database name (`TARGET_DB`) from the connection URL — never hardcoded.
2. Prints a louder **DESTRUCTIVE WARNING** banner making clear this wipes a live prod DB.
3. Prompts the operator to **type the target database name exactly** before proceeding.
4. Aborts immediately if the typed value doesn't match `TARGET_DB`.

`scripts/db-import-local.sh` (local target) is **not** subject to this extra guard — it stays
plain `[y/N]`, since a local DB carries no prod-data-loss risk.

The raw connection URL (which contains the password) is never echoed by any script — only the
password-masked `DISPLAY_TARGET` (userinfo stripped) or the derived `TARGET_DB` name are
printed.

**The guard now lives in exactly one place:** `scripts/lib/confirm-target.sh`, sourced by both
`db-import-cloudsql.sh` and `db-import-railway.sh` via a `BASH_SOURCE`-relative path
(`SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; source "${SCRIPT_DIR}/lib/confirm-target.sh"`).
Under `set -euo pipefail` (which both importers declare before sourcing) a missing library aborts
the importer immediately, citing `confirm-target.sh`, before any `psql` call runs. The library
exposes two pure functions — `sanitize_db_url` and `derive_target_db`, neither of which performs
any I/O — plus the interactive `confirm_target_db`, which derives the target, prompts, compares,
and `exit 1`s from *inside the library* on a mismatch. There is deliberately no environment
variable that bypasses it — a destructive-action guard should not ship with a bypass lever.

**Calling convention.** `confirm_target_db` must still be invoked as a bare statement, never inside
a command substitution (`$( )`) — but as of v4.2 the guard no longer depends on catching every
syntactic form of that mistake by pattern-matching the source text. On success, `confirm_target_db`
sets a plain global sentinel, `CONFIRM_TARGET_DB_OK`, **in the caller's shell**, and each importer
checks that sentinel immediately before its own destructive step — the last gate before
`TRUNCATE … RESTART IDENTITY CASCADE`. A subshell's variable assignments never reach its parent
shell, so wrapping the call in a command substitution, backticks, an explicit `( … )` subshell, a
pipeline segment (either side), process substitution, or backgrounding it with `&` all leave the
sentinel unset regardless of which of those forms was used — the importer then aborts at runtime
with:

```
Aborted: the confirmation guard did not complete successfully in this shell.
```

This replaces enumerating shell syntax with one runtime property that is true in every conforming
call shape and false in every non-conforming one — no scanning of the call site's source text
required. The prior static negative regex (matching a `$(`/backtick immediately before the call) is
**retained alongside** this check, not replaced by it: it still catches the accidental
literal-copy-paste case cheaply, and CI now also asserts the sentinel-check line is *present* in
each importer and correctly *ordered* before the destructive step — so deleting the check or moving
it after `TRUNCATE` fails the build too.

**The residual, stated plainly — not softened.** The sentinel does not stop a caller who
deliberately assigns `CONFIRM_TARGET_DB_OK=1` in their own shell before calling either importer, and
it does not defend against an edit to `scripts/lib/confirm-target.sh` itself, at which point the
check can simply be deleted. Two narrowings apply, but neither closes this residual: the library
clears any ambient exported value of the sentinel at source time, and CI asserts that neither
importer ever assigns the sentinel itself. This is stated here, in the operator-facing doc, and not
only in `77-SECURITY.md`, because three previous versions of this guard's enforcement (a
fixed-string match, then a line-based regex, then a flattened regex) were each shipped as complete
and each then demonstrated evadable (CR-01, F-1, F-2) — this document does not repeat that pattern
by presenting the sentinel as airtight either.

**Why a runtime sentinel over the two structural alternatives.** Bash 4+'s `BASHPID != $$` runtime
subshell detection would close the same class at its source, but this box runs `bash 3.2.57` with
no Homebrew bash installed — adopting it means a new runtime requirement plus shebang changes on
every manual ops script that sources this guard. `shfmt`/AST parsing would let CI assert
structurally over real shell syntax instead of text-matching the source, but `shfmt` is not
installed, and adding it puts a binary dependency into the `test-scripts` job of both
deploy-gating workflows — the same cost that got `shellcheck` rejected in Phase 77 (D-09). The
runtime sentinel needs neither: it runs on the bash already installed here and adds nothing to
CI's dependency surface.

`db-import-cloudsql.sh`'s `Target DB:` line is now **derived**, not hardcoded: it prints
`sanitize_db_url "${CLOUDSQL_DATABASE_URL}"` instead of the previous hardcoded
`${SQL_DATABASE} @ 127.0.0.1`, which could disagree with the database actually being truncated.
This is the one sanctioned behavior change the guard extraction made.

**Degenerate connection URLs — what the guard does now for each shape.** Four shapes below were
previously documented in this file as known limitations. **Closed in v4.2 (OPS-13).** The
before/after for each is pinned as a deliberate, reviewable expected-value change in
`scripts/__tests__/confirm-target.test.sh`'s `[D-12]` sanction block — same case numbers, same
input variables, only the expected value and label moved — so this is not a bugfix with no history:

- **Trailing slash after the database name** (`…/futbold/`) — derives the correct database name,
  `futbold`, exactly as a URL with no trailing slash would. No credential reaches the terminal.
- **No path segment at all** (`…host:5432`, no `/dbname`) — the guard now refuses to guess and
  aborts with:
  ```
  Aborted: connection URL has no database name; add /<dbname> before the '?' (if any).
  ```
- **A `/` embedded inside a `?query` value** (e.g. `?host=evil.example.com/x`) — **OPS-13** closed
  the *derivation* defect: the query string is stripped before the path is read, so
  `derive_target_db` correctly returns `futbold` for this shape rather than the string trapped
  inside the query. This was the sharpest of the four: a confirmed "yes" against a name that was
  not the real target. That fix alone was not enough, because libpq itself **HONOURS** `?host=`,
  `?hostaddr=`, `?port=`, `?dbname=` and `?service=` when `psql` actually connects — so a
  confirmed "yes" against a displayed target could still truncate a different database on a
  different host. **OPS-18 closes that remaining connect-time gap:** a connection URL carrying
  any of those five parameters — matched case-insensitively, since libpq treats connection
  keywords case-insensitively, and any percent-encoded parameter key refused outright rather than
  decoded — is now refused rather than derived from:
  ```
  Aborted: connection URL carries the libpq connection parameter '<keyword>', which libpq
  honours at connect time -- refusing rather than risk connecting somewhere other than the
  displayed target.
  ```
  The message names only the matched canonical keyword (`host`, `hostaddr`, `port`, `dbname`,
  `service`, or the phrase `a percent-encoded key`) — never the raw key as supplied, since a
  crafted key can carry terminal escape bytes. In both `scripts/db-import-railway.sh` and
  `scripts/db-import-cloudsql.sh`, this validation now runs before the first `psql` call, so a
  crafted URL is refused before any connection is opened and before the DESTRUCTIVE WARNING
  banner displays a target — previously both importers listed tables over the unvalidated URL
  first (pre-OPS-18: `db-import-railway.sh:18`, `db-import-cloudsql.sh:48`).

  This deliberately diverges from `scripts/seed-demo.sh`'s `guard_url()`, which rejects every
  query string outright: `seed-demo.sh` fronts a local throwaway `futbold_demo` database that
  needs no connection parameters, while these importers front **production**, where
  `?sslmode=require` is legitimate and often mandatory against managed Postgres. The two guards
  differ on purpose (D-02) and the difference must not be "fixed" into parity.
- **A raw, unencoded `/` in the password** — the userinfo boundary can no longer be trusted once
  this appears, so the guard refuses to guess and aborts with:
  ```
  Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry.
  ```
  A percent-encoded slash (`%2F`) in the password is unaffected and continues to derive correctly.

The same shared decomposition (`_parse_db_url`) also closes one shape that was never itself part of
the four limitations above — a connection URL missing its scheme entirely — which was not
previously reachable behavior and is new coverage, not a fifth closed limitation. It aborts with:

```
Aborted: connection URL is missing a scheme (expected e.g. postgresql://...).
```

**A fifth shape, found only during code review of this same change (never one of the four shipped
limitations above), was also closed:** an unencoded `@` occurring in the **query string** (e.g.
`?application_name=foo@bar`) was, for a short window within v4.2 itself, mistaken for the
userinfo/host boundary — because the boundary was briefly computed against the wrong intermediate
string — tripping a false-positive "raw slash in password" abort even though the real password had
no slash problem. The userinfo/host split is now correctly bounded to the last `@` before the first
`?` or `#`, matching the rule this section has always claimed, so an `@` anywhere after the query
delimiter no longer hijacks the split; `derive_target_db` now returns the correct database name for
it, and `confirm-target.test.sh`'s golden matrix has a dedicated case proving it (see
[Test Coverage](#test-coverage)).

**Closed in v4.2 (AR-78-05):** that fix did not initially cover an unencoded `@` inside the
**database-name path segment** with no query string after it — e.g.
`postgresql://host.example.com:5432/db@name`. The "last `@` before the first `?` or `#`" rule is
satisfied by that `@` itself, so the split landed in the wrong place and the guard produced the
same misleading raw-slash-in-password message, even though there was no password problem. This is
now closed: the guard rejects the shape outright with an accurate message naming the fix:

```
Aborted: database name contains an unencoded '@'; percent-encode it (%40) and retry.
```

The userinfo/host boundary rule stated above is **unchanged** — this closes the shape by adding an
explicit rejection inside the branch that already fires on it, not by re-splitting the boundary.
Percent-encoding the `@` as `%40` remains the way to actually use such a database name, since the
guard rejects the name outright rather than parsing it. The alternative considered and rejected —
splitting on the last `@` before the path's first `/`, the more correct parse — remains the upgrade
path if a legitimate need for `@` in a database name ever appears.

No abort message above ever echoes the raw input URL or the credential it may contain (D-05).

---

## Test Coverage

For the full per-suite view — every suite in `scripts/__tests__/`, what each covers,
how to run it, its prerequisites, and its local-skip vs `CI=true` hard-fail behaviour
— see `scripts/__tests__/README.md`. This section keeps only the migration-specific
narrative: what evidence class each migration-relevant suite provides and why the
`cloud-sql-proxy` lifecycle is verified manually rather than in CI.

**Directly exercised**

1. `scripts/db-export-railway.sh`, `scripts/db-import-railway.sh`, and `scripts/db-import-local.sh`
   are directly exercised end-to-end by `scripts/__tests__/db-migration.integration.test.sh`, which
   runs these real, unmodified scripts against a throwaway `postgres:16` container on port 55432 —
   never a real dev or prod database. That test asserts: restored per-table row counts and exact
   field values (not just non-empty tables), importer idempotency (running the same dump twice
   yields the same end state), that the type-to-confirm guard aborts **before** the destructive
   `TRUNCATE` — proven by the pre-existing rows still being present afterward, not by exit code
   alone — and that a single dump loads cleanly into a second, differently-named database. It
   also runs `db-import-local.sh` and `db-import-railway.sh` against a too-new and a pre-V18 dump
   and proves each was refused with the target's state unchanged.
2. `scripts/lib/confirm-target.sh`'s shared URL decomposition (`_parse_db_url`, consumed by both
   `sanitize_db_url` and `derive_target_db`) and its typed-name comparison (`confirm_target_db`),
   plus `db-import-cloudsql.sh`'s four pre-proxy rejection branches (missing/empty
   `CLOUDSQL_DATABASE_URL`, missing positional arg, nonexistent SQL file) and its dump refusals
   (too-new, header-less and pre-V18, with `SQL_INSTANCE_CONN` set, before the proxy), are directly
   exercised by `scripts/__tests__/confirm-target.test.sh` (its self-checked assertion figure is in
   `scripts/__tests__/README.md`), DB-free, with no stubbed
   `cloud-sql-proxy` or `psql` on `PATH`. Two proof classes were added in v4.2 on top of the
   77-assertion v4.1 baseline: a **dynamic end-to-end proof** that a subshell-wrapped call to
   `confirm_target_db` — including the exact shape Finding F-2 exploited — leaves
   `CONFIRM_TARGET_DB_OK` unset and each importer aborts before `TRUNCATE`, run against a
   *matching* typed name so the failure is attributable to the subshell boundary alone; and a
   **static positive presence-and-ordering assertion** (layered beside the pre-existing negative
   anti-re-inlining regex, not replacing it) that the sentinel check is present in each importer
   and appears before the destructive step, itself proven with a synthetic-body teeth proof
   against four bodies (correct, dropped, reordered, reformatted). It runs in the `test-scripts`
   job of both `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`.

**Covered indirectly**

The two importers' guard bodies used to merely happen to match — now they are
**structurally identical**: one sourced library, `scripts/lib/confirm-target.sh`, with a CI
assertion (in `confirm-target.test.sh`'s `[D-09]` block) that no copy may be re-inlined into
either importer. So `db-import-cloudsql.sh`'s guard is covered by every typed-name and
derivation assertion the Railway importer's guard gets in the integration suite — by
construction, not by resemblance.

**Manually verified only**

The `cloud-sql-proxy` lifecycle — proxy startup, `127.0.0.1` binding, ADC authentication, and
teardown — plus `db-import-cloudsql.sh`'s `TRUNCATE` and `psql -f` import body end-to-end, remain
verified **manually only**. This is a deliberate choice, not an oversight: the proxy requires real
GCP credentials and a live Cloud SQL instance, and stubbing it out would produce a test that
passes without testing anything. An honest documented gap beats a fake test. The accepted
trade-off, stated plainly: the typed-name comparison is proven at **library level**, via
`confirm-target.test.sh`, not through `db-import-cloudsql.sh` end-to-end.

Widening that to script level would have meant moving the guard ahead of the proxy start. That was
considered and rejected (decision D-05), for two reasons:

- It changes a destructive script's prompt ordering. The table list comes from a query that needs
  the proxy, so an operator would be asked to type the database name *before* ever seeing which
  tables are about to be truncated.
- Railway cannot follow. Its prompt order is asserted by the DB-migration integration suite, which
  must pass unmodified, so cloudsql would end up permanently out of step with it.

**Known limits — what passing tests do NOT prove**

Green suites do not mean the guard is airtight. One limit is known, accepted, and tracked; if you
are about to run a destructive import, this is the one to have in mind. Two others that were
listed here through v4.1 — degenerate connection URLs printing a password, and `sanitize_db_url`
not stripping a userinfo containing a raw `/` — were closed in v4.2 (OPS-13); see Degenerate
connection URLs above for what the guard does now for each.

1. **A caller can deliberately defeat the runtime sentinel, or the library can be edited.**
   `CONFIRM_TARGET_DB_OK` stops every accidental subshell-wrapping shape — including the exact
   shape Finding F-2 exploited — but not a caller who assigns `CONFIRM_TARGET_DB_OK=1` in their own
   shell before calling an importer, and not an edit to `scripts/lib/confirm-target.sh` itself, at
   which point the check can simply be deleted. Two narrowings apply but do not close this: the
   library clears any ambient exported value of the sentinel at source time, and CI asserts neither
   importer ever assigns the sentinel itself. This supersedes the earlier, narrower framing of
   accepted risk **AR-01** as a static-regex detection gap — recorded in full, with the
   caught/not-caught table and the alternatives priced out, in
   `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-SECURITY.md`. The durable
   protections remain the CALLER CONTRACT block in `scripts/lib/confirm-target.sh` and the fact
   that `confirm_target_db` returns nothing on stdout, so there is no value to capture.

Run the automated suites locally with:

```bash
bash scripts/__tests__/db-migration.integration.test.sh
bash scripts/__tests__/confirm-target.test.sh
```

### Manual verification transcript (D-15)

**Date:** 2026-08-02, 18:07–18:08 local.
**Instance:** `${SQL_INSTANCE_CONN}`. **Target:** throwaway `futbold_import_test`
database. **Source dump:** `local/railway-export-20260619.sql`. **Proxy:** a real
`cloud-sql-proxy`, authenticated via ADC as the operator's gcloud account.

**Preliminary finding — a guard branch nothing else exercises.** The first attempt aborted
before the DESTRUCTIVE WARNING banner with:

```
Error: no tables found in target database — has Flyway migration run?
```

The freshly created throwaway database had no schema. Resolved by loading the schema with a
`pg_dump --schema-only` from the live `futbold` database into the throwaway before retrying.

**Sanitized `Target DB:` line, identical on all three passes below (no credential present —
`sanitize_db_url` stripped the userinfo correctly):**

```
Target DB: postgresql://127.0.0.1:5432/futbold_import_test
```

**Pass 1 — decline.** Answered `n` at `Continue? [y/N]:`. Printed `Aborted.`, exited non-zero.
The type-to-confirm prompt never appeared. Nothing was truncated.

**Pass 2 — wrong typed name.** Answered `y`, then typed `kakulito` at
`To confirm, type the target database name (futbold_import_test) exactly:`. Printed exactly:

```
Aborted: typed database name did not match target (futbold_import_test).
```

Exited non-zero, aborted before the `TRUNCATE`.

**Pass 3 — correct name.** Answered `y`, then typed `futbold_import_test` exactly. The
`TRUNCATE TABLE` succeeded, the reload ran, and sequences were reset via `setval`. Row counts
loaded, from the `COPY` counts in dump order:

| table | rows | table | rows |
|---|---|---|---|
| tournaments | 5 | match_squads | 304 |
| external_matches | 0 | player_access_tokens | 2 |
| matches | 29 | player_match_stats | 304 |
| import_log | 31 | player_match_position_minutes | 633 |
| players | 12 | player_positions | 56 |
| match_events | 781 | team_standings | 0 |

Total: 2,157 rows across 12 tables.

**Defect found by pass 3, fixed after the run.** Pass 3's final line read:

```
Import complete: loaded local/railway-export-20260619.sql into futbold.
```

It named `futbold` — the **production** database — while the real target was
`futbold_import_test`. Cause: `db-import-cloudsql.sh:73` read the hardcoded
`SQL_DATABASE="futbold"` instead of the derived `TARGET_DB` already in scope from line 64. This
is the same defect class as D-02 (which fixed the *pre*-confirmation `Target DB:` line and left
this *post*-completion one); `db-import-railway.sh:52` never had it.

Fixed in commit `31cb32a`: the `Import complete` echo now reads `${TARGET_DB}`, and the vestigial `SQL_DATABASE`
variable was removed (it had no other reader). Re-verified afterward:
`confirm-target.test.sh` 77/0 and `db-migration.integration.test.sh` 67/0, both unmodified,
against a real Docker run.

**The transcript above records the pre-fix output; the shipped script now prints the corrected
line.** This is deliberate — the observed wrong output is the justification for `31cb32a`, not
an error in this record.

**Cleanup (verified 2026-08-02):** `futbold_import_test` was dropped per Task 1's step 7.
Confirmed by `gcloud sql databases list --instance=futbold-db --project="${PROJECT_ID}"`, which returns
only `postgres` and `futbold` — the throwaway is gone and the production database is intact.

---

## Railway → Cloud SQL / Local Postgres

> **Paused:** Railway is paused, and `docs/RAILWAY-TEARDOWN.md` deletes its Postgres without an export because Cloud SQL holds the real data. This direction applies only to a restarted Railway.

### Step 1 — Export from Railway

Set the connection string from the Railway dashboard (project → Postgres service → Connect → **Postgres Connection URL**):

```bash
export RAILWAY_DATABASE_URL="postgresql://postgres:<password>@<host>:<port>/railway"
```

Run the export from the repo root (or any directory where you want the file written):

```bash
./scripts/db-export-railway.sh
```

Output: `railway-export-YYYYMMDD.sql` in the current directory containing data from all
application tables (`flyway_schema_history` is excluded). The script exits with an error if a
file for today's date already exists — remove or rename the old file to re-run.

### Step 2a — Import into Cloud SQL

Set the Cloud SQL connection string. The proxy will listen on `127.0.0.1:5432`:

```bash
export CLOUDSQL_DATABASE_URL="postgresql://futbold:<password>@127.0.0.1:5432/futbold"
```

> The `futbold` user password was set when the Cloud SQL instance was provisioned via `bootstrap-gcp.sh`.

Make sure local Postgres is stopped (see Prerequisites — Cloud SQL path), then run:

```bash
./scripts/db-import-cloudsql.sh railway-export-YYYYMMDD.sql
```

The script will:
1. Start the Cloud SQL Proxy in the background
2. Query the live table list from the target DB
3. Show a DESTRUCTIVE-WARNING banner + confirmation prompt listing the tables to be wiped and the target DB/host
4. On `y`: prompt for the target database name to be typed exactly (type-to-confirm guard)
5. On a correct match: TRUNCATE all public tables (preserving `flyway_schema_history`), then replay the dump
6. Kill the proxy on exit — no cleanup needed

The import is **idempotent**: running it twice against the same `.sql` file produces the same end state.

### Step 2b — Import into local Postgres

No proxy, no GCP credentials, and no need to stop your local Postgres instance. The script talks directly to the local DB. This path uses a plain `[y/N]` confirm — no type-to-confirm guard (local carries no prod-data-loss risk).

By default the script targets `postgresql://futbold:futbold@localhost:5432/futbold` — the
standard local futbold DB created by `docker-compose.yml` or `application-local.yml`. Override
by exporting `LOCAL_DATABASE_URL` if your local DB differs:

```bash
# Optional — only needed if your local DB differs from the default
export LOCAL_DATABASE_URL="postgresql://futbold:futbold@localhost:5432/futbold"
```

Run from the repo root:

```bash
./scripts/db-import-local.sh railway-export-YYYYMMDD.sql
```

The script will:
1. Query the live table list from the local DB
2. Show a confirmation prompt listing the tables to be wiped and the target host
3. On `y`: TRUNCATE all public tables (preserving `flyway_schema_history`), then replay the dump

The import is **idempotent**: running it twice against the same `.sql` file produces the same end state (TRUNCATE + reload guarantees a clean slate each time).

---

## Cloud SQL → Railway / Local

> **Paused:** Step 2a (import into Railway) applies only after a Railway restart, and is how a restarted Railway gets its data (`docs/RAILWAY-TEARDOWN.md`, step 5). Step 2b (local Postgres) works as before.

### Step 1 — Export from Cloud SQL

Set the Cloud SQL connection string. The proxy will listen on `127.0.0.1:5432`, so make sure
local Postgres is stopped first (see Prerequisites — Cloud SQL path):

```bash
export CLOUDSQL_DATABASE_URL="postgresql://futbold:<password>@127.0.0.1:5432/futbold"
brew services stop postgresql@16
```

Run the export from the repo root:

```bash
./scripts/db-export-cloudsql.sh
```

The script will:
1. Start the Cloud SQL Proxy in the background (`trap`-reaped on exit, alive-checked after a 3s startup delay)
2. Run `pg_dump --data-only --no-owner --no-privileges --exclude-table=flyway_schema_history` against the proxied connection
3. Write atomically — dump to a `.tmp` file, then rename to the final output on success
4. Refuse to overwrite an existing export for today's date

Output: `cloudsql-export-YYYYMMDD.sql` in the current directory. Restart local Postgres once done:

```bash
brew services start postgresql@16
```

### Step 2a — Import into Railway

Set the connection string from the Railway dashboard (project → Postgres service → Connect → **Postgres Connection URL**):

```bash
export RAILWAY_DATABASE_URL="postgresql://postgres:<password>@<host>:<port>/railway"
```

Railway connects directly — no proxy, no GCP credentials required. Run from the repo root:

```bash
./scripts/db-import-railway.sh cloudsql-export-YYYYMMDD.sql
```

The script will:
1. Query the live table list from the target DB via direct `psql` (no proxy)
2. Show a DESTRUCTIVE-WARNING banner + confirmation prompt listing the tables to be wiped and the password-masked target
3. On `y`: prompt for the target database name to be typed exactly (type-to-confirm guard)
4. On a correct match: TRUNCATE all public tables (preserving `flyway_schema_history`), then replay the dump

The import is **idempotent**: running it twice against the same `.sql` file produces the same end state.

### Step 2b — Import into local Postgres

The same `cloudsql-export-YYYYMMDD.sql` can be loaded into a local Postgres DB instead — the importer is source-agnostic (it derives the table list from the *target* DB and replays the dump). This path uses a plain `[y/N]` confirm — no type-to-confirm guard (local carries no prod-data-loss risk). By default it targets the standard local futbold DB; override `LOCAL_DATABASE_URL` if yours differs. Run from the repo root:

```bash
# Optional — only if your local DB differs from the default
export LOCAL_DATABASE_URL="postgresql://futbold:futbold@localhost:5432/futbold"
./scripts/db-import-local.sh cloudsql-export-YYYYMMDD.sql
```

The script queries the live local table list, shows a confirmation prompt, then on `y` TRUNCATEs public tables (preserving `flyway_schema_history`) and replays the dump. Idempotent — same end state on repeat runs.

---

## Troubleshooting

### Cloud SQL path (export or import)

**`cloud-sql-proxy failed to start`**
ADC is not configured or the instance connection name is wrong. Run `gcloud auth application-default login` and verify `${SQL_INSTANCE_CONN}` is the correct instance.

**`connection refused` from psql (Cloud SQL)**
Local Postgres is likely running on port 5432, blocking the proxy from binding. Stop it with `brew services stop postgresql@16`.

**`no tables found in target database` (Cloud SQL)**
Cloud SQL is empty — Flyway migrations haven't run yet. Deploy the backend once to trigger Flyway, then retry.

### Railway import path

**`no tables found in target database` (Railway)**
`RAILWAY_DATABASE_URL` is wrong, or Flyway migrations haven't run against the Railway DB yet.

**Aborted: typed database name did not match target**
The type-to-confirm guard rejected the input. Re-run the script and type the database name shown in the prompt exactly (it's derived live from the connection URL, not hardcoded) — this is a safety feature, not a bug.

### Local Postgres path

**`connection refused` from psql (local)**
The local Postgres instance is not running, or `LOCAL_DATABASE_URL` points at the wrong host/port. Start Postgres with `brew services start postgresql@16` (or `docker-compose up -d postgres`) and verify the URL.

**`no tables found in target database` (local)**
The local DB is empty — Flyway migrations haven't run yet. Start the backend once (`cd backend && ./mvnw spring-boot:run`) so Flyway applies the schema at startup, then retry the import.

### Shared

**`written by pg_dump 18.1, newer than the expected major 16` (the import refuses the dump)**
The dump was written by a `pg_dump` newer than 16, which opens it with `SET transaction_timeout = 0;`,
a statement a Postgres 16 server does not know. All three import scripts read the dump's
`-- Dumped by pg_dump version` header before any database contact and refuse it up front: no
prompt, no TRUNCATE, and the target is unchanged. Re-export with the 16 client (`pg_dump --version`
prints 16) and import again. A file with no such header in its first 20 lines is refused the same
way, because both export scripts always write one. The server's own
`ERROR:  unrecognized configuration parameter "transaction_timeout"` now appears only when such a
dump is loaded by hand with `psql -f`, so a search for that error still lands here.

**`it holds a COPY public.player_positions block` (the import refuses a pre-V18 export)**
Exports taken before V18 (Phase 123) contain that block, and V18 dropped the table. The import
scripts find the block before any database contact and refuse the dump up front, so the target is
unchanged (a hand-run `psql -f` would still stop at that block). Strip the block, then import the
stripped file:

```bash
sed '/^COPY public\.player_positions /,/^\\\.$/d' old-export.sql > old-export-v18.sql
```

Then import `old-export-v18.sql`. Exports taken on V18 or later need nothing.

**`output file already exists`**
A `railway-export-YYYYMMDD.sql` or `cloudsql-export-YYYYMMDD.sql` for today already exists in the current directory. Remove or rename it before re-running the export script.
