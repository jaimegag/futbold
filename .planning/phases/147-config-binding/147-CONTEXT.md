# Phase 147: Config Binding - Context

**Gathered:** 2026-12-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Backend configuration moves from scattered `@Value` fields to typed `@ConfigurationProperties`
records, so a key in `application.yml` or `application-prod.yml` configures what it says it
configures, and a key that nothing reads is deleted. In scope: R2 (`app.r2`), the manager/viewer
credentials and the allowed origin consumed by `SecurityConfig`, and `app.upload.dir` used by
`WebConfig` and `StorageConfig`. `app.team.*` is deleted, together with every live doc that
mentions it. Requirements CONF-04..CONF-07. No new features, no Flyway migration (V19 stays free),
and no new guard suites.

Already fixed by ROADMAP/REQUIREMENTS, so not re-discussed: the env var names stay the same, the
R2 all-five-or-none failure keeps its exact message, `ViewerAuthorizationTest`'s `manager.*`,
`viewer.*` and `app.allowed-origin` keys stay unchanged, `@ServiceConnection` is out of scope, and
the proof is `cd backend && ./mvnw -B test` and `./mvnw -B verify` plus a human check after the
Cloud Run deploy.

</domain>

<decisions>
## Implementation Decisions

### Missing-secret behavior (fail loud stays)
- **D-01:** **Required values fail startup when missing.** Today `@Value("${manager.username}")`
  fails startup when prod's `${MANAGER_USERNAME}` is unresolved. Spring Boot's `Binder` instead
  keeps an unresolvable placeholder as literal text, so a plain move to a record would let Cloud
  Run boot with the username `${MANAGER_USERNAME}`. The records for `manager.username`,
  `manager.password` and `app.allowed-origin` therefore reject a value that is blank or still holds
  an unresolved `${...}`. Startup fails with a message naming the offending key. Either
  `@Validated` with jakarta constraints (`spring-boot-starter-validation` is already in the pom) or
  a compact-constructor check is fine (discretion). **Note:** `@NotBlank` alone does not catch the
  literal-placeholder case. The fix includes a regression test that binds an unresolved placeholder
  and asserts startup fails. Red-check it against a record without the check, per the
  red-check-every-regression-test practice. The researcher confirms the binder's literal-placeholder
  behavior on Spring Boot 3.5.16 before planning relies on it.
- **D-02:** **Viewer stays optional, with unchanged semantics.** Both `viewer.username` and
  `viewer.password` non-blank means a VIEWER user is registered. Otherwise none is registered,
  as today (D-06 / T-50-05 in `SecurityConfig`). A half-set viewer is not turned into a failure in
  this phase.
- **D-03:** **Delete the `app.r2` block from `application-prod.yml`.** `application.yml` already
  maps all five keys to `${R2_*:}` with empty defaults. Prod's copy only removes those defaults,
  and once R2 is bound it would turn "no R2 vars set" into five literal `${R2_...}` strings that
  look set. After deletion, prod with zero R2 vars runs on local storage, which matches success
  criterion 1 and the docs that call R2 optional. Prod keeps its no-default `manager.*` and
  `app.allowed-origin` lines, because those are the fail-loud intent D-01 preserves.

### Record layout
- **D-04:** **One record per concern, next to its consumer.**
  - `R2Properties`, bound to `app.r2`, in `com.futbold.storage`.
  - `UploadProperties`, bound to `app.upload` (`dir`), shared by `WebConfig` and
    `StorageConfig`. CONF-06 says "one properties record".
  - Security config lives in `com.futbold.config`. A `@ConfigurationProperties` record binds one
    prefix, so the top-level `manager` and `viewer` prefixes and `app.allowed-origin` need two or
    three small records, not one. One credentials record type may serve both manager and viewer
    through `@Bean @ConfigurationProperties(prefix = …)` methods. How they are split within
    `config/` is up to the planner (discretion). The key names must not change.
- **D-05:** **`app.allowed-origin` binds as `List<String>`.** Spring's comma-delimited conversion
  replaces `SecurityConfig`'s hand-written `split(",")`. The yml values and the `ALLOWED_ORIGIN`
  secret stay byte-identical. (The binder trims whitespace around elements; no current value has
  any.) An empty list, or an element holding an unresolved placeholder, fails startup per D-01.

### R2 check placement
- **D-06:** **The all-five-or-none check moves into `R2Properties`' compact constructor.** It throws
  the same `IllegalStateException` with the exact message
  `Partial R2 configuration: all five R2_* env vars must be set together or none.` (the message
  keeps naming the env vars, because those are still the operator's interface). Blank counts as
  absent, as today. The record exposes `isActive()` (all five non-blank). `StorageConfig` drops
  `SmartInitializingSingleton` and its five `@Value` fields, and picks the implementation from
  the record. Startup still fails before the app serves anything.
  - `StorageConfigTest` keeps its three cases (none / partial / all five). It switches its inputs
    from `R2_ACCOUNT_ID=…` to `app.r2.account-id=…` and its siblings, and enables the records on the
    `ApplicationContextRunner`. Binding wraps the exception, so the partial case asserts the root
    cause's message (`getRootCause()` / `hasRootCauseMessage`) rather than the top-level message.

### Proving CONF-07
- **D-07:** **One-time key audit, no new guard.** The phase's VERIFICATION report lists every key
  in `application.yml`, `application-prod.yml` and `application-local.yml`, each with its reader.
  Spring Boot itself counts as the reader for `spring.*` and `server.*`; the rest are named records.
  No test or script is added for this: an unread key comes back only through a deliberate edit,
  so calibration rules 1 and 5 screen out a checker.

### Config-class cleanup (CONF-06) and app.team removal (CONF-07)
- **D-08:** **No `@Value` remains in any configuration class**, including `StorageConfig`'s
  `@Value` bean-method parameter for `app.upload.dir`. `WebConfig` gets `PlayerViewInterceptor`
  and `UploadProperties` through its constructor; the `@Autowired` field goes.
- **D-09:** **`app.team.*` deletion covers live docs only.** Delete the two `app.team` lines from
  `application.yml`, and the `APP_TEAM_NAME` / `APP_TEAM_LOGO_URL` rows at `backend/README.md:28-29`.
  Those rows also document a `/api/team` endpoint that does not exist (no reader in
  `backend/src` or `frontend/src`), which makes them a rule 2(b) doc defect fixed by deletion. Grep
  on 2026-12-13 found no other live mention in `frontend/`, `docs/` or `scripts/`; re-grep at
  execution. Historical records stay as written, the same boundary as Phase 146 D-08
  (`.planning/milestones/**`, MILESTONES.md, RETROSPECTIVE.md, STATE-ARCHIVE.md).
- **D-10:** **The deploy-time check stays human** (success criterion 5): after the next Cloud Run
  deploy, manager login works and a roster photo upload lands in R2. It goes into UAT, since no
  test reaches the real bucket or the Cloud Run login.

### Claude's Discretion
- Whether D-01's check is jakarta `@Validated` constraints plus a custom placeholder check, or a
  compact constructor. Either way the failure message names the key.
- `UploadProperties`' package, and whether `app.upload.dir` also carries a record-level default of
  `uploads/photos`. A default lets the `ApplicationContextRunner` test, which loads no yml, still
  wire `LocalStorageService`. The yml keeps its line, so the key still has a reader.
- `@EnableConfigurationProperties({...})` on the consuming config classes vs
  `@ConfigurationPropertiesScan` on `FutboldApplication`. Choose whichever keeps
  `StorageConfigTest`'s runner simple.
- Whether an unresolved placeholder in an optional `viewer.*` field also fails. No yml produces
  one today, because base defaults are empty and prod sets none.
- Whether to add `spring-boot-configuration-processor`. It is not needed for this phase, so leaning
  no.
- `SecurityConfig` and `TestSecurityConfig` profiles (`!it` / `it`) stay as they are; the records
  must not break IT context startup, where `SecurityConfig` is absent.

### Folded Todos
- **Backend hygiene todo, part 1** (`.planning/todos/pending/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md`)
  is the source of CONF-04..07 and is already in scope by construction. Do **not** move it to
  `completed/` at this phase's close: parts 3–4 belong to Phase 148 (part 2 shipped in Phase 146).
  It closes when Phase 148 does.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` § "Phase 147: Config Binding": goal, five success criteria, and the
  proof note (env var mapping, `StorageConfigTest` runner change, the `app.team` grep).
- `.planning/REQUIREMENTS.md`: CONF-04, CONF-05, CONF-06, CONF-07, and the Out of Scope table
  (`@ServiceConnection`).
- `.planning/todos/pending/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md`
  § Part 1: original problem statement and solution sketch.

### Code being changed
- `backend/src/main/java/com/futbold/storage/StorageConfig.java`: five `@Value` R2 fields,
  `afterSingletonsInstantiated` D-02 check, `@Value` upload-dir parameter.
- `backend/src/main/java/com/futbold/config/SecurityConfig.java`: five `@Value` fields, the CORS
  split, and the viewer-only-when-both-set rule.
- `backend/src/main/java/com/futbold/config/WebConfig.java`: `@Value` upload dir and the
  `@Autowired` interceptor field.
- `backend/src/main/resources/application.yml`, `application-prod.yml`, `application-local.yml`:
  every key here is audited per D-07.
- `backend/src/test/java/com/futbold/storage/StorageConfigTest.java`: the runner-based test that
  moves to `app.r2.*`.
- `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java`: its `@TestPropertySource`
  keys must keep working unchanged.
- `backend/src/test/java/com/futbold/TestSecurityConfig.java` and
  `backend/src/test/resources/application.properties` / `application-it.properties`: the IT
  profile that replaces `SecurityConfig`.

### Docs touched
- `backend/README.md` lines 24–36: env var table. Drop the `APP_TEAM_*` rows. The R2 fallback
  paragraph names `app.upload.dir` and stays accurate.
- `.github/workflows/ci-cloudrun.yml:256` and `scripts/deploy-cloudrun.sh:144`: the `--set-secrets`
  lists. Unchanged, since the env var names do not change, but read them to confirm.

### Project rules
- `CLAUDE.md` § "Testing & Verification" → "Calibration": rules 1, 2(b) and 5 bound this phase
  (no new guards, and found defects get fixed).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `spring-boot-starter-validation` is already a dependency (pom line ~80), so `@Validated` records
  need no new dependency.
- `ApplicationContextRunner` in `StorageConfigTest` already isolates `StorageConfig`. Adding the
  records to the runner is the only wiring change.

### Established Patterns
- No `@ConfigurationProperties` exists anywhere in the backend yet. This phase sets the pattern,
  so keep it plain: Java records, constructor binding, kebab-case keys.
- Fail-fast at startup on misconfiguration is the established stance (D-02 R2 check, and prod
  no-default placeholders). D-01 and D-06 keep it.
- Spring Boot parent `3.5.16`.

### Integration Points
- `SecurityConfig` is `@Profile("!it")`. In ITs, `TestSecurityConfig` stands in, so the security
  records must bind or be skipped cleanly under the `it` profile.
- Cloud Run injects every value through `--set-secrets`, and `SPRING_PROFILES_ACTIVE=prod` loads
  `application-prod.yml` over `application.yml`.

</code_context>

<specifics>
## Specific Ideas

- The exact R2 error message is a contract:
  `Partial R2 configuration: all five R2_* env vars must be set together or none.`
- Short failure-mode register (rule 4: the phase takes no new untrusted input). (1) Missing prod
  secret boots silently: closed by D-01. (2) Prod with no R2 vars tries R2 with junk: closed by D-03.
  (3) Partial R2: unchanged message, D-06. (4) Viewer gains rights: unchanged rules, covered by
  `ViewerAuthorizationTest`.

</specifics>

<deferred>
## Deferred Ideas

- Making a half-set viewer (one of `VIEWER_USERNAME` / `VIEWER_PASSWORD`) fail startup: offered
  as a follow-up area and not taken up. It would be a behavior change, not hygiene.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` and
  `2026-11-05-make-repo-public-with-license.md` matched on generic keywords only (score 0.6). They
  are unrelated to config binding.

</deferred>

---

*Phase: 147-config-binding*
*Context gathered: 2026-12-13*
