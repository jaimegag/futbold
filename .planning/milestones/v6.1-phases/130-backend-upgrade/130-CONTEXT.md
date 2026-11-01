# Phase 130: Backend Upgrade - Context

**Gathered:** 2026-10-25
**Status:** Ready for planning

<domain>
## Phase Boundary

The backend moves from Spring Boot 3.4.3 (Spring Framework 6.2.3) to the latest Spring Boot 3.5.x
available on the day the phase runs. Its explicitly-versioned dependencies and its runtime base image
are made current, and `mvn -B verify` is green with all ten ITs. A rescan of the backend Maven
dependencies and the rebuilt backend image shows no fixable HIGH/CRITICAL finding left untriaged. The
upgraded backend goes live on Cloud Run once, at the end of this phase (DEP-01, DEP-02).

Out of scope: Spring Boot 4.0 / Spring Framework 7 (a listed Future Requirement), Java version
changes (Java 21 stays), schema changes (V19 stays free), and `frontend/` (Phase 131).

</domain>

<decisions>
## Implementation Decisions

### Spring 7-only CRITICALs (CVE-2026-47884, CVE-2026-47890)
- **D-01:** These two `spring-webmvc` CRITICALs are dispositioned **not-affected** under Phase 129's
  rule R2. The reachability note says the backend is a JSON REST API: it has no `XsltView`
  (CVE-2026-47884, RCE via XsltView path limitation), and no Server-Sent Events or view fragments
  (CVE-2026-47890), and there is no view technology dependency in `backend/pom.xml`. That was
  grep-verified at discussion time (no `XsltView`, `SseEmitter`, `FragmentsRendering` or
  `ServerSentEvent` under `backend/src`); the executor re-runs the grep and quotes it. The reason also
  records why a bump cannot fix them:
  - trivy lists the only OSS fix as 7.0.9, which is Spring Framework 7 and needs Boot 4.
  - 6.2.20 fixes both but is **Enterprise-only, not an OSS release**. The user verified this on
    2026-10-25.
  - The OSS path is the Boot 4.0 Future Requirement.
- **D-02:** Any **other** finding the post-bump rescan shows that is fixable only in an excluded
  major (Spring 7 / Boot 4) or an Enterprise-only line gets the **same rule, case by case**. It is
  marked not-affected only when a reachability note affirmatively shows the vulnerable path is unused.
  If that is unclear, rule R3 applies (unsure means fix): the executor raises a checkpoint for the
  user instead of guessing a disposition.
- **D-03:** Phase 130's triage goes in a **new rescan record in the Phase 130 directory**,
  `130-RESCAN.md`, with the rescan trivy JSON committed beside it (one file per target:
  backend-deps, backend-image). It is diffed against Phase 129's
  `129-trivy-backend-deps.json` / `129-trivy-backend-image.json` and uses Phase 129's dispositions
  and triage rules unchanged. `129-SCAN-BASELINE.md` stays a frozen baseline and is not edited.
  Success criterion 2 in ROADMAP.md says "triaged not-affected … in the Phase 129 record", so it gets
  a cheap prose fix to name the Phase 130 rescan record (or "the Phase 129 or Phase 130 record").
  Nothing goes at the top level of `.planning/`.

### Explicit-version dependencies
- **D-04:** Every explicitly-versioned backend dependency is bumped to its **latest release within
  its current major**, even with no CVE driving it:
  - `software.amazon.awssdk:s3` and `url-connection-client`: latest 2.x, kept in lockstep.
  - `com.google.cloud.sql:postgres-socket-factory`: latest 1.x.
  - Testcontainers: latest 1.x.

  Testcontainers 2.x (renamed artifacts across the ten ITs) is out: a major move with no CVE behind it.
- **D-05:** **Testcontainers BOM import, decided on evidence.** The planner/executor checks which
  Testcontainers version the chosen Boot 3.5.x BOM manages. If it is at or above the latest 1.x,
  drop the explicit `testcontainers-bom` import from `<dependencyManagement>`, which leaves one fewer
  hand-maintained version. If it is lower, keep the import, bumped to the latest 1.x. Record which
  branch was taken and why.
- **D-06:** **Exclude `software.amazon.awssdk:netty-nio-client`** from the `s3` dependency, so the
  netty jars leave the build and the image entirely. The app uses the sync `S3Client` over
  `url-connection-client` (see the pom's own comment, "Sync HTTP transport (required for S3Client
  without Netty)"), so the async netty client is dead weight. This takes the netty findings out of
  every future scan; Phase 129 had them as not-affected. Confirm with `mvn dependency:tree` that no
  `io.netty` artifact remains. If another dependency still pulls netty in, report it rather than
  chasing it with more exclusions.
  — **Reversibility:** reversible — deleting the `<exclusion>` block restores the transitive jars.
- **D-07:** Because D-06 changes the R2 transport's dependency shape, **R2 upload is proven live**.
  Success criterion 4's live check gains one step: after the deploy, the manager re-uploads one
  existing player's photo on `/roster` and it renders. The existing ITs never hit R2, and
  `R2StorageServiceTest` mocks the client, so neither proves the real transport. This writes one
  object to prod R2: the same photo replacing itself. It is a manual operator step, because photo
  upload is a file input in a dialog. Extend ROADMAP success criterion 4's wording to name it (a prose
  edit).

### Base image
- **D-08:** **Keep floating tags.** `eclipse-temurin:21-jre-alpine` (runtime) and
  `maven:3-eclipse-temurin-21-alpine` (build) stay unpinned. Success criterion 2's "bumped or
  confirmed current" is met as *confirmed current*: rebuild the image locally with `--pull` under a
  neutral tag (Phase 129 D-07 style, never pushed). Record the newly resolved digests in
  `130-RESCAN.md` next to Phase 129's, and show the DEP-02 `brotli-libs` HIGH (CVE-2026-111497) is
  gone. No digest or versioned-tag pin. The repo has no Dependabot/Renovate, so a pin would go stale
  silently. CI builds on a fresh runner and already pulls the current tag on every deploy, and Phase
  132's gate will catch a bad base.

### Deploy timing
- **D-09:** **Deploy at the end of Phase 130**, as its final plan, not once with Phase 131. Push
  `main` and dispatch `Cloud Run CI/CD` from the interactive session (pre-authorized by the push
  policy: only `main` + tags), then run success criterion 4's live checks:
  - Manager login.
  - `/roster`, one tournament, one match.
  - The backend startup log shows Flyway at V18 with no migration or mapping error.
  - The R2 photo re-upload from D-07.

  This keeps the backend independently revertible, and Phase 131 starts against a known-good live
  backend. It also satisfies "backend must have run on Cloud Run before Phase 132's gate dispatch".
  — **Reversibility:** costly — a bad deploy is undone by a revert commit plus a second dispatch,
  not a local undo.

### Carried forward (not re-discussed)
- **D-10:** Order inside the phase is fixed by the ROADMAP scope note:
  1. The Boot parent first. Its BOM moves most transitive versions and should clear most of the
     DEP-01 worklist by itself.
  2. Explicit bumps (D-04 to D-06) and any residual a rescan moves to DEP-02.
  3. The base image (D-08).
- **D-11:** The Failsafe `<plugin>` block and its redundant `integration-tests` execution are not
  touched (CLAUDE.md, "What this guard structurally cannot cover", item 2). The only Failsafe-related
  edit is the prose fix to the pom comment that names Failsafe 3.5.2, so that it names the version
  the new parent actually pins. Read that version from the effective POM, don't assume it.
  `bash scripts/__tests__/failsafe-binding.test.sh` must pass after the bump. That is the
  dependency-bump accident class from calibration rule 1, not a new guard.
- **D-12:** All ten ITs pass under `mvn -B verify` with Docker running, and none is `@Disabled`,
  removed or skipped to get green. `mvn -B test` passes too. A red IT that the D-06 classifier banner
  calls INFRASTRUCTURE is re-run, not quarantined. Container startup is known to be flaky, and the
  D-04 quarantine policy covers test defects only.
- **D-13:** Found defects (review findings, UAT issues) are fixed in this phase by default, per
  CLAUDE.md calibration rule 2(b). The failure-mode register stays short (rule 4): the phase takes
  no untrusted external input.

### Claude's Discretion
- Which exact 3.5.x patch is "latest". Check Maven Central on the day the phase runs and record it.
- How the work splits into plans, apart from the fixed order in D-10 and the deploy as the final
  plan (D-09).
- The exact trivy invocations for the rescan. Mirror Phase 129's commands (`--scanners vuln`, same
  target shapes) so the JSON diffs cleanly.
- Whether Boot 3.5 config-property deprecation warnings at startup are fixed now. Fix one if it is a
  one-line `application*.yml` rename; otherwise note it.
- The Testcontainers BOM branch (D-05), decided on the evidence described there.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase 129 scan baseline (the worklist this phase consumes)
- `.planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md`: triage rules
  R1–R3 and the carrier rule (§ "Triage rules"), the base-image digests (§ "Base images"), the
  backend-deps and backend-image findings tables, and the `## Worklist`, whose DEP-01 and DEP-02
  sections are this phase's input.
- `.planning/phases/129-security-baseline-review-policy/129-trivy-backend-deps.json`: the baseline
  the rescan diffs against.
- `.planning/phases/129-security-baseline-review-policy/129-trivy-backend-image.json`: the baseline
  the image rescan diffs against.
- `.planning/phases/129-security-baseline-review-policy/129-CONTEXT.md`: D-02 (three
  dispositions), D-04 (reachability-sketch reasons), D-05/D-06 (record shape), D-07 (local neutral
  image tags, digests recorded, never pushed).

### Requirements and roadmap
- `.planning/ROADMAP.md` § "Phase 130: Backend Upgrade": goal, success criteria 1–4 and scope notes.
  Success criteria 2 and 4 get the prose edits named in D-03 and D-07.
- `.planning/REQUIREMENTS.md`: DEP-01 and DEP-02; Boot 4.0 under Future Requirements.

### Build, test and deploy
- `backend/pom.xml`: the parent version, the explicit versions (AWS SDK, Cloud SQL connector,
  Testcontainers BOM), and the Failsafe block and its comment (D-11).
- `backend/Dockerfile`: the floating base tags (D-08).
- `scripts/__tests__/failsafe-binding.test.sh`: must pass after the parent bump.
- `.github/workflows/ci-cloudrun.yml`: the live deploy dispatched in D-09.
- `CLAUDE.md` § "Testing & Verification": the ten ITs, quarantine policy D-03, the classification
  banner D-06, and calibration rules 1, 2(b) and 4.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 129's trivy commands (`129-SCAN-BASELINE.md` § "Commands") can be reused as-is for the
  rescan.
- `scripts/ci-classify-backend-failure.sh` classifies a red `mvn verify` as INFRASTRUCTURE or TEST
  FAILURE before anyone assumes a defect.

### Established Patterns
- The backend has no view layer. All controllers return JSON, and there is no
  Thymeleaf/XSLT/SSE dependency. This is the basis for D-01's reachability note.
- R2 storage: `backend/src/main/java/com/futbold/storage/{StorageConfig,R2StorageService}.java`
  build a sync `S3Client` over `UrlConnectionHttpClient`. The only consumer is
  `player/PlayerService.java` (player photo upload). This is the path D-06/D-07 touch.
- Flyway is at V18. This phase makes no schema change.

### Integration Points
- The Boot parent BOM decides most transitive versions (Tomcat, Jackson, Spring
  Framework/Security/Data, Postgres driver, Logback, Log4j API, Testcontainers).
- The Cloud Run deploy builds `backend/Dockerfile` on a fresh runner (floating tags resolve fresh).

</code_context>

<specifics>
## Specific Ideas

- The user verified on 2026-10-25 that Spring Framework 6.2.20 fixes CVE-2026-47884/47890 but is an
  Enterprise-only release with no OSS equivalent on 6.2.x. Quote that in the not-affected reason so
  a later reader doesn't re-research it.
- The live R2 check deliberately reuses an existing photo, so prod data doesn't change in substance.

</specifics>

<deferred>
## Deferred Ideas

- Testcontainers 2.x migration: a major version with renamed artifacts and no CVE behind it.
  Revisit alongside the Boot 4.0 Future Requirement.
- Base-image pinning plus automated bumps (Dependabot/Renovate): rejected for now (D-08). Only
  worth it if an automated bumper is ever adopted.

### Reviewed Todos (not folded)
- `2026-10-24-readme-node-24-primary-prerequisite.md`: this is DOC-31, which belongs to Phase 131.
  It matched on keywords only.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: the gsd-core monitor, out of
  v6.1 scope per REQUIREMENTS.md.
- `2026-10-28-confirm-railway-billing-shows-no-plan.md`: a manual ops check, out of v6.1 scope per
  REQUIREMENTS.md.

</deferred>

---

*Phase: 130-backend-upgrade*
*Context gathered: 2026-10-25*
