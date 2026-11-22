---
quick_id: 261122-wwu
slug: trim-state-md
date: 2026-11-22
status: complete
milestone_context: between milestones — after the v6.3 close (2026-11-21), before the next /gsd-new-milestone
---

# Quick 261122-wwu: Trim STATE.md toward GSD's size target — SUMMARY

**STATE.md went from 927 to about 120 lines. Nothing was deleted: every removed line is in
`.planning/STATE-ARCHIVE.md`.** A line-set comparison of the pre-task STATE.md against
STATE.md ∪ STATE-ARCHIVE.md found nothing missing except the deliberately dropped
`### Carried Forward` heading and the frontmatter values `state prune` refreshed itself.

## What changed
- **`state prune`** (gsd-core 1.22.0, keep-recent 3) moved 177 Decisions entries (Phases 84–137)
  into the new `.planning/STATE-ARCHIVE.md`. It skipped the 31 `[Phase ?]` entries (Phases 78–80,
  written before GSD recorded the phase number); those were moved by hand.
- **Moved verbatim** under one dated heading in STATE-ARCHIVE.md: both Milestone History blocks
  (v5.1, v4.4 with v4.3), Open Gaps Carried Forward, the whole Carried Forward list (roadmap-scoping
  notes for v5.4–v6.2 plus standing facts that CLAUDE.md now owns), Performance Metrics rows for
  Phases 78–137, the v4.2–v6.2 Deferred Items blocks with the gsd-core todo note, and the v6.0
  Roadmap Evolution bullets and old Blockers note.
- **STATE.md now keeps:** frontmatter, Project Reference, Current Position, a new `### Open Items`
  list of the three pending todos, Session Continuity, Operator Next Steps, the Quick Tasks table
  (header untouched), Performance Metrics and Decisions for 138–139, the v6.3 Deferred Items block
  with a pointer to the archive, and empty Roadmap Evolution / Blockers headings.
- **Fixed in passing:** `state prune` dropped `percent: 100` from the frontmatter (same defect as
  the other STATE verbs; restored), and the Session `Stopped at:` line still named the milestone
  audit as next (now matches the frontmatter: next is `/gsd-new-milestone`).
- **CLAUDE.md:** classification-table row for `.planning/STATE-ARCHIVE.md` (stays live,
  append-only), required by `archive-policy.test.sh`'s closed enumeration.
- **`.planning/config.json`:** `workflow.auto_prune_state: true`, so `phase complete` prunes
  Decisions on its own from now on. It will not prune `[Phase ?]`-style entries or Performance
  Metrics rows, and it does not touch hand-written sections; keep new notes out of STATE.md.

## Verification
- `audit-open`: 1 open (this task's own directory, before archival) and 3 acknowledged, identical
  before and after. Acknowledgement lives in each artifact's `audit_acknowledged` frontmatter, not
  in STATE.md.
- `quick-tasks-append --task probe` on a scratch copy: `variant: no-status`, no warnings.
- `archive-policy.test.sh` 11 passed / 0 failed and `doc-links.test.sh` passed in a clean worktree.
- `config-get workflow.auto_prune_state` returns `true`.
