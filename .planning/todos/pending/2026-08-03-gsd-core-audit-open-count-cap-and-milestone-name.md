---
created: 2026-08-03T00:00:00.000Z
title: gsd-core defect 2 (milestone_name read path) — last one open; defects 1 and 3 fixed
  upstream in 1.12.0. Monitor only, not filed upstream.
area: tooling
resolves_phase: null  # deliberately unmapped — monitor-only
status: >-
  LATEST PROBE 2026-12-29 on gsd-core 1.26.0: defects 1 and 3 still fixed, defect 2 STILL PRESENT
  (sixteenth version probed; the per-version record is in CLAUDE.md). Earlier full write-up:
  UPDATED 2026-10-07 against gsd-core 1.16.0. **Defect 1 (audit-open count cap) remains FIXED
  UPSTREAM** — the 83-audit-count-sweep.sh regression check re-run on 1.16.0 passes 10/10
  (`executed 10/10 assertions, 0 failed`, `=== SWEEP PASSED ===`, exit 0). The local patch stays
  RETIRED and must not be reapplied. **Defect 3 (init.phase-op on an archived phase) remains
  FIXED** — re-probed on 1.16.0, `query init.phase-op 87` returns the real archive path with
  has_plans/plan_count/has_verification correct. **Defect 2 (milestone_name read path) is STILL
  PRESENT** — re-reproduced 2026-10-07 in a throwaway worktree at tag v5.8 (bf4feb81, no
  REQUIREMENTS.md, so the between-milestones state): `query progress` returned
  `milestone_name: null` while that checkout's STATE.md line 4 carried
  `milestone_name: Backups & Test Types`. getMilestoneInfo still reads only `milestone:` from
  STATE.md and scrapes ROADMAP.md for the name. **Eighth consecutive version** (1.9.1, 1.10.0,
  1.11.0, 1.12.0, 1.13.0, 1.14.0, 1.15.0, 1.16.0). NOT to be filed upstream — operator decision
  2026-08-22. This todo stays a standing monitor and closes when defect 2 is fixed upstream (or
  the project stops caring). The 1.12.0 stale-hooks statusline false positive stays RETIRED
  (fixed upstream in 1.13.0, #4092); the 1.16.0 installer printed no local-patches notice.
do_at: >-
  Recurring — after any /gsd-update, and at any time a milestone is closed. Defect 2 is ONLY
  reproducible when no milestone is active, but a throwaway worktree at a between-milestones tag
  (for example `git worktree add --detach "$(mktemp -d)/probe" v5.8`, which has no REQUIREMENTS.md)
  reproduces it at any time, so no milestone close is needed to test it. In that worktree run
  `node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress --project-dir <worktree>` and compare
  `milestone_name` against the checkout's STATE.md frontmatter by exact string equality. Verify
  against the installed tree, not the tracker — both defects have produced a false "looks fixed"
  signal once already. Also re-run
  `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`,
  which is now an upstream-regression check for defect 1 rather than a proof our patch is live.
files:

  - ~/.claude/gsd-core/bin/lib/roadmap-parser.cjs (global install, outside repo — getMilestoneInfo)

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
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
   `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-cjs-count-fix.patch`, verified to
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

**Route taken:**

Not reproducible on an active milestone — `83-TRIAGE.md`'s defect 2 detail section confirmed by
direct inspection that `getMilestoneInfo` (`~/.claude/gsd-core/bin/lib/roadmap-parser.cjs:417`)
still derives the name by scraping `ROADMAP.md` rather than reading `STATE.md`'s `milestone_name`
field, but no before-state is capturable while v4.2 is active, so TOOL-01's before-fix/after-fix
reproduction requirement cannot be satisfied and no local patch was authorized (Authorization
Verdict, `83-TRIAGE.md`). Route recorded: deferred per the operator's 2026-08-20 `file-none`
selection (`83-TRIAGE.md`'s resolved pending-upstream-actions section) rather than filed — the
draft issue body is preserved there, unfiled, for later copy-paste.

**The re-test owed at the v4.2 close was performed 2026-08-22 and it reproduced** — see
"Defect 2 — before-state captured 2026-08-22" at the end of this file for the captured
before-state, and note that the observed symptom on 1.11.0 is `null`, not the literal string
`'milestone'` described in this section. `83-TRIAGE.md`'s Draft 2 was amended with that evidence
on 2026-08-22. Nothing about this defect is window-bound any more.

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

**Route taken:**

Closed as not-reproducible on the installed build — confirmed twice, on 1.9.1 pre-upgrade and again
on 1.10.0 post-upgrade, across four archived phases each time (`83-PRE-UPGRADE-REPRO.md`,
`83-TRIAGE.md` defect 3 detail). `83-TRIAGE.md` traces the actual fix to a different, later change
(#2855's `listArchiveVersionDirs` seam consumed by `findPhaseInternal`'s archive fallback), not to
#2766/#2832 (closed without merging). TOOL-01 requires a before-fix reproduction to patch against;
none survives scrutiny here, so no local patch was made and none is owed. The 2026-08-03 `phase_dir:
null` observation from this section above is preserved as-is, not retracted — it conflicts,
unexplained, with the 2026-08-18 same-version (`VERSION: 1.9.1`) recheck that resolved correctly,
and `83-TRIAGE.md`'s "Unexplained discrepancy" subsection records that conflict for the historical
record rather than adjudicating it.

## Next step

Defects 1 and 3 are closed — see each section's `**Route taken:**` above. Defect 2 is the sole
remaining obligation this todo tracks: re-test `getMilestoneInfo`'s ROADMAP-scrape-with-
`'milestone'`-fallback behavior live during the v4.2-close between-milestones window (the only
state that reproduces it), then route from there per `83-TRIAGE.md`'s resolved pending-upstream-
actions section — file upstream if it still reproduces, since the exact symptom has no dedicated
open issue naming it (distinct from the closed #3017).

Defect 1's draft issue is preserved, unfiled, in `83-TRIAGE.md` — file it whenever convenient. The
local patch to `~/.claude/gsd-core/bin/lib/audit.cjs` already covers its operational impact on this
machine, so there is no time pressure, but the defect remains an unreported upstream obligation
until someone files it (operator decision, 2026-08-20, `file-none`).

## Related

- `.planning/todos/completed/2026-08-02-migrate-to-opengsd-gsd-core.md` — the migration that
  surfaced #1 and #2

- `.planning/milestones/v4.1-phases/76-match-events-timeline/76-VALIDATION.md` — written on the
  archive path per #3's workaround; its header records the same finding

- `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-TRIAGE.md` — defect routes, authorization
  verdict, and the resolved 2026-08-20 operator decision (`file-none`) with both draft issue bodies
  preserved for later filing

- `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-POST-FIX-REPRO.md` — before/after reproduction
  evidence for defect 1's local patch

- Memory: `gsd-core-migration-2026-08-03`

---

## Defect 2 — before-state captured 2026-08-22 (between-milestones window)

**It reproduces.** Captured in the window created by the v4.2 close, immediately after
`/gsd-complete-milestone` and before `/gsd-new-milestone` — the state Phase 83 could not reach.

```
$ grep -E "^milestone(_name)?:" .planning/STATE.md
milestone: v4.2
milestone_name: Debt Paydown, Ops Hardening & UX Fixes    # correct, and authoritative

$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress
"milestone_version": "v4.2",
"milestone_name": null                                     # WRONG — STATE.md has the real name
```

ROADMAP.md carries no `🚧` marker and no version-matching `##` heading at this point, so the
scrape finds nothing.

**Root cause unchanged on 1.11.0.** `getMilestoneInfo` (`bin/lib/roadmap-parser.cjs`) resolves
`ROADMAP.md`, takes only `stateVersion` from STATE.md, and derives the *name* from a ROADMAP
scrape. It never reads STATE.md's `milestone_name`, even though that field is populated and
correct. This is the read-path mis-binding upstream #3017 named; #3017 is CLOSED (2026-08-06) but
addressed the **write** path.

**Symptom changed, and it is milder than recorded.** The 2026-08-03 observation was the literal
string `'milestone'`. On 1.11.0 the fallback is `null`. That is an improvement — a null is an
honest failure a caller can branch on, where `'milestone'` was plausible-looking garbage that
would flow into output undetected. Worth saying explicitly in any upstream report: the dangerous
form of this bug appears to be gone; the wrong-source derivation is not.

**Impact reassessment:** lower than originally feared. Any workflow branching on `milestone_name`
during this window gets `null` rather than a wrong string, so it fails visibly. Still worth
filing — the fix is one line (read `milestone_name` from STATE.md before falling back to the
scrape) — but this is not urgent.

**Route:** the draft issue body in `.planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-TRIAGE.md`
should be amended with this evidence before filing; it currently describes the `'milestone'`
literal, which no longer matches observed behavior on 1.11.0.

## Defect 2 — re-reproduced 2026-09-07 on gsd-core 1.13.0 (v4.4-close window)

Fifth consecutive version. Captured in the between-milestones window created by the v4.4 close,
right after the 1.12.0 -> 1.13.0 upgrade and before `/gsd-new-milestone` ran:

```
$ grep -n "^milestone_name:" .planning/STATE.md
4:milestone_name: Stats Product Pass & Guard Right-Sizing    # correct, and authoritative

$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress
"milestone_version": "v4.4",
"milestone_name": null                                       # WRONG
```

Symptom is `null`, unchanged from the 1.11.0 and 1.12.0 observations — the milder, honest-failure
form, not the 2026-08-03 `'milestone'` literal. No 1.13.0 changelog entry touches
`roadmap-parser.cjs` or `getMilestoneInfo`; the root cause (deriving the *name* from a ROADMAP
scrape rather than reading STATE.md's populated `milestone_name` field) is unchanged.

### The open question from 2026-08-03 is ANSWERED: cosmetic, window-scoped

*"Verify after the next `/gsd-new-milestone`: if `milestone_name` is correct with an active
milestone, this is cosmetic and scoped to the between-milestones window."* That check had never
been run — the v4.2 and v4.3 windows both ended before anyone re-tested with an active milestone.
Run 2026-09-08 on 1.13.0, immediately after the v5.0 roadmap was committed:

```
$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress
"milestone_version": "v5.0",
"milestone_name": "Player-Facing Views, Stats Defaults & Matches Rework"   # CORRECT

$ grep -n "^milestone_name:" .planning/STATE.md
4:milestone_name: Player-Facing Views, Stats Defaults & Matches Rework      # matches
```

**Verdict: the defect is cosmetic and confined to the between-milestones window**, as the
2026-08-03 write-up hypothesized. Once `/gsd-new-milestone` writes a version-matching heading into
ROADMAP.md, `getMilestoneInfo`'s scrape finds it and returns the right name — it just never reads
STATE.md's `milestone_name` field, so it has nothing to fall back on when the scrape misses.

This **lowers the priority further** and supports the standing decision not to file: the failure
mode is a `null` (an honest, branchable failure) in a window that lasts minutes, on a one-developer
project. It does not affect real workflow decisions outside that window.

**Route unchanged:** not filed upstream, per the operator decision of 2026-08-22. Standing monitor.

---

**Note — corrected 2026-08-22.** This section originally claimed that appending to the todo
re-opens it in `audit-open`, on the theory that acknowledgement self-invalidates when an
artifact's observed state changes. **That is false for todos.** In `audit.cjs`, `scanTodos` calls
the shared predicate as
`isAuditItemAcknowledged(fm, { snapshotKey: 'status', currentValue: '', presenceOnly: true })`,
and `presenceOnly` is documented as "used only for `todos`, which has no natural status field to
snapshot — skips the snapshot comparison entirely: marker PRESENCE alone suppresses." The
scanner's own comment says it outright: "no snapshot to go stale, no self-invalidation on edit."

Self-invalidation is real for the *other* categories (`uat_gaps` and `context_questions` snapshot
more than status for exactly that reason) — it just does not apply here.

Verified empirically the same day: this file was edited twice on 2026-08-22 (the append, then the
paper-trail reconciliation) and `query audit-open --json` still reports `counts.todos: 0`, because
all 9 pending todos carry `audit_acknowledged` markers from the v4.2 close. **Practical
consequence:** editing a todo will not resurface it at the next milestone close — an acknowledged
todo stays suppressed until its `audit_acknowledged` marker is removed or the file leaves
`pending/`.
