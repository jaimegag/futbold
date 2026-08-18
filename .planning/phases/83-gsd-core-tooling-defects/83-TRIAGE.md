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
| 2 | `progress` reports the wrong `milestone_name` between milestones | no | #3017 (CLOSED 2026-08-06, state-write mis-bind) inspected directly; direct inspection of the installed `getMilestoneInfo` shows the symptom's actual root cause is a different code path than #3017 describes | already-fixed-vs-open status ambiguous for the exact symptom (see detail); re-test at v4.2 close, code untouched here |
| 3 | `init.phase-op` cannot resolve archived phases | no | #2766 (CLOSED 2026-08-05) inspected; its PR #2832 is CLOSED with `mergedAt: null` (never merged); direct inspection of the installed `phase-locator.cjs` shows the actual fix landed via a different, later change (#2855) | close as not-reproducible, with unexplained discrepancy recorded, code untouched here |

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

## Detail — Defect 2: `progress` reports the wrong `milestone_name` between milestones

### Upstream issue #3017 (run 2026-08-18)

```
$ gh issue view 3017 --repo open-gsd/gsd-core --json number,title,state,closedAt
{
  "number": 3017,
  "title": "bug(state): any state.* write silently flips STATE.md milestone + rewrites
             progress with pass-all counts when getMilestoneInfo mis-binds",
  "state": "CLOSED",
  "closedAt": "2026-08-06T05:35:08Z"
}
```

#3017 is CLOSED, closed 2026-08-06. This is the **adjacency trap** named in the plan: #3017
closed 2026-08-06, `@opengsd/gsd-core` 1.10.0 published 2026-08-08 — two days later, which
*suggests* the fix shipped in 1.10.0. That inference is not trustworthy on its own: the 1.10.0
changelog triage in `83-PRE-UPGRADE-REPRO.md` found **zero hits** for `milestone_name` in the
48-item Added/Changed/Fixed list, which suggests the opposite. Resolved by direct inspection
rather than by comparing dates, per the plan's requirement.

### Direct inspection of the installed `getMilestoneInfo` (2026-08-18)

```
$ grep -n "getMilestoneInfo" ~/.claude/gsd-core/bin/lib/roadmap-parser.cjs
417:function getMilestoneInfo(cwd) {
```

Read in full at `~/.claude/gsd-core/bin/lib/roadmap-parser.cjs:417-474`. The function:

1. Reads the milestone **version** from `.planning/STATE.md`'s `milestone:` frontmatter field
   (`stateVersion`, line 436) — this part is correct and matches what the todo already observed
   (`milestone_version` in `query progress` is always right).
2. Derives the milestone **name** by *scraping* `.planning/ROADMAP.md` for either a `🚧` marker
   line or a `##` heading matching that version (lines 456-472) — it does **not** read
   `.planning/STATE.md`'s `milestone_name` frontmatter field at all, even though that field
   exists and is correct.
3. If neither the `🚧` marker nor the `##` heading match, it falls back to the **literal string
   `'milestone'`** (line 473) — this is the exact defect the todo documented
   (`milestone_name: "milestone"` when `ROADMAP.md` carries `**No active milestone.**` and no
   version-matching heading exists).

This confirms the todo's 2026-08-03 diagnosis is still architecturally correct on the installed
1.10.0 build: the name is derived from `ROADMAP.md`, not from `STATE.md`'s `milestone_name`
field, and a between-milestones `ROADMAP.md` (which carries no version-matching `##`/`🚧` line)
still falls through to the bare `'milestone'` string. **#3017's title describes a different
failure mode** — "any `state.*` write silently flips STATE.md milestone" — a write-path
mis-binding, not this read-path ROADMAP-scrape-with-fallback-string. Whether #3017's fix
happens to also touch this code path cannot be confirmed without the between-milestones
reproduction state, which does not exist on this build (v4.2 is active).

### Live check on the installed build (2026-08-18, active milestone)

```
$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress
milestone_version: 'v4.2'
milestone_name: 'Debt Paydown, Ops Hardening & UX Fixes'      # correct, active milestone
```

Correct right now, as expected — `ROADMAP.md` currently carries a `##`/`🚧` line matching `v4.2`,
so the scrape succeeds and the `'milestone'` fallback is never reached. This is **not** evidence
the bug is fixed; it is the known-working case the todo already established. No before-state is
capturable in the active-milestone window, so `reproduces: no` here means "not currently
reproducible," not "verified absent."

### Route rationale

Because no before-state is capturable on this build, a local patch cannot satisfy TOOL-01's
before-fix/after-fix reproduction requirement — patching here would be patching blind against an
unconfirmed target. The honest route is deferred: either confirm/refute against #3017's actual
diff once it is inspectable, or re-test live during the v4.2-close between-milestones window and
route from there (file upstream if it still reproduces, since the exact `getMilestoneInfo`
ROADMAP-scrape-with-`'milestone'`-fallback behavior has no dedicated open issue naming it as such).

## Detail — Defect 3: `init.phase-op` cannot resolve archived phases

### Upstream issues (run 2026-08-18)

```
$ gh issue view 2766 --repo open-gsd/gsd-core --json number,title,state,closedAt
{
  "number": 2766,
  "title": "bug(audit-uat): three false negatives — archived phases never scanned
             (hard-errors when all are archived), plus table-shaped deferred-items.md
             and ## Gaps yield zero items",
  "state": "CLOSED",
  "closedAt": "2026-08-05T15:19:18Z"
}

$ gh pr view 2832 --repo open-gsd/gsd-core --json number,title,state,closedAt,mergedAt
{
  "number": 2832,
  "title": "fix(#2766): audit-uat misses archived phases and table-shaped Gaps/deferred-items entries",
  "state": "CLOSED",
  "closedAt": "2026-08-05T13:13:32Z",
  "mergedAt": null                                            # closed WITHOUT merging
}
```

#2766 targets `audit-uat`, not `init.phase-op` — its own PR #2832 closed without merging, so
whatever superseded it did not do so through #2832. Direct inspection of the installed source
finds the actual successor: `init.cjs`'s `cmdInitPhaseOp` (the function backing `init.phase-op`,
`~/.claude/gsd-core/bin/lib/init.cjs:1476`) resolves phases through `findPhaseInternal`
(`~/.claude/gsd-core/bin/lib/phase-locator.cjs`), which carries an "archive fallback" — a doc
comment at `phase-locator.cjs:62-73` attributes the shared archive-enumeration logic
(`listArchiveVersionDirs`, consumed by both `findPhaseInternal`'s archive fallback and
`getArchivedPhaseDirs`) to **#2855**: *"single source of truth for resolving and enumerating a
project's ... archived-milestone directories ... `findPhaseInternal`'s archive fallback and
`getArchivedPhaseDirs` used to carry independent copies of this resolve-then-enumerate logic,
which is exactly the shape that let the original #2855 bug (hardcoded root path) exist in one
copy and not the other."* This is the fix that resolved `init.phase-op` for archived phases — a
different, later change than #2766/#2832, which only ever targeted `audit-uat`.

**Connection to defect 1's #3458:** the two verbs do **not** currently share a phase-locator.
`init.phase-op`'s `findPhaseInternal` consumes the shared `listArchiveVersionDirs`/
`getArchivedPhaseDirs` seam (fixed by #2855) and resolves archived phases correctly. `audit-open`'s
four phase-scoped scanners (defect 1, `audit.cjs`) bypass `phase-locator.cjs` entirely and
hardcode `path.join(planDir, 'phases')` with no archive fallback — which is precisely why #3458
(defect 1's sibling archived-phase bug) remains open while this defect is already fixed. The two
defects are the same *shape* of bug in two call sites that were never unified onto the same fix.

### Live reproduction on the installed build (2026-08-18)

```
$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 76
phase_found: true
phase_dir: ".../.planning/milestones/v4.1-phases/76-match-events-timeline"
plan_count: 4
has_verification: true

$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 70
phase_found: true
phase_dir: ".../.planning/milestones/v4.0-phases/70-position-model"
plan_count: 5
has_verification: true
```

Both archived phases resolve correctly with non-null `phase_dir` and accurate `plan_count` —
consistent with `83-PRE-UPGRADE-REPRO.md`'s four-phase check (76/70/63/04, all resolving) run
before the 1.10.0 upgrade, and unchanged after it.

### Unexplained discrepancy — recorded, not resolved

Two observations conflict on the **same** `VERSION` string (`1.9.1`) and are recorded as an
**unexplained** discrepancy rather than one being ruled correct:

- **2026-08-03** (the original todo): `query init.phase-op 76` returned `phase_dir: null`,
  `has_plans: false`, `plan_count: 0`, on installed `VERSION: 1.9.1`.
- **2026-08-18** (this triage's `83-PRE-UPGRADE-REPRO.md` re-check, captured deliberately
  *before* the 1.9.1 → 1.10.0 upgrade so the before-state was not destroyed): the same command
  against the same archived phase 76 resolved correctly, still on `VERSION: 1.9.1`.

Neither observation is declared wrong. The install was not diffed between 2026-08-03 and
2026-08-18 (no snapshot of the 2026-08-03 state exists to compare against), so there is no basis
to determine whether the 2026-08-03 result reflected a condition not recorded in the todo (a
different `cwd`, a stale `phase-locator.cjs` predating #2855's fix, or a different phase-lookup
code path than the one inspected here) or whether the 2026-08-18 recheck differs in some
unrecorded way. This is stated as an open discrepancy in the historical record, not adjudicated.

### Route rationale

The defect does not reproduce on the installed build (twice-confirmed: pre-upgrade 1.9.1 and
post-upgrade 1.10.0, four archived phases each time). TOOL-01 requires a before-fix reproduction
to patch against; none exists here that survives scrutiny (the sole "before" observation is the
2026-08-03 result now in unexplained conflict with a same-version recheck). The honest route is
to close this as not-reproducible on the current build, with the unexplained discrepancy recorded
for the historical record, and no local patch.

## Authorization Verdict

_(To be completed in Task 3, once all three defect routes above are final.)_
