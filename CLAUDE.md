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
   extending a test file. `scripts/__tests__/` is 6,027 lines against a 4,451-line backend, and
   `failsafe-binding.test.sh` alone is 2,264 lines guarding a plugin binding and a `needs:` array.
   Both are already past this ceiling and must not grow; prefer deleting a rule to adding one.
   **The 6,019 → 6,027 exceedance (2026-08-30) was a deliberate, operator-approved one-off**, taken
   during `/gsd-validate-phase 86` to close named residual R-86-01-a: the Phase 86 hoist that makes
   both prod importers validate a connection URL *before* opening a connection had no durable
   assertion, so a refactor could silently undo it. The +8 lines buy two `assert_eq`s in
   `confirm-target.test.sh` (141 → 143 assertions) that run against the real
   `scripts/db-import-{railway,cloudsql}.sh`, comment-excluded. The two alternatives — leaving it a
   named residual, and funding it by deleting rules from `failsafe-binding.test.sh` — were both put
   to the operator and declined. Treat 6,027 as the new hard ceiling, not as licence for the next
   exceedance.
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
  It decides every `backend/pom.xml` and workflow verdict by PARSING with mikefarah `yq` v4, never
  by matching their text (D-08). Rules are closed properties of the parsed documents: the deploy
  job's `needs:` array must equal the set of all other jobs and carry no `if:`; the maven step's
  `run:` body, its env, and the two cascading env nodes are pinned whole; the Failsafe `<plugin>`,
  `<configuration>` and `<execution>` nodes are closed key sets.
  - **`BYPASS_CORPUS` (48 ids) / `HEALTHY_CORPUS` (16 ids) is the durable guarantee and the
    designated extension point.** Each id mutates a copy of the live pom/workflow into a `mktemp`
    fixture (never committed) and runs it through the SAME shipped verdict functions the live check
    calls. Every bypass id must produce an offender; every healthy id must produce none; an inert
    mutation (fixture byte-identical to its source) is its own named failure.
    **When a new way to silently un-gate the ITs is found, add one `BYPASS_CORPUS` entry plus one
    `apply_bypass_mutation()` case — never a new grep pattern, and never another review round.**
  - **Do not trust the `[self] D-08` assertion as proof the technique class is closed.** It only
    counts text-matching utilities used against four literal braced variable spellings; five of eight
    tested reintroduction spellings pass it unnoticed. The corpus is the guarantee, not this check.
    Three call sites (`line_containing()`, `pom_failsafe_bounds()`, `wf_step_bounds()`) text-match the
    live files by design — they derive fixtures and never decide a verdict.
  - **Prerequisites are RED on absence, never skipped.** `yq` v4 (`brew install yq`) decides every
    structural verdict and is verified explicitly at the top of `test-scripts` in both workflows.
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
  4. **`yq` v5 would break this suite everywhere.** `require_parser()` hard-pins `version v4.` with no
     escape hatch, so a `brew upgrade` or a runner-image refresh turns the suite into `exit 1` in
     every environment — blocking both deploy workflows before any assertion runs. Known, not fixed.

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

- **Sketch findings for futbold** (PlayerTradingCard design decisions, CSS patterns, visual direction) → `Skill("sketch-findings-futbold")`
