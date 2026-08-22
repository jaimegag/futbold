---
phase: 83-gsd-core-tooling-defects
triaged: 2026-08-18
gsd_core_version: 1.10.0
amended: 2026-08-22 — defect 2's deferred re-test was performed in the v4.2-close
  between-milestones window (on gsd-core 1.11.0) and reproduced. The 2026-08-18 triage below is
  left as written; the amendment touches only the defect 2 route row, its Route rationale, the
  pending-upstream-actions item, and Draft 2's issue body, each marked inline.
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
| 2 | `progress` reports the wrong `milestone_name` between milestones | no (2026-08-18, active milestone) → **yes** (2026-08-22 re-test, 1.11.0) | #3017 (CLOSED 2026-08-06, state-write mis-bind) inspected directly; direct inspection of the installed `getMilestoneInfo` shows the symptom's actual root cause is a different code path than #3017 describes | already-fixed-vs-open status ambiguous for the exact symptom (see detail); re-test at v4.2 close — **performed 2026-08-22, reproduced, ambiguity resolved: still present, symptom now `null` not `'milestone'`**; code untouched here |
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

#### Re-test outcome (2026-08-22, between-milestones window, gsd-core 1.11.0)

**Discharged — and it reproduced.** The window this rationale was waiting for opened at the v4.2
close. Captured there:

```
$ grep -E "^milestone(_name)?:" .planning/STATE.md
milestone: v4.2
milestone_name: Debt Paydown, Ops Hardening & UX Fixes    # correct, and authoritative

$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress
"milestone_version": "v4.2",
"milestone_name": null                                     # WRONG — STATE.md has the real name
```

Three things this settles that the 2026-08-18 triage could only mark ambiguous:

1. **Still present on 1.11.0.** `getMilestoneInfo` resolves `ROADMAP.md`, takes only the version
   from `STATE.md`, and derives the name from a ROADMAP scrape — it never reads `STATE.md`'s
   `milestone_name`. So #3017's fix did **not** touch this read path, answering the question this
   section left open.
2. **The symptom changed and is milder.** The fallback is now `null`, not the literal
   `'milestone'`. That inverts the impact assessment recorded above and in Draft 2: a `null` is an
   honest failure a caller can branch on, where `'milestone'` was plausible-looking garbage that
   flowed into output undetected. The dangerous form of this bug appears to be gone; the
   wrong-source derivation is not.
3. **Not urgent.** With `null` rather than a wrong string, a workflow branching on
   `milestone_name` in this window fails visibly. Still worth filing — the fix is one line — but
   there is no forcing function.

Full write-up:
`.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`,
section "Defect 2 — before-state captured 2026-08-22".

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

Defect 1 — LOCAL PATCH AUTHORIZED
Reproduces on the installed 1.10.0 build (9 on-disk todos vs. `counts.todos: 5`), is unreported
upstream (zero hits for `_remainder_count`/`remainder_count`/`audit-open counts`), and blocks
`complete-milestone.md`'s `pre_close_artifact_audit` — the next milestone event after this phase.

Defect 2 — LOCAL PATCH NOT AUTHORIZED
Does not reproduce on the installed build (no between-milestones window exists while v4.2 is
active), so there is no capturable before-state and no way to satisfy TOOL-01's before-fix/
after-fix reproduction requirement — patching would be patching blind.

Defect 3 — LOCAL PATCH NOT AUTHORIZED
Does not reproduce on the installed build (confirmed on both 1.9.1 pre-upgrade and 1.10.0
post-upgrade, across four archived phases each time), for the same reason as defect 2: no
capturable before-state, so TOOL-01's reproduction requirement cannot be satisfied.

### Scope guard

Plan 83-02 is authorized to modify exactly one file:
**`~/.claude/gsd-core/bin/lib/audit.cjs`**. The authorization covers the `todos`-category
count-derivation defect only (the `_remainder_count` sentinel and the `counts.todos`/
`counts.total` under-count it causes) — it does NOT extend to any other behavior in that file,
including the unrelated archived-phase scanning gap defect 1's own triage identified in #3458
(`scanUatGaps`, `scanVerificationGaps`, `scanContextQuestions`, `scanDeferredItems`), which is a
separate, still-open upstream issue outside this authorization's scope.

### Pending upstream actions — resolved 2026-08-20

**Operator selection: `file-none`.** Recorded verbatim from the blocking `checkpoint:decision` in
plan 83-03, task 2, decided by the operator (jaimegag) in an interactive session on 2026-08-20:

> File nothing upstream now; record both defect 1 and defect 2 as deferred in the todo.
>
> Rationale as presented and accepted: no public artifact is published; the choice is fully
> reversible; the local patch already resolves the operational impact of defect 1. The accepted
> cost is that a reproducible, unreported upstream defect stays unreported for now — the outcome
> TOOL-02's rationale argues against — so the deferral must be recorded explicitly rather than left
> implicit.

No `gh issue create` was run for either defect. Both drafts below were composed and reviewed during
the checkpoint and are preserved here — the plan names no other home for them — so a later filing
is a copy-paste, not a re-derivation.

1. **Defect 1 — deferred, unreported upstream.** Unreported upstream (zero search hits for
   `_remainder_count`/`remainder_count`/`audit-open counts`). The local patch to
   `~/.claude/gsd-core/bin/lib/audit.cjs` already resolves the operational impact on this machine
   (see `83-POST-FIX-REPRO.md`); the upstream report itself remains outstanding. **Operator
   decision 2026-08-22: do not file — monitor instead.** See "Monitor-only decision" below.

2. **Defect 2 — re-test discharged 2026-08-22; still deferred, still unreported upstream.** The
   re-test this item scheduled was performed in the v4.2-close between-milestones window on
   gsd-core 1.11.0, and the defect **reproduced** — see "Re-test outcome (2026-08-22)" under the
   defect 2 Route rationale above. The symptom is now `null` rather than the literal `'milestone'`,
   which lowers the impact but does not fix the wrong-source derivation; #3017's fix is confirmed
   not to touch this read path. **Operator decision 2026-08-22: do not file — monitor instead.**
   See "Monitor-only decision" below. **Draft 2 below was amended 2026-08-22 to match observed 1.11.0
   behavior** — the pre-amendment version described the `'milestone'` literal and is recoverable
   from git history if the original wording is ever needed.

#### Monitor-only decision (operator, 2026-08-22)

**Neither defect will be filed upstream from this project.** This supersedes the "file when
convenient" framing above, which the 2026-08-20 `file-none` selection had left as a deferral
rather than a decision. The position is now settled, not pending: stay out of the upstream
tracker and instead re-check periodically whether someone else files or fixes these.

Rationale as given: filing pulls this project into an upstream issue thread it does not want to
own. The operational impact is already covered — defect 1 by the local `audit.cjs` patch, defect
2 by knowing not to trust `milestone_name` between milestones. Neither blocks work here.

**The drafts below are retained** — no longer as filing material, but as the precise statement of
what to look for when checking whether an upstream report has appeared.

**What "monitor" means concretely.** At each milestone close, and after any `/gsd-update`, run:

```bash
# defect 1 — audit-open count cap
gh search issues --repo open-gsd/gsd-core "_remainder_count" --state all
gh search issues --repo open-gsd/gsd-core "audit-open counts" --state all

# defect 2 — milestone_name read path
gh search issues --repo open-gsd/gsd-core "milestone_name" --state all
gh search issues --repo open-gsd/gsd-core getMilestoneInfo --state all
```

Then confirm against the installed tree rather than trusting a changelog entry or a CLOSED
issue — both defects have already produced a false "looks addressed" signal once (#3458 for
defect 1, #3017 for defect 2, each a different code path than the symptom):

```bash
# defect 1 fixed upstream? countReal must add the sentinel back
grep -A 8 'const countReal' ~/.claude/gsd-core/bin/lib/audit.cjs

# defect 2 fixed upstream? getMilestoneInfo must read STATE.md's milestone_name
grep -n 'milestone_name' ~/.claude/gsd-core/bin/lib/roadmap-parser.cjs
```

If defect 1 is ever fixed upstream, drop the local patch and the CLAUDE.md reapply-after-update
note with it. Until then the patch and its reapply obligation stand — that is unchanged by this
decision.

#### Draft 1 — defect 1 (not filed, preserved for later copy-paste)

> **Title:** bug(audit-open): counts.todos and counts.total are capped at 5 once a category
> exceeds 5 items, undercounting the real total
>
> **Summary**
> `query audit-open --json`'s `counts.todos` (and the corresponding `counts.total` sum) reports the
> display-capped count of pending todo items rather than the true total once a category holds more
> than 5 items. The overflow is recorded separately as a `_remainder_count` sentinel inside
> `items.todos`, but that sentinel's value is never added back into `counts.todos`, so the reported
> count silently under-represents the real number of open items.
>
> **Reproduction**
> 1. Create a scratch `.planning/todos/pending/` directory containing 6 placeholder `.md` files
>    (e.g. `todo-1.md` through `todo-6.md`), each with minimal frontmatter (`title:`, `created:`).
> 2. Run `query audit-open --json` against that directory.
>
> **Observed**
> ```json
> "counts": { "todos": 5, "total": 5 }
> "items": { "todos": [ ...5 entries..., { "_remainder_count": 1 } ] }
> ```
> Expected `counts.todos: 6`.
>
> **Isolated to aggregation, not discovery**
> `query list-todos` against the same directory correctly returns all 6 entries with full titles —
> the bug is confined to `audit-open`'s count aggregation, not todo discovery.
>
> **Code references (gsd-core 1.10.0, `bin/lib/audit.cjs`)**
> - `scanTodos`: the display cap `mdFiles.slice(0, 5)` (~line 259)
> - `scanTodos`: the sentinel push `results.push({ _remainder_count: mdFiles.length - 5, ... })`
>   (~line 285)
> - `auditOpenArtifacts`: the `countReal` accumulator that discarded the sentinel's value instead
>   of adding it back (~line 690)
>
> **Impact**
> `complete-milestone.md`'s `pre_close_artifact_audit` step reads these counts directly to decide
> whether open items exist and to build the list the operator acknowledges before a milestone
> close — past 5 items in any scanned category, it silently presents an incomplete set.

#### Draft 2 — defect 2 (not filed, preserved for later copy-paste)

**Amended 2026-08-22** to match observed behavior on gsd-core 1.11.0, after the between-milestones
re-test. The pre-amendment draft described the literal fallback string `'milestone'` observed on
1.9.1/1.10.0; on 1.11.0 the fallback is `null`. Original wording is in git history.

> **Title:** bug(state): getMilestoneInfo derives milestone_name by scraping ROADMAP.md instead of
> reading STATE.md's milestone_name field, yielding null between milestones
>
> **Summary**
> `query progress`'s `milestone_name` field is derived by scraping `.planning/ROADMAP.md` for a `🚧`
> marker line or a `##` heading matching the active milestone version, rather than reading
> `.planning/STATE.md`'s own `milestone_name` frontmatter field (which exists and is correct). In
> the window between milestones — after one closes and before the next starts — ROADMAP.md carries
> no version-matching marker or heading, so the scrape finds nothing and the name comes back empty
> even though STATE.md holds it.
>
> **Reproduction**
> 1. Close a milestone such that `ROADMAP.md` no longer carries an active `🚧` marker or a `##`
>    heading matching the current `STATE.md` `milestone:` version (e.g. its Phases section reads
>    "No phases are currently scoped").
> 2. Confirm `STATE.md` frontmatter still carries a correct `milestone_name:`.
> 3. Run `query progress`.
>
> **Observed** (gsd-core 1.11.0, 2026-08-22)
> ```
> $ grep -E "^milestone(_name)?:" .planning/STATE.md
> milestone: v4.2
> milestone_name: Debt Paydown, Ops Hardening & UX Fixes    # correct, and authoritative
>
> $ gsd-tools.cjs query progress
> "milestone_version": "v4.2",     # correct — read from STATE.md
> "milestone_name": null           # wrong — STATE.md's milestone_name field is ignored
> ```
>
> **Expected**
> `milestone_name` reflects `STATE.md`'s `milestone_name` field, which is populated and correct in
> exactly this state.
>
> **Root cause (`bin/lib/roadmap-parser.cjs`, `getMilestoneInfo`)**
> The function reads the milestone version correctly from `STATE.md` frontmatter, but derives the
> name by scraping `ROADMAP.md` instead of reading `STATE.md`'s `milestone_name` field. With no
> version-matching `🚧` marker or `##` heading present, the scrape yields nothing. Confirmed by
> direct source inspection on 1.10.0 and again on 1.11.0.
>
> **Version history of the symptom**
> On 1.9.1 and 1.10.0 the fallback was the bare literal string `'milestone'`; on 1.11.0 it is
> `null`. The `null` form is the better failure — a caller can branch on it, where `'milestone'`
> was plausible-looking garbage that flowed into output undetected. The wrong-source derivation
> itself is unchanged across all three versions.
>
> **Note on #3017**
> #3017 (closed 2026-08-06, "any state.* write silently flips STATE.md milestone + rewrites
> progress with pass-all counts when getMilestoneInfo mis-binds") targets a write-path mis-binding,
> not this read-path ROADMAP-scrape. The 2026-08-22 between-milestones reproduction confirms
> #3017's fix does **not** cover this path — the symptom is still present on 1.11.0. (This resolves
> an ambiguity noted in an earlier draft, which could not be settled without a between-milestones
> reproduction window.)
>
> **Impact**
> Low. Any workflow branching on `milestone_name` during the window between milestones receives
> `null` rather than the real name, so it fails visibly rather than silently. The fix is a one-line
> read-order change: prefer `STATE.md`'s `milestone_name`, fall back to the ROADMAP scrape.

### Durability of a local patch to `~/.claude/gsd-core/`

TOOL-02's own rationale states a local patch "is wiped by the next `/gsd-update` clean install."
On the installed 1.10.0 build that is only half true. The installed tree ships
`~/.claude/gsd-core/workflows/reapply-patches.md` and
`~/.claude/gsd-core/bin/verify-reapply-patches.cjs` — an installer hash-comparison plus
three-way-merge path that backs up modified GSD-managed files to `~/.claude/gsd-local-patches/`
and can restore them after an update. Neither `~/.claude/gsd-local-patches/` nor
`~/.claude/gsd-pristine/` currently exists, consistent with `detect-custom-files` reporting
`custom_count: 0` throughout this triage (no patch has been written yet). A local patch to
`audit.cjs` therefore survives an update **only if `/gsd-reapply-patches` is actually run after
the next `/gsd-update`** — this is a **conditional survival**, not "the patch survives" and not
"the patch is wiped." Plan 83-03 owns making that survival actually happen (e.g. by running or
documenting the `/gsd-reapply-patches` step), not this plan.
