---
phase: 83-gsd-core-tooling-defects
triaged: 2026-08-18
gsd_core_version: 1.10.0
purpose: Per-defect upstream triage against open-gsd/gsd-core, satisfying TOOL-02's ordering
  requirement — this file is written and committed before any edit is made to the installed
  gsd-core tree. It is the precondition plan 83-02 asserts before touching that tree.
---

# Phase 83 — Upstream Triage (gsd-core 1.10.0)

Carries forward the before/after reproduction evidence already captured in
`83-PRE-UPGRADE-REPRO.md` (1.9.1 before the 2026-08-18 upgrade, 1.10.0 after) and adds the
upstream-tracker evidence TOOL-02 requires before any local patch is authorized.

## Defect Routes

| # | defect | reproduces | upstream evidence | route |
|---|--------|------------|--------------------|-------|
| 1 | `audit-open` under-counts todos past 5 (`_remainder_count` sentinel hides the overflow) | yes | Zero hits for `_remainder_count`, `remainder_count`, `audit-open counts`; the one substantive `audit-open` hit (#3458, CLOSED) is a different defect (archived-phase scanning) whose fix is confirmed absent from the installed tree by direct grep | file upstream (unreported) + local patch (blocking — gates `complete-milestone`'s `pre_close_artifact_audit`, and v4.2's close is the next milestone event) |

## Detail — Defect 1: `audit-open` under-counts todos past 5

### Upstream searches (run 2026-08-18)

```
$ gh search issues --repo open-gsd/gsd-core "_remainder_count" --limit 10 --json number,title,state
[]                                                                          # 0 hits

$ gh search issues --repo open-gsd/gsd-core "remainder_count" --limit 10 --json number,title,state
[]                                                                          # 0 hits

$ gh search issues --repo open-gsd/gsd-core "audit-open counts" --limit 10 --json number,title,state
[]                                                                          # 0 hits

$ gh search issues --repo open-gsd/gsd-core "audit-open" --limit 10 --json number,title,state
[... 10 results ...]                                                       # 10 hits, none about the count cap
```

(`gh search issues --state all ...` is rejected — only `open`/`closed` are valid; the flag was
omitted entirely so both states are searched, per the plan's environment note.)

None of the three targeted phrase searches returns any hit. The broad `audit-open` search returns
10 issues; none of their titles concern the todos-category count cap or the `_remainder_count`
sentinel. The one result worth opening rather than skimming is:

### Issue #3458 — inspected, ruled a different defect

`gh issue view 3458 --repo open-gsd/gsd-core` — **CLOSED**, `closedAt: 2026-08-15T21:00:54Z`,
`stateReason: COMPLETED`. Title: *"bug(audit-open): the four phase scanners in audit.cts never
read milestones/v\*-phases/, so an item left unresolved at one milestone close is invisible to
every later one."*

This is **not** the count-cap defect. It concerns `scanUatGaps`, `scanVerificationGaps`,
`scanContextQuestions`, and `scanDeferredItems` — four phase-directory-scoped scanners that never
resolve `.planning/milestones/v<N>-phases/` — versus this triage's defect, which is the `todos`
category's aggregation capping `counts.todos` at 5 while stuffing the overflow into a
`_remainder_count` sentinel inside `items.todos`. The issue's own "What this is not" section
explicitly disclaims overlap with #2766, #2646/#2983, and #3372, and never mentions the todos
count cap or `_remainder_count` at all — corroborating that it is a distinct defect in a sibling
part of the same file.

**Whether #3458's fix is present in the installed 1.10.0 build: no**, confirmed by direct
inspection rather than by date. `@opengsd/gsd-core` 1.10.0 was published 2026-08-08
(`npm view @opengsd/gsd-core time.1.10.0` → `2026-08-08...`); #3458 closed 2026-08-15, seven days
*after* that publish, so a fix closed then cannot be in a release that shipped before it existed —
consistent with the installed source. Grepping the installed
`~/.claude/gsd-core/bin/lib/audit.cjs` for `getArchivedPhaseDirs` (the seam #3458's own suggested
fix names, already used by the sibling `uat.cts` module) returns **zero matches**; all four
phase-scoped scanners (`scanUatGaps`, `scanVerificationGaps`, `scanContextQuestions`,
`scanDeferredItems`, at lines 351/414/469/563 in the installed file) still resolve only
`path.join(planDir, 'phases')`. #3458's fix is absent from the installed build, and — separately —
it would not have touched the todos count-cap defect even if present, since it targets different
scanner functions entirely.

### Live reproduction on the installed build (2026-08-18)

```
$ ls .planning/todos/pending/*.md | wc -l
9

$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query audit-open --json
counts.todos: 5
counts.total: 7
items.todos: 5 real entries + { "_remainder_count": 4 }
```

9 on disk, strictly greater than `counts.todos: 5` — the defect reproduces identically to the
1.9.1 evidence in `83-PRE-UPGRADE-REPRO.md` (which recorded 9 on disk vs. `counts.todos: 5`,
`counts.total: 7` with `_remainder_count: 4` before the 1.10.0 upgrade). Upgrading did not change
this defect at all.

### Route rationale

Zero upstream hits for the count-cap defect specifically means it is **unreported** — TOOL-02's
recorded outcome for an unreported defect is "file it upstream." Separately, the defect gates
`complete-milestone.md`'s `pre_close_artifact_audit`, and v4.2's close is the next milestone
event, which under TOOL-01 authorizes a local patch for a blocking, unfixed defect. Both routes
apply simultaneously and are recorded together, not as alternatives.

## Authorization Verdict

_(To be completed in Task 3, once defects 2 and 3 are triaged in the section below.)_
