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
3. **Proportionality ceiling — a guard may not outgrow what it guards.** Compare with `wc -l`
   against the specific thing a file guards, never a shared repository-wide budget. A single global
   line ceiling over `scripts/__tests__/` used to serve this rule and coupled suites that guard
   nothing in common: closing a real safety residual in `confirm-target.test.sh` once had "delete
   rules from `failsafe-binding.test.sh`" as its only funding alternative, purely because both
   suites shared one number. The metric's shape was the defect, so the fix is per-suite: name what a
   file guards and justify its extension against that subject's size. **No number** — a figure set
   today would be reverse-engineered exactly like the retired ceiling, exempting on day one the file
   most needing discipline: any ratio loose enough for `confirm-target.test.sh` reds
   `failsafe-binding.test.sh` immediately. **`failsafe-binding.test.sh` is named here as the one
   plainly disproportionate suite** (re-derive with `wc -l`, don't trust a figure: 2,134 lines
   guarding one `pom.xml` + two CI workflow files) — roughly half is a test *of* the guard (mutation
   appliers, fixture helpers, corpus drivers) rather than the verdict logic that decides pass/fail
   (`pom_binding_offenders`, `workflow_gate_offenders`, `ledger_offenders`). Not under a threshold
   this phase — those functions ARE the guard; trimming them to satisfy a metric is the failure this
   milestone avoids. Paydown direction: the corpus machinery, not the verdict functions.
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
- **`*IT.java` integration tests DO run in CI and gate both deploys.** `backend/pom.xml` binds
  Failsafe to the `integration-test` and `verify` goals with `failIfNoTests=true`, so a `verify`
  matching zero ITs fails the build instead of reporting a silent green. Fixed in Phase 84
  (2026-08-26); from 2026-08-17 until then, no IT ran in CI at all.
  - **Use `mvn -B verify`** (Docker required) to prove IT-backed behavior. `mvn -B test` stays the
    fast unit-only path (`*Test.java`, no Docker). `mvn -B test -Dtest=ClassName` is still useful for
    iterating on one class.
  - **The seven ITs, all green, zero quarantined:** `MatchControllerIT`, `PlayerControllerIT`,
    `PlayerViewControllerIT`, `PlayerViewDeactivatedResolutionIT`, `AggregateStatsControllerIT`,
    `TournamentControllerIT`, `V13BackfillMigrationIT`.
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
  1. **A local `mvn verify` with a test-skipping flag** still reports `BUILD SUCCESS` over zero ITs —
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

- **Reaper disabled in CI only (D-05).** `TESTCONTAINERS_RYUK_DISABLED=true` is set in the
  `test-backend` job of both workflows and *only* there — local runs keep ryuk. Runners discard the
  VM after the job, and a wedged Docker daemon reading as seven broken ITs was a measured failure
  mode. This is the one documented local/CI Testcontainers difference.

- **A red `test-backend` prints a classification banner first (D-06) — read it before assuming a
  defect.** `scripts/ci-classify-backend-failure.sh` (behind `if: failure()`) reports INFRASTRUCTURE,
  TEST FAILURE, MIXED or UNKNOWN with a bounded, sanitised evidence excerpt. Sanitisation neutralises
  the `::marker::` workflow-command shape; it is a targeted mitigation, not a blanket
  "cannot inject" guarantee. **Container startup under seven containers is genuinely flaky** (two of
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
  - **Provenance caveat:** that measurement is commit `9d0f41c`, which predates every guard-hardening
    round. It evidences two things only — that the goal-binding + `failIfNoTests` change runs all
    seven ITs on a real cold runner, and the backend build's own wall-clock. **No rule in the guard
    suite has ever executed on a cold runner.**

- **Full Phase 84 history — four adversarial rounds, per-bypass reproductions, per-plan evidence — is
  in `.planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/` (`84-REVIEW-GAPS.md`, `84-REVIEW-GAPS2.md`,
  `84-VERIFICATION.md`, `84-SECURITY.md`, and the per-plan SUMMARYs).** That directory is the system
  of record; this section is a summary and deliberately does not restate it. Two notes for anyone
  digging: the round-3 `84-REVIEW.md` (including its CR-02 captured `-DskipITs` maven output) was
  overwritten by a later review and survives only at commit `f9a1575`; and at milestone close that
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
- **DB-migration scripts test:** `bash scripts/__tests__/db-migration.integration.test.sh` — runs the real, unmodified `scripts/db-*.sh` export/import scripts end-to-end against an ephemeral `postgres:16` container on host port 55432 (never a real dev/prod database). Requires Docker running plus `psql`/`pg_dump` on PATH; prints a `SKIPPED` banner and exits 0 locally when Docker is unavailable, but hard-fails when `CI=true` — a green local run does not imply the CI leg ran. Covered by the `test-scripts` job in both `.github/workflows/ci-railway.yml` and `.github/workflows/ci-cloudrun.yml`; run locally whenever any `scripts/db-*.sh` file changes.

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
| `.planning/seeds/` | stays live | A dormant seed is *unstarted* work, not finished work — this is how `/gsd-new-milestone` surfaces it for reconsideration. Do not archive a seed just because it is currently dormant. |
| `.planning/todos/` | stays live (container) | Holds no files of its own — decomposed into the two child rows below, both of which stay live, so the directory itself is never moved or deleted as a unit. |
| `.planning/todos/completed/` | stays live | It is the resolution half of a two-directory state machine that `/gsd-audit-uat` and the close workflow both read, and this very file cites a path inside it by name elsewhere. Archiving it breaks a live citation for no benefit. |
| `.planning/todos/pending/` | stays live | The active work queue. |
| `.planning/phases/` | archived per-milestone at close | Existing behavior, unchanged by this policy — moves into `.planning/milestones/<vX.Y>-phases/`. |
| `.planning/milestones/` | stays live | It is the archive itself. |
| `.planning/<vX.Y>-MILESTONE-AUDIT.md` | archive | Written at the top level by `/gsd-audit-milestone` while the milestone is open, moved into `.planning/milestones/` at close — every audit from v1.2 onward already lives there (the v4.2 move is commit `be1db8c`). One file per milestone, so the top level holds at most one at a time. |
| `.planning/REQUIREMENTS.md` | delete (per-milestone) | `git rm`'d at every milestone close by design (e.g. commit `d5b5446`, `chore: remove REQUIREMENTS.md for v4.3 milestone`); absent between milestones until the next `/gsd-new-milestone`/requirements-definition step recreates it. See `doc-links.test.sh`'s `ALLOW_ABSENT` entry for the same fact from the other direction. |
| `.planning/WINDOWS.md`, `.planning/config.json`, `.planning/estimation-calibration.json`, `.planning/milestone.lock`, `.planning/state.json`, `.planning/PROJECT.md`, `.planning/MILESTONES.md`, `.planning/RETROSPECTIVE.md`, `.planning/ROADMAP.md`, `.planning/STATE.md` | stays live | Loose top-level files. Each is either a live cross-milestone record (`PROJECT.md`, `MILESTONES.md`, `RETROSPECTIVE.md`), the current milestone's active state (`ROADMAP.md`, `STATE.md`), or machine-owned config/lock state (`config.json`, `estimation-calibration.json`, `state.json`, `milestone.lock`, `WINDOWS.md`) — none of these are ever archived as a unit. |

### Close procedure — run these steps, in this order

1. **Extend `ALLOW_ABSENT` in `scripts/__tests__/doc-links.test.sh`, or repoint the citation, FIRST — before any move or delete.** This is the general rule, and it is the one thing that would have prevented the v4.2 close's 11 broken references across 8 files: the moving/deleting commit is then green with no transient red, instead of citations dangling until a follow-up fix.
2. Move or delete each entry per the table above: `git mv` for an `archive` verdict, into the destination named in that row; `git rm -r` for a tracked `delete` verdict; plain `rm -rf` for a `delete` verdict that is entirely gitignored (nothing tracked to `git rm`). (`.planning/quick/` will typically already be empty at this point, per its row above — that is expected, not a gap: it archives continuously, not at close.)
3. Repoint any other live citation of a path that just moved or was deleted (for example, `.planning/STATE.md`'s `### Quick Tasks Completed` table — see the divergence noted below) in the same commit as the move.
4. Run `bash scripts/__tests__/doc-links.test.sh` **in a clean checkout, not your working tree**, and confirm it prints "Results: N passed, 0 failed" before committing anything. Use a throwaway worktree — `git worktree add --detach "$(mktemp -d)/check" HEAD`, run the suite inside it, then `git worktree remove --force`. **A working-tree run is not evidence**: this suite decides "dead path" by whether a file exists on disk, so an untracked file that happens to sit in your tree makes a citation resolve locally that a clean checkout — and therefore CI — scores as dead. Phase 91 shipped exactly that: a `.planning/milestone.lock` citation gave 6 passed / 0 failed locally and 5 passed / 1 failed in a clean checkout, past both an executor's verify step and a code review (see `91-SECURITY.md`, "Materialized Threats"). This suite gates `test-scripts`, which gates `deploy` in both workflows, so a local-only green blocks both deploys on push.
5. Commit the move/delete and its citation repoints together — never split a move from the repoint of its own citations across two commits.
6. **Add a row to the classification table above for any new top-level `.planning/` entry that did not exist when this policy was last edited.** This is what keeps the enumeration closed — an entry with no row is exactly the silent-default failure mode that left `.planning/research/` stale for four milestones before anyone looked.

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
  - `Bash(mvn:*)`, `Bash(npm run lint)`, `Bash(npm run test)`, `Bash(npm run test:*)`, `Bash(npm run build)`, `Bash(npm test:*)`, `Bash(node:*)`
  - `Bash(yq:*)` — the D-08 parser `failsafe-binding.test.sh` invokes directly; without it a headless
    executor running that suite is denied mid-plan the same way an unlisted `mvn`/`npm` call was.
  - **GSD CLI:** `Bash(gsd_run:*)` and `Bash(gsd-tools:*)`. The old `Bash(gsd-sdk:*)` entry is obsolete since the 2026-08-03 migration to GSD Core — keep it only if you still have the archived toolchain installed. Note the workflows invoke the CLI as `node .../gsd-core/bin/gsd-tools.cjs`, which the `Bash(node:*)` entry already covers.
- Deliberately **exclude `git push`** so pushes stay manual (matches the "only push main + tags" policy).
- Settings only load if `.claude/` was watched at session start, so after first creating the file, **restart Claude Code or open `/permissions`** to activate it.
- If write denials persist *after* a restart, it's the OS Bash sandbox (not approvals) — add `"sandbox": { "enabled": false }` to the same file.

### A closed phase hands off to `/gsd-discuss-phase`, NEVER to `/gsd-plan-phase`

**Before writing any "Next:" or "▶ Next Up" block that names a phase command, run this:**

```bash
ls .planning/phases/NN-*/NN-CONTEXT.md .planning/phases/NN-*/NN-UI-SPEC.md 2>/dev/null
```

Absent `NN-CONTEXT.md` → the next command is `/gsd-discuss-phase NN`. Present → `/gsd-plan-phase NN`
is the right entry. If the ROADMAP phase's `**UI hint**` line reads `yes`, `/gsd-ui-phase NN` sits
*between* discuss and plan, so routing straight to plan skips two steps rather than one.

**Never route from STATE.md's `status:` or `stopped_at:` wording.** `transition.md`'s
`update_session_continuity_after_transition` step writes the literal string
`Stopped at: Phase [X] complete, ready to plan Phase [X+1]` into STATE.md **unconditionally**, and
sets `status: planning`. Both are wrong whenever the next phase has no CONTEXT.md — which is the
normal case immediately after a phase closes.

The bitter part is that GSD gets this right twice and then throws it away: `next.md` Route 6 says
`/gsd-discuss-phase <next-phase>`, and `transition.md`'s own `offer_next_phase` step branches on
`ls .planning/phases/*[X+1]*/*-CONTEXT.md`. Both evaluations are in-session only. The unconditional
"ready to plan" string is the one that gets **persisted**, so after a `/clear` it is the only signal
a fresh session sees — and it points the wrong way. Verified against gsd-core 1.12.0 on 2026-09-02
(`workflows/transition.md:424` vs `:475`, `workflows/next.md:255`). Monitor-only, not filed upstream,
per the 2026-08-22 operator decision.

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

**Why it silently fails.** Three things compound — **all three re-verified against GSD Core 1.12.0
on 2026-08-31. The bug has now survived FOUR consecutive upgrades verbatim** (archived toolchain →
1.9.1 → 1.10.0 → 1.11.0 → 1.12.0); only the line numbers move, so re-check them rather than
trusting the citations below:

1. `verify-work.md:657` delegates the transition as *prose* — "Read and follow `transition.md`" —
   not as a CLI call. Every other state mutation in these workflows is a deterministic CLI call;
   this one asks the model to go read a separate ~700-line workflow at the tail end of an
   already-long run.
2. `.planning/config.json` has `mode: interactive`, and `transition.md:155-157` **blocks** on
   "Ready to mark done and move to Phase [X+1]? → Wait for confirmation." The actual write
   (`gsd_run query phase.complete`, `transition.md:203`) sits behind that gate.
3. `verify-work.md:662` prints "All tests passed. Phase {phase} marked complete." regardless, with
   nothing verifying a write occurred.

Line numbers are for `$HOME/.claude/gsd-core/workflows/` (was `$HOME/.claude/get-shit-done/workflows/`
before the migration). Re-check them rather than trusting the citations above. Drift history:
`verify-work.md` 667→613→615→657 (prose delegation) and 618→620→662 (the false claim);
`transition.md` 169→165→203→203 (the write, unmoved in 1.12.0) and 120-122→153-157→155-157 (the
confirm gate).

**1.12.0 narrowed the blast radius without fixing the cause.** Two related things did land, and
both are worth knowing: `phase complete` now reports `roadmap_updated`/`state_updated` **honestly**
(they previously read `fs.existsSync()`, so both were `true` for any project that merely *had* the
file — a rollup that wrote nothing was indistinguishable from one that worked), and resuming
`/gsd-execute-phase` on a phase whose verification passed but whose run died before marking
complete now finishes the job, closing phase todos on that path. Neither touches the
prose-delegation + interactive-confirm wall described above, so **keep verifying the checkbox.**

**Ordering does not matter.** Running `/gsd-secure-phase` before `/gsd-verify-work` does *not*
fix it — that only satisfies the `threats_open: 0` precondition, after which you hit the same
prose-instruction + interactive-confirm wall. Confirmed empirically on Phase 75 (2026-07-31).

Note `phase.complete` leaves two things stale that need a manual pass: the ROADMAP line's
original descriptive text (e.g. a "pending UAT + security verification" caveat) and STATE.md's
`last_activity`. It also does not touch PROJECT.md — moving shipped requirements from Active to
Validated is still manual.

**A phase that needs UAT never closes its own todos — same root cause, so check `pending/` by
hand.** `close_phase_todos` (#2433) moves every `.planning/todos/pending/*.md` whose
`resolves_phase` matches to `completed/`, and it exists in exactly one place: `execute-phase.md`,
positioned *after* `verify_phase_goal`. When verification returns `human_needed`, that branch says
"Do NOT advance the phase from this branch — phase completion is handled by verify-work's
auto-transition after UAT passes" and exits before reaching it. `verify-work.md` has no
todo-closing step at all; neither does `transition.md` or `complete-milestone.md` (all three
grepped, 2026-08-31). So the rule inverts: a phase completing *without* human verification closes
its todos, and a phase needing UAT does not — which is backwards, since UAT-requiring phases are
the ones with user-facing surface and therefore the ones with todos filed against them. Phase 87
had three, all correctly tagged `resolves_phase: 87`, all left in `pending/`.

Until upstream fixes it, after any phase that went through `/gsd-verify-work`, run the workflow's
own logic rather than moving files by hand (`awk` the `resolves_phase` out of each pending todo's
frontmatter, `git mv` the matches, commit as `docs(phase-N): close K resolved todo(s)`) — the step
body in `execute-phase.md` is the reference. Stale pending todos misreport `/gsd-progress` and
`/gsd-audit-uat` until someone notices.

### GSD parses these planning tables — don't change their column sets

`gsd-core/bin/lib/markdown-table.cjs` declares a `TABLE_SCHEMAS` registry and matches a table by its
header **exactly: same names, same order, same length**. A header that matches nothing resolves to
`null` and the operation over it fails. Four tables in this repo are covered:

| Table | Required header |
|-------|-----------------|
| ROADMAP progress | `Phase \| Plans Complete \| Status \| Completed` |
| REQUIREMENTS traceability | `Requirement \| Phase \| Status` |
| STATE `### Quick Tasks Completed` | `# \| Description \| Date \| Commit \| Directory` (add `Status` before `Directory` only for `--validate`/`--full`) |
| SECURITY threat register | `Threat ID \| Category \| Component \| Severity \| Disposition \| Mitigation \| Status` |

Adding, renaming or reordering a column breaks the tooling over that table. This already happened
once: quick task `260823-d7k` (commit `eb15dd4`, 2026-08-23) inserted an `After` column into the
Quick Tasks table, which made `gsd-tools quick-tasks-append` — the write path behind `/gsd-quick` —
exit 1 with `unrecognized Quick Tasks schema`, and made `/gsd-complete-milestone`'s table reset
degrade to a `quick_tasks_table` warning that left the table uncleared. Restored 2026-08-29 by
folding the column's content into `Description`.

**Put extra context in the row text or a footnote, never in a new column.** Verify a table change
with a real command against a `mktemp` copy before committing it — e.g.
`node ~/.claude/gsd-core/bin/gsd-tools.cjs quick-tasks-append --task probe` from a scratch dir
holding a copy of `.planning/STATE.md`.

### REQUIREMENTS.md's Status column is an enum — never write free text into it

`.planning/REQUIREMENTS.md`'s traceability table (`| Requirement | Phase | Status |`) is parsed by
the GSD CLI, not just read by humans. Two gates bound the vocabulary:

- `requirements mark-complete` flips a row only from `Pending`, `Gaps Found` or `In Progress`
  (`gsd-core/bin/lib/milestone.cjs`, `phase.cjs`).
- `revert-phase` flips back only from an **exact** `Complete` (`milestone.cjs`).

A cell carrying anything else — `Complete (adversarially proven, 85-05)`,
`Already satisfied (standing criterion)` — matches neither gate and **fails silently in both
directions**. `mark-complete` returns `updated: false` with *every* bucket empty: not
`already_complete`, not `not_found`, not `table_unmatched`. A caller checking those buckets sees a
clean result and concludes success, and the row can never be moved again by tooling. Verified
against gsd-core 1.11.0 on 2026-08-29; the checkbox surface is rolled back to match (#2788
defect 2), so the two surfaces stay consistent while both stay stuck.

**This is not a gsd-core defect — do not patch it.** The allowlist is deliberately fail-closed so a
row reading `Blocked` is never silently flipped to `Complete`. The fix is on our side: keep the
Status cell to the vocabulary and put nuance in a footnote beneath the table (adding a fourth
column is untested against `markdown-table.cjs`'s declared `['Requirement','Phase','Status']`
schema — don't). Bit us once in Phase 85, where TEST-10/TEST-11 needed a hand-edit after
`mark-complete` reported `not_found` against a custom status string.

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
still adds the sentinel back in. If it ever goes red, the recovery diff is still at
`.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch`; apply
the diff, never copy a backup file over the new one (that silently reverts every other change the
upgrade made to that file). `~/.claude/gsd-local-patches/` still holds the 1.11.0-era backup and can
be deleted once you are satisfied.

**Also fixed in 1.12.0 — `init.phase-op` resolves archived phases.** Defect 3 of the standing
monitor todo is closed. `query init.phase-op 87` now returns the real archive path
(`.planning/milestones/v4.3-phases/87-frontend-fixes`), `has_plans: true`, `plan_count: 2`,
`has_verification: true` — where it previously returned `phase_found: true` with a null `phase_dir`,
which made retroactive auditors (`validate-phase`, `secure-phase`, `code-review`,
`extract-learnings`, …) report a completed phase as *never executed* and suggest re-running
execution against it. **The `find`-based workaround is no longer needed.** (The zsh `nomatch`
lesson from that workaround still stands on its own: a multi-pattern `ls` glob aborts the whole
command under zsh before `ls` runs, and `2>/dev/null` does not help — use `find`.)

**Still broken in 1.12.0 — `milestone_name` read path (defect 2), fourth version running.**
Reproduced 2026-08-31 in the between-milestones window this close created:
`query progress` returns `milestone_name: null` while `.planning/STATE.md` correctly carries
`milestone_name: Test Gate Integrity & Debt Paydown`. `getMilestoneInfo`
(`gsd-core/bin/lib/roadmap-parser.cjs`) still scrapes `ROADMAP.md` instead of reading STATE.md's
field. Only wrong while no milestone is active, and it fails *quietly* — a workflow branching on it
in that window gets `null`, not an error. Confirmed on 1.9.1, 1.10.0, 1.11.0 and now 1.12.0.
**Not filed upstream, by the 2026-08-22 operator decision** — standing monitor only.

**New in 1.12.0 — the `⚠ stale hooks — run /gsd-update` statusline banner is a FALSE POSITIVE, and
`/gsd-update` does not clear it. Locally patched 2026-08-31; the patch is one line and does not
survive an upgrade.**

`gsd-check-update-worker.js:118-133` scans every file in `hooks/managed-hooks-registry.cjs` for a
`gsd-hook-version:` comment header and treats a missing header as *"definitely stale
(pre-version-tracking)"*. 1.12.0 added `gsd-node-runner.sh` (the #3662 portable node resolver) to
`MANAGED_HOOKS` **without** that header — and the header is hand-authored per source hook, not
stamped at build time (`gsd-core/scripts/build-hooks.js:177-218` is a plain copy). Of the 27 managed hooks,
26 carry `gsd-hook-version: 1.12.0` and only this one has none, so the banner is permanent. Both
copies in the published package (`hooks/` and `hooks/dist/`) are headerless and byte-identical to
the installed file, which is why reinstalling brings it straight back. Ironic lineage: this is
#1750's fix (filter staleness to managed hooks) failing in the other direction once a headerless
file joined the managed list.

The banner is **cosmetic and misleading in two ways** — nothing is actually stale (all hooks were
written by the same 1.12.0 install), and `evaluateUpdateCache()` (`gsd-statusline.js:1010-1017`)
prints "run /gsd-update" whenever `stale_hooks` is non-empty even though the same cache record says
`update_available: false`. The red-vs-yellow branch only distinguishes a dev install (installed
ahead of latest), not "there is nothing to update to".

**The local fix, and how to redo it.** Add `# gsd-hook-version: 1.12.0` as line 2 (after the
shebang) of `~/.claude/hooks/gsd-node-runner.sh`, keep the `0755` bit, then regenerate the cache
rather than deleting it:

```bash
perl -i -pe 'print "# gsd-hook-version: 1.12.0\n" if $. == 2 && !$done++' ~/.claude/hooks/gsd-node-runner.sh
sh -n ~/.claude/hooks/gsd-node-runner.sh   # the resolver is invoked as `bash <hooks>/gsd-node-runner.sh`
GSD_CACHE_FILE=~/.cache/gsd/gsd-update-check-opengsd-gsd-core.json \
GSD_PROJECT_VERSION_FILE=$PWD/.claude/gsd-core/VERSION \
GSD_GLOBAL_VERSION_FILE=$HOME/.claude/gsd-core/VERSION \
  node ~/.claude/hooks/gsd-check-update-worker.js
```

Bump the version in the header to match the installed `~/.claude/gsd-core/VERSION` — the check is
`isSemverNewer(installed, hookVersion)`, so a header *older* than the install is fine but a stale
future value is not. Verify with
`node -e 'const s=require(process.env.HOME+"/.claude/hooks/gsd-statusline.js");console.log(s.evaluateUpdateCache(JSON.parse(require("fs").readFileSync(process.env.HOME+"/.cache/gsd/gsd-update-check-opengsd-gsd-core.json","utf8"))))'`
— want `staleWarning: 'none'`. Don't patch the `~/.npm/_npx/**` package copies; a reinstall refetches
them anyway.

**At the next `/gsd-update`: check the banner before reapplying.** Unlike the retired `audit.cjs`
patch this one was never load-bearing — worst case the banner returns and you re-run the one-liner.
The operator's 2026-08-31 call was that upstream is likely to fix it, since the defect landed in
1.12.0 and is visible to every user who upgraded. Not filed upstream — standing monitor, same
disposition as defect 2 above.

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
- **The same trap fires on any flex container — `display`, not the tag, is the variable.** `truncate`/`text-ellipsis` set directly on shadcn's `<Badge>` is inert: `badgeVariants` (`components/ui/badge.tsx`) opens with `inline-flex`, so a bare text child becomes an **anonymous flex item** — `text-overflow` never clips it and `min-width: auto` never shrinks it. With the base `justify-content: center` the text is hard-clipped at **both ends** with no ellipsis, which reads worse than no bounding at all. Fix is the same inner-element shape: `<Badge className="max-w-[12rem] min-w-0"><span className="truncate block min-w-0">{text}</span></Badge>`. Cost us a shipped-broken UX-11 fix in Phase 87 (CR-01) — the plan had *explicitly prohibited* the inner-span pattern, reasoning "Badge renders a `<span>`, not a `<button>`, so the ordinary route works". True about the tag, wrong about the display.
  - **Before bounding text on any element, check its computed `display`, not its tag name.** Both known instances of this defect were reached by different mechanisms (a `<button>`'s UA anonymous box; a flex container's anonymous flex item) and neither is predictable from the element name.
  - **To prove a truncation fix, render the real class list in a browser.** jsdom cannot. Quickest route: write a scratch HTML page with the Tailwind CDN, serve it (`python3 -m http.server` — `file://` URLs are rejected by the Chrome tooling), and compare `scrollWidth` against the cap. Needs no app auth, unlike driving `/matches/{id}` behind `ProtectedRoute`.
  - **Assert the negative, not the positive.** Phase 87's original test asserted the truncating element *is* the Badge (`data-slot="badge"`) and stayed green through the whole defect. The durable form asserts it is *not* the flex container: `expect(el.getAttribute('data-slot')).not.toBe('badge')` plus a `closest('[data-slot="badge"]')` ancestor check. See `MatchDetailPage.test.tsx`.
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

- **Sketch findings for futbold** (PlayerTradingCard *and* Stats page design decisions, CSS patterns, visual direction — two separate surfaces with non-interchangeable themes) → `Skill("sketch-findings-futbold")`
