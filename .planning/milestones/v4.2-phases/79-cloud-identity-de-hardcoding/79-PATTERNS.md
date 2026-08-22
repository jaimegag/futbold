# Phase 79: Cloud Identity De-hardcoding - Pattern Map

**Mapped:** 2026-08-07
**Files analyzed:** 9 (7 scrub targets + 2 confirm-target guard files)
**Analogs found:** 9 / 9 (all analogs are in-repo siblings; see "No Analog Found" for the one genuine gap)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|---------------|
| `scripts/deploy-cloudrun.sh` | deploy script (bash) | request-response (invokes `gcloud`) | itself — extend existing `: "${VAR:?...}"` block (lines 21-22) | exact (self-analog) |
| `.github/workflows/ci-cloudrun.yml` | CI workflow (YAML) | batch/deploy | itself — extend existing `secrets.*`/`vars.*` split (lines 86, 108-110) | exact (self-analog) |
| `docs/CLOUD-RUN-SETUP.md` | operator runbook | transform (doc) | `docs/DB-MIGRATION.md` (same runbook family, same project) | role-match |
| `docs/DB-MIGRATION.md` | operator runbook | transform (doc) | `docs/CLOUD-RUN-SETUP.md` | role-match |
| `scripts/bootstrap-gcp.sh` | provisioning script (bash) | batch | `scripts/deploy-cloudrun.sh` (sibling `# ── Variables ──` block + `set -euo pipefail`) | role-match |
| `scripts/db-export-cloudsql.sh` | export script (bash) | file-I/O | `scripts/db-import-cloudsql.sh` (same `SQL_INSTANCE_CONN` hardcode, same proxy pattern) | exact |
| `scripts/db-import-cloudsql.sh` | import script (bash) | file-I/O | `scripts/db-import-local.sh` (existing `${VAR:-default}` idiom) + itself (existing `${VAR:?...}` at line 17) | exact |
| `scripts/lib/confirm-target.sh` | sourced guard library | transform (pure bash string parsing) | itself — `_parse_db_url`'s existing abort branches (lines 53-59, 69-76, 94-99) | exact (self-analog) |
| `scripts/__tests__/confirm-target.test.sh` | bash test suite | batch/assertion | itself — existing `assert_eq` cases + `[D-12]` sanction-block convention (lines 77-92) | exact (self-analog) |

## Pattern Assignments

### `scripts/deploy-cloudrun.sh` (deploy script, request-response)

**Analog:** itself, plus `scripts/db-import-local.sh` for the `${VAR:-default}` idiom.

**Existing `# ── Variables ──` block to replace** (lines 4-14):
```bash
# ── Variables ──────────────────────────────────────────────────────────────────
PROJECT_ID="example-project-000000"
REGION="us-central1"
REPO="us-central1-docker.pkg.dev/example-project-000000/futbold"
BACKEND_SERVICE="futbold-backend"
FRONTEND_SERVICE="futbold-frontend"
RUNTIME_SA="futbold-runtime@example-project-000000.iam.gserviceaccount.com"
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
BACKEND_URL="https://api.riverbendfc.futbold.example-project-000000.co"
FRONTEND_URL="https://riverbendfc.futbold.example-project-000000.co"
VITE_API_URL="https://api.riverbendfc.futbold.example-project-000000.co"
```

**Required-var preflight pattern to extend** (lines 18-22 — the exact shape D-02 reuses):
```bash
# ── 1. Pre-flight: Verify Secrets Exist ──────────────────────────────────────
# Caller must export VITE_TEAM_NAME and VITE_TEAM_LOGO_URL before running (D-06).
# These are public branding values baked at Docker build time — not in Secret Manager.
: "${VITE_TEAM_NAME:?must export VITE_TEAM_NAME before running this script (D-06)}"
: "${VITE_TEAM_LOGO_URL:?must export VITE_TEAM_LOGO_URL before running this script (D-06)}"
```
Message style to copy exactly: `must export <VAR> before running this script (<decision-id>)` —
imperative, names the variable, cites the decision id that mandated it. Under D-02 this phase's
new preflight block should cite `(D-02)` for identity vars (PROJECT_ID, PROJECT_NUMBER if used
here, both SA addresses, SQL_INSTANCE_CONN, both hostnames).

**Defaulted-with-override idiom to copy for shape values** (region, service names, AR repo path —
sourced from `scripts/db-import-local.sh:6` and `scripts/seed-demo.sh:8-9`, since
`deploy-cloudrun.sh` itself has no bare `${VAR:-default}` today — only the isolated
`--build-arg VITE_CARD_TEMPLATE_URL="${VITE_CARD_TEMPLATE_URL:-}"` at line 33, which defaults to
empty, not a real value):
```bash
LOCAL_DATABASE_URL="${LOCAL_DATABASE_URL:-postgresql://futbold:futbold@localhost:5432/futbold}"
```
```bash
DEMO_DATABASE_URL="${DEMO_DATABASE_URL:-postgresql://futbold:futbold@localhost:5432/futbold_demo}"
```
Apply the same shape to `REGION="${REGION:-us-central1}"`,
`BACKEND_SERVICE="${BACKEND_SERVICE:-futbold-backend}"`,
`FRONTEND_SERVICE="${FRONTEND_SERVICE:-futbold-frontend}"`, and derive `REPO` from
`PROJECT_ID`/`REGION` rather than restating it (mirrors the `SQL_DATABASE`-removal rationale at
`db-import-cloudsql.sh:11-14` — D-06's "derivation over duplication").

**D-04 echo-resolved-target requirement** — no direct analog exists for "echo full resolved
config before mutating," but the closest structural precedent is the destructive-warning block in
`db-import-cloudsql.sh:52-58` (echoes computed values — `TABLES`, `DISPLAY_TARGET` — before the
type-to-confirm gate). Model the new pre-deploy echo block on that shape: plain `echo` lines,
one value per line, right before the first `gcloud run deploy` / `docker build` call.

**D-03 `local/deploy.env` sourcing** — see "No Analog Found" below; there is genuinely no
precedent in this repo for `[ -f X ] && source X`. Closest adjacent convention is
`docker-compose.yml`'s `--env-file frontend/.env.local` CLI flag (external, not a bash `source`),
and `frontend/.env.local` itself, which Vite reads automatically without any script-level
sourcing. Neither is a direct bash analog — invent the guard fresh, following the general
"optional, silent unless present" shape already implied by `${VAR:-default}` (i.e. `[[ -f
"local/deploy.env" ]] && source "local/deploy.env"`, placed before the `: "${VAR:?...}"`
preflight block so exported shell vars still win per D-03).

---

### `.github/workflows/ci-cloudrun.yml` (CI workflow, batch/deploy)

**Analog:** itself — extend the `env:` block and the `secrets.*`/`vars.*` split already present.

**Existing `env:` block to replace** (lines 70-78):
```yaml
    env:
      PROJECT_ID: example-project-000000
      REGION: us-central1
      REPO: us-central1-docker.pkg.dev/example-project-000000/futbold
      BACKEND_SERVICE: futbold-backend
      FRONTEND_SERVICE: futbold-frontend
      RUNTIME_SA: futbold-runtime@example-project-000000.iam.gserviceaccount.com
      SQL_INSTANCE_CONN: example-project-000000:us-central1:futbold-db
      VITE_API_URL: https://api.riverbendfc.futbold.example-project-000000.co
```

**Existing `secrets.*` reference** (line 86 — the one D-05 explicitly extends):
```yaml
          workload_identity_provider: 'projects/${{ secrets.GCP_PROJECT_NUMBER }}/locations/global/workloadIdentityPools/github-pool/providers/github-provider'
          service_account: 'futbold-deployer@example-project-000000.iam.gserviceaccount.com'
```
D-05 moves the deployer SA address itself (currently plaintext on the `service_account:` line) to
`secrets.*` alongside `GCP_PROJECT_NUMBER`, and moves `PROJECT_ID` from `env:` literal to
`secrets.*` as well.

**Existing `vars.*` reference** (lines 108-110 — the shape-value precedent D-05 extends):
```yaml
            --build-arg VITE_TEAM_NAME="${{ vars.VITE_TEAM_NAME }}" \
            --build-arg VITE_TEAM_LOGO_URL="${{ vars.VITE_TEAM_LOGO_URL }}" \
            --build-arg VITE_CARD_TEMPLATE_URL="${{ vars.VITE_CARD_TEMPLATE_URL }}" \
```
Region, service names, hostnames, and the Artifact Registry path move to `vars.*` following this
exact `${{ vars.NAME }}` reference shape; identity values (project id/number, both SA addresses,
SQL instance connection name) move to `${{ secrets.NAME }}` following the `GCP_PROJECT_NUMBER`
shape. Both land as `env:` block entries referencing `${{ secrets.* }}` / `${{ vars.* }}` (the
existing block already does this for `VITE_API_URL`, so downstream `${{ env.X }}` references at
lines 98, 107-111, 119-129 do not need touching) — or, if flattening the indirection is preferred,
those downstream references can point straight at `${{ secrets.X }}` / `${{ vars.X }}`; either
satisfies D-05 (file-layout choice is explicitly Claude's discretion).

**Other literal occurrences to update in the same file:**
- Line 124: `--set-cloudsql-instances=example-project-000000:us-central1:futbold-db` — currently a *second*,
  independently hardcoded copy of the same value already in the `env:` block at line 77. Replace
  with `${{ env.SQL_INSTANCE_CONN }}` (or the secrets/vars reference directly) rather than leaving
  two sources of truth — this is the same "derivation over duplication" hazard called out in
  `db-import-cloudsql.sh:11-14`.

---

### `docs/CLOUD-RUN-SETUP.md` and `docs/DB-MIGRATION.md` (operator runbooks, transform)

**Analog:** each other — same runbook family, same repo, same command-block conventions.

**Current state already has the target shape half-built.** `CLOUD-RUN-SETUP.md` already uses
`${PROJECT_ID}` as a doc-level variable in most places (lines 6, 12, 13, 32) — the outstanding
work per D-06/D-07 is:
1. Remove the `⚠ Project portability` caveat block (lines 15-21) entirely — once the scripts stop
   hardcoding `example-project-000000`/`000000000000`, this caveat becomes false, not just outdated.
2. Replace the two remaining bare-literal spots — the parenthetical in the `⚠` block line 17
   (`example-project-000000` / `000000000000` project number, the *only* file with the number per CONTEXT scout)
   and the `GCP_PROJECT_NUMBER` table row's example (line 211) — with the D-06 preamble shape.
3. Add the D-06 fill-in-once `export` preamble near the top (after the `## Part A` heading or
   right before A-1), covering every required var this phase introduces: `PROJECT_ID`,
   `PROJECT_NUMBER`, `REGION` (defaulted but shown), `RUNTIME_SA`, `DEPLOYER_SA`,
   `SQL_INSTANCE_CONN`, both hostnames.

**Existing command-block style to match exactly** (`CLOUD-RUN-SETUP.md:30-37`):
```bash
# Set your GCP project id once — every command below references it.
export PROJECT_ID=<your-gcp-project-id>   # this deployment used: example-project-000000

gcloud auth login
gcloud auth application-default login
gcloud auth application-default set-quota-project "${PROJECT_ID}"
gcloud config set project "${PROJECT_ID}"
```
This is already the exact D-06 shape (comment above the export line explaining scope, a trailing
inline comment showing what value this deployment actually used — not a fake-realistic value, a
labeled real one). D-06's new preamble block for `SQL_INSTANCE_CONN` etc. should read the same
way: one `export` per required var, brief comment, `${PROJECT_ID}`-derived where possible.

**`DB-MIGRATION.md` command-block style** (lines 30-40 region, fenced ` ```bash ` blocks with a
short prose lead-in, no per-command comments beyond the block's own intro line) — the D-06 export
preamble here should sit right after the "## Choose a Direction" table and before the first
fenced command block, in the same terse style (this doc uses less inline commentary than
`CLOUD-RUN-SETUP.md`; match that, don't import the heavier commenting style across).

**Literal occurrences to replace in `DB-MIGRATION.md`:**
- Line 323: `` `example-project-000000:us-central1:futbold-db` `` → `` `${SQL_INSTANCE_CONN}` `` (prose reference)
- Line 393: `--project=example-project-000000` in a `gcloud sql databases list` example → `--project="${PROJECT_ID}"`
- Line 543: `example-project-000000:us-central1:futbold-db` in troubleshooting prose → `${SQL_INSTANCE_CONN}`

---

### `scripts/bootstrap-gcp.sh` (provisioning script, batch)

**Analog:** `scripts/deploy-cloudrun.sh` (sibling `# ── Variables ──` header block + same
`set -euo pipefail` + `gcloud config set project` opening).

**Existing block to replace** (lines 4-16):
```bash
# ── Variables ──────────────────────────────────────────────────────────────────
PROJECT_ID="example-project-000000"
REGION="us-central1"
REPO_NAME="futbold"
SQL_INSTANCE="futbold-db"
SQL_DATABASE="futbold"
SQL_USER="futbold"
RUNTIME_SA="futbold-runtime"
DEPLOYER_SA="futbold-deployer"
WIF_POOL="github-pool"
WIF_PROVIDER="github-provider"
GITHUB_REPO="jaimegag/futbold"
```
Note this file stores `RUNTIME_SA`/`DEPLOYER_SA` as bare account *names* (not full addresses —
composed with `@${PROJECT_ID}.iam.gserviceaccount.com` at each call site, e.g. lines 40, 49, 58,
64), unlike `deploy-cloudrun.sh` which stores `RUNTIME_SA` as the full address. Preserve this
file's own internal convention (bare name + composition) rather than forcing the two scripts into
an identical variable shape — D-02 only requires the *values* be non-hardcoded, not that variable
shape match across files (this is explicitly Claude's discretion per CONTEXT: "File layout... —
whether `deploy-cloudrun.sh` and the CI workflow share a resolution snippet or each resolve
independently").

`PROJECT_ID` is required (D-02); `REGION`, `REPO_NAME`, `SQL_INSTANCE`, `SQL_USER`, `WIF_POOL`,
`WIF_PROVIDER` are shape values eligible for `${VAR:-default}`. `GITHUB_REPO` is arguably identity
too (it gates the WIF `attribute-condition`) — flag for planner: CONTEXT's file table doesn't list
`jaimegag/futbold` explicitly among the 26 hits, but D-02's "nothing that identifies a GCP account
may be silently wrong" reasoning applies just as much to the WIF trust boundary; safest is to
require it too.

---

### `scripts/db-export-cloudsql.sh` and `scripts/db-import-cloudsql.sh` (file-I/O scripts)

**Analog:** each other — both declare the identical hardcoded line independently:
```bash
SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"
```
(`db-export-cloudsql.sh:9`, `db-import-cloudsql.sh:10`) — same value, same variable name, two
independent copies. This is the OPS-15 target named explicitly in CONTEXT's Folded Todos section.

**Required-var preflight to extend** — `db-import-cloudsql.sh:17` already has the exact target
shape:
```bash
: "${CLOUDSQL_DATABASE_URL:?Error: CLOUDSQL_DATABASE_URL is not set. Export it before running.}"
```
Note this file's message style differs slightly from `deploy-cloudrun.sh`'s (`Error: X is not
set. Export it before running.` vs. `must export X before running this script (D-06)`) — two
established preflight message styles coexist in this repo today. Planner should pick one and use
it consistently for the new `SQL_INSTANCE_CONN` preflight in both `db-export-cloudsql.sh` and
`db-import-cloudsql.sh`; matching this file's own existing style (`Error: X is not set. Export it
before running.`) is the more local-consistent choice since both edits land in this same file.

**No `${VAR:-default}` idiom in either file today** — `SQL_INSTANCE_CONN` is arguably identity
(D-02 names it explicitly as required), so no default is wanted here; use `: "${SQL_INSTANCE_CONN:?...}"`
in both files, replacing the hardcoded literal.

---

### `scripts/lib/confirm-target.sh` (guard library, D-09 new abort case)

**Analog:** itself — the existing abort branches in `_parse_db_url` already establish the exact
message shape to copy.

**Existing abort message shapes to match** (lines 56-58, 73-75, 96-98):
```bash
echo "Aborted: connection URL is missing a scheme (expected e.g. postgresql://...)." >&2
```
```bash
echo "Aborted: connection URL's password contains a raw, unencoded '/' — percent-encode it (%2F) and retry." >&2
```
```bash
echo "Aborted: connection URL has no database name; add /<dbname> before the '?' (if any)." >&2
```
Shape: `Aborted: <name the problem>; <name the fix>.` (or `<name the problem> (<example>).` for
the scheme case) — always to stderr, always ending `return 1`, never echoing the raw input URL
(D-05 of Phase 78). D-09's agreed message already matches this shape exactly:
```
Aborted: database name contains an unencoded '@'; percent-encode it (%40) and retry.
```
Insert as a new `case` branch inside the `dbname="${trimmed##*/}"` derivation region (around line
100), checking `dbname` for a literal `@` before it is assigned to `_P_DBNAME`, following the same
`case "${x}" in */*) ... ;; esac` structural idiom already used for the raw-slash-in-password
check at lines 69-76.

---

### `scripts/__tests__/confirm-target.test.sh` (test suite, D-09 new case)

**Analog:** itself — the `[D-12] Sanctioned expected-value changes` comment block (lines 77-92)
and the `assert_eq` call shape immediately following it.

**Existing sanction-block convention to follow for the new case:**
```bash
# ── [D-12] Sanctioned expected-value changes ────────────────────────────────────────────────
# ...
#   - sanitize_db_url case 9   (OPS-13/D-04) — raw slash in password: pass-through → fails closed
```
The new D-09 case is an *added* assertion, not a moved one (CONTEXT: "the golden matrix is not
re-pinned — one new abort case is added"), so it does not need a `[D-12]` sanction entry (that
convention is specifically for values that *moved*). It does need a new `assert_eq` (or
equivalent stderr/exit-code assertion) appended after the existing matrix, following the existing
call shape:
```bash
assert_eq "1: userinfo present, explicit port" \
  "postgresql://db.example.com:5432/futbold" \
  "$(sanitize_db_url "postgresql://${SYN_USER}:${SYN_PW}@db.example.com:5432/futbold")"
```
D-10 constraint: this file's sha256 is pinned by
`scripts/__tests__/db-migration.integration.test.sh` per CLAUDE.md/CONTEXT — confirm with planner
whether *this* file (`confirm-target.test.sh`) itself is the pinned one or a different file; if
pinned, the new assertion needs the pin re-computed and the pin-holder updated in the same plan
(CONTEXT does not specify — flag for planner attention, not resolved here).

---

## Shared Patterns

### Required-var preflight (`: "${VAR:?message}"`)
**Sources:** `scripts/deploy-cloudrun.sh:21-22`, `scripts/db-import-cloudsql.sh:17`
**Apply to:** `deploy-cloudrun.sh`, `bootstrap-gcp.sh`, `db-export-cloudsql.sh`,
`db-import-cloudsql.sh` — for every identity value named in D-02 (project id, project number,
both SA addresses, SQL instance connection name, both hostnames).
**Two coexisting message styles** — pick one per file, prefer file-local consistency over
cross-file uniformity:
```bash
: "${VITE_TEAM_NAME:?must export VITE_TEAM_NAME before running this script (D-06)}"
```
```bash
: "${CLOUDSQL_DATABASE_URL:?Error: CLOUDSQL_DATABASE_URL is not set. Export it before running.}"
```

### Defaulted-with-override (`${VAR:-default}`)
**Sources:** `scripts/db-import-local.sh:6`, `scripts/seed-demo.sh:8-9`
**Apply to:** `deploy-cloudrun.sh`, `bootstrap-gcp.sh` — for region, service names, AR repo path
(D-02 shape values). No existing instance lives in either target file today — this idiom is
imported from siblings, not extended in place.
```bash
LOCAL_DATABASE_URL="${LOCAL_DATABASE_URL:-postgresql://futbold:futbold@localhost:5432/futbold}"
```

### CI `secrets.*` / `vars.*` split
**Source:** `.github/workflows/ci-cloudrun.yml:86` (`secrets.GCP_PROJECT_NUMBER`), `:108-110`
(`vars.VITE_TEAM_NAME` etc.)
**Apply to:** the same file's `env:` block (lines 70-78) and the `--set-cloudsql-instances` line
(124).

### Abort message shape ("name the problem, name the fix")
**Source:** `scripts/lib/confirm-target.sh:56-58, 73-75, 96-98`
**Apply to:** the new D-09 branch in `_parse_db_url`.

### Derivation over duplication
**Source:** `scripts/db-import-cloudsql.sh:11-14` comment (why `SQL_DATABASE` was removed)
**Apply to:** every place a value would otherwise be typed twice — `ci-cloudrun.yml:124`'s
duplicate `SQL_INSTANCE_CONN` literal, and the runbooks' `${PROJECT_ID}`-derived
`SQL_INSTANCE_CONN` in the D-06 preamble.

## No Analog Found

| File/Pattern | Role | Data Flow | Reason |
|---|---|---|---|
| `local/deploy.env` sourcing guard (D-03) | config | file-I/O | No `[ -f X ] && source X` bash precedent anywhere in `scripts/`. Closest adjacent conventions are external, not in-script: `docker-compose.yml`'s `--env-file frontend/.env.local` CLI flag, and Vite's automatic `.env.local` loading (neither is a bash `source` the planner can copy verbatim). Build the guard fresh: `[[ -f "local/deploy.env" ]] && source "local/deploy.env"`, placed before the required-var preflight block so already-exported shell vars still take precedence per D-03. |

## Metadata

**Analog search scope:** `scripts/`, `scripts/lib/`, `scripts/__tests__/`, `.github/workflows/`,
`docs/`, root `docker-compose.yml`, `frontend/.env.local` conventions (referenced, not read this
pass — already documented in CLAUDE.md).
**Files scanned:** 12 (7 in-scope files + `db-import-local.sh`, `seed-demo.sh`, `db-import-railway.sh`,
`db-export-railway.sh`, `confirm-target.test.sh` as cross-reference analogs)
**Pattern extraction date:** 2026-08-07
