---
phase: 91-planning-hygiene-archive-policy-execution
reviewed: 2026-09-06T00:00:00Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - .gitignore
  - CLAUDE.md
  - scripts/__tests__/doc-links.test.sh
findings:
  critical: 1
  warning: 2
  info: 2
  total: 5
status: issues_found
---

# Phase 91: Code Review Report

**Reviewed:** 2026-09-06T00:00:00Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found

## Summary

This is a re-review of the same three files (`.gitignore`, `CLAUDE.md`,
`scripts/__tests__/doc-links.test.sh`). The `.gitignore` addition (`.planning/milestone.lock`,
commit `e5f4e5f`) genuinely fixes the gap the prior review missed: verified by running
`bash scripts/__tests__/doc-links.test.sh` inside a disposable `git worktree add --detach`
checkout of `HEAD` (never the live tree, per this phase's own lesson) — it now reports
`6 passed, 0 failed`, `87` concrete paths extracted, `4` allow-listed, and `78` checkable paths all
resolving. That worktree was removed after the run; the live tree was never modified.

The three carried-forward findings (WR-01, WR-02, IN-01 from the prior review) still hold, plus the
independently-flagged stale `ALLOW_ABSENT` comment (now IN-02, confirmed still present). This pass
also surfaces a new, more consequential defect: the new classification table misclassifies
`.planning/REQUIREMENTS.md` as `stays live`, directly contradicting behavior the same commit's
sibling file (`doc-links.test.sh`) documents correctly one paragraph away, and contradicting git
history (commit `d5b5446`, `chore: remove REQUIREMENTS.md for v4.3 milestone`, and the fact that
`.planning/REQUIREMENTS.md` is absent from the repo today, between milestones). Since this table's
stated purpose is to be a decision already made — read literally at the next close, with no row
requiring judgment — an incorrect "stays live" verdict for a file that is in fact deleted at every
close is exactly the kind of error this section exists to prevent.

## Critical Issues

### CR-01: `.planning/REQUIREMENTS.md` misclassified as "stays live" — contradicts documented and actual behavior

**File:** `CLAUDE.md:197`
**Issue:** The classification table's "Loose top-level files" row lists `.planning/REQUIREMENTS.md`
under verdict `stays live`, grouped with `ROADMAP.md`/`STATE.md` as "the current milestone's active
state," and states "none of these are ever archived as a unit." This is false for
`REQUIREMENTS.md` specifically:
- `scripts/__tests__/doc-links.test.sh:92` (part of this same phase's diff) correctly documents
  the opposite: `.planning/REQUIREMENTS.md` is `git rm`'d at close by design`, and lists it in
  `ALLOW_ABSENT` precisely because a clean checkout between milestones cannot have it.
- Git history confirms this is real, repeated behavior, not a one-off: commit `d5b5446`
  (`chore: remove REQUIREMENTS.md for v4.3 milestone`) deletes the file; a later commit
  (`docs: define milestone v4.4 requirements`) recreates it for the next milestone.
- The user's own memory record (loaded into this session) states: "No active milestone —
  `.planning/REQUIREMENTS.md` is absent by design until `/gsd-new-milestone`" — confirmed live on
  disk right now (`.planning/REQUIREMENTS.md` does not exist in the current tree).

Unlike `ROADMAP.md`/`STATE.md`, which persist across milestones (their *content* resets, the file
itself never disappears), `REQUIREMENTS.md` is deleted and recreated per milestone — behavior the
table's own vocabulary already has a slot for (`delete`, as used for `.planning/research/`), but
does not apply here. A future close run mechanically off this table (per its own step 2: "Move or
delete each entry per the table above") would read `stays live` and correctly conclude "no action" —
but the actual required action is `git rm .planning/REQUIREMENTS.md`. Since this section's explicit
goal is "a reader here should be able to answer... without a judgment call," a wrong verdict here is
worse than an absent row: it invites a *confident* wrong action rather than a moment of doubt.

**Fix:** Split `REQUIREMENTS.md` out of the "Loose top-level files" row into its own row with verdict
`delete (per-milestone)` or similar, and note it is recreated by the next `/gsd-new-milestone`/
requirements-definition step — mirroring how `.planning/research/` is already handled, and matching
what `doc-links.test.sh`'s own comment already says two files over in this same diff. For example:

```markdown
| `.planning/REQUIREMENTS.md` | delete (per-milestone) | `git rm`'d at every milestone close by design; absent between milestones until the next `/gsd-new-milestone` recreates it. See `doc-links.test.sh`'s `ALLOW_ABSENT` entry for the same fact from the other direction. |
```

And remove `REQUIREMENTS.md` from the "Loose top-level files" row's file list and its
"current milestone's active state" grouping text.

## Warnings

### WR-01: `.planning/quick/` row says archival is continuous, but the close procedure's step 2 is phrased as uniform action-at-close

**File:** `CLAUDE.md:188, 202`
**Issue:** The table's `.planning/quick/` row states archival happens "the moment each quick
task's SUMMARY is written... nothing waits for a milestone close." But close-procedure step 2
("Move or delete each entry per the table above") is one of six numbered steps under a header
that reads "run these steps, in this order" at milestone close — framing every row, including
`quick/`, as an action taken at close time. A reader executing the procedure literally at close
would look for something to move for `quick/` and typically find nothing there (it should already
be empty, having been archived task-by-task) — which is consistent with the row's text, but the
step's own wording doesn't make that distinction explicit at the point of use, only in a different
row read out of order.
**Fix:** Add a parenthetical to step 2 clarifying that continuously-archived entries (currently
just `quick/`) are typically already empty by the time step 2 runs, so "no action" there is the
expected, not exceptional, outcome — e.g. "(`.planning/quick/` will typically already be empty at
this point, per its row above — that is expected, not a gap)."

### WR-02: Table claims "closed enumeration... every top-level `.planning/` entry" but omits `.planning/todos/` itself

**File:** `CLAUDE.md:179, 193-194`
**Issue:** The table header claims to be a closed enumeration of every top-level `.planning/`
entry. `.planning/todos/` is itself a top-level directory under `.planning/`, but only its two
children — `.planning/todos/completed/` (line 193) and `.planning/todos/pending/` (line 194) — get
rows. There is no row for `.planning/todos/` as an entity. Given rule 6 of the close procedure
("Add a row to the classification table above for any new top-level `.planning/` entry that did
not exist when this policy was last edited... an entry with no row is exactly the silent-default
failure mode that left `.planning/research/` stale for four milestones"), the enumeration should
practice what it preaches for its own known top-level entries, not just future ones.
**Fix:** Either add an explicit `.planning/todos/` row noting it is a container only, decomposed
into the two child rows below it (so the "closed enumeration" claim is literally true for every
directory git can represent), or soften the header claim to "every top-level `.planning/` entry
that holds files directly, and both children of `.planning/todos/`" so it doesn't overclaim
completeness it doesn't have.

## Info

### IN-01: Non-vacuity floor comment still says "71 concrete paths"; actual extraction (verified in a clean worktree) is 87

**File:** `scripts/__tests__/doc-links.test.sh:82`
**Issue:** `# Non-vacuity floor. The scan currently finds 71 concrete paths; a floor of 40...` —
running the suite in a disposable `git worktree` at current `HEAD` prints
`extracted 87 concrete paths (floor 40)`. This comment was already stale at the prior review and
was not touched by the `ALLOW_ABSENT` edit in this diff, so it drifted further (71 → 87, an
increase of 16 driven by, among other things, the new `## Planning Directory Archive Policy`
section's own path citations).
**Fix:** Update the comment to the current count, or reword to avoid a number that recurrently
drifts, e.g. "The scan currently finds on the order of 80-90 concrete paths (87 as of Phase 91);
re-check with a clean-worktree run rather than trusting this figure."

### IN-02: `ALLOW_ABSENT` overview comment still says "it holds exactly one entry"; the array now holds four

**File:** `scripts/__tests__/doc-links.test.sh:51-52`
**Issue:** In the "What is skipped, and why" section near the top of the file: `* ALLOW_ABSENT —
paths git cannot represent. See that array below; it holds exactly one entry and every addition
needs a written reason.` This diff updated the *other* comment directly above the `ALLOW_ABSENT`
array declaration (line 91: "All four entries: the citation is correct...") to reflect the new
count, but missed this earlier, separate description of the same array, which still claims a
now-false count. Functionally harmless — the test logic reads the array itself, not either
comment — but it is exactly the kind of drift this suite's own header exists to keep out of live
docs, now present in the suite's own source comments.
**Fix:** Update line 51-52 to match the current count and stop hardcoding a number that will need
editing again on the next addition, e.g. "See that array below; keep it tiny and justify every
entry with a written reason" (drop the specific count entirely, since the array-adjacent comment at
line 91 is the one that actually enumerates and explains each entry).

---

_Reviewed: 2026-09-06T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
