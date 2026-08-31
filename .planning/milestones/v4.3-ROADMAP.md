# Roadmap: Futbold

**Updated:** 2026-08-23

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- ✅ **v1.3 Fixes & Improvements** — Phases 9–11 (shipped 2026-03-22)
- ✅ **v1.4 Fixes & Tweaks** — Phases 12–13 (shipped 2026-03-25)
- ✅ **v1.5 UX Polish & Fixes** — Phases 14–17 + 999.1 (shipped 2026-03-27)
- ✅ **v1.6 Auth & Stats** — Phases 18–20 (shipped 2026-04-02)
- ✅ **v2.0 Production Deployment** — Phases 21–23 (shipped 2026-04-11)
- ✅ **v2.1 Fixes & Polish** — Phases 24–26 (shipped 2026-04-15)
- ✅ **v2.2 UX & Prod Fixes** — Phases 27–29 (shipped 2026-04-21)
- ✅ **v2.3 Mobile UX & Cards Grid** — Phases 30–32 (shipped 2026-04-27)
- ✅ **v2.4 Cards UI Polish** — Phases 33–34 (shipped 2026-05-04)
- ✅ **v2.5 Cloud Run & Bug Fixes** — Phases 35–38 (shipped 2026-06-01)
- ✅ **v2.6 Documentation & Card Redesign** — Phases 39–41 (shipped 2026-06-08)
- ✅ **v2.7 Ops Tooling** — Phases 42–43 (shipped 2026-06-12)
- ✅ **v2.8 Filters & Cloud Ops Cleanup** — Phases 44–46 (shipped 2026-06-17)
- ✅ **v2.9 Ops Docs & Local DB Migration** — Phases 47–49 (shipped 2026-06-19)
- ✅ **v3.0 Viewer Access & Cup Penalties** — Phases 50–52 (shipped 2026-06-23)
- ✅ **v3.1 Deployment Doc Fixes** — Phases 53–54 (shipped 2026-06-25)
- ✅ **v3.2 Frontend Fixes — Auth Redirect & Penalty Display** — Phase 55 (shipped 2026-06-27)
- ✅ **v3.3 Player View Fixes & Polish** — Phases 56–58 (shipped 2026-07-01)
- ✅ **v3.4 Tech Debt & Sharing Explorations** — Phases 59–62 (shipped 2026-07-05)
- ✅ **v3.5 Cloud Cost Finalize & Tournament Polish** — Phases 63–65 (shipped 2026-07-12)
- ✅ **v3.6 Cloud-Primary Transition & Architecture Docs** — Phases 66–69 (shipped 2026-07-16)
- ✅ **v4.0 Product Redesign — Roster, Positions & Match View** — Phases 70–74 (shipped 2026-07-26)
- ✅ **v4.1 Design Consistency, Match Events UX & Guard Extraction** — Phases 75–77 (shipped 2026-08-03)
- ✅ **v4.2 Debt Paydown, Ops Hardening & UX Fixes** — Phases 78–83 (shipped 2026-08-22)
- 🚧 **v4.3 Test Gate Integrity & Debt Paydown** — Phases 84–87 (in progress)

---

## Phases

_All phases 1–83 (v0.1–v4.2) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v4.2-ROADMAP.md` for the phases 78–83 breakdown._

### 🚧 v4.3 Test Gate Integrity & Debt Paydown (Phases 84–87, in progress)

**Milestone Goal:** Make the deploy gates actually gate what they claim, and clear the
accumulated todo backlog.

**Note on structure:** `config.json` sets `granularity: "coarse"`, but this milestone's roadmap
was scoped explicitly per the operator's hard constraints (2026-08-23), not a generic compression
pass:

- TEST-07/08/09 (Failsafe) is its own phase, alone — the source todo is explicit that turning
  seven never-executed ITs green is unbounded work, and the fix touches the file that gates both
  deploys, so it must not be folded into a feature phase.

- TEST-09's quarantine policy (green in CI *or* `@Disabled` with a todo naming why) is settled;
  the phase is not scoped as "all seven green."

- TEST-10/11/12 are CI-wiring-adjacent, touching the same files (`ci-wiring.test.sh`, both
  workflows) — grouped to avoid repeated churn in a self-referential suite.

- OPS-17/18 and RUN-06 are deploy/script-path work, grouped together.
- UX-11/12/13 are frontend and share one mandatory test-gate run.

**Phase dropped at approval (2026-08-23).** A proposed "Backend Hygiene Regression Lock" phase for
TEST-13/14 was removed before any work began. Roadmapping verified against the live repo that both
fixes had already shipped in v4.2 (as BACK-02/BACK-03) **and** are already enforced —
`NoDeprecatedMockAnnotationsTest` and `PlayerBuilderDefaultsTest` both exist and pass, `backend/src`
has zero `@MockBean`/`@SpyBean` hits, and `Player.java` carries both `@Builder.Default`
annotations. The phase's only real content was moving two stale todo files to `completed/`, which
was done as a quick task instead. The same audit found TEST-10/11 already satisfied and enforced by
`ci-wiring.test.sh`'s `[D-07]` block; those stay mapped to Phase 85, whose genuine work is TEST-12.

- [x] **Phase 84: Failsafe Binding & IT Quarantine** - Bind Failsafe so the seven Testcontainers ITs actually run in CI and gate a deploy, add a non-vacuity guard, and settle every IT into a known state (completed 2026-08-28)
- [x] **Phase 85: CI Wiring Integrity** - Give `ci-wiring.test.sh` a real-runtime self-check instead of a static-vs-static comparison, and keep every bash suite wired and executable by enforcement (completed 2026-08-29)
- [x] **Phase 86: Deploy Path Consistency** - Run the backend-origin gate on the local deploy path too, close the importer guard's query-string blind spot, and enforce Cloud Run min-instances parity across both deploy paths (completed 2026-08-30)
- [x] **Phase 87: Frontend Fixes** - Fix the mid-word-clipped tournament badge, the scroll-position bleed across route navigation, and bring the import tables onto the roster table treatment (completed 2026-08-31)

## Phase Details

### Phase 84: Failsafe Binding & IT Quarantine

**Goal**: The seven Testcontainers ITs actually gate a deploy — bound, executed, and each in a known state — with a guard that can never again silently report a green `verify` while running zero of them.
**Depends on**: Nothing — recommended to run first. It carries the milestone's only unbounded-duration risk (the source todo lists five unknowns that can only be resolved by running the ITs together in CI for the first time); surfacing that risk early protects the rest of the milestone's sequencing.
**Requirements**: TEST-07, TEST-08, TEST-09
**Success Criteria** (what must be TRUE):

  1. **MET** — `backend/pom.xml` binds the Failsafe plugin to the `integration-test`/`verify` goals (84-01), and `mvn --batch-mode verify` — the exact command both CI workflows run — visibly executed all seven `*IT.java` classes (`MatchControllerIT`, `PlayerControllerIT`, `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`, `AggregateStatsControllerIT`, `TournamentControllerIT`, `V13BackfillMigrationIT`) in its "Running ..." log on a real cold runner — Railway CI/CD run [32923081416](https://github.com/jaimegag/futbold/actions/runs/32923081416), 2026-08-26.
  2. **MET (bounded — see the closing note on wording)** — round 4 (84-14..84-17, D-09: fix properties, not spellings) closed all three bypasses this criterion previously named as open. Each was independently re-reproduced by the phase verifier against the live, unmutated code as apply-mutation -> observe RED -> revert -> `git diff --exit-code` clean, rather than taken from any SUMMARY's self-report: (a) `<skipITs>true</skipITs>` in the Failsafe `<configuration>` now reds via `POM-CONFIG-KEYSET`/`POM-SKIP-PROPERTY` — 84-16 closed the `<plugin>` element, its `<configuration>` node and its single `<execution>` as closed key sets, so a configuration key nobody has ever named is an offender by construction, and a skip reached through a Maven property is netted by a whole-document shape rule; (b) a trailing `exit 0` on its own line in the maven `run:` scalar now reds via `WF-RUN-BODY` — 84-15 constrains the comment-stripped, blank-stripped run body as a WHOLE program equal to the two-line allowed program, subsuming and replacing the old one-line `WF-INVOCATION` pin that constrained nothing else in the same scalar; (c) removing `test-backend` from `deploy.needs` now reds via `WF-DEPLOY-NEEDS-CLOSED` — 84-14 asserts set-equality between the deploy job's `needs:` array and the set of every non-deploy job in the file, with `WF-DEPLOY-UNCONDITIONAL` forbidding any `if:` key on the deploy job (a status-check condition would otherwise run the deploy even after `test-backend` failed). The verifier additionally reproduced round-3's CR-04 (job-level `continue-on-error`) and CR-06 (commented-out `set -o pipefail`), plus three adversarial mutations named nowhere in this phase's plans or reviews (step-level `continue-on-error` on the maven step, a shadow second `<execution>`, and a `container:` node with `env:` on `test-backend`) — all failed closed, none produced a silent pass. **Operator decision (2026-08-28): both branches were taken.** The fourth bounded round was funded and executed, AND this criterion's absolute "can never again" wording is retired in favour of the bounded, property-scoped claim the guard actually supports — it closes named PROPERTIES of the parsed pom and workflow documents (never their text, per D-08), locked by a 48-id bypass / 16-id healthy corpus that is the designated extension point for any newly discovered spelling. Seven residuals are named explicitly in CLAUDE.md and `scripts/__tests__/README.md`, including `container.env` and image-baked `ENV`, and a local `mvn verify` run with a test-skipping flag — neither of which any repo-resident static guard can reach. The Goal line above retains its original "can never again" aspiration as written at planning time; this criterion records how it was actually settled. Full evidence: `84-VERIFICATION.md`; advisory code-review findings (0 Critical): `84-REVIEW.md`.
  3. **MET** — all seven ITs ended the phase green in CI, zero quarantined (84-01's ledger, reconfirmed on the cold run above: `Tests run: 62, Failures: 0, Errors: 0, Skipped: 0`). The D-03/D-04 quarantine policy stands for future regressions but was never exercised.
  4. **MET** — both `test-backend` jobs (`ci-cloudrun.yml`, `ci-railway.yml`) are byte-identical (84-03) and Railway's `test-backend` passed end-to-end with Failsafe bound, Docker available, and the reaper disabled (D-05) — 108s cold, +78s over the 30s pre-phase baseline, well under the +180s D-01 refactor threshold. Cloud Run's identical job block was not separately dispatched this phase; the operator judged one cold run sufficient evidence for both byte-identical jobs (84-04-PLAN.md Task 1).

**Plans**: 17/17 plans executed — 84-01..84-08 executed; 84-09..84-13 a SECOND gap-closure round (2026-08-26, D-08: parse XML/YAML instead of line/regex matching); 84-14..84-17 a THIRD gap-closure round added 2026-08-27 per D-09, scoped to CR-01/CR-03/CR-05 of `84-REVIEW-GAPS2.md` and governed by one constraint — fix properties, not spellings, with an adversarial proof per property fix

Plans:
**Wave 1**

- [x] 84-01-PLAN.md — Bind Failsafe (tracer: prove `mvn verify` runs all seven ITs *and* goes red when one fails), then settle each of the seven into a known state per D-03/D-04

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 84-02-PLAN.md — Non-vacuity guard with teeth: a new `failsafe-binding` bash suite wired into both deploy gates, plus the observed zero-IT before/after that TEST-08 requires

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 84-03-PLAN.md — CI diagnosis: disable ryuk in both `test-backend` jobs only (D-05) and add a tested infrastructure-vs-assertion failure classifier instead of a retry (D-06)

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 84-04-PLAN.md — Operator dispatch on a cold runner (D-02 measurement, D-01 threshold), then reset CLAUDE.md, close the source todo, and repoint every live citation

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 84-05-PLAN.md — (gap closure) Close the reproduced unbind bypasses: structural `<build><plugins>` scoping (CR-01), an anchored CI command line plus skip-flag absence (CR-02), the execution-level-configuration landmine (WR-01), and the dangling todo citations (WR-05) — each proven by an observed RED-on-mutation

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 84-06-PLAN.md — (gap closure) Give the D-03 quarantine ledger observed teeth: extract it as a parameterized function and exercise all four verdicts against synthetic fixtures, closing 84-VERIFICATION.md's only behavior-unverified item (IN-01)

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 84-07-PLAN.md — (gap closure) Make the D-06 classifier's verdict trustworthy: reachable INFRASTRUCTURE (WR-02), no misrouted assertion failures (WR-03), inert evidence excerpts (IN-04), and a `bash`-invoked subject (WR-04)

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 84-08-PLAN.md — (gap closure) Reconcile CLAUDE.md with what the guard actually delivers — an enumerated evidenced coverage list plus the two boundaries it cannot cover — then a final green sweep across every gate this phase touched

**Wave 9** *(blocked on Wave 8 completion)*

- [x] 84-09-PLAN.md — (gap closure) Tracer: switch the guard onto a real parser per D-08 — `yq` v4 for both `backend/pom.xml` and the two workflows, hard-failing when absent in either environment — and close the two reproduced bypasses (trailing comment on the `<pluginManagement>` boundary tag; `|| true` / `; exit 0` laundering the exit code)

**Wave 10** *(blocked on Wave 9 completion)*

- [x] 84-10-PLAN.md — (gap closure) Finish the migration: every remaining pom and workflow rule becomes a parsed-document query, closing WR-01/WR-02/WR-03/IN-01/IN-02/IN-03/IN-04 as consequences, plus a shipped assertion that makes the D-08 rule self-enforcing

**Wave 11** *(blocked on Wave 10 completion)*

- [x] 84-11-PLAN.md — (gap closure) Regression lock: a 24-entry bypass corpus that must all go RED and an 8-entry healthy corpus that must all stay GREEN, at four count-stable assertions, with the harness proven non-vacuous in both stub directions

**Wave 12** *(blocked on Wave 11 completion)*

- [x] 84-12-PLAN.md — (gap closure) Make the D-06 classifier's verdict trustworthy on a REAL captured log in both directions (CR-01/WR-05/WR-07), and close the D-03 ledger's blind spot for the fully-qualified `@Disabled` spelling (WR-04)

**Wave 13** *(blocked on Wave 12 completion)*

- [x] 84-13-PLAN.md — (gap closure) Reconcile CLAUDE.md against recorded evidence, deleting every claim without a mutation proof (WR-06), document the new parser prerequisite, complete the README's runnable block (WR-08), and run the final gate sweep

**Wave 14** *(blocked on Wave 13 completion)*

- [x] 84-14-PLAN.md — (gap closure, round 3) Tracer: assert the missing rule (CR-05) — the deploy job must wait on every job in its workflow file, as a set rather than a named list, in BOTH workflows — closing the job-level continue-on-error route (CR-04) and the deploy job's own condition key as consequences, and make the corpus harness report a mutation that silently did nothing (WR-03) before the next two plans extend it

**Wave 15** *(blocked on Wave 14 completion)*

- [x] 84-15-PLAN.md — (gap closure, round 3) Constrain the maven step's whole shell program to the exact allowed two-line program (CR-03), subsuming and deleting the single-line anchor, the pipefail check (CR-06) and the retry text probe (WR-05); close the step's env key set (WR-06) and the job- and workflow-level nodes that cascade into it; pin the classifier's invocation and guard as whole values (WR-01/WR-02)

**Wave 16** *(blocked on Wave 15 completion)*

- [x] 84-16-PLAN.md — (gap closure, round 3) Close the Failsafe element's key sets at all three levels so an unnamed parameter is an offender by construction (CR-01/CR-02), plus a whole-document shape rule for the maven property route the closed sets cannot see

**Wave 17** *(blocked on Wave 16 completion)*

- [x] 84-17-PLAN.md — (gap closure, round 3) Narrow the self-discipline assertion's label to what it checks (WR-04), replace CLAUDE.md's falsified reintroduction claim (WR-08), record each property's adversarial proof and stated boundary, name every deliberately-open residual, and sweep every gate

### Phase 85: CI Wiring Integrity

**Goal**: The CI wiring guard can detect its own drift instead of only cross-checking two static numbers against each other, and every bash suite on disk stays wired into both workflows and executable by an enforced check, not a point-in-time fix.
**Depends on**: Nothing (parallel with Phase 84 — touches `scripts/__tests__/` and both workflow files, not `backend/pom.xml`)
**Requirements**: TEST-10, TEST-11, TEST-12
**Success Criteria** (what must be TRUE):

  1. Every `*.test.sh` file under `scripts/__tests__/` is invoked by the `test-scripts` job in both `ci-cloudrun.yml` and `ci-railway.yml` — enumerated at run time, not off a hand-kept list — and a newly added, unwired suite fails the check instead of passing silently.
  2. Every suite meant to be directly executable (`*.test.sh`, excluding sourced-only `_helpers.sh`) carries the executable bit, enforced by an assertion that fails CI if one doesn't — not a one-time `chmod`.
  3. `ci-wiring.test.sh`'s quoted assertion-count figure — and every other suite's — is checked against that suite's own real runtime count, derived in-process from the live `PASS_COUNT + FAIL_COUNT` at the end of its own run, not only against the README's hand-maintained number — closing V-80-R1, the residual its own comment names as the trigger, after drifting three times (24 vs 26, 26 vs 39, 48 vs 49). **Restated in-phase (2026-08-29), following the same pattern Phase 84 used to retire criterion 2's absolute wording:** the original wording named a specific mechanism — "an env-sentinel self-run" — which was declined on 2026-08-15 on a cost estimate of roughly 16 seconds; measurement on 2026-08-28 disproved that estimate (the sentinel child actually costs 0.29s, not ~16s). The requirement was never that particular mechanism — it was always "checked against a real runtime count, not two static values" — and the in-process self-check landed here (D-01/D-03) satisfies that requirement without a second process.
  4. `ci-wiring.test.sh` stays green in both workflows after the reshape — observed `Results: 40 passed, 0 failed`, `wc -l` 355 (down from 453), wall clock ~1.8s against the ~28.6s baseline (`.planning/phases/85-ci-wiring-integrity/85-02-SUMMARY.md`). **Restated in-phase:** the central `[D-14]` re-run loop this criterion originally assumed would survive is deleted in full, not kept green — the property it provided is now supplied by composing `[D-07(1)]` (every suite on disk is invoked by both workflows) with every suite checking its own count.

**Plans**: 6/6 plans executed

**Wave 1**

- [x] 85-01-PLAN.md — Tracer: land the shared in-process self-count mechanism in `_helpers.sh` (D-01/D-02/D-03), wire ONE suite (`identity-scrub.test.sh`), and prove it goes RED on an off-by-one README figure and on a missing figure before any other call site is touched

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 85-02-PLAN.md — The reshape: delete the central `[D-14]` block in full (D-03/D-06) including the pinned literal and its `KNOWN LIMITATION` comment, add no compensating central check (D-04), and set the README figure from a real run rather than a predicted one
- [x] 85-03-PLAN.md — Expand the self-check to the nine remaining DB-free suites across all three tail shapes, one call site and one folded exit condition each, with no suite's reported count moving

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 85-04-PLAN.md — The twelfth call site: wire `db-migration.integration.test.sh` strictly on the normal completion path, prove by observation that the Docker-absent SKIPPED run reports no self-count verdict at all, and either exercise or explicitly name the Docker-up leg

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 85-05-PLAN.md — Prove TEST-10 and TEST-11 adversarially (D-07): an unwired probe suite must red `[D-07(1)]` and `[D-11]`, `chmod -x` must red `[D-07(2)]`, both reverted to a clean tree; the exec-bit check is deliberately not strengthened (D-08)

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 85-06-PLAN.md — Close the phase: rewrite ROADMAP criteria 3 and 4 in-phase (D-11), retire both folded todos on 85-05's recorded mutations, enforce D-09's line budget as a real gate, and sweep all 12 suites with zero gap-closure rounds (D-10)

### Phase 86: Deploy Path Consistency

**Goal**: Three deploy-path facts that are each duplicated today — the backend origin, the importer guard's query-string blind spot, and the Cloud Run min-instances literal — are each derived from, or checked against, a single source, so a value change in one path can't silently drift out of sync with the other.
**Depends on**: Nothing (parallel — touches `scripts/deploy-cloudrun.sh`, `scripts/lib/confirm-target.sh`, both prod importers, both workflow files, `docs/CLOUD-RUN-SETUP.md`; no file overlap with Phases 84/85)
**Requirements**: OPS-17, OPS-18, RUN-06
**Success Criteria** (what must be TRUE):

  1. The backend origin reaches both the local `deploy-cloudrun.sh` path and the CI `ci-cloudrun.yml` path from a single named source, or a fail-closed cross-path consistency check (extending the existing Phase 80 preflight) catches a mismatch before any build/`gcloud` call — a hostname change applied to only one path can no longer deploy successfully while silently breaking the other in the browser.
  2. A crafted DB URL carrying a `?host=` or `?dbname=` query string is rejected by the importers' guard (`scripts/lib/confirm-target.sh`) exactly as `seed-demo.sh`'s `guard_url()` already rejects it, proven by a new golden-case test — not just code inspection. **Restated in-phase (2026-08-29), following Phase 85's pattern:** the original wording demanded rejection "exactly as `seed-demo.sh`'s `guard_url()` already rejects it" — a blanket rejection of every query string. That is unsafe for these importers (Phase 86 D-02): `guard_url()` fronts a local throwaway `futbold_demo` database that needs no connection parameters, while the importers front production, where `?sslmode=require` is legitimate and frequently mandatory against managed Postgres — blanket parity would reject valid production URLs and block real imports. The property actually required was that a crafted URL cannot redirect a confirmed-safe target. What shipped rejects exactly five libpq connection-overriding parameters — `host`, `hostaddr`, `port`, `dbname`, `service` — case-insensitively, plus any percent-encoded parameter key, while letting every other parameter through, and it now runs before either importer opens a connection. Evidence: `confirm-target.test.sh`'s golden case 10, which carries a `?host=` payload and moved from deriving `futbold` to rejecting, plus the per-keyword rejection/passthrough matrix — see `86-01-SUMMARY.md`.
  3. Cloud Run backend `--min-instances` is read from one parameterized source consumed by both `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`, rather than the literal `1` appearing independently in each file. **Restated in-phase (2026-08-29), following Phase 85's pattern:** the original wording named a mechanism — min-instances "read from one parameterized source consumed by both" — and a shared bash/YAML source was considered and declined (Phase 86 D-07), because it needs cross-language plumbing between bash and GitHub Actions YAML and adds a file the workflow must source correctly before every `gcloud` call, for no gain over the property actually required: that the value cannot silently drift between the two deploy paths. That property is satisfied by a consistency check asserting both files carry the same values — deliberately widened per Phase 86 D-08 to cover both services and all four literals, backend `1` and frontend `0`, since the frontend's scale-to-zero is as documented and as able to drift as the backend's always-warm setting. Evidence: the `[RUN-06]` block in `ci-wiring.test.sh` and three adversarial mutations (workflow side, script side, duplicated flag) each observed RED by name and reverted — see `86-03-SUMMARY.md`.
  4. `confirm-target.test.sh` and `db-migration.integration.test.sh` both stay green after the guard change, and a real or stubbed Cloud Run deploy still succeeds with the parameterized min-instances value applied. **Restated in-phase (2026-08-29):** this criterion's final clause read "...a real or stubbed Cloud Run deploy still succeeds with the **parameterized min-instances value** applied" — nothing is parameterized under Phase 86 D-07's chosen route (two independent literals cross-checked by a test), so that clause was not satisfiable as written. The first clause (`confirm-target.test.sh` / `db-migration.integration.test.sh` staying green) and the "real or stubbed" wording are correct as written and are unchanged; "the parameterized min-instances value" is amended to "the consistency-enforced min-instances value" under the same Phase 86 D-07 rationale as criterion 3 above, with the same evidence — see `86-03-SUMMARY.md`.

**Plans**: 3/3 plans executed

Plans:
**Wave 1**

- [x] 86-01-PLAN.md — OPS-18: reject the five libpq connection-overriding query parameters in the shared importer guard (D-01), naming the canonical keyword rather than the raw key, deliberately diverging from `seed-demo.sh`'s blanket rule (D-02), proven by golden case 10 flipping from "derives futbold" to "rejects"; also hoist each importer's existing `derive_target_db` call above its first `psql` so nothing connects with an unvalidated URL

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 86-02-PLAN.md — OPS-17: run Phase 80's extracted origin gate on the local deploy path too (D-06), called unconditionally immediately before the frontend `docker build` (D-12), without renaming `BACKEND_URL`/`VITE_API_URL` (D-05), proven against a stubbed `gcloud` (D-09); document the gate's new local prerequisites and the fresh-project bootstrap step, and retire the 2026-08-07 todo on the transitive-consistency argument

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 86-03-PLAN.md — RUN-06: assert min-instances parity across both deploy files for both services (D-07 / Phase 86 D-08) in `ci-wiring.test.sh`'s existing grep/awk idiom with no yq and no meta-assertions (Phase 86 D-13), structurally non-vacuous and proven RED by three reverted mutations, then amend ROADMAP criteria 2, 3 and 4 plus the three REQUIREMENTS.md descriptions in-phase (Phase 86 D-11) and measure the phase against D-14's hard 22-line budget

### Phase 87: Frontend Fixes

**Goal**: Three carried frontend defects are closed with no new product surface — a mid-word-clipped tournament badge, scroll offset bleeding across route navigation, and the import tables' visual inconsistency with the rest of the app.
**Depends on**: Nothing (parallel — frontend only, no overlap with Phases 84–86)
**Requirements**: UX-11, UX-12, UX-13
**Success Criteria** (what must be TRUE):

  1. A long tournament name on `/matches/{id}` is bounded deliberately (ellipsis or wrap) rather than hard-clipped mid-word; the truncating element is not a `<button>` (per CLAUDE.md, `truncate`/`text-ellipsis` on a button is inert), and a test asserts *which element* carries the truncation class — jsdom cannot observe overflow, so a class-presence-only assertion doesn't prove the fix.
  2. Navigating forward (`PUSH`/`REPLACE`) to a new route lands the user at the top of that page; navigating back (`POP`) still preserves the previous scroll position on a long list page (`/roster`, the cup bracket) in both directions — a blanket scroll-to-top is explicitly wrong here per the source todo's caution.
  3. Both import tables read as the roster treatment — the maroon header and row values still have exactly one definition — with no behavior regression to the existing preview/history flows. **Restated in-phase (2026-08-30), following the Phase 85/86 pattern:** the original wording read "`ImportHistoryTable` and `ImportPreviewTable` carry the same `BrandTable`/`PageShell` roster-table treatment as the tables converted in v4.0/v4.1, with no behavior regression to the existing preview/history flows" — naming a `BrandTable` mechanism Phase 87 D-03 and D-04 deliberately did not build. `BrandTable` opens `hidden md:block` (`brand-table.tsx:44`), so adopting it without a new `md:hidden` card stack would remove each table on phones; for the preview specifically it would also drop the `max-h-72` cap, letting a long CSV push the dialog's Confirm and Cancel buttons off-screen — both real behavior regressions, which this very criterion forbids. This is the same carve-out Phase 75 made as D-11/D-16 for `LeagueStandingsTable`, recorded in `brand-table.tsx`'s own header comment at lines 7-15: import the two exported class constants and restyle in place, never consume the `BrandTable` component. `PageShell` is **already applied** to `/import` (`ImportPage.tsx:18`), so that half of the criterion was already true before the phase began and required no work. Evidence: `87-02-SUMMARY.md`, `ImportHistoryTable.test.tsx`, `ImportPreviewTable.test.tsx`. The "no behavior regression to the existing preview/history flows" clause is preserved unchanged from the original.
  4. `cd frontend && npm run lint && npm run test && npm run build` passes (unit suite run with `--no-file-parallelism` per CLAUDE.md — flaky under default parallelism on this box).

**Plans**: 2/2 plans executed

Plans:
**Wave 1**

- [x] 87-01-PLAN.md — UX-11 + UX-12: bound the tournament badge at the `MatchDetailPage` call site and leave `badgeVariants` alone (D-07), proven by an element-identity assertion (D-08). **Restated in-phase (2026-08-31), following this phase's own D-05 pattern:** the original wording read "with a `max-w-` literal plus `text-ellipsis`" and "the truncating element is the Badge's `SPAN` and not a `BUTTON`". That shape did not truncate — `badgeVariants` opens `inline-flex`, so the name was an anonymous flex item that `text-overflow` never clips, and `justify-content: center` clipped it at both ends with no ellipsis. Code review found it (CR-01, `87-REVIEW.md`); fixed in `c63af0c` by moving the truncation onto an inner `<span className="truncate block min-w-0">` with `max-w-[12rem] min-w-0` on the Badge — CLAUDE.md's prescribed G-82-B shape, which the plan had explicitly prohibited on tag-based reasoning that did not account for the display. `badge.tsx` stays byte-identical, so D-07's real constraint holds. D-08 now asserts the truncating element is NOT the `data-slot="badge"` element; the paint was verified in headless Chrome, since jsdom cannot observe it; add a `ScrollToTop` effect mounted inside `<BrowserRouter>` that resets on `PUSH`/`REPLACE` and preserves on `POP`, accepting that Phase 82's `← Back` `<Link>` is a PUSH rather than adding navigation state (D-01), proven by a `window.scrollTo` spy over five navigation branches (D-02)

**Wave 2** *(blocked on Wave 1 completion — shared frontend build/test working tree, not shared source)*

- [x] 87-02-PLAN.md — UX-13: restyle both import tables IN PLACE on the `LeagueStandingsTable` precedent, importing `BRAND_TABLE_HEADER_CLASS`/`BRAND_TABLE_ROW_CLASS` with no TanStack added to `ImportHistoryTable` and no `BrandTable` swap for `ImportPreviewTable` (D-03/D-03a/D-04), since `BrandTable` is `hidden md:block` and would delete each table on phones and drop the preview's `max-h-72` cap; pin the treatment with one thin styling test per table and no import-flow characterization coverage (D-06); then restate ROADMAP criterion 3 and the REQUIREMENTS.md UX-13 description in-phase to the property actually delivered (D-05)

**UI hint**: yes

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 84 — Failsafe Binding & IT Quarantine | 17/17 | Complete    | 2026-08-28 |
| 85 — CI Wiring Integrity | 6/6 | Complete    | 2026-08-29 |
| 86 — Deploy Path Consistency | 3/3 | Complete    | 2026-08-30 |
| 87 — Frontend Fixes | 2/2 | Complete    | 2026-08-31 |

Phases 1–83 (v0.1–v4.2): all complete — see `.planning/milestones/` for per-milestone detail.

---

## Backlog

_(empty)_

---
## Milestone Log

- Roadmap created: 2026-02-27
- v0.1 archived: 2026-03-02
- v1.0 archived: 2026-03-08
- v1.1 archived: 2026-03-13
- v1.2 archived: 2026-03-19
- v1.3 archived: 2026-03-22
- v1.4 archived: 2026-03-25
- v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)
- v1.6 archived: 2026-04-02
- v2.0 archived: 2026-04-11
- v2.1 archived: 2026-04-15
- v2.2 archived: 2026-04-21
- v2.3 archived: 2026-04-27
- v2.4 archived: 2026-05-04
- v2.5 archived: 2026-06-01
- v2.6 archived: 2026-06-08
- v2.7 archived: 2026-06-12
- v2.8 archived: 2026-06-17
- v2.9 archived: 2026-06-19
- v3.0 archived: 2026-06-23
- v3.1 archived: 2026-06-25
- v3.2 archived: 2026-06-27
- v3.3 archived: 2026-07-01
- v3.4 started: 2026-07-01
- v3.4 archived: 2026-07-05
- v3.5 started: 2026-07-07
- v3.5 archived: 2026-07-12
- v3.6 started: 2026-07-12
- v3.6 archived: 2026-07-16
- v4.0 started: 2026-07-18
- v4.0 archived: 2026-07-26
- v4.1 started: 2026-07-27
- v4.1 archived: 2026-08-03
- v4.2 started: 2026-08-04
- v4.2 archived: 2026-08-22
- v4.3 started: 2026-08-23
