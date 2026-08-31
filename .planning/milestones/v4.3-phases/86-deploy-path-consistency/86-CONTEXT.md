# Phase 86: Deploy Path Consistency - Context

**Gathered:** 2026-08-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Three deploy-path facts are duplicated today — the backend origin, the importer guard's
query-string blind spot, and the Cloud Run min-instances literal. This phase makes each one either
derived from a single source or checked against one, so a change applied to one path can no longer
silently drift out of sync with the other.

**In scope:** `scripts/deploy-cloudrun.sh`, `scripts/ci-verify-backend-origin.sh`,
`scripts/lib/confirm-target.sh`, `.github/workflows/ci-cloudrun.yml`, the two prod importers,
`scripts/__tests__/confirm-target.test.sh`, `docs/CLOUD-RUN-SETUP.md`, and ROADMAP criteria 2 and 3.

**Not in scope:** renaming `BACKEND_URL`/`VITE_API_URL` (D-03 decided against it), a live
production deploy (D-08), and any change to `seed-demo.sh`'s own `guard_url()`.

</domain>

<decisions>
## Implementation Decisions

### OPS-18 — importer guard query-string handling

- **D-01:** The guard rejects a DB URL carrying any of **five** libpq connection parameters:
  `host`, `hostaddr`, `port`, `dbname`, `service`. Everything else — `sslmode`,
  `application_name`, `connect_timeout`, and any future param — passes through untouched.
  `service` is in the list because `pg_service.conf` can set all the others indirectly.
  Matching is **case-insensitive**, since libpq treats keywords case-insensitively.
  — **Reversibility:** reversible — a parameter list in one shared library function; widening or
  narrowing it is a one-line edit plus test cases.

- **D-02:** This deliberately **diverges from `seed-demo.sh`'s `guard_url()`**, which rejects every
  query string. The two guards protect different targets: `guard_url()` fronts a local throwaway
  `futbold_demo` database where no connection parameters are needed, while the importers front
  **production**, where `?sslmode=require` is legitimate and often mandatory against managed
  Postgres. A blanket rule here would reject valid prod URLs. **Do not "fix" this divergence into
  parity** — it is the decision, not an oversight.
  — **Reversibility:** costly — reverting to a blanket rule would break `confirm-target.test.sh`
  cases 2, 3 and 10 and could block real prod imports until every documented URL is rewritten.

- **D-03:** The existing pinned test cases stay green and are **not** rewritten to accommodate the
  new rule. `confirm-target.test.sh` case 3 (`?sslmode=require` preserved by `sanitize_db_url`),
  case 2 (same URL, query stripped by `derive_target_db`) and case 10 (OPS-13/D-03's
  `?host=evil.example.com/x` hardening) all use query strings that must still be accepted or
  handled exactly as they are today. Case 10 is the important one: its URL carries `?host=`, so
  after this change it must **reject** rather than derive — that single case's expectation flips,
  and the flip is the proof the guard works.

- **D-04:** What this closes is narrower than "no query-string rejection exists". OPS-13/D-03
  already hardened the **derivation** path — `_parse_db_url` strips the query before reading the
  path, so `derive_target_db` already returns the correct name. The open gap is that libpq still
  **honours** `?host=` when psql actually connects, so the guard can display one target and connect
  to another. Plans must close the connect-time gap, not re-fix derivation.

### OPS-17 — backend origin across both deploy paths

- **D-05:** **Do not rename** `BACKEND_URL` or `VITE_API_URL`. Criterion 1 explicitly permits a
  fail-closed cross-path consistency check as an alternative to a single name, and the local path
  already derives one from the other at `scripts/deploy-cloudrun.sh:65`
  (`VITE_API_URL="${VITE_API_URL:-${BACKEND_URL}}"`). A rename would touch the deploy script, the
  workflow, the extracted gate, `docs/CLOUD-RUN-SETUP.md` and a configured GitHub repo variable for
  no behavioural gain.
  — **Reversibility:** reversible — no rename means no call sites move.

- **D-06:** `scripts/ci-verify-backend-origin.sh` (Phase 80's D-13 gate, already extracted to its
  own file precisely so it can be proven locally against a stubbed `gcloud`) is **extended to run
  on the local deploy path too**, invoked from `scripts/deploy-cloudrun.sh` before any build or
  `gcloud` call. Today the gate is CI-only, which leaves the hand-run local path — the one actually
  used most — unguarded against a stale `BACKEND_URL`.
  — **Reversibility:** reversible — one call site added to a script; the gate itself is unchanged.

### RUN-06 — Cloud Run min-instances

- **D-07:** Consistency is enforced by a **test asserting both files carry the same value**, not by
  a shared config file both read. This satisfies the goal's "can't silently drift" property at the
  cost of not being a literal single source. It mirrors what Phase 80 already did with the D-13
  gate, needs no cross-language config plumbing between bash and GitHub Actions YAML, and adds no
  file the workflow must source correctly before every `gcloud` call.
  — **Reversibility:** reversible — a test can be replaced by a shared config later without
  changing either deploy file's behaviour.

- **D-08:** The check covers **both services, all four literals**: backend `--min-instances=1` and
  frontend `--min-instances=0`, in `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`.
  The frontend's scale-to-zero is as deliberate and documented (`docs/CLOUD-RUN-COST.md` §6) as the
  backend's always-warm setting, and is equally able to drift. Criterion 3 names only the backend;
  covering both is a deliberate widening, recorded here.

### Verification depth

- **D-09:** Criterion 4 closes on a **stubbed `gcloud` proof**, reusing Phase 79's byte-identical
  stub-capture harness to show the emitted command carries the right min-instances and origin.
  Criterion 4 explicitly permits "real or stubbed". No production deploy gates this phase's closure.
  — **Reversibility:** reversible — a live dispatch can always be run later for extra confidence.

- **D-10:** A live Cloud Run / Railway dispatch is **not** required to close this phase and must not
  be treated as a blocker. Separately and outside this phase's criteria: Phase 85's twelve bash
  suites have never run in CI (last dispatch was run `32923081416`, 2026-08-26, pre-Phase-85), so
  whenever a dispatch does happen it will exercise them for the first time. Record the result if it
  runs; do not schedule one to satisfy this phase.

### Post-review decisions (2026-08-29, after `/gsd-review 86`)

These three were opened by `86-REVIEWS.md` and answered by the operator before replanning.
They are **locked** and supersede the corresponding earlier plan text.

- **D-12:** The origin gate in `scripts/deploy-cloudrun.sh` is called **immediately before the
  frontend `docker build`** (around line 93), **not** before all builds. Rationale: the stale-origin
  hazard is entirely about the frontend image — `VITE_API_URL` is baked at frontend build time and
  nowhere else — so a gate at line 93 still precedes every build that can bake a wrong origin. The
  pre-everything placement in the earlier 86-02 draft made the **documented first-deploy path
  impossible**: `docs/CLOUD-RUN-SETUP.md` §A-7 runs `bash scripts/deploy-cloudrun.sh` as the very
  first deploy, but on a fresh project the backend Cloud Run service does not exist, so
  `scripts/ci-verify-backend-origin.sh:81`'s `gcloud run services describe` fails →
  `abort_lookup` → `exit 1` before `gcloud config set project` — the script could never create the
  service it was being blocked on.

  **CORRECTION (2026-08-29, caught by the planner during replanning — recorded, not overwritten,
  per this file's own D-11 discipline):** the sentence originally written here — *"At line 93 the
  backend service has just been created by the preceding `docker build`/deploy, so `describe`
  resolves"* — is **factually wrong about this script's ordering** and must not be repeated.
  `scripts/deploy-cloudrun.sh:86` builds and `:88` pushes an *image*; the backend Cloud Run
  **service** is created by `gcloud run deploy "${BACKEND_SERVICE}"` at **`:103`**, which is *after*
  the frontend build at `:93`. So on a genuinely fresh project `describe` still fails at line 93 and
  the bootstrap gap is **narrowed, not eliminated**: the preflight, the resolved-target echo,
  `gcloud config set project` (`:82`) and the backend build+push all now succeed before the gate
  fires, where the pre-everything placement blocked all of them. The residual fresh-project case is
  closed by a **documented one-time bootstrap procedure in `docs/CLOUD-RUN-SETUP.md` §A-7**
  (86-02 Task 3) — never by a conditional. The placement decision itself stands: `:93` is still the
  last point before the only build that bakes `VITE_API_URL`, which is the entire hazard.

  **D-06's no-conditional prohibition stands unchanged** — this is a placement change, not an escape hatch: no flag, no toggle, no
  `|| true`, no `if`. Task 3 must additionally document the gate's new prerequisites on the *local*
  deploy path: a `gcloud beta` component and the `run.domainmappings.list` permission.
  — **Reversibility:** reversible — moving the call is a one-line change.

- **D-13:** RUN-06's min-instances parity check is written in **`ci-wiring.test.sh`'s existing
  text-matching idiom (grep/awk), not yq**. Rationale: that suite contains **zero** yq references
  today and decides all 40 of its assertions by text-matching. Introducing yq for four literals
  pulls in a version-banner assertion (the python `kislyuk/yq` answers differently), then a
  non-vacuity assertion (a parse failure returns empty), then adversarial rounds proving the
  non-vacuity assertion is not itself vacuous — the "checker for the checker" chain CLAUDE.md
  calibration rule 5 exists to stop. It would also extend CLAUDE.md's already-accepted
  "`yq` v5 would break this suite everywhere — known, not fixed" residual into a **second**
  CI-gating suite. Phase 84's D-08 ("parse, never text-match") was scoped to the TEST-08 guard
  `failsafe-binding.test.sh`; `86-CONTEXT.md` generalised it to "any YAML value read", and that
  generalisation is **withdrawn** here. The property RUN-06 needs — *these four literals agree* —
  is ~4 lines in the suite's own idiom with no new dependency.
  — **Reversibility:** reversible — the yq route can be adopted later if a second consumer appears.
  — **Disambiguation:** *Phase 86 D-13* (this decision) is unrelated to *Phase 80 D-13*, the
    extracted origin gate `scripts/ci-verify-backend-origin.sh` referenced elsewhere in this file.
    Always qualify which phase's D-13 is meant.

- **D-14:** The `scripts/__tests__/` line budget is a **hard 22 lines** for this phase, not a
  post-hoc checkpoint. Measured: `cat scripts/__tests__/*.sh | wc -l` = **5,997** against CLAUDE.md's
  6,019 ceiling. The earlier three plans budgeted **+62 net** — roughly 3× the headroom — and put the
  operator decision in wave 3, *after* every line had been written, at which point the only live
  answer was "amend the ceiling". The ceiling is **not** amended. All three plans are sized to fit
  within 22 net lines (D-13's grep route recovers most of the difference); anything that does not fit
  is recorded as a **named residual** in the plan rather than added as an assertion. CLAUDE.md
  calibration rule 3 applies as written: a guard may not outgrow what it guards, and deleting a rule
  is preferred to adding one. **The wave-3 `checkpoint:decision` on the line budget is removed** —
  it is answered here.
  — **Reversibility:** reversible — the ceiling can be raised in a later phase with evidence.

### ROADMAP criteria amendment

- **D-11:** Criteria **2, 3 and 4 are amended in-phase**, following Phase 85's D-11 precedent —
  rewrite the criterion to state the property, record why the original wording was wrong, and cite
  the evidence. The three requirement descriptions in `.planning/REQUIREMENTS.md` are amended the
  same way. Specifically:
  - **Criterion 2** currently says the guard must reject a query string "exactly as `seed-demo.sh`'s
    `guard_url()` already rejects it". That is unsafe for the prod importers (D-02) — amend to name
    the five connection-overriding parameters and state why blanket parity was rejected.
  - **Criterion 3** currently says min-instances must be "read from one parameterized source
    consumed by both". D-07 chose a consistency check instead — amend to state the
    can't-silently-drift property and record that a shared source was considered and declined.
  - **Criterion 4** ends "…a real or stubbed Cloud Run deploy still succeeds with the
    **parameterized min-instances value** applied". D-07 keeps two independent literals that are
    cross-checked — nothing is parameterized — so this clause is not satisfiable as written. Amend
    "parameterized min-instances value" to the consistency-enforced property, with the same D-07
    rationale as criterion 3. The "real or stubbed" clause is fine and stays (D-09).
  - **`.planning/REQUIREMENTS.md` lines ~48–56** still assert the stricter original language that
    this phase's decisions deliberately reject: OPS-17 "derived from a single source across every
    deploy path, not named twice" (D-05 declines the rename), OPS-18 "exactly as `seed-demo.sh`'s
    `guard_url()` does" (D-02 forbids that parity), RUN-06 "parameterized and enforced rather than
    hardcoded … configuration rather than a literal repeated across files" (D-07 keeps the literals
    and enforces by test). Amend all three descriptions to match delivered behaviour, citing the
    deciding D-NN. Do **not** touch their Status cells or checkboxes — those are the CLI's enum
    (see CLAUDE.md § "REQUIREMENTS.md's Status column is an enum").
  - Criterion **1** is **not** amended — it explicitly permits a fail-closed cross-path consistency
    check as an alternative to a single named source, which is exactly D-06's route.

  Do **not** close this phase against criteria it does not literally satisfy. Amend first.

  **Correction, 2026-08-29:** an earlier revision of this decision read "Criteria 1 and 4 are not
  amended; both already permit the chosen routes." That was wrong about criterion 4 — it was written
  after reading only the "real or stubbed" clause, not the full sentence containing "parameterized".
  Caught by the plan checker. Recorded rather than silently overwritten, because it is an instance
  of precisely the failure D-11 exists to prevent.

### Claude's Discretion

- Where the five-parameter check physically lives inside `scripts/lib/confirm-target.sh` (a new
  function versus an extension of `_parse_db_url`), and how the min-instances consistency assertion
  extracts values from the YAML — planner's call. D-08 of Phase 84 applies if a YAML value is read:
  parse with `yq`, do not text-match.
- Whether the min-instances assertion lands in an existing suite (`ci-wiring.test.sh` is the natural
  home — it already owns CI-wiring properties and is DB-free) or a new one. Note the D-09 line
  budget from Phase 85: `scripts/__tests__/` sits at 5,997 lines against a 6,019 ceiling, so prefer
  extending an existing suite over creating a file.

### Folded Todos

- **`2026-08-07-backend-origin-named-twice-across-deploy-paths.md`** (area: ops, match score 0.9) —
  "The backend origin is named `BACKEND_URL` locally but `VITE_API_URL` in CI — same fact, two
  names, two places to change." Folded as OPS-17. Note the resolution **does not rename** either
  variable (D-05); it closes the todo's actual risk (silent divergence) with a cross-path gate
  instead. The todo should be retired citing that reasoning, not left open because the names differ.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Deploy paths
- `scripts/deploy-cloudrun.sh` — local Cloud Run deploy; line 65 derives `VITE_API_URL` from
  `BACKEND_URL`; lines 111/127 carry the two `--min-instances` literals; the `DEPLOY_ENV_FILE` +
  `MANAGED_VARS` save/restore block (Phase 79 D-03) gives shell-exported values precedence.
- `.github/workflows/ci-cloudrun.yml` — CI deploy; `vars.VITE_API_URL` at line 131, the origin gate
  step at 182, and the two `--min-instances` literals at 220/235.
- `scripts/ci-verify-backend-origin.sh` — Phase 80's D-13 gate, extracted to its own file so its
  fail-closed path is provable locally against a stubbed `gcloud`. The thing D-06 extends.
- `docs/CLOUD-RUN-SETUP.md` §233, §529–530 — documents backend always-warm / frontend scale-to-zero.
- `docs/CLOUD-RUN-COST.md` §6, §8 — the cost evidence behind those two settings.

### Importer guard
- `scripts/lib/confirm-target.sh` — the shared guard. `_parse_db_url` strips the query at line 63
  (`before_query="${before_frag%%\?*}"`); `sanitize_db_url`'s comment block at 125–134 explains why
  the query string is deliberately preserved in display output.
- `scripts/seed-demo.sh` lines 26–36 — `guard_url()`'s blanket rejection, the behaviour D-02
  deliberately does **not** copy.
- `scripts/__tests__/confirm-target.test.sh` — 124 assertions. Cases 2, 3 and 10 are the
  query-string cases D-03 pins; case 10 (line 210) is the one whose expectation flips.
- `docs/DB-MIGRATION.md` §228 — the "last `@` before the first `?` or `#`" parsing rule.

### Project rules that bind this phase
- `CLAUDE.md` § "Testing & Verification" — calibration rules; guard accidents not owner sabotage,
  one gap-closure round, a guard may not outgrow what it guards.
- `CLAUDE.md` § "GSD parses these planning tables" — added 2026-08-29; the ROADMAP progress table's
  column set is fixed, relevant when amending criteria under D-11.
- `.planning/phases/85-ci-wiring-integrity/85-LEARNINGS.md` — D-11 criteria-amendment precedent,
  the fail-closed-by-placement pattern, and the "re-observe, never inherit" lesson.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/ci-verify-backend-origin.sh` — already a standalone, stub-testable gate. D-06 adds a
  caller rather than writing a second check.
- Phase 79's byte-identical stub-capture harness for `deploy-cloudrun.sh` — D-09's proof mechanism
  already exists and was used to prove that script's rewrite was behaviour-preserving.
- `scripts/__tests__/ci-wiring.test.sh` — DB-free, already owns CI-wiring properties, already
  parses both workflow files. The natural host for the RUN-06 assertion.
- `_helpers.sh`'s `verify_own_assertion_count` (Phase 85) — any suite gaining assertions must have
  its README figure updated, or its own self-check goes RED.

### Established Patterns
- **Parse YAML with `yq`, never text-match** (Phase 84 D-08). Any workflow value read for RUN-06
  must follow this.
- **Fail-closed by placement** (Phase 85 D-03) — put a check where no early-exit path can bypass it,
  rather than adding a guard flag.
- **Extracted gate over inline YAML** (Phase 80 D-13) — a check lives in a script so it can be
  proven locally, not embedded in a workflow step.

### Integration Points
- `deploy-cloudrun.sh` gains one call to the origin gate before its first `docker build`/`gcloud`.
- `confirm-target.sh` gains the five-parameter rejection; both prod importers inherit it by sourcing.
- `ci-wiring.test.sh` (or its chosen host) gains the min-instances assertion and a README count bump.

</code_context>

<specifics>
## Specific Ideas

- The five-parameter list is exact and was chosen deliberately: `host`, `hostaddr`, `port`,
  `dbname`, `service`. Not the three named in the existing comments — `port` (redirect to a
  different server on the same host) and `service` (indirect override of everything via
  `pg_service.conf`) were added on purpose.
- Case-insensitive matching, because libpq treats connection keywords case-insensitively.
- The proof that OPS-18 works is `confirm-target.test.sh` case 10 flipping from "derives `futbold`"
  to "rejects" — a golden case that already exists and already carries a `?host=` payload.

</specifics>

<deferred>
## Deferred Ideas

- **Renaming `BACKEND_URL`/`VITE_API_URL` to one canonical name** — considered and declined (D-05).
  If a future phase touches these files heavily anyway, the rename becomes cheap; revisit then.
- **A shared bash/YAML config source for deploy constants** — considered and declined for RUN-06
  (D-07) in favour of a consistency check. Revisit if a third consumer of these values appears.
- **A live Cloud Run / Railway dispatch** — not required by this phase (D-10), but Phase 85's twelve
  bash suites still await their first CI run. Worth doing whenever a deploy is wanted anyway.

### Reviewed Todos (not folded)
- **`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`** (score 0.6) — matched on
  generic keywords only. Explicitly out of v4.3 scope by the 2026-08-22 operator decision; it is a
  standing monitor, not phase work.
- **`2026-08-18-no-scroll-reset-on-route-navigation.md`** (score 0.6) — matched on the single
  keyword "phase". Belongs to Phase 87 (UX-12), not here.

</deferred>

---

*Phase: 86-deploy-path-consistency*
*Context gathered: 2026-08-29*
