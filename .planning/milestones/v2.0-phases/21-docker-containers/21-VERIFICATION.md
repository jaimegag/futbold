---
phase: 21-docker-containers
verified: 2026-04-04T00:00:00Z
status: passed
score: 7/7 must-haves verified
---

# Phase 21: Docker Containers Verification Report

**Phase Goal:** Both services can be built and run as production-ready Docker containers verified end-to-end locally
**Verified:** 2026-04-04
**Status:** PASSED
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #  | Truth                                                                                                      | Status     | Evidence                                                                              |
|----|-----------------------------------------------------------------------------------------------------------|------------|---------------------------------------------------------------------------------------|
| 1  | Frontend API calls use VITE_API_URL prefix so they work in both Vite dev proxy and Docker separate-ports  | VERIFIED   | `frontend/src/api/config.ts` exports `API_BASE = import.meta.env.VITE_API_URL ?? ''`; all 7 API files import and use it |
| 2  | Frontend fetch calls include credentials so JSESSIONID cookie is sent cross-origin in Docker              | VERIFIED   | 50 occurrences of `credentials: 'include'` across all 7 API files                    |
| 3  | Backend CORS allows http://localhost origin with credentials for Docker local dev                         | VERIFIED   | `SecurityConfig.java` has `.cors()` with `setAllowedOrigins(["http://localhost","http://localhost:80"])` and `setAllowCredentials(true)` |
| 4  | Backend Docker image builds successfully and runs a Spring Boot app that responds on port 8080            | VERIFIED   | `backend/Dockerfile` — multi-stage Maven build to `eclipse-temurin:21-jre-alpine`; commit `1f1f9b3` |
| 5  | Frontend Docker image builds successfully and serves the React app via Nginx on port 80                  | VERIFIED   | `frontend/Dockerfile` — multi-stage Node build with VITE_* ARGs to `nginx:alpine`; commit `0c2e779` |
| 6  | docker compose up brings up postgres, backend, and frontend together                                     | VERIFIED   | `docker-compose.yml` defines all 3 services; `docker compose config --quiet` exits 0; commit `22e31bf` |
| 7  | Manager can open http://localhost, log in, and use the app end-to-end                                     | HUMAN      | Human checkpoint was included in plan 02 Task 4; SUMMARY confirms user approved ("approved" received, team name confirmed in JS bundle) |

**Score:** 6/7 automated + 1 human-confirmed = 7/7 truths verified

### Required Artifacts

| Artifact                                                               | Expected                                         | Status     | Details                                                                    |
|------------------------------------------------------------------------|--------------------------------------------------|------------|----------------------------------------------------------------------------|
| `frontend/src/api/config.ts`                                           | API_BASE constant from VITE_API_URL              | VERIFIED   | Exists, 1 line: `export const API_BASE = import.meta.env.VITE_API_URL ?? ''` |
| `backend/Dockerfile`                                                   | Multi-stage Maven build to JRE runtime           | VERIFIED   | 12 lines; contains `eclipse-temurin:21-jre-alpine`, `mvn dependency:go-offline`, `mvn package -DskipTests`, `EXPOSE 8080`, `ENTRYPOINT` |
| `frontend/Dockerfile`                                                  | Multi-stage Node build to Nginx runtime          | VERIFIED   | 17 lines; contains `nginx:alpine`, `ARG VITE_API_URL`, `ARG VITE_TEAM_NAME`, `ARG VITE_TEAM_LOGO_URL`, `npm ci`, `EXPOSE 80` |
| `frontend/nginx.conf`                                                  | Nginx config with try_files for React Router     | VERIFIED   | Contains `try_files $uri $uri/ /index.html` and `gzip_static on`           |
| `docker-compose.yml`                                                   | Full stack: postgres + backend + frontend        | VERIFIED   | Contains all 3 services with healthcheck, `service_healthy` condition, `VITE_API_URL` build arg |
| `backend/.dockerignore`                                                | Excludes build artifacts and IDE files           | VERIFIED   | Contains `target/`, `.idea/`, `src/test/`                                  |
| `frontend/.dockerignore`                                               | Excludes node_modules and local env files        | VERIFIED   | Contains `node_modules/`, `dist/`, `.env.local`, `.env*.local`             |
| `.env.example`                                                         | Documents VITE_TEAM_NAME and VITE_TEAM_LOGO_URL  | VERIFIED   | Exists at repo root, documents both branding vars with usage instructions  |
| `backend/src/main/java/com/futbold/config/SecurityConfig.java`         | CORS config allowing localhost with credentials  | VERIFIED   | Contains `cors(cors -> cors.configurationSource`, `allowCredentials(true)`, `http://localhost` |

### Key Link Verification

| From                              | To                          | Via                               | Status     | Details                                                                        |
|-----------------------------------|-----------------------------|-----------------------------------|------------|--------------------------------------------------------------------------------|
| `frontend/src/api/auth.ts`        | `frontend/src/api/config.ts`| `import { API_BASE }`             | WIRED      | Import confirmed; BASE = `` `${API_BASE}/api/auth` ``                         |
| `frontend/src/api/players.ts`     | `frontend/src/api/config.ts`| `import { API_BASE }`             | WIRED      | Import confirmed; BASE = `` `${API_BASE}/api` ``                              |
| `frontend/src/api/matches.ts`     | `frontend/src/api/config.ts`| `import { API_BASE }`             | WIRED      | Import confirmed                                                               |
| `frontend/src/api/tournaments.ts` | `frontend/src/api/config.ts`| `import { API_BASE }`             | WIRED      | Import confirmed                                                               |
| `frontend/src/api/stats.ts`       | `frontend/src/api/config.ts`| `import { API_BASE }`             | WIRED      | Import confirmed                                                               |
| `frontend/src/api/imports.ts`     | `frontend/src/api/config.ts`| `import { API_BASE }`             | WIRED      | Import confirmed                                                               |
| `frontend/src/api/playerView.ts`  | `frontend/src/api/config.ts`| `import { API_BASE }`             | WIRED      | Import confirmed; inline paths also fixed: `${API_BASE}/api/player/${id}/token` etc. |
| `docker-compose.yml`              | `backend/Dockerfile`        | `build: context: ./backend`       | WIRED      | `context: ./backend` present at line 20                                        |
| `docker-compose.yml`              | `frontend/Dockerfile`       | `build: context: ./frontend`      | WIRED      | `context: ./frontend` present at line 38                                       |
| `docker-compose.yml backend`      | `postgres service`          | `depends_on: service_healthy`     | WIRED      | `condition: service_healthy` at line 32                                        |
| `frontend/Dockerfile`             | `frontend/nginx.conf`       | `COPY nginx.conf`                 | WIRED      | `COPY nginx.conf /etc/nginx/conf.d/default.conf` at line 16                   |
| `SecurityConfig.java filterChain` | CORS configurationSource    | `.cors(cors -> cors.configurationSource` | WIRED | First entry in filterChain http builder chain                                 |

### Data-Flow Trace (Level 4)

Not applicable — this phase produces infrastructure artifacts (Dockerfiles, nginx config, docker-compose) and API layer configuration, not components that render dynamic data. The config.ts `API_BASE` is a build-time constant passed through VITE_API_URL, not a data-rendering component.

### Behavioral Spot-Checks

| Behavior                            | Command                                                         | Result   | Status  |
|-------------------------------------|-----------------------------------------------------------------|----------|---------|
| docker-compose.yml is syntactically valid | `docker compose config --quiet` (exit code)              | exit: 0  | PASS    |
| No hardcoded relative `/api` BASE remaining | `grep "const BASE = '/api" frontend/src/api/`           | 0 matches | PASS  |
| No hardcoded inline `/api/` in playerView | `grep "'/api/" frontend/src/api/playerView.ts`          | 0 matches | PASS  |
| All 7 API files import API_BASE     | count of files with `import { API_BASE }`                       | 7 files  | PASS    |
| credentials:include on all fetches  | count of occurrences across API files                           | 50 occurrences across 7 files | PASS |
| All 6 commits from summaries exist  | `git log --oneline c081aa3 5a1518c 1f1f9b3 0c2e779 22e31bf 9619bf7` | All 6 found | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description                                                        | Status    | Evidence                                                                       |
|-------------|-------------|--------------------------------------------------------------------|-----------|--------------------------------------------------------------------------------|
| CONT-01     | 21-01, 21-02 | Backend can be built and run as a Docker container (multi-stage Dockerfile: Maven build → minimal JRE image) | SATISFIED | `backend/Dockerfile` exists with 2-stage Maven → `eclipse-temurin:21-jre-alpine` build; commit `1f1f9b3` |
| CONT-02     | 21-02       | Frontend can be built and served as a Docker container (multi-stage Dockerfile: Node build → Nginx static serving) | SATISFIED | `frontend/Dockerfile` exists with 2-stage Node → `nginx:alpine` build; commit `0c2e779` |
| CONT-03     | 21-01, 21-02 | Both services can be run together locally via docker-compose for end-to-end verification | SATISFIED | `docker-compose.yml` defines postgres + backend + frontend; passes `docker compose config --quiet`; human checkpoint confirmed end-to-end login |

**Orphaned requirements check:** REQUIREMENTS.md maps CONT-01, CONT-02, CONT-03 to Phase 21. All three are claimed in plan frontmatter. No orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `backend/.dockerignore` | 5 | `*.md` excludes markdown files from build context | Info | Harmless — reduces build context; MD files not needed in container |
| `frontend/.dockerignore` | 5 | `*.md` excludes markdown files from build context | Info | Harmless — same as above |

No TODO/FIXME/placeholder comments found in phase artifacts. No stub patterns found. No hardcoded empty arrays or return null in infrastructure files.

**Notable:** The SUMMARY documents a deviation fix (VITE_TEAM_NAME/VITE_TEAM_LOGO_URL build args missing initially). The fix was applied in commit `9619bf7` and is verified present in `frontend/Dockerfile` (lines 7-11).

### Human Verification Required

The end-to-end browser verification was already completed as part of plan 02's blocking checkpoint task. The SUMMARY confirms:
- User ran `docker compose up --build -d`
- Login at http://localhost worked
- Team name ("My Team Name") was confirmed in the JS bundle via `docker exec futbold-frontend-1 grep -r "My Team Name" /usr/share/nginx/html/assets/`

No additional human verification required — the checkpoint already served this purpose.

### Gaps Summary

No gaps. All 7 truths verified, all 9 artifacts exist and are substantive and wired, all 12 key links are confirmed, all 3 requirements satisfied. The phase goal — "Both services can be built and run as production-ready Docker containers verified end-to-end locally" — is achieved.

---

_Verified: 2026-04-04_
_Verifier: Claude (gsd-verifier)_
