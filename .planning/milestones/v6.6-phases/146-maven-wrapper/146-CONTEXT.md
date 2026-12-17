# Phase 146: Maven Wrapper - Context

**Gathered:** 2026-12-11
**Status:** Ready for planning

<domain>
## Phase Boundary

The backend builds with one pinned Maven 3.9.x wherever it is built: a developer's machine, both
deploy workflows' `test-backend` job (and the `security-scan` job's Maven warm-up), and the backend
Docker image. The live docs, scripts and CLAUDE.md tell a reader to run `./mvnw`. Requirements:
BLD-01, BLD-02, BLD-03, DOC-36.

The roadmap fixes these already, and this discussion did not reopen them:
- The wrapper lives in `backend/`, where the pom and the Docker build context are.
- Maven 3.9.x only. Maven 4 is out of scope.
- Order inside the phase:
  1. The wrapper.
  2. Both workflows, together with the `failsafe-binding.test.sh` text they pin (`VERIFY_CMD`,
     `VERIFY_LINE`, the `wf-maven-test-skip` corpus row), in ONE commit so the suite never reds.
  3. The Dockerfile.
  4. The docs sweep.
- No new guard suite (calibration rules 1 and 5). The checks are the existing guard, the Cloud Run
  CI run, a local `docker build`, the `security-scan` job's image build, and `doc-links.test.sh`
  in a throwaway worktree.

</domain>

<decisions>
## Implementation Decisions

### Version & wrapper form
- **D-01:** Pin **Maven 3.9.16**, the newest 3.9 release on Maven Central on 2026-12-09. Local
  moves off SDKMAN's 3.9.9 and CI moves off whatever `ubuntu-latest` ships. If a newer 3.9.x is out
  by execution time, take the newest 3.9 patch and record which one.
- **D-02:** Use the **script-only** wrapper (the maven-wrapper 3.3.x default, `distributionType=only-script`).
  Commit `backend/mvnw` (mode 100755 in git), `backend/mvnw.cmd` and
  `backend/.mvn/wrapper/maven-wrapper.properties`. No `maven-wrapper.jar` goes into git.
- **D-03:** **Pin `distributionSha256Sum`** in `maven-wrapper.properties`, taken from Maven
  Central's published checksum for the exact `apache-maven-3.9.16-bin` artifact the
  `distributionUrl` names. A swapped or corrupted download then fails loudly. This mirrors
  `security-scan.sh`'s pinned trivy sha256.

### Docker build stage
- **D-04:** The build stage becomes **`eclipse-temurin:21-jdk-alpine`** running `./mvnw`. It copies
  `mvnw` and `.mvn/` along with `pom.xml`, then runs the dependency go-offline and package steps
  through the wrapper. No `maven:` image remains in `backend/Dockerfile`. The image's busybox
  `wget`/`tar`/`sha256sum` must satisfy the script-only `mvnw`; a real local `docker build`
  proves it. If it does not, adding the missing tool with `apk add` is acceptable; switching
  back to a `maven:` image is not.
- **D-05:** **The JDK and JRE base tags stay floating** (`21-jdk-alpine`, `21-jre-alpine`). No
  digest pinning. BLD-03 is about Maven drift only. The floating JDK/JRE tags keep picking up
  security patches, and both the `security-scan` job and the existing brotli-libs line rely on
  that.

### Scripts that run Maven
- **D-06:** `scripts/security-scan.sh` switches to the wrapper. The preflight checks for the
  committed `backend/mvnw` instead of `command -v mvn`, and the `dependency:resolve` warm-up runs
  through it. Both the `security-scan` deploy job and the local `--posture` run use 3.9.16 after
  this. Update CLAUDE.md Close procedure step 0 to match: drop `mvn` from the "on PATH"
  prerequisites, and Java stays required. Keep the script's `COULD NOT RUN` banner path for a
  failed warm-up.
- **D-07:** The `scripts/seed-demo.sh` run hint becomes
  `(cd backend && ./mvnw spring-boot:run)`, keeping its env prefix
  (`SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=…`). The README and backend/README use the
  same run-from-`backend/` shape.

### Sweep boundary
- **D-08:** **Historical records stay as written.** That means `.planning/milestones/**`,
  `MILESTONES.md`, `RETROSPECTIVE.md`, `STATE-ARCHIVE.md`, and PROJECT.md's Validated and
  milestone-history lines; they record what was run at the time. The sweep covers live
  instructions only: `README.md`, `backend/README.md`, `docs/`, `scripts/`, both workflows,
  `backend/Dockerfile`, CLAUDE.md, and PROJECT.md's current-state text where it tells a reader
  what to run.
- **D-09:** Update the two Java test comments that cite a command
  (`CsvImportServiceTest.java:52`, `NoDeprecatedMockAnnotationsTest.java:98`) to `./mvnw`. This is
  wording only.
- **D-10:** In CLAUDE.md's executor allowlist, **replace** `Bash(mvn:*)` with `Bash(./mvnw:*)`;
  don't keep both. Also repoint the allowlist prose that names "an unlisted `mvn`/`npm` call".
  All the Testing & Verification command lines (`mvn -B test`, `mvn -B verify`,
  `mvn --batch-mode verify`, `mvn -B test -Dtest=…`, the "local `mvn verify` with a test-skipping
  flag" permanent-gap item) say `./mvnw`.
- **D-11:** Fix two commands that are wrong regardless of the wrapper, in this sweep (rule 2(b)
  found defects):
  - `docs/DB-MIGRATION.md:110` and `:625` say `mvn flyway:migrate`, but the pom has no Flyway
    Maven plugin. They should say to start the backend once (`cd backend && ./mvnw spring-boot:run`)
    so Flyway applies the schema at startup.
  - `docs/CLOUDFLARE-R2-SETUP.md:100` says `mvn spring-boot:run -pl backend`, but this is a
    single-module build. It should say `(cd backend && ./mvnw spring-boot:run)`.
  These are docs-only fixes, so no test is needed.

### Claude's Discretion
- How the Dockerfile orders its layers so the wrapper's Maven download and the dependency
  go-offline stay cached across source-only changes.
- Whether `actions/setup-java`'s `cache: maven` already caches `~/.m2/wrapper/dists` (and keys on
  `maven-wrapper.properties`). If it does not and the per-run download is noticeable, a small
  cache addition is fine. A few seconds of download per run is acceptable, so leave it alone.
- The exact `security-scan.sh` invocation shape (`backend/mvnw -f backend/pom.xml …` vs a
  `cd backend` subshell), as long as it resolves the wrapper properties correctly from the repo
  root.
- The `mvn wrapper:wrapper` invocation used to generate the files (wrapper plugin 3.3.4, the
  newest at discussion time).

### Folded Todos
- **Backend hygiene todo, part 2 (the Maven wrapper)**:
  `.planning/todos/pending/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md`.
  Problem: there is no wrapper, so local (SDKMAN 3.9.9), CI (`ubuntu-latest`) and Docker
  (`maven:3-eclipse-temurin-21-alpine`) float independently. This phase delivers part 2. The todo
  stays in `pending/` until Phases 147–148 deliver parts 1, 3 and 4.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope
- `.planning/ROADMAP.md` § "Phase 146: Maven Wrapper": goal, the four success criteria, and the
  fixed in-phase order note.
- `.planning/REQUIREMENTS.md`: BLD-01, BLD-02, BLD-03, DOC-36.
- `.planning/todos/pending/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md`
  § "Part 2: the Maven wrapper": the source todo.

### Guard that pins the workflow command
- `scripts/__tests__/failsafe-binding.test.sh`: `VERIFY_CMD` (line 141), `VERIFY_LINE` (line
  150), the `wf-maven-test-skip` corpus row (line 1800). These change in the same commit as the
  workflows. The verdict functions (`pom_binding_offenders`, `workflow_gate_offenders`,
  `ledger_offenders`) are not edited.
- `CLAUDE.md` § "Testing & Verification": the TEST-08 guard section and its "how to extend it"
  rules. Changing pinned text is not a new corpus id.

### Files the phase changes
- `.github/workflows/ci-cloudrun.yml:35` and `.github/workflows/ci-railway.yml:44`: the
  `test-backend` maven step.
- `backend/Dockerfile`: build stage.
- `scripts/security-scan.sh:144-148`: Maven preflight and warm-up.
- `scripts/seed-demo.sh:113`: run hint.
- `README.md:111,143-144`, `backend/README.md:10`, `docs/CLOUDFLARE-R2-SETUP.md:100`,
  `docs/DB-MIGRATION.md:110,625`.
- `CLAUDE.md`: Testing & Verification commands (around lines 102–148), Close procedure step 0
  (around line 248), executor allowlist (around lines 299–301).
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java:52`,
  `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java:98`: comments.

### Verification gates
- `scripts/__tests__/doc-links.test.sh`: run in a throwaway worktree, per CLAUDE.md § Close
  procedure step 4.
- The full `scripts/__tests__/` set, which the `test-scripts` job runs in both workflows. Run
  it locally before pushing.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/security-scan.sh` already has a `could_not_run` helper and the
  PASSED/FOUND/COULD NOT RUN banner contract. The wrapper switch reuses them unchanged.
- `actions/setup-java@v5` with `cache: maven` is already in both workflows' `test-backend` and
  `security-scan` jobs.

### Established Patterns
- Pinned third-party binaries carry a sha256: trivy's version and sha256 live only in
  `security-scan.sh`. D-03 applies the same idea to the Maven distribution.
- The Dockerfile runtime stage uses a floating `eclipse-temurin:21-jre-alpine` with a targeted
  `apk upgrade` line for a CVE. D-05 keeps that model.
- Historical records are excluded from doc sweeps, consistent with `doc-links.test.sh`'s scan
  set.

### Integration Points
- The `test-backend` maven step's `run:` body is pinned whole by the TEST-08 guard, so the
  workflow edit and the guard edit are one commit.
- `backend/.dockerignore` excludes `target/`, `*.md` and `src/test/` but not `.mvn/`, so `.mvn/`
  and `mvnw` reach the build context. Confirm that nothing else excludes them.
- The `security-scan` job builds the backend image, so it exercises the new Dockerfile on CI.

</code_context>

<specifics>
## Specific Ideas

- After the phase, the user memory note "No Maven wrapper — use `mvn` directly" (in `MEMORY.md`'s
  Project section) is corrected by hand at phase close. It lives outside the repo.
- Facts from the 2026-12-09 scouting: local `mvn -v` reports 3.9.9 (SDKMAN, BellSoft JDK 21.0.9).
  Maven Central's newest 3.9 release was 3.9.16, and maven-wrapper's newest was 3.3.4.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: a standing gsd-core monitor,
  unrelated to the build (matched only on generic keywords).
- `2026-11-05-make-repo-public-with-license.md`: blocked on the GitHub Support purge, and out of
  scope for v6.6.
- `2026-11-20-revisit-postgres-18-upgrade.md`: no revisit trigger has fired, and it is out of
  scope for v6.6.

</deferred>

---

*Phase: 146-maven-wrapper*
*Context gathered: 2026-12-11*
