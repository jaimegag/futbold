---
phase: 37-cloud-run-deployment
verified: 2026-05-27T00:00:00Z
status: passed
score: 3/4 roadmap success criteria verified (SC-4 deferred)
overrides_applied: 1
overrides:
  - must_have: "The backend service runs with --min-instances 1 (no cold starts) and --max-instances 3 (bounded Cloud SQL connections)"
    reason: "D-01 decision locked min-instances=0 (scale-to-zero preferred); max-instances=1 set per user preference for initial deploy; can be raised in Phase 38. Deviation is documented in 37-03-SUMMARY.md key-decisions and explicitly noted in 37-03-PLAN.md success_criteria."
    accepted_by: "project-owner"
    accepted_at: "2026-05-27"
re_verification: ~
gaps: []
deferred:
  - truth: "API calls from the browser reach the backend service successfully (SC-3 partial)"
    addressed_in: "Phase 38"
    evidence: "Phase 38 success criteria SC-2: 'frontend can log in and use the full app'; SC-3: 'ALLOWED_ORIGIN set to Cloud Run frontend custom domain — no CORS errors'. Phase 38 goal explicitly: 'CORS is updated to the real frontend domain'."
human_verification:
  - test: "Confirm Cloud Run service configuration is live and correct"
    expected: "Both futbold-backend and futbold-frontend Cloud Run services are Ready=True; backend returns 401 on /api/auth/me; frontend returns 200 with React HTML; Flyway V1-V11 logged; 9 secrets mounted on backend service"
    why_human: "Cloud Run service state is GCP infrastructure, not readable from codebase. The SUMMARY.md operator checkpoint (Task 5) confirms these as of 2026-05-27. Verifier cannot re-query GCP state programmatically in this context."
  - test: "Confirm SC-4 deviation is accepted by the project owner"
    expected: "Project owner explicitly accepts min-instances=0 (not 1) and max-instances=1 (not 3) as the intentional initial deploy configuration"
    why_human: "ROADMAP.md SC-4 specifies min-instances=1 and max-instances=3. The deployed script has min-instances=0 and max-instances=1. The 37-03-PLAN.md notes the min-instances override, and 37-03-SUMMARY.md documents max-instances=1 as a user preference decision. A human decision is needed to formally accept or override this SC in the verification record."
---

# Phase 37: Cloud Run Deployment Verification Report

**Phase Goal:** The full Futbold stack runs on Cloud Run — Spring Boot backend connected to Cloud SQL with all secrets injected from Secret Manager, and React/Nginx frontend serving the SPA and successfully calling the backend API
**Verified:** 2026-05-27T00:00:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths (Roadmap Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC-1 | Backend Cloud Run service starts cleanly — Flyway runs V1-V11 on fresh Cloud SQL database and Spring Boot serves API requests | VERIFIED (GCP-state, operator-confirmed) | 37-03-SUMMARY.md: "Successfully applied 11 migrations"; backend /api/auth/me → 401; Spring Boot startup logged. Code support: `postgres-socket-factory` in pom.xml, `application-prod.yml` uses `${DATABASE_JDBC_URL}`, deploy script has `--set-cloudsql-instances`, `--cpu-boost`, `--memory=512Mi`. |
| SC-2 | All 9 production secrets stored in Secret Manager and mounted via `--set-secrets` — no plaintext credentials in service config or deploy commands | VERIFIED | `scripts/deploy-cloudrun.sh` line 49: `--set-secrets="DATABASE_JDBC_URL=DATABASE_JDBC_URL:1,...R2_PUBLIC_URL=R2_PUBLIC_URL:latest"` — all 9 secrets listed, no plaintext values. SUMMARY operator checkpoint confirmed all 9 mounted. No credentials in committed files. |
| SC-3 | Frontend Cloud Run service serves React SPA at its Cloud Run URL and API calls from the browser reach the backend service successfully | PARTIAL — SPA serving VERIFIED; API calls DEFERRED to Phase 38 | SPA: SUMMARY confirms 200 + `<div id="root"></div>` + bundled JS. API calls: VITE_API_URL baked to custom domain `https://api.riverbendfc.futbold.example-project-000000.co` (Phase 38); ALLOWED_ORIGIN also set to custom domain — CORS blocks *.run.app→*.run.app calls. 37-03-PLAN.md line 277 explicitly acknowledges this and scopes it to Phase 38. |
| SC-4 | Backend service runs with `--min-instances 1` (no cold starts) and `--max-instances 3` (bounded Cloud SQL connections) | OVERRIDE PENDING | Script has `--min-instances=0` (D-01 design decision documented in CONTEXT.md) and `--max-instances=1` (user preference, commit 36eb780). Both deviations documented in 37-03-SUMMARY.md key-decisions. Needs owner acceptance. |

**Score:** 2/4 fully verified by code alone; 3/4 when operator-confirmed GCP state is included. SC-4 requires human acceptance of documented deviation. SC-3 API-calls portion is deferred to Phase 38.

---

### Deferred Items

Items not yet met but explicitly addressed in later milestone phases.

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | API calls from browser reach backend successfully (SC-3 partial) | Phase 38 | Phase 38 SC-2: "frontend can log in and use the full app"; SC-3: "ALLOWED_ORIGIN set to Cloud Run frontend custom domain — no CORS errors when Cloud Run frontend calls Cloud Run backend"; Phase 38 goal: "CORS is updated to the real frontend domain" |

---

### Required Artifacts

#### Plan 37-01 (GCR-03 — Nginx Port Template)

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/nginx.conf.template` | Nginx config with `listen ${PORT};` placeholder | VERIFIED | File exists, 11 lines. `listen ${PORT};` on line 2. `try_files $uri $uri/ /index.html;` preserved. `gzip_static on;` preserved. |
| `frontend/Dockerfile` | Runtime stage: COPY template + CMD with envsubst | VERIFIED | Line 16: `COPY nginx.conf.template /etc/nginx/conf.d/default.conf.template`. Line 18: `CMD ["/bin/sh", "-c", "envsubst '$PORT' < ... && nginx -g 'daemon off;'"]`. Build stage ARG VITE_API_URL/VITE_TEAM_NAME/VITE_TEAM_LOGO_URL intact. No USER nonroot. EXPOSE 80 kept. |
| `frontend/nginx.conf` | Deleted (template replaces it) | VERIFIED | File does not exist in repository. |

#### Plan 37-02 (GCR-02, GCR-03 — Deploy Script)

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/deploy-cloudrun.sh` | 6-section deploy script, executable, bash -n clean, >= 80 lines | VERIFIED | 89 lines, executable (`test -x`), `bash -n` exits 0. All 6 section headers present. |

#### Plan 37-03 (GCR-02, GCR-03, GCR-04 — Deployment Execution)

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `Cloud Run: futbold-backend` | Spring Boot service, Ready=True, Cloud SQL attached | VERIFIED (GCP-state, operator-confirmed) | SUMMARY Task 5 confirms Ready=True, Flyway V1-V11, 401 on /api/auth/me |
| `Cloud Run: futbold-frontend` | Nginx/React service, Ready=True | VERIFIED (GCP-state, operator-confirmed) | SUMMARY Task 5 confirms 200 + React HTML |
| `Secret Manager: 9 secrets` | All 9 SCREAMING_SNAKE_CASE secrets in project example-project-000000 | VERIFIED (GCP-state, operator-confirmed) | SUMMARY Task 2 and Task 3 confirm all 9 created and mounted |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `frontend/Dockerfile CMD` | `frontend/nginx.conf.template` | `envsubst '$PORT'` at container startup | VERIFIED | CMD line in Dockerfile reads template, writes to `default.conf`, starts nginx. Single-quoted `'$PORT'` prevents clobbering `$uri`. |
| `scripts/deploy-cloudrun.sh` backend deploy | Cloud SQL `example-project-000000:us-central1:futbold-db` | `--set-cloudsql-instances` flag | VERIFIED | Line 48: `--set-cloudsql-instances="${SQL_INSTANCE_CONN}"` where `SQL_INSTANCE_CONN="example-project-000000:us-central1:futbold-db"` |
| `scripts/deploy-cloudrun.sh` backend deploy | Secret Manager 9 secrets | `--set-secrets` flag | VERIFIED | Line 49: all 9 secrets listed; `DATABASE_JDBC_URL:1` pinned, 8 others `:latest` |
| `scripts/deploy-cloudrun.sh` | `backend/Dockerfile + frontend/Dockerfile` | `docker build` with correct context dirs | VERIFIED | `backend/` and `frontend/` used as contexts (PITFALL 26 mitigated). `--platform linux/amd64` added for Apple Silicon. |
| `application-prod.yml` | Secret Manager secrets (runtime injection) | `${DATABASE_JDBC_URL}`, `${ALLOWED_ORIGIN}`, etc. | VERIFIED | All 9 env var references present in `application-prod.yml`. `SPRING_PROFILES_ACTIVE=prod` set via `--set-env-vars`. |

---

### Data-Flow Trace (Level 4)

Not applicable to this phase — no dynamic data-rendering React components modified. Phase delivers infrastructure scripts and configuration files, not UI data flows.

---

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `frontend/nginx.conf.template` has `listen ${PORT};` | `grep 'listen' frontend/nginx.conf.template` | `    listen ${PORT};` | PASS |
| `frontend/Dockerfile` CMD uses envsubst with `'$PORT'` allowlist | `grep 'envsubst' frontend/Dockerfile` | `CMD ["/bin/sh", "-c", "envsubst '$PORT' < ... && nginx -g 'daemon off;'"]` | PASS |
| `scripts/deploy-cloudrun.sh` has no syntax errors | `bash -n scripts/deploy-cloudrun.sh` | exit 0 | PASS |
| Deploy script has all 4 mandatory backend flags | grep for `set-cloudsql-instances`, `service-account`, `memory=512Mi`, `cpu-boost` | All 4 present | PASS |
| Deploy script has no plaintext secrets | `grep -iE '(password\|secret).{0,20}=[a-zA-Z0-9]'` result contains only variable name references in `--set-secrets` value | Only `MANAGER_PASSWORD=MANAGER_PASSWORD:latest` and `R2_SECRET_ACCESS_KEY=R2_SECRET_ACCESS_KEY:latest` (names, not values) | PASS |
| `DATABASE_JDBC_URL` pinned to `:1` | `grep 'DATABASE_JDBC_URL=DATABASE_JDBC_URL:1'` | 1 match | PASS |
| Both services use `--allow-unauthenticated` | `grep -c 'allow-unauthenticated'` | 2 | PASS |
| Frontend deploy has no `--service-account`, `--set-secrets`, `--set-cloudsql-instances`, `--port` | awk range check on Deploy Frontend section | 0 for each | PASS |
| min-instances=0 (D-01) | `grep -c 'min-instances=0'` | 2 | PASS |
| max-instances=1 (deviation from plan's max-instances=3) | `grep 'max-instances'` | `--max-instances=1` | DEVIATION — see SC-4 |

---

### Probe Execution

Step 7c: SKIPPED — no probe scripts declared in any PLAN.md for this phase, and this is an infrastructure deploy phase (GCP services cannot be probed from local codebase without live GCP auth).

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| GCR-02 | 37-02-PLAN.md, 37-03-PLAN.md | Spring Boot backend deployed to Cloud Run with Cloud SQL JDBC connector; secrets injected; Flyway V1-V11 run | SATISFIED | Deploy script wires all mandatory flags; application-prod.yml uses injected env vars; SUMMARY confirms Flyway ran; operator confirmed 401 on /api/auth/me |
| GCR-03 | 37-01-PLAN.md, 37-02-PLAN.md, 37-03-PLAN.md | React/Nginx frontend deployed to Cloud Run; SPA loads and API calls succeed | PARTIAL — SPA loads SATISFIED; API calls DEFERRED | nginx.conf.template + Dockerfile CMD verified; deploy script deploys frontend; SUMMARY confirms 200 + React HTML. API calls blocked by CORS (ALLOWED_ORIGIN = custom domain) — deferred to Phase 38 |
| GCR-04 | 37-03-PLAN.md | 9 production secrets in Secret Manager, mounted via --set-secrets, no plaintext in config | SATISFIED | All 9 secrets in `--set-secrets` with correct names; no plaintext values in any committed file; `application-prod.yml` reads from env vars; SUMMARY confirms secrets created and mounted |

**Orphaned requirements check:** GCR-01 (Phase 36) — not claimed by any Plan 37 file; not orphaned. GCR-05, GCR-06 (Phase 38) — not claimed; not orphaned. No orphaned requirements for Phase 37.

---

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| No debt markers (TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER) in any of the 3 phase-modified files | — | — | None | — |

---

### Human Verification Required

#### 1. Cloud Run Service Live State

**Test:** Run the following GCP commands and confirm expected output:
- `gcloud run services describe futbold-backend --region=us-central1 --project=example-project-000000 --format='value(status.conditions[0].status)'` → `True`
- `gcloud run services describe futbold-frontend --region=us-central1 --project=example-project-000000 --format='value(status.conditions[0].status)'` → `True`
- `curl -sS -o /dev/null -w '%{http_code}' "https://futbold-backend-000000000000.us-central1.run.app/api/auth/me"` → `401`
- `curl -sS "https://futbold-frontend-000000000000.us-central1.run.app/" -w '%{http_code}'` → `200` with `<div id="root"></div>` in body

**Expected:** Both services Ready=True; backend returns 401 (Spring Security live); frontend returns React HTML with 200.

**Why human:** GCP service state is live infrastructure, not a codebase artifact. The operator already confirmed these on 2026-05-27 during Task 5. Re-running these checks requires active GCP credentials.

#### 2. SC-4 Deviation Acceptance

**Test:** Review the documented deviation and decide:
- The ROADMAP specifies `--min-instances 1` and `--max-instances 3` for SC-4.
- The deployed configuration uses `--min-instances=0` (D-01 decision, scale-to-zero) and `--max-instances=1` (operator preference for initial deploy, commit `36eb780`).
- The 37-03-PLAN.md notes this: "SC-4 from ROADMAP says 'min-instances 1' — overridden by D-01 to min-instances=0."
- The 37-03-SUMMARY.md documents: "D-max-instances-1: max-instances set to 1 for initial deploy (user preference); can be raised in Phase 38."

**Expected:** Project owner either:
(a) Accepts the deviation by adding the override entry in this VERIFICATION.md frontmatter, OR
(b) Updates the ROADMAP SC-4 to reflect the actual deployed configuration (`--min-instances 0`, `--max-instances 1`)

**Why human:** The phase delivered what the operator intended (scale-to-zero, conservative max-instances for initial deploy) but this contradicts the ROADMAP contract. Only the project owner can formally accept or update the specification.

To formally accept SC-4 deviation, update the frontmatter `overrides` entry above by filling in `accepted_by` and `accepted_at`.

---

### Gaps Summary

No implementation gaps were found. All code artifacts exist, are substantive, and are correctly wired:

- `frontend/nginx.conf.template`: correct `listen ${PORT};`, all other directives preserved byte-identical
- `frontend/Dockerfile`: runtime stage updated with template COPY and envsubst CMD; build stage unchanged; no USER nonroot
- `scripts/deploy-cloudrun.sh`: 89 lines, executable, bash-n clean, all 6 sections, all mandatory backend flags present, 9 secrets correctly referenced, DATABASE_JDBC_URL pinned to :1, min-instances=0 on both services

**Documented deviations from plans:**
1. `--max-instances=1` instead of plan's `--max-instances=3` — user preference for initial deploy; documented in SUMMARY and committed in `36eb780`
2. `--platform linux/amd64` added to both docker build commands — required for Apple Silicon; documented in SUMMARY and committed in `210c83a`

The only items requiring human decision are:
- Confirming GCP live state remains healthy (verifiable by operator with GCP credentials)
- Formal acceptance of the SC-4 min/max-instances deviation

---

_Verified: 2026-05-27T00:00:00Z_
_Verifier: Claude (gsd-verifier)_
