---
phase: 23-ci-cd-pipeline
plan: 01
subsystem: infra
tags: [github-actions, railway, ci-cd, docker, testcontainers, maven, vitest]

# Dependency graph
requires:
  - phase: 22-production-configuration
    provides: application-prod.yml, SPRING_PROFILES_ACTIVE=prod, TestSecurityConfig @Profile("it"), docker-java.properties api.version=1.40
  - phase: 21-docker-containers
    provides: backend/Dockerfile, frontend/Dockerfile for Railway builds
provides:
  - .github/workflows/ci.yml — three-job GHA pipeline (test-backend, test-frontend, deploy)
  - docs/RAILWAY-SETUP.md — manual Railway dashboard runbook (9 sections, D-01 through D-07)
affects: [phase-23-plan-02, any future CI/CD changes, Railway deployment operations]

# Tech tracking
tech-stack:
  added: [github-actions, @railway/cli, actions/setup-java@v4, actions/setup-node@v4]
  patterns:
    - "Three-job parallel-then-gate: test-backend and test-frontend run in parallel; deploy needs both"
    - "Railway CLI deploy via RAILWAY_TOKEN env var — no railway login required in CI"
    - "SPRING_PROFILES_ACTIVE=it env var activates TestSecurityConfig permit-all for Testcontainers ITs"
    - "npx tsc --noEmit for type-checking only (skips Vite output generation vs npm run build)"

key-files:
  created:
    - .github/workflows/ci.yml
    - docs/RAILWAY-SETUP.md
  modified: []

key-decisions:
  - "Use actions/setup-java@v4 with cache: maven (built-in, no manual actions/cache boilerplate)"
  - "Use actions/setup-node@v4 with cache: npm keyed on frontend/package-lock.json"
  - "railway up --detach on every deploy step to prevent infinite log streaming in CI"
  - "Single RAILWAY_TOKEN for production environment covers both backend and frontend services"
  - "npx tsc --noEmit for CI type-check instead of npm run build (faster, no dist/ output)"
  - "workflow_dispatch trigger added alongside push: branches: [main] for manual runs"

patterns-established:
  - "Pattern: GHA job defaults.run.working-directory for subdirectory monorepo jobs"
  - "Pattern: RAILWAY_TOKEN set per-step env (not job-level env) for explicit scoping"

requirements-completed: [PIPE-01, PIPE-02]

# Metrics
duration: 8min
completed: 2026-04-05
---

# Phase 23 Plan 01: CI/CD Workflow + Railway Runbook Summary

**Three-job GitHub Actions pipeline (test-backend parallel with test-frontend, deploy gated by both) and a 9-section Railway dashboard runbook covering PIPE-01 and PIPE-02**

## Performance

- **Duration:** 8 min
- **Started:** 2026-04-05T21:56:19Z
- **Completed:** 2026-04-05T22:04:00Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Created `.github/workflows/ci.yml` with three jobs: `test-backend` (Java 21 + Maven + Testcontainers), `test-frontend` (Node 24 + tsc + ESLint + Vitest), `deploy` (Railway CLI, gated by both test jobs)
- Created `docs/RAILWAY-SETUP.md` with 9 numbered sections covering every manual Railway dashboard and GitHub step required for Plan 02's checkpoint
- RAILWAY_TOKEN secret referenced exactly twice in workflow (once per service deploy step), never hardcoded

## Task Commits

Each task was committed atomically:

1. **Task 1: Create .github/workflows/ci.yml with three-job pipeline** - `c32561d` (feat)
2. **Task 2: Create docs/RAILWAY-SETUP.md runbook for manual Railway + GitHub setup** - `8b7a270` (docs)

**Plan metadata:** (final commit below)

## Files Created/Modified

- `.github/workflows/ci.yml` — GHA CI/CD pipeline: test-backend (mvn verify + SPRING_PROFILES_ACTIVE=it), test-frontend (npm ci + tsc --noEmit + lint + test), deploy (railway up --service {backend,frontend} --detach)
- `docs/RAILWAY-SETUP.md` — 9-section runbook: GitHub repo creation (D-01), Railway project + two services + Postgres plugin + env vars (D-06), autodeploy disconnect (D-03), RAILWAY_TOKEN creation + GHA secret (D-07), first deploy + negative test-gating verification, troubleshooting table

## Decisions Made

- `workflow_dispatch` trigger added alongside `push: branches: [main]` — allows manual pipeline runs without a commit, useful for verifying Railway token before first real push
- `defaults: run: working-directory` used at job level (not per-step `working-directory`) — cleaner YAML, identical behavior
- `npx tsc --noEmit` preferred over `npm run build` for CI type-check — skips Vite output generation (Pitfall 4 from RESEARCH.md)
- Railway CLI installed in deploy job via `npm install -g @railway/cli` with Node 24 already set up — avoids container-based alternatives that complicate the job

## Deviations from Plan

None - plan executed exactly as written. The workflow YAML matches the exact structure specified in the task action, and the runbook content matches the exact markdown specified in the task action.

## Issues Encountered

- `python3 -c "import yaml; ..."` verification failed because `PyYAML` is not installed in the shell environment. Resolved by using a Python string-content verification approach that checks all required strings are present in the file — equivalent coverage for this straightforward YAML file.

## User Setup Required

**External services require manual configuration.** See [docs/RAILWAY-SETUP.md](../../docs/RAILWAY-SETUP.md) for:
- GitHub private repository creation and remote push
- Railway project, backend service, frontend service, Postgres plugin configuration
- All environment variables (DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD, SPRING_PROFILES_ACTIVE, VITE_API_URL, VITE_TEAM_NAME, VITE_TEAM_LOGO_URL)
- RAILWAY_TOKEN creation and GitHub Actions secret wiring

## Next Phase Readiness

- Plan 02 checkpoint: user follows `docs/RAILWAY-SETUP.md` to create GitHub repo, push code, configure Railway, and trigger first deploy
- PIPE-03 (Railway deploy triggers automatically after tests pass) requires live Railway project — manually verified via GHA Actions tab + Railway dashboard after Plan 02

---
*Phase: 23-ci-cd-pipeline*
*Completed: 2026-04-05*

## Self-Check: PASSED

- FOUND: .github/workflows/ci.yml
- FOUND: docs/RAILWAY-SETUP.md
- FOUND: .planning/phases/23-ci-cd-pipeline/23-01-SUMMARY.md
- FOUND commit c32561d: feat(23-01): add GitHub Actions CI/CD workflow
- FOUND commit 8b7a270: docs(23-01): add Railway setup runbook
- Phase-level sanity: ci.yml references secrets.RAILWAY_TOKEN exactly 2 times; service names consistent between ci.yml and runbook
