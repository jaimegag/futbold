# Phase 42: DB Data Migration - Pattern Map

**Mapped:** 2026-06-11
**Files analyzed:** 2
**Analogs found:** 2 / 2

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `scripts/db-export.sh` | utility (ops script) | file-I/O | `scripts/deploy-cloudrun.sh` | role-match |
| `scripts/db-import.sh` | utility (ops script) | file-I/O | `scripts/deploy-cloudrun.sh` | role-match |

---

## Pattern Assignments

### `scripts/db-export.sh` (utility, file-I/O)

**Analog:** `scripts/deploy-cloudrun.sh`

**Shebang + strict mode pattern** (lines 1-2):
```bash
#!/usr/bin/env bash
set -euo pipefail
```

**Hardcoded GCP config vars block pattern** (lines 4-11 of `deploy-cloudrun.sh`):
```bash
# ── Variables ──────────────────────────────────────────────────────────────────
PROJECT_ID="example-project-000000"
REGION="us-central1"
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
```
These same values appear in `bootstrap-gcp.sh` (lines 4-11):
```bash
SQL_DATABASE="futbold"
SQL_USER="futbold"
```
Export script should declare `SQL_INSTANCE_CONN`, `SQL_DATABASE`, `SQL_USER` as local vars at top.

**Env var validation pattern — colon-question-mark idiom** (lines 21-22 of `deploy-cloudrun.sh`):
```bash
: "${VITE_TEAM_NAME:?must export VITE_TEAM_NAME before running this script (D-06)}"
: "${VITE_TEAM_LOGO_URL:?must export VITE_TEAM_LOGO_URL before running this script (D-06)}"
```
Apply this pattern for `RAILWAY_DATABASE_URL` in `db-export.sh`. The `:?` operator exits immediately with a human-readable message if the variable is unset or empty — no manual `if [ -z ]` needed.

**Section header comment style** (throughout `deploy-cloudrun.sh`):
```bash
# ── 1. Pre-flight: Verify Secrets Exist ──────────────────────────────────────
```
Use the same `# ── N. Section Name ──` dashed-box style in both new scripts.

**echo summary at end pattern** (lines 84-93 of `deploy-cloudrun.sh`):
```bash
echo ""
echo "Deploy complete."
echo "  Backend  run.app URL : ${BACKEND_RUN_URL}"
```
Export script should echo the output filename on success:
```bash
echo ""
echo "Export complete: ${OUTPUT_FILE}"
```

---

### `scripts/db-import.sh` (utility, file-I/O)

**Analog:** `scripts/deploy-cloudrun.sh`

**Shebang + strict mode** — identical to export script (lines 1-2 of `deploy-cloudrun.sh`):
```bash
#!/usr/bin/env bash
set -euo pipefail
```

**Hardcoded GCP config vars** — use the same `SQL_INSTANCE_CONN` value already in `deploy-cloudrun.sh` (line 11):
```bash
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
SQL_DATABASE="futbold"
SQL_USER="futbold"
```
These are hardcoded in both existing scripts — do not read from env files, do not parameterize.

**Env var validation pattern** (lines 21-22 of `deploy-cloudrun.sh`):
```bash
: "${CLOUDSQL_DATABASE_URL:?must export CLOUDSQL_DATABASE_URL before running this script}"
```
Also validate the `.sql` file argument exists before starting the proxy.

**Background process + sleep + kill pattern** — not present verbatim in existing scripts but consistent with the project's procedural single-file style. Use:
```bash
cloud-sql-proxy "${SQL_INSTANCE_CONN}" &
PROXY_PID=$!
sleep 3

# ... run psql commands ...

kill "${PROXY_PID}"
```
Capture PID immediately after `&` so the kill is reliable even if subsequent commands fail. Because `set -euo pipefail` is active, wrap the psql section in a block that kills the proxy on exit:
```bash
trap 'kill "${PROXY_PID}" 2>/dev/null' EXIT
```

**Confirmation prompt pattern** (no existing analog — new for this project). Default-N convention:
```bash
read -r -p "Continue? [y/N]: " CONFIRM
if [[ "${CONFIRM}" != "y" && "${CONFIRM}" != "Y" ]]; then
  echo "Aborted."
  exit 1
fi
```

**Dynamic table list query pattern** (D-10) — generate the TRUNCATE list from the DB itself:
```bash
TABLES=$(psql "${CLOUDSQL_DATABASE_URL}" -t -c \
  "SELECT string_agg(tablename, ', ') FROM pg_tables WHERE schemaname='public' AND tablename != 'flyway_schema_history';")
```
Then build the TRUNCATE statement:
```bash
psql "${CLOUDSQL_DATABASE_URL}" -c \
  "TRUNCATE ${TABLES} RESTART IDENTITY CASCADE;"
```

---

## Shared Patterns

### Shebang + Strict Mode
**Source:** `scripts/deploy-cloudrun.sh` lines 1-2 and `scripts/bootstrap-gcp.sh` lines 1-2
**Apply to:** Both new scripts
```bash
#!/usr/bin/env bash
set -euo pipefail
```

### Hardcoded GCP Config Block
**Source:** `scripts/deploy-cloudrun.sh` lines 4-14 / `scripts/bootstrap-gcp.sh` lines 4-16
**Apply to:** `db-import.sh` (needs `SQL_INSTANCE_CONN`, `SQL_DATABASE`, `SQL_USER`)
```bash
# ── Variables ──────────────────────────────────────────────────────────────────
PROJECT_ID="example-project-000000"
REGION="us-central1"
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
SQL_DATABASE="futbold"
SQL_USER="futbold"
```

### Env Var Validation (colon-question-mark idiom)
**Source:** `scripts/deploy-cloudrun.sh` lines 21-22
**Apply to:** Both new scripts — one `: "${VAR:?message}"` line per required env var
```bash
: "${RAILWAY_DATABASE_URL:?must export RAILWAY_DATABASE_URL before running this script}"
```

### Section Comment Style
**Source:** Throughout `scripts/deploy-cloudrun.sh`
**Apply to:** Both new scripts
```bash
# ── 1. Validate Inputs ────────────────────────────────────────────────────────
# ── 2. Run Export ─────────────────────────────────────────────────────────────
```

### Success Echo at End
**Source:** `scripts/deploy-cloudrun.sh` lines 84-93
**Apply to:** Both new scripts — echo a clear completion message with the key output value (filename or target DB)

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| (none) | — | — | Both files have sufficient analog coverage from existing scripts |

The following sub-patterns inside `db-import.sh` have no existing analog in the codebase and must be authored from scratch using the CONTEXT.md decisions:
- Background process management (`cloud-sql-proxy ... &`, `trap ... EXIT`, `kill`)
- Confirmation prompt with default-N (`read -r -p "..." CONFIRM`)
- Dynamic table list from `pg_tables`
- TRUNCATE with `RESTART IDENTITY CASCADE`

---

## Metadata

**Analog search scope:** `scripts/` (only directory containing shell scripts)
**Files scanned:** 2 (`deploy-cloudrun.sh`, `bootstrap-gcp.sh`)
**Pattern extraction date:** 2026-06-11
