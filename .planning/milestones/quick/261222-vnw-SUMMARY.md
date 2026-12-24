---
phase: quick-261222-vnw
plan: 01
status: complete
completed: 2026-12-22
commits: 3
plan_head_before: 02280ea7a235cd6809c3b80fe4790ecca8a4c60f
plan_head_after: 8151c2a2f8d9bbe5ae340034176607c003539dff
key-files:
  modified:
    - backend/pom.xml
    - frontend/package-lock.json
    - .planning/STATE.md
    - .trivyignore.yaml
    - scripts/security-scan.sh
  created:
    - .planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md
key-decisions:
  - "tomcat.version pinned to 10.1.63 rather than a Boot bump: 3.5.16 is the last 3.x and manages 10.1.55; Boot 4 filed as a pending todo"
  - "parse5 lockfile edited by hand (parse5 and entities hunks only) because npm 11.5.1 strips the libc fields"
  - "spring-web CVE-2026-47889 triaged not-affected (WebFlux on Jetty; app is MVC on Tomcat; only OSS fix is 7.0.9), operator-approved"
  - "security-scan.sh image builds gain --no-cache: cached apk-upgrade layers made the local scan report busybox CVEs a fresh CI build no longer has"
requirements-completed: [QUICK-261222-VNW-01, QUICK-261222-VNW-02, QUICK-261222-VNW-03]
---

# Quick 261222-vnw: security-scan FOUND fixes (tomcat 10.1.63, parse5 8.1.1)

Both targeted CVEs are cleared. The executor stopped at Task 3's scan gate on three findings outside the plan (record below); the interactive session resolved them with operator approval in 8151c2a2, and the re-run scan PASSED.

## What landed

- **7c93ee07** `backend/pom.xml`: `tomcat.version` 10.1.61 to 10.1.63, comment names CVE-2026-118028, drop threshold now 10.1.63. Dependency tree: core, websocket, el all 10.1.63, none at 10.1.61. `./mvnw -B test`: 217 passed. `./mvnw -B verify` (Docker up): BUILD SUCCESS, 130 IT tests, 0 failures (the two logged "duplicate key" ERRORs are expected 409 paths).
- **92f639ed** `frontend/package-lock.json`: Route A. parse5 8.0.1 to 8.1.1, entities 8.1.0 to 9.0.0 (parse5's new range), hand-ported from an `npm update --package-lock-only` scratch run; 7 insertions, 7 deletions; 22 `"libc"` lines intact; `package.json` unchanged. `npm ci`, lint, 732 tests (53 files), build all green. `npm ls`: jsdom@29.1.1 > parse5@8.1.1 > entities@9.0.0. No vite server was listening on :5173.
- **Uncommitted (for the orchestrator's docs commit):** new `.planning/todos/pending/2026-12-22-upgrade-spring-boot-4.md` (unscheduled, `resolves_phase: null`); STATE.md Open Items wording fixed plus a fourth bullet; first Operator Next Steps bullet now routes to `/gsd-discuss-phase 152` (no 152-CONTEXT.md or 152-UI-SPEC.md exists).

## Local scan: `bash scripts/security-scan.sh` exit 1, FOUND

CVE-2026-118028 and CVE-2026-133245 no longer appear anywhere in the log. The remaining findings are new and different:

| Target | Finding | Fixed in | Why not fixed here |
|---|---|---|---|
| pom.xml and backend app.jar | CVE-2026-47889 HIGH, org.springframework:spring-web 6.2.19 (Missing SameSite attribute in WebFlux cookies on Jetty) | 7.0.9 | Fix only in Spring Framework 7 (Boot 4), a major bump; no 6.x fix listed. Likely a not-affected triage candidate (this app is Spring MVC on Tomcat, no WebFlux or Jetty), which needs an operator decision on a `.trivyignore.yaml` entry. |
| backend image (alpine 3.24.4) | CVE-2026-124747 (fix 1.37.0-r35), CVE-2026-38754 (fix 1.37.0-r33) on busybox, busybox-binsh, ssl_client; 6 HIGH rows | r35 / r33 | Base-image package; arrives via a rebuilt `eclipse-temurin:21-jre-alpine` or an `apk upgrade`. Not a pom or lockfile bump. |
| frontend image (alpine 3.24.4) | the same busybox CVEs, 6 HIGH rows | r35 / r33 | Same, via `nginx:alpine`. |

Frontend `package-lock.json` target: 0 findings.

Log: kept in the session scratchpad only (a temporary local path, not recorded). Final banner: `SECURITY SCAN: FOUND - HIGH/CRITICAL vulnerabilities with a fix available (tables above)`.

## Deviations

- Task 3's docs commit was not made, as the constraints direct (orchestrator commits the todo and STATE.md).
- Task 3 step 4 stop condition hit: the new findings are not "one pom property or one lockfile bump" shaped within the current major, so I did not improvise.

## Next (interactive session)

Decide on spring-web CVE-2026-47889 (not-affected triage vs. Boot 4) and the busybox base-image CVEs (the Alpine fix may only need a base image refresh, which the CI amd64 build might already pick up). Then re-run the scan; push and dispatch only after it passes.

## Resolution of the Task 3 gate (interactive session, operator-approved)

- **8151c2a2** `.trivyignore.yaml`: CVE-2026-47889 triaged not-affected, scoped to `pkg:maven/org.springframework/spring-web@6.2.19`. Evidence: `dependency:tree` has no spring-webflux and no Jetty; the server is spring-boot-starter-tomcat; `backend/src/main` has no reactive or WebClient code. Same shape as the two existing spring-webmvc@6.2.19 entries.
- **8151c2a2** `scripts/security-scan.sh`: both image builds gain `--no-cache`. The busybox rows were a local build-cache artifact: the scanned images held busybox 1.37.0-r32 from `apk upgrade` layers cached on 2026-12-12 and 2026-12-16, while Alpine v3.24 publishes r35 (aarch64 and x86_64) and both Dockerfiles already upgrade busybox. CI run 51080861084, a fresh build, had no busybox rows. A found defect under rule 2(b): the local scan, which is step 0 of the milestone close, disagreed with CI.
- Re-run: `bash scripts/security-scan.sh` exit 0; all four targets clean; `SECURITY SCAN: PASSED - no fixable HIGH/CRITICAL finding outside .trivyignore.yaml`.
- Pushed `02280ea7..7e96c828` (fast-forward). Cloud Run CI/CD run 51253363679 on 7e96c828: success in all five jobs (test-backend, test-frontend, test-scripts, security-scan, deploy). The runner printed `SECURITY SCAN: PASSED`, `MAVEN CONFIG CHECK: PASSED` and `self-count OK: ci-check-maven-config.test.sh — 24 == README`, which also puts Phase 151's review-fix commit bab25d2a through a real runner.
