# Futbold — Project Guidelines

## Stack

- **Backend:** Spring Boot 3, Spring Data JPA, Flyway, Postgres 16
- **Frontend:** React 19, Vite, TanStack Query v5, TanStack Table v8, React Hook Form v5, Zod v4, shadcn/ui (new-york style, slate base), Tailwind v4
- **Dev DB:** Homebrew postgresql@16 — Docker Desktop IS installed; `docker-compose.yml` usable locally and in CI/prod

## Package Structure

Backend follows `com.futbold.<feature>/` per feature slice (e.g. `player/`, `tournament/`, `match/`).
Frontend features live in `frontend/src/features/<feature>/`.

## Testing & Verification

### Calibration — read before adding any test, guard, or hardening round

**This project has one developer and one manager user.** Test and guard work must be sized to that
reality. These rules OVERRIDE any generic instinct toward exhaustiveness, and they bound *meta*-work
(guards, guards-on-guards, hardening rounds) — they do NOT loosen the application test suites
described below, which still gate as written.

Why this exists: Phase 84 (v4.3) ran 17 plans and four adversarial rounds. Every bypass closed after
round 2 required *deliberately editing `backend/pom.xml` or a workflow file to defeat your own deploy
gate*. That is not a threat model for this project — it treats the repo owner as the attacker.

1. **Guard against accidents and regressions, never against sabotage by the repo owner.** If the only
   way to trip a proposed check is a deliberate edit by the one person holding commit rights, that is
   a decision, not a threat — do not build the check. Test: *could this happen by mistake, in a hurry,
   or via a dependency bump?* If no, stop.
2. **One gap-closure round per phase, then stop.** Adversarial review is unbounded by construction —
   a motivated reviewer can always find one more spelling, so "the last review found something" is
   never a stopping condition. After the first gap-closure round, remaining findings are recorded as
   NAMED RESIDUALS and the phase closes. A second round needs a specific reason the user approves.
3. **Proportionality ceiling — a guard may not outgrow what it guards.** Compare with `wc -l` before
   extending a test file. `scripts/__tests__/` is 6,019 lines against a 4,451-line backend, and
   `failsafe-binding.test.sh` alone is 2,264 lines guarding a plugin binding and a `needs:` array.
   Both are already past this ceiling and must not grow; prefer deleting a rule to adding one.
4. **Threat registers scale to the app.** 110 STRIDE entries for a youth-soccer roster app is theatre.
   Where a phase takes no untrusted external input, a short register of realistic failure modes is
   sufficient — say so explicitly rather than enumerating for completeness.
5. **Don't build a checker for the checker.** A test that runs in CI and fails loudly beats a static
   guard asserting the CI config is shaped correctly. Each layer of indirection must earn itself.

**When these rules conflict with a plan already written, the rules win** — say so and cut the plan
down rather than executing it as scoped.


- **Frontend test gate — run it, don't assume it ran.** Any plan/phase that touches `frontend/` MUST run `cd frontend && npm run lint && npm run test` (and `npm run build` for the type-check) as part of its verification, and MUST NOT mark the plan/phase complete while that suite is red. The unit suite is `vitest run` (one-shot, non-watch).
- **Why this is a manual rule:** CI's `test-frontend` job gates **both** deploys — the primary `Cloud Run CI/CD` workflow and the secondary manual `Railway CI/CD` workflow — on this exact suite (type-check → lint → unit tests). Both workflows carry an identical `test-backend` / `test-frontend` / `test-scripts` job set, and both gate `deploy` on all three. GSD's automatic post-merge test gate does **not** run on this monorepo — the repo root has no `package.json`/`Makefile` to sniff, and the gate's `timeout`-wrapped command also fails on this macOS box (no `timeout` binary). So a green local milestone can still push a red test to CI (this happened once: a stale Phase 44 queryKey seed broke `PlayerTradingCard.test.tsx` and was only caught in CI). The executor/verifier must run the frontend suite explicitly.
- **Backend tests:** `cd backend && mvn -B test` runs `*Test.java` only — the fast, unit-only
  subset, no Docker needed. CI's `test-backend` job in both workflows runs the superset
  `mvn --batch-mode verify` (see below), which additionally executes the seven `*IT.java`
  Testcontainers integration tests. Run `mvn -B test` locally when backend code changes; on its own
  it proves nothing about IT-backed behavior.
- **`*IT.java` classes now run in CI — Failsafe is bound, and the guard's coverage is stated below
  as what has been observed, not as a blanket guarantee.** Corrected 2026-08-26 (this previously
  warned the opposite: that no `*IT.java` class ran in CI and that `mvn verify` did not run them
  either — true from 2026-08-17 until Phase 84 closed it). `backend/pom.xml` now binds the Failsafe
  plugin to both the `integration-test` and `verify` goals with `failIfNoTests=true`, so a `verify`
  matching zero ITs fails the build instead of reporting a silent green. `mvn --batch-mode verify` —
  the exact command both `test-backend` jobs run — now executes all seven ITs and fails the deploy
  gate when one fails. **Proven on a real cold GitHub runner, not only locally:** Railway CI/CD run
  [32923081416](https://github.com/jaimegag/futbold/actions/runs/32923081416) (2026-08-26) —
  `test-backend` passed in 108s (maven step alone 97s), all seven `Running com.futbold...IT` lines
  present in the log, final summary `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0`,
  `BUILD SUCCESS`. **Provenance caveat, refreshed at 84-17:** that run executed commit `9d0f41c` —
  the tree as it stood BEFORE every gap-closure round below (round 3, 84-09 through 84-13, the D-08
  parser migration; and round 4, 84-14 through 84-17, the property-closure round). None of the
  parser migration, the bypass corpus, the classifier correction, the round-4 whole-body/env-closure/
  pom-keyset properties, or this file's own round-4 rewrite has ever executed on a cold runner; the
  cold proof covers only the goal-binding + `failIfNoTests` change itself, not any guard rewrite that
  came after it (this note applies equally to the D-01/D-02 timing citation further down, which
  reuses the same run — though that specific conclusion is about the backend build's own runtime,
  which none of the guard-only 84-09..84-17 changes touched).
  - **Current by-name state, all GREEN, zero quarantined** (as of the run above): `MatchControllerIT`,
    `PlayerControllerIT`, `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`,
    `AggregateStatsControllerIT`, `TournamentControllerIT`, `V13BackfillMigrationIT`. The D-03
    quarantine policy (three-part: `@Disabled` with a specific written reason, a filed todo, CI-log
    visibility) stays in force for any future regression. `ledger_offenders()` in
    `scripts/__tests__/failsafe-binding.test.sh` matches `@Disabled` by annotation SHAPE, not one
    literal spelling (WR-04) — the short form and the fully-qualified
    `@org.junit.jupiter.api.Disabled` form both count as a candidate, while a `@DisabledOnOs`
    platform condition and a `//`-commented mention do not. Before this fix the fully-qualified form
    was invisible to the ledger entirely (`candidates=0 offenders=0` on a real, legal quarantine);
    verified fixed in an isolated before/after call and via a fixture harness of seven cases,
    reverting the shape-match back to the single literal spelling reddens five named assertions
    (`.planning/phases/84-failsafe-binding-it-quarantine/84-12-SUMMARY.md`, `Results: 23 passed,
    5 failed` mutated / `28 passed, 0 failed` reverted). Zero ITs are actually `@Disabled` on the
    live tree, so the live check's own PASS line states explicitly that it evaluated 0 candidates
    rather than reading as an unqualified proven pass.
  - **The guard reaches its verdict by PARSING `backend/pom.xml` and both workflow files with
    mikefarah `yq` v4 — never by matching their text (D-08).** This replaced an enumerated
    shape-by-shape catch list after three consecutive verification rounds each closed the one
    reproduced bypass and left an adjacent spelling of the SAME shape open — a relocation defeated
    by a trailing XML comment on the boundary tag, a `mvn verify ... || true` defeating a
    head-anchored command match (`.planning/phases/84-failsafe-binding-it-quarantine/84-REVIEW-GAPS.md`
    CR-02/CR-03 have the specific reproductions). Every pom and workflow rule is now a query against
    a parsed document rather than a line/regex match
    (`.planning/phases/84-failsafe-binding-it-quarantine/84-10-SUMMARY.md`, `Results: 19 passed,
    0 failed`).
  - **The `[self] D-08` assertion is narrower than it once claimed to be — read what follows, not
    the phrase "cannot be silently reintroduced" if you see it cited anywhere older than this
    entry.** The suite ships one assertion (`[self]` in its output) that counts text-matching-utility
    invocations against the LITERAL, braced `${POM}`/`${WF}`/`${CI_CLOUDRUN}`/`${CI_RAILWAY}`
    spelling on the same line as `grep`/`awk`/`sed`, over a comment-stripped view of the suite's own
    source, and requires zero. That is a NAME-SHAPED check: it catches a verbatim reintroduction of
    the deleted line/regex extractors. It does **not** catch the same technique reached through a
    different spelling — five of eight tested reintroduction spellings pass it unnoticed, including
    an unquoted variable, an unbraced variable, a local alias, a variable holding the file's
    contents, and a bare literal path (`.planning/phases/84-failsafe-binding-it-quarantine/
    84-REVIEW-GAPS2.md` WR-04, re-observed live in `84-17-SUMMARY.md`). The durable guarantee against
    the category is `BYPASS_CORPUS`/`HEALTHY_CORPUS` below — which locks every spelling this suite
    has actually needed to defeat by calling the shipped verdict functions directly — not this
    assertion, which only ever certifies the one literal shape it names. Three call sites in this
    suite legitimately text-match the live pom/workflow files by design (`line_containing()`,
    `pom_failsafe_bounds()`, `wf_step_bounds()`) — they derive corpus fixtures, they never decide a
    verdict, and they reach the files through generic parameter names rather than the four braced
    spellings the assertion checks, which is why the assertion passes without contradicting their
    existence.
  - **What is proven is a corpus, not a shape list — and the corpus is the designated extension
    point.** `BYPASS_CORPUS` (48 named ids) and `HEALTHY_CORPUS` (16 named ids) run every named
    spelling against the SAME shipped `pom_binding_offenders()`/`workflow_gate_offenders()` the live
    check calls, each fixture derived from the live pom/workflow files by textual mutation into a
    `mktemp` directory, never committed
    (`.planning/phases/84-failsafe-binding-it-quarantine/84-16-SUMMARY.md`, observed
    `Results: 30 passed, 0 failed` with both corpus non-vacuity floors at 48/16, confirmed live again
    in `84-17-SUMMARY.md`). Every bypass id independently produces at least one offender and every
    healthy id produces zero, both directions proven non-vacuous by temporarily stubbing the two
    functions to a constant output
    (`.planning/phases/84-failsafe-binding-it-quarantine/84-11-SUMMARY.md`, `Results: 22 passed,
    1 failed` in each stubbed direction naming every leaked/reddened id, `23 passed, 0 failed`
    after each revert). A mutation that silently does nothing (a moved text anchor degrading to a
    byte-identical fixture) is caught in its own named check on both corpus sides, distinct from a
    leaked or reddened id
    (`.planning/phases/84-failsafe-binding-it-quarantine/84-14-SUMMARY.md`, `Results: 29 passed,
    1 failed` with the inert id named, `30 passed, 0 failed` reverted). The relocation shape
    specifically — the one this section previously named as a single closed shape — is covered by
    three named spellings, not one: `pom-relocate-bare`, `pom-relocate-trailing-comment`,
    `pom-relocate-multiline-comment` (a fourth, `pom-relocate-into-profile`, is also in the corpus
    though outside the plan's nine mandatory ids). **When a new way to silently un-gate the ITs is
    discovered, add it to `BYPASS_CORPUS` as one array entry plus one `apply_bypass_mutation()`
    case — never a new grep pattern, and never another verification round.**
  - **Round 4 (D-09, 84-14/84-15/84-16) closed three more property gaps — each is a PROPERTY with a
    stated boundary, not a completeness claim about the surface it touches:**
    - *The deploy job's dependency graph is a closed set, not a named list.* `WF-DEPLOY-NEEDS-CLOSED`
      asserts the deploy job's `needs:` array, as a set, equals every other job key in the workflow
      file; `WF-DEPLOY-UNCONDITIONAL` forbids the deploy job any `if:` key at all. The second rule is
      complete only in company with the first — it is the set-equality rule that leaves no
      intermediate gating job whose condition could launder a failure through, so a legitimate
      condition (a branch filter, say) now requires a deliberate allowance
      (`.planning/phases/84-failsafe-binding-it-quarantine/84-14-SUMMARY.md`: RED-on-mutation
      against `test-backend` dropped from `deploy.needs`, an unnamed job added but not wired in, an
      always-shaped and a status-check-alternation deploy condition — none named in the plan or the
      review; `Results: 30 passed, 0 failed`).
    - *The maven step's shell program, its own env, and the two nodes that cascade into it are
      closed properties.* `WF-RUN-BODY` requires the comment-stripped, per-line-trimmed `run:` body
      to equal exactly the pinned allowed program, subsuming three deleted per-fact rules.
      `WF-ENV-CLOSED` closes the step's own env key set; `WF-ENV-CASCADE-CLOSED` closes the
      `test-backend` job's own env node and the workflow's top-level env node to zero keys, PLUS
      requires the job declare no `container` node at all — the precondition under which those two
      nodes are the complete cascade, asserted rather than assumed
      (`.planning/phases/84-failsafe-binding-it-quarantine/84-15-SUMMARY.md`: RED-on-mutation
      against a trailing `exit 0`, `set +e`, an ERR trap, a commented-out pipefail line, an unnamed
      env key, `MAVEN_OPTS` heap-setting, job- and workflow-level cascade keys, map- and string-form
      `container` nodes; `Results: 30 passed, 0 failed`). **This cascade claim is scoped, not
      exhaustive — see the residuals list below for `container.env` and image-baked `ENV`, which the
      rule reaches (by forbidding `container` outright) rather than reads.**
    - *The Failsafe element's key sets are closed at all three levels.* `POM-PLUGIN-KEYSET` /
      `POM-CONFIG-KEYSET` / `POM-EXEC-KEYSET` / `POM-EXECUTION-KEYSET` close the `<plugin>` element,
      its `<configuration>` node, and its single `<execution>` to named allow-sets; `POM-SKIP-PROPERTY`
      is a whole-document SHAPE rule (not a closed set) catching a skip knob reached through a maven
      property or a different plugin element — the boundary is that it is open against a skip
      mechanism whose key name lacks the token, an accepted residual because `POM-CONFIG-KEYSET`
      already covers the Failsafe node exhaustively
      (`.planning/phases/84-failsafe-binding-it-quarantine/84-16-SUMMARY.md`: RED-on-mutation against
      a `<skip>`/`<testFailureIgnore>` knob in the Failsafe configuration, an `argLine`/`inherited`
      parameter named nowhere in this suite, a `failsafe.skip` maven property, a `skip` knob on a
      different plugin; `Results: 30 passed, 0 failed`).
  - **Round-4 residuals — named as decisions, not oversights (D-09 funded this round for CR-01,
    CR-03, CR-05 specifically; closing the items below was outside that scope).** Each of the
    following was found and deliberately left open rather than silently dropped:
    1. *WR-07's second `<execution>` case.* Two `<execution>` siblings parse as one key with a
       sequence value, which `POM-EXEC-KEYSET`'s closed set cannot see by construction. It produces
       a wrong diagnosis (`POM-GOAL-IT`/`POM-GOAL-VERIFY` firing on goals that are actually bound)
       and a raw `yq` error on stderr — but it **fails closed** (a non-zero offender count), never a
       false pass, so this is a diagnosis defect, not a bypass
       (`.planning/phases/84-failsafe-binding-it-quarantine/84-16-SUMMARY.md`).
    2. *WR-10's hard parser major-version pin.* `require_parser()` accepts only `version v4.` with
       no escape hatch — a future mikefarah `yq` v5 (a `brew upgrade`, or a GitHub runner image
       refresh) turns this suite into `exit 1` in every environment, blocking both deploy workflows,
       before any corpus assertion runs. Not fixed this round.
    3. *The self-discipline rule's structural half.* Restricting `[self] D-08` to the verdict
       functions' own line ranges (so a broader pattern could ignore the legitimate fixture-derivation
       call sites) was explicitly not attempted this round — a broader pattern would red on
       `line_containing()`/`pom_failsafe_bounds()`/`wf_step_bounds()`, the false-RED this suite's own
       threat model treats as its own outage.
    4. *IN-01, a near-subsumed classifier log pattern.* `InternalServerErrorException: Status 500` in
       `scripts/ci-classify-backend-failure.sh` is nearly always matched by the adjacent
       `dockerjava\.api\.exception` alternative on the same captured line; it only earns its keep on a
       truncated, package-prefix-stripped stack. Cosmetic — not fixed this round.
    5. *IN-02, a mislabelled count.* The classifier's `INFRA_HITS`/`ASSERT_HITS` counters are
       matching-*line* counts (`grep -cE`), reported in its step-summary evidence as "signature
       matches" — harmless to the verdict (only `> 0` is tested), mildly misleading in the reported
       number. Cosmetic — not fixed this round.
    6. *A third-party GitHub Action's own `$GITHUB_ENV` write.* `WF-ENV-INJECTION` (84-15) catches a
       step IN THIS WORKFLOW writing into `$GITHUB_ENV`. It cannot catch a variable a third-party
       Action exports into the job's environment from inside the Action itself, with nothing in the
       workflow document naming it — no rule over the parsed document can see code that never appears
       in that document. Not closable from the document at all; any rule claiming to cover it would be
       the overclaim this plan exists to delete.
    7. *The cascade surface beyond `WF-ENV-CASCADE-CLOSED`'s scope.* That rule (84-15) closes the
       `test-backend` job's own env node and the workflow's top-level env node to zero keys, and
       asserts the job declares no `container` node — the precondition under which those two nodes are
       the complete cascade while the job runs directly on the runner. `container.env` — a documented
       GitHub Actions node whose values cascade into every step of a containerised job exactly as
       job-level env does — is reached by that assertion (containerising the job reds the guard)
       rather than read as a fourth closed node; closing it properly would mean parsing
       `container.env`'s own key set the same way. An image's own baked-in `ENV` would remain open even
       then, since it is not in the workflow document at all. **No claim here or anywhere in this file
       asserts GitHub's environment-variable cascade surface has been enumerated beyond what the rule
       reads.** This entry exists because an earlier draft of the 84-15 plan asserted the two env nodes
       were the complete set of declaration sites, and the round-4 re-check falsified that from
       GitHub's own environment-precedence documentation before it shipped — the same overclaim this
       file has now shipped three times in earlier rounds, caught one round earlier this time because
       it was caught in a plan instead of in a shipped file.
  - **The classifier's INFRASTRUCTURE-vs-TEST-FAILURE discrimination is proven against real
    captured Testcontainers logs, in both directions — not fixtures alone.** A first pass
    (`84-07-SUMMARY.md`, `Results: 21 passed, 0 failed`) closed one direction (a pure-infrastructure
    log reaching `INFRASTRUCTURE` instead of always `MIXED`), but its own `INFRA_PATTERN` matched
    two routine `DockerClientProviderStrategy`/`RyukResourceReaper` logger-name lines that a real,
    healthy run emits unconditionally — so a genuine regression appended to that same healthy
    capture classified `MIXED`/`INFRASTRUCTURE` instead of `TEST FAILURE` on every real log, the
    exact inversion `84-REVIEW-GAPS.md` CR-01 reproduced against a real captured
    `mvn -B test -Dtest=V13BackfillMigrationIT` log. **Fixed and proven on real captures in both
    directions** (`.planning/phases/84-failsafe-binding-it-quarantine/84-12-SUMMARY.md`): the same
    genuinely healthy capture (`BUILD SUCCESS`) now yields `UNKNOWN`; that capture with a genuine
    assertion failure appended yields `TEST FAILURE`; a genuinely thrown exception
    (`Failures: 0, Errors: 1`, no assertion token) also yields `TEST FAILURE` (WR-05, via a
    stack-frame anchor rather than a class-name mention, since the class name appears on both sides
    of a real infrastructure failure too); and an independently, non-destructively forced real
    infrastructure failure (`TESTCONTAINERS_RYUK_CONTAINER_IMAGE` pointed at a nonexistent tag — a
    genuine Docker 404, not a hand-written string) still yields `INFRASTRUCTURE`. The fixture suite
    now carries `TC_PREAMBLE` — the same two routine INFO lines, copied verbatim from the real
    capture — on every assertion-side fixture, which is what makes it structurally capable of
    observing this class of regression at all (WR-07): reverting the pattern fix reddens four named
    fixtures (`Results: 19 passed, 4 failed` mutated / `23 passed, 0 failed` reverted). **Evidence
    standard going forward: a real captured log, not a hand-written fixture** — the prior asymmetry
    (infrastructure-side fixtures carried real preamble lines, assertion-side fixtures did not) is
    exactly what let CR-01 ship undetected.
  - **Two things this guard structurally cannot cover — stated explicitly, not left as an unstated
    residual:**
    1. A developer running `mvn verify` locally with a test-skipping flag still gets `BUILD SUCCESS`
       with zero ITs executed: the flag short-circuits Failsafe before it scans, so `failIfNoTests`
       never fires (`84-REVIEW.md` § CR-02 has the captured maven output). Nothing in this repository
       inspects a local invocation — the static guard only pins the *CI* workflow files' text.
    2. The seven ITs' binding is partly inherited from outside this repository:
       `spring-boot-starter-parent` declares Failsafe in its own `<pluginManagement>` with a
       `default` execution binding `integration-test`+`verify`. Declaring the plugin bare in
       `<build><plugins>` is what activates that inherited binding. The local
       `<execution id="integration-tests">` in `backend/pom.xml` is deliberately redundant insurance
       against a future parent-version change to that binding, and **must not be deleted** — see the
       pom's own Failsafe comment and `84-05-PLAN.md` § `<wr01_decision>`. No guard in this
       repository can see a parent-POM change (`~/.m2` is not a repo file).
  - **Current guidance:** `mvn -B verify` (Docker required) is now the command that proves
    IT-backed behavior; `mvn -B test` remains the fast unit-only command (still `*Test.java` only, no
    Docker needed). Invoking an IT by name (`mvn -B test -Dtest=ClassName`) is still a useful
    narrowing technique for iterating on one class — it is just no longer the *only* trustworthy
    route, since a full `verify` now exercises all seven.
  - **Reaper disabled in CI only (D-05).** `TESTCONTAINERS_RYUK_DISABLED=true` is set in the
    `test-backend` job of both workflows, and *only* there — local runs keep ryuk. GitHub runners
    discard the VM after the job, so there is nothing for ryuk to reap, and a wedged Docker daemon
    reading as seven broken ITs was a measured failure mode during phase planning. Local and CI
    Testcontainers environments now differ in exactly this one documented way.
  - **A red `test-backend` job prints a classification banner first (D-06) — read it before assuming
    a defect.** The `Classify backend test failure (infrastructure vs assertion)` step
    (`scripts/ci-classify-backend-failure.sh`, behind `if: failure()`) reads the captured maven log
    and reports INFRASTRUCTURE, TEST FAILURE, MIXED, or UNKNOWN with a sanitised, bounded evidence
    excerpt — evidence lines are rendered inert before being echoed into step output, so a captured
    log line's leading `::` marker form is neutralised before it reaches step output. That is a
    targeted mitigation for one injection shape (`sanitise_evidence` strips the leading marker), not
    a blanket "cannot inject" guarantee — see the two bullets above for what the classifier's
    verdict accuracy is actually proven to cover, and in which direction. Container startup under
    the seven-container load is genuinely flaky (two of three pre-phase local runs failed on
    infrastructure, not assertions — see
    `.planning/phases/84-failsafe-binding-it-quarantine/84-CONTEXT.md`), so a red `test-backend`
    build is not automatically a code defect. There is deliberately no retry on this step — masking a
    genuine regression behind an automatic re-run was rejected in favor of correct diagnosis.
  - **D-01/D-02 refactor threshold — set from cold CI, not local.** The `test-backend` job took 30s
    pre-phase (zero ITs, Railway run 32642872440, 2026-08-23) and 108s post-phase (all seven ITs,
    Railway run 32923081416, 2026-08-26) on the same cold runner — a **+78s delta**. The agreed
    threshold for justifying a shared/singleton-container refactor is a **+180s (3 min) delta** on
    this job, chosen so the seven-container load would need to roughly double the entire pipeline's
    current ~2-minute wall time before the refactor earns its own phase. 78s is well under that
    threshold, so **the refactor is NOT justified today** — recorded plainly rather than re-derived;
    re-check against a fresh cold run if a future IT addition pushes the delta near 180s.
    **Provenance, refreshed at 84-17:** that measurement is commit `9d0f41c` — it now predates every
    gap-closure round run against this guard to date (round 3, 84-09 through 84-13, the D-08 parser
    migration; and round 4, 84-14 through 84-17, the property-closure round this file is currently
    describing — four rounds by `84-CONTEXT.md`'s own D-09 numbering, counting rounds 1/84-02 and
    2/84-05..08 as already folded into that commit). It evidences exactly two things and nothing
    guard-shaped that came after it: (1) the goal-binding + `failIfNoTests` change itself runs all
    seven ITs on a real cold runner, and (2) the backend build's own wall-clock timing, which none of
    the guard-only rounds 3 or 4 touched (they edit `failsafe-binding.test.sh`, not `backend/pom.xml`'s
    Failsafe goals or the maven invocation's runtime behavior). It does NOT evidence that any rule
    added in round 3 or round 4 — the parser migration, the whole-body/env-closure/pom-keyset
    properties, or the bypass corpus — has ever executed on a cold runner.
  - **Two dev/CI prerequisites now gate `failsafe-binding.test.sh`, and each one's absence is RED —
    never a skip — in every environment (D-08).** `mikefarah yq v4` decides every pom/workflow
    structural verdict; install locally with `brew install yq`. It is preinstalled on
    `ubuntu-latest`, and both CI workflows verify it explicitly (`yq --version`, alongside
    `psql`/`pg_dump`) at the top of the `test-scripts` job, so a missing parser fails loudly before
    any suite runs. `perl` is a second, later prerequisite of the SAME suite — needed only for the
    bypass/healthy corpus's own fixture mutation (`literal_replace()`), never by the shipped
    `pom_binding_offenders()`/`workflow_gate_offenders()` verdict logic itself, which stays pure
    `yq`. `perl` is preinstalled on both macOS and `ubuntu-latest`, so unlike `yq` neither workflow
    verifies it explicitly at the preflight step — a documented gap, not an oversight (see
    `scripts/__tests__/README.md`'s Prerequisites section for the reasoning). Note: `xmllint` was
    considered for the XML half of D-08 and rejected before any plan executed — it is absent from
    the `ubuntu-latest` runner manifest — so no reference to it should exist anywhere in this repo's
    docs; `yq` covers both the XML (pom) and YAML (workflow) side with one parser.
  - Tracked in `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`.
- **Doc-link gate — run it at every milestone close, before archiving.** `bash scripts/__tests__/doc-links.test.sh`
  proves every repo-relative path cited by a *live* doc still resolves (the scan set is the `SCAN_FILES` array in that suite). It is wired into the
  `test-scripts` job in both workflows, so CI catches it too — but run it **during**
  `/gsd-complete-milestone`, not after, because archiving is what breaks these links: moving
  `.planning/phases/NN-*` into `.planning/milestones/vX.Y-phases/NN-*` invalidates every live
  citation in the same commit. The v4.2 close broke 11 references across 8 files, including two
  runnable commands in this file (the `audit.cjs` recovery patch and the count sweep, both directly
  above) — commands whose entire purpose is recovery right after a `/gsd-update`, and which would
  have failed with "No such file" at exactly that moment. Historical records (`PROJECT.md`,
  `MILESTONES.md`, `RETROSPECTIVE.md`, `.planning/milestones/**`) are excluded by design — they
  narrate renames, so an absent path is correct there. Fix by repointing the citation to the
  archive path; never by deleting the reference.
- **DB-migration scripts test:** `bash scripts/__tests__/db-migration.integration.test.sh` — runs the real, unmodified `scripts/db-*.sh` export/import scripts end-to-end against an ephemeral `postgres:16` container on host port 55432 (never a real dev/prod database). Requires Docker running plus `psql`/`pg_dump` on PATH; prints a `SKIPPED` banner and exits 0 locally when Docker is unavailable, but hard-fails when `CI=true` — a green local run does not imply the CI leg ran. Covered by the `test-scripts` job in both `.github/workflows/ci-railway.yml` and `.github/workflows/ci-cloudrun.yml`; run locally whenever any `scripts/db-*.sh` file changes.

## Claude Code / GSD Setup

- **Local executor permissions (not committed).** GSD background subagents (`gsd-executor`, `gsd-code-fixer`) run headless and can't answer interactive permission prompts — without a pre-approved allowlist their `Bash`/`Edit`/`Write` calls are auto-denied mid-plan (this stalled Phase 56; the orchestrator had to finish each plan inline). Create a **local** `.claude/settings.json` (the whole `.claude/` dir is gitignored — this is per-developer, never shared) with `permissions.defaultMode: "acceptEdits"` and an `allow` list covering:
  - `Edit`, `Write`
  - `Bash(git add:*)`, `Bash(git commit:*)`, `Bash(git status:*)`, `Bash(git diff:*)`, `Bash(git log:*)`, `Bash(git show:*)`, `Bash(git rev-parse:*)`, `Bash(git symbolic-ref:*)`, `Bash(git merge-base:*)`, `Bash(git reset:*)`, `Bash(git checkout:*)`, `Bash(git switch:*)`, `Bash(git branch:*)`, `Bash(git merge:*)`, `Bash(git worktree:*)`, `Bash(git stash:*)`
  - `Bash(mvn:*)`, `Bash(npm run lint)`, `Bash(npm run test)`, `Bash(npm run test:*)`, `Bash(npm run build)`, `Bash(npm test:*)`, `Bash(node:*)`
  - `Bash(yq:*)` — the D-08 parser `failsafe-binding.test.sh` invokes directly; without it a headless
    executor running that suite is denied mid-plan the same way an unlisted `mvn`/`npm` call was.
  - **GSD CLI:** `Bash(gsd_run:*)` and `Bash(gsd-tools:*)`. The old `Bash(gsd-sdk:*)` entry is obsolete since the 2026-08-03 migration to GSD Core — keep it only if you still have the archived toolchain installed. Note the workflows invoke the CLI as `node .../gsd-core/bin/gsd-tools.cjs`, which the `Bash(node:*)` entry already covers.
- Deliberately **exclude `git push`** so pushes stay manual (matches the "only push main + tags" policy).
- Settings only load if `.claude/` was watched at session start, so after first creating the file, **restart Claude Code or open `/permissions`** to activate it.
- If write denials persist *after* a restart, it's the OS Bash sandbox (not approvals) — add `"sandbox": { "enabled": false }` to the same file.

### Phase completion is NOT automatic — verify the checkbox

`/gsd-verify-work` prints **"Phase N marked complete"** whether or not the transition actually
ran. Do not trust that message. After finishing a phase, check:

```bash
grep -n "Phase N" .planning/ROADMAP.md      # want [x], not [ ]
```

If it is still `[ ]`, run the deterministic path directly — it updates ROADMAP.md, STATE.md and
REQUIREMENTS.md in one call:

```bash
~/.claude/gsd-core/bin/gsd_run query phase.complete N
```

`gsd_run` is GSD Core's standalone launcher; it just `exec`s `node .../gsd-core/bin/gsd-tools.cjs`.
It is **not on PATH** with an npx-based install, so use the full path above (or call
`node ~/.claude/gsd-core/bin/gsd-tools.cjs query phase.complete N` — identical effect).

**Why it silently fails.** Three things compound — **all three re-verified against GSD Core 1.10.0
on 2026-08-18. The bug has now survived two upgrades verbatim** (archived toolchain → 1.9.1 →
1.10.0); only the line numbers move, so re-check them rather than trusting the citations below:

1. `verify-work.md:613` delegates the transition as *prose* — "Read and follow `transition.md`" —
   not as a CLI call. Every other state mutation in these workflows is a deterministic CLI call;
   this one asks the model to go read a separate ~700-line workflow at the tail end of an
   already-long run.
2. `.planning/config.json` has `mode: interactive`, and `transition.md:153-157` **blocks** on
   "Ready to mark done and move to Phase [X+1]? → Wait for confirmation." The actual write
   (`gsd_run query phase.complete`, `transition.md:203`) sits behind that gate.
3. `verify-work.md:620` prints "All tests passed. Phase {phase} marked complete." regardless, with
   nothing verifying a write occurred.

Line numbers are for `$HOME/.claude/gsd-core/workflows/` (was `$HOME/.claude/get-shit-done/workflows/`
before the migration). **Re-verified against 1.11.0 on 2026-08-20 — the bug has now survived three
consecutive upgrades verbatim** (archived toolchain → 1.9.1 → 1.10.0 → 1.11.0); only line numbers
move, so re-check them rather than trusting the citations above. Drift history: `verify-work.md`
667→613→615 (prose delegation) and 618→620 (the false claim); `transition.md` 169→165→203 (the
write) and 120-122→153-157 (the confirm gate, which moved for the first time in 1.11.0).

**Ordering does not matter.** Running `/gsd-secure-phase` before `/gsd-verify-work` does *not*
fix it — that only satisfies the `threats_open: 0` precondition, after which you hit the same
prose-instruction + interactive-confirm wall. Confirmed empirically on Phase 75 (2026-07-31).

Note `phase.complete` leaves two things stale that need a manual pass: the ROADMAP line's
original descriptive text (e.g. a "pending UAT + security verification" caveat) and STATE.md's
`last_activity`. It also does not touch PROJECT.md — moving shipped requirements from Active to
Validated is still manual.

### The gsd-core toolchain carries a local patch — it does not survive an update on its own

Phase 83 patched `~/.claude/gsd-core/bin/lib/audit.cjs`'s `countReal` accumulator: `audit-open`
was silently capping `counts.todos`/`counts.total` at 5 once a category held more items, hiding the
overflow in a `_remainder_count` sentinel that `complete-milestone.md`'s `pre_close_artifact_audit`
gate reads directly (unreported upstream — zero `gh search issues` hits; see `83-TRIAGE.md`).

`/gsd-update` performs a **clean install** — the patch is only preserved if it is reapplied
immediately afterward. **Skipping that step fails silently:** nothing errors, `audit-open` just
returns to under-reporting. There is no auto-update in GSD (the version check only notifies), so
this can only bite on an update someone ran on purpose and then didn't finish.

**How to reapply — two routes, in order of preference:**

1. **`/gsd-update --reapply`** — the built-in path (`gsd-update/SKILL.md:34`), which runs the
   reapply-patches workflow's three-way merge (pristine baseline vs your backup vs the new
   version). The installer prints this exact command right after it lists the backed-up files.
   Note: there is **no** `/gsd-reapply-patches` command — that name appeared in this file until
   2026-08-22 and never existed.
2. **`patch -p1 ~/.claude/gsd-core/bin/lib/audit.cjs < .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch`**
   — the manual fallback, and the route actually exercised on the 1.10.0 → 1.11.0 upgrade. Use it
   if the merge conflicts or you want a deterministic one-liner.

Either way, finish by running the sweep (below). It is the only thing that proves the fix is live.

**Proven end-to-end on the 1.10.0 → 1.11.0 upgrade (2026-08-20), not theorised.** The installer
printed `Found 1 locally modified GSD file(s) — backed up to gsd-local-patches/` naming
`gsd-core/bin/lib/audit.cjs`, preserved `gsd-pristine/`, and shipped an unpatched `audit.cjs` —
`counts.todos` regressed to the capped `5` against 9 on disk until the patch was reapplied. Two
things that upgrade taught, both non-obvious:

- **Apply the diff; never copy the backup file back.** `gsd-local-patches/` holds the *old
  version's* patched file. Copying it over the new one restores the fix while silently reverting
  every other change the upgrade made to that file. `patch -p1 < 83-audit-cjs-count-fix.patch` is
  the correct move.
- **The diff survives version drift.** `countReal`'s line moved 687 → 1055 and 1.11.0 restructured
  the scanners (`countReal(debugSessions.items)`), but the targeted line is byte-identical across
  versions, so `patch` absorbed it as an offset and applied at exit 0. The defect itself is
  unfixed upstream in 1.11.0.

- **Check whether the patch is still detected:**
  `node ~/.claude/gsd-core/bin/gsd-tools.cjs detect-custom-files --config-dir ~/.claude`. Note this
  answers "did the user add new files?", not "was a manifest-known file's content modified?" —
  `audit.cjs` is a manifest-known path, so this command reports `custom_count: 0` regardless of the
  patch's presence. The actual backup trigger is the installer's own `saveLocalPatches`
  (`install.js:10235`, called unconditionally on every install with no version comparison) doing a
  `currentHash !== originalHash` check against `~/.claude/gsd-file-manifest.json`, not this
  diagnostic. `83-POST-FIX-REPRO.md` has the full derivation. **Hashes are per-version — recompute,
  don't cite:** they were `488cc69e…`/`18b792aa…` on 1.10.0 and are `e2918894…`/`c62952a3…` on
  1.11.0. To check the live state, compare on-disk against the manifest entry for
  `gsd-core/bin/lib/audit.cjs`; drift of exactly 1 file means the patch is present and the next
  upgrade will back it up.
- **Recovery diff if the patch is lost:** `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch`
  applies cleanly against a pristine `audit.cjs` (`patch -p1 < 83-audit-cjs-count-fix.patch`),
  verified to reproduce the patched file byte-for-byte.
- **Re-prove the behavior in one command after any update:**
  `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` — a re-runnable
  fixture sweep across the count-cap boundary (missing, empty, 1, 4, 5, 6, 7, 9 todos) plus
  idempotency and ordering checks; exits 0 only if `countReal` still adds the sentinel back in.

### Temp / scratch files — never in the repo root

**Agents and subagents MUST NOT create scratch files or scratch directories inside the repo.**
This includes intermediate buffers for editing `.planning/ROADMAP.md`, generated patches, probe
scripts, logs, and captured images.

Write scratch to one of these instead:
1. **The session scratchpad** (preferred) — the absolute path given in your system prompt under
   "Scratchpad Directory" (`/private/tmp/claude-501/<project>/<session>/scratchpad`). It is
   session-scoped and outside the repo, so it can never be committed or collide with another run.
2. **`local/`** — already gitignored ("Local-only files") for scratch that must live beside the repo.

Do NOT create `scratchpad/` at the repo root. It is gitignored as a safety net, but a gitignored
stray directory still accumulates silently and gets mistaken for deletable junk. This has recurred
four times (Jul 2 / 8 / 13 / 22) — each time a subagent wrote a `roadmap-*.txt` buffer there and
never cleaned up.

**Clean up after yourself:** delete scratch files you created when the task finishes. Only ever
`rm` a path you created in this session — never a pre-existing directory you did not write.

## Canonical CRUD Pattern

Every CRUD feature follows this pattern — do not deviate:

**Backend:**
- Entity → Repository (Spring Data JPA) → Service → Controller
- `ResponseStatusException` thrown from service, caught by `GlobalExceptionHandler` → JSON error response
- Unique constraint violations: catch `DataIntegrityViolationException` in service, re-throw as `409 Conflict`
- Integration tests: `@SpringBootTest` + Testcontainers — Docker Desktop is available so tests run locally and in CI

**Frontend:**
- `useQuery(['key'])` fetches list, `useMutation` + `invalidateQueries(['key'])` on success
- One hook file per feature: `use<Feature>Mutations.ts`
- TanStack Table for list views; shadcn/ui Dialog for add/edit forms
- React Hook Form + Zod for all forms

## Form Patterns

- **Numeric inputs:** Use `z.number()` + `valueAsNumber` on the `<input>`. Do NOT use `z.coerce.number()` — it breaks `FieldValues` in RHF v5.
- **Dialog reset:** Always include `open` in the `useEffect` dependency array that populates/resets the form. Radix Dialog keeps children mounted when closed, so without `open` in deps the reset effect never re-fires on re-open.
- **File inputs:** Clear `fileInputRef.current.value = ''` in the reset branch of the same effect.

## UI Components

- **Position badges:** Must pass `selected={field.value.includes(pos)}` to show the ring indicator.
- **Position badge red-scale gradient:** Use inline `rgba(239,68,68,opacity)` style where opacity scales 0.1–0.9 by percentage — do NOT use Tailwind gradient classes (mirrors `PositionBreakdownTable` approach).
- **Never put `truncate` on a `<button>` — it is inert there.** Put it on an inner `<span className="truncate block">` and give the button `block w-full min-w-0`. A button lays its children out in an anonymous inner box that `overflow`/`text-overflow` set on the button never clips, and the button keeps an intrinsic content-width floor that `min-w-0` on its *parent* cannot override — so it stops shrinking and slides under whatever `shrink-0` sibling follows it. Cost us a live defect on the `/tournaments` card stack below 486px (Phase 82, G-82-B): computed style already read `text-overflow:ellipsis; overflow:hidden; display:block; min-width:0px` and it still did not truncate.
  - **A test asserting "the element has a `truncate` class" does NOT prove truncation.** That exact assertion passed for the whole life of the bug. jsdom has no layout engine, so no vitest test in this repo can observe overflow — assert *which element* carries the class (`expect(el.tagName).not.toBe('BUTTON')`) and verify real truncation in a browser. The working card stacks use non-button elements: `MatchTable` a `<span>`, `PlayerTable` a `<Link>`.
- **Avatar colors:** Use `PALETTE[index % PALETTE.length]` where `index` is the TanStack Table `row.index`. Do NOT hash player names — name-hashing causes birthday-paradox collisions at 7+ players.
- **Avatar colors (non-table contexts):** When no TanStack Table row is available (e.g. a standalone card), use `player.id % PALETTE.length` instead.
- When computing unsigned hash modulo, use `(hash >>> 0) % N` not `Math.abs(hash) % N` — `Math.abs(INT_MIN)` overflows back to `INT_MIN`.
- **Team branding env vars:** `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` (defined in `.env.local`) are available app-wide for team logo and name display (LoginPage, TradingCard, etc.). `VITE_CARD_TEMPLATE_URL` sets the full-bleed background image for PlayerTradingCard; unset = maroon radial gradient fallback.
- **Shell env BEATS `.env.local` — and is invisible to file inspection.** Vite resolves `import.meta.env` with shell/process env taking precedence over `.env.local`. Phase 73 used this deliberately to capture README screenshots under a fabricated identity without editing any file (`VITE_TEAM_NAME='Riverbend FC' … npm run dev`, plus a `SPRING_DATASOURCE_URL` override pointing the backend at a `futbold_demo` database) — the mitigation was precisely that `.env.local` stayed byte-identical.

  The cost: if a shell has those vars **exported** rather than one-shot-prefixed, every later `npm run dev` / `npm run build` in that shell silently rebrands the app while `.env.local` still reads correctly. This burned real debugging time on 2026-07-29 — the app showed "Riverbend FC" on the login page and nav while `.env.local` said `Riverbend FC`.

  **Don't diagnose branding drift by reading `.env.local` — inspect the live process:**
  ```bash
  ps eww -p $(lsof -ti :5173) | tr ' ' '\n' | grep VITE_     # frontend
  ps eww -p $(lsof -ti :8080) | tr ' ' '\n' | grep SPRING_   # backend datasource
  ```
  All six `VITE_TEAM_NAME` consumers read it as a **module-level const**, so the value is fixed for the life of a bundle — if the displayed name changes mid-session, a different bundle was served (rebuild, dev-server restart, or browser cache), not a runtime re-read.

  Prefer one-shot prefixes (`VITE_TEAM_NAME='X' npm run dev`) over `export`, and use a throwaway terminal for capture sessions.

## Database

- 12 application tables across V1–V9 migrations: players, player_positions, tournaments, matches, match_squads, player_match_stats, player_match_position_minutes, match_events, player_access_tokens (V1), team_standings (V3), import_log, external_matches (V9). Do not add new tables without a new Flyway migration.
- Local dev credentials match `docker-compose.yml` (see `application-local.yml`).
- **`futbold_demo` is throwaway — drop it when you're done with it.** `scripts/seed-demo.sh` creates and seeds a local `futbold_demo` database (fabricated "Riverbend FC" dataset) for README screenshot capture, and recreates it on demand — so there is no reason to keep it around between capture sessions. Left in place it is a live database one `SPRING_DATASOURCE_URL` override away from being mistaken for real data. Dropped 2026-07-29 after exactly that confusion; recreate with `bash scripts/seed-demo.sh` whenever screenshots need refreshing.

## API Conventions

- Deactivate: `PATCH /{id}/deactivate` — no confirm needed in UI (reversible)
- Reactivate: `PATCH /{id}/reactivate` — no confirm needed (reversible)
- Delete: `DELETE /{id}` → 204 No Content — requires `confirm()` guard in UI (irreversible)
- Conflict: 409 with JSON error body

## Deployment — Frontend Port

nginx listens on **static port 80** (`frontend/nginx.conf`, `listen 80;`). No `$PORT` envsubst or custom CMD override in the Dockerfile — use nginx:alpine's default startup.

- **Railway:** routes to EXPOSE 80 automatically. No additional config needed.
- **Cloud Run:** requires `--port=80` in every `gcloud run deploy` for the frontend (`scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`). Without it Cloud Run defaults to PORT=8080, health checks fail, and the service returns 503.
- **Do NOT introduce dynamic PORT / envsubst** in the frontend Dockerfile. A custom CMD with `/bin/sh -c "envsubst..."` changes nginx:alpine's entrypoint behavior and causes Railway 502s even when Cloud Run tests pass — the two platforms disagree on PORT semantics.

## Authentication

- **Strategy:** Session-based auth (JSESSIONID cookie) via Spring Security — decided in Phase 18, not JWT.
- **Password config:** Store plaintext password in `application.yml` with `{noop}` prefix handled by `InMemoryUserDetailsManager`. Use `PasswordEncoderFactories.createDelegatingPasswordEncoder()` in `SecurityConfig`. Do NOT pre-hash bcrypt values in config — Spring Security re-encodes them and login will always fail.
- **AuthContext pattern:** `AuthProvider` fetches `GET /api/auth/me` on mount; exposes `user`, `isLoading`, `setUser`. Place `AuthProvider` inside `BrowserRouter` so mutations can call `useNavigate()`.
- **ProtectedRoute:** Returns `null` during session check (blank screen — no flash of protected content), `<Navigate to="/login">` when unauthenticated, `children` otherwise.
- **Login error pattern:** Use `form.setError('root', { message: '...' })` to surface API-level errors (e.g. 401) in the login form.
- **Public routes:** `/p/:token` player view and `/login` are outside `ProtectedRoute` — all manager routes are inside it.

## Design Findings

- **Sketch findings for futbold** (PlayerTradingCard design decisions, CSS patterns, visual direction) → `Skill("sketch-findings-futbold")`
