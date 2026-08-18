---
created: 2026-08-03T00:00:00.000Z
title: Three gsd-core 1.9.1 defects — audit-open under-counts past 5, progress reports the wrong milestone_name, and init.phase-op cannot resolve archived phases
area: tooling
resolves_phase: 83
do_at: Before the next /gsd-complete-milestone (the audit-open one affects that gate directly; the archived-phase one affects every retroactive audit run after a milestone close)
files:
  - ~/.claude/gsd-core/bin/gsd-tools.cjs (global install, outside repo)
  - ~/.claude/gsd-core/workflows/complete-milestone.md (global install, outside repo)
  - ~/.claude/gsd-core/workflows/validate-phase.md (global install, outside repo)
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

**Workaround until fixed:** superseded on this machine while the local patch (below) is in place —
do not cross-check with `list-todos` as a substitute; `audit-open`'s `counts` are correct here now.
The workaround becomes live again only if `/gsd-update` runs without a following
`/gsd-reapply-patches` afterward, which would revert `~/.claude/gsd-core/bin/lib/audit.cjs` to the
unpatched aggregation and silently reintroduce this exact under-count.

**Route taken:**

1. **Upgrade attempted and insufficient.** The 1.9.1 → 1.10.0 upgrade (2026-08-18) was tried first,
   on the chance it already fixed this. The 1.10.0 changelog triage across all 48 Added/Changed/
   Fixed items found zero hits for `audit-open`, `_remainder_count`, or `counts.todos` (evidence:
   `83-PRE-UPGRADE-REPRO.md`), and the live before/after check confirmed the defect reproduces
   identically post-upgrade — 9 on-disk todos vs. `counts.todos: 5`, `counts.total: 7`, unchanged
   from 1.9.1.
2. **Upstream unreported.** `83-TRIAGE.md`'s defect 1 detail section records zero `gh search
   issues` hits for `_remainder_count`, `remainder_count`, and `audit-open counts` against
   `open-gsd/gsd-core`; the one substantive `audit-open` hit (#3458, CLOSED) is a different defect
   (archived-phase scanning gaps in four sibling scanners), confirmed by direct inspection to be
   both unrelated to and absent from the installed `audit.cjs`.
3. **Local patch applied.** Per `83-TRIAGE.md`'s Authorization Verdict (defect 1 — LOCAL PATCH
   AUTHORIZED, scoped to exactly one file), the `countReal` accumulator in
   `~/.claude/gsd-core/bin/lib/audit.cjs` was rewritten from a filter that discarded the
   `_remainder_count` sentinel's value to a `reduce` that adds it back.
4. **Recovery diff committed.** The out-of-repo edit is captured as a reviewable unified diff at
   `.planning/phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch`, verified to
   reproduce the patched file byte-for-byte against the pristine 1.10.0 baseline.

Before/after counts (`83-POST-FIX-REPRO.md`): pre-fix `counts.todos: 5`, `counts.total: 7` against
9 on-disk files; post-fix `counts.todos: 9`, `counts.total: 11`, matching the on-disk count
exactly.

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

## 3. `init.phase-op` cannot resolve a phase once its directory is archived

Found 2026-08-03 while running `/gsd-validate-phase 76` after the v4.1 close.

```
$ gsd_run query init.phase-op 76
  "phase_found": true,                                                    # says found
  "phase_dir": null,                                                      # but no directory
  "expected_phase_dir": ".../.planning/phases/76-match-events-timeline",  # path does not exist
  "has_plans": false, "plan_count": 0, "has_verification": false          # all wrong
```

The phase exists in full — 4 plans, 4 summaries, CONTEXT, UAT, SECURITY, UI-REVIEW, VERIFICATION —
at `.planning/milestones/v4.1-phases/76-match-events-timeline/`, where `/gsd-complete-milestone`
itself put it. The resolver only ever looks in `.planning/phases/`, so every phase-scoped field
comes back empty the moment a milestone is archived. It still reports `phase_found: true`, so
callers get a confident-looking object full of nulls rather than a "not found" they could branch on.

**Why it matters — it inverts the answer, it does not just blank it.** `validate-phase.md` Step 1
derives its input state from `PHASE_DIR`:

```bash
VALIDATION_FILE=$(ls "${PHASE_DIR}"/*-VALIDATION.md 2>/dev/null | head -1)
SUMMARY_FILES=$(ls "${PHASE_DIR}"/*-SUMMARY.md 2>/dev/null)
```

With `phase_dir: null`, `PHASE_DIR` is empty, both globs expand against `/`, both come back empty,
and the workflow lands in **State C — "Phase 76 not executed. Run /gsd-execute-phase 76 first."**
Verified directly:

```
$ PHASE_DIR=""; ls "${PHASE_DIR}"/*-SUMMARY.md 2>/dev/null   # → no matches
=> State C
```

So a completed, UAT'd, verified, archived phase is reported as *never executed*, and the suggested
remedy is to re-run execution against it. That is the worst possible failure shape for this class of
command: silent, confident, and pointing at a destructive action.

**Scope.** 22 workflows consume `init.phase-op`
(`grep -l "init.phase-op" ~/.claude/gsd-core/workflows/*.md`). Most operate on *active* phases and
are unaffected. The exposed class is the retroactive auditors — the ones whose whole purpose is to
run against an already-complete phase, which is exactly when it may be archived:
`validate-phase`, `secure-phase`, `verify-phase`, `ui-review`, `code-review`, `eval-review`,
`add-tests`, `extract-learnings`.

**This is the mechanism behind the pre-existing "archive breaks retroactive audits" friction** — it
is not new in gsd-core, but it becomes reachable the moment a milestone is archived, which now
describes every phase in v0.1–v4.1.

**Workaround until fixed:** pass the archive path explicitly, or resolve it first. Use `find`, not a
multi-pattern `ls` glob:

```bash
PHASE_DIR=$(find .planning/phases .planning/milestones -maxdepth 2 -type d -name '77-*' 2>/dev/null | head -1)
```

**Do NOT use the `ls`-glob form** — it looks correct and fails on this box:

```bash
# BROKEN under zsh (the default shell here)
PHASE_DIR=$(ls -d .planning/phases/77-* .planning/milestones/*/77-* 2>/dev/null | head -1)
#   → zsh: no matches found: .planning/phases/77-*
#   → PHASE_DIR is EMPTY, and 2>/dev/null does not help
```

zsh's `nomatch` (on by default) aborts the whole command when *any* pattern matches nothing, before
`ls` ever runs — so the archived-phase branch never gets a chance to match. bash's default
`nullglob`-off behavior passes the literal pattern through to `ls` instead, which is why this form
looks fine when tested under bash. Hit this on 2026-08-04 running `/gsd-validate-phase 77`, having
written the broken form into this file the previous day from the Phase 76 run.

Used the `find` form to complete `/gsd-validate-phase` for **76** (2026-08-03) and **77**
(2026-08-04); both runs succeeded end to end against the archive path and produced
`76-VALIDATION.md` and `77-VALIDATION.md`, each with `nyquist_compliant: true`.

**Suggested upstream fix:** have the resolver fall back to `.planning/milestones/*/<padded>-*/`
when `.planning/phases/<padded>-*/` misses, and return `phase_found: false` rather than
`phase_found: true` with a null `phase_dir` when neither resolves.

## Next step

All three are upstream bugs in an actively maintained project (`open-gsd/gsd-core`), not local
misconfiguration. Reproduce each against a clean scratch `.planning/` to rule out anything specific
to this repo's file shapes, then file upstream. #1 has a clear, small repro (six todo files); #2
needs the between-milestones state; #3 needs any archived phase directory and is the easiest of the
three to demonstrate — one `query init.phase-op N` call against a phase that has been moved under
`.planning/milestones/`.

Of the three, **#3 is the one to file first**: #1 and #2 report wrong *numbers*, while #3 sends the
operator toward re-executing finished work.

## Related

- `.planning/todos/completed/2026-08-02-migrate-to-opengsd-gsd-core.md` — the migration that
  surfaced #1 and #2
- `.planning/milestones/v4.1-phases/76-match-events-timeline/76-VALIDATION.md` — written on the
  archive path per #3's workaround; its header records the same finding
- Memory: `gsd-core-migration-2026-08-03`
