# Phase 53: Viewer Account Documentation & Pipeline Wiring - Context

**Gathered:** 2026-06-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Document the opt-in read-only viewer account (`VIEWER_USERNAME` / `VIEWER_PASSWORD`, introduced in Phase 50) across every deployment surface, and wire those two secrets into the Cloud Run deploy pipeline so an operator can enable viewer access without guesswork.

**In scope:** edits to `backend/README.md`, `docs/RAILWAY-SETUP.md`, `docs/CLOUD-RUN-SETUP.md`, `README.md`, `docker-compose.yml`, `scripts/deploy-cloudrun.sh`, `.github/workflows/ci-cloudrun.yml`. Documentation + deploy-file wiring only — no application/Java/frontend code changes, no Flyway migration.

**Out of scope:** changing the viewer auth model (still env-var `InMemoryUserDetailsManager`, opt-in); defaulting the viewer account on in production; the Cloud Run cost-doc fixes (those are Phase 54, COST-01/02).

</domain>

<decisions>
## Implementation Decisions

### Opt-in framing (VDOC-01..04)
- **D-01:** The viewer account is OPT-IN — `SecurityConfig` registers it only when both `VIEWER_USERNAME` and `VIEWER_PASSWORD` are non-blank (see `backend/src/main/java/com/futbold/config/SecurityConfig.java:94-103`; `application.yml:54-55` defaults both to empty). All docs must mark the two vars as **optional / No** in "Required" columns, not required.
- **D-02:** Every surface that documents the vars carries a one-line "leave both unset to disable read-only access entirely — no viewer account is created" note inline with the var docs (per-platform note, NOT a single shared callout). Applies to `backend/README.md`, `docs/RAILWAY-SETUP.md`, and `docs/CLOUD-RUN-SETUP.md`.

### Cloud Run pipeline wiring (PIPE-01)
- **D-03:** Add `VIEWER_USERNAME=VIEWER_USERNAME:latest` and `VIEWER_PASSWORD=VIEWER_PASSWORD:latest` to the backend `--set-secrets` argument in BOTH `scripts/deploy-cloudrun.sh:49` and `.github/workflows/ci-cloudrun.yml:69`. Keep them adjacent to `MANAGER_USERNAME`/`MANAGER_PASSWORD` for readability.
- **D-04:** Use the `:latest` version convention (same as `MANAGER_PASSWORD`), NOT a pinned `:1` like `DATABASE_JDBC_URL`. Rotation picks up the newest version with no file edit. Do not add these to the version-pin caveat in `docs/CLOUD-RUN-SETUP.md`.
- **D-05:** ⚠ Wiring `:latest` references into `--set-secrets` makes the deploy FAIL until both GCP secrets exist. `docs/CLOUD-RUN-SETUP.md` MUST document the prerequisite with the exact `gcloud secrets create VIEWER_USERNAME` / `VIEWER_PASSWORD` + `gcloud secrets versions add` commands (mirroring the existing create-secret pattern at `docs/CLOUD-RUN-SETUP.md:100-107`), framed as a required step before the first deploy after this change. Also add both rows to the secrets table at `docs/CLOUD-RUN-SETUP.md:111-121` (marked optional/viewer).

### docker-compose (VDOC-04)
- **D-06:** Add `VIEWER_USERNAME` / `VIEWER_PASSWORD` as **commented-out** lines under the backend `environment:` block in `docker-compose.yml` (currently has live `MANAGER_USERNAME: admin` / `MANAGER_PASSWORD: admin` at lines 28-29), with a one-line comment that uncommenting them creates a local read-only viewer account. Off by default = opt-in preserved locally.

### Root README (VDOC-04)
- **D-07:** In `README.md` (near the existing manager-credentials line at ~line 119), add a sentence that an optional read-only viewer account can be enabled by setting `VIEWER_USERNAME` and `VIEWER_PASSWORD`.

### Claude's Discretion
- Exact column wording / row placement in each table, as long as the var is clearly marked optional and carries the disable note.
- Whether the backend/README "Where to set" cell references the Cloud Run enable steps (helpful cross-link, not mandated).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & roadmap
- `.planning/REQUIREMENTS.md` — VDOC-01..04, PIPE-01 definitions and the Out-of-Scope table
- `.planning/ROADMAP.md` §"Phase 53" — the 5 locked success criteria

### Surfaces to edit (current state)
- `backend/README.md` §"Environment Variables" (table at lines 19-32) — `MANAGER_USERNAME`/`MANAGER_PASSWORD` rows are the pattern to mirror for VIEWER_*
- `docs/RAILWAY-SETUP.md` §"4. Configure the Backend Service" (Variables list, lines 48-53)
- `docs/CLOUD-RUN-SETUP.md` — secret-create pattern (lines 100-107), secrets table (lines 111-121), version-pin caveat (line 123)
- `docker-compose.yml` (backend `environment:`, lines 28-29)
- `README.md` (~line 119, manager credentials sentence)
- `scripts/deploy-cloudrun.sh:49` — backend `--set-secrets`
- `.github/workflows/ci-cloudrun.yml:69` — backend `--set-secrets`

### Authority for the opt-in behavior
- `backend/src/main/java/com/futbold/config/SecurityConfig.java:35-39, 86-104` — `@Value("${viewer.username:}")`/`${viewer.password:}` + conditional registration (both non-blank → register `ROLE_VIEWER`)
- `backend/src/main/resources/application.yml:54-55` — `viewer.username`/`viewer.password` empty defaults

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- The `MANAGER_USERNAME`/`MANAGER_PASSWORD` documentation rows, Railway Variables bullets, Cloud Run secrets-table rows, and `--set-secrets` entries are the exact template to copy for VIEWER_* — every surface already has a manager-credential analog adjacent to where the viewer rows go.

### Established Patterns
- Cloud Run secrets: `gcloud secrets create <NAME>` → `gcloud secrets versions add <NAME>` (lines 100-107), then referenced as `<NAME>=<NAME>:latest` in `--set-secrets`. `DATABASE_JDBC_URL` is the lone `:1`-pinned exception; all credential secrets use `:latest`.
- backend/README env table uses a "Required" column (Yes/No) and a "Where to set" column — VIEWER_* rows are `No` + Railway Variables / GCR Secret Manager.

### Integration Points
- Two deploy files (`scripts/deploy-cloudrun.sh`, `.github/workflows/ci-cloudrun.yml`) must stay in sync — the same `--set-secrets` string appears in both; both get the VIEWER_* additions.

</code_context>

<specifics>
## Specific Ideas

- Use literal `gcloud secrets create VIEWER_USERNAME` / `VIEWER_PASSWORD` commands in the Cloud Run runbook (not a generic "create a secret" pointer).
- docker-compose entries stay commented out so `docker compose up` never silently creates a viewer account locally.

</specifics>

<deferred>
## Deferred Ideas

- Cloud Run cost-doc fixes (scenario reorder A→B→C→D; "Startup CPU boost" UI correction) — Phase 54 (COST-01/02), not this phase.
- DB-backed or multiple viewer accounts — out of scope (PROJECT.md Out of Scope); the opt-in env-var account is sufficient.

None other — discussion stayed within phase scope.

</deferred>

---

*Phase: 53-viewer-account-documentation-pipeline-wiring*
*Context gathered: 2026-06-24*
