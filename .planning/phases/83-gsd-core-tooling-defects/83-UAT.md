---
status: testing
phase: 83-gsd-core-tooling-defects
source: [83-VERIFICATION.md]
started: 2026-08-20
updated: 2026-08-20
---

## Current Test

number: 1
name: Local patch to `audit.cjs` survives (or is recoverable across) the next `/gsd-update`
expected: |
  After the next `/gsd-update` runs, the `countReal` fix in
  `~/.claude/gsd-core/bin/lib/audit.cjs` is either preserved or restored, and the
  count-cap behavior is provably still fixed:

  1. The installer's `saveLocalPatches` hash comparison backs the modified file up
     (manifest hash `488cc69e…` vs patched on-disk hash `18b792aa…` differ, which is
     its trigger condition — NOT `detect-custom-files`, which only flags files absent
     from the manifest and reports `custom_count: 0` regardless).
  2. Either `/gsd-reapply-patches` restores it, or
     `.planning/phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch` is
     applied by hand against the fresh pristine baseline
     (`patch -p1 < 83-audit-cjs-count-fix.patch`).
  3. `bash .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`
     exits 0 with 10/10 PASS afterward.
  4. `node ~/.claude/gsd-core/bin/gsd-tools.cjs query audit-open --json` reports
     `counts.todos` equal to `ls .planning/todos/pending/*.md | wc -l` — never
     silently reverted to the capped 5.
awaiting: user response

## Tests

### 1. Local patch survives or is recoverable across the next `/gsd-update`
expected: The patch is backed up by `saveLocalPatches`, restored via `/gsd-reapply-patches` or the committed diff, and the sweep exits 0 with 10/10 PASS. `counts.todos` still matches the on-disk count.
result: [pending]

## Summary

total: 1
passed: 0
issues: 0
pending: 1
skipped: 0
blocked: 0

## Gaps

None. This is a `verification: backstop` truth from `83-03-PLAN.md`'s `must_haves`, not a
defect: it describes behavior conditional on a future `/gsd-update` that has not run since
the patch was applied (2026-08-18), so no evidence exists yet to confirm or refute it.

All four static mitigations were verified present and correct during automated verification:
the committed recovery diff, the seeded pristine baseline at
`~/.claude/gsd-pristine/gsd-core/bin/lib/audit.cjs`, the re-runnable sweep script, and the
durability note in `CLAUDE.md` (lines 82–107). What cannot be verified yet is the end-to-end
survival behavior itself.

**Run this test at the next `/gsd-update`, not before** — the event it depends on has not
happened.
