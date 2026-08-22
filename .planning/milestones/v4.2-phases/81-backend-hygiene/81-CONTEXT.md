# Phase 81: Backend Hygiene - Context

**Gathered:** 2026-08-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Remove two latent traps in the backend test/entity layer:

1. A deprecated Spring test annotation (`@MockBean`) that Spring Boot 4 **removes** rather than
   deprecates further — on a Boot 4 bump the test source stops compiling and `test-backend` goes
   red, which gates `deploy` in both CI workflows.
2. Lombok `@Builder` silently discarding field initializers on `Player`, so what the source reads
   as (`active = true`, empty `positions`) is not what the builder produces (`false`, `null`).

Both are hygiene, not live bugs (see D-06/D-07 findings). The phase converts two point-in-time
fixes into two enforced standing properties.

**Not in this phase:** the Spring Boot 4 upgrade itself. This work deliberately lands on 3.4.3 so
"test API migrated" is a separately-verifiable green build, decoupled from any version bump.

</domain>

<decisions>
## Implementation Decisions

### @MockitoBean migration (BACK-02)

- **D-01:** The executor follows an ordered **fallback ladder**, not a single attempt. Rung 1:
  straight swap of both annotations plus the import change. Rung 2: if the `@WebMvcTest` context
  fails to load, supply the absent beans via `@TestConfiguration` within the slice. Rung 3:
  escalate to the operator. Each rung carries its own `<verify>`; the executor does not improvise
  past rung 2. **Rationale:** the risk is confirmed applicable, not hypothetical (see D-06), and a
  headless executor meeting an unanticipated context failure either stalls or invents an approach.
  — **Reversibility:** reversible — the ladder is plan text; rung 2 adds a test-only inner class.

- **D-02:** BACK-02's "no deprecated `@MockBean` or `@SpyBean` remains anywhere in the backend" is
  enforced as a **standing property** by a JUnit test in `backend/` that walks `src/` and fails on
  any occurrence. It lives beside the code it guards and runs in `test-backend` — the exact job
  BACK-02 names. **Rejected:** a bash assertion in `scripts/__tests__/`; that harness's charter is
  `scripts/*.sh` and CI wiring, and a Java-source scan there would additionally require a README
  subsection plus `[D-11]`/`[D-14]` coverage updates to stay self-consistent.
  — **Reversibility:** reversible — one new test file, no production code touched.

### @Builder.Default guards (BACK-03)

- **D-03:** The guard test asserts exactly three things, all with real teeth: `Player.active` is
  `true`, `Player.positions` is non-null and empty, and `PlayerMatchStat.positionMinutes` is
  non-null and empty. Remove the corresponding annotation and each assertion flips (`false` /
  `null` / `null`). **Rejected:** covering all five `@Builder` entities — `MatchEvent.ownGoal =
  false`, `TeamStanding.{played,won,drawn,lost,goalsFor,goalsAgainst} = 0` and
  `PlayerMatchPositionMinute.minutes = 0` all initialize to values identical to Java's primitive
  defaults, so assertions on them pass whether or not `@Builder.Default` is present. Those would be
  vacuous — the exact anti-pattern Phase 80 spent itself eliminating.
  — **Reversibility:** reversible.

- **D-04:** `PlayerMatchStat` gets **no entity change**. Success criterion 3 ("audited for the same
  defect and fixed if it was present") closes as *audited, already correct* — `positionMinutes` has
  carried `@Builder.Default` since the file was created (`bf91bf7`, phase 03-02). The audit's value
  is preserved as regression coverage via D-03 rather than as a bare note, so a correct-but-untested
  state cannot silently drift the way `Player` did.
  — **Reversibility:** reversible.

### Guard credibility

- **D-05:** Both new guards must be **teeth-proven** before the phase closes: apply-then-revert,
  observe the FAIL, restore, and record the observed failure output verbatim in the SUMMARY (never
  a predicted one). Additionally, D-02's scanner must assert it examined **at least one file**, so
  an empty or mis-rooted walk fails loudly instead of passing vacuously. **Rationale:** a teeth
  proof shows an assertion *can* fail; a non-vacuity guard shows it is actually examining something.
  These are different failure modes — a teeth proof run against a correct path would not reveal a
  later path breakage. Phase 80 shipped a guard that looked stronger than it was, caught only at
  `/gsd-validate-phase`.
  — **Reversibility:** reversible.

### Verified findings (not open questions)

- **D-06:** The `@MockitoBean` semantic risk **applies here**. The todo warned the bite would come
  "if `ViewerAuthorizationTest` mocks a bean absent from its slice." Both `@MockBean`s do exactly
  that by explicit design — `AuthenticationManager` (`:61`) because the SecurityConfig-provided bean
  needs `AuthenticationConfiguration`, unwired in the slice; `PlayerAccessTokenRepository` (`:69`)
  because it is a JPA repository absent from the web slice. `@MockBean` creates a bean definition
  when none exists; the Framework 6.2 bean-override API treats absent beans differently and that
  behavior shifted across 6.2.x point releases. **The exact semantics for this project's version
  were deliberately not asserted during discussion** — the planner/executor must establish them
  against the real build, not from recall. This is what D-01's ladder exists for.

- **D-07:** The todo's other flagged risk — reset behavior between test methods — is **moot here**.
  Neither mock is stubbed or verified anywhere across the file's 15 `@Test` methods (`grep` for
  `when(`/`given(`/`verify(`/`Mockito.` returns nothing); they exist purely so the context can load.
  There is no stubbing to reset. No verification effort should be spent on this.

- **D-08:** BACK-03 is **hygiene, not a live bug**. `Player.builder()` has exactly three call sites;
  the only production one (`PlayerService.java:40`) sets `.positions(parsePositions(...))` and
  `.active(true)` explicitly. The other two are in `AggregateStatsControllerIT.java:124,131`. The
  discarded defaults are never relied on today — which is precisely why this is easy to leave in
  place and trip over later.

### Claude's Discretion

- Test file placement and naming (e.g. a new `PlayerBuilderTest.java` vs folding into an existing
  file). No unit test currently covers `Player` — `PositionTest.java` is the only non-IT player test.
- How D-02's scanner walks the source tree (filesystem walk vs. a classpath/reflection approach),
  provided it satisfies D-05's non-vacuity requirement.
- Plan/wave decomposition. BACK-02 and BACK-03 touch disjoint files and have no ordering dependency.
- Whether the `@MockitoBean` migration lands as its own commit — the todo recommends it so a green
  build separates "test API migrated" from any later framework bump.

### Folded Todos

- **`2026-08-03-migrate-mockbean-to-mockitobean.md`** (`resolves_phase: 81`, area backend, match
  0.9) — deprecated `@MockBean` at `ViewerAuthorizationTest.java:7,61,69`; removed (not merely
  deprecated) in Boot 4, so it converts a version bump into a broken pipeline unless done first.
  Carries the exact import change and the semantic caveats now captured as D-06/D-07.
- **`2026-08-03-player-builder-default-annotations.md`** (`resolves_phase: 81`, area backend, match
  0.9) — Lombok discarding `Player.positions` / `Player.active` initializers. Carries the call-site
  audit now captured as D-08 and the "other four entities are fine" analysis behind D-03's
  vacuity rejection.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external ADRs or specs govern this phase — ROADMAP.md declares no `Canonical refs:` line for
Phase 81, and the requirements are fully captured in the decisions above. The references below are
in-repo sources of truth the planner and executor must not contradict.

### Phase scope
- `.planning/ROADMAP.md` § Phase 81 — goal and the three Success Criteria
- `.planning/REQUIREMENTS.md` — BACK-02 (`:82-84`), BACK-03 (`:86-89`)
- `.planning/todos/pending/2026-08-03-migrate-mockbean-to-mockitobean.md` — folded, see D-01/D-06
- `.planning/todos/pending/2026-08-03-player-builder-default-annotations.md` — folded, see D-03/D-08

### Subject files
- `backend/src/test/java/com/futbold/auth/ViewerAuthorizationTest.java` — the entire `@MockBean`
  surface (import `:7`, annotations `:61`, `:69`); read the comments at `:55-70`, they explain
  *why* each absent-slice bean is mocked and are the key input to D-01's ladder
- `backend/src/main/java/com/futbold/player/Player.java` — `@Builder` at `:11`, zero
  `@Builder.Default`; `positions` at `:28`, `active` at `:34`
- `backend/src/main/java/com/futbold/stats/PlayerMatchStat.java` — reference for the *correct*
  shape: five `@Builder.Default`, including `positionMinutes` at `:46-47`
- `backend/src/main/java/com/futbold/player/PlayerService.java:40` — the only production
  `Player.builder()` call site

### Project constraints
- `CLAUDE.md` § Testing & Verification — **`mvn --batch-mode verify`, not `mvn -B test`.** This pom
  has no Failsafe plugin, so a bare `test` runs `*Test.java` only and silently skips every
  `*IT.java`. `ViewerAuthorizationTest` is a `*Test`, so `test` would cover it — but `verify` is
  what CI runs and is the honest gate.
- `CLAUDE.md` § Canonical CRUD Pattern — entity/service conventions the guard test must not disturb

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/src/test/java/com/futbold/player/PositionTest.java` — the only existing non-IT player
  unit test; nearest analog for a lightweight `Player`-focused test with no Spring context
- `backend/src/test/java/com/futbold/TestSecurityConfig.java` — existing test-scoped configuration
  class; the nearest precedent if D-01's rung 2 needs a `@TestConfiguration`
- `PlayerMatchStat.java` — a working in-repo example of correct `@Builder.Default` usage to mirror

### Established Patterns
- **Enforced standing properties over point-in-time fixes.** Phase 80 established this repo-wide
  (`[D-07]` enumeration, `[D-11]` README coverage, `[D-13]` caller pinning). D-02 and D-05 apply the
  same discipline on the Java side.
- **Non-vacuity guards precede set assertions.** `ci-wiring.test.sh:122-139` (`SUITE_COUNT >= 1`)
  is the in-repo reference implementation of the property D-05 requires of D-02's scanner.
- **Observed, never transcribed.** Phase 80 repeatedly required numbers and failure output be
  established by running, not by copying a predicted value. D-05 carries that forward.
- 16 backend test files total; `*IT.java` classes are Testcontainers-backed and need Docker.

### Integration Points
- `test-backend` job in **both** `.github/workflows/ci-cloudrun.yml` and `ci-railway.yml` — gates
  `deploy` in both. Both new guards land in this job.
- No frontend surface. `gsd check ui-plan-gate 81` returns `frontend: false`; the frontend test gate
  in CLAUDE.md does not apply to this phase.

</code_context>

<specifics>
## Specific Ideas

- The `@MockitoBean` import is **not** a like-for-like package rename: it lives in **spring-test**
  (`org.springframework.test.context.bean.override.mockito`), not `spring-boot-test`. It is part of
  the general Framework bean-override mechanism rather than a Boot-specific one.
- Current version is Spring Boot **3.4.3**. `@MockitoBean` already exists here, which is exactly why
  the migration is independently verifiable now, before any version moves.
- Success criterion 3 will close as a **no-op on the entity**. Anyone reviewing this phase should
  expect zero diff in `PlayerMatchStat.java` and should not read that as the audit being skipped —
  D-03's assertion is the evidence it was performed.

</specifics>

<deferred>
## Deferred Ideas

- **The Spring Boot 4 upgrade itself.** Explicitly out of scope. The folded todo lists what a Boot 4
  pass will want to check — Java baseline, Flyway/Testcontainers/Hibernate versions moving with the
  Boot parent, and `SecurityConfig`/`TestSecurityConfig` (the `@Profile("it")` split and the
  `PasswordEncoderFactories` + `{noop}` arrangement). None of that is asserted or attempted here.

### Reviewed Todos (not folded)

- **`2026-08-08-new-test-suites-missing-exec-bit.md`** (ci, 0.6) — resolved by Phase 80 D-12, which
  normalized both suites to mode `100755` in the git index. Appears stale; candidate for closing.
- **`2026-07-29-...-wire-suites-into-ci.md`** (ci, 0.6) — resolved by Phase 80 plan 01, which wired
  every on-disk suite into both workflows. Appears stale; candidate for closing.
- **`...-backend-origin-BACKEND_URL-vs-VITE_API_URL.md`** (ops, 0.6) — resolved by Phase 80 D-13,
  the fail-closed backend-origin gate. Appears stale; candidate for closing.
- **Three gsd-core 1.9.1 defects** (tooling, 0.6) — this is Phase 83's entire scope.
- **`2026-07-29-standings-inline-edit-missing-canwrite-gate.md`** (frontend, 0.2) — this is Phase
  82's scope.

*Note: the three "appears stale" items above were assessed against Phase 80's shipped work during
this discussion but not verified exhaustively. Worth a cleanup pass before milestone close.*

</deferred>

---

*Phase: 81-backend-hygiene*
*Context gathered: 2026-08-15*
