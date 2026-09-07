---
phase: 91
phase_name: "Planning Hygiene — Archive Policy & Execution"
project: "Futbold"
generated: "2026-09-07"
counts:
  decisions: 9
  lessons: 7
  patterns: 7
  surprises: 5
missing_artifacts:
  - "91-UAT.md"
---

# Phase 91 Learnings: Planning Hygiene — Archive Policy & Execution

The phase wrote a policy about keeping documentation citations honest across a file move, and then
broke a citation while doing it. Most of what follows comes from that.

## Decisions

### The policy lives in CLAUDE.md, as prose, with no new guard
A new top-level `## Planning Directory Archive Policy` section in `CLAUDE.md` — not `docs/`, not
`.planning/` — carrying both the classification table and the numbered close procedure.

**Rationale:** CLAUDE.md is read verbatim every session; `docs/` is not. Splitting classification
from procedure would leave the manual steps unwritten, and DOC-F1 defers automation until the
manual policy has survived a close. No new test suite or assertion was added, per CLAUDE.md's
calibration rules 1, 3 and 5 — the policy is enforced by the existing `doc-links.test.sh`, not by a
checker built to watch it.
**Source:** 91-CONTEXT.md (D-01, D-02, D-03, D-04)

### Closed enumeration — every top-level `.planning/` entry gets a verdict
A reader must be able to answer "archive, stay live, or delete?" for anything under `.planning/`
without a judgment call. "Stays live" rows are as load-bearing as "archive" rows.

**Rationale:** An unmentioned entry is exactly where a judgment call re-enters. Making the
"don't touch this" decision visible is the point, not padding.
**Source:** 91-CONTEXT.md (D-05); CLAUDE.md § Classification table

### Two commits: guard preparation, then execution
Commit 1 lands the `ALLOW_ABSENT` entries and the archive destination — a no-op against the
still-present directories. Commit 2 moves and deletes.

**Rationale:** `ALLOW_ABSENT` is consulted only when a path fails to resolve, so adding entries
early changes nothing today and guarantees commit 2 is never transiently red. This is D-15's
ordering rule — extend the allow-list or repoint the citation FIRST, then move — generalised into
the close procedure's step 1. It is the single thing that would have prevented the v4.2 close's 11
broken references across 8 files.
**Source:** 91-CONTEXT.md (D-14, D-15); 91-01-SUMMARY.md

### A flat, unversioned `.planning/milestones/quick/`, and STATE.md rows repointed rather than cleared
Two deliberate divergences from gsd-core, both written down with their reasons in the new section.

**Rationale:** A quick task is finished as a property of itself, not of the milestone around it, so
per-milestone buckets would encode a relationship that does not exist. Upstream's `--archive-quick`
clears STATE.md's Quick Tasks rows; here they keep their descriptions, dates and commit hashes and
only their `Directory` links move, because DOC-16 requires links to be left to repoint.
**Source:** 91-CONTEXT.md (D-08, D-10)

### `.planning/ui-reviews/` deleted outright, behind a blocking human checkpoint
21 files, 1.0 MB, zero tracked bytes, from Phases 32/51/62 — removed with no salvage copy.

**Rationale:** `complete-milestone.md`'s own cleanup instruction has said to remove these since
before Phase 32 and never has. Because the path is gitignored, a directory a later `/gsd-ui-review`
recreates stays covered, so deleting now opens no accident window. The irreversibility — gitignored
files leave no commit to revert — is why it was gated on an explicit human answer rather than
decided by an agent.
**Source:** 91-CONTEXT.md (D-12, D-13); 91-02-SUMMARY.md; 91-SECURITY.md (R-91-02)

### The eleven loose top-level files share one table row
One combined row rather than eleven, using CONTEXT.md's explicit discretion.

**Rationale:** A row per file adds no information beyond "not archived". **This decision is where
the phase's defect entered** — see the `.planning/milestone.lock` lesson below. The grouping itself
was sound; what failed was choosing the row's membership from a working-tree listing.
**Source:** 91-01-SUMMARY.md § Decisions Made

### Angle-bracket placeholder form for every versioned archive path
`.planning/milestones/<vX.Y>-phases/`, not the bare `vX.Y-phases/` form used elsewhere in CLAUDE.md.

**Rationale:** Measured finding F-2 — a bare `vX.Y-` placeholder reds the doc-links gate. The
existing bare-form citations elsewhere in CLAUDE.md pass only incidentally, because they also
contain a `*` glob character.
**Source:** 91-01-SUMMARY.md; 91-01-PLAN.md `<planner_findings>` (F-2)

### The `milestone.lock` gap was closed by `.gitignore`, not by growing `ALLOW_ABSENT`
Given three options — gitignore the file, drop the citation, or add a fifth allow-list entry — the
file was gitignored alongside `.planning/state.json`.

**Rationale:** The gate already has a self-maintaining gitignore skip that "maintains itself as
.gitignore evolves rather than drifting against a hand-list" (the suite's own words). Routing
through it keeps `ALLOW_ABSENT` at four entries and describes the file honestly: machine-owned
transient state, like the `state.json` directly above it. Allow-list growth would have recorded the
same fact in the weaker of the two places.
**Source:** commit `e5f4e5f`; 91-SECURITY.md (T-91-01/T-91-06 closure)

### `.planning/REQUIREMENTS.md` was given its own `delete (per-milestone)` row
Split out of the "stays live" bucket after the re-review caught the contradiction.

**Rationale:** The file is `git rm`'d at every close (commits `d5b5446`, `0d21699`, `4864548`) and
recreated by the next `/gsd-new-milestone`; `doc-links.test.sh:93` states this in the same diff that
called it "stays live". It is genuinely neither `archive` nor an ordinary `delete` — it is deleted
and recreated, and its absence between milestones is by design — so it needed its own verdict rather
than being folded into a neighbouring one.
**Source:** 91-REVIEW.md (CR-01); 91-REVIEW-FIX.md; commit `88ceb8a`

---

## Lessons

### A working tree is not a checkout, and a local green is not evidence
`doc-links.test.sh` decides "dead path" by whether a file exists on disk. An untracked file sitting
in your tree makes a citation resolve locally that a clean checkout — and therefore CI — scores as
dead. The suite's own header has said this since 2026-08-23, in as many words, and the phase
tripped over it anyway.

**Context:** CLAUDE.md's new policy table cited `.planning/milestone.lock`, an untracked runtime
lock that was not gitignored either. The gate returned 6 passed / 0 failed in the working tree and
5 passed / 1 failed in a clean checkout at the same commit. `doc-links.test.sh` gates `test-scripts`,
which gates `deploy` in both workflows, so this was a red CI on push. The fix landed in `e5f4e5f`
and the close procedure's step 4 now demands a throwaway worktree and says why.
**Source:** 91-VERIFICATION.md (first run, 2/3); 91-SECURITY.md § Materialized Threats; commit `db33528`

### A "closed enumeration" written from a working-tree listing is not closed over tracked state
The executor added `.planning/milestone.lock` to the table specifically to honour D-05, reasoning
that closed enumeration "requires covering every entry actually present, not only the set named when
planning happened." That reasoning is correct about the property and wrong about the source: `ls`
shows untracked runtime state that a clean checkout does not have.

**Context:** The decision is recorded verbatim in 91-01-SUMMARY.md's own Decisions Made section, so
it was deliberate and documented — not an oversight. Enumerating from `git ls-tree` rather than the
filesystem would have excluded it, or forced the gitignore question a commit earlier.
**Source:** 91-01-SUMMARY.md § Decisions Made; 91-VERIFICATION.md

### Recording a lesson in an artifact is not the same as writing it into the procedure
`91-SECURITY.md` captured "a gate that distinguishes tracked from untracked state must be run in a
clean checkout" as a standing lesson. Step 4 of the close procedure — the thing a future close will
actually follow — still said "run it locally". The lesson and the instruction lived in different
files and disagreed.

**Context:** Caught only on a deliberate read-back after the fixer ran; it was in neither review's
findings. A lesson lands when the procedure changes, not when the retrospective is written.
**Source:** 91-SECURITY.md; commit `db33528`

### `gsd_run query commit --files` silently drops staged deletions and renames
It scopes the underlying `git commit` to a pathspec. Staged deletions of paths not named in the list
stay in the index, and the call still reports `{"committed": true}`. Passing a trailing-slash
directory reproduces it too.

**Context:** Hit twice in one phase — once in the archive move, where it would have split DOC-16's
required single commit, and once in the orchestrator's own todo-close commit after a `git mv`. Both
recovered with `git commit --amend --no-edit`, which picks up the whole index. Verify with
`git show --stat HEAD` before declaring a same-commit requirement met.
**Source:** 91-02-SUMMARY.md § Deviations; this session's `a74b277`

### A green gate can be a vacuous pass for the criterion it appears to satisfy
DOC-16 required STATE.md's quick-task links to resolve after the move. Those links use a `./quick/`
relative form that the gate's `PATH_PREFIX_RE` does not match, so the suite never checked them — a
green run said nothing about that clause.

**Context:** The plan predicted this as finding F-5 and carried its own resolution check, and the
verifier re-checked the three links by hand. Worth generalising: before citing a green suite as
evidence for a specific criterion, confirm the suite actually examines it.
**Source:** 91-02-PLAN.md (F-5); 91-VERIFICATION.md

### An emptied directory left on disk masks the clean-checkout state
After `git mv`, the source directory remains on the filesystem. A local gate run is green either way,
so the emptied `.planning/quick/` had to be removed before the local run meant anything — measured:
present-and-empty gave 6/0, absent gave 5/2.

**Context:** The plan anticipated this as F-6 and Task 3 removed the directory before running the
gate. The same family as the `milestone.lock` failure — filesystem state the checkout does not have —
caught in one instance and missed in the other.
**Source:** 91-02-PLAN.md (F-6); 91-02-SUMMARY.md

### A single review pass reported green on a red gate, twice, for the same reason
The first code review ran `doc-links.test.sh` in the working tree, reported 6/0, and missed both the
`milestone.lock` dead path and the CR-01 verdict contradiction. It also verified claims diligently in
other respects — the failure was the substrate, not the effort.

**Context:** Both were caught downstream, by phase verification and by the security audit, which is
the pipeline working as designed. But the review's own evidence-gathering shared the defect it was
meant to catch. Re-running the same reviewer with an explicit "verify in a disposable worktree"
instruction produced CR-01 immediately.
**Source:** 91-REVIEW.md (both runs); 91-VERIFICATION.md

---

## Patterns

### Guard-then-move: land the allow-list in a separate, earlier commit
Commit 1 extends `ALLOW_ABSENT` (or repoints citations) and is a no-op against the still-present
paths; commit 2 does the move. The moving commit is then green with no transient red.

**When to use:** Any change that relocates or deletes a path something else cites — milestone
closes, directory restructures, doc reorganisations. Now written into CLAUDE.md's close procedure as
step 1.
**Source:** 91-CONTEXT.md (D-14, D-15); 91-01-SUMMARY.md

### Prove an allow-list entry load-bearing by simulated absence
Move the path aside, re-run the gate, confirm the verdict changes only under the exact absence the
entry was added for, then restore on the same command line and assert `git status --porcelain` is
silent.

**When to use:** Whenever adding a suppression to a check. It distinguishes an entry that does real
work from one that is decorative — and a decorative entry is a silently disabled guard.
**Source:** 91-01-SUMMARY.md; 91-CONTEXT.md (D-11)

### Verify in a disposable `git worktree add --detach`, never the working tree
`git worktree add --detach "$(mktemp -d)/check" HEAD`, run the check inside it, then
`git worktree remove --force`. Costs seconds and never touches the live tree.

**When to use:** Any check whose verdict depends on which files exist — doc-link gates, clean-build
checks, packaging checks. This phase's whole defect, and both missed reviews, reduce to not having
done this.
**Source:** 91-VERIFICATION.md; 91-SECURITY.md; commit `db33528`

### Gate an irreversible untracked deletion on a human answer plus a measured pre-state
Halt with the exact figures — 4 directories, 21 files, 1.0 MB, zero tracked — say plainly why it
cannot be undone, offer a salvage option, and record the answer verbatim in the SUMMARY.

**When to use:** Deleting anything git does not track. `git revert` cannot help, so the pre-state
written down beforehand is the only record that will exist afterwards.
**Source:** 91-CONTEXT.md (D-12, D-13); 91-02-SUMMARY.md

### Recover a pathspec-split commit with `git commit --amend --no-edit`
It commits the full current index rather than being limited to the original pathspec, so a commit
that dropped staged deletions is repaired in place — no second commit, no violated same-commit
requirement.

**When to use:** Immediately after any `--files`-scoped commit in a delete- or rename-heavy change,
having first checked `git show --stat HEAD`.
**Source:** 91-02-SUMMARY.md § Deviations

### Prefer a `.gitignore` entry over growing a hand-maintained allow-list
Where a check already has a self-maintaining gitignore skip, route "this legitimately cannot exist in
a clean checkout" through `.gitignore`. The rule then maintains itself as `.gitignore` evolves.

**When to use:** For machine-owned, regenerated, or transient files. Reserve the allow-list for paths
git genuinely cannot represent — an empty directory, a file deleted by design at close.
**Source:** commit `e5f4e5f`; doc-links.test.sh header comment

### Point a comment at output the suite prints, rather than embedding a number that rots
"The scan finds ~88 concrete paths today — the figure drifts with the docs and the suite prints it on
every run, so read that line rather than trusting this one."

**When to use:** Any comment tempted to carry a live count. The previous form said 71 and had drifted
by 16; a straight correction to 88 would have started the same clock again.
**Source:** commit `db33528`; 91-REVIEW.md (IN-01)

---

## Surprises

### The phase's own threat register predicted the failure, and it happened anyway
T-91-01 and T-91-06 both described "a policy-section citation that does not resolve reds the gate and
blocks both deploys", rated `high`, with a mitigation requiring a green gate run in every task's
`<verify>`. Those runs happened and returned green. The mitigation specified a green run without
specifying **where**.

**Impact:** The most instructive finding of the phase. A correctly identified `high` threat with a
diligently executed mitigation still shipped, because the mitigation named the action and not the
conditions under which its result counts as evidence. Recorded as a Materialized Threats section
rather than smoothed into a clean audit pass.
**Source:** 91-01-PLAN.md, 91-02-PLAN.md `<threat_model>`; 91-SECURITY.md

### The executor saw the offending file and correctly dismissed it
91-02-SUMMARY.md records the working tree as "clean except for the pre-existing untracked `.gsd/` and
`.planning/milestone.lock`" — the executor observed the untracked lock, judged it out of scope, and
was right to. Plan 91-01 had cited that same file in CLAUDE.md an hour earlier.

**Impact:** Both agents were locally correct and the seam between them was the defect. No individual
review of either plan would have caught it; only a check over the combined result in a clean checkout
did.
**Source:** 91-02-SUMMARY.md; 91-01-SUMMARY.md

### Three independent green signals preceded one red one
The executor's `<verify>` steps, the code review, and a plain local run all reported 6 passed /
0 failed. The verifier, running the identical command in a disposable worktree, got 5 passed /
1 failed at the same commit.

**Impact:** Agreement among checks that share a substrate is not corroboration. The one check that
differed did so because it changed where it ran, not how carefully.
**Source:** 91-01-SUMMARY.md; 91-REVIEW.md (first run); 91-VERIFICATION.md

### Fixing the gap grew the review scope and surfaced a second, unrelated defect
`e5f4e5f` was scoped `fix(91):`, which brought `.gitignore` into the phase's commit set and therefore
into the code-review file scope. The re-review that followed found CR-01 — the
`.planning/REQUIREMENTS.md` verdict contradiction — which had been present since the first commit and
had nothing to do with the gitignore change.

**Impact:** A critical finding in the phase's primary artifact was recovered incidentally, because a
fix commit changed what got looked at again. Worth noting how much of the outcome hinged on a
re-review nobody planned.
**Source:** 91-REVIEW.md (re-run); commit `b749570`

### The policy contradicted a fact stated in its own diff
The table called `.planning/REQUIREMENTS.md` "stays live" while
`scripts/__tests__/doc-links.test.sh:93` — changed in the same commit — said it is "`git rm`'d at
close by design", which is precisely why it is an `ALLOW_ABSENT` entry.

**Impact:** Both statements were written in one sitting by the same executor. The classification
table was composed from what the directory looks like today rather than from what the close workflow
does to it, and a reader following step 2 literally would have skipped a required `git rm`.
**Source:** 91-REVIEW.md (CR-01); commit `88ceb8a`
