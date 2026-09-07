# Phase 91: Planning Hygiene — Archive Policy & Execution - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-06
**Phase:** 91-planning-hygiene-archive-policy-execution
**Areas discussed:** Where the policy lives, Which directories the policy names, Quick-task archival mechanics, ui-reviews deletion, Commit granularity

---

## Area selection

All four offered gray areas were selected: *Where the policy lives*, *Which dirs the policy names*,
*Quick-task archival*, *ui-reviews deletion*.

---

## Where the policy lives

### Q1 — Where should the archive policy be written?

| Option | Description | Selected |
|--------|-------------|----------|
| New CLAUDE.md section | In the scan set AND read verbatim every session, including the session running `/gsd-complete-milestone`. No pointer needed. ~25 lines on a 545-line file. | ✓ |
| `docs/PLANNING-ARCHIVE-POLICY.md` + CLAUDE.md pointer | Also gated; keeps CLAUDE.md lean. Policy exists in two places and the pointer must fire. `docs/` is five deployment runbooks — category mismatch. | |
| New `.planning/ARCHIVE-POLICY.md` | Thematically right, but arbitrary `.planning/*.md` is outside `SCAN_FILES` (only ROADMAP.md and STATE.md are), so its paths rot unguarded. | |

**User's choice:** New CLAUDE.md section (recommended option).
**Notes:** The deciding criterion surfaced during the discussion — the policy document is *almost
entirely repo-relative paths*, so putting it where `doc-links.test.sh` cannot see it reproduces the
exact failure this phase exists to prevent.

### Q2 — What does that section contain?

| Option | Description | Selected |
|--------|-------------|----------|
| Classification + close procedure | Per-directory table plus the numbered steps: move, repoint, run the gate, commit as one change. | ✓ |
| Classification table only | Leaves the how-to to `/gsd-complete-milestone`, which today does not do it. | |
| Classification + procedure + rationale per entry | Most durable against re-litigation; largest addition. | |

**User's choice:** Classification + close procedure.
**Notes:** DOC-F1 defers automation until "the manual policy has survived a close or two" — which is
impossible unless the manual steps exist in writing.

### Q3 — Where in CLAUDE.md does it go?

| Option | Description | Selected |
|--------|-------------|----------|
| New top-level section | `## Planning Directory Archive Policy`, adjacent to the existing doc-link-gate rule. | ✓ |
| Extend the existing doc-link gate bullet | One milestone-close rule instead of two, but buries a policy inside a testing section. | |
| New subsection under GSD Setup | Consistent grouping with other GSD-workflow corrections; further from the gate rule it depends on. | |

**User's choice:** New top-level section.

### Q4 — Does anything enforce the policy?

| Option | Description | Selected |
|--------|-------------|----------|
| Prose only — no new guard | Calibration rules forbid a checker for the checker; the section's paths are gated for free via CLAUDE.md's scan-set membership. | ✓ |
| Prose + one absence assertion | Would red on normal use — a re-created `research/` during a new milestone is correct. | |
| Prose + extend doc-links scan set | Keeps coverage flat, but cuts against the standing decision that `.planning/milestones/**` is excluded as historical. | |

**User's choice:** Prose only.
**Notes:** The ~17-path coverage shrink from archiving `.planning/quick/*.md` is accepted as a named
residual rather than compensated for.

---

## Which directories the policy names

Presented first as a full inventory of `.planning/`, with two findings that changed the shape of the
area: `.planning/sketches/` is the **only tracked copy** (the findings-skill mirror lives under
gitignored `.claude/`), and `.planning/todos/completed/` is cited by `CLAUDE.md:157`.

### Q5 — How much of `.planning/` does the policy cover?

| Option | Description | Selected |
|--------|-------------|----------|
| Closed enumeration | Every directory and top-level file gets a verdict. The only shape that makes DOC-14's "a decision already made" true. | ✓ |
| Four named + a default rule | Shorter and safe-by-default, but a silent default is what left `research/` stale for four milestones. | |
| Only the four named | Smallest change; leaves `sketches/` and `todos/completed/` genuinely undecided. | |

**User's choice:** Closed enumeration.

### Q6 — What verdict does `.planning/sketches/` get?

| Option | Description | Selected |
|--------|-------------|----------|
| Archive at close, findings-skill first | Archive to `milestones/vX.Y-sketches/` only after `/gsd-sketch --wrap-up`; repoint ROADMAP.md in the same commit. Not executed this phase. | ✓ |
| Stay live | Zero-risk, but `.planning/` accumulates every sketch forever. | |
| Leave it out of the policy | Reopens the re-litigation DOC-14 exists to close. | |

**User's choice:** Archive at close, gated on wrap-up.
**Notes:** Explicitly *named* in the policy but *not executed* this phase — ROADMAP SC2 does not list
it, so moving it now would be scope creep.

### Q7 — What verdict does `.planning/todos/completed/` get?

| Option | Description | Selected |
|--------|-------------|----------|
| Stay live | Resolution half of a state machine `/gsd-audit-uat` and the close workflow read; `CLAUDE.md:157` cites into it. | ✓ |
| Archive at close | Literally consistent with "finished", but breaks a live citation and dissolves the pending/completed pair. | |
| Archive only todos resolved in closed milestones | Most precise, most machinery; no on-disk field records which milestone closed a todo. | |

**User's choice:** Stay live.

---

## Quick-task archival mechanics

Reframed at the start of the area: the origin todo names "no on-disk provenance" as obstacle #2, but
that is only true of the *directory name* — the files already carry `milestone_context:` front matter.

### Q8 — What shape does the quick-task archive take?

| Option | Description | Selected |
|--------|-------------|----------|
| Single `milestones/quick/` archive | No buckets. Front matter records provenance better than a directory name; `260823-d7k`'s "between milestones" has no correct bucket. | ✓ |
| `milestones/vX.Y-quick/` per milestone | Matches upstream and the `vX.Y-phases/` convention; requires a bucket the todo itself calls "not obviously right". | |
| Flat files `milestones/v4.2-quick-260809-0rz-SUMMARY.md` | Matches the flat `vX.Y-RESEARCH-*.md` convention; still needs a bucket, long filenames. | |

**User's choice:** Single flat `milestones/quick/`.

### Q9 — Archive `260906-eey`, which landed today during the in-flight v4.4?

| Option | Description | Selected |
|--------|-------------|----------|
| Archive all three now | "Completed" is a property of the task, not the milestone around it. With no buckets there is nothing to get wrong. Leaves `.planning/quick/` genuinely empty. | ✓ |
| Archive the two closed-milestone tasks only | Matches DOC-15's literal "two completed tasks", but leaves the next close doing this by hand. | |
| Archive nothing until v4.4 closes | Cleanly separates DOC-14 from DOC-15, but drops a requirement. | |

**User's choice:** Archive all three.
**Notes:** DOC-15's "two completed tasks" predates `260906-eey`. Five files move in total.

### Q10 — What happens to STATE.md's Quick Tasks rows?

| Option | Description | Selected |
|--------|-------------|----------|
| Rows stay, links repointed | DOC-16 locks repointing. Deliberate divergence from upstream `--archive-quick`, which clears the rows. | ✓ |
| Rows stay + an explicit "never cleared" note | Same, plus forecloses the argument at every future close. | |
| Clear the rows, index in the archive | Follows upstream and bounds STATE.md, but contradicts DOC-16 — no links left to repoint. | |

**User's choice:** Rows stay, links repointed.
**Notes:** The divergence is written into the policy so a future close does not "fix" it back. The
table header must not change — `markdown-table.cjs` parses it.

### Q11 — How do the six `.planning/quick/` and `.planning/research/` citations survive?

Presented after confirming empirically that `doc-links.test.sh` extracts bare backticked
trailing-slash directory paths, and that both directories are cited from inside the scan set.

| Option | Description | Selected |
|--------|-------------|----------|
| Add both to `ALLOW_ABSENT` with justification | Same shape `.planning/phases/` already has; citations keep saying the true thing. Costs two entries on a deliberately tiny list. | ✓ |
| Rewrite the citations instead | No guard change, but rewriting ROADMAP.md's phase-91 record to describe a directory that no longer exists makes the record less true. | |
| Keep both alive with a `.gitkeep` | Everything resolves, guard untouched — but a `.gitkeep` in `research/` makes "deleted" visibly untrue. | |

**User's choice:** Add both to `ALLOW_ABSENT`.

---

## ui-reviews deletion

Corrected mid-area: the inner `.planning/ui-reviews/.gitignore` is **not** an accident guard — root
`.gitignore:44` already ignores the directory by path, and the inner file is itself untracked.

### Q12 — Delete the whole directory or just its contents?

| Option | Description | Selected |
|--------|-------------|----------|
| `rm -rf` the whole directory | Root `.gitignore:44` covers any recreation, so there is no accident window. Reclaims all 1.0 MB. | ✓ |
| Delete the four screenshot dirs, keep the shell | Conservative, but the inner `.gitignore` does nothing root `.gitignore:44` doesn't. | |

**User's choice:** `rm -rf` the whole directory.

### Q13 — How is a deletion that leaves no commit trace evidenced?

| Option | Description | Selected |
|--------|-------------|----------|
| Automated check in the plan + before/after in SUMMARY | `find … \| wc -l` expecting 0, plus the pre-state (4 dirs, 1.0 MB, phases 32/51/62) recorded. | ✓ |
| SUMMARY note only | Nothing re-checks it; a half-done deletion reads as done. | |
| Accept as unverifiable, say so in the policy | Honest, but gives this phase's execution nothing to check. | |

**User's choice:** Automated check + before/after in SUMMARY.

---

## Commit granularity

Raised by Claude at the wrap-up check as the one thing still unsettled: DOC-16 says green "in the
same commit that moves the files", while Phase 84's `84-04-SUMMARY.md` precedent allowed a
deliberate one-commit transient red. The user chose to explore it rather than defer it.

### Q14 — How is the change committed?

| Option | Description | Selected |
|--------|-------------|----------|
| Two commits: guard prep, then execution | Commit 1 (policy + `ALLOW_ABSENT`) is a no-op against still-present directories; commit 2 (moves + repoints) is green because commit 1 made it so. Never red. | ✓ |
| One atomic commit | Trivially satisfies DOC-16, one clean revert, but a large mixed commit of prose and migration. | |
| Sequence with a documented transient red (84-04 shape) | Consistent with existing precedent, but DOC-16 was written to tighten exactly that, and it is avoidable here. | |

**User's choice:** Two commits.
**Notes:** The third path only exists because `ALLOW_ABSENT` is consulted *only* when a path fails to
resolve — a route `84-04` did not have, since it was repointing citations rather than allow-listing
absences.

### Q15 — Should the policy's close procedure state that ordering as the general rule?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — guard prep before the move, always | Turns a one-off tactic into the reusable recipe DOC-14 asks for; it is what would have prevented the v4.2 breakage. | ✓ |
| No — keep the procedure to what moves where | Shorter, but the next close re-derives the sequencing that mattered most. | |

**User's choice:** Yes.

---

## Claude's Discretion

- Exact wording and row order of the classification table, and the two `ALLOW_ABSENT` justification
  comments.
- Whether `.planning/milestones/quick/` gets a `README.md` index.
- How the closed enumeration groups the loose top-level files under `.planning/`.

## Deferred Ideas

- Executing the `sketches/` verdict — the rule is written this phase, the move happens at a future
  close after `/gsd-sketch --wrap-up`. ROADMAP SC2 does not list it.
- Automating the policy inside the close workflow — already tracked as **DOC-F1**.
- Extending `doc-links.test.sh`'s scan set into `milestones/` to recover the ~17 paths the archive
  removes from coverage — rejected under D-04, recorded as a named residual.

## Todos reviewed but not folded

- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — matched on keywords only; it is
  a standing monitor about `getMilestoneInfo` scraping ROADMAP.md, unrelated to archive policy.
