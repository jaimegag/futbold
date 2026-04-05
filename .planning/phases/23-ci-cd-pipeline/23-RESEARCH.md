# Phase 23: CI/CD Pipeline - Research

**Researched:** 2026-04-05
**Domain:** GitHub Actions, Railway CLI, Testcontainers in CI
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Create a private GitHub repository. Push the existing local repo to it as the remote.
- **D-02:** Single workflow file (`.github/workflows/ci.yml`) with three jobs:
  1. `test-backend` — Maven unit tests + Testcontainers ITs (runs in parallel with `test-frontend`)
  2. `test-frontend` — `tsc --noEmit` + ESLint + Vitest (runs in parallel with `test-backend`)
  3. `deploy` — Railway CLI deploy, runs only after both test jobs pass (`needs: [test-backend, test-frontend]`)
- **D-03:** Railway's native auto-deploy is **disabled** for both services. Deployment is triggered exclusively by the `deploy` GHA job via Railway CLI using a `RAILWAY_TOKEN` stored as a GitHub secret. A failed test job prevents the `deploy` job from running — tests always gate every deploy.
- **D-04:** Railway builds from GitHub using the existing Dockerfiles (`backend/Dockerfile`, `frontend/Dockerfile`). Railway is connected to the GitHub repo. GHA calls `railway up` (or equivalent CLI deploy command) per service.
- **D-05:** GHA Ubuntu runners have Docker available — Testcontainers ITs run without modification. Postgres image: `postgres:16`. No Docker Hub authentication needed. GHA's built-in Docker layer caching (via `actions/cache`) used to speed up repeated runs.
- **D-06:** Railway project created from scratch as part of this phase: two services (`backend`, `frontend`), Railway Postgres plugin, env vars set on Railway dashboard, custom domains wired.
- **D-07:** A Railway setup runbook documents all manual Railway dashboard steps.

### Claude's Discretion

- Maven and npm/pnpm dependency caching strategy in GHA (standard `actions/cache` patterns)
- Exact Railway CLI commands (`railway up`, `railway deploy`, or API call) — use whatever the current Railway CLI version supports
- Whether to split into separate workflow files or keep one file
- Test timeout values for Testcontainers ITs in CI

### Deferred Ideas (OUT OF SCOPE)

- App code changes, new Flyway migrations, monitoring/alerting, staging environment
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PIPE-01 | GitHub Actions runs backend tests (unit + Testcontainers integration) on push to main | `test-backend` job: `actions/setup-java@v4` with `cache: maven`, `mvn verify`, ubuntu-latest has Docker for Testcontainers, `docker-java.properties api.version=1.40` already in test/resources |
| PIPE-02 | GitHub Actions runs frontend type-check (`tsc --noEmit`), lint, and Vitest on push to main | `test-frontend` job: `actions/setup-node@v4` with `cache: npm`, `npm run build` (runs tsc -b), `npm run lint`, `npm test` — all scripts confirmed in package.json |
| PIPE-03 | Railway deploy triggers automatically after all tests pass on main push | `deploy` job with `needs: [test-backend, test-frontend]`: install Railway CLI via `npm install -g @railway/cli`, run `railway up --service backend --detach` and `railway up --service frontend --detach`, authenticate via `RAILWAY_TOKEN` secret |
</phase_requirements>

---

## Summary

Phase 23 sets up a three-job GitHub Actions workflow and wires Railway deployment to run only after all tests pass. The infrastructure is purely additive — no application code changes are required. The primary artifacts are `.github/workflows/ci.yml` and a `RAILWAY-SETUP.md` runbook documenting manual Railway dashboard steps.

The backend test job runs `mvn verify` on `ubuntu-latest`, which ships Docker Engine pre-installed. Testcontainers ITs work without modification because `ubuntu-latest` runners have Docker available and the `docker-java.properties` API version fix (`api.version=1.40`) is already committed to `src/test/resources/`. Maven dependency caching via `actions/setup-java@v4` with `cache: maven` handles the `.m2/repository` layer.

The frontend test job uses `actions/setup-node@v4` with `cache: npm` (keyed against `package-lock.json`). The three checks map directly to existing package.json scripts: `npm run build` (which runs `tsc -b && vite build` — type-check included), `npm run lint` (ESLint), and `npm test` (Vitest). The Railway deploy job installs the Railway CLI via `npm install -g @railway/cli` and calls `railway up --service <name> --detach` per service, authenticated by `RAILWAY_TOKEN` set as a GitHub Actions secret.

**Primary recommendation:** Use `actions/setup-java@v4` with `cache: maven` for the backend job and `actions/setup-node@v4` with `cache: npm` for the frontend job. Install Railway CLI via npm and invoke `railway up --service <name> --detach` in the deploy job. Disable Railway GitHub autodeploy by disconnecting the branch in each Service's Settings.

---

## Standard Stack

### Core

| Tool/Action | Version | Purpose | Why Standard |
|-------------|---------|---------|--------------|
| `actions/checkout` | v4 | Checkout repo on runner | Official GitHub action, current major version |
| `actions/setup-java` | v4 | Install JDK + cache Maven deps | Built-in `cache: maven` support; caches `.m2/repository` keyed on pom.xml hash |
| `actions/setup-node` | v4 | Install Node.js + cache npm deps | Built-in `cache: npm` support; caches npm cache keyed on package-lock.json hash |
| `@railway/cli` | latest (npm) | Deploy services to Railway | Official Railway CLI, installable via `npm install -g @railway/cli`; authenticated via `RAILWAY_TOKEN` env var |

### Supporting

| Tool/Config | Purpose | When to Use |
|-------------|---------|-------------|
| `ubuntu-latest` runner | GHA hosted runner with Docker pre-installed | All three jobs — Docker Engine available for Testcontainers ITs |
| `RAILWAY_TOKEN` GHA secret | Authenticate Railway CLI without interactive login | Set in repository Settings → Secrets → Actions |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `npm install -g @railway/cli` | `container: ghcr.io/railwayapp/cli:latest` | Container approach is more isolated but prevents using other tools in same job; npm install is simpler when Node is already set up |
| `npm install -g @railway/cli` | `bervProject/railway-deploy` community action | Community action has fewer controls; direct CLI is more explicit and debuggable |
| `actions/setup-java` cache | Manual `actions/cache` for `.m2` | `setup-java` built-in cache reduces boilerplate; identical behavior under the hood |

**Installation (deploy job):**
```bash
npm install -g @railway/cli
```

---

## Architecture Patterns

### Recommended Workflow Structure

```
.github/
└── workflows/
    └── ci.yml          # Single workflow, three jobs
```

```
docs/
└── RAILWAY-SETUP.md    # Manual Railway dashboard runbook
```

### Pattern 1: Three-Job Parallel-Then-Gate Workflow

**What:** Two test jobs run in parallel (`test-backend`, `test-frontend`); the `deploy` job has `needs: [test-backend, test-frontend]` so it only runs when both pass.

**When to use:** Any time you want CI tests to gate production deploys without sequencing unrelated test jobs.

```yaml
# Source: D-02 from CONTEXT.md + GitHub Actions docs
on:
  push:
    branches: [main]

jobs:
  test-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          java-version: '21'
          distribution: 'temurin'
          cache: maven
      - name: Run backend tests
        working-directory: backend
        run: mvn --batch-mode verify
        env:
          SPRING_PROFILES_ACTIVE: it

  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '24'
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - name: Install dependencies
        working-directory: frontend
        run: npm ci
      - name: Type check
        working-directory: frontend
        run: npx tsc --noEmit
      - name: Lint
        working-directory: frontend
        run: npm run lint
      - name: Test
        working-directory: frontend
        run: npm test

  deploy:
    runs-on: ubuntu-latest
    needs: [test-backend, test-frontend]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '24'
      - name: Install Railway CLI
        run: npm install -g @railway/cli
      - name: Deploy backend
        run: railway up --service backend --detach
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
      - name: Deploy frontend
        run: railway up --service frontend --detach
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

### Pattern 2: Railway CLI Authentication via Project Token

**What:** Railway project tokens are scoped to a specific environment and authenticate all `railway` commands when set as `RAILWAY_TOKEN` env var — no interactive login required.

**When to use:** Any CI/CD job that runs `railway up`. The token is created in Railway dashboard → Project Settings → Tokens, then stored as a GitHub Actions repository secret.

```bash
# Source: Railway CLI docs — https://docs.railway.com/cli/deploying
RAILWAY_TOKEN=<token> railway up --service backend --detach
```

### Pattern 3: Testcontainers on ubuntu-latest (No Extra Config)

**What:** GHA `ubuntu-latest` runners ship with Docker Engine. Testcontainers detects `/var/run/docker.sock` automatically. No `docker login`, no `services:` block, no extra setup steps needed.

**When to use:** Any Testcontainers IT job on GHA. The `docker-java.properties` file at `backend/src/test/resources/docker-java.properties` with `api.version=1.40` is already committed and handles the Docker Engine 29.x compatibility requirement.

### Pattern 4: Disable Railway Autodeploy

**What:** In each Railway service's Settings page, click "Disconnect" to remove the GitHub branch connection. This prevents Railway from deploying on push — the GHA deploy job becomes the only deploy trigger.

**When to use:** Required by D-03 to ensure tests always gate deploys. Both `backend` and `frontend` services must be disconnected.

**Note on "Wait for CI" alternative:** Railway offers a "Wait for CI" toggle that pauses autodeploys until GitHub Actions pass. This is NOT used here because: (1) it requires the branch still connected, (2) it has known reliability issues where Railway checks ALL GitHub check suites (not just your workflow), and (3) D-03 explicitly mandates CLI-triggered deployment.

### Anti-Patterns to Avoid

- **Calling `railway up` without `--detach`:** The command streams logs indefinitely, blocking the GHA job runner. Always use `--detach` in CI.
- **Using `--ci` flag for deploy:** The `--ci` flag streams build-only logs and exits when the build completes — it does not wait for deployment health checks. For a deploy-and-forget pattern, `--detach` is cleaner.
- **Running tsc as a separate type-check step without also running `npm run build`:** The project's `package.json` `build` script is `tsc -b && vite build`. Running `npx tsc --noEmit` and `npm run build` separately is redundant. Prefer `npx tsc --noEmit` for CI type-checking (skips Vite output generation, faster) and skip the full build step in the test job.
- **Caching `node_modules` directory directly:** GitHub Actions docs explicitly recommend against this. `actions/setup-node` with `cache: npm` caches the npm cache directory (keyed on `package-lock.json`), not `node_modules`.
- **Committing `RAILWAY_TOKEN` value anywhere:** It must live only in GitHub repository Secrets.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Maven dependency caching | Manual `actions/cache` with custom key expressions | `actions/setup-java@v4` with `cache: maven` | Built-in; automatically keys on pom.xml hash; handles restore-keys fallback |
| npm dependency caching | Manual `actions/cache` for npm cache dir | `actions/setup-node@v4` with `cache: npm` | Built-in; keys on package-lock.json hash; recommended over caching node_modules |
| Railway authentication | Custom curl to Railway API | `RAILWAY_TOKEN` env var + `railway up` | CLI handles auth natively when env var is set |
| Testcontainers Docker setup | `docker/setup-buildx-action` or custom socket config | Nothing — ubuntu-latest has Docker | GHA ubuntu runners ship Docker Engine; zero setup needed |

**Key insight:** All caching, Docker setup, and Railway auth are solved by the standard toolchain. The workflow file should be straightforward YAML with no custom shell scripting beyond the railway deploy commands.

---

## Common Pitfalls

### Pitfall 1: Railway Autodeploy Not Disabled

**What goes wrong:** Railway deploys on every push to main from its own GitHub webhook, bypassing the GHA test gate entirely. Tests pass in GHA but broken commits can deploy via the Railway webhook before GHA finishes.

**Why it happens:** When a service is connected to a GitHub repo/branch, Railway auto-deploys by default.

**How to avoid:** In Railway dashboard → each Service → Settings → Source → click Disconnect to remove the branch connection. Do this for both `backend` and `frontend` services.

**Warning signs:** Railway dashboard shows a deployment triggered seconds after a push (before GHA has had time to run tests).

### Pitfall 2: RAILWAY_TOKEN Scoped to Wrong Environment

**What goes wrong:** Railway project tokens are scoped to a specific environment. If the token is created for a `staging` environment but production services are in `production`, `railway up` deploys to the wrong environment.

**Why it happens:** Railway project tokens are created under Project Settings → Tokens and require selecting an environment during creation.

**How to avoid:** Create the token under the `production` environment. Verify with `railway whoami` locally before storing as GitHub secret.

**Warning signs:** `railway up` succeeds but no deployment appears in the expected Railway environment.

### Pitfall 3: Testcontainers docker-java API Version

**What goes wrong:** Testcontainers fails to connect to Docker Engine 29.x with an error about API version negotiation.

**Why it happens:** Docker Engine 29 defaults to API version >= 1.40; older Testcontainers docker-java defaults request a lower version.

**How to avoid:** Already fixed — `backend/src/test/resources/docker-java.properties` contains `api.version=1.40`. This file is on the classpath and applies in CI automatically.

**Warning signs:** IT tests pass locally (Docker Desktop) but fail in GHA with a `DockerClientException` or similar connection error.

### Pitfall 4: Frontend Type-Check Command

**What goes wrong:** Running `npm run build` for type-checking in CI generates all Vite output unnecessarily, taking extra time and consuming disk.

**Why it happens:** The `build` script in package.json is `tsc -b && vite build` — it does both.

**How to avoid:** Use `npx tsc --noEmit` for type-checking only. It references `tsconfig.json` which has project references to `tsconfig.app.json` and `tsconfig.node.json`. The `--noEmit` flag skips output generation.

**Warning signs:** CI frontend job takes significantly longer than expected; `dist/` directory appears in the runner workspace.

### Pitfall 5: `working-directory` on Every Step

**What goes wrong:** Maven and npm commands fail with "pom.xml not found" or "package.json not found" if the runner starts in the repo root but the backend/frontend are in subdirectories.

**Why it happens:** The repo root has no pom.xml or package.json — they're at `backend/` and `frontend/`.

**How to avoid:** Set `working-directory: backend` on all backend job steps (or use `defaults: run: working-directory` at job level). Same for `frontend`. Alternatively, use `--file backend/pom.xml` with Maven.

**Warning signs:** `mvn: No POM file found` or `npm error: missing script`.

### Pitfall 6: `railway up --detach` Does Not Wait for Health Check

**What goes wrong:** The deploy job succeeds (exits 0) but the Railway service is still deploying or has failed its health check.

**Why it happens:** `--detach` returns immediately after upload. There is no blocking wait for deployment success in the basic `railway up` command.

**How to avoid:** For this project at this scale, `--detach` is acceptable — the deploy job succeeds if the upload succeeded. Monitor deployment status in the Railway dashboard. If health-check gating is needed in future, the Railway API provides deployment status endpoints.

**Warning signs:** GHA deploy job shows green but Railway dashboard shows deployment failed.

---

## Code Examples

Verified patterns from official sources:

### Backend Job — Java 21 + Maven Cache + Testcontainers

```yaml
# Source: https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-java-with-maven
test-backend:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-java@v4
      with:
        java-version: '21'
        distribution: 'temurin'
        cache: maven
    - name: Run backend tests
      working-directory: backend
      run: mvn --batch-mode verify
      env:
        SPRING_PROFILES_ACTIVE: it
```

Note: `SPRING_PROFILES_ACTIVE: it` activates the `it` Spring profile, which loads `TestSecurityConfig` (permit-all) and excludes the production `SecurityConfig`. This is the same profile used locally.

### Frontend Job — Node 24 + npm Cache + Three Checks

```yaml
# Source: https://github.com/actions/setup-node
test-frontend:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: '24'
        cache: npm
        cache-dependency-path: frontend/package-lock.json
    - name: Install dependencies
      working-directory: frontend
      run: npm ci
    - name: Type check
      working-directory: frontend
      run: npx tsc --noEmit
    - name: Lint
      working-directory: frontend
      run: npm run lint
    - name: Test
      working-directory: frontend
      run: npm test
```

### Deploy Job — Railway CLI via npm

```yaml
# Source: https://blog.railway.com/p/github-actions + https://docs.railway.com/cli/up
deploy:
  runs-on: ubuntu-latest
  needs: [test-backend, test-frontend]
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: '24'
    - name: Install Railway CLI
      run: npm install -g @railway/cli
    - name: Deploy backend
      run: railway up --service backend --detach
      env:
        RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
    - name: Deploy frontend
      run: railway up --service frontend --detach
      env:
        RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

### Railway Token Authentication

```bash
# Source: https://docs.railway.com/cli/deploying
# Token set as env var; CLI uses it automatically — no `railway login` needed
RAILWAY_TOKEN=<project-token> railway up --service backend --detach
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `actions/cache@v3` with manual key for `.m2` | `actions/setup-java@v4` with `cache: maven` | actions/setup-java v3+ | Less boilerplate, same cache behavior |
| `actions/cache@v3` with manual key for npm | `actions/setup-node@v4` with `cache: npm` | actions/setup-node v3+ | Less boilerplate |
| `actions/cache` legacy service | `actions/cache@v4` new service | Feb 1, 2025 | Legacy service sunset; v4 required |
| Railway "Wait for CI" for test-gated deploys | Disable autodeploy + CLI-triggered deploy | Current | Avoids known reliability issues with "Wait for CI" |

**Deprecated/outdated:**
- `actions/cache@v3` and earlier: legacy cache service sunset Feb 2025 — use v4.
- `actions/checkout@v3`: superseded by v4; always use v4 now.
- `actions/setup-java@v3`: use v4 for built-in Maven caching.

---

## Open Questions

1. **Railway token scope: single token for both services or one per service?**
   - What we know: A Railway project token is scoped to an environment (e.g., `production`), not a single service. One token grants `railway up` access to all services in that environment.
   - What's unclear: Whether the project uses a single Railway environment or splits services across environments.
   - Recommendation: Create one project token for the `production` environment and store it as `RAILWAY_TOKEN`. Use `--service backend` and `--service frontend` flags to target each service in separate steps.

2. **`SPRING_PROFILES_ACTIVE` in the backend CI job**
   - What we know: The IT tests require the `it` Spring profile to activate `TestSecurityConfig` (permit-all) and suppress production `SecurityConfig`.
   - What's unclear: Whether `mvn verify` picks this up as a Maven system property or via the env var.
   - Recommendation: Set `SPRING_PROFILES_ACTIVE: it` as an env var on the Maven step. Spring Boot reads it automatically. Alternatively, use `-Dspring.profiles.active=it` as a Maven flag.

3. **Vitest coverage in CI**
   - What we know: `package.json` has `"test": "vitest run"` — runs tests once without watch mode.
   - What's unclear: Whether any test files import browser globals that need the jsdom environment configured.
   - Recommendation: `vitest.config.ts` already sets `environment: 'jsdom'` — no extra CI configuration needed.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Docker Engine | Testcontainers ITs (PIPE-01) | ✓ | 29.3.1 (local); ubuntu-latest ships Docker | — |
| Maven (mvn) | Backend build + test | ✓ | 3.9.9 (local); `actions/setup-java` provides it in CI | — |
| Node.js / npm | Frontend build + test + Railway CLI install | ✓ | 24.5.0 / 11.5.1 (local); `actions/setup-node` provides in CI | — |
| Railway CLI | PIPE-03 deploy job | ✗ (local) | — (not installed locally); installed via `npm install -g @railway/cli` in CI | — |
| GitHub CLI (`gh`) | D-01 repo creation | ✗ (local) | — (not installed locally); use GitHub web UI or install `gh` | Manual repo creation via github.com |
| GitHub repository | All CI/CD | ✗ (not yet created) | — | Must be created as part of this phase |
| Railway project | PIPE-03 | ✗ (not yet created) | — | Must be created as part of this phase |

**Missing dependencies with no fallback:**
- GitHub repository: must be created (private) and local repo pushed to it before GHA workflows can run.
- Railway project + services: must be created in Railway dashboard before `railway up` can target them.

**Missing dependencies with fallback:**
- GitHub CLI (`gh`) for repo creation: `gh repo create` is convenient but github.com web UI is equally valid for this one-time step.
- Railway CLI locally: only needed in CI (installed at job runtime); not needed on the dev machine.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework (backend) | JUnit 5 + Testcontainers 1.21.0 + Spring Boot Test 3.4.3 |
| Framework (frontend) | Vitest 4.x |
| Config file (backend) | `backend/pom.xml` |
| Config file (frontend) | `frontend/vitest.config.ts` |
| Quick run command (backend) | `cd backend && mvn test -pl . -Dtest='!*IT'` (unit tests only) |
| Quick run command (frontend) | `cd frontend && npm test` |
| Full suite command (backend) | `cd backend && mvn verify` (unit + IT) |
| Full suite command (frontend) | `cd frontend && npm test && npm run lint && npx tsc --noEmit` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PIPE-01 | Backend tests run on push to main | Smoke (workflow existence + job success) | `cd backend && mvn verify` | ✅ IT files exist |
| PIPE-02 | Frontend tsc + lint + Vitest run on push to main | Smoke (workflow existence + script success) | `cd frontend && npx tsc --noEmit && npm run lint && npm test` | ✅ test files + vitest.config.ts |
| PIPE-03 | Deploy triggers only after both test jobs pass | Manual (verify in GHA runs tab + Railway dashboard) | N/A — requires live Railway project | ❌ Not automatable locally |

### Sampling Rate

- **Per task commit:** `cd backend && mvn test` (unit only) + `cd frontend && npm test`
- **Per wave merge:** `cd backend && mvn verify` (full IT suite) + `cd frontend && npm test && npm run lint && npx tsc --noEmit`
- **Phase gate:** Full suite green locally + GHA workflow passing on main before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `.github/workflows/ci.yml` — the GHA workflow itself (primary deliverable of this phase)
- [ ] `docs/RAILWAY-SETUP.md` (or `RAILWAY-SETUP.md` in repo root) — Railway dashboard runbook

*(Existing test infrastructure covers all automated test requirements — no new test files needed)*

---

## Sources

### Primary (HIGH confidence)
- Railway CLI docs (`https://docs.railway.com/cli/up`, `https://docs.railway.com/cli/deploying`) — `railway up` flags, `--detach`, `--service`, project token auth
- Railway GitHub Actions guide (`https://blog.railway.com/p/github-actions`) — workflow container pattern, `RAILWAY_TOKEN` usage
- Railway Autodeploy docs (`https://docs.railway.com/deployments/github-autodeploys`) — Disconnect button, "Wait for CI" behavior
- GitHub Docs — Building Java with Maven (`https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-java-with-maven`) — `actions/setup-java@v4`, `cache: maven`
- `actions/setup-node` README (`https://github.com/actions/setup-node`) — `cache: npm`, `cache-dependency-path`
- Project files directly inspected: `backend/Dockerfile`, `frontend/Dockerfile`, `backend/pom.xml`, `frontend/package.json`, `frontend/vitest.config.ts`, `backend/src/test/resources/docker-java.properties`

### Secondary (MEDIUM confidence)
- WebSearch: GHA ubuntu-latest ships Docker Engine — corroborated by Docker blog and Testcontainers community examples
- WebSearch: `actions/cache` v3 legacy service sunset Feb 2025 — corroborated by GitHub changelog references
- WebSearch: `railway up` vs `railway deploy` distinction — corroborated by Railway CLI docs

### Tertiary (LOW confidence)
- WebSearch: "Wait for CI" reliability issues checking ALL check suites — community reports, not official docs; used only to justify D-03's CLI approach, which is already a locked decision

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified against official action READMEs and Railway docs
- Architecture: HIGH — all patterns derived from official docs + locked decisions from CONTEXT.md
- Pitfalls: HIGH (items 1–5) / MEDIUM (item 6, deploy health-check behavior) — most verified against official docs or existing project files

**Research date:** 2026-04-05
**Valid until:** 2026-05-05 (Railway CLI and GHA action versions are stable; actions/cache v4 is current)
