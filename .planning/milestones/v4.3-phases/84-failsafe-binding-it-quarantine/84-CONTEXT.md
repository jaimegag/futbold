# Phase 84: Failsafe Binding & IT Quarantine - Context

**Gathered:** 2026-08-24
**Status:** Ready for planning

<domain>
## Phase Boundary

Bind the Maven Failsafe plugin in `backend/pom.xml` so the seven existing `*IT.java` Testcontainers
classes actually execute during `mvn verify` and gate both deploy workflows, add a non-vacuity
guard so a `verify` that runs zero ITs fails loudly, and settle every one of the seven into a known
state (green in CI, or explicitly quarantined with a reason).

**Not in this phase:** writing new ITs, changing what the existing ITs assert, or any application
code change. The ITs already exist and — see the measurements below — their test logic already
works.

</domain>

<decisions>
## Decisions Captured

### Container Strategy

- **D-01:** Do **not** refactor the seven ITs to a shared/singleton Postgres container in this
  phase. Bind Failsafe, measure the real cost on CI, and only refactor if it proves painful
  against an agreed threshold. — Rationale: this phase's duration is the milestone's main risk;
  a 7-file refactor on an unmeasured guess is exactly the unbounded work the source todo warns
  about. Reversible.
- **D-02:** The measurement that counts is **CI wall-clock on a cold runner**, not local. Local
  runs here had a warm `postgres:16` image; GitHub runners pull cold. Do not set the threshold
  from a local number.

### Quarantine Policy

- **D-03:** A quarantined IT requires all three: `@Disabled` carrying a **specific written
  reason**, a **filed todo**, and **visibility in the CI log** — plus a by-name list in the phase
  SUMMARY. — Rationale: the defect this entire phase exists to fix is a green build that silently
  ran zero ITs. A silent skip would reproduce it in a new shape. Reversible.
- **D-04:** Quarantine is for **test defects**. It is explicitly NOT the remedy for the container
  flakiness measured below — disabling an IT because its container failed to start would hide an
  infrastructure problem behind a test-shaped excuse.

### Container Infrastructure Reliability

- **D-05:** Set `TESTCONTAINERS_RYUK_DISABLED=true` in the `test-backend` job of **both**
  workflows, and **only** there — local runs keep ryuk. — Rationale: GitHub runners are ephemeral,
  so the VM is discarded after the job and there is nothing for ryuk to reap; it is pure risk on
  CI, and it is a *measured* failure point (run 2 below). Locally it still matters — interrupted
  runs leave containers behind. Accepted cost: local and CI test environments now differ in one
  documented way. Reversible (one env line per workflow).
- **D-06:** **No retry** on a failed IT step. Instead, a container-startup failure must be
  distinguishable from an assertion failure in the CI output, so whoever opens a red build can
  tell which kind it is within seconds. — Rationale: a retry can mask a genuine regression, and
  the real problem in run 2 was not the redness but that seven infrastructure errors were
  indistinguishable from seven broken tests. Fix the diagnosis, not the symptom. Reversible.
- **D-07:** These two were decided by the operator on 2026-08-24, *after* the container flakiness
  was measured — they are not planner discretion. The planner implements them; it does not
  re-litigate whether ryuk should be disabled or whether to add a retry.

- **D-08 (operator, 2026-08-26 — LOCKED, supersedes the open implementation choice below):** The
  TEST-08 guard MUST stop matching XML and YAML with line/regex greps and instead parse them:
  a real parser for `backend/pom.xml` and for `ci-cloudrun.yml` / `ci-railway.yml`.

  **Tool corrected 2026-08-26 (same day, before execution):** this decision originally named
  `xmllint --xpath` for the XML half. That was wrong — `xmllint` is **not** in the `ubuntu-latest`
  runner manifest (`Ubuntu2404-Readme.md` / `toolset-2404.json`), while `yq` v4 **is** listed
  explicitly. Building on xmllint would have shipped a parser present locally and absent in CI:
  precisely the silent-degradation failure this decision exists to end. Plans 84-09..84-13 use
  **mikefarah `yq` v4 for both XML and YAML** — one parser, measured present on both sides.
  `brew install yq` is a new documented dev prerequisite.

  The locked intent is unchanged and is what binds: **parse, do not regex-match.** The tool name
  was illustrative; the prohibition on closing bypasses with more grep patterns is the decision. This is not a preference — it was decided after three consecutive verification
  rounds in which patching the specific reproduced bypass left an adjacent one open:

  | Round | Bypass patched | Adjacent bypass found next round |
  |-------|----------------|----------------------------------|
  | 1 (84-02) | none yet — guard written | unanchored substring match (CR-01/CR-02, `84-REVIEW.md`) |
  | 2 (84-05..08) | relocation + bare `-DskipITs` | `<pluginManagement> <!-- c -->` trailing comment; `\|\| true` exit-code laundering (`84-REVIEW-GAPS.md`) |
  | 3 (this decision) | — | category removed instead of one more spelling |

  Root cause is one category, constant across all three rounds: line/regex structural matching
  against XML/YAML, defeated by a single adjacent token. The planner implements the parser switch;
  it does not re-litigate whether regex would suffice this time, and does not close the two open
  bypasses by adding more grep patterns.

  Scope note: comparable effort to one gap-closure wave (verifier's estimate, `84-VERIFICATION.md`).
  `xmllint` ships with macOS and is present on GitHub runners; confirm the YAML parser choice is
  available in the `test-scripts` job of BOTH workflows before relying on it, since an unavailable
  parser would silently degrade the guard — the exact failure mode this phase exists to end.

- **D-09 (operator, 2026-08-27 — LOCKED):** Fund a **fourth bounded gap-closure round** for TEST-08,
  scoped to CR-01, CR-03 and CR-05 from `84-REVIEW-GAPS2.md` (all three already carry working `yq`
  code). The "can never again silently report a green `verify` while running zero of them" wording of
  Criterion 2 / TEST-08 is **kept as the target** — it is not being narrowed to a corpus-scoped claim.

  **The governing constraint, and the reason this round is expected to differ from rounds 1–3: fix
  properties, not spellings.** Every prior round closed the reproduced spelling and the next review
  found an adjacent one:

  | Round | Fixed | Next round's adjacent spelling |
  |-------|-------|-------------------------------|
  | 1 (84-02) | guard written | unanchored substring (`84-REVIEW.md`) |
  | 2 (84-05..08) | relocation, bare `-DskipITs` | `<pluginManagement> <!-- c -->`, same-line `\|\| true` |
  | 3 (84-09..13, D-08) | the whole regex/parse category | `<skipITs>` node, `exit 0` on its **own line**, `deploy.needs` |

  Round 3 is the proof that technique alone is not enough: D-08 genuinely killed its category, yet
  `WF-INVOCATION` still pins one required line and constrains nothing else in the multi-line `run:`
  scalar — so the round-2 defect reappeared one newline away.

  Therefore: **CR-03's whole-body constraint is the model for this round.** Constrain the entire
  comment-stripped `run:` body to an exact allowed program, so anything appended anywhere is an
  offender by construction. Prefer closed-property checks over enumerated-list checks everywhere they
  are available. A fix that adds one more allowed/forbidden token to a list is presumptively wrong —
  if a reviewer can append a newline and defeat it, it was a spelling.

  **CR-05 is a different animal and must not be treated as a spelling at all.** Nothing in the repo
  asserts `deploy.needs` contains `test-backend`; `ci-wiring.test.sh:72,80` assert only `test-scripts`.
  That is a missing rule, not an evadable one. Removing one token leaves `failsafe-binding` 28/0 and
  `ci-wiring` 52/0 while the deploy no longer waits for the ITs at all. Assert the full `deploy.needs`
  membership for every job that gates a deploy, in **both** workflows.

  Scope note: verifier estimates one gap-closure plan's worth of work (`84-VERIFICATION.md`). If this
  round also produces an adjacent-spelling recurrence, that is decisive evidence the "can never"
  wording is not achievable at proportionate cost, and the narrower corpus-scoped claim should be
  adopted at that point rather than funding a fifth round.

### Claude's Discretion

- Exact Failsafe plugin configuration (goal bindings, `<includes>`, whether to pin a version given
  the parent already manages one).
- The mechanism for the TEST-08 non-vacuity guard — the constraint is that it must fail a
  zero-IT `verify` loudly; the implementation is open.

### Folded Todos

- **`2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`** (`resolves_phase: 84`) — the source
  todo for this phase. Its five listed unknowns are partially resolved by the measurements below;
  its `do_at` ("its own phase, do NOT fold into a feature phase") is honored by the v4.3 roadmap.

</decisions>

<measurements>
## Measured, Not Assumed (2026-08-24)

Three local runs of `SPRING_PROFILES_ACTIVE=it mvn -B test -Dtest='*IT' -DfailIfNoTests=false`
(the CLAUDE.md-sanctioned way to run ITs without Failsafe bound). **The runs disagreed**, which is
itself the finding.

| Run | Result | Wall clock | Cause |
|-----|--------|-----------|-------|
| 1 | **BUILD SUCCESS — 62 tests, 0 failures** | 21.5s | clean full pass of all 7 classes |
| 2 | BUILD FAILURE — all 7 classes, 1 error each | 50.4s | `ryuk:0.11.0` container create → Docker **Status 500** |
| 3 | BUILD FAILURE — 6 classes green (40 tests), `MatchControllerIT` errored | 5:00 min | `postgres:16` startup retry-exhausted after 115.5s |

**Reconciliation:** `MatchControllerIT` holds 23 `@Test`s. Run 3's 41 executions plus those 23
≈ run 1's 62 — so run 1 really was a clean pass of all seven classes, and run 3 lost exactly the
one class whose container never started.

### What this establishes

1. **The seven ITs' test logic is sound.** One fully clean run of the whole set in a single
   reactor (62/62) answers the source todo's first and largest unknown: they can all pass together.
   On this evidence the quarantine policy (D-03) may never need to fire.
2. **The container infrastructure is flaky under the 7-container load.** Two of three runs failed
   for reasons unrelated to any assertion — once at `ryuk`, once at `postgres`. Both presented as
   test errors.
3. **Container-per-class is confirmed structural.** Run 3's log shows `Creating container for
   image: postgres:16` exactly **7 times**. Each IT declares its own
   `@Container static PostgreSQLContainer<?>` plus `@DynamicPropertySource`, so each class also
   gets its own datasource URL and therefore its own uncacheable Spring context. There is no
   shared base class and no `withReuse`.
4. **Runtime varies enormously** — 21.5s clean vs 5:00 degraded. Any threshold set against a
   single local run would be meaningless (see D-02).

### The risk this creates — decide it in-phase

Binding Failsafe puts Testcontainers on the critical path of **both** deploy gates. A wedged Docker
daemon reads exactly like seven broken ITs: in run 2 every class died identically at
`RyukResourceReaper.init`, six of them in under 1.6s, before any Postgres container was attempted.
On CI that is a red deploy gate and an engineer chasing a phantom defect.

This is the same failure shape as the `assert_contains` SIGPIPE flake found 2026-08-23
(`260823-d7k`): intermittent, environmental, and superficially indistinguishable from a real bug.

**Both questions this raised are now decided — see D-05 and D-06.** Ryuk is disabled on CI only;
there is no retry, and the phase instead owes a CI output where an infrastructure failure cannot be
mistaken for a test failure. The planner implements those decisions rather than reopening them.

</measurements>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### The defect and its history
- `.planning/todos/pending/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md` — the source
  todo: root cause (no Failsafe binding + Surefire defaults never matching `*IT.java`), the
  seven-class blast radius, the five unknowns, and a five-step fix sketch.
- `CLAUDE.md` § Testing & Verification — the corrected claim that `mvn verify` does NOT run ITs,
  and the sanctioned workaround `mvn -B test -Dtest=ClassName`.

### Non-vacuity precedent (TEST-08)
- `scripts/__tests__/ci-wiring.test.sh` — `[D-07]` `SUITE_COUNT >= 1`, the established
  "a check that verified nothing must fail loudly" pattern in this repo.
- `scripts/__tests__/doc-links.test.sh` — `MIN_EXPECTED_PATHS` floor, the same discipline applied
  to a second suite.

### What CI actually runs
- `.github/workflows/ci-cloudrun.yml` § `test-backend` — `mvn --batch-mode verify` with
  `SPRING_PROFILES_ACTIVE: it` on `ubuntu-latest`.
- `.github/workflows/ci-railway.yml` § `test-backend` — identical job.

### The subjects
- `backend/pom.xml` — no Failsafe declaration today (0 hits); Testcontainers BOM present.
- `backend/src/test/java/com/futbold/**/*IT.java` — the seven classes.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **The non-vacuity pattern already exists twice** (`ci-wiring.test.sh`, `doc-links.test.sh`).
  TEST-08 should follow the same shape rather than inventing a third idiom.
- **Testcontainers BOM is already managed** in `backend/pom.xml` (lines ~131-132), and
  `spring-boot-starter-parent` already pins a Failsafe version in `<pluginManagement>` — so
  binding needs no explicit `<version>`.

### Established Patterns
- Every IT: `@SpringBootTest` + `@Testcontainers` + `@Container static PostgreSQLContainer<?>` +
  `@DynamicPropertySource`. Uniform across all seven — a refactor, if it ever happens, would be
  mechanical.
- **Nothing sets `disabledWithoutDocker`.** ITs fail hard without Docker rather than skipping.
  That is correct for CI (Docker present) but means a developer without Docker gets seven errors,
  not seven skips.

### Integration Points
- `backend/pom.xml` is the single file gating both deploy workflows — the reason this phase is
  isolated. No workflow file needs editing: `verify` is already the command CI runs, so binding
  Failsafe activates the ITs in CI automatically.

</code_context>

<specifics>
## Specific Ideas

The operator's framing for D-01 was measure-then-decide, with the threshold example "+5 min on CI"
offered as illustrative rather than fixed. Set the real threshold from the first cold CI run.

</specifics>

<deferred>
## Deferred Ideas

- **Shared/singleton container refactor** — deliberately not this phase (D-01). If the cold-CI
  measurement justifies it, it earns its own phase rather than expanding this one.
- **`disabledWithoutDocker` for local developer experience** — would turn seven hard errors into
  seven skips for a developer without Docker. Not in scope; note that it would directly conflict
  with TEST-08's non-vacuity intent if applied to CI.

### Reviewed Todos (not folded)

All six other pending todos were surfaced by `todo.match-phase 84` on keyword score, and all were
left alone — their phases were assigned and approved at v4.3 roadmap time:
- `2026-08-02-orphaned-bash-test-files-not-in-ci` → Phase 85
- `2026-08-08-new-test-suites-missing-exec-bit` → Phase 85
- `2026-08-07-backend-origin-named-twice-across-deploy-paths` → Phase 86
- `2026-08-18-match-detail-tournament-badge-clips-mid-word` → Phase 87
- `2026-08-18-no-scroll-reset-on-route-navigation` → Phase 87
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name` → deliberately unmapped
  (monitor-only, out of v4.3 scope)

</deferred>
