# Futbold — Project Guidelines

## Stack

- **Backend:** Spring Boot 3, Spring Data JPA, Flyway, Postgres 16
- **Frontend:** React 19, Vite, TanStack Query v5, TanStack Table v8, React Hook Form v5, Zod v4, shadcn/ui (new-york style, slate base), Tailwind v4
- **Dev DB:** Homebrew postgresql@16 — Docker Desktop IS installed; `docker-compose.yml` usable locally and in CI/prod
- **Deploy:** Google Cloud Run is the only live deploy target (`.github/workflows/ci-cloudrun.yml`). Railway is paused since Phase 125: its workflow, runbooks and scripts stay in the repo, so a restart needs no repo change beyond reverting the paused wording; the Railway project itself is rebuilt per `docs/RAILWAY-TEARDOWN.md`, step 5. Teardown and restart steps: `docs/RAILWAY-TEARDOWN.md`.

## Package Structure

Backend follows `com.futbold.<feature>/` per feature slice (e.g. `player/`, `tournament/`, `match/`).
Frontend features live in `frontend/src/features/<feature>/`.

## Testing & Verification

### Calibration — read before adding any test, guard, or hardening round

**This project has one developer and one manager user.** Test and guard work must be sized to that
reality. These rules OVERRIDE any generic instinct toward exhaustiveness, and they bound *meta*-work
(guards, guards-on-guards, hardening rounds) — they do NOT loosen the application test suites
described below, which still gate as written. Rule 2(b) is the one mandate rather than a bound: found
defects are fixed by default and do not count against the round limit.

Why this exists: Phase 84 (v4.3) ran 17 plans and four adversarial rounds. Every bypass closed after
round 2 required *deliberately editing `backend/pom.xml` or a workflow file to defeat your own deploy
gate*. That is not a threat model for this project — it treats the repo owner as the attacker.

1. **Guard against accidents and regressions, never against sabotage by the repo owner.** If the only
   way to trip a proposed check is a deliberate edit by the one person holding commit rights, that is
   a decision, not a threat — do not build the check. Test: *could this happen by mistake, in a hurry,
   or via a dependency bump?* If no, stop.
2. **Bound rounds of new guards; fix found defects by default.**
   - **(a) New guards and hardening: one gap-closure round per phase, then stop.** Adversarial review
     is unbounded by construction — a motivated reviewer can always find one more spelling, so "the
     last review found something" is never a stopping condition. After the first gap-closure round,
     remaining proposals for new guards, checks or hardening are recorded as NAMED RESIDUALS and the
     phase closes. A second round needs a specific reason the user approves.
   - **(b) Found defects: fixed in the current plan by default (or by the route below).** A defect
     in anything the repo ships or runs (application code, configuration, build, CI and deploy files,
     scripts and tests, or docs) that a code review (any CR/BL/WR/IN finding), verification,
     security audit, milestone audit or UAT turns up is fixed in the phase under way when it is
     found (in the plan under way or in a fix plan added to that phase), whatever round it surfaces
     in: the round limit in (a) does not apply to it. If no phase is under way, it is fixed in a
     `/gsd-quick` task, or in a phase added to the current milestone when the fix needs planning;
     between milestones, in a `/gsd-quick` task. **Where (a) ends and (b) begins:** a finding that an
     existing test-side guard (a script under `scripts/__tests__/`, a unit or integration test, or a
     CI check) misses another spelling, route or shape it does not already claim to cover is
     hardening under (a), not a defect under (b), and rule 1 screens it first: a bypass that only a
     deliberate owner edit can reach is not built at all. Application controls (authentication and
     authorization rules, token checks, `ProtectedRoute`, `confirm()` prompts, the prod-import
     confirmation) are shipped behavior: a gap in one is a defect under (b), and rule 1 does not
     screen it. A test-side guard that is wrong on an input it already documents or tests (it reds a
     healthy build, or passes a case its own comments, docs or test corpus say it catches) is a
     defect under (b). Where the defect is in behavior a test can observe, the fix includes the
     regression test that proves it; that test is part of the fix, not a new guard round, and any
     check beyond that single regression test falls under (a). A docs-only fix needs no test (see
     the cheap-prose case below). Carrying a defect forward instead needs a written reason in the
     SUMMARY, VERIFICATION, UAT, REVIEW-FIX, SECURITY or MILESTONE-AUDIT record that carries it
     (for example "the review itself says no fix is needed", or "this is really a new feature"); it
     is then recorded as a NAMED RESIDUAL with that reason.
   - **Cheap prose fixes are the simplest case of (b).** A finding whose fix is a small wording
     correction to docs or comments (no new test, guard, check, or behavior change) is fixed, not
     carried as a residual, whatever round it surfaces in. A known-wrong sentence is never left in
     place.
3. **Proportionality ceiling — a guard may not outgrow what it guards.** Compare with `wc -l`
   against the specific thing a file guards, never a shared repository-wide budget. A single global
   line ceiling over `scripts/__tests__/` used to serve this rule and coupled suites that guard
   nothing in common: closing a real safety residual in `confirm-target.test.sh` once had "delete
   rules from `failsafe-binding.test.sh`" as its only funding alternative, purely because both
   suites shared one number. The metric's shape was the defect, so the fix is per-suite: name what a
   file guards and justify its extension against that subject's size. **No number** — a figure set
   today would be reverse-engineered exactly like the retired ceiling, exempting on day one the file
   most needing discipline: any ratio loose enough for `confirm-target.test.sh` reds
   `failsafe-binding.test.sh` immediately. **`failsafe-binding.test.sh` was the one plainly
   disproportionate suite; the named paydown was executed in Phase 95** (re-derive with `wc -l`,
   don't trust a figure: **2,051 lines** guarding one `pom.xml` + two CI workflow files, 596 lines
   combined — down from 2,136 pre-phase). The corpus machinery (mutation appliers, fixture helpers,
   corpus drivers) collapsed onto a delimited-record table consumed by four generic ops
   (`after-line`/`before-line`/`replace-in-line`/`delete-line`) plus one dispatcher
   (`apply_corpus_mutation`) routing exactly ten genuinely structural ids to named branches — the
   ~40 near-identical hand-written branches this replaced are gone, and the two former appliers
   (`apply_bypass_mutation`/`apply_healthy_mutation`) no longer exist. The verdict logic that
   decides pass/fail (`pom_binding_offenders`, `workflow_gate_offenders`, `ledger_offenders`) is
   untouched — byte-identical to pre-phase, proven by a before/after offender-and-fixture capture
   over all 42 corpus ids. Re-derive don't trust a figure remains the rule for any future check on
   this file; **no ratio or threshold is installed here** — a number set today would be
   reverse-engineered exactly like the retired ceiling. Paydown direction stays the corpus
   machinery, never the verdict functions, should this suite ever grow disproportionate again.
4. **Threat registers scale to the app.** 110 STRIDE entries for a youth-soccer roster app is theatre.
   Where a phase takes no untrusted external input, a short register of realistic failure modes is
   sufficient — say so explicitly rather than enumerating for completeness.
5. **Don't build a checker for the checker.** A test that runs in CI and fails loudly beats a static
   guard asserting the CI config is shaped correctly. Each layer of indirection must earn itself.

**When these rules conflict with a plan already written, the rules win** — say so and cut the plan
down rather than executing it as scoped.


- **Frontend test gate — run it, don't assume it ran.** Any plan/phase that touches `frontend/` MUST run `cd frontend && npm run lint && npm run test` (and `npm run build` for the type-check) as part of its verification, and MUST NOT mark the plan/phase complete while that suite is red. The unit suite is `vitest run` (one-shot, non-watch).
- **Why this is a manual rule:** CI's `test-frontend` job gates **both** deploy workflows — `Cloud Run CI/CD`, the only live deploy, and the manual `Railway CI/CD`, paused since Phase 125 — on this exact suite (type-check → lint → unit tests). Both workflows carry an identical `test-backend` / `test-frontend` / `test-scripts` / `security-scan` job set, and both gate `deploy` on all four. GSD's automatic post-merge test gate does **not** run on this monorepo — the repo root has no `package.json`/`Makefile` to sniff, and the gate's `timeout`-wrapped command also fails on this macOS box (no `timeout` binary). So a green local milestone can still push a red test to CI (this happened once: a stale Phase 44 queryKey seed broke `PlayerTradingCard.test.tsx` and was only caught in CI). The executor/verifier must run the frontend suite explicitly.
- **Backend tests:** `cd backend && ./mvnw -B test` runs `*Test.java` only — the fast, unit-only
  subset, no Docker needed. CI's `test-backend` job in both workflows runs the superset
  `./mvnw --batch-mode verify` (see below), which additionally executes the eleven `*IT.java`
  Testcontainers integration tests. Run `./mvnw -B test` locally when backend code changes; on its own
  it proves nothing about IT-backed behavior. Maven runs only through the committed wrapper
  (`backend/mvnw`, version and sha256 pinned in `backend/.mvn/wrapper/maven-wrapper.properties`); a
  system Maven on PATH is never used.
- **`*IT.java` integration tests DO run in CI and gate both deploys.** `backend/pom.xml` binds
  Failsafe to the `integration-test` and `verify` goals with `failIfNoTests=true`, so a `verify`
  matching zero ITs fails the build instead of reporting a silent green. Fixed in Phase 84
  (2026-08-26); from 2026-08-17 until then, no IT ran in CI at all.
  - **Use `./mvnw -B verify`** (Docker required) to prove IT-backed behavior. `./mvnw -B test` stays the
    fast unit-only path (`*Test.java`, no Docker). `./mvnw -B test -Dtest=ClassName` is still useful for
    iterating on one class.
  - **The eleven ITs, all green, zero quarantined:** `CsvImportReimportParseIT`, `MatchControllerIT`, `PlayerControllerIT`,
    `PlayerLastSeasonTieBreakIT`, `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`, `AggregateStatsControllerIT`,
    `TournamentControllerIT`, `V13BackfillMigrationIT`, `V16PositionRewriteMigrationIT`, `V17MatchFormationMigrationIT`.
  - **Quarantine policy (D-03), in force for any future regression:** an `@Disabled` IT needs a
    specific written reason, a filed todo naming the class, and CI-log visibility. Enforced by
    `ledger_offenders()` in `scripts/__tests__/failsafe-binding.test.sh`, which matches `@Disabled`
    by annotation shape (short form, fully-qualified form, and same-line `@Test @Disabled(...)` all
    count; `@DisabledOnOs` and commented mentions do not).

- **The TEST-08 guard (`scripts/__tests__/failsafe-binding.test.sh`) — how to extend it.**
  It decides every `backend/pom.xml` and workflow verdict by PARSING with mikefarah `yq`, never
  by matching their text (D-08). Rules are closed properties of the parsed documents: the deploy
  job's `needs:` array must equal the set of all other jobs and carry no `if:`; the maven step's
  `run:` body, its env, and the two cascading env nodes are pinned whole; the Failsafe `<plugin>`,
  `<configuration>` and `<execution>` nodes are closed key sets.
  - **`BYPASS_CORPUS` / `HEALTHY_CORPUS` is the durable guarantee and the designated extension point.**
    Each id mutates a copy of the live pom/workflow into a `mktemp` fixture (never committed) and runs
    it through the SAME shipped verdict functions the live check calls, and (D-89-01) declares the
    exact offender-code set that mutation must produce, asserted as exact-set equality (never `>= 1`).
    As of D-89-06 the corpus is one id per distinct rule signature by construction — a spelling
    reaching a rule an existing id already reaches is the same test. **A new id is warranted only for
    a new rule signature or an accident-class regression — never another spelling, never a new grep
    pattern.** This exact-set corpus is now the sole durable guarantee; the separate self-discipline
    check once here was deleted (D-89-19) as name-shaped, not property-shaped (five of eight tested
    reintroduction spellings passed it unnoticed). `line_containing()`, `pom_failsafe_bounds()`,
    `wf_step_bounds()` still text-match by design — they derive fixtures, never decide a verdict.
  - **Prerequisites are RED on absence, never skipped.** A capability-probed mikefarah `yq`
    (`brew install yq`) decides every structural verdict and is verified explicitly at the top of
    `test-scripts` in both workflows.
    `perl` is needed only by the corpus's own fixture mutation and is NOT verified at preflight — a
    documented gap, not an oversight. `xmllint` was considered and rejected (absent from the
    `ubuntu-latest` manifest); no reference to it should exist in this repo's docs.

- **What this guard structurally cannot cover — these are permanent, not open work items:**
  1. **A local `./mvnw verify` with a test-skipping flag** still reports `BUILD SUCCESS` over zero ITs —
     the flag short-circuits Failsafe before it scans, so `failIfNoTests` never fires. Nothing here
     inspects a local invocation; the guard pins the *CI* workflow files only.
  2. **The binding is partly inherited from outside this repo.** `spring-boot-starter-parent`
     declares Failsafe in its `<pluginManagement>` with a `default` execution binding
     `integration-test`+`verify`; declaring the plugin bare in `<build><plugins>` activates it. The
     local `<execution id="integration-tests">` is deliberate redundant insurance against a future
     parent-version change and **must not be deleted** (see the pom's own Failsafe comment). No repo
     guard can see a parent-POM change — `~/.m2` is not a repo file.
  3. **A third-party Action exporting a variable into the job env** from inside the Action, and an
     image's baked-in `ENV`, are invisible to any rule over the workflow document. The `container`
     route is reached by forbidding a `container` node outright, not by reading `container.env`.

- **`test-backend` in both workflows fails on a flag that skips tests or hides their failures in a `maven.config` or `jvm.config` file in `backend/.mvn/`** (any `skip` in any case, `failIfNoSpecifiedTests`, `maven.test.failure.ignore`, `--fail-never`, `-fn` as a whole token, and `test=` or `it.test=` after `-D` or `--define`, joined directly, by `=`, by a space or by a line break), naming the file and the flag, through `scripts/ci-check-maven-config.sh`, proved by `scripts/__tests__/ci-check-maven-config.test.sh`. Any later spelling is accepted, not carried as a residual (TEST-31, Phase 151; TEST-32, Phase 155).

- **Reaper disabled in CI only (D-05).** `TESTCONTAINERS_RYUK_DISABLED=true` is set in the
  `test-backend` job of both workflows and *only* there — local runs keep ryuk. Runners discard the
  VM after the job, and a wedged Docker daemon reading as seven broken ITs was a measured failure
  mode. This is the one documented local/CI Testcontainers difference.

- **A red `test-backend` prints a classification banner first (D-06) — read it before assuming a
  defect.** `scripts/ci-classify-backend-failure.sh` (behind `if: failure()`) reports INFRASTRUCTURE,
  TEST FAILURE, MIXED or UNKNOWN with a bounded, sanitised evidence excerpt. Sanitisation neutralises
  the `::marker::` workflow-command shape; it is a targeted mitigation, not a blanket
  "cannot inject" guarantee. **Container startup across the full IT set is genuinely flaky** (two of
  three pre-phase local runs failed on infrastructure, not assertions), so a red build is not
  automatically a code defect. There is deliberately **no retry** — masking a real regression behind
  an auto re-run was rejected in favour of correct diagnosis.
  - **Evidence standard for classifier changes: a real captured log, not a hand-written fixture.**
    A prior fixture asymmetry (infrastructure-side fixtures carried real preamble lines,
    assertion-side ones did not) is exactly what let an inverted verdict ship undetected.

- **D-01/D-02 refactor threshold — set from cold CI, not local.** `test-backend` took 30s pre-phase
  (zero ITs) and 108s post-phase (all seven) on the same cold runner: a **+78s delta**. The agreed
  bar for a shared/singleton-container refactor is a **+180s delta** on this job. 78s is well under
  it, so **the refactor is NOT justified today** — re-check against a fresh cold run only if a future
  IT addition pushes the delta near 180s.
  - **Provenance caveat:** that measurement is commit `272d458`, which predates every guard-hardening
    round. It evidences two things only — that the goal-binding + `failIfNoTests` change runs all
    seven ITs on a real cold runner, and the backend build's own wall-clock. **No rule in the guard
    suite has ever executed on a cold runner.**

- **Full Phase 84 history — four adversarial rounds, per-bypass reproductions, per-plan evidence — is
  in `.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/` (`84-REVIEW-GAPS.md`, `84-REVIEW-GAPS2.md`,
  `84-VERIFICATION.md`, `84-SECURITY.md`, and the per-plan SUMMARYs).** That directory is the system
  of record; this section is a summary and deliberately does not restate it. Two notes for anyone
  digging: the round-3 `84-REVIEW.md` (including its CR-02 captured `-DskipITs` maven output) was
  overwritten by a later review and survives only at commit `baf0bb7`; and at milestone close that
  phase directory is archived under `.planning/milestones/` (as `v4.3-phases/84-...`), so repoint
  rather than delete any citation that breaks.
  - Origin todo: `.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`.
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
- **DB-migration scripts test:** `bash scripts/__tests__/db-migration.integration.test.sh` — runs the real, unmodified `scripts/db-*.sh` export/import scripts end-to-end against an ephemeral `postgres:16` container on host port 55432 (never a real dev/prod database). Requires Docker running plus `psql`/`pg_dump` on PATH, both at major `PG_EXPECTED_MAJOR` (16, written once in `scripts/lib/pg-major.sh`; a newer `pg_dump` writes SQL the 16 server rejects; see `docs/DB-MIGRATION.md`), and the preflight exits 1 before the Docker check, naming the binary, the major found and the expected major, when either is not (TEST-30); prints a `SKIPPED` banner and exits 0 locally when Docker is unavailable, but hard-fails when `CI=true` — a green local run does not imply the CI leg ran. Covered by the `test-scripts` job in both `.github/workflows/ci-railway.yml` and `.github/workflows/ci-cloudrun.yml`; run locally whenever any `scripts/db-*.sh` file changes.
- **Security scan gate — the `security-scan` job in both workflows.** It runs `bash scripts/security-scan.sh`: the pinned trivy release (version and sha256 live only in that script; no third-party Action), fresh vulnerability and Java databases on every run, a Maven cache warm-up, then `backend/pom.xml`, `frontend/package-lock.json` (dev dependencies included) and both images built from the repo Dockerfiles, red on any HIGH or CRITICAL finding with a fix available that `.trivyignore.yaml` does not let through. It ends with one `SECURITY SCAN:` banner line (on the two red paths followed by one line of advice) saying which of three things happened: `SECURITY SCAN: PASSED` (exit 0), `FOUND` (exit 1: fix the finding, or triage it not-affected into `.trivyignore.yaml` with a reason, rule 2(b)) or `COULD NOT RUN` (exit 2: a scanner, database, Maven or image-build error, not a finding; there is deliberately no retry). The same command runs locally with Docker, and with `--posture` it is step 0 of the milestone Close procedure below. No test suite covers the script (rule 5): the job runs on every deploy and fails loudly.

## Planning Directory Archive Policy

This section exists so the next `/gsd-complete-milestone` is a decision already made, not one
re-litigated. It fires at the same moment as the "Doc-link gate" bullet directly above, and the
two should be read together — one says *when* to run the gate, this one says *what to do* before
running it.

### Classification table — every top-level `.planning/` entry, closed enumeration

A reader here should be able to answer "does this archive, stay live, or get deleted?" for
anything under `.planning/` without a judgment call. A "stays live" row is as load-bearing as an
"archive" row — its job is to make the "don't touch this" decision visible, not to leave it
unmentioned.

| Entry | Verdict | Why |
|---|---|---|
| `.planning/quick/` | archive | Into `.planning/milestones/quick/` the moment each quick task's SUMMARY is written — a quick task is finished as a property of itself, not of the milestone around it, so nothing waits for a milestone close. See "Two divergences from gsd-core" below for why the destination is unversioned. |
| `.planning/research/` | delete | The copies already living under `.planning/milestones/` (e.g. `.planning/milestones/v4.0-RESEARCH-SUMMARY.md`) are byte-identical. A live top-level copy only misrepresents which milestone it belongs to. |
| `.planning/ui-reviews/` | delete | `rm -rf` the whole directory, not just its contents. It is gitignored by path already, so a directory a later `/gsd-ui-review` recreates is still covered — there is no accident window here. |
| `.planning/sketches/` | archive | At close, into `.planning/milestones/<vX.Y>-sketches/`, **gated on `/gsd-sketch --wrap-up` running first** — a sketch is finished once its findings are extracted into a findings skill. Written as policy-only by Phase 91 (ROADMAP's archival criterion for that phase did not list `sketches/`); **first executed at the v4.4 close**, into `.planning/milestones/v4.4-sketches/`. That bucket holds sketches 001–009 — 001–005 are v4.0-era `PlayerTradingCard` work, so the version prefix records *when the directory was archived*, not which milestone each sketch belongs to. `MANIFEST.md` indexes the set and is the provenance of record, the same way each archived quick task's front matter is. |
| `.planning/seeds/` (dormant) | stays live | A dormant seed is *unstarted* work, not finished work — this is how `/gsd-new-milestone` surfaces it for reconsideration. Do not archive a seed just because it is currently dormant. |
| `.planning/seeds/` (resolved) | archive | Into `.planning/milestones/seeds/` — unversioned, mirroring the `.planning/milestones/quick/` precedent above: neither a v5.0 nor a v5.2 prefix would be correct here, since v5.0 resolved the seed and v5.2 is the one archiving it. The seed's own `resolved:` frontmatter (milestone, date, delivering phase) is the provenance record, more precise than any directory name could be. First executed in v5.2 Phase 101 (commit `db61c3fd`), moving `SEED-002` **mid-milestone, not at the close** — consistent with the `.planning/quick/` row above, since a resolved seed is finished as a property of itself. Expect `.planning/seeds/` to already be free of it when the v5.2 close runs; that is correct, not a missed step. |
| `.planning/todos/` | stays live (container) | Holds no files of its own — decomposed into the two child rows below, both of which stay live, so the directory itself is never moved or deleted as a unit. |
| `.planning/todos/completed/` | stays live | It is the resolution half of a two-directory state machine that `/gsd-audit-uat` and the close workflow both read, and this very file cites a path inside it by name elsewhere. Archiving it breaks a live citation for no benefit. |
| `.planning/todos/pending/` | stays live | The active work queue. |
| `.planning/debug/` (open sessions) | stays live | Active `/gsd-debug` sessions, one file per slug; the pre-close audit (`audit-open`) lists any not yet `resolved`; the debugger's own `knowledge-base.md` in that directory is a document, not a session, and `audit-open` skips it by name (`entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME`, with `const DEBUG_KNOWLEDGE_BASE_FILENAME = 'knowledge-base.md';`, verified against gsd-core 1.16.0 on 2026-10-07). First created in v5.6 (commit `727fe9f8`, the G-111-4 diagnosis). A session left at `diagnosed` after its fix shipped blocks a verified closeout, so resolve it rather than acknowledge it. |
| `.planning/debug/resolved/` | stays live | Where `/gsd-debug` looks up a resolved slug, so archiving it would break that lookup. It mirrors `.planning/todos/completed/`. Each session's own `resolved:`/`resolved_by:` frontmatter is the provenance record. First used at the v5.6 close. |
| `.planning/phases/` | archived per-milestone at close | Existing behavior, unchanged by this policy — moves into `.planning/milestones/<vX.Y>-phases/`. |
| `.planning/milestones/` | stays live | It is the archive itself. |
| `.planning/<vX.Y>-MILESTONE-AUDIT.md` | archive | Written at the top level by `/gsd-audit-milestone` while the milestone is open, moved into `.planning/milestones/` at close — every audit from v1.2 onward already lives there (the v4.2 move is commit `6464c09`). One file per milestone, so the top level holds at most one at a time. |
| `.planning/REQUIREMENTS.md` | delete (per-milestone) | `git rm`'d at every milestone close by design (e.g. commit `455f2d2`, `chore: remove REQUIREMENTS.md for v4.3 milestone`); absent between milestones until the next `/gsd-new-milestone`/requirements-definition step recreates it. See `doc-links.test.sh`'s `ALLOW_ABSENT` entry for the same fact from the other direction. |
| `.planning/STATE-ARCHIVE.md` | stays live | Written by gsd-core's `state prune` (and by `phase complete` while `workflow.auto_prune_state` is `true`), which appends old Decisions entries here so STATE.md stays near GSD's size target. It also holds the hand-trimmed STATE.md sections moved verbatim by quick task 261122-wwu, including the v4.2–v6.2 Deferred Items tables that MILESTONES.md cites as "STATE.md Deferred Items". Append-only, never moved, never deleted. First created 2026-11-22. |
| `.planning/WINDOWS.md`, `.planning/config.json`, `.planning/estimation-calibration.json`, `.planning/milestone.lock`, `.planning/state.json`, `.planning/PROJECT.md`, `.planning/MILESTONES.md`, `.planning/RETROSPECTIVE.md`, `.planning/ROADMAP.md`, `.planning/STATE.md` | stays live | Loose top-level files. Each is either a live cross-milestone record (`PROJECT.md`, `MILESTONES.md`, `RETROSPECTIVE.md`), the current milestone's active state (`ROADMAP.md`, `STATE.md`), or machine-owned config/lock state (`config.json`, `estimation-calibration.json`, `state.json`, `milestone.lock`, `WINDOWS.md`) — none of these are ever archived as a unit. |

### Close procedure — run these steps, in this order

0. **Run the security scan first — a red scan blocks the close.** From the repo root, with Docker running, Java 21 installed, and `jq` and `curl` on PATH (Apple-silicon macOS or x86_64 Linux, the only hosts with a pinned trivy build; Maven comes from the committed wrapper `backend/mvnw`, so no system Maven is needed): `bash scripts/security-scan.sh --posture`. It downloads the pinned trivy and fresh vulnerability databases itself and runs the same four-target gate as the `security-scan` deploy job. **Pass condition:** it prints `SECURITY SCAN: PASSED` and exits 0, meaning no HIGH or CRITICAL finding with a fix available outside `.trivyignore.yaml`. `FOUND` (exit 1) blocks the close until each finding is fixed, or triaged not-affected into `.trivyignore.yaml` as an entry scoped to its CVE id and version-pinned package purl with a `statement` giving the reason (rule 2(b)). `COULD NOT RUN` (exit 2) is a scanner, database or setup error, not a result: fix the cause and re-run, never close on it. On a pass, re-review every `.trivyignore.yaml` entry against current code (the script prints which entries matched a live finding) and remove any whose fix is now reachable within the current majors. **Record the result** as the one `**Security posture:**` line the script prints, added by hand to this milestone's entry in `.planning/MILESTONES.md` once `/gsd-complete-milestone` has written that entry (MILESTONES.md states the rule). The record lives in that file, so step 6 needs no new row. This step is numbered 0 so that steps 1–7, cited by number elsewhere, keep their numbers.
1. **Extend `ALLOW_ABSENT` in `scripts/__tests__/doc-links.test.sh`, or repoint the citation, FIRST — before any move or delete.** This is the general rule, and it is the one thing that would have prevented the v4.2 close's 11 broken references across 8 files: the moving/deleting commit is then green with no transient red, instead of citations dangling until a follow-up fix.
2. Move or delete each entry per the table above: `git mv` for an `archive` verdict, into the destination named in that row; `git rm -r` for a tracked `delete` verdict; plain `rm -rf` for a `delete` verdict that is entirely gitignored (nothing tracked to `git rm`). (`.planning/quick/` will typically already be empty at this point, per its row above — that is expected, not a gap: it archives continuously, not at close.)
3. Repoint any other live citation of a path that just moved or was deleted (for example, `.planning/STATE.md`'s `### Quick Tasks Completed` table — see the divergence noted below) in the same commit as the move. This includes each just-archived `*-VERIFICATION.md`'s own `covered_files`, which you repoint and re-fingerprint per "Repoint after the archive move" in § "Verification fingerprints", in this same commit. At the v6.4 close that applied to 141 and 142. **On gsd-core 1.26.0 or later, skip that report repoint:** confirm each moved report reads `passed` with `gsd_run query verification.status <phaseDir>`, and repoint only one that does not.
4. Run `bash scripts/__tests__/doc-links.test.sh` **in a clean checkout, not your working tree**, and confirm it prints "Results: N passed, 0 failed" before committing anything. Use a throwaway worktree — `git worktree add --detach "$(mktemp -d)/check" HEAD`, run the suite inside it, then `git worktree remove --force`. **A working-tree run is not evidence**: this suite decides "dead path" by whether a file exists on disk, so an untracked file that happens to sit in your tree makes a citation resolve locally that a clean checkout — and therefore CI — scores as dead. Phase 91 shipped exactly that: a `.planning/milestone.lock` citation gave 6 passed / 0 failed locally and 5 passed / 1 failed in a clean checkout, past both an executor's verify step and a code review (see `91-SECURITY.md`, "Materialized Threats"). This suite gates `test-scripts`, which gates `deploy` in both workflows, so a local-only green blocks both deploys on push.
5. Commit the move/delete and its citation repoints together — never split a move from the repoint of its own citations across two commits.
6. **Add a row to the classification table above for any new top-level `.planning/` entry that did not exist when this policy was last edited.** This is what keeps the enumeration closed — an entry with no row is exactly the silent-default failure mode that left `.planning/research/` stale for four milestones before anyone looked.
7. **Where one entry carries MORE THAN ONE row, re-run its distinguishing check after any edit to the table — the enumeration guard cannot see a collapse.** `archive-policy.test.sh`'s closed-enumeration check (group 2) matches the backticked *literal*, so it reds when an entry's row disappears entirely but passes unchanged when two rows for the same entry are merged into one. `.planning/seeds/` is the live instance: two rows, `(dormant)` → `stays live` and `(resolved)` → `archive`, whose whole purpose is that they disagree. Collapsing them silently re-opens a decision this project already made. After editing the table, confirm both rows and the archived seed:

   ```bash
   grep -E '^\| `.planning/seeds/`' CLAUDE.md   # want TWO rows: 'stays live' and 'archive'
   git ls-files -- .planning/milestones/seeds/   # want SEED-002 still archived here
   ```

   This is a procedure step, not a new guard: the accident window *is* this close, and the only way
   to trip it is editing this table, which is what step 6 already has you doing. Recorded as M-3 in
   Phase 101's validation strategy, where it was verified green on 2026-09-22.

**Note on local vs. clean-checkout state:** `git mv`/`git rm` leaves the emptied source directory sitting on local disk — git cannot track an empty directory, so it simply stops appearing in `git status`. A local run of the doc-link gate can therefore read green even when a fresh `git clone` of the same commit would read red, because the local disk still has the (now-untracked) directory satisfying a citation that a clean checkout cannot. Confirm `git status --porcelain` is silent for the old location, or better, run the gate against a scratch `git clone` before trusting a local green.

### Two divergences from gsd-core — deliberate, not oversights

- **STATE.md's `### Quick Tasks Completed` data rows are repointed, never cleared.** Upstream
  gsd-core's `--archive-quick` clears these rows on archive. This project's close procedure
  repoints each row's `Directory` link to the new `.planning/milestones/quick/...` path instead,
  because the row's descriptive text is a useful standing record and there is no reason to lose
  it. Repointing means the header `# | Description | Date | Commit | Directory` must never gain,
  lose, or reorder a column — see "GSD parses these planning tables" below; only cell contents
  change.
- **Quick tasks archive into one unversioned `.planning/milestones/quick/`, never per-milestone
  buckets.** Every other file and directory directly under `.planning/milestones/` carries a
  `vX.Y-` version prefix — this is the one deliberate exception, not an oversight against that
  convention. The reason: each archived quick-task file's own `milestone_context:` front matter
  already records its provenance more precisely than a directory name could, and at least one
  archived quick task's true value has no correct version bucket at all — `260823-d7k`'s context
  reads "between milestones — after the v4.2 close and before v4.3 was scoped," which no
  `.planning/milestones/<vX.Y>-quick/` name can represent without being wrong. Upstream's
  versioned-bucket shape is also inert here regardless: `--archive-quick` moves directories only,
  and this project's quick tasks are loose files.

### Cross-references

See "Doc-link gate — run it at every milestone close, before archiving" above for when this
policy's step 4 fires in CI, and "GSD parses these planning tables — don't change their column
sets" below for why the STATE.md repointing step in this policy touches cell contents only.

## Claude Code / GSD Setup

- **Local executor permissions (not committed).** GSD background subagents (`gsd-executor`, `gsd-code-fixer`) run headless and can't answer interactive permission prompts — without a pre-approved allowlist their `Bash`/`Edit`/`Write` calls are auto-denied mid-plan (this stalled Phase 56; the orchestrator had to finish each plan inline). Create a **local** `.claude/settings.json` (the whole `.claude/` dir is gitignored — this is per-developer, never shared) with `permissions.defaultMode: "acceptEdits"` and an `allow` list covering:
  - `Edit`, `Write`
  - `Bash(git add:*)`, `Bash(git commit:*)`, `Bash(git status:*)`, `Bash(git diff:*)`, `Bash(git log:*)`, `Bash(git show:*)`, `Bash(git rev-parse:*)`, `Bash(git symbolic-ref:*)`, `Bash(git merge-base:*)`, `Bash(git reset:*)`, `Bash(git checkout:*)`, `Bash(git switch:*)`, `Bash(git branch:*)`, `Bash(git merge:*)`, `Bash(git worktree:*)`, `Bash(git stash:*)`
  - `Bash(./mvnw:*)`, `Bash(backend/mvnw:*)` (the repo-root form `security-scan.sh` and some docs use), `Bash(npm run lint)`, `Bash(npm run test)`, `Bash(npm run test:*)`, `Bash(npm run build)`, `Bash(npm test:*)`, `Bash(node:*)`
  - `Bash(yq:*)` — the D-08 parser `failsafe-binding.test.sh` invokes directly; without it a headless
    executor running that suite is denied mid-plan the same way an unlisted `./mvnw`/`npm` call was.
  - **GSD CLI:** `Bash(gsd_run:*)` and `Bash(gsd-tools:*)`. The old `Bash(gsd-sdk:*)` entry is obsolete since the 2026-08-03 migration to GSD Core — keep it only if you still have the archived toolchain installed. Note the workflows invoke the CLI as `node .../gsd-core/bin/gsd-tools.cjs`, which the `Bash(node:*)` entry already covers.
- Deliberately **exclude `git push`** so pushes stay manual (matches the "only push main + tags" policy).
- Settings only load if `.claude/` was watched at session start, so after first creating the file, **restart Claude Code or open `/permissions`** to activate it.
- If write denials persist *after* a restart, it's the OS Bash sandbox (not approvals) — add `"sandbox": { "enabled": false }` to the same file.

### `/gsd-progress` and `/gsd-new-milestone` show the carried-forward items

**Whenever either command runs, add a `## Carried Forward` section to its output.** In
`/gsd-progress`, put it after the report and before "Next Up". In `/gsd-new-milestone`, show it
before the first scoping question. These items are candidates for the next milestone's scope, so
the operator needs them in front of them while choosing. Neither workflow shows them on its own:
`/gsd-progress`'s "Verification Debt" comes from `audit-uat`, which counts only open UAT and
verification items. It read 0 while all the items below were open (2026-11-24).

Read these sources fresh every time; never list them from memory:

1. **Pending todos:** every `.planning/todos/pending/*.md`, with its title and what it is
   waiting on.
2. **Acknowledged deferrals:** `.planning/STATE.md` § "Deferred Items — Acknowledged at Milestone
   Close". Acknowledging an item hides it from `audit-open`; it does not resolve it.
3. **Named residuals:** the "Named residuals" section and `tech_debt:` frontmatter of the newest
   `.planning/milestones/<vX.Y>-MILESTONE-AUDIT.md`, including any accepted-risk registers it
   points to (for example AR-142-01..04 in `142-SECURITY.md`).
4. **Known gaps:** the "Known gaps" line of the newest entry in `.planning/MILESTONES.md`.
5. **Dormant seeds:** `.planning/seeds/`, if the directory exists.

Give one line per item: what it is, why it was carried, and the file that records it. Older
deferrals (v4.2 to v6.2) in `.planning/STATE-ARCHIVE.md` are history: mention that they exist
with a pointer, and don't list them. Never summarize all of this as "no debt": say which source
each count comes from.

### A closed phase hands off to `/gsd-discuss-phase`, NEVER to `/gsd-plan-phase`

**Before writing any "Next:" or "▶ Next Up" block that names a phase command, run this:**

```bash
find .planning/phases -maxdepth 2 \( -name 'NN-CONTEXT.md' -o -name 'NN-UI-SPEC.md' \)
```

Use `find`, not a two-pattern `ls` glob: under zsh (the shell here) one unmatched pattern aborts the
whole command before `ls` runs, so an existing `NN-CONTEXT.md` reads as absent whenever
`NN-UI-SPEC.md` is missing.

**If the closed phase is the milestone's last** (no later phase listed under the current milestone
in ROADMAP.md), there is no `NN` to discuss: the next step is `/gsd-audit-milestone`, then
`/gsd-complete-milestone`. The `find` check above applies only when a next phase exists.

Absent `NN-CONTEXT.md` → the next command is `/gsd-discuss-phase NN`. Present → `/gsd-plan-phase NN`
is the right entry. If the ROADMAP phase's `**UI hint**` line reads `yes`, `/gsd-ui-phase NN` sits
*between* discuss and plan, so routing straight to plan skips two steps rather than one.

**Never route from STATE.md's `status:` or `stopped_at:` wording.** Whenever a next phase exists, both point at planning, and neither checks the next phase's `NN-CONTEXT.md`. `state-transition.cjs`'s `completePhaseCore` (via `phase.cjs`'s `cmdPhaseComplete`) makes two separate writes: the body `Status` field as the literal `Ready to plan`, which `state-document.cjs`'s exact-token table maps to `status: planning`, and the `## Session` `Stopped at:` line as `Phase [X] complete, ready to plan Phase [X+1]`, of which frontmatter `stopped_at` is a projection. `transition.md`'s `update_session_continuity_after_transition` step re-instructs the same `Stopped at:` line in prose (alongside `Last session:`/`Resume file:`, never `Status`) on every `transition.md` run, including execute-phase's post-completion delegation. Both are wrong whenever the next phase has no CONTEXT.md — the normal case right after a close. Re-checked against gsd-core 1.16.0 on 2026-10-07 by source read, and by a throwaway-worktree `phase.complete` run that wrote exactly these values (`status: planning`, `Status: Ready to plan`, `stopped_at: Phase 118 complete, ready to plan Phase 119`). **1.17.0 (#4824) narrowed this but did not fix it** — re-read 2026-10-16. The wording now comes from a new `nextPhaseWording(disk)` keyed on the next phase's disk status: `PLANNED`/`IN_PROGRESS` write `Ready to execute`, `EXECUTED`/`NEEDS_REVIEW` write `Phase complete — ready for verification`, and every other status (including `NOT_STARTED`) falls to the default `{ status: 'Ready to plan', currentPlan: 'Not started', stoppedAt: 'ready to plan' }`. `phase-status.cjs`'s `PHASE_STATUS` ladder (`NOT_STARTED`, `PLANNED`, `IN_PROGRESS`, `EXECUTED`, `NEEDS_REVIEW`, `COMPLETE`) has no rung for "discussed", so a next phase with no plans still reads `Ready to plan`, whether or not it has a CONTEXT.md. That is exactly the case this rule covers. Anchors (1.17.0): `completePhaseCore` carries `const statusValue = intent.isLastPhase ? 'All phases complete' : nextWording.status;` and the template literal `` `Phase ${intent.phaseNum} complete${intent.nextPhaseNum ? `, ${nextWording.stoppedAt} Phase ${intent.nextPhaseNum}` : ''}` ``; `state-document.cjs` carries `'ready to plan': 'planning'`; `transition.md`'s `update_session_continuity_after_transition` template reads `Stopped at: Phase [X] complete, ready to plan Phase [X+1]`.

The bitter part is that GSD gets this right twice and then throws it away: `next.md`'s "Route 6:
Phase complete, next phase exists → advance" says `/gsd-discuss-phase <next-phase>`, and
`transition.md`'s own `offer_next_phase` step branches on
`ls .planning/phases/*[X+1]*/*-CONTEXT.md`. Both evaluations are in-session only. The unconditional
"ready to plan" string is the one that gets **persisted**, so after a `/clear` it is the only signal
a fresh session sees — and it points the wrong way. On 1.16.0 (2026-10-07) `next.md` still reads
`Route 6: Phase complete, next phase exists → advance` ... `→ Next action: /gsd-discuss-phase <next-phase>`,
and `transition.md` still runs ``ls .planning/phases/*[X+1]*/*-CONTEXT.md 2>/dev/null || true``. One
addition: that in-session `offer_next_phase` interactive block now carries the same
`<if mode="interactive" AND="gates.confirm_transition != false">` condition as the confirmation
described under "Phase completion" below. With the flag off that block is skipped, and both signals that remain point at planning: in-session,
`verify-work.md`'s own printed next-step list, which leads with `/gsd-plan-phase {next}` (see "Phase completion" below), and after a `/clear`, the persisted "ready to plan" string.
Monitor-only, not filed upstream, per the 2026-08-22 operator decision.

**Why this rule is in CLAUDE.md and not just a memory.** It has failed three times — 2026-08-28,
2026-08-30 (right after closing Phase 86), and 2026-09-02 (right after closing Phase 89, which
triggered `/gsd-plan-phase 90` against a phase with neither CONTEXT.md nor UI-SPEC.md). A memory file
covering it already existed and was already explicit about the trigger before the third failure;
memories are recalled by relevance, and this one did not fire at the moment the handoff block was
written. CLAUDE.md is read verbatim every session, which is the only property that helps here.

Discussion is where scope actually gets bounded — planning only executes against decisions already
made. Phase 84's `84-CONTEXT.md` is the worked example: D-01/D-02 (measure cold CI, not local —
prevented an entire refactor phase), D-04 (quarantine is for test defects, not container flakiness),
D-09 (fix properties, not spellings). Skipping discuss defeats the calibration rules at the top of
this file, because the decision they bound happens one step earlier than planning.

**When correcting STATE.md after a phase close,** replace the `stopped_at` text with what is actually
true — e.g. `Phase 89 complete; Phase 90 not yet discussed (no 90-CONTEXT.md, no 90-UI-SPEC.md)` —
rather than leaving the template string in place for the next session to trip over.

### Phase completion — still verify the checkbox after `/gsd-verify-work`

`/gsd-verify-work` prints **"Phase N marked complete"** after delegating the transition, and nothing
checks that the write landed — verified against gsd-core 1.16.0 on 2026-10-07 by source read of
`verify-work.md`: `Read and follow $HOME/.claude/gsd-core/workflows/transition.md.` is followed
directly by `All tests passed. Phase {phase} marked complete.` (1.16.0 added a
`phase uat-passed --require-verification` pre-check before the delegation; it verifies the report,
not the write). So after finishing a phase, check:

```bash
grep -n "Phase N" .planning/ROADMAP.md      # want [x], not [ ]
```

If it is still `[ ]`, run the deterministic path directly — it updates ROADMAP.md, STATE.md and
REQUIREMENTS.md in one call:

```bash
~/.claude/gsd-core/bin/gsd_run query phase.complete N
```

`gsd_run` is not on PATH with an npx-based install, hence the full path (re-checked on gsd-core
1.16.0, 2026-10-07: `command -v gsd_run` finds nothing, and `bin/gsd_run` ends
`exec node "$dir/gsd-tools.cjs" "$@"`), or call
`node ~/.claude/gsd-core/bin/gsd-tools.cjs query phase.complete N` — identical effect.

**The "Ready to mark done and move to Phase [X+1]?" prompt that used to stall the transition is
switched off by config.** `.planning/config.json` carries `"gates": { "confirm_transition": false }`
with `mode` left `interactive`. Verified against gsd-core 1.16.0 on 2026-10-07 by source read of
`transition.md`: the only ask between the delegation and the `phase.complete` write is
`<if mode="interactive" AND="gates.confirm_transition != false">` guarding
`Ask: "Phase [X] complete — all [Y] plans finished. Ready to mark done and move to Phase [X+1]?"`,
so `false` skips it. The workflow reads the flag from the project config (a `cat` of `config.json` in its
`<config-check>` up to 1.25.0, `gsd_run query config-get --all` since 1.26.0, probed 2026-12-29: it prints the nested `gates` block), so it must be the nested `gates.confirm_transition` key. In a throwaway
worktree `config-set gates.confirm_transition false` was accepted, `config-get` returned `false`,
and `phase.complete` flipped the phase's ROADMAP checkbox with `roadmap_updated`,
`state_updated` and `requirements_updated` all `true`
(evidence: `.planning/milestones/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-02-SUMMARY.md`).
Per the 1.16.0 changelog (#4974/#5076), earlier versions honored `gates.*` only under a
nonexistent `mode: custom`, so the flag was a no-op under `interactive`. Two side effects: the same flag gates the two "Next Up"
blocks of `transition.md`'s `offer_next_phase` step (Route A and the milestone-complete route), which are skipped too. Under
`mode: interactive`, that Route A block is the only place in the `/gsd-verify-work` path that *acts on* the next phase's
CONTEXT.md — it prints `/gsd-discuss-phase [X+1]` when none exists. Its `ls ...CONTEXT.md` line still runs, but nothing
reads the result. `verify-work.md` then prints its own next-step list, which leads with `/gsd-plan-phase {next}`, offers it
even when the next phase has no CONTEXT.md (the normal case right after a close), and never checks. Override that list per
"A closed phase hands off to `/gsd-discuss-phase`" above: run that section's `find` check before naming any next-phase command,
and with no CONTEXT.md the command is `/gsd-discuss-phase` — unless the closed phase is the milestone's last, in which
case the skipped block was the milestone-close route and the next step is `/gsd-audit-milestone`, then
`/gsd-complete-milestone`. Unchanged: the incomplete-plans "safety rail" prompt is
unconditional and still fires. Not yet
observed through a real `/gsd-verify-work` close, so keep the checkbox grep above until one closes
cleanly.

`phase.complete` does not touch `PROJECT.md` (re-confirmed in the 1.16.0 worktree run) — moving
shipped requirements from Active to Validated is still manual. It also leaves STATE.md's
`completed_plans` at its stored value while `completed_phases` advances (it reports a
`preserved-over-disagreeing-derived` preservation warning; 118-02-SUMMARY), so hand-correct the
progress block against the ROADMAP checkboxes — see the user memory note
`gsd-record-session-zeroes-phase-progress.md`.

**A phase that needs UAT never closes its own todos — check `pending/` by hand.**
`close_phase_todos` (#2433) moves every `.planning/todos/pending/*.md` whose `resolves_phase`
matches to `completed/`. Re-grepped on gsd-core 1.16.0 on 2026-10-07: it exists in exactly one
place, `execute-phase.md` (`<step name="close_phase_todos">`), positioned after `verify_phase_goal`
and `update_roadmap`. When verification returns `human_needed`, that branch says "**Do NOT advance
the phase from this branch.** Phase completion is handled by verify-work's auto-transition after
UAT passes" and exits before reaching it. `verify-work.md` and `transition.md` have no todo-closing
step, and neither does `complete-milestone.md`; `new-milestone.md` *tags* `resolves_phase` but
never closes. Turning off the confirmation above does not change this. So a phase completing
*without* human verification closes its todos, and a phase needing UAT does not — backwards, since
UAT-requiring phases are the ones with user-facing surface and therefore the ones with todos filed
against them. Phase 87 had three, all correctly tagged `resolves_phase: 87`, all left in `pending/`.

After any phase that went through `/gsd-verify-work`, run the workflow's own logic rather than
moving files by hand (`awk` the `resolves_phase` out of each pending todo's frontmatter, `git mv`
the matches, commit as `docs(phase-N): close K resolved todo(s)`) — the step body in
`execute-phase.md` is the reference. Stale pending todos misreport `/gsd-progress` and
`/gsd-audit-uat` until someone notices.

### A plan finished after a checkpoint still needs its completion fields

When a headless `gsd-executor` stops at a `checkpoint:human-action` (or any blocking-human task),
it writes the plan's SUMMARY with `status: checkpoint` and correctly leaves out
`requirements-completed`, `key-files` and `key-decisions`, because the plan is not done. **Whoever
finishes the remaining tasks (usually the interactive session) must add those three fields when it
flips `status: complete`**, along with `actuals` and a full `plan_head_after` SHA. Match the key set
of the phase's other SUMMARYs.

Nothing else fills them in. `summary-extract` then returns no `requirements-completed`, so
`/gsd-audit-milestone` scores the requirement `partial`. Adding the fields after verification changes
a phase artifact that the v3/v4 digest hashes, so the report goes `stale` and needs a full
re-verify, not a re-fingerprint. This hit Phase 149: the executor wrote the SUMMARY at the
browser-check checkpoint, and the interactive session ran Task 2 but updated only `status` and
`actuals`. It was caught at the v6.6 audit and fixed in `7be68ac4`, then re-verified in `08ea5f30`.
Check before verification runs: `gsd_run query summary-extract <SUMMARY> --fields requirements_completed`.

### GSD parses these planning tables — don't change their column sets

`gsd-core/bin/lib/markdown-table.cjs` declares a `TABLE_SCHEMAS` registry and matches a table by its
header **exactly: same names, same order, same length**. A header that matches nothing resolves to
`null` and the operation over it fails. Four tables in this repo are covered:

| Table | Required header |
|-------|-----------------|
| ROADMAP progress | `Phase \| Plans Complete \| Status \| Completed` (a `milestone-grouped` variant inserting `Milestone` after `Phase` is also registered; this repo uses the flat form) |
| REQUIREMENTS traceability | `Requirement \| Phase \| Status` |
| STATE `### Quick Tasks Completed` | `# \| Description \| Date \| Commit \| Directory` (add `Status` before `Directory` only for `--validate`/`--full`) |
| SECURITY threat register | `Threat ID \| Category \| Component \| Severity \| Disposition \| Mitigation \| Status` |

Adding, renaming or reordering a column breaks the tooling over that table. This already happened
once: quick task `260823-d7k` (commit `939efc3`, 2026-08-23) inserted an `After` column into the
Quick Tasks table, which made `gsd-tools quick-tasks-append` — the write path behind `/gsd-quick` —
exit 1 with `unrecognized Quick Tasks schema`, and made `/gsd-complete-milestone`'s table reset
degrade to a `quick_tasks_table` warning that left the table uncleared. Restored 2026-08-29 by
folding the column's content into `Description`.

**Put extra context in the row text or a footnote, never in a new column.** Verify a table change
with a real command against a `mktemp` copy before committing it — e.g.
`node ~/.claude/gsd-core/bin/gsd-tools.cjs quick-tasks-append --task probe` from a scratch dir
holding a copy of `.planning/STATE.md`.

**1.13.0 softened the Quick Tasks case only — the rule above is unchanged for the other three
tables.** A `quick-tasks-migrate` command (#3730, `markdown-table.cjs`'s `migrateQuickTasksTable`)
repairs an unrecognized Quick Tasks header onto the `with-status` variant — it *adds* a `Status`
column before `Directory` — folding unmapped columns losslessly into `Description`. It no-ops when
the header already matches either registered variant (`no-status`, which this repo uses, or
`with-status`) or the section is absent.

Verified against gsd-core 1.16.0 on 2026-10-07 by source read. **`/gsd-fast` and `/gsd-quick` don't
run it the same way:** `fast.md` runs it as a shell command (`gsd_run quick-tasks-migrate || true`,
then `gsd_run quick-tasks-append --task "$TASK"`) whenever STATE.md has a Quick Tasks Completed
section; `quick.md` only as a conditional prose instruction ("If the table already exists in a
legacy (pre-registry) column format, first run `gsd_run quick-tasks-migrate`"), depending on the
model recognizing a legacy header first. `quick.md` Step 7c *appends* through the
`quick-tasks-append` CLI (`--quick-id`, `--slug`, `--task`, optional `--status`), so a `|` in a
description is escaped instead of corrupting the row. Probed on 1.16.0: `quick-tasks-append --task
probe-118` against a scratch copy of STATE.md returned `"variant": "no-status"` and appended
`| 6 | probe-118 | 2026-10-07 | — | — |` at a moment when UTC was already 2026-10-08 and the
local day was 2026-10-07, so the Date column is the operator's local day, not UTC (the earlier
UTC-day skew, quick task `261004-5ta`, is gone). **Not permission to add a column:** `markdown-table.cjs` still rejects an
unrecognized header on every path that skips the migrator — including `/gsd-complete-milestone`'s
table reset (`applyQuickTasksReset` calls `resetQuickTaskRows` directly, with its own independent
rejection) — and carries no equivalent migrator for ROADMAP, REQUIREMENTS or SECURITY.

### REQUIREMENTS.md's Status column is an enum — never write free text into it

`.planning/REQUIREMENTS.md`'s traceability table (`| Requirement | Phase | Status |`) is parsed by
the GSD CLI, not just read by humans. Since gsd-core 1.22.0 (#6238, re-read from the installed
source on 2026-11-21) every gate reads the cell's **leading status word**, not the whole cell:
`markdown-table.cjs`'s `leadingRequirementStatus` matches
`/^(pending|in\s+progress|gaps\s+found|complete)(?!\w)/i` at the start of the trimmed cell and checks
the word against each gate's own list. A note after the word is therefore tolerated:
`Pending (blocked on X)` advances and `Complete (note)` counts as complete and can be reverted.

- `requirements mark-complete`'s forward-flip list is still **asymmetric across the two modules
  that implement it**: `gsd-core/bin/lib/milestone.cjs` accepts `['pending', 'gaps found']`,
  **two** words, while `gsd-core/bin/lib/phase.cjs` (the `phase complete` path) accepts
  `['pending', 'in progress', 'gaps found']`, **three**. A row at `In Progress` flips to `Complete`
  through the `phase.cjs` path but not through the `milestone.cjs` path.
- `revert-phase` (`milestone.cjs`) flips back only from a cell whose leading word is `Complete`.

A cell whose leading word is anything else — `Already satisfied (standing criterion)`, `Blocked`,
`Deferred`, `Completed`, a glued word such as `Pendingx` — is still refused in both directions.
A refusal is not reliably reported: on 1.11.0 (2026-08-29) `mark-complete` returned
`updated: false` with every bucket empty, Phase 85 saw `not_found` against a custom status string,
and per the 1.22.0 changelog `phase complete` skipped such a row while still reporting an update.
**Since 1.26.0 (#6651) a refusal is named:** probed 2026-12-29 in a throwaway worktree, a `Blocked` row
came back in `status_refused` as `{requirement, status}`, `not_found` held only the id with no row, and
`Pending (note)` still advanced. Read `status_refused` as well as `updated`, which is `true` when any
other id in the call was flipped.

**This is not a gsd-core defect — do not patch it.** The gate is deliberately fail-closed so a
row reading `Blocked` is never silently flipped to `Complete`. The fix is on our side: start the
Status cell with a vocabulary word and put longer nuance in a footnote beneath the table (adding a fourth
column is untested against `markdown-table.cjs`'s declared `['Requirement','Phase','Status']`
schema — don't). Bit us once in Phase 85, where TEST-10/TEST-11 needed a hand-edit after
`mark-complete` reported `not_found` against a custom status string.

### Verification fingerprints — never put `.planning/REQUIREMENTS.md` in `covered_files`

**For `gsd-verifier` (and anyone writing a VERIFICATION.md):** the agent's #4155 instruction says to
list each "mapped requirement" in `covered_files`. In this repo, do **not** list
`.planning/REQUIREMENTS.md` (or `ROADMAP.md`/`STATE.md`) there. Cover the phase's own artifacts and
the source files instead. Evidence that a requirement is satisfied belongs in the report body, not
the digest.

Why: `verification.status` recomputes `covered_digest` over every listed file, and any mismatch
reads `stale`. REQUIREMENTS.md is milestone-wide and every later plan/phase close edits it, so
listing it makes each phase go stale as soon as the *next* one completes. That happens with zero
change to its code. It also downgrades `/gsd-complete-milestone`'s readiness check (`init.manager`
reports `phase_complete: false`) to an override closeout. This hit every phase at the v5.1 close,
and 102/103 at the v5.3 close.

**Upstream fixed the cause (v2 in 1.15.0, #4623), and the rule stays anyway.** Verified against
gsd-core 1.16.0 on 2026-10-07 by source read of `verification.cjs`: new fingerprints are `v3:sha256:…`
(`const FINGERPRINT_VERSION = 3;`). `isSharedPlanningDoc` (v2) leaves the direct children of
`.planning/` out of the digest by construction, and v3 (#5095) adds that a `*-VERIFICATION.md`
report is "never an input to its own digest" and that the hashed set is the declared list UNIONED
with the phase's own live `*-PLAN.md`/`*-SUMMARY.md`. A shared planning doc listed in
`covered_files` is still checked for existence, but its bytes no longer count. It does **not**
rescue existing reports: "A stored digest names its own version (`v<N>:sha256:…`), and
`readVerificationStatus` recomputes under the STORED version", so a v1 report keeps v1 semantics
(shared documents included) and still goes stale on a REQUIREMENTS.md edit until it is
re-fingerprinted; a v1/v2 report that listed itself needs one re-fingerprint. Listing these files
earns nothing under v2, v3 or v4 either, so keep them out. **On gsd-core 1.20.0 (re-read from
`verification.cjs` on 2026-11-07) new and re-fingerprinted reports carry `v4:sha256:…`**:
`const FINGERPRINT_VERSION = 4;` makes v4 (#5351) v3 with each CRLF byte pair hashed as LF, every
other byte (a lone CR, non-UTF-8 input) preserved. A stored v3 digest still recomputes under v3
until it is re-fingerprinted. `verification.fingerprint` accepts
`--files a,b` and repeated `--files` flags, and rejects a missing phase dir ("phase directory not
found: ... verification.fingerprint takes the phase directory first, then the covered files")
instead of digesting the wrong set. A `stale` report has one route on 1.16.0: the
`execute-phase` route, whose regenerating step is `verify_phase_goal`, which re-runs the verifier
and regenerates the report and its digest; `/gsd-verify-work` runs the same step when the status
is `stale` (`VERIFICATION_ROUTES`: "`stale` has ONE route: `execute-phase`").

If a report is already stale, first run `git diff --quiet <verification-commit> HEAD -- <file>` on
each covered file (`<verification-commit>` is the commit that wrote the current `covered_digest`, as in
"Repoint after the archive move" below). If the **only** changed file is a milestone-wide planning file, dropping it and
recomputing with `gsd_run query verification.fingerprint <phaseDir> <files...>` is legitimate. Add a
`covered_files_note:` saying so, which is what the v5.3 close did. If any phase artifact or source
file changed, the staleness is real: re-verify instead. Never hand-write a digest.

**Carve-out for v6.2's privacy rewrite (Phase 134 D-16).** An archived report may be
re-fingerprinted, not re-verified, when every line that changed in its covered files since its
verification commit is either (a) a v6.2 expressions-file replacement (Phase 134's privacy scrub of
real names and team forms) or (b) a SHA repoint from Phase 135's filter-repo commit-map (DOC-33).
The proof is mechanical, never a judgment call: run at the repo root from a clean working tree
(it compares against the bytes on disk, not HEAD, and resolves `<file>` against the current
directory), `python3 -I local/134-apply.py --verify-replacement-only <verification-commit> <file>`
prints `REPLACEMENT-ONLY: ok` for every changed covered file, or re-applying the commit-map to the
old bytes reproduces the new bytes exactly. Then run `gsd_run query verification.fingerprint <phaseDir> <files...>` and add a
`covered_files_note:` that cites the phase. Any other change to a covered file still means
re-verify, and a digest is never hand-written. The expressions list lives in `local/`, which is
untracked by design, so the check runs only on the machine that holds it.

**Repoint after the archive move (needed up to gsd-core 1.25.0 only).** 1.26.0 recomputes a moved report
as it was emitted and accepts the move only when that reproduces the stored digest. Probed 2026-12-29 in
a throwaway worktree: 154, 155 and 156 (v4 digests), moved with their old paths still listed, all read
`passed`, and one byte added to a covered SUMMARY turned its report `stale`. So a close on 1.26.0 or later
leaves `covered_files` alone. New fingerprints are `v5:sha256:…` (`const FINGERPRINT_VERSION = 5;`), and
stored v1 to v4 digests keep their meaning. The steps below are for a report that still reads `stale`
after a move. Up to 1.25.0, the milestone archive (`.planning/phases/NN-*` moved into
`.planning/milestones/vX.Y-phases/NN-*`) does not rewrite `covered_files` inside the moved
VERIFICATION.md. A report listing its own `.planning/phases/...` paths therefore reads `stale` right
after the close, though no byte changed. For each just-archived report:

- **The base is the commit that wrote its current `covered_digest`:** the oldest hit of
  `git log --format=%H -S '<digest>' -- <old report path>`. Never the last commit to touch the
  report. On 2026-11-20 that choice counted 12 reports as path-only, and 11 of them had real later
  code changes.
- For every covered file, `git rev-parse <base>:<old path>` must equal the blob at the new path:
  `git rev-parse HEAD:<new path>` once committed, or `git hash-object <new path>` before the
  archival commit.
- Only then repoint the entries and recompute with
  `gsd_run query verification.fingerprint <phaseDir> --files <list>`. Write back `covered_files` and
  `covered_digest`, and add a `covered_files_note:` saying the paths were repointed after the
  archive move.
- Any other difference means no re-fingerprint: the paragraphs above apply. For a report archived
  before v6.2, the carve-out above also admits DOC-33 SHA repoints. Never hand-write a digest.

**An archived report that reads `stale` is history, not debt.** When a later phase changed a
covered code or doc file, the staleness is accurate: the code moved on. It is not a health signal
and not tech debt, the report is not re-verified, and milestone audits do not list it. Only the
active milestone's reports gate anything. The census, taken 2026-11-20 (re-derive, don't trust a
figure): 133 archived reports, 67 not `passed`. 27 carry no digest (26 pre-v5.0, plus v0.1 Phase
01, whose frontmatter does not parse), 39 changed in real content after verification, and 1
(Phase 106) differed only by the archive move and DOC-33 SHA repoints, so quick task 261120-om4
repointed it. That same day's own edits (the CsvParser fix and a step appended to the make-public
todo) then staled 97 and 136 in turn, both accurately.

### REVIEW.md `status:` is not the record after `--fix`

A single `/gsd-code-review --fix` pass does not reconcile the REVIEW.md it acted on, so its frontmatter keeps `status: issues_found` after the fixes land (Phases 129 and 132 read that). Only `--fix --auto` re-runs the reviewer over the same REVIEW.md and can leave it `clean`. Findings fixed by hand, with no fixer pass at all, leave it unchanged too (Phases 130 and 131, whose dispositions also carry residuals). So REVIEW.md's `status:` is never the record of what happened to the findings. `NN-REVIEW-DISPOSITION.md`, one row per finding, is that record. `NN-REVIEW-FIX.md` covers only the fixer's pass, so where a phase has both (Phase 129), the disposition wins. Never hand-edit a REVIEW.md to match. This is gsd-core behaviour, not a repo defect (Phase 133, D-09).

### `gsd commit --files` drops deletions — use `--files-removed` for anything moved or deleted

The plain `--files` flag on `gsd_run query commit` (or `gsd-tools commit`) **drops deletions**: a
path passed to it that no longer exists on disk (because it was `git mv`'d or `rm`'d as part of the
same commit) is silently skipped rather than staged as a removal. This bites precisely at milestone
close, where phase-archival commits move whole directories (`.planning/phases/NN-*` →
`.planning/milestones/vX.Y-phases/NN-*`) and must carry the old, now-deleted paths in the same
commit alongside the new ones. Added in 1.14.0: pass paths that were deleted or moved-away-from to
the separate **`--files-removed`** flag; keep `--files` for paths that still exist after the
commit. See the user memory note `gsd-commit-files-drops-deletions.md` for the original incident.

Two related pitfalls in the same command: the commit **message is positional**, not a `-m` flag —
an accidental `-m "message"` leaks the literal flag text into the subject line instead of erroring.
And the SDK's returned JSON is not proof of what actually landed in the commit — confirm the real
contents afterward with `git show --stat HEAD`.

### The gsd-core local `audit.cjs` patch is RETIRED — 1.12.0 fixed it upstream

**Do not reapply it. Do not carry it forward.** On the 1.11.0 → 1.12.0 upgrade (2026-08-31) the
installer backed up our patched `audit.cjs` as usual, and the **stock 1.12.0 file already contains
the fix** — `countReal` adds `_remainder_count` back into the totals natively. Verified three ways:

- On-disk hash equals the manifest entry for `gsd-core/bin/lib/audit.cjs` (`74cd5c80…`), so the
  live file is unmodified stock, not a patched one.
- `83-audit-count-sweep.sh` passes **10/10** against it, including the 6/7/9-todo cases past the
  old cap.
- `patch --dry-run` of our own diff now **fails** (`1 out of 1 hunks failed`) — the change is
  already present.

So the "reapply after every `/gsd-update`" obligation this section used to impose is **discharged**.
The patch survived three upgrades (1.9.1 → 1.10.0 → 1.11.0) and is now redundant.

**What to do at the next update instead:** run
`bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`. It is
now a *regression check on upstream*, not a proof our patch is live — it exits 0 only if `countReal`
still adds the sentinel back in. Re-run on the 1.15.0 → 1.16.0 upgrade (2026-10-07): **10/10 PASS**,
`executed 10/10 assertions, 0 failed`, `=== SWEEP PASSED ===`, exit 0 — the upstream accumulator
still holds.
If it ever goes red,
the recovery diff is still at
`.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch`; apply
the diff, never copy a backup file over the new one (that silently reverts every other change the
upgrade made to that file).

**Also fixed in 1.12.0 — `init.phase-op` resolves archived phases** (still holding on 1.16.0,
re-probed 2026-10-07: `node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw`;
`phase_dir` is reported as an absolute path).
Defect 3 of the standing monitor todo is closed. `query init.phase-op 87`
returns the real archive path (`.planning/milestones/v4.3-phases/87-frontend-fixes`),
`phase_found: true`, `has_plans: true`, `plan_count: 2`, `has_verification: true` — identical to the
1.13.0-era observation — where it previously returned
`phase_found: true` with a null `phase_dir`,
which made retroactive auditors (`validate-phase`, `secure-phase`, `code-review`,
`extract-learnings`, …) report a completed phase as *never executed* and suggest re-running
execution against it. **The `find`-based workaround is no longer needed.** **1.15.0 (#4777) fixed a
second, separate cause of the same symptom.** `secure-phase`, `validate-phase`, `ui-review`,
`eval-review`, `ship`, `extract-learnings` and `review` read `${PHASE_ARG}` without ever assigning it.
They therefore called `init.phase-op` with a blank phase, got `phase_found: false`, and reported
"not executed" whichever phase you passed. Changelog and workflow read only. (The zsh `nomatch`
lesson from that workaround still stands on its own: a multi-pattern `ls` glob aborts the whole
command under zsh before `ls` runs, and `2>/dev/null` does not help — use `find`.)

**Still broken on 1.26.0 — `milestone_name` read path (defect 2), sixteenth version probed.**
Re-probed 2026-12-29 on `main` right after the v7.1 close: `query progress` returned
`milestone_name: null` (with `milestone_version: v7.1` correct) while `.planning/STATE.md` carried
`milestone_name: Post-Public Safety`; no 1.26.0 changelog entry names this path. The 1.25.0 probe:
Re-probed 2026-12-17 on `main` right after the v6.6 close (no `REQUIREMENTS.md`, so the
between-milestones state): `query progress` returned `milestone_name: null` (with
`milestone_version: v6.6` correct) while `.planning/STATE.md` carried
`milestone_name: Backend Hygiene`; no 1.25.0 changelog entry touches this path. The 1.24.0 probe
(2026-11-29, after the v6.5 close) read the same, and no 1.24.0 entry touched it either. The 1.23.0
probe (2026-11-24, after the v6.4 close) read the same; 1.23.0's ROADMAP heading fix (a heading that
only mentions a version no longer becomes its milestone heading) is on the write side and does not
touch this read path. The 1.22.0 probe (2026-11-21, after the v6.3 close) and the
1.21.0 probe (2026-11-15, after the v6.2 close) read the same. The previous probes (1.20.0, 2026-11-04,
tag `v6.1`; 1.18.0, 2026-10-30, tag `v6.0`) read the same. `getMilestoneInfo`
(`gsd-core/bin/lib/roadmap-parser.cjs`) still reads only `milestone:` from STATE.md and scrapes
`ROADMAP.md` for the name. Only wrong while no milestone is active, and it fails *quietly* — a
workflow branching on it in that window gets `null`, not an error. A worktree at a
between-milestones tag reproduces it at any time, not only at a milestone close.
Confirmed on 1.9.1, 1.10.0, 1.11.0, 1.12.0, 1.13.0, 1.14.0, 1.15.0, 1.16.0, 1.18.0, 1.20.0, 1.21.0, 1.22.0, 1.23.0, 1.24.0, 1.25.0 and now 1.26.0 — the **sixteenth** version probed.
1.17.0 (installed by 2026-10-16) and 1.19.0 (skipped: 1.18.0 → 1.20.0 directly) were never probed for this defect.
Tracked by the pending todo `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`
and re-probed at every gsd-core upgrade until upstream fixes it (Phase 133, D-10).
**Not filed upstream, by the 2026-08-22 operator decision** — standing monitor only.

**RETIRED — the `⚠ stale hooks` statusline banner patch. 1.13.0 fixed it upstream (#4092).**
**Do not reapply it. Do not carry it forward.** The 1.12.0-era defect: `gsd-check-update-worker.js`
treats a managed hook with no `gsd-hook-version:` comment header as *"definitely stale
(pre-version-tracking)"*, and 1.12.0 added `gsd-node-runner.sh` to `MANAGED_HOOKS` without one — so
the banner was permanent and `/gsd-update` could not clear it. We patched the header in locally on
2026-08-31.

The stock 1.13.0 file **ships `# gsd-hook-version: 1.13.0` on line 2**, so the patch is redundant.
Verified on the 1.12.0 → 1.13.0 upgrade (2026-09-07) with zero local patching:
`evaluateUpdateCache()` returns `{showUpdate: false, staleWarning: 'none'}`.

**Why this section stays rather than being deleted outright:** the 1.13.0 installer reported
`Found 1 locally modified GSD file(s) — backed up to gsd-local-patches/`, named
`hooks/gsd-node-runner.sh`, and suggested `/gsd-update --reapply`. That suggestion was **ignored,
correctly** — it was detecting our now-obsolete header patch against the 1.12.0 manifest, and
reapplying would have duplicated a header the release already ships. Anyone reading the backup
later needs to know it is dead, not pending. `~/.claude/gsd-local-patches/` held exactly that one
backup (`from_version: 1.12.0`). The directory was deleted 2026-09-27, and the 1.16.0 installer
(2026-10-07) printed no local-patches notice. If one ever does appear, it is a fresh detection:
inspect it before acting, and never run `--reapply` blindly.

**Re-checked on the installed 1.17.0 (2026-10-16): 41 of 41 MATCH, 0 DIFFER, 0 MISSING** — all
managed hooks, not just `gsd-node-runner.sh`. The checked set is every `hooks/`-prefixed entry in
`gsd-file-manifest.json` — **29 directly under `~/.claude/hooks/` plus all 12 under
`~/.claude/hooks/lib/`**, so it is *not* the same thing as "every file directly under `hooks/`".
Each was sha256-hashed (full digest) and compared against its manifest entry; take N from the
manifest rather than assuming it. `gsd-node-runner.sh` carries `# gsd-hook-version: 1.17.0` on
line 2, manifest hash `9a78f6aa…`. On 1.16.0 the count was 33 of 33, because eight `hooks/lib/`
files (`cli-exit.js`, `dispatch-identity.js`, `exit-code-registry.js`,
`filename-classification.js`, `git-probe.js`, `hook-exit.js`, `isolation-deny-reason.js`,
`isolation-sentinel.js`) had no manifest entry; 1.17.0's manifest covers every file in `lib/`, so
that coverage gap is closed. Counting caveat, so the next reader does not chase an off-by-one:
`hooks/` holds **30** files directly (plus the `lib/` subdirectory) against **29** manifest
entries at that level. The one unaccounted file is `package.json` — an npm manifest, not a hook.
No manifest entry lacks a file on disk. **Re-checked on 1.20.0 (2026-11-04): 42 of 42 MATCH, 0
DIFFER, 0 MISSING** over every `hooks/`-prefixed manifest entry (one more than 1.17.0; 1.19.0 added
the `gsd-path-export.js` SessionStart hook, #5592), and `gsd-node-runner.sh` line 2 reads
`# gsd-hook-version: 1.20.0`. Same run: the `83-audit-count-sweep.sh` regression check passed 10/10,
and `transition.md` still guards its confirmation with `gates.confirm_transition != false`.
**Re-checked on 1.21.0 (2026-11-15): 45 of 45 MATCH, 0 DIFFER, 0 MISSING** over the same
`hooks/`-prefixed manifest entries; `gsd-node-runner.sh` line 2 reads `# gsd-hook-version: 1.21.0`,
the installer printed no local-patches notice, the sweep passed 10/10, and the
`gates.confirm_transition != false` guard is still in `transition.md`.
**Re-checked on 1.22.0 (2026-11-21): 45 of 45 MATCH, 0 DIFFER, 0 MISSING**; `gsd-node-runner.sh`
line 2 reads `# gsd-hook-version: 1.22.0`, no local-patches backup was written, the sweep passed
10/10, and the `gates.confirm_transition != false` guard is still in `transition.md`.
**Re-checked on 1.23.0 (2026-11-24): 45 of 45 MATCH, 0 DIFFER, 0 MISSING**; `gsd-node-runner.sh`
line 2 reads `# gsd-hook-version: 1.23.0`, no local-patches backup was written, the sweep passed
10/10, and the `gates.confirm_transition != false` guard is still in `transition.md`.
**Re-checked on 1.24.0 (2026-11-29): 45 of 45 MATCH, 0 DIFFER, 0 MISSING**; `gsd-node-runner.sh`
line 2 reads `# gsd-hook-version: 1.24.0`, no local-patches backup was written, the sweep passed
10/10, and the `gates.confirm_transition != false` guard is still in `transition.md`.
**Re-checked on 1.25.0 (2026-12-17): 50 of 50 MATCH, 0 DIFFER, 0 MISSING** (five more
`hooks/`-prefixed manifest entries than 1.24.0, among them the autopause hook `gsd-pause-hook.js` and
its two `hooks/lib/` helpers, installed inert while `autopause.enabled` is off); `gsd-node-runner.sh` line 2 reads
`# gsd-hook-version: 1.25.0`, no local-patches backup was written, the sweep passed 10/10, and the
`gates.confirm_transition != false` guard is still in `transition.md`.
**Re-checked on 1.26.0 (2026-12-29): 52 of 52 MATCH, 0 DIFFER, 0 MISSING**; `gsd-node-runner.sh`
line 2 reads `# gsd-hook-version: 1.26.0`, no local-patches backup was written, the sweep passed
10/10, and the `gates.confirm_transition != false` guard is still in `transition.md`.

### Temp / scratch files — never in the repo root

**Agents and subagents MUST NOT create scratch files or scratch directories inside the repo.**
This includes intermediate buffers for editing `.planning/ROADMAP.md`, generated patches, probe
scripts, logs, and captured images.

Write scratch to one of these instead:
1. **The session scratchpad** (preferred) — the absolute path given in your system prompt under
   "Scratchpad Directory" (`/private/tmp/claude-<uid>/<project>/<session>/scratchpad`). It is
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

- **Phone widths: verify at 390px and 360px. 360px is the narrowest width tested.** 320px is not a realistic phone width today. Do not write it into a plan, UAT step, browser check or regression test. Phase 131 still did (its 320px `/matches/:id` fix and test are history now, not precedent). Settled since Phase 90 (`PROJECT.md`: STAT-14, VIEW-16).
- **Position badges:** `PositionBadge` (`features/roster/PositionBadge.tsx`) is the roster's only position badge. Since Phase 124 (ROST-19) it renders the Actual Positions badges in the `/roster` table and card stack in the GK/DEF/MID/FWD group colours, with a single look. `POSITION_GROUP` from the same file is also imported by `PositionBreakdownTable`.
- **Position badge red-scale gradient:** Use inline `rgba(239,68,68,opacity)` style where opacity scales 0.1–0.9 by percentage — do NOT use Tailwind gradient classes (mirrors `PositionBreakdownTable` approach).
- **Never put `truncate` on a `<button>` — it is inert there.** Put it on an inner `<span className="truncate block">` and give the button `block w-full min-w-0`. A button lays its children out in an anonymous inner box that `overflow`/`text-overflow` set on the button never clips, and the button keeps an intrinsic content-width floor that `min-w-0` on its *parent* cannot override — so it stops shrinking and slides under whatever `shrink-0` sibling follows it. Cost us a live defect on the `/tournaments` card stack below 486px (Phase 82, G-82-B): computed style already read `text-overflow:ellipsis; overflow:hidden; display:block; min-width:0px` and it still did not truncate.
  - **A test asserting "the element has a `truncate` class" does NOT prove truncation.** That exact assertion passed for the whole life of the bug. jsdom has no layout engine, so no vitest test in this repo can observe overflow — assert *which element* carries the class (`expect(el.tagName).not.toBe('BUTTON')`) and verify real truncation in a browser. The working card stacks use non-button elements: `MatchTable` a `<span>`, `PlayerTable` a `<Link>` for an active player and a plain `<span>` for a deactivated one (Phase 124, ROST-24).
- **The same trap fires on any flex container — `display`, not the tag, is the variable.** `truncate`/`text-ellipsis` set directly on shadcn's `<Badge>` is inert: `badgeVariants` (`components/ui/badge.tsx`) opens with `inline-flex`, so a bare text child becomes an **anonymous flex item** — `text-overflow` never clips it and `min-width: auto` never shrinks it. With the base `justify-content: center` the text is hard-clipped at **both ends** with no ellipsis, which reads worse than no bounding at all. Fix is the same inner-element shape: `<Badge className="max-w-[12rem] min-w-0"><span className="truncate block min-w-0">{text}</span></Badge>`. Cost us a shipped-broken UX-11 fix in Phase 87 (CR-01) — the plan had *explicitly prohibited* the inner-span pattern, reasoning "Badge renders a `<span>`, not a `<button>`, so the ordinary route works". True about the tag, wrong about the display.
  - **Before bounding text on any element, check its computed `display`, not its tag name.** Both known instances of this defect were reached by different mechanisms (a `<button>`'s UA anonymous box; a flex container's anonymous flex item) and neither is predictable from the element name.
  - **To prove a truncation fix, render the real class list in a browser.** jsdom cannot. Quickest route: write a scratch HTML page with the Tailwind CDN, serve it (`python3 -m http.server` — `file://` URLs are rejected by the Chrome tooling), and compare `scrollWidth` against the cap. Needs no app auth, unlike driving `/matches/{id}` behind `ProtectedRoute`.
  - **Assert the negative, not the positive.** Phase 87's original test asserted the truncating element *is* the Badge (`data-slot="badge"`) and stayed green through the whole defect. The durable form asserts it is *not* the flex container: `expect(el.getAttribute('data-slot')).not.toBe('badge')` plus a `closest('[data-slot="badge"]')` ancestor check. See `MatchDetailPage.test.tsx`.
- **Avatar colors:** Use `PALETTE[index % PALETTE.length]` where `index` is the TanStack Table `row.index`. Do NOT hash player names — name-hashing causes birthday-paradox collisions at 7+ players.
- **Avatar colors (non-table contexts):** When no TanStack Table row is available (e.g. a standalone card), use `player.id % PALETTE.length` instead.
- When computing unsigned hash modulo, use `(hash >>> 0) % N` not `Math.abs(hash) % N` — `Math.abs(INT_MIN)` overflows back to `INT_MIN`.
- **Team branding env vars:** `VITE_TEAM_NAME` and `VITE_TEAM_LOGO_URL` (defined in `.env.local`) are available app-wide for team logo and name display (LoginPage, TradingCard, etc.). `VITE_CARD_TEMPLATE_URL` sets the full-bleed background image for PlayerTradingCard; unset = maroon radial gradient fallback.
- **Shell env BEATS `.env.local` — and is invisible to file inspection.** Vite resolves `import.meta.env` with shell/process env taking precedence over `.env.local`. Phase 73 used this deliberately to capture README screenshots under a fabricated identity without editing any file (`VITE_TEAM_NAME='Riverbend FC' … npm run dev`, plus a `SPRING_DATASOURCE_URL` override pointing the backend at a `futbold_demo` database) — the mitigation was precisely that `.env.local` stayed byte-identical.

  The cost: if a shell has those vars **exported** rather than one-shot-prefixed, every later `npm run dev` / `npm run build` in that shell silently rebrands the app while `.env.local` still reads correctly. This burned real debugging time on 2026-07-29 — the app showed "Riverbend FC" on the login page and nav while `.env.local` still held the real team name.

  **Don't diagnose branding drift by reading `.env.local` — inspect the live process:**
  ```bash
  ps eww -p $(lsof -ti :5173) | tr ' ' '\n' | grep VITE_     # frontend
  ps eww -p $(lsof -ti :8080) | tr ' ' '\n' | grep SPRING_   # backend datasource
  ```
  All six `VITE_TEAM_NAME` consumers read it as a **module-level const**, so the value is fixed for the life of a bundle — if the displayed name changes mid-session, a different bundle was served (rebuild, dev-server restart, or browser cache), not a runtime re-read.

  Prefer one-shot prefixes (`VITE_TEAM_NAME='X' npm run dev`) over `export`, and use a throwaway terminal for capture sessions.

## Database

- 11 application tables across V1–V9 migrations: players, tournaments, matches, match_squads, player_match_stats, player_match_position_minutes, match_events, player_access_tokens (V1), team_standings (V3), import_log, external_matches (V9). Do not add new tables without a new Flyway migration. V10–V17 only alter or rewrite existing tables (columns, constraints, an index, V13's `squad_size` backfill, V14's position-code rename and V16's format-aware rewrite of player_match_position_minutes position codes, and V17's nullable `matches.formation` column with its 9v9 backfill) and add none. V18 is the first migration to remove one: it drops `player_positions` (V1's Preferred Positions table, whose rows Phase 123 exported from Cloud SQL to an untracked local CSV first), so V19 is the next migration.
- **A removal that a running client still reads ships as two deploys.** First stop reading the table or field (keep emitting it empty if an old client reads it); drop it in the next deploy. V18 did both at once: Flyway runs while the new Cloud Run revision boots, so the old revision, still serving, briefly mapped a dropped table, and a tab holding the old bundle threw on the missing `positions` until reloaded. Harmless for one manager, and V18's own comment ("races nothing") is wrong on this point, but it is applied and checksum-pinned, so the lesson lives here.
- **Logical exports taken before V18 hold a `COPY public.player_positions` block** that a V18 schema cannot load, and all three import scripts refuse them before any database contact (Phase 145, OPS-31). Strip the block first — see `docs/DB-MIGRATION.md` § Troubleshooting → Shared.
- Local dev credentials match `docker-compose.yml` (see `application-local.yml`).
- **`futbold_demo` is throwaway — drop it when you're done with it.** `scripts/seed-demo.sh` creates and seeds a local `futbold_demo` database (fabricated "Riverbend FC" dataset) for README screenshot capture, and recreates it on demand — so there is no reason to keep it around between capture sessions. Left in place it is a live database one `SPRING_DATASOURCE_URL` override away from being mistaken for real data. Dropped 2026-07-29 after exactly that confusion; recreate with `bash scripts/seed-demo.sh` whenever screenshots need refreshing.

## API Conventions

- Deactivate: `PATCH /{id}/deactivate` — reversible, but the UI **does** wrap it in a native `confirm()` (`RosterPage.handleDeactivate:66`). This line previously claimed no confirm was needed; that was wrong.
- Reactivate: `PATCH /{id}/reactivate` — no confirm needed (reversible). Verified: `handleReactivate` calls `mutate` directly.
- Delete: `DELETE /{id}` → 204 No Content — requires `confirm()` guard in UI (irreversible)
- Conflict: 409 with JSON error body

- **A native `confirm()` blocks browser automation outright — plan around it.** Deactivate and
  Delete cannot be driven by Claude-in-Chrome or any CDP-based tool: a native modal stops the
  extension receiving *any* further command, and the tab reads as frozen. Drive those two by hand,
  or call the API directly. The same applies to every other `window.confirm` in the app —
  `MatchesPage`, `TournamentPage`, `SquadPicker`, `MatchEventsSection`, `LeagueStandingsTable`,
  `CupBracketSection`. Corrected in Phase 100 UAT, where this file's stale "no confirm needed"
  claim sent a browser-automation session chasing a phantom tooling fault.

## Deployment — Frontend Port

nginx listens on **static port 80** (`frontend/nginx.conf`, `listen 80;`). No `$PORT` envsubst or custom CMD override in the Dockerfile — use nginx:alpine's default startup.

- **Railway (paused since Phase 125; true again on a restart):** routes to EXPOSE 80 automatically. No additional config needed.
- **Cloud Run:** requires `--port=80` in every `gcloud run deploy` for the frontend (`scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`). Without it Cloud Run defaults to PORT=8080, health checks fail, and the service returns 503.
- **Do NOT introduce dynamic PORT / envsubst** in the frontend Dockerfile. A custom CMD with `/bin/sh -c "envsubst..."` changes nginx:alpine's entrypoint behavior and causes Railway 502s even when Cloud Run tests pass — the two platforms disagree on PORT semantics.

## Authentication

- **Strategy:** Session-based auth (JSESSIONID cookie) via Spring Security — decided in Phase 18, not JWT.
- **Password config:** The plaintext password comes from config/env (`application.yml` placeholders over the `MANAGER_*`/`VIEWER_*` env vars), and `SecurityConfig` encodes it at startup with `PasswordEncoderFactories.createDelegatingPasswordEncoder()` (bcrypt). Do NOT pre-hash it — Spring Security re-encodes it and login will always fail — and do NOT add a `{noop}` prefix, which would become part of the password.
- **AuthContext pattern:** `AuthProvider` fetches `GET /api/auth/me` on mount; exposes `user`, `isLoading`, `setUser`. Place `AuthProvider` inside `BrowserRouter` so mutations can call `useNavigate()`.
- **ProtectedRoute:** Returns `null` during session check (blank screen — no flash of protected content), `<Navigate to="/login">` when unauthenticated, `children` otherwise.
- **Login error pattern:** Use `form.setError('root', { message: '...' })` to surface API-level errors (e.g. 401) in the login form.
- **Login throttle:** `LoginThrottle` answers 429 to an address (an IPv6 address by its /64) for 15 minutes after 5 failed logins. The counts are in memory only, so a backend restart clears a lock. A manager login clears the count, and a viewer login only takes back its own attempt.
- **Public routes:** `/players/:id?token=` player view and `/login` are outside `ProtectedRoute` — all manager routes are inside it.

## Git history: rewritten in v6.2

- **What was rewritten (v6.2, Phases 134–136):** every ref's history, to drop the player names `P01`..`P18`, the
  team forms `TEAM_FULL`, `TEAM_W12` and `TEAM_SLUG`, and 10 GCP values (`PROJECT_ID`, `PROJECT_NUMBER`,
  `SA_RUNTIME`, `SA_DEPLOYER`, `SA_COMPUTE_DEFAULT`, `SQL_CONNECTION`, `AR_PATH`, `RUN_HOST_BACKEND`,
  `RUN_HOST_BACKEND_PN`, `RUN_HOST_FRONTEND_PN`). Older versions of `docs/images/roster.png`, `docs/images/match-view.png`,
  `docs/images/player-card.png`, `docs/images/global-stats.png`, `backend/src/test/resources/csvimport/test-game.csv`
  and `scripts/__tests__/csv-cleanup-dirty.csv` became their HEAD blobs. Kept by design: `SQL_INSTANCE`, `WIF_POOL`,
  `WIF_PROVIDER` (Phase 135 D-01) and `TEAM_ABBR` in lockfile integrity strings and binary blobs (AR-134-01).
- **Pre-rewrite SHAs no longer resolve** anywhere the operator controls, so an old SHA in notes, chat or an old CI log
  is dead. Tracked citations were repointed through the commit-map (DOC-33), kept untracked at `local/136-commit-map`.
- **The one-time force-push:** `main` and the 43 tags, once, on 2026-11-12, approved at the push step. It is the only
  force-push of `main` (the push policy otherwise allows forcing only a moved version tag at a
  milestone close); every push since is ordinary.
  Since Phase 153 a ruleset on `main` (deletion and non-fast-forward, empty bypass list, tags not covered) rejects any
  force-push or deletion of `main` (Phase 153 D-12). The empty bypass list binds the owner too, so a deliberate rewrite
  has to disable that ruleset on purpose first.
- **GitHub-side exposure:** after the push, 105 of 107 sampled pre-rewrite commits were still served by SHA (the other 2
  were never pushed). A Support purge was requested on 2026-11-13, and GitHub Support confirmed it (garbage collection
  done) on 2026-12-17. Phase 150's full sweep of the commit-map then read 0 of its 3,600 rewritten old ids fetchable (2026-12-19);
  the map's other 108 rows are commits the rewrite left unchanged, still on `main`.
  The repository went public on 2026-12-24 (Phase 153). The todo that tracked going public is closed at
  `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md`.
- **Re-run the measurement** from the repo root (about 2.5 minutes; 0 in all 42 SCOPE rows at the v6.2 close). The
  tools are untracked in `local/`, and the record is Phase 136's `136-MEASUREMENT.md`:
  `python3 -I local/134-measure.py --summary --format tsv --list-dir local/135-measure-cfg --values local/135-values-ten.txt --scope objects`

## Design Findings

- **Sketch findings for futbold** (PlayerTradingCard *and* Stats page design decisions, CSS patterns, visual direction — two separate surfaces with non-interchangeable themes) → `Skill("sketch-findings-futbold")`
