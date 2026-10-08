---
created: 2026-10-05T00:00:00.000Z
title: Upgrade gsd-core 1.15.0 -> 1.16.0 and re-check the CLAUDE.md / memory claims it touches
area: tooling
severity: minor
resolves_phase: 118
status: >-
  CLOSED at Phase 118 (2026-10-07). gsd-core was upgraded from 1.15.0 to 1.16.0 (the installed
  version, no D-10 amendment) and the standing probes were re-run: the audit-count sweep passed
  10/10, init.phase-op 87 resolves the archived phase, all 33 manifest hooks match, and the
  installer printed no local-patches notice. Defect 2 (milestone_name null between milestones)
  is still present, now for the eighth version, so its monitor todo stays open. The
  gates.confirm_transition probe passed all three adopt criteria and the flag is set to false in
  config.json, which removes the phase-completion confirm prompt; the verify-work "marked
  complete" message is still unconditional, so the checkbox grep stays. Of the changelog and
  probe rows, 18 led to a CLAUDE.md edit or restamp (5 in Plan 01, 13 in Plan 02) and the
  gate-verb grep found zero scripted or documented uses that assume exit 0. Memory notes: 10
  entries changed (5 updated, 5 shrunk to a CLAUDE.md pointer, 0 retired). Evidence is in the
  phase SUMMARYs under phase directory 118-gsd-core-1-16-0-upgrade-notes-refresh.
files:
  - CLAUDE.md
---

## Problem

gsd-core 1.16.0 was released on 2026-10-05, and 1.15.0 is installed globally for Claude. `/gsd-update` was run on
2026-10-05 and **deliberately stopped at the confirmation step** by operator decision. The
upgrade should be a milestone phase, not an inline update. Several CLAUDE.md sections and memory
notes are workarounds for gsd-core behaviour, re-verified against 1.15.0 by source read. An
upgrade that changes that behaviour silently leaves them wrong or redundant.

1.16.0 changelog items that touch something this repo documents or works around:

- **Verification fingerprints v3 (#5095/#5103).** The report is left out of its own digest, and
  the phase's plans/summaries are always included. v1/v2 reports keep verifying as before. This
  touches the CLAUDE.md section "Verification fingerprints — never put REQUIREMENTS.md in
  covered_files" and the memory note on stale verification from REQUIREMENTS.md.
- **Verification status is a strict enum, and a stale report routes to re-verification
  (#5118/#5131).** `/gsd-verify-work` now runs the same regeneration step as execute-phase.
  Re-check the "stale routes to gsd-verifier" sentence in CLAUDE.md.
- **`gates.*` toggles now take effect (#4974/#5076).** `gates.confirm_transition` was a no-op
  before. This may give a config-level fix for the "Phase completion is NOT automatic" wall:
  `transition.md`'s interactive confirm under `mode: interactive`. Probe whether
  `gates.confirm_transition: false` lets `/gsd-verify-work` actually write the checkbox. If it
  does, that CLAUDE.md section (seven upgrades running) can shrink.
- **Gate verbs exit non-zero on a failing verdict (#5170/#5171).** `phase uat-passed`,
  `verify *` and others. Check whether any repo script or documented command relies on exit 0.
- **`audit-open` ignores the debugger's knowledge-base file (#4869/#5041).** The file is
  knowledge-base.md in the debug directory, which does not exist here yet. Re-read the
  `.planning/debug/` rows of the CLAUDE.md archive-policy table.
- **Local-day dates (#4905/#5043).** Quick-task rows and acknowledgements now use the local day,
  not UTC. The v5.8 close showed the UTC skew: quick task 261004-5ta was stamped 2026-10-05.
- **Roadmap and progress-state agreement (#5060/#5077, #4757/#5146, #4965/#5063).** Re-check
  the memory note on record-session / phase.complete corrupting phase progress.
- **Installer local-patches notice.** CLAUDE.md predicts the next update prints no
  local-patches notice, because the backup directory was deleted on 2026-09-27. Confirm it.

## Solution

Treat it as a phase: `/gsd-discuss-phase` -> plan -> execute, like Phase 107 (the GSD Core Notes
Refresh, archived under `.planning/milestones/v5.4-phases/`), which is the worked example.

1. Run `/gsd-update` (1.15.0 -> 1.16.0, or whatever is latest by then) and capture the
   installer output.
2. Re-run the standing regression checks named in CLAUDE.md:
   `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh`,
   the `init.phase-op 87` probe, the `milestone_name` (defect 2) probe, and the 33-hook manifest
   hash check.
3. For each bullet above, verify by source read or a throwaway-worktree probe. Then update,
   shrink or retire the matching CLAUDE.md section and memory note. Re-stamp the version claims
   ("re-verified against 1.16.0 on ...").
4. Do not add guards. These are docs-and-probe changes only (calibration rules 1 and 5).
5. Run the doc-link gate in a clean worktree, since CLAUDE.md is a live doc.
