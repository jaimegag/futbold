---
created: 2026-08-03T00:00:00.000Z
title: Two gsd-core 1.9.1 defects — audit-open under-counts past 5, and progress reports the wrong milestone_name
area: tooling
resolves_phase: null
do_at: Before the next /gsd-complete-milestone (the audit-open one affects that gate directly)
files:
  - ~/.claude/gsd-core/bin/gsd-tools.cjs (global install, outside repo)
  - ~/.claude/gsd-core/workflows/complete-milestone.md (global install, outside repo)
---

## Problem

Both found 2026-08-03 while migrating to `@opengsd/gsd-core@1.9.1`
(see `.planning/todos/completed/2026-08-02-migrate-to-opengsd-gsd-core.md`). Neither is caused by
the migration — #1 was carried over from the archived toolchain, #2 is new in gsd-core.

## 1. `audit-open` under-reports once a category exceeds 5 items

With 7 files in `.planning/todos/pending/`:

```
$ gsd_run query audit-open --json
"counts": { "todos": 5, "total": 5 }
"items": { "todos": [ …5 entries…, { "_remainder_count": 2 } ] }
```

The list is capped at 5 and the overflow becomes a `_remainder_count` sentinel *inside the items
array* — but `counts.todos` reports the **capped** count, not the true total. Verified present in
both `get-shit-done-cc@1.42.3` and `@opengsd/gsd-core@1.9.1`.

**It is specific to `audit-open`.** `gsd_run query list-todos` on the same directory correctly
returns `count: 7` with full titles for all seven. So the bug is in `audit-open`'s aggregation, not
in todo discovery.

**Why it matters:** `complete-milestone.md`'s `pre_close_artifact_audit` step reads exactly these
counts to decide whether open items exist, to build the list the user acknowledges, and to write
`Known deferred items at close: {count}` into MILESTONES.md. Past five items in any category it
silently presents an incomplete set.

**It did not affect the v4.1 close** — there were exactly 5 pending todos at that moment, all shown,
all acknowledged.

**Workaround until fixed:** at milestone close, cross-check with `list-todos` (or plain
`ls .planning/todos/pending/*.md | wc -l`) rather than trusting `audit-open`'s `counts`.

## 2. `progress` reports `milestone_name` scraped from ROADMAP.md, not STATE.md

```
$ gsd_run query progress
  "milestone_version": "v4.1",      # correct
  "milestone_name": "milestone",    # wrong
```

`.planning/STATE.md` frontmatter carries the correct value
(`milestone_name: Design Consistency, Match Events UX & Guard Extraction`), and the **old** CLI
returned it correctly. gsd-core appears to derive the name from `.planning/ROADMAP.md` instead, and
with no active milestone it matched the line `**No active milestone.**` (ROADMAP.md:54) and
extracted the bare word `milestone`.

**This is a regression, not a config problem** — same repo, same STATE.md, different answer before
and after the migration.

**Impact is low right now.** The value is only wrong in the window between milestones;
`/gsd-new-milestone` writes a real active-milestone line into ROADMAP.md, which should restore it.
But do not trust `milestone_name` from `progress` while no milestone is active — and be aware that
any workflow branching on it in that window gets a garbage string rather than an empty value, so it
will not fail loudly.

**Verify after the next `/gsd-new-milestone`:** if `milestone_name` is correct with an active
milestone, this is cosmetic and scoped to the between-milestones window. If it is still wrong, it
affects real workflow decisions and should go upstream.

## Next step

Both are upstream bugs in an actively maintained project (`open-gsd/gsd-core`), not local
misconfiguration. Reproduce each against a clean scratch `.planning/` to rule out anything specific
to this repo's file shapes, then file upstream. #1 has a clear, small repro (six todo files); #2
needs the between-milestones state.

## Related

- `.planning/todos/completed/2026-08-02-migrate-to-opengsd-gsd-core.md` — the migration that
  surfaced both
- Memory: `gsd-core-migration-2026-08-03`
