# Phase 146: Maven Wrapper - Pattern Map

**Mapped:** 2026-12-11
**Files analyzed:** 17 (3 new wrapper files, 14 modified)
**Analogs found:** 14 / 17 (wrapper files are generated, not copied)

Build/CI/docs phase. All analog paths below are git-tracked source. The only `mvn` hits are on the exact lines listed.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/mvnw` (new, mode 100755) | build-script | generated | none (`mvn wrapper:wrapper`, plugin 3.3.4) | no analog |
| `backend/mvnw.cmd` (new) | build-script | generated | none | no analog |
| `backend/.mvn/wrapper/maven-wrapper.properties` (new) | config | pinned-artifact | `scripts/security-scan.sh:46-50` (pinned version + sha256) | pattern-match |
| `.github/workflows/ci-cloudrun.yml` (:35) | CI config | request-response | `.github/workflows/ci-railway.yml` (:44), identical | exact |
| `.github/workflows/ci-railway.yml` (:44) | CI config | request-response | `ci-cloudrun.yml` | exact |
| `scripts/__tests__/failsafe-binding.test.sh` (:141, :150, :1800, plus comment :8) | test (guard) | transform | itself | n/a |
| `backend/Dockerfile` | config | build | itself | n/a |
| `backend/.dockerignore` | config | build | itself (verify only) | n/a |
| `scripts/security-scan.sh` (:140-149) | script | batch | itself (`could_not_run` helper) | n/a |
| `scripts/seed-demo.sh` (:113) | script | hint text | itself | n/a |
| `README.md`, `backend/README.md`, `docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md`, `CLAUDE.md`, `.planning/PROJECT.md`, 2 Java test comments | docs/comments | n/a | n/a | n/a |

## Pattern Assignments

### Workflows (both files, byte-identical step) - one commit with the guard

Current text, `ci-cloudrun.yml:22-35` (same in `ci-railway.yml:31-44`; step name `Run backend unit + Testcontainers ITs`, id `backend-tests`):
```yaml
    defaults:
      run:
        working-directory: backend      # ci-cloudrun.yml:11-13 -> `./mvnw` resolves from backend/
...
        run: |
          set -o pipefail
          # No test-skipping flag (skipITs, skipTests, maven.test.skip, failIfNoSpecifiedTests) may
          # ... (3 comment lines)
          # scripts/__tests__/failsafe-binding.test.sh fails if one appears.
          mvn --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log"
```
Change only the last line to `./mvnw --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log"`. Do not touch the comments, the `env:` block or the `set -o pipefail` line. `actions/setup-java@v5` with `cache: maven` is at `ci-cloudrun.yml:17-21` (test-backend) and `:145-149` (security-scan job, which runs `bash scripts/security-scan.sh` with no working-directory override, so it runs from the repo root).

### `scripts/__tests__/failsafe-binding.test.sh` - exact text to change

```bash
141: readonly VERIFY_CMD='mvn --batch-mode verify'
150: readonly VERIFY_LINE='mvn --batch-mode verify 2>&1 | tee "${RUNNER_TEMP}/backend-tests.log"'
161-162: readonly ALLOWED_RUN_BODY="${PIPEFAIL_LINE}
${VERIFY_LINE}"
1800: 'wf-maven-test-skip│wf│replace-in-line│mvn --batch-mode verify 2>&1│verify 2>&1│verify -Dmaven.test.skip 2>&1│WF-RUN-BODY,WF-SKIP-FLAG'
```
- Line 1800 is a `│`-delimited corpus record. Field 4 is the anchor line-match text, so it must become `./mvnw --batch-mode verify 2>&1`. Fields 5 and 6 (`verify 2>&1` to `verify -Dmaven.test.skip 2>&1`) stay unchanged. The expected offender set `WF-RUN-BODY,WF-SKIP-FLAG` stays unchanged. This is NOT a new corpus id.
- `VERIFY_CMD` (141) and `VERIFY_LINE` (150) are each used once; `VERIFY_CMD` is only referenced at its definition per grep. `VERIFY_LINE` feeds `ALLOWED_RUN_BODY` (162), which `WF-RUN-BODY` compares against the whole comment-stripped run scalar. Update 141, 150 and 1800 only, and the verdict functions stay untouched.
- Line 8 is a header comment (`mvn verify` ran zero integration tests): historical narrative, leave it. Line 150's neighbouring comments are text-only.
- No other `scripts/__tests__/*.sh` pins `mvn` as workflow text. `ci-classify-backend-failure.test.sh:60` and `scripts/ci-classify-backend-failure.sh:61` and `scripts/__tests__/README.md:79` mention `mvn -B test -Dtest=V13BackfillMigrationIT` only as the provenance of a captured real log (historical evidence, leave as written per CLAUDE.md "real captured log" rule).
- `doc-links.test.sh` SCAN_FILES (lines 134-141): `CLAUDE.md README.md .planning/ROADMAP.md .planning/STATE.md docs/*.md .planning/todos/pending/*.md .planning/seeds/*.md .planning/quick/*.md`. It resolves repo-relative paths only, so new citations such as `backend/mvnw` and `backend/.mvn/wrapper/maven-wrapper.properties` must exist on disk (they will).

### `backend/maven-wrapper.properties` analog for D-03 (pinned sha256)

`scripts/security-scan.sh:46-50` and `:120-128` (the pin idiom: version and digest are readonly, checked before use, loud failure):
```bash
readonly TRIVY_VERSION="0.76.1"
readonly SHA256_LINUX_X86_64="c7cbe3137f..."
...
if [ "${GOT}" != "${WANT}" ]; then
  could_not_run "trivy tarball sha256 mismatch: expected ${WANT}, computed ${GOT}"
fi
```
Properties file target shape (3.3.x script-only):
```
wrapperVersion=3.3.4
distributionType=only-script
distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.16/apache-maven-3.9.16-bin.zip
distributionSha256Sum=<value from the .sha512/.sha256 Maven Central publishes for that exact zip>
```
Verify the checksum by downloading the zip and computing it, not by trusting a copy. If `apache-maven-3.9.16-bin.zip.sha256` is not published, compute locally and cross-check against `.sha512`.

### `scripts/security-scan.sh:140-149` (current text)

```bash
# ── 5. Maven warm-up ──
# On a cold runner trivy's pom analyzer would otherwise fetch parent and BOM POMs ...
if ! command -v mvn >/dev/null 2>&1; then
  could_not_run "mvn is not on PATH (needed to warm the Maven cache before the pom scan)"
fi
if ! mvn -B -q -f backend/pom.xml dependency:resolve; then
  could_not_run "mvn dependency:resolve failed on backend/pom.xml"
fi
```
Target: preflight `[ -x backend/mvnw ]` (else `could_not_run "backend/mvnw is missing or not executable ..."`) and `backend/mvnw -B -q -f backend/pom.xml dependency:resolve`. The script runs from the repo root; the wrapper reads `.mvn/wrapper/maven-wrapper.properties` relative to the project base dir found from `-f`/the wrapper's own location, and mvnw resolves `MAVEN_PROJECTBASEDIR` by walking up from the cwd, so verify the `-f backend/pom.xml` form from the repo root resolves, or fall back to `(cd backend && ./mvnw -B -q dependency:resolve)`. Header comment line 23 (`exit 2 ... Maven`) stays. Note also the script's `could_not_run` banner path must stay.

### `backend/Dockerfile` (whole file, current)

```dockerfile
FROM maven:3-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
RUN mvn package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine AS runtime
# CVE-2026-111497 (HIGH): the base ships brotli-libs 1.2.0-r1; Alpine v3.24 publishes 1.2.1-r0.
# Drop this line once eclipse-temurin:21-jre-alpine ships brotli-libs >= 1.2.1-r0.
RUN apk upgrade --no-cache brotli-libs
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```
Target build stage (D-04): `FROM eclipse-temurin:21-jdk-alpine AS build`, `COPY mvnw .`, `COPY .mvn .mvn`, `COPY pom.xml .`, `RUN ./mvnw dependency:go-offline -q`, `COPY src ./src`, `RUN ./mvnw package -DskipTests -q`. Keep the layer order (wrapper + pom first) so the Maven download and dependency layer cache across source-only changes. The runtime stage is untouched. Git mode 100755 on `mvnw` is what makes `RUN ./mvnw` work (check `git ls-files -s backend/mvnw`).

### `backend/.dockerignore` (whole file)

```
target/
.idea/
*.iml
.git/
*.md
src/test/
```
Nothing excludes `mvnw` or `.mvn/`, so no edit is needed. Note `*.md` does not matter and `src/test/` is excluded (fine, `-DskipTests`; but `package` with the `-DskipTests` flag still needs no test sources).

### `scripts/seed-demo.sh:113` (current)

```bash
  echo "  SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/${DEMO_DB_NAME} mvn -f backend/pom.xml spring-boot:run"
```
Target per D-07: `(cd backend && SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/${DEMO_DB_NAME} ./mvnw spring-boot:run)`, keeping the env prefix (put the env prefix inside the subshell before `./mvnw`).

## Docs sweep inventory (live `mvn` mentions)

Greps excluded `.planning/milestones/**`, MILESTONES.md, RETROSPECTIVE.md, STATE-ARCHIVE.md, `.git`, `node_modules`, `target`. Hits not in the CONTEXT file list are marked NEW.

### LIVE: change

| File:line | Text | Decision |
|---|---|---|
| `README.md:49` NEW | `- **Maven** — for running backend outside Docker (`mvn`)` | prerequisites bullet: say the Maven wrapper is committed, no system Maven needed (Java 21 required) |
| `README.md:111` | `mvn spring-boot:run` (inside `cd backend` block, 108-112) | `./mvnw spring-boot:run` |
| `README.md:143-144` | `(cd backend && mvn -B test)` / `mvn -B verify` | `./mvnw` |
| `backend/README.md:10` | `cd backend && mvn spring-boot:run` | `./mvnw` |
| `docs/DB-MIGRATION.md:110` | "...or run `mvn flyway:migrate` locally, to create the ..." | D-11 defect fix: start the backend once (`cd backend && ./mvnw spring-boot:run`); the pom has no Flyway plugin |
| `docs/DB-MIGRATION.md:625` | "Start the backend once (or run `mvn flyway:migrate`) ..." | same D-11 fix |
| `docs/CLOUDFLARE-R2-SETUP.md:100` | `  mvn spring-boot:run -pl backend` (continuation of an env-prefixed command, 98-100) | D-11: `(cd backend && ./mvnw spring-boot:run)`; the env vars on line 99 must carry into the subshell, so put them inside the parens or `export` them |
| `scripts/security-scan.sh:144-148` | see above | D-06 |
| `scripts/seed-demo.sh:113` | see above | D-07 |
| `.github/workflows/ci-cloudrun.yml:35`, `ci-railway.yml:44` | see above | BLD-02 |
| `backend/Dockerfile:4,6` | `mvn dependency:go-offline -q`, `mvn package -DskipTests -q` | BLD-03 |
| `CLAUDE.md:102` | `cd backend && mvn -B test` | `./mvnw` |
| `CLAUDE.md:104` | `mvn --batch-mode verify` | `./mvnw` |
| `CLAUDE.md:105` | `Run mvn -B test locally` | `./mvnw` |
| `CLAUDE.md:111` | `Use mvn -B verify` and `mvn -B test` | `./mvnw` |
| `CLAUDE.md:112` | `mvn -B test -Dtest=ClassName` | `./mvnw` |
| `CLAUDE.md:148` | permanent-gap item 1 "A local `mvn verify` with a test-skipping flag" | `./mvnw verify` |
| `CLAUDE.md:248` | Close procedure step 0: "with Docker running and `mvn`, `jq` and `curl` on PATH" | D-06: drop `mvn` from PATH list; say Java is still required, the wrapper is committed |
| `CLAUDE.md:299` NEW (not caught by `mvn ` grep) | ``- `Bash(mvn:*)`, `Bash(npm run lint)` ...`` | D-10: replace `Bash(mvn:*)` with `Bash(./mvnw:*)` |
| `CLAUDE.md:301` NEW | "denied mid-plan the same way an unlisted `mvn`/`npm` call was" | D-10: repoint to `./mvnw` |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java:52` | ` * {@code mvn -B test} path` | D-09 `./mvnw -B test` |
| `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java:98-99` | "`cd backend && mvn ...`" and "`mvn -f backend/pom.xml ...` from the repo root" | D-09 wording; keep the claim true (from the repo root, `backend/mvnw -f backend/pom.xml` or `(cd backend && ./mvnw ...)`) |
| `.planning/PROJECT.md:1241` | "**Backend:** `mvn -B test` is the fast unit-only path ... `mvn -B verify`" | current-state "what to run" text under a section heading; DECIDE by reading context at execution. Likely live per D-08 |
| `scripts/__tests__/failsafe-binding.test.sh:141,150,1800` | see above | in the workflow commit |

### HISTORICAL: leave as written (D-08)

- `.planning/PROJECT.md:53, 696, 796, 810, 984, 1088, 1528, 1542, 1554, 1566, 1732` are milestone/Validated narrative of what ran at the time. (`1088` is a privacy-rewrite line, mvn text incidental.)
- `.planning/todos/completed/*` (5 files), `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md:51,56` (`mvn -B help:effective-pom`, an unstarted todo's instruction; not in the D-08 sweep list, leave), `.planning/todos/pending/2026-12-09-bind-backend-config-...:79,83,86` (the folded source todo; it already plans `./mvnw`, leave in `pending/`).
- `backend/pom.xml:200`: pom comment narrating that `mvn verify` ran zero ITs before the binding. Historical wording, leave.
- `scripts/ci-classify-backend-failure.sh:61`, `scripts/__tests__/ci-classify-backend-failure.test.sh:60`, `scripts/__tests__/README.md:79`: provenance of a real captured log; leave.
- `scripts/__tests__/failsafe-binding.test.sh:8`: header narrative; leave.
- `.planning/phases/146-maven-wrapper/*`: this phase's own docs.

## Shared Patterns

### Edit-in-one-commit coupling
Workflows (`:35`, `:44`) plus `failsafe-binding.test.sh` lines 141, 150, 1800 must land together; the TEST-08 guard pins the whole run body. Run `bash scripts/__tests__/failsafe-binding.test.sh` (needs mikefarah `yq` and `perl`) before committing; then the full `scripts/__tests__/` set.

### Fail-loud pin (D-03, security-scan.sh idiom)
Version and sha256 are written once, checked before use, and a mismatch is a hard error with expected/computed values in the message.

### `could_not_run` banner contract
`scripts/security-scan.sh` helper `could_not_run "<reason>"` yields `SECURITY SCAN: COULD NOT RUN` exit 2. Both new failure branches (missing wrapper, failed warm-up) use it unchanged.

## No Analog Found

| File | Role | Reason |
|---|---|---|
| `backend/mvnw`, `backend/mvnw.cmd`, `backend/.mvn/wrapper/maven-wrapper.properties` | build wrapper | Generated by `mvn wrapper:wrapper` (plugin 3.3.4, `-Dmaven=3.9.16 -Dtype=only-script`), then add `distributionSha256Sum`. Confirm `git ls-files -s backend/mvnw` shows 100755 and `.gitattributes` has no `eol` rule breaking the script (not checked). |

## Open items for the planner

- Check whether a `.gitattributes` exists and whether `*.cmd` / `mvnw` need `eol` handling.
- `README.md:108-112` block also needs the `cd backend` shape kept; `CLAUDE.md:105` sentence "Run `mvn -B test` locally" is inside the Testing bullet.
- `actions/setup-java@v5 cache: maven` keys on `**/pom.xml`; whether it caches `~/.m2/wrapper` is Claude's discretion (a few seconds per run is acceptable).

## Metadata

**Analog search scope:** `.github/workflows`, `scripts/`, `scripts/__tests__/`, `backend/`, `docs/`, root docs, `CLAUDE.md`, `.planning` (live files)
**Pattern extraction date:** 2026-12-11
