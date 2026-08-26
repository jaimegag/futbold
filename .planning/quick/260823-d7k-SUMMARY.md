---
quick_id: 260823-d7k
slug: archived-phase-link-rot
subsystem: tooling
# Where this sits in phase order. Quick tasks carry no phase number, so this is the only
# thing that places them on the timeline relative to phases.
after_phase: 83
milestone_context: between milestones — after the v4.2 close (2026-08-22) and before v4.3 was
  scoped. That window is also WHY this work existed: archiving v4.2's phases is what broke the
  citations.
tags: [ci, docs, test-infra, milestone-close, flake]

# Dependency graph
requires:
  - phase: 80 (ci-test-coverage-documentation)
    provides: D-05/D-07 (ci-wiring.test.sh exists, DB-free, enumerates and pins suite wiring),
      TEST-05/TEST-06 (every *.test.sh proven invoked by both workflows), the non-vacuity
      discipline this task's MIN_EXPECTED_PATHS floor copies
  - phase: 83 (gsd-core-tooling-defects)
    provides: defect 3 — init.phase-op cannot resolve archived phases. This task is that
      defect's *documentation-side* consequence, found in the wild rather than in tooling.
provides:
  - "scripts/__tests__/doc-links.test.sh — CI-gating proof that every repo-relative path cited by a LIVE doc resolves; wired into test-scripts in both workflows. Live set = CLAUDE.md, README.md, docs/*.md, .planning/{ROADMAP,STATE}.md, todos/pending/*.md, seeds/*.md, quick/*.md — defined solely by the suite's SCAN_FILES array"
  - "A milestone-close doc gate in CLAUDE.md, to be run BEFORE archiving (archiving is what breaks the links)"
  - "assert_contains de-raced — removes a nondeterministic false-FAIL affecting all five suites that use it"
  - "ci-wiring [D-07(5)] — regression guard against reintroducing the racy pipe form"
affects: [every future milestone close, all 10 bash suites via _helpers.sh, both deploy workflows]

# No 260823-d7k-PLAN.md exists, deliberately — see "Why there is no PLAN" below.
plan: none (not produced by /gsd-quick)

actuals:
  tokens: n/a (interactive session, not a planned execution)
  tasks: 8
  commits: 8
  files: 14

tech-stack:
  added: []
  patterns:
    - "git check-ignore as a self-maintaining skip rule — a doc citing a gitignored path is correct, and the rule tracks .gitignore instead of a hand-list that drifts"
    - "here-string over pipe for grep -q against a large in-memory haystack, under set -o pipefail"

key-files:
  created:
    - scripts/__tests__/doc-links.test.sh
  modified:
    - CLAUDE.md
    - scripts/__tests__/_helpers.sh
    - scripts/__tests__/ci-wiring.test.sh
    - scripts/__tests__/README.md
    - .github/workflows/ci-cloudrun.yml
    - .github/workflows/ci-railway.yml
    - .planning/todos/pending/ (7 files — repointed citations)

key-decisions:
  - "Historical records (PROJECT.md, MILESTONES.md, RETROSPECTIVE.md, .planning/milestones/**) are excluded from the link check BY DESIGN — they narrate renames, so citing a now-absent path is correct there. Scanning them flagged 16 paths, 14 of which were accurate history."
  - "A one-off sweep of all 968 archived docs found 371 apparent dead paths and ZERO real rot — every one was an extractor artifact or correct history. That result is what turned the artifact classes (whitespace, `..`, `::`, unicode ellipsis) into skip rules, and is why archived docs need no cleanup."
  - "The suite errs toward missing an exotic citation rather than crying wolf, because a false FAIL blocks a deploy."
  - "Five illustrative `.planning/phases/76-*`/`77-*` citations in the gsd-core todo were deliberately LEFT broken — they demonstrate defect 3, so the dead path is the point."
  - "Commit linkage is one-directional: the summary lists all 8 commits, but only 3 carry the quick id in their subject, so `git log --grep` is NOT authoritative for this task (see the Commits section). Unavoidable once work is captured retroactively; mint the id first next time."
  - "Captured as a quick task, not a phase: v4.2 is closed/archived/tagged (adding phase 84 would falsify a shipped milestone) and v4.3 is not yet scoped (pre-loading it would distort its roadmap)."

patterns-established:
  - "Verify a repo-scanning suite against `git clone` output, never against your own working tree — a working tree is not a checkout."

requirements-completed: []

duration: ~50min execution + ~25min post-capture refinement
completed: 2026-08-23
amended: 2026-08-23 — three post-capture commits folded in (see "Post-Capture Refinements").
  Kept in THIS record rather than opened as a second quick task: same artifact, same thread,
  and the refinements changed what this task `provides`, so splitting them would leave this
  summary's own claims stale.
status: complete
---

# Quick Task 260823-d7k: Archived-Phase Link Rot Summary

**Closed the documentation-side consequence of Phase 83's defect 3 — archiving a milestone moves
phase directories out of `.planning/phases/` and silently breaks every live doc citing one — by
repointing 11 dead references and adding a CI-gating link check so it cannot recur. Confirming that
check on CI then surfaced two further defects in the test infrastructure itself: a nondeterministic
SIGPIPE false-FAIL in the shared `assert_contains` helper, and an assertion-count drift that
`ci-wiring.test.sh` warns about but structurally cannot self-detect.**

## Commits

**`30854ae`..`eb15dd4`** — 8 commits (5 execution + 3 post-capture), plus `0d10c55` recording the
amendment itself. Itemised under [Task Commits](#task-commits) and
[Post-Capture Refinements](#post-capture-refinements-amended-2026-08-23) below.

> **`git log --grep 260823-d7k` does NOT find them all — it returns 3 of 8.** This task breaks the
> convention set by `260809-0rz`, whose every commit carried the id in its subject
> (`docs(quick-260809-0rz): ...`), making the grep authoritative. Here the work was done first and
> captured afterwards, so the id did not exist when the five execution commits were written and
> cannot be added now without rewriting pushed history. **Use the range above, not the grep** — a
> grep result of 3 is incomplete, not the answer.
>
> Lesson for the next out-of-phase task: if you want commit-level greppability, mint the quick id
> BEFORE the first commit. Capturing after the fact costs you the reverse link permanently.

## Why there is no PLAN

`260809-0rz` has both a PLAN and a SUMMARY; this task has only a SUMMARY. **The PLAN is not
missing — it never existed.**

`260809-0rz` was run through `/gsd-quick`, whose workflow has a planner agent write
`${quick_id}-PLAN.md` (`quick.md:335`) before `gsd-executor` executes it and produces the SUMMARY
(`quick.md:24`). Its frontmatter shows that machinery: `type: execute`, `autonomous: true`, and a
`must_haves.truths` contract to verify against.

This task never entered that workflow. It was interactive and ad-hoc, growing one request at a
time from "repoint the two 81-* citations in the Failsafe todo" into eight commits, with each fix
exposing the next defect (see Deviations). Nothing planned it, so there is nothing to record.

A PLAN was **not** written retroactively, on the same grounds this was not retrofitted as a
phase: a PLAN is a forward-looking contract, and fabricating one afterwards would assert the work
was planned and verified against criteria it was never checked against. The verification that did
happen is real and recorded under Verification — it just came from CI runs and negative tests, not
from a plan's `must_haves`.

**Practical consequence:** this record is weaker than `260809-0rz` in one specific way — there is
no independent statement of intent to check the outcome against, only an after-the-fact account.
Route work through `/gsd-quick` when you want that check.

## Performance

- **Duration:** ~50 min
- **Completed:** 2026-08-23
- **Commits:** 8 (5 execution + 3 post-capture; all CI-verified green on both workflows)
- **Files:** 14 changed, +293 / −17

## Accomplishments

- **Repointed 11 dead references across 8 files.** `.planning/phases/` is empty after the v4.2
  close, so every concrete path into it broke. Three of the eleven were *runnable commands* in
  CLAUDE.md — the `audit.cjs` recovery patch (×2) and the count-sweep verification — whose entire
  purpose is recovery right after a `/gsd-update` wipes the local patch. They would have failed with
  "No such file" at exactly that moment. Proven fixed by running the sweep from its new path
  (10/10 assertions, exit 0).
- **Added `scripts/__tests__/doc-links.test.sh`** (6 assertions, 68 checkable paths) and wired it
  into `test-scripts` in both workflows with an identical step name, satisfying `ci-wiring`'s
  parity assertions.
- **Added a milestone-close doc gate to CLAUDE.md**, to run *before* archiving — because archiving
  is what breaks the links, in the same commit.
- **De-raced `assert_contains`.** It used `echo "$haystack" | grep -qF "$needle"`; every suite sets
  `pipefail`; `grep -q` exits on first match, `echo` takes SIGPIPE, the pipeline returns 141, and
  the assertion reports FAIL with the needle plainly present. Five suites use it.
- **Added `[D-07(5)]`** to `ci-wiring.test.sh` guarding against reintroduction, and reconciled the
  assertion-count drift the file documents but cannot detect.

## Task Commits

1. **Repoint archived-phase references** — `30854ae` (docs)
2. **doc-links suite + both workflows + CLAUDE.md close rule** — `072bdea` (test)
3. **Skip paths a clean checkout cannot have** — `bd96faf` (fix)
4. **De-race assert_contains** — `a1e1495` (fix)
5. **D-07(5) guard + count reconciliation** — `1414ac9` (test)

## Post-Capture Refinements (amended 2026-08-23)

Three commits landed after this summary was first written, all from operator review of the
summary itself. They are folded in here rather than filed as a second quick task.

6. **Capture this quick task** — `d06f8a5` (docs). The summary you are reading.
7. **Scan quick SUMMARYs as live docs** — `446c92b` (test). Operator asked for quick summaries
   to be gated like other live docs.
8. **Scan all of `.planning/quick/*.md`; rename "actionable" -> "live"; add phase anchors** —
   `eb15dd4` (test/docs).

What changed, and why each mattered:

- **Terminology.** "actionable scan set" was invented jargon that read as if it might mean
  gitignore or push scope. It means only "the files this suite reads to extract citations
  from", and that set is the `SCAN_FILES` array in the suite — nothing else configures it.
  Renamed to "live docs" across the suite, `scripts/__tests__/README.md` and CLAUDE.md.
- **Quick PLANs are in scope after all.** The first pass covered only `*-SUMMARY.md`, excluding
  PLANs because `260809-0rz-PLAN.md`'s `source_todo:` cites a todo in `pending/` that the same
  plan then moves to `completed/`. Rather than allowlist that path, a `pending/` citation now
  also resolves against `completed/` — todos move between exactly those two directories by
  design and their identity is the filename. The run prints a NOTE naming any citation that
  resolved that way, so a live doc treating a completed todo as pending stays visible without
  blocking a deploy. Scan set 19 -> 22 files, 68 -> 72 checkable paths.
- **Quick tasks now carry a phase anchor.** They have no phase number, so nothing placed them
  on the timeline. Both summaries gained `after_phase` + `milestone_context`, and STATE.md's
  Quick Tasks table gained an "After" column. `260809-0rz` was anchored from git rather than
  guessed — it ran the same day phase 79 closed (`56ed186`).

## Deviations

Not a planned execution — this began as a two-line request to repoint two citations in the Failsafe
todo and expanded as each fix exposed the next defect. Recorded here because the expansion was
evidence-driven, not scope creep:

1. Checking those two paths revealed `.planning/phases/` was entirely empty → 11 dead refs, not 2.
2. The new suite's first CI run failed on a clean runner with 3 dead paths that all resolve locally
   (`.planning/phases/` — git cannot track an empty dir; `frontend/.env.local` and
   `frontend/public/logo.jpeg` — both gitignored by explicit rule). The suite was wrong, not the
   docs. Fixed with `git check-ignore` detection plus a one-entry `ALLOW_ABSENT` list.
3. That same run showed `seed-demo` at 47 where README pins 48 — which turned out to be unrelated
   to this work and pre-existing.

## The seed-demo flake — how it was actually proven

Worth recording because the first attempt at proof **failed**, and the honest path mattered:

- `seed-demo` reads only `seed-demo.sh`, `seed-demo.sql` and `README.md` — none of which this task
  touched — and had passed 48 on the *same runner* 26 minutes earlier. That pointed at a flake.
- Reproduced at **1-in-12** in an `ubuntu:24.04` container against a clean checkout. The FAIL
  printed needle `'Rowan Pike'` as missing directly above a haystack visibly containing it — the
  tell for a SIGPIPE race rather than a content problem.
- A 40-run control on the *old* racy form came back **0/40**, which did **not** support the
  hypothesis. Rather than assert the cause anyway, the mechanism was isolated: 23KB haystack, needle
  near the start, 500 iterations each — **pipe form 90 spurious failures, here-string 0**. The
  control was simply underpowered at seed-demo's ~8% rate.
- Post-fix: 40/40 clean in the container; guard teeth verified by reintroducing the pipe form
  (49/1 FAIL) and restoring it (50/0 PASS).

## The count drift this exposed

`ci-wiring.test.sh` pins its own assertion count as a literal and compares it to the README's quoted
figure — **never to reality**, a limitation its own comment documents in detail. Adding
`doc-links.test.sh` moved the real count 48 → 49 (D-14 runs once per DB-free suite) while both
static values stayed 48, and the parity check kept passing. Commit `072bdea` walked straight into
the trap the comment warns about. Both are now 50, matching the real count.

The underlying exposure is unchanged and still tracked as V-80-R1: closing it properly needs an
env-sentinel self-run, deliberately declined 2026-08-15 on CI-time grounds. This is the third
recorded drift (80-02: 24 vs 26; 80-03: 26 vs 39; here: 48 vs 49) — the comment says "revisit if
this drifts a third time." **It now has.**

## Verification

- All 10 bash suites pass locally.
- CI green on both workflows at `a1e1495` and at `1414ac9` (`ci-wiring` 50/0, `seed-demo` 48/0,
  `doc-links` 6/0), including `deploy` on both.
- Negative tests: injecting a dead path exits 1 on a clean clone; reintroducing the racy pipe form
  fails `[D-07(5)]`.

## Note for v4.3 scoping

Today reinforced why the **Failsafe/IT todo**
(`.planning/todos/completed/2026-08-17-no-failsafe-binding-its-never-run-in-ci.md`) is the strongest
v4.3 candidate: this task hardened the *bash* test layer that gates both deploys, while the seven
Testcontainers ITs beneath it still gate nothing. Every green run cited here is evidence about unit
tests and the scripts suite only.
