---
phase: 83-gsd-core-tooling-defects
plan: 03
subsystem: tooling
tags: [gsd-core, audit-open, roadmap-parser, claude-md, upstream-triage]

requires:
  - phase: 83-gsd-core-tooling-defects/83-01
    provides: pre-upgrade reproduction evidence and the 1.9.1 → 1.10.0 upgrade itself
  - phase: 83-gsd-core-tooling-defects/83-02
    provides: the authorized local patch to ~/.claude/gsd-core/bin/lib/audit.cjs and its
      post-fix reproduction evidence
provides:
  - Per-defect route-taken record for all three gsd-core defects, closing out TOOL-01/TOOL-02
  - Operator's file-none decision recorded verbatim with date, in 83-TRIAGE.md
  - Two draft upstream issue bodies preserved unfiled for later copy-paste filing
  - CLAUDE.md durability note explaining how the local audit.cjs patch survives (or is
    recovered from) a future /gsd-update
affects: [gsd-workflow-notes, future-gsd-update-runs, v4.2-close-between-milestones-window]

actuals:
  tokens: 4972
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Blocking checkpoint:decision before any one-way public action (GitHub issue filing)"
    - "Draft-and-defer: compose the full upstream issue body at decision time even when not
      filing, so a later filing is copy-paste rather than re-derivation"

key-files:
  created: []
  modified:
    - .planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md
    - CLAUDE.md
    - .planning/phases/83-gsd-core-tooling-defects/83-TRIAGE.md

key-decisions:
  - "Operator selected file-none (2026-08-20): no GitHub issue filed for either defect 1
    (audit-open count cap, unreported upstream) or defect 2 (milestone_name read path,
    not currently reproducible). Both drafted and deferred instead — no public artifact
    published, fully reversible, local patch already covers the operational impact."
  - "Todo kept in pending/, not moved to completed/ — its sole remaining obligation
    (defect 2 re-test) only becomes actionable at the v4.2-close between-milestones window."
  - "CLAUDE.md's durability note documents that detect-custom-files cannot detect this
    patch (manifest-known path, not a new file) and that saveLocalPatches' hash comparison
    is the real survival mechanism — correcting a wrong premise in 83-02-PLAN.md."

requirements-completed: [TOOL-01, TOOL-02]

coverage:
  - id: D1
    description: "Todo records, per defect, which route was taken (patched+deferred, deferred, closed-not-reproducible)"
    requirement: TOOL-02
    verification:
      - kind: other
        ref: "grep -c '^\\*\\*Route taken:\\*\\*$' on the todo file returns 3"
        status: pass
    human_judgment: false
  - id: D2
    description: "Operator's file-none decision recorded verbatim, dated, with both draft issue bodies preserved for later filing"
    requirement: TOOL-02
    verification:
      - kind: other
        ref: "83-TRIAGE.md Pending upstream actions section + gh search issues --repo open-gsd/gsd-core --author jaimegag returned []"
        status: pass
    human_judgment: false
  - id: D3
    description: "CLAUDE.md durability note on the local audit.cjs patch, matching surrounding voice"
    requirement: TOOL-01
    verification:
      - kind: other
        ref: "grep -q for reapply-patches / 83-audit-cjs-count-fix.patch / 83-audit-count-sweep.sh in CLAUDE.md, all pass"
        status: pass
      - kind: other
        ref: "bash .planning/phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh exits 0"
        status: pass
    human_judgment: false

duration: 15min
completed: 2026-08-20
status: complete
---

# Phase 83 Plan 3: Close Out gsd-core Tooling Defects Summary

**Operator selected `file-none` at the blocking checkpoint (2026-08-20): both remaining upstream defects were deferred rather than filed, recorded verbatim in `83-TRIAGE.md` with draft issue bodies preserved, and CLAUDE.md gained a durability note explaining how the Phase 83-02 `audit.cjs` patch survives (or is recovered from) a future `/gsd-update`.**

## Performance

- **Duration:** ~15 min (continuation agent, task 3 only)
- **Started:** 2026-08-20 (continuation from task 2 checkpoint)
- **Completed:** 2026-08-20
- **Tasks:** 3/3 (task 1 committed earlier, task 2 was the blocking checkpoint resolved by the operator, task 3 executed and committed here)
- **Files modified:** 3 (this task) — todo, CLAUDE.md, 83-TRIAGE.md

## Accomplishments

- Recorded the operator's `file-none` selection verbatim, dated 2026-08-20, in `83-TRIAGE.md`, replacing the stale "awaiting operator decision" placeholder.
- Composed and preserved both draft upstream issue bodies (defect 1's `audit-open` count cap, defect 2's `getMilestoneInfo` read-path) in `83-TRIAGE.md` — unfiled, ready for later copy-paste.
- Closed defect 3 (`init.phase-op` archived phases) in the todo with its route taken: not-reproducible on the installed build, the 2026-08-03 `phase_dir: null` observation preserved as an unexplained discrepancy rather than retracted.
- Closed defect 2's route as deferred pending the v4.2-close re-test, and rewrote the todo's frontmatter so `title`/`do_at` describe only that remaining obligation — the todo stays in `todos/pending/`, not moved to `completed/`.
- Added a CLAUDE.md durability subsection documenting the local `audit.cjs` patch: `detect-custom-files` cannot detect it (manifest-known path, not a new file), the real survival mechanism is the installer's `saveLocalPatches` hash comparison, and the recovery diff plus the sweep script are the fallback.
- Verified no `gh issue create` was run and no issue authored by `jaimegag` exists on `open-gsd/gsd-core` (`gh search issues --author jaimegag` returned `[]`).
- Re-ran `83-audit-count-sweep.sh` — all 10 assertions pass, confirming the patch is undisturbed at the end of the phase.

## Task Commits

Each task was committed atomically:

1. **Task 1: Record defect 1's route end-to-end in the source todo** — `125b198` (docs)
2. **Task 2: Operator decision — file upstream, or defer** — resolved at checkpoint, no commit (decision: `file-none`, 2026-08-20)
3. **Task 3: Execute the filing decision and finish the phase record** — `67f79b8` (docs)

_This plan carried no `frontend/`/`backend/` changes, so the CLAUDE.md frontend/backend test gates do not apply._

## Files Created/Modified

- `.planning/phases/83-gsd-core-tooling-defects/83-TRIAGE.md` — resolved the pending-upstream-actions list with the verbatim operator selection and both composed draft issue bodies (defect 1 and defect 2), each matching the plan's content allowlist (no repo paths, no todo filenames, no team/player/match data).
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — rewrote frontmatter (`title`/`do_at` now describe only the defect 2 v4.2-close re-test; added a `status` line noting defects 1 and 3 closed 2026-08-20); appended `**Route taken:**` subsections to sections 2 and 3 (three total across the file, one per defect); refreshed the stale "Next step" and "Related" sections to reflect the closed/deferred state instead of the original "file all three" plan. Section 3's zsh `nomatch` workaround paragraph and its `find`-based command are unchanged. File remains in `todos/pending/`.
- `CLAUDE.md` — added a new subsection under "Claude Code / GSD Setup", immediately after "Phase completion is NOT automatic", naming: the patched file path (`~/.claude/gsd-core/bin/lib/audit.cjs`), the `/gsd-reapply-patches` requirement after `/gsd-update`, the `detect-custom-files` check (and why it reports `custom_count: 0` regardless — manifest-known path vs. new file), the recovery diff path, and the sweep script path.

## Decisions Made

- **`file-none`** — the operator declined to file either defect upstream now. Rationale (recorded verbatim in `83-TRIAGE.md`): no public artifact published, fully reversible, and the local patch already resolves defect 1's operational impact. Accepted cost: a reproducible, unreported upstream defect (defect 1) stays unreported until someone files it later — the drafted body is preserved specifically so that filing is low-friction whenever it happens.
- **Both draft issue bodies live in `83-TRIAGE.md`**, not a separate file — the plan named no other home for them, and `83-TRIAGE.md` is already the authoritative record of the defect routes and the authorization verdict, so co-locating the drafts with the decision that deferred them keeps the trail in one place.
- **Todo stays in `pending/`**, per the plan's `<todo_disposition_decision>` — a plan that leaves a live obligation (the defect 2 re-test) has to keep tracking it somewhere, and `pending/` with a rewritten `do_at` is that place.

## Deviations from Plan

**None — plan executed exactly as written**, with one clarification: because the operator's selection was `file-none` rather than `file-defect-1-only`/`file-both`, no `gh issue create` command was ever run. The plan's task 3 action explicitly anticipates this branch ("If the selection is `file-none`, record the deferral with its reason instead and skip filing"), so this is the plan's designed path, not a deviation.

## Issues Encountered

None. The only substantive judgment call was composing the two draft issue bodies from scratch (they were referenced as "already composed and reviewed" in the checkpoint hand-off but not passed through in the continuation context) — done by re-deriving them from `83-TRIAGE.md`'s existing defect-1 and defect-2 detail sections, respecting the plan's content allowlist (six placeholder `.md` files, the observed `counts` object, function-name-plus-line-number code references, no repository paths or todo filenames).

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

Phase 83 is fully closed out: TOOL-01 (local patch, verified) and TOOL-02 (per-defect route recorded) are both satisfied end to end. The only open thread is the defect 2 re-test, tracked by the todo's `do_at` at the v4.2-close between-milestones window — no action needed until then. A future session running `/gsd-update` should read CLAUDE.md's new durability subsection and run `/gsd-reapply-patches` immediately afterward, then re-run `83-audit-count-sweep.sh` to confirm.

---
*Phase: 83-gsd-core-tooling-defects*
*Completed: 2026-08-20*

## Self-Check: PASSED

All claimed files exist on disk (`83-03-SUMMARY.md`, `83-TRIAGE.md`, the todo, `CLAUDE.md`) and all
claimed commits (`125b198`, `67f79b8`, `d9e2d12`) are present in `git log --oneline --all`.
