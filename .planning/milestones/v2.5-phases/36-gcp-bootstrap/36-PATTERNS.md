# Phase 36: GCP Bootstrap - Pattern Map

**Mapped:** 2026-05-18
**Files analyzed:** 2 (1 modified, 1 new)
**Analogs found:** 1 / 2

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `backend/pom.xml` | config | N/A (build artifact) | `backend/pom.xml` itself | self (add dependency) |
| `scripts/bootstrap-gcp.sh` | utility | batch (sequential gcloud commands) | none in repo | no analog |

---

## Pattern Assignments

### `backend/pom.xml` (config — add dependency)

**Change:** Insert one `<dependency>` block in the `<dependencies>` section. No structural changes to the file.

**Analog:** `backend/pom.xml` itself (lines 100–113 — the AWS SDK block, which is the only non-BOM versioned runtime dependency and therefore the closest structural match for adding a versioned third-party dependency without `<scope>` override).

**Existing versioned dependency pattern** (`backend/pom.xml` lines 100–113):
```xml
<!-- AWS SDK v2 S3 client (for Cloudflare R2 upload) -->
<dependency>
  <groupId>software.amazon.awssdk</groupId>
  <artifactId>s3</artifactId>
  <version>2.34.0</version>
</dependency>
<!-- Sync HTTP transport (required for S3Client without Netty) -->
<dependency>
  <groupId>software.amazon.awssdk</groupId>
  <artifactId>url-connection-client</artifactId>
  <version>2.34.0</version>
</dependency>
```

**New dependency to add** (insert after the AWS SDK block, before `</dependencies>`):
```xml
<!-- Cloud SQL JDBC Connector (for Google Cloud SQL on Cloud Run) -->
<dependency>
  <groupId>com.google.cloud.sql</groupId>
  <artifactId>postgres-socket-factory</artifactId>
  <version>1.21.0</version>
</dependency>
```

**Placement rule:** Add it as the last entry inside `<dependencies>` (line 113), immediately before `</dependencies>` (line 113). Do NOT add a `<scope>` tag — this is a runtime-active library required on the classpath.

**Version note (CRITICAL):** Verify the actual latest version at https://mvnrepository.com/artifact/com.google.cloud.sql/postgres-socket-factory before writing the plan. `1.21.0` is the research-time value — it may have been superseded.

---

### `scripts/bootstrap-gcp.sh` (utility, batch)

**No analog exists in this repo.** The `scripts/` directory does not exist. The planner must create it.

**Pattern source:** RESEARCH.md (`STACK.md`, `PITFALLS.md`) — use the exact `gcloud` commands documented there rather than inferring from codebase patterns.

**Script conventions to follow (derived from `ci.yml` style and D-11/D-12 decisions):**

**Shebang + strict mode** — standard for fail-loud scripts:
```bash
#!/usr/bin/env bash
set -euo pipefail
```

**Variable block at top** — mirror how `ci.yml` defines its env blocks at the top of each step. All GCP resource names from decisions go here:
```bash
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
GITHUB_REPO="OWNER/REPO"   # planner: fill in actual repo path
```

**Section header comments** — one comment block per logical section (mirrors D-13 script sections):
```bash
# ── 1. Enable APIs ──────────────────────────────────────────────────────────
# ── 2. Service Accounts + IAM Bindings ──────────────────────────────────────
# ── 3. Workload Identity Federation ─────────────────────────────────────────
# ── 4. Artifact Registry ────────────────────────────────────────────────────
# ── 5. Cloud SQL instance + database + user ──────────────────────────────────
# ── 6. (manual) Domain verification in Google Search Console ─────────────────
```

**Section 1: Enable APIs** (from `STACK.md` section 1):
```bash
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  sqladmin.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  cloudresourcemanager.googleapis.com
```

**Section 2: Service accounts and IAM** (from `STACK.md` section 5, names from D-05):
```bash
gcloud iam service-accounts create "${RUNTIME_SA}" \
  --display-name="Futbold Cloud Run Runtime SA" \
  --project="${PROJECT_ID}"

gcloud iam service-accounts create "${DEPLOYER_SA}" \
  --display-name="Futbold GitHub Actions Deployer" \
  --project="${PROJECT_ID}"

# Runtime SA roles
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${RUNTIME_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/cloudsql.client"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${RUNTIME_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

# Deployer SA roles
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/artifactregistry.writer"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/run.developer"

# Self-impersonation for WIF (from SPECIFICS)
gcloud iam service-accounts add-iam-policy-binding \
  "${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --member="serviceAccount:${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountTokenCreator"
```

**Section 3: Workload Identity Federation** (from `STACK.md` section 5 + `PITFALLS.md` pitfalls 13–14):
```bash
# NOTE: --project-number (numeric) required, NOT project ID string (PITFALL 14)
PROJECT_NUMBER=$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')

gcloud iam workload-identity-pools create "${WIF_POOL}" \
  --location=global \
  --project="${PROJECT_ID}"

gcloud iam workload-identity-pools providers create-oidc "${WIF_PROVIDER}" \
  --location=global \
  --workload-identity-pool="${WIF_POOL}" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --attribute-condition="attribute.repository == '${GITHUB_REPO}'" \
  --project="${PROJECT_ID}"

# Bind deployer SA to WIF pool
gcloud iam service-accounts add-iam-policy-binding \
  "${DEPLOYER_SA}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${WIF_POOL}/attribute.repository/${GITHUB_REPO}" \
  --role="roles/iam.workloadIdentityUser"
```

**Section 4: Artifact Registry** (from `STACK.md` section 4, names from D-04):
```bash
gcloud artifacts repositories create "${REPO_NAME}" \
  --repository-format=docker \
  --location="${REGION}" \
  --project="${PROJECT_ID}"
```

**Section 5: Cloud SQL** (from D-03 + `PITFALLS.md` pitfall 4):
```bash
gcloud sql instances create "${SQL_INSTANCE}" \
  --database-version=POSTGRES_16 \
  --tier=db-f1-micro \
  --region="${REGION}" \
  --project="${PROJECT_ID}"

# Database and user are created via gcloud sql connect in Phase 36 manual tasks
# (D-14: secrets and passwords not set in bootstrap script)
```

**Section 6: Manual step note** (per D-13):
```bash
echo ""
echo "Bootstrap complete. Manual step remaining:"
echo "  Verify domain ownership for example-project-000000.co in Google Search Console."
echo "  Start this NOW — DNS TXT propagation can take up to 48 hours."
echo "  See: https://search.google.com/search-console"
```

**Fail-loud note (D-12):** The script uses `set -euo pipefail` and no existence-check guards. If a resource already exists, `gcloud` exits non-zero and the operator inspects before re-running. This is intentional — do not add `|| true` guards or `--quiet` overrides.

---

## Shared Patterns

### Maven dependency block style
**Source:** `backend/pom.xml` lines 26–113
**Apply to:** The new `postgres-socket-factory` dependency
- Comment line above `<dependency>` describing purpose
- `<groupId>`, `<artifactId>`, `<version>` in that order
- Explicit `<version>` for non-BOM-managed dependencies (same as AWS SDK entries)
- No `<scope>` tag for runtime-active libraries

### GitHub Actions job structure
**Source:** `.github/workflows/ci.yml`
**Apply to:** NOT applied in Phase 36 (ci.yml is read-only per D-11/CONTEXT canonical refs)
**Reference for Phase 38 only:** Job structure (`needs:`, `environment: production`, `steps: uses:`) is the template `deploy-cloudrun.yml` will mirror.

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `scripts/bootstrap-gcp.sh` | utility | batch | No shell scripts exist in this repo. No `scripts/` directory. Planner must derive content from RESEARCH.md gcloud commands and CONTEXT.md decisions. |

---

## Metadata

**Analog search scope:** `backend/`, `.github/workflows/`, `scripts/` (non-existent)
**Files scanned:** 4 (`backend/pom.xml`, `backend/Dockerfile`, `.github/workflows/ci.yml`, `.planning/research/STACK.md`)
**Pattern extraction date:** 2026-05-18
