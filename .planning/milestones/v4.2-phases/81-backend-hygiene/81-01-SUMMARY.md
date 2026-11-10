---
phase: 81-backend-hygiene
plan: 01
subsystem: testing
tags: [spring-boot, spring-test, mockito, junit5, assertj, ci]

# Dependency graph
requires:
  - phase: 80-ci-test-coverage-and-documentation
    provides: test-backend job wired into both CI workflows (ci-cloudrun.yml, ci-railway.yml)
provides:
  - ViewerAuthorizationTest migrated off the deprecated Spring Boot mock-bean annotation
  - Standing-property scanner (NoDeprecatedMockAnnotationsTest) enforcing zero deprecated
    mock-bean/spy-bean annotations anywhere in backend/src, running in test-backend
affects: [81-02-backend-hygiene, future spring-boot-4-upgrade]

actuals:
  tokens: 1962
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Runtime-assembled forbidden-token lists for self-scanning tests (avoids the scanner
      permanently self-failing on its own literal source)"
    - "Non-vacuity-before-absence assertion ordering in filesystem-walk guard tests"

key-files:
  created:
    - backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java
  modified:
    - backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java

key-decisions:
  - "D-01 rung 1 (straight annotation+import swap) succeeded on the first attempt — no
    @TestConfiguration fallback needed. Both AuthenticationManager and
    PlayerAccessTokenRepository, though absent from the @WebMvcTest slice, were mocked
    cleanly by @MockitoBean under Spring Boot 3.4.3 / Spring Framework 6.2."
  - "Teeth proof used a fully-qualified inline annotation reference
    (@org.springframework.boot.test.mock.mockito.MockBean) instead of re-adding the old
    import, so the reintroduction compiled cleanly with zero import changes while still
    tripping the scanner's deprecated-package token."

patterns-established:
  - "Pattern 1: Source-tree hygiene scanners live in com.futbold.hygiene, are plain JUnit 5
    + AssertJ with zero Spring context, and follow the non-vacuity-then-absence assertion
    order established here."

requirements-completed: [BACK-02]

coverage:
  - id: D1
    description: "ViewerAuthorizationTest migrated to @MockitoBean (spring-test), no
      deprecated org.springframework.boot.test.mock.mockito import remains, and all 14
      existing @Test methods still pass against the real SecurityConfig"
    requirement: "BACK-02"
    verification:
      - kind: unit
        ref: "mvn --batch-mode test -Dtest=ViewerAuthorizationTest (Tests run: 14, Failures: 0)"
        status: pass
      - kind: unit
        ref: "mvn --batch-mode verify (55 tests total, 0 failures, pom.xml unchanged)"
        status: pass
    human_judgment: false
  - id: D2
    description: "NoDeprecatedMockAnnotationsTest enforces zero deprecated Spring mock
      annotations across backend/src as a standing property in test-backend, proven
      non-vacuous (examines >=1 file, spans both src/main and src/test) and teeth-proven
      via observed apply-then-revert FAIL"
    requirement: "BACK-02"
    verification:
      - kind: unit
        ref: "mvn --batch-mode test -Dtest=NoDeprecatedMockAnnotationsTest (Tests run: 2, Failures: 0)"
        status: pass
      - kind: unit
        ref: "Teeth proof: reintroduced token at ViewerAuthorizationTest.java:61, observed
          FAIL naming the exact path/line/token, reverted, git diff --exit-code clean,
          suite green again"
        status: pass
    human_judgment: false

duration: 13min
completed: 2026-08-15
status: complete
---

# Phase 81 Plan 01: Migrate @MockBean to @MockitoBean Summary

**ViewerAuthorizationTest migrated to spring-test's `@MockitoBean` via D-01 rung 1 (no fallback
needed), locked in as a standing property by a new exclusion-free, teeth-proven source-tree
scanner (`NoDeprecatedMockAnnotationsTest`) that runs in `test-backend`.**

## Performance

- **Duration:** ~13 min
- **Started:** 2026-08-15T17:05:00+02:00 (approx, first `mvn` invocation)
- **Completed:** 2026-08-15T17:09:38+02:00 (Task 2 commit)
- **Tasks:** 2
- **Files modified:** 2 (1 modified, 1 created)

## Accomplishments
- `ViewerAuthorizationTest` no longer depends on `org.springframework.boot.test.mock.mockito.MockBean`
  (removed outright in Spring Boot 4); it now uses `org.springframework.test.context.bean.override.mockito.MockitoBean`.
- D-06's open question is resolved by observation, not recall: under Spring Boot 3.4.3, `@MockitoBean`
  handled both slice-absent beans (`AuthenticationManager`, `PlayerAccessTokenRepository`) with no
  context-load issue — rung 1 of the D-01 ladder was sufficient.
- New `com.futbold.hygiene.NoDeprecatedMockAnnotationsTest` converts this fix into a standing property:
  it walks all of `backend/src` (zero exclusions, `Files.walk`) and fails loudly if either deprecated
  annotation or the deprecated import package reappears anywhere.
- The scanner is proven non-vacuous (must examine ≥1 file before asserting absence) and proven to span
  both `src/main` and `src/test` (asserts its own file and `Player.java` are both in the examined set).
- Teeth-proven via a real, observed apply-then-revert cycle (see below) — not a predicted failure.

## Rung Reached (D-01 / D-06)

**Rung 1 (straight swap) succeeded on the first attempt.** No `@TestConfiguration` fallback (rung 2)
was needed. The `@WebMvcTest(AuthController.class)` slice context loaded cleanly with `@MockitoBean`
supplying both `AuthenticationManager` and `PlayerAccessTokenRepository`, even though both beans are
absent from the slice by design. Observed via:

```
$ cd backend && mvn --batch-mode test -Dtest=ViewerAuthorizationTest
...
[INFO] Running com.futbold.auth.ViewerAuthorizationTest
[INFO] Tests run: 14, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 1.900 s -- in com.futbold.auth.ViewerAuthorizationTest
[INFO] Tests run: 14, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

(Note: the plan's frontmatter references "15 `@Test` methods" — this counts a `grep -c '@Test'` match
that also catches the `@TestPropertySource` annotation, which starts with the substring `@Test`. The
file has 14 real `@Test`-annotated methods; all 14 pass, consistent with 0 methods lost or weakened.)

## Observed `Running ...` List — `mvn --batch-mode verify`

Captured on the fully restored tree, after both tasks:

```
[INFO] Running com.futbold.playerview.PlayerViewInterceptorTest
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.auth.ViewerAuthorizationTest
[INFO] Tests run: 14, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.hygiene.NoDeprecatedMockAnnotationsTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.storage.R2StorageServiceTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.storage.LocalStorageServiceTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.storage.StorageConfigTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.storage.StorageServiceContractTest
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.csvimport.CsvParserTest
[INFO] Tests run: 21, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.futbold.player.PositionTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
[INFO] Tests run: 55, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
```

**Finding (flagged, not fixed — out of scope per plan):** zero `*IT.java` classes appear in this list.
This confirms the orchestrator-verified fact that `mvn --batch-mode verify` on this pom runs only
`*Test.java` classes (no Failsafe plugin bound to the lifecycle). CI's "Run backend unit + Testcontainers
ITs" step name overstates what actually executes. This is Phase 80/pre-existing territory, not addressed
here per the plan's explicit scope boundary.

## D-05 Teeth Proof — Observed FAIL Output (verbatim)

Reintroduced the deprecated token at `ViewerAuthorizationTest.java:61` using a fully-qualified inline
annotation reference (`@org.springframework.boot.test.mock.mockito.MockBean`) — this required zero
import changes and compiled cleanly, while still containing the scanner's forbidden package-import
token on that line:

```
$ cd backend && mvn --batch-mode test -Dtest=NoDeprecatedMockAnnotationsTest

[WARNING] .../ViewerAuthorizationTest.java:[61,48] org.springframework.boot.test.mock.mockito.MockBean
  in org.springframework.boot.test.mock.mockito has been deprecated and marked for removal
[INFO] Running com.futbold.hygiene.NoDeprecatedMockAnnotationsTest
[ERROR] Tests run: 2, Failures: 1, Errors: 0, Skipped: 0, Time elapsed: 0.081 s <<< FAILURE! -- in com.futbold.hygiene.NoDeprecatedMockAnnotationsTest
[ERROR] com.futbold.hygiene.NoDeprecatedMockAnnotationsTest.noDeprecatedSpringMockAnnotations_anywhereInBackendSource -- Time elapsed: 0.031 s <<< FAILURE!
java.lang.AssertionError:
[backend/src must contain no deprecated Spring mock-bean/spy-bean test annotations or the deprecated mock package import]
Expecting empty but was: ["test/java/com/futbold/auth/ViewerAuthorizationTest.java:61 -> org.springframework.boot.test.mock.mockito"]
	at com.futbold.hygiene.NoDeprecatedMockAnnotationsTest.noDeprecatedSpringMockAnnotations_anywhereInBackendSource(NoDeprecatedMockAnnotationsTest.java:75)

[ERROR] Tests run: 2, Failures: 1, Errors: 0, Skipped: 0
[INFO] BUILD FAILURE
```

After capturing this, the annotation was reverted to `@MockitoBean`. `git diff --exit-code
backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` confirmed the revert was
byte-clean, and `mvn --batch-mode test -Dtest=NoDeprecatedMockAnnotationsTest` re-confirmed green
(`Tests run: 2, Failures: 0`).

## Task Commits

Each task was committed atomically:

1. **Task 1: Migrate ViewerAuthorizationTest to `@MockitoBean` via the D-01 ladder** - `de6409e` (feat)
2. **Task 2: Add the exclusion-free source-tree scanner and teeth-prove it** - `4da4d54` (test)

_Note: Task 2 carries `tdd="true"` but the deliverable is itself a test artifact (a repo-wide
invariant scanner), not application code guarded by a test. There is no natural pre-write RED state —
the scanner passes immediately once written, since Task 1 already left the source clean. The plan's
own `<action>` text explicitly places the teeth proof (the RED-equivalent evidence) AFTER the initial
green, which is what was followed here: write → green → apply-then-revert teeth proof → confirm green
again. A single `test(...)` commit was used rather than a forced two-commit RED/GREEN split, since no
separate "minimal implementation" step exists to gate._

## Files Created/Modified
- `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` — import + 2 annotation sites
  swapped from `@MockBean` (spring-boot-test) to `@MockitoBean` (spring-test); no other change; all
  14 `@Test` methods, doc comments, and slice configuration byte-identical otherwise
- `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java` (new, 126 lines) —
  exclusion-free source-tree scanner enforcing D-02's standing property

## Decisions Made
- **D-01 rung reached: 1.** Straight swap sufficed; no `@TestConfiguration` was needed. This resolves
  D-06's flagged open question for this codebase's Spring Boot 3.4.3 / Framework 6.2 pairing: absent
  beans in a `@WebMvcTest` slice are handled by `@MockitoBean` the same way `@MockBean` handled them.
- **D-07 honored:** no verification effort spent on mock reset behavior; neither mocked bean is stubbed
  or verified anywhere in the file (confirmed unchanged from pre-migration).
- **Teeth-proof technique:** used a fully-qualified inline annotation reference rather than re-adding
  the deprecated import, so the reintroduction step required zero import edits and stayed narrowly
  scoped to a single line, matching the plan's "annotation only" instruction while remaining compilable.

## Deviations from Plan

None — plan executed exactly as written. Both D-01 ladder rungs behaved as anticipated (rung 1
sufficient), and all `<acceptance_criteria>` / `<verify>` blocks for both tasks passed on first
execution with no auto-fixes required.

## Issues Encountered

None. The one open question flagged in the plan (`<flagged_assumptions>` #2 — whether `*IT.java`
classes actually run under `mvn --batch-mode verify`) was resolved by direct observation: they do
not. This is recorded above as a finding, per the plan's explicit instruction that it is not a defect
this phase fixes.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- BACK-02 is closed: zero deprecated Spring mock annotations anywhere in `backend/src`, enforced by a
  standing-property test in `test-backend` (gates `deploy` in both CI workflows).
- Backend source tree is now safe to eventually bump to Spring Boot 4 with respect to this specific
  API surface — a change that will no longer break the test-source compile on this axis. (The Boot 4
  upgrade itself remains explicitly out of scope for this phase.)
- Plan 02 of this phase (BACK-03, `@Builder.Default` on `Player.java`) touches disjoint files
  (`Player.java`, a new `Player`-focused unit test) with no ordering dependency on this plan.

---
*Phase: 81-backend-hygiene*
*Completed: 2026-08-15*

## Self-Check: PASSED

- FOUND: backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java
- FOUND: backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java
- FOUND: .planning/phases/81-backend-hygiene/81-01-SUMMARY.md
- FOUND commit: de6409e
- FOUND commit: 4da4d54
