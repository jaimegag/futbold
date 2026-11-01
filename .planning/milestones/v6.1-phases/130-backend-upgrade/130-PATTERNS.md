# Phase 130: Backend Upgrade - Pattern Map

**Mapped:** 2026-10-25
**Files analyzed:** 7 (dependency-bump phase; no new application code)
**Analogs found:** 4 / 7 (the rest are in-place edits, their own analog)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/pom.xml` (modify) | config | batch (build) | itself (current text below) | in-place |
| `backend/src/main/resources/application*.yml` (modify, only if a one-line deprecated-property rename) | config | request-response | itself | in-place |
| `.planning/ROADMAP.md` (modify: prose of Phase 130 success criteria 2 and 4, lines ~359 and ~365) | doc | n/a | itself | in-place |
| `.planning/phases/130-backend-upgrade/130-RESCAN.md` (create) | doc / scan record | batch | `.planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md` | exact |
| `.planning/phases/130-backend-upgrade/130-trivy-backend-deps.json` (create) | scan artifact | batch | `129-trivy-backend-deps.json` | exact |
| `.planning/phases/130-backend-upgrade/130-trivy-backend-image.json` (create) | scan artifact | batch | `129-trivy-backend-image.json` | exact |
| Deploy plan (final plan, push + dispatch + live checks) | plan | event-driven | `.planning/milestones/v6.0-phases/123-preferred-positions-removal/123-03-PLAN.md` (also `v5.8-phases/115-.../115-02-PLAN.md`) | exact |

All paths above are git-tracked (checked `git ls-files` for pom.xml and the 129 baseline). `backend/Dockerfile` is NOT modified (D-08): `FROM maven:3-eclipse-temurin-21-alpine AS build` (line 1), `FROM eclipse-temurin:21-jre-alpine AS runtime` (line 8).

## Pattern Assignments

### `backend/pom.xml` (config) - verbatim current snippets to edit

**Parent** (lines 8-13): change `3.4.3` to the latest 3.5.x (record the patch and the Maven Central check date).
```xml
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.3</version>
    <relativePath/>
  </parent>
```
**Properties** (lines 21-23): only `java.version` 21; there is no version property, so explicit versions are inline.
```xml
  <properties>
    <java.version>21</java.version>
  </properties>
```
**AWS SDK + Cloud SQL** (lines ~108-127): bump both AWS to the same latest 2.x, socket factory to latest 1.x; add the `<exclusion>` inside the `s3` dependency (D-06).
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
    <!-- Cloud SQL JDBC Connector (for Google Cloud SQL on Cloud Run) -->
    <dependency>
      <groupId>com.google.cloud.sql</groupId>
      <artifactId>postgres-socket-factory</artifactId>
      <version>1.25.1</version>
    </dependency>
```
New block to add inside `s3` (standard Maven shape; no existing exclusion in this pom to copy):
```xml
      <exclusions>
        <exclusion>
          <groupId>software.amazon.awssdk</groupId>
          <artifactId>netty-nio-client</artifactId>
        </exclusion>
      </exclusions>
```
Verify with `mvn dependency:tree | grep io.netty` (expect empty; report any other puller).

**dependencyManagement** (lines ~129-139): D-05, drop this block if the Boot BOM's Testcontainers is >= latest 1.x, else bump `1.21.0`. Note the test deps (lines ~95-104, `org.testcontainers:junit-jupiter`/`postgresql`) carry no version and rely on this import or the Boot BOM.
```xml
  <dependencyManagement>
    <dependencies>
      <dependency>
        <groupId>org.testcontainers</groupId>
        <artifactId>testcontainers-bom</artifactId>
        <version>1.21.0</version>
        <type>pom</type>
        <scope>import</scope>
      </dependency>
    </dependencies>
  </dependencyManagement>
```
Check with `mvn help:effective-pom` (or `dependency:tree -Dincludes=org.testcontainers`).

**Failsafe comment** (lines ~159-164): the ONLY Failsafe edit (D-11). Change `3.5.2` to the effective-POM version; leave the `<plugin>`, `<failIfNoTests>`, `<classesDirectory>` and `<execution id="integration-tests">` untouched.
```xml
        No <version> here on purpose: spring-boot-starter-parent already pins
        maven-failsafe-plugin at 3.5.2 via <pluginManagement>.
```
Then `bash scripts/__tests__/failsafe-binding.test.sh` must pass (needs mikefarah `yq`). Gate commands: `cd backend && mvn -B test`, then `mvn -B verify` (Docker; ten ITs, none disabled).

### `130-RESCAN.md` (scan record) - analog `129-SCAN-BASELINE.md`

**Section headings to mirror** (129 file): `# Phase 129 — Security Scan Baseline (SEC-01)` with an intro paragraph; `## Build and scan setup` (fields `Tool: trivy 0.76.1`, `Vulnerability DB updated:`, `Java DB updated:`, `Scan date:`, `Scanners: vuln only (--scanners vuln, D-03)`, plus the "One DB snapshot" paragraph) with `### Commands`, `### Base images`, `### Triage rules`; `## Target: backend-deps`; `## Target: backend-image`; `## Worklist` (DEP-01 / DEP-02 tables). For 130, keep only the two backend targets, add a diff-against-129 section, and put the D-01 CVE-2026-47884/47890 not-affected rows with the grep output quoted.

**Commands** (129 lines 15-39, backend subset; change `129-` to `130-`, tag `baseline` to a neutral tag, and add `--pull` per D-08). Run from repo root with relative paths.
```bash
trivy image --download-db-only
trivy image --download-java-db-only
trivy fs --scanners vuln --skip-db-update --skip-java-db-update --list-all-pkgs --format json \
  --output .planning/phases/130-backend-upgrade/130-trivy-backend-deps.json backend/pom.xml
docker pull eclipse-temurin:21-jre-alpine
docker pull maven:3-eclipse-temurin-21-alpine
docker image inspect <floating-tag> --format '{{join .RepoDigests ","}}'
docker build --pull -t futbold-backend:rescan backend
trivy image --scanners vuln --image-src docker --skip-db-update --skip-java-db-update --list-all-pkgs --format json \
  --output .planning/phases/130-backend-upgrade/130-trivy-backend-image.json futbold-backend:rescan
```
Aim at `backend/pom.xml`, never `backend/`. Image is local-only, never pushed (129 D-07).

**Base images table shape** (129 lines 41-55): record the new digests next to Phase 129's.
```markdown
| Stage | Floating tag | Resolved digest |
|---|---|---|
| runtime | eclipse-temurin:21-jre-alpine | eclipse-temurin@sha256:b48e02e0ea88d7bfb305335df94923bdef394905f4147dccd52e873cf17b1088 |
| build | maven:3-eclipse-temurin-21-alpine | maven@sha256:2ac8cace93acab0f3261103a8c17f391ad836b23ac6899d894d3cf0611cf779b |
```
Also record `Built image futbold-backend:rescan: sha256:...`. Phase 129 backend baseline image: `sha256:fc2eb025ba2f03167b2937e2ee51fe692a3c1edec6faecca7d8f9db60142d4d3`.

**Findings table column shape** (129 line ~79) plus a counts line `Findings: N (CRITICAL a, HIGH b, MEDIUM c, LOW d, UNKNOWN 0)`:
```markdown
| Severity | Package | Installed | Fixed in | ID | Layer | Disposition | Reason |
|---|---|---|---|---|---|---|---|
| CRITICAL | org.apache.tomcat.embed:tomcat-embed-core | 10.1.36 | 9.0.118, 10.1.55, 11.0.22 | CVE-2026-41293 | pom | not-affected | HTTP/2 is not enabled: no server.http2 setting under backend/src/main/resources and ... |
```
Layer is `pom` in backend-deps, `jar` (or `alpine`) in backend-image. An empty target keeps its section with "No findings."

**Triage rules R1-R3 (quote from 129-SCAN-BASELINE.md "Triage rules", do not rewrite):**
> **Three dispositions (D-02).** `fix (DEP-01)`, `fix (DEP-02)` or `fix (DEP-03)` names the carrier that will move the package. `not-affected` carries a written reason. `no-fix-upstream` means trivy reports no fixed-in version; it is accepted and rechecked on rescan.
> **Order of the rules.** (R1) No fixed-in version: `no-fix-upstream`, always, so the Fixed in cell reads `none` exactly when the disposition is `no-fix-upstream`. (R2) A fix exists and a reachability sketch affirmatively shows the app does not use the vulnerable component or path: `not-affected`. (R3) Otherwise, and whenever unsure: `fix`. Unsure never becomes `not-affected`.

Also reuse: "Not-affected sketch standard (D-04)" (one or two sentences naming evidence: grep, config fact), "Grouping (D-01)" (CRITICAL/HIGH one row each; MEDIUM/LOW grouped per package), and "Row order" (severity, then package in C locale, then version, then ID). Read the full text from lines 57-70 of the 129 file when writing.

Existing not-affected reason shapes to copy (129 backend-deps): Tomcat HTTP/2 ("no server.http2 setting under backend/src/main/resources ..."), Tomcat auth ("SecurityConfig.java:88-89 disables formLogin and httpBasic ..."), spring-security method security ("grep finds no @EnableMethodSecurity ..."). The netty rows (CVE-2026-75595 etc.) should vanish after D-06.

### Deploy plan (final plan) - analog `123-03-PLAN.md` (lines ~195-226)

Structure: a checkpoint/approval task first, then an interactive-session task (not the headless executor). Command shapes to copy:
```bash
git log --oneline origin/main..main
git push origin main                       # main only, never forced; stop and report if rejected
gh workflow run ci-cloudrun.yml --ref main # Cloud Run only, never ci-railway.yml
gh run list --workflow=ci-cloudrun.yml --event workflow_dispatch --limit 1 --json databaseId,headSha,url
gh run watch <databaseId> --exit-status
gh run view <id> --log-failed              # on red; quote first error lines in SUMMARY
```
Verify-command shape (123-03 line 226): take the pushed sha from `git rev-parse origin/main` (not local HEAD), print `pushed_sha: $SHA`, check `git merge-base --is-ancestor "$SHA" HEAD`, `test -z "$(git diff --name-only "$SHA" HEAD -- backend frontend scripts .github)"`, then `gh run list --workflow=ci-cloudrun.yml --event workflow_dispatch --limit 5 --json headSha,url --jq 'map(select(.headSha == "'$SHA'")) | .[0].url'`. 115-02 line 179 shows job/step conclusion checks via `gh run view "$RID" --json workflowName,event,jobs --jq ...` expecting `Cloud Run CI/CD|workflow_dispatch|success`. Note: Phase 123 had the executor forbidden from push/dispatch (D-12 there); here D-09 says the interactive session does it.

Live checks (D-09/D-07): manager login, `/roster`, one tournament, one match, backend startup log shows Flyway V18 with no error (Cloud Run logs via gcloud, bare `gcloud`), and a manual R2 photo re-upload on `/roster`.

### Phase 129 artifact commit pattern
Phase 129 committed the baseline `.md` and four `129-trivy-*.json` files together in the phase directory; no files at the top of `.planning/`. Phase 130 does the same (D-03): JSON beside `130-RESCAN.md`, `129-*` files untouched.

## Shared Patterns

- **Not-affected reachability grep (D-01):** executor re-runs `grep -rn "XsltView\|SseEmitter\|FragmentsRendering\|ServerSentEvent" backend/src` and quotes the (empty) result in the reason; also quote "6.2.20 is Enterprise-only, verified by the user 2026-10-25" and "trivy's only OSS fix is 7.0.9 (Boot 4)".
- **Gates before the deploy plan:** `cd backend && mvn -B test`; `mvn -B verify` (Docker; `docker info` first, a SKIPPED banner can mask a wedged daemon); `bash scripts/__tests__/failsafe-binding.test.sh`. A red verify: read the `scripts/ci-classify-backend-failure.sh` banner; INFRASTRUCTURE means re-run, not quarantine (D-12).
- **Doc-link gate:** the new `130-RESCAN.md` may be cited from ROADMAP prose; run `bash scripts/__tests__/doc-links.test.sh` after the ROADMAP edit (a cited path must resolve).
- **Scratch files:** only in the session scratchpad, never in the repo.

## No Analog Found

| File | Role | Reason |
|---|---|---|
| Maven `<exclusions>` block | config | No exclusion exists in `backend/pom.xml`; use standard Maven syntax shown above. |
| `application*.yml` property rename | config | Contingent on Boot 3.5 startup deprecation warnings; none identified yet. Fix only if one line (D-discretion). |

## Metadata

**Analog search scope:** `backend/pom.xml`, `backend/Dockerfile`, `.planning/phases/129-*`, `.planning/milestones/*-phases/*/*-PLAN.md` (grep `gh workflow run`)
**Pattern extraction date:** 2026-10-25
