---
quick_id: 261122-wwu
slug: trim-state-md
date: 2026-11-22
milestone_context: between milestones — after the v6.3 close (2026-11-21), before the next /gsd-new-milestone
mode: quick (planned and executed inline by the orchestrator; docs-only, no code)
---

# Quick 261122-wwu: Trim STATE.md toward GSD's size target

STATE.md is 927 lines against gsd-core 1.22.0's 100-line target. About 850 lines are sections
that only grow: Decisions (211 entries), Performance Metrics (~175 rows), hand-written milestone
history, roadmap-scoping notes for shipped milestones, and one Deferred Items block per close.
Nothing is deleted: everything removed from STATE.md lands verbatim in `.planning/STATE-ARCHIVE.md`.

Verified before planning:
- `audit-open` reads acknowledgements from each artifact's own `audit_acknowledged` frontmatter
  (`audit.cjs` `isAuditItemAcknowledged`), not from STATE.md, so trimming the Deferred Items
  table changes no suppression.
- Every removed Decisions entry is a one-line copy of a plan SUMMARY's `key-decisions`.
- MILESTONES.md closeout lines cite "STATE.md Deferred Items" for item names; STATE.md keeps a
  pointer to the archive so those citations still lead somewhere.
- `archive-policy.test.sh` group 2 reds a tracked top-level `.planning/` file with no
  classification row, so `STATE-ARCHIVE.md` gets a CLAUDE.md row in the same commit.

## Task 1: `state prune`
`gsd_run query state.prune` (keep-recent 3). Moves Decisions entries for phases ≤ 137 into
`.planning/STATE-ARCHIVE.md`. Done when STATE.md keeps only the 138–139 (+ any later) entries.

## Task 2: Move the hand-written growth sections into STATE-ARCHIVE.md, verbatim
Append under one dated heading: both `## Milestone History` blocks, `## Open Gaps Carried Forward`,
`### Carried Forward`, Performance Metrics rows for phases ≤ 137, every Deferred Items close block
except v6.3, the gsd-core todo note, `### Roadmap Evolution` (127/128, v6.0) and the old Blockers
note. Replace them in STATE.md with: a short `### Open Items` list of what is actually pending today
(the three `todos/pending/` files), the v6.3 Deferred Items block, and one pointer line to the
archive. Keep the `### Quick Tasks Completed` table and its header untouched, and keep the
`## Deferred Items` level-2 heading text (GSD writes under it).

## Task 3: Classification row + config
- CLAUDE.md classification table: add `.planning/STATE-ARCHIVE.md` → stays live (written by
  `state prune`, appended, never moved).
- `.planning/config.json`: `workflow.auto_prune_state: true`, so `phase complete` prunes Decisions
  (keep 3) on its own.

## Verify
- `wc -l .planning/STATE.md` well under 250; diff of removed lines == lines added to the archive.
- `node ~/.claude/gsd-core/bin/gsd-tools.cjs query state.json` (or `state.get`) still parses; frontmatter unchanged.
- `quick-tasks-append --task probe` against a scratch copy returns `variant: no-status`.
- `archive-policy.test.sh` and `doc-links.test.sh` green in a clean worktree.
- `audit-open` counts unchanged before/after.
