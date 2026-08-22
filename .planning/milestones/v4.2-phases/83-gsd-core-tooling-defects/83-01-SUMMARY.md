---
phase: 83-gsd-core-tooling-defects
plan: 01
subsystem: tooling
tags: [gsd-core, upstream-triage, github-cli, audit-open, phase-locator]

requires:
  - phase: 83-gsd-core-tooling-defects (83-PRE-UPGRADE-REPRO.md)
    provides: before/after reproduction evidence for all three defects on 1.9.1 and 1.10.0
provides:
  - "83-TRIAGE.md — per-defect upstream evidence, routes, and a greppable Authorization Verdict gating plan 83-02"
  - "Confirmation that defect 1 (audit-open count cap) is the only defect authorized for a local patch"
  - "Confirmation that defects 2 and 3 have no capturable before-state on the installed build, so no patch is authorized for either"
affects: ["83-02", "83-03"]

actuals:
  tokens: 4864
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Upstream triage via gh search issues / gh issue view / gh pr view with recorded verbatim commands and hit counts, resolved by direct source inspection rather than date-adjacency inference"

key-files:
  created:
    - .planning/phases/83-gsd-core-tooling-defects/83-TRIAGE.md
  modified: []

key-decisions:
  - "Defect 1 (audit-open count cap): unreported upstream (zero hits for _remainder_count/remainder_count/audit-open counts); the one substantive audit-open hit (#3458) is a different, still-open defect (archived-phase scanning) confirmed absent from the installed audit.cjs by direct grep, not by date. Routed to file upstream + local patch (authorized, blocking complete-milestone's pre_close_artifact_audit)."
  - "Defect 2 (progress wrong milestone_name): #3017 closed 2026-08-06 concerns a write-path mis-bind; direct inspection of the installed getMilestoneInfo (roadmap-parser.cjs:417-474) shows the actual read-path defect is a ROADMAP.md scrape with a literal 'milestone' string fallback that never reads STATE.md's milestone_name frontmatter. No between-milestones window exists on this build (v4.2 active), so no before-state is capturable and no local patch is authorized."
  - "Defect 3 (init.phase-op archived phases): #2766/PR #2832 targeted audit-uat and closed without merging. Direct inspection shows the actual fix landed via #2855's shared findPhaseInternal archive-fallback seam. Confirmed resolving on phases 76 and 70. The 2026-08-03 phase_dir:null observation vs. today's resolving result on the same 1.9.1 VERSION string is recorded as an unexplained discrepancy, not adjudicated. No local patch authorized."
  - "Scope guard: plan 83-02 may modify exactly one file, ~/.claude/gsd-core/bin/lib/audit.cjs, limited to the todos count-derivation defect only — explicitly excluding the unrelated #3458 archived-phase scanning gap in the same file."
  - "Local-patch durability recorded as conditional, not automatic: reapply-patches.md/verify-reapply-patches.cjs exist on 1.10.0, but ~/.claude/gsd-local-patches/ does not yet, so survival past the next /gsd-update depends on /gsd-reapply-patches actually being run."

patterns-established:
  - "Adjacency trap resolution: when an upstream issue's close date sits near a release's publish date, resolve by direct inspection of the installed source (grep for the fix's seam, e.g. getArchivedPhaseDirs) rather than inferring the fix shipped from date proximity."

requirements-completed: [TOOL-02]

coverage:
  - id: D1
    description: "83-TRIAGE.md records all three defects with upstream evidence-backed routes and an explicit reproduces yes/no per row"
    requirement: "TOOL-02"
    verification:
      - kind: other
        ref: "grep -c '^| *[123] ' 83-TRIAGE.md == 3; grep 3458/3017/2766 present; grep -qi unexplained present"
        status: pass
    human_judgment: false
  - id: D2
    description: "Authorization Verdict names exactly one defect (defect 1) as LOCAL PATCH AUTHORIZED and the other two as NOT AUTHORIZED, with a scope guard limiting plan 83-02 to audit.cjs"
    requirement: "TOOL-02"
    verification:
      - kind: other
        ref: "grep -c 'LOCAL PATCH AUTHORIZED$' == 1; grep -c 'LOCAL PATCH NOT AUTHORIZED$' == 2; grep audit.cjs present"
        status: pass
    human_judgment: false
  - id: D3
    description: "Triage strictly precedes any patch — installed gsd-core tree unmodified throughout all three tasks"
    requirement: "TOOL-02"
    verification:
      - kind: other
        ref: "node ~/.claude/gsd-core/bin/gsd-tools.cjs detect-custom-files --config-dir ~/.claude reports custom_count: 0 (re-checked after every task)"
        status: pass
    human_judgment: false

duration: ~35min
completed: 2026-08-18
status: complete
---

# Phase 83 Plan 01: gsd-core Upstream Triage Summary

**All three gsd-core defects triaged against `open-gsd/gsd-core` with evidence-backed routes; only defect 1 (audit-open's `_remainder_count` count cap) is authorized for a local patch — defects 2 and 3 have no capturable before-state on the installed 1.10.0 build.**

## Performance

- **Duration:** ~35 min
- **Started:** 2026-08-18T12:08:45Z
- **Completed:** 2026-08-18T12:16:12Z
- **Tasks:** 3
- **Files modified:** 1 (created)

## Accomplishments

- Created `83-TRIAGE.md` with three defect rows (`#, defect, reproduces, upstream evidence, route`), three per-defect detail sections quoting verbatim `gh` commands and their hit counts, and a greppable `## Authorization Verdict`.
- Confirmed defect 1 (`audit-open` under-counting past 5) is unreported upstream and still reproduces identically to the pre-upgrade 1.9.1 evidence (9 on-disk todos vs. `counts.todos: 5`) — routed to file upstream and authorized for a local patch, scoped to `~/.claude/gsd-core/bin/lib/audit.cjs` only.
- Resolved the defect-2 adjacency trap (issue #3017 closed two days before 1.10.0 published) by direct inspection rather than date inference: the installed `getMilestoneInfo` reads the milestone name from a `ROADMAP.md` scrape with a `'milestone'` string fallback, not from `STATE.md`'s `milestone_name` field — a different code path than #3017 describes. No before-state exists while v4.2 is active, so no patch is authorized.
- Resolved defect 3 by direct inspection: `init.phase-op`'s archived-phase resolution now works via `findPhaseInternal`'s `#2855` archive-fallback seam, unrelated to the never-merged `#2766`/`#2832`. Recorded the 2026-08-03 `phase_dir: null` vs. today's resolving-correctly result on the same `1.9.1` VERSION string as an explicit, unexplained discrepancy rather than adjudicating either observation.

## Task Commits

Each task was committed atomically:

1. **Task 1: Triage defect 1 end-to-end and create 83-TRIAGE.md** - `f33a5ce` (docs)
2. **Task 2: Triage defects 2 and 3 and record their routes** - `fefd330` (docs)
3. **Task 3: Write the authorization verdict that gates plan 83-02** - `1319e17` (docs)

_Note: this plan wrote no code — the deliverable is exclusively the triage document._

## Files Created/Modified

- `.planning/phases/83-gsd-core-tooling-defects/83-TRIAGE.md` - Per-defect upstream triage record (326 lines): defect routes table, three detail sections with verbatim `gh` command evidence, and the Authorization Verdict block plan 83-02 asserts as its precondition.

## Decisions Made

- Defect 1 routed to **both** "file upstream" and "local patch" simultaneously (not treated as mutually exclusive) — it is unreported and also blocks `complete-milestone`'s `pre_close_artifact_audit`, which under TOOL-01 authorizes a local patch for a blocking, unfixed defect regardless of filing status.
- Defects 2 and 3 routed with explicit "no local patch" reasoning grounded in TOOL-01's before-fix/after-fix reproduction requirement: neither has a capturable before-state on the installed build (defect 2 needs a between-milestones window that does not currently exist; defect 3 does not reproduce at all, twice-confirmed).
- The 2026-08-03 vs. 2026-08-18 `init.phase-op` discrepancy on the same `1.9.1` VERSION string was deliberately left unresolved in the record — no snapshot exists to determine which observation was conditioned by something unrecorded, and the plan explicitly required stating the conflict rather than ruling for either side.
- The two open upstream actions (filing defect 1, filing-or-retesting defect 2) were recorded as pending an operator decision rather than decided or filed in this plan, per the plan's explicit prohibition on filing issues here.
- Local-patch durability was recorded as conditional on `/gsd-reapply-patches` actually running after the next `/gsd-update`, not as an unqualified "survives" or "is wiped" — `~/.claude/gsd-local-patches/` does not exist yet, consistent with `detect-custom-files` reporting `custom_count: 0` throughout.

## Deviations from Plan

None - plan executed exactly as written. Task 1 was run as `type="tracer"` per the plan; its automated `<verify>` was re-confirmed passing before proceeding to tasks 2 and 3 (no human-facing checkpoint content existed to present, and the plan's own frontmatter is `autonomous: true` with no checkpoint tasks anywhere in it, so execution proceeded without stopping — logged as `⚡ Tracer verified end-to-end — expanding`).

One in-flight correction, not a deviation from scope: the first draft of defect 2's and defect 3's "route" table cells used the phrase "no local patch," which literally contains the substring `local patch` and would have failed task 2's acceptance criterion requiring the route cell not contain that string. Reworded to "code untouched here" before committing task 2 — no scope or meaning change, purely a wording fix caught by re-running the acceptance check before commit.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 83-02 can proceed: its precondition (`83-TRIAGE.md` carries the literal `Authorization Verdict` string with defect 1 authorized and a scope guard naming `~/.claude/gsd-core/bin/lib/audit.cjs`) is satisfied.
- Plan 83-03 has two explicit, undecided upstream-filing inputs waiting on operator judgment: file defect 1 now (unreported), and either file defect 2's read-path root cause now or wait for the v4.2-close between-milestones window to re-test it live.
- The installed gsd-core tree remains fully unmodified — `detect-custom-files --config-dir ~/.claude` reports `custom_count: 0` — confirming TOOL-02's ordering requirement (triage strictly before any patch) was honored throughout.

---
*Phase: 83-gsd-core-tooling-defects*
*Completed: 2026-08-18*

## Self-Check: PASSED

- FOUND: `.planning/phases/83-gsd-core-tooling-defects/83-TRIAGE.md`
- FOUND: `.planning/phases/83-gsd-core-tooling-defects/83-01-SUMMARY.md`
- FOUND commit `f33a5ce` (Task 1)
- FOUND commit `fefd330` (Task 2)
- FOUND commit `1319e17` (Task 3)
- FOUND commit `d12543a` (SUMMARY)
- `detect-custom-files --config-dir ~/.claude` reports `custom_count: 0` — installed gsd-core tree unmodified throughout
