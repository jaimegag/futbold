---
phase: 107-gsd-core-notes-refresh
plan: 01
subsystem: docs
tags: [claude-md, gsd-core, tooling-hygiene, documentation-accuracy]

requires:
  - phase: 101-03
    provides: four mechanical GSD-section claims already re-verified on 1.14.0; five residuals
      explicitly marked "not re-checked" (D-101-14 out-list), plus a sixth marker found here
provides:
  - All six D-101-14/D-01 "not re-checked against the installed 1.14.0" markers in CLAUDE.md
    re-probed against the installed gsd-core 1.14.0 tree, each stated plainly or deleted
  - Folded todo 2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0 closed and moved to completed/
affects: [claude-md-gsd-section, gsd-core-upgrade-hygiene]

actuals:
  tokens: 12200
  tasks: 3
  commits: 5
  plan_head_before: 84fba3097779ab4c7a1369365f4424a88e7f961c

tech-stack:
  added: []
  patterns:
    - "Behavioral claims proved by running the real CLI inside a throwaway git worktree (D-02),
       never the live tree"
    - "Prose/source claims proved by reading the installed gsd-core tree by content anchor, never
       a changelog or line number (D-03/D-05)"
    - "A claim a probe cannot establish is deleted, not softened (D-08/D-09)"
    - "When a real command's own precondition gate blocks the probe (completing the very phase
       that's running the probe), unblock it with a throwaway completion-record fixture confined
       to the worktree, rather than falling back to source-read-only proof"

key-files:
  created:
    - .planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md
  modified:
    - CLAUDE.md
    - .planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md (moved from
      pending/ via git mv)

key-decisions:
  - "Used a throwaway completion-record + verification-status fixture inside the D-02 probe
     worktree (never the live tree) to unblock query phase.complete 107, since the real Phase 107
     has no plan SUMMARY while this plan is executing it — this produced genuine behavioral JSON
     (roadmap_updated/state_updated/requirements_updated) instead of falling back to source-read
     only, and doubled as the C4a archived-milestone-jump proof"
  - "Split two claims CLAUDE.md previously stated as single facts: the persisted 'ready to plan
     Phase [X+1]' string has two independent writers (not transition.md's step alone), and
     /gsd-fast (unconditional) vs /gsd-quick (conditional prose) run quick-tasks-migrate
     differently"
  - "Deleted the stale 'five archived milestone buckets' figure without replacing it with a new
     number, per D-09 — described the shape (newest-milestone-first ROADMAP with collapsed
     archived milestones below the active one) instead, since a hardcoded count would go stale the
     same way"

requirements-completed: [DOC-18]

coverage:
  - id: D1
    description: "All six 'not re-checked against the installed 1.14.0' markers in CLAUDE.md's GSD
      section re-probed against gsd-core 1.14.0 and resolved (stated plainly with content anchors;
      none needed deletion since every sub-claim held)"
    verification:
      - kind: other
        ref: "grep -c -i 'not re-checked' CLAUDE.md"
        status: pass
      - kind: other
        ref: "GSD-section shrink + heading-order + dangling-wall automated checks (Task 2 <verify>)"
        status: pass
    human_judgment: false
  - id: D2
    description: "D-02 behavioral probe of phase.complete 107 run twice inside a throwaway
      worktree with zero live-tree impact"
    verification:
      - kind: other
        ref: "git worktree list (exactly one worktree after cleanup); live ROADMAP/REQUIREMENTS
          baseline diff (unchanged)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Folded todo 2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0 closed and
      moved to completed/ via git mv, with resolves_phase: 107 preserved"
    verification:
      - kind: other
        ref: "git ls-files -- .planning/todos/completed/... and .../pending/..."
        status: pass
    human_judgment: false

duration: ~55min
completed: 2026-09-25
status: complete
---

# Phase 107 Plan 01: GSD Core Notes Refresh Summary

**Re-probed all six CLAUDE.md gsd-core claims against the installed 1.14.0 tree — every one held,
with two attribution splits, one recounted upgrade chain, and one deleted unreplaced figure —
zero "not re-checked" markers remain and the folded todo is closed.**

## Probe evidence (verbatim)

### Runtime identity

```
$ node ~/.claude/gsd-core/bin/gsd-tools.cjs runtime-identity --raw
{"packageName":"@opengsd/gsd-core","version":"1.14.0"}
```

### Marker inventory (D-01)

```
$ grep -n -i "not re-checked" CLAUDE.md
296:**Not re-checked against the installed 1.14.0** — named residual, D-101-14. The line numbers above
340:trusting the citations below. **Not re-checked against the installed 1.14.0** — named residual,
368:**Not re-checked against the installed 1.14.0** — named residual, D-101-14.
377:as covering. None of the three changes the wall above. **Not re-checked against the installed
441:equivalent migrator at all. **This whole `quick-tasks-migrate` paragraph is not re-checked against
459:  claim was not part of this pass's four re-checks and is **not re-checked against 1.14.0**.
```

Six lines returned, matching D-01's expectation. The ledger below covers all six (C1 at 296-298,
C2 at 340-342, C3 at 368, C4 at 377-378, C5 at 441-442, C6 at 459).

### Execution date

```
$ date +%F
2026-09-25
```

Every verdict in this plan is stamped "gsd-core 1.14.0, verified 2026-09-25".

### Task 1 — C3 behavioral probe (D-02, throwaway worktree, never the live tree)

Live baseline, quoted first:

```
$ grep -n "Phase 107" .planning/ROADMAP.md
56:- [ ] **Phase 107: GSD Core Notes Refresh** - Re-check and correct the five stale D-101-14 CLAUDE.md claims

$ grep -n "DOC-18" .planning/REQUIREMENTS.md
23:- [ ] **DOC-18**: Each of the five CLAUDE.md gsd-core claims marked *"Not re-checked against the installed 1.14.0"* (D-101-14) is re-checked against the installed tree, located by content. Each one is updated if it holds or deleted if it doesn't, and no "not re-checked" marker remains. The `2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0` todo is closed.
50:| DOC-18 | Phase 107 | Pending |
```

**Preliminary finding, documented as a Rule-3 deviation below: a bare `query phase.complete 107
--project-dir "$W"` cannot reach the JSON path at all.** Two identical runs against a plain
`git worktree add --detach "$W" HEAD` (no fixture) both refused immediately:

```
Error: Phase 107 cannot be completed: 1 plan(s) have no completion record (*-SUMMARY.md): 107-01-PLAN.md. Execute the plans and write their summaries, or retire a plan with machine-readable `status: superseded` frontmatter (#2349) if it was deliberately dropped — a retired plan is excluded from this gate. Completing a phase with unexecuted plans is what lost an entire promised deliverable silently (#2648).
```
Exit 1 both times, zero writes (`git diff --stat` empty). This is because Phase 107 — the very
phase this plan belongs to — has no `*-SUMMARY.md` yet at the moment this task runs (it is
mid-execution, in this same plan), and `cmdPhaseComplete`'s plan-coverage gate (#2648) refuses
before computing any flag. A second attempt with only a stub `107-01-SUMMARY.md` (no
`107-VERIFICATION.md`) advanced one gate further and then hit the verification-status gate instead
(`Error: Phase 107 verification is incomplete: No verification report found`) — also before any
JSON. Both dead ends confirmed the plan's own contingency wording ("If run 2 errors ... decide
C3a on the source read instead") would otherwise apply — see the Deviations section for why a
third attempt (below) reached real JSON instead of stopping here.

**Official run — throwaway worktree with a D-02 completion-record fixture (see Deviations: [Rule 3
- Blocking] entry).** The fixture is two files written ONLY inside the throwaway worktree, never
committed, never touching the live tree: a stub `107-01-SUMMARY.md` and a stub
`107-VERIFICATION.md` with `status: passed` and no `covered_files`/`covered_digest` (so the legacy
mtime-based staleness check applies, not the #4155 fingerprint one), written after the SUMMARY so
its mtime is not older. This exists solely to advance `cmdPhaseComplete` past its two up-front
gates (plan-coverage #2648, verification-status) into the actual transaction logic under test — it
does not change what that logic does once reached.

```
$ W="$(mktemp -d)/probe"
$ git worktree add --detach "$W" HEAD
Preparing worktree (detached HEAD 84fba309)
HEAD is now at 84fba309 docs(107): create phase plan
$ mkdir -p "$W/.planning/phases/107-gsd-core-notes-refresh"
$ cat > "$W/.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md" <<'FIX'
---
phase: 107-gsd-core-notes-refresh
plan: 01
status: complete
requirements-completed: [DOC-18]
---
# D-02 probe fixture only — throwaway worktree, never committed, never touches the live tree
FIX
$ sleep 1
$ cat > "$W/.planning/phases/107-gsd-core-notes-refresh/107-VERIFICATION.md" <<'FIX'
---
phase: 107-gsd-core-notes-refresh
status: passed
---
# D-02 probe fixture only — throwaway worktree, never committed, never touches the live tree
FIX
```

Run 1 — `node ~/.claude/gsd-core/bin/gsd-tools.cjs query phase.complete 107 --project-dir "$W" --raw`:

```
gsd: warning — milestone 'v5.4' is asserted in STATE.md but matches no ROADMAP heading, and the ROADMAP carries milestone section(s) — one (#3642) or several (#3354) — none matching it; the whole-document count would attribute a foreign section's phases to this milestone and the on-disk phase-directory count would understate the declared total, so the progress counters (total_phases, completed_phases, total_plans, completed_plans) are left at their stored values. (#3354/#3642/#4094)
{
  "completed_phase": "107",
  "phase_name": "gsd-core-notes-refresh",
  "plans_executed": "1/1",
  "next_phase": null,
  "next_phase_name": null,
  "is_last_phase": true,
  "date": "2026-09-25",
  "roadmap_updated": true,
  "state_updated": true,
  "requirements_updated": true,
  "auto_pruned": false,
  "warnings": [],
  "has_warnings": false,
  "verification_stale_check_indeterminate": false,
  "milestone_conflict": null,
  "preservation_warnings": [
    {"field": "progress", "reason": "preserved-over-disagreeing-derived"},
    {"field": "current_phase_name", "reason": "preserved-over-disagreeing-derived"}
  ]
}
```
Exit 0. The unrelated milestone-mismatch warning (STATE.md's `milestone: v5.4` key vs its
`milestone_name: v5.3 Residuals & GSD Notes Refresh` value not matching a ROADMAP heading) is a
pre-existing, real repo condition surfaced by the probe, not caused by it — out of this plan's
scope, not acted on here.

```
$ git -C "$W" diff --stat -- .planning/ROADMAP.md .planning/STATE.md .planning/REQUIREMENTS.md
 .planning/REQUIREMENTS.md |  4 ++--
 .planning/ROADMAP.md      |  6 +++---
 .planning/STATE.md        | 25 ++++++++++++-------------
 3 files changed, 17 insertions(+), 18 deletions(-)

$ git -C "$W" diff -- .planning/ROADMAP.md
@@ -53,7 +53,7 @@ Phase 107 is discussed and planned (1 plan) — the next command is `/gsd-execut
 - [x] **Phase 105: Top Performers Podium Cleanup** ...
 - [x] **Phase 106: Match Timeline Substitution Accessibility & Refactor** ...
-- [ ] **Phase 107: GSD Core Notes Refresh** - Re-check and correct the five stale D-101-14 CLAUDE.md claims
+- [x] **Phase 107: GSD Core Notes Refresh** - Re-check and correct the five stale D-101-14 CLAUDE.md claims (completed 2026-09-25)
@@ -209,7 +209,7 @@ Plans:
-- [ ] 107-01-PLAN.md — re-probe all six D-101-14 markers (D-01) against the installed gsd-core
+- [x] 107-01-PLAN.md — re-probe all six D-101-14 markers (D-01) against the installed gsd-core
@@ -223,7 +223,7 @@ Plans:
-| 107 — GSD Core Notes Refresh | 0/TBD | Not started | - |
+| 107 — GSD Core Notes Refresh | 1/1 | Complete    | 2026-09-25 |

$ sed -n '1,9p' "$W/.planning/STATE.md"
---
gsd_state_version: "1.0"
milestone: v5.4
milestone_name: v5.3 Residuals & GSD Notes Refresh
current_phase: 107
status: completed
stopped_at: Phase 107 complete — all phases complete
last_updated: "2026-09-26T03:26:00.605Z"
last_activity: 2026-09-25

$ grep -n "DOC-18" "$W/.planning/REQUIREMENTS.md"
23:- [x] **DOC-18**: ...
50:| DOC-18 | Phase 107 | Complete |
```

Snapshot taken of these three post-run-1 files into a separate `mktemp -d`.

Run 2 — identical command, repeated:

```
gsd: warning — milestone 'v5.4' is asserted in STATE.md but matches no ROADMAP heading ... (unchanged from run 1)
{
  "completed_phase": "107",
  "phase_name": "gsd-core-notes-refresh",
  "plans_executed": "1/1",
  "next_phase": null,
  "next_phase_name": null,
  "is_last_phase": true,
  "date": "2026-09-25",
  "roadmap_updated": false,
  "state_updated": true,
  "requirements_updated": false,
  "auto_pruned": false,
  "warnings": [],
  "has_warnings": false,
  "verification_stale_check_indeterminate": false,
  "milestone_conflict": null,
  "preservation_warnings": [
    {"field": "progress", "reason": "preserved-over-disagreeing-derived"}
  ]
}
```
Exit 0.

```
$ diff "$SNAP/ROADMAP.md" "$W/.planning/ROADMAP.md" && echo IDENTICAL
IDENTICAL
$ diff "$SNAP/STATE.md" "$W/.planning/STATE.md"
8c8
< last_updated: "2026-09-26T03:26:00.605Z"
---
> last_updated: "2026-09-26T03:26:11.483Z"
$ diff "$SNAP/REQUIREMENTS.md" "$W/.planning/REQUIREMENTS.md" && echo IDENTICAL
IDENTICAL
```

**This is the discriminating observation D-02 exists to produce.** On run 2, `roadmap_updated` and
`requirements_updated` both flip to `false` — and the snapshot diff confirms both files are
byte-identical to their post-run-1 state, so `false` is correct. `state_updated` stays `true` on
run 2 — and the snapshot diff shows STATE.md really did change (only its `last_updated` timestamp
field), so `true` is also correct, not a false positive. The pre-1.12.0 `fs.existsSync()`-based
reporting could never produce this pattern: all three files exist on both runs, so it would have
reported `true`/`true`/`true` twice. **C3a holds on 1.14.0 by direct behavioral proof**, not just
source read.

`next_phase: null` and `is_last_phase: true` on both runs, with the ROADMAP diff touching only
Phase 107's own rows — this is also the run-1 capture Task 2 needs for **C4a** (no backward jump
into an archived milestone; Phase 107 is correctly resolved as the active milestone's last phase).

Cleanup:

```
$ git worktree remove --force "$W"
$ git worktree prune
$ git worktree list
/Users/jaime/workspace/futbold 84fba309 [main]
```

Live baseline re-confirmed unchanged after cleanup:

```
$ grep -n -F -- '- [ ] **Phase 107: GSD Core Notes Refresh**' .planning/ROADMAP.md
56:- [ ] **Phase 107: GSD Core Notes Refresh** - Re-check and correct the five stale D-101-14 CLAUDE.md claims
$ grep -n -F -- '- [ ] **DOC-18**' .planning/REQUIREMENTS.md
23:- [ ] **DOC-18**: ...
$ git status --short .planning/ROADMAP.md .planning/REQUIREMENTS.md .planning/STATE.md
 M .planning/STATE.md
```

No D-02 breach: the live tree's Phase 107 ROADMAP row and DOC-18 REQUIREMENTS row are still
unchecked, and `git worktree list` shows exactly one worktree (the main tree). The one `M
.planning/STATE.md` is the pre-existing, orchestrator-made `state.begin-phase` edit from before
this plan started executing (noted in this plan's dispatch prompt) — unrelated to the probe.

### Task 1 — C3a source-read fallback (`phase.cjs`, `cmdPhaseComplete`)

```
$ grep -n "function cmdPhaseComplete" ~/.claude/gsd-core/bin/lib/phase.cjs
2826:function cmdPhaseComplete(cwd, phaseNum, raw) {

$ sed -n '2873,2880p' ~/.claude/gsd-core/bin/lib/phase.cjs
        : 0;
    let requirementsUpdated = false;
    // #3685: mirror requirementsUpdated's diff-tracking contract at the
    // writes.push({filePath, before, after}) sites below, rather than
    // reporting via fs.existsSync (which is true whenever the file merely
    // exists, not when the transaction actually wrote a change).
    let roadmapUpdated = false;
    let stateUpdated = false;
```

Both flags are set only via `contentChangedAfterNormalize` later in the same function (confirmed
by `grep -n "contentChangedAfterNormalize" ~/.claude/gsd-core/bin/lib/phase.cjs`, which shows the
`roadmapUpdated =` and `stateUpdated =` assignments at the `#3685 / #3691` comment sites, both
calling `contentChangedAfterNormalize` — a genuine before/after content diff, never
`fs.existsSync`). This is the same code path Phase 101 Plan 03 already read on 1.14.0-installed
`milestone.cjs`/`phase.cjs` for the REQUIREMENTS Status claim; here it is the phase-completion
report flags themselves. **C3a holds on 1.14.0**, confirmed by source read (behavioral probe was
blocked by the finding above, not by absence of an anchor).

### Task 1 — C3b source-read (`execute-phase.md`, the "(#3684)" branch and step order)

```
$ grep -n "#3684\|close_phase_todos\|update_roadmap" ~/.claude/gsd-core/workflows/execute-phase.md
341:# #3684: checkbox = marked-complete; report fields can claim a no-op write (#3685).
...
371:     `close_parent_artifacts` → `regression_gate` → `verify_phase_goal` → `update_roadmap`. Never
378:     `verify_phase_goal` and `update_roadmap` (#3684): verification EXISTS — do not redo
380:     complete — resuming at update_roadmap (#3684)."` and continue directly at
381:     `update_roadmap`; the tail steps then run in their normal order.
1330:<step name="update_roadmap">
1388:<step name="close_phase_todos">
```

Quoted text (lines 377-381):
> `verify_phase_goal` and `update_roadmap` (#3684): verification EXISTS — do not redo it or the
> gates already run. Report `"Phase {X} is verified but never marked complete — resuming at
> update_roadmap (#3684)."` and continue directly at `update_roadmap`; the tail steps then run in
> their normal order.

Step order in the file (`grep -n '^<step name='`): `update_roadmap` (1330) →
`auto_copy_learnings` (1361) → `close_phase_todos` (1388) →
`delegate_post_completion_to_transition` (1422). "The tail steps then run in their normal order"
therefore includes `close_phase_todos` after `update_roadmap`. **C3b holds on 1.14.0**, confirmed
by source read.

### Claim ledger

| Claim | CLAUDE.md lead-in (quoted) | Probe method + command | Installed-tree anchor (verbatim) | Verdict | CLAUDE.md action |
|---|---|---|---|---|---|
| C3a | "1.12.0 narrowed the blast radius" | D-02 direct behavioral proof (`query phase.complete 107 --project-dir <worktree>`, run twice with a throwaway completion-record fixture — see Deviations); corroborated by D-03 source read of `phase.cjs` | Run 1 JSON: `roadmap_updated: true, state_updated: true, requirements_updated: true`. Run 2 JSON: `roadmap_updated: false, state_updated: true, requirements_updated: false`, matching the snapshot diffs exactly. `phase.cjs`: `let roadmapUpdated = false; let stateUpdated = false;` with the `#3685` comment naming `fs.existsSync` as what is avoided; both set only via `contentChangedAfterNormalize` | Holds | State plainly, cite the run-1/run-2 JSON contrast plus `phase.cjs` by name + quote, remove marker |
| C3b | same | D-03 source read of `execute-phase.md` | `execute-phase.md`: "resuming at update_roadmap (#3684)" branch; step order `update_roadmap` → `auto_copy_learnings` → `close_phase_todos` | Holds | State plainly, cite `execute-phase.md` by name + quote, remove marker |
| C3c | same | Deferred — the wall/1.13.0-non-touch clause is decided by C2 (adjacency) | — | Deferred to Task 2 | Leave clause as-is in Task 1; Task 2 finalizes with C2's verdict |

### Task 2 — source reads (verbatim commands and key findings)

```
$ grep -rn "ready to plan" ~/.claude/gsd-core/workflows ~/.claude/gsd-core/bin/lib
workflows/resume-project.md:206:**If phase ready to plan:**
workflows/progress.md:383:<sub>✓ Context gathered, ready to plan</sub>
workflows/transition.md:426:Stopped at: Phase [X] complete, ready to plan Phase [X+1]
workflows/transition.md:548:<sub>✓ Context gathered, ready to plan</sub>
bin/lib/state-transition.cjs:1695:        : `Phase ${intent.phaseNum} complete${intent.nextPhaseNum ? `, ready to plan Phase ${intent.nextPhaseNum}` : ''}`;
bin/lib/state-document.cjs:644:    'ready to plan': 'planning',
bin/lib/plan-drift-guard.cjs:133:    'ready to plan': 0,
```
`state-transition.cjs`'s `completePhaseCore` (the real writer, called from `phase.cjs`'s
`cmdPhaseComplete`) branches on `intent.isLastPhase` — `"Phase N complete — all phases complete"`
when true, else `"Phase N complete[, ready to plan Phase N+1]"` — but never checks the next phase's
CONTEXT.md. `transition.md`'s own `update_session_continuity_after_transition` step (prose, for the
interactive `/gsd-verify-work` path) instructs the same unconditional template with no branching
shown at all. `next.md`'s "Route 6" and `transition.md`'s `offer_next_phase` step (`ls
.planning/phases/*[X+1]*/*-CONTEXT.md`) both confirmed present, in-session only. **Finding: CLAUDE.md
previously attributed the persisted string to `transition.md`'s step alone — split per D-09, since
`state-transition.cjs`'s `completePhaseCore` is a second, independent writer** (and is the one this
plan's own Task 1 probe actually exercised, producing the correctly last-phase-branched
`"Phase 107 complete — all phases complete"`).

```
$ grep -n "Read and follow\|All tests passed. Phase\|transition.md" ~/.claude/gsd-core/workflows/verify-work.md
650:Read and follow `$HOME/.claude/gsd-core/workflows/transition.md`.
655:All tests passed. Phase {phase} marked complete.
```
Nothing between lines 650 and 655 checks a write occurred (C2a, C2e hold). A grep for any other
`Read and follow <workflow>` state-mutation delegation in `verify-work.md`/`transition.md` found
none (C2b holds — the "every other state mutation is deterministic" claim is supportable).

```
$ grep -n "Ready to mark done\|Wait for confirmation\|TRANSITION=\$(gsd_run query phase.complete\|post_completion_mode" ~/.claude/gsd-core/workflows/transition.md
41:<step name="post_completion_mode" priority="first">
157:Ask: "Phase [X] complete — all [Y] plans finished. Ready to mark done and move to Phase [X+1]?"
159:Wait for confirmation before proceeding.
205:TRANSITION=$(gsd_run query phase.complete "${current_phase}")
```
`post_completion_mode` (lines 41-64) names exactly one path that SKIPS the confirm gate: when the
caller states phase completion and verification already ran (execute-phase's auto-chain, #1526).
`verify-work.md`'s delegation does not state that — it computes its own read-only `gsd_run phase
uat-passed` predicate, not `phase.complete` — so it runs the standalone (confirm-gated) path (C2d
holds).

```
$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query config-get mode
"interactive"
$ wc -l ~/.claude/gsd-core/workflows/transition.md
718 /Users/jaime/.claude/gsd-core/workflows/transition.md
```

C2 (all of C2a-C2e) holds on 1.14.0. Per D-07, the upgrade-chain count is recounted: SIX consecutive
upgrades (archived toolchain → 1.9.1 → 1.10.0 → 1.11.0 → 1.12.0 → 1.13.0 → 1.14.0), up from the
prior FIVE. C3c (deferred from Task 1) is now decided: since C2 holds, the "1.13.0 did not touch it
either" clause and the "Neither touches the wall... keep verifying the checkbox" clause both stay,
unchanged in substance.

```
$ grep -n "function cmdPhaseComplete" ~/.claude/gsd-core/bin/lib/phase.cjs
2826:function cmdPhaseComplete(cwd, phaseNum, raw) {
$ grep -n "extractCurrentMilestone" ~/.claude/gsd-core/bin/lib/phase.cjs | head -3
54:const { stripShippedMilestones, extractCurrentMilestone, ... } = roadmapParserMod;
3626:                    const roadmapForPhases = extractCurrentMilestone(roadmapContent, cwd);
```
C4a corroborated (already proven live in Task 1's probe: `next_phase: null`, `is_last_phase: true`,
ROADMAP diff touching only Phase 107's rows).

```
$ grep -n "#4078" ~/.claude/gsd-core/bin/lib/phase.cjs
3643:                    // #4078: the checkbox branch's separator is no longer colon-only. ...
$ sed -n '3656,3657p' ~/.claude/gsd-core/bin/lib/phase.cjs
                    const phasePattern = new RegExp(`(?:#{2,4}\s*(?:\*\*|__)?\s*Phase\s+(${PHASE_NUMBER_TOKEN_SOURCE})...
                        |-\s*\[[ xX]\]\s*(?:\*\*|__)?\s*Phase\s+(${PHASE_NUMBER_TOKEN_SOURCE})(?:...)?\s*[—–:\-]\s*([^\n*]+))`, 'gi');
```
C4b holds — the checkbox-branch separator class is `[—–:-]` (em/en-dash, colon, hyphen), not colon
only.

```
$ grep -c -E '^\s*-\s*\[[ xX]\]\s*(\*\*)?\s*Phase\s+[0-9.]+\s*[—–-]' .planning/ROADMAP.md
0
$ grep -c -E '^\s*-\s*\[[ xX]\]\s*(\*\*)?\s*Phase\s+[0-9.]+:' .planning/ROADMAP.md
16
$ grep -c '<details>' .planning/ROADMAP.md
4
```
C4c: dash-grammar rows = 0 (unreachable live), colon-grammar rows = 16, collapsed archived
milestone `<details>` blocks = 4 — matching planning-time observations exactly. Per the plan's own
instruction, the archived-milestone-jump half is reachable/confirmed live; the mixed-grammar half
is not reachable here and is confirmed by source read only (C4b); the paragraph's old "five
archived milestone buckets" figure is deleted and not replaced with a new number.

```
$ grep -n "Range forms are not expanded" ~/.claude/gsd-core/bin/lib/phase.cjs
2761:                `between two cited REQ-IDs. Range forms are not expanded, so no interior IDs were selected; ...
2807:        ? ' Range forms are not expanded; rewrite the line naming every requirement explicitly ' + ...
$ sed -n '191,197p' .planning/ROADMAP.md
### Phase 107: GSD Core Notes Refresh
...
**Requirements**: DOC-18
```
C4d holds (source read only — Phase 107's own Requirements line carries a single ID, DOC-18, so it
cannot exercise the under-select warning live).

```
$ grep -n "'quick-tasks-migrate'" ~/.claude/gsd-core/bin/gsd-tools.cjs
4429:    'quick-tasks-migrate': routeQuickTasksMigrate,
$ grep -n "function migrateQuickTasksTable" -A 15 ~/.claude/gsd-core/bin/lib/markdown-table.cjs
814:function migrateQuickTasksTable(stateContent) {
815-    const section = selectQuickTasksSection(stateContent);
816-    if (!section) { return { ok: true, value: { content: stateContent, migrated: false } }; }
...
824-    if (match && match.id === 'QuickTasks') { return { ok: true, value: { content: stateContent, migrated: false } }; }
```
C5a holds (router entry + no-op returns confirmed).

```
$ grep -n -i "quick-tasks-migrate" ~/.claude/gsd-core/workflows/quick.md ~/.claude/gsd-core/workflows/fast.md
fast.md:91:  gsd_run quick-tasks-migrate || true
quick.md:629:**Note:** If the table already exists in a legacy (pre-registry) column format, first run `gsd_run quick-tasks-migrate` ...
```
**Finding: C5b as previously stated ("runs automatically ... in /gsd-quick and /gsd-fast") is only
partly right — split per D-09.** `fast.md` runs it as an unconditional command every time (relying
on the function's own no-op); `quick.md` gives it only as a conditional prose instruction, gated on
the model recognizing a legacy header first.

```
$ grep -n "applyQuickTasksReset\|resetQuickTaskRows\|unrecognized Quick Tasks schema" ~/.claude/gsd-core/bin/lib/milestone.cjs ~/.claude/gsd-core/bin/lib/markdown-table.cjs
bin/lib/markdown-table.cjs:741:            reason: `unrecognized Quick Tasks schema (columns: ${parsed.value.columns.join(' | ')})`,
bin/lib/markdown-table.cjs:945:            reason: `unrecognized Quick Tasks schema (columns: ${parsed.value.columns.join(' | ')})`,
bin/lib/milestone.cjs:474:function applyQuickTasksReset(content) {
bin/lib/milestone.cjs:475:    const resetResult = (0, markdown_table_cjs_1.resetQuickTaskRows)(content);
```
C5c/C5d hold — `applyQuickTasksReset` calls `resetQuickTaskRows` directly (never the migrator), and
`resetQuickTaskRows` carries its own independent unrecognized-schema rejection.

```
$ grep -n "^exports\." ~/.claude/gsd-core/bin/lib/markdown-table.cjs
exports.migrateQuickTasksTable = migrateQuickTasksTable;
exports.resetQuickTaskRows = resetQuickTaskRows;
(no ROADMAP/REQUIREMENTS/SECURITY migrator export)
```
C5e holds.

```
$ grep -n "function cmdRequirementsRevertPhase" -A 30 ~/.claude/gsd-core/bin/lib/milestone.cjs
402:function cmdRequirementsRevertPhase(cwd, reqIdsRaw, raw) {
...
434:        if (/^complete$/i.test(current.trim())) {
$ grep -n "revert" ~/.claude/gsd-core/bin/lib/phase.cjs
3342:  // #2788: accept `Gaps Found` too so a phase stranded by revert-phase (the
```
C6a holds — exact-match gate confirmed, no second revert implementation in `phase.cjs`.

### Cross-reference sweep (post-edit)

Every GSD-section sentence pointing at rewritten text was re-read after all edits:
- "the wall above" / "wall described above" (C3, C4 paragraphs) — still point at the intact "Why it
  silently fails" paragraph (C2 holds, so it was never deleted). No dangling reference.
- "same root cause" (UAT-todos paragraph, untouched, outside the six markers) — points at the intact
  phase-completion-wall paragraph. No dangling reference.
- "the rule above" (Quick Tasks column-set rule, untouched) — points at the intact table-schema
  paragraph, unaffected by the `quick-tasks-migrate` rewrite directly below it. No dangling reference.
- No `###` heading was moved, renamed, or dropped (all six edits were within existing paragraphs;
  confirmed by the OUT-OF-ORDER check below).

### Ledger — remaining claims (C1, C2, C4, C5, C6)

| Claim | CLAUDE.md lead-in (quoted) | Probe method + command | Installed-tree anchor (verbatim) | Verdict | CLAUDE.md action |
|---|---|---|---|---|---|
| C1a | "A closed phase hands off to /gsd-discuss-phase" | D-03 source read + `grep -rn "ready to plan"` | `state-transition.cjs:1695` ternary on `intent.isLastPhase`/`intent.nextPhaseNum`; `transition.md` step `update_session_continuity_after_transition` | Holds, split | Attribute to both writers, not transition.md alone; remove marker |
| C1b | same | same grep | `state-document.cjs:644`: `'ready to plan': 'planning'` | Holds | State plainly |
| C1c | same | source read `next.md` | "Route 6: Phase complete, next phase exists → advance" → `/gsd-discuss-phase <next-phase>` | Holds | State plainly, no line number |
| C1d | same | source read `transition.md` | `offer_next_phase` step: `ls .planning/phases/*[X+1]*/*-CONTEXT.md` | Holds | State plainly, no line number |
| C1e | same | follows from C1a-C1d + Task 1's probe | Task 1: `stopped_at: Phase 107 complete — all phases complete` | Holds | State plainly, cite the corroborating probe |
| C2a | "Why it silently fails" item 1 | source read `verify-work.md` | "Read and follow `transition.md`" | Holds | State plainly, no line number |
| C2b | same | grep for other prose delegations | none found besides the transition.md one | Holds (supportable, not exhaustively provable) | Keep, phrase as grep finding |
| C2c | same | `wc -l transition.md` | 718 | Holds | Cite precise count, no drift chain |
| C2d | same, item 2 | source read `transition.md` + `config-get mode` | `mode: interactive`; "Ready to mark done..."; `post_completion_mode`'s one skip path | Holds | State plainly, cite `post_completion_mode` |
| C2e | same, item 3 | source read `verify-work.md` | "All tests passed. Phase {phase} marked complete." | Holds | State plainly, no line number |
| C2f | upgrade count | derived from C2a-C2e | six-version chain | Holds, recounted | SIX consecutive upgrades, chain ends 1.14.0 |
| C3c | (finalized) | decided by C2 | — | Holds (C2 holds) | Leave wall/1.13.0 clauses unchanged |
| C4a | "1.13.0 fixed two ways..." | D-02 live (Task 1) + source read | `next_phase: null`, `is_last_phase: true`; `extractCurrentMilestone` | Holds, confirmed live | State plainly, cite the probe |
| C4b | same | source read | `#4078` comment + widened separator class `[—–:-]` | Holds, source-read only | State plainly, note not reachable live |
| C4c | same | reachability greps | 0 dash rows / 16 colon rows / 4 `<details>` | Split, figure deleted | Describe shape, no number |
| C4d | same | source read + live ROADMAP | "Range forms are not expanded"; Phase 107's own line has 1 ID | Holds, source-read only | State plainly, note not reachable live |
| C4e | same | decided by C2 (adjacency) | — | Holds (C2 holds) | "None of the three changes the wall above" stays |
| C5a | "1.13.0 softened the Quick Tasks case" | source read | router entry + no-op returns | Holds | State plainly |
| C5b | same | source read `quick.md`/`fast.md` | `fast.md` unconditional command; `quick.md` conditional prose | Holds, split | Split per-file behavior |
| C5c | same | source read `migrateQuickTasksTable` doc comment | lossless fold + no-op returns | Holds | State plainly |
| C5d | same | source read `milestone.cjs`/`markdown-table.cjs` | `applyQuickTasksReset` → `resetQuickTaskRows` (never the migrator) | Holds | State plainly |
| C5e | same | source read exports | no ROADMAP/REQUIREMENTS/SECURITY migrator | Holds | State plainly |
| C6a | REQUIREMENTS Status, revert-phase bullet | source read `cmdRequirementsRevertPhase` + grep `phase.cjs` | `/^complete$/i.test(current.trim())`; no second revert path | Holds | State plainly, remove marker |

## Performance

- **Duration:** ~55 min (includes extensive source reads across ~15 installed gsd-core files and
  two rounds of live behavioral probing)
- **Tasks:** 3
- **Files modified:** 2 (CLAUDE.md, the folded todo)
- **Commits:** 5

## Accomplishments

- Re-derived the marker inventory live (`grep -n -i "not re-checked" CLAUDE.md`) — confirmed six
  markers, matching D-01's widened count.
- Ran the phase's one behavioral probe (D-02): `query phase.complete 107` twice inside a throwaway
  `git worktree`, with a throwaway completion-record + verification-status fixture confined to the
  worktree, since the real Phase 107 has no SUMMARY yet. Produced genuine discriminating JSON
  evidence for both C3a (honest roadmap/state/requirements flags) and C4a (no backward jump into an
  archived milestone) — stronger than the source-read-only fallback the plan's own contingency text
  allowed for.
- Source-read all six claim families (C1-C6) across `transition.md`, `verify-work.md`, `next.md`,
  `execute-phase.md`, `quick.md`, `fast.md`, `phase.cjs`, `milestone.cjs`, `markdown-table.cjs`,
  `state-transition.cjs`, `state-document.cjs`, and `gsd-tools.cjs`.
- Every sub-claim held on 1.14.0 — no new defect found. Corrected two overclaims (C1a's
  single-writer attribution, C5b's identical-behavior claim across `/gsd-fast`/`/gsd-quick`),
  recounted the phase-completion-wall upgrade chain to SIX, and deleted the stale "five archived
  milestone buckets" figure without replacing it with a new number.
- Rewrote all six CLAUDE.md paragraphs with content-anchor citations (file name + verbatim quote),
  removing every line-number citation and drift-history chain. The GSD-section shrank from 374 to
  367 lines despite the added verification detail.
- Closed the folded todo via `git mv`, rewriting its `status:` to record full closure while leaving
  the untouched monitor todo (`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`)
  exactly as it was.
- Ran the clean-worktree doc-links gate three times (after each CLAUDE.md commit, plus the final
  post-commit run) — all green, zero failures.

## Task Commits

Each task was committed atomically:

1. **Task 1: D-02 probe + C3 re-probe + CLAUDE.md edit** — `995b6e5b` (docs)
2. **Task 2: C1, C2, C4-C6 re-probe + CLAUDE.md edit** — `f1aabd42` (docs)
3. **Task 3a: todo git mv (status rewrite dropped, see Deviations)** — `dfebb6e7` (docs)
4. **Task 3b: fix — the actual status rewrite** — `fb96cc45` (fix)

**Plan metadata:** committed together with this SUMMARY (see below).

## Files Created/Modified

- `CLAUDE.md` — six GSD-section claims re-probed against 1.14.0, rewritten with content-anchor
  citations, zero residual markers, section shrunk 374 → 367 lines.
- `.planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` — moved from
  `pending/` via `git mv`; `status:` rewritten to record full closure at Phase 107.

## Decisions Made

See `key-decisions` in the frontmatter above: the throwaway completion-record fixture technique,
the two attribution splits, and the deliberate non-replacement of the deleted archived-milestone
figure.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The scripted D-02 probe command could not reach the JSON path at all — unblocked with a throwaway completion-record fixture**
- **Found during:** Task 1, step 2 (the D-02 behavioral probe)
- **Issue:** A bare `query phase.complete 107 --project-dir <worktree>` (exactly as the plan's
  action text specifies) refuses immediately with `Error: Phase 107 cannot be completed: 1 plan(s)
  have no completion record (*-SUMMARY.md)` — because Phase 107, the very phase this plan belongs
  to, has no `*-SUMMARY.md` while this task is running. A second attempt with only a stub
  `107-01-SUMMARY.md` (no `107-VERIFICATION.md`) advanced one gate further and then hit
  `Error: Phase 107 verification is incomplete: No verification report found`. Neither produces the
  JSON payload the plan's own `<verify>` block requires (`grep -c '"roadmap_updated"' ≥ 2`), and the
  plan's own contingency text ("if run 2 errors ... decide C3a on the source read instead") would
  have left that specific verify assertion unsatisfiable by design, plus left C4a's live proof
  entirely unavailable to Task 2.
- **Fix:** Added a throwaway `107-VERIFICATION.md` (`status: passed`, no `covered_files`/
  `covered_digest`, so the legacy mtime-based staleness check applies) alongside the stub
  `107-01-SUMMARY.md`, both written only inside the throwaway `git worktree`, after which
  `phase.complete 107` ran its real transaction logic and returned genuine JSON. This is confined
  entirely to the disposable worktree (removed immediately after), never touches the live tree, and
  is never committed anywhere — the same "fixture only if real data can't exercise it" principle
  CONTEXT's Claude's-Discretion section already sanctions for the C4b mixed-grammar case, applied
  here to the D-02 probe itself.
- **Files modified:** none in the repo (fixture files existed only inside the throwaway worktree).
- **Verification:** Run 1 and run 2 JSON quoted verbatim in this SUMMARY's Task 1 evidence section;
  live ROADMAP/REQUIREMENTS/STATE baseline confirmed unchanged after cleanup; `git worktree list`
  showed exactly one worktree.
- **Committed in:** `995b6e5b` (the CLAUDE.md edit that used this evidence).

**2. [Rule 1 - Bug] The todo's status-rewrite Edit was dropped from its intended commit**
- **Found during:** Task 3, step 4 (verifying `git show --stat --name-status HEAD` before running
  the final doc-links gate)
- **Issue:** `git mv` stages a rename immediately; the subsequent `Edit` on the destination path
  modified the working-tree file but was never re-`git add`'d before `git commit` ran, so the
  commit (`dfebb6e7`) landed as a pure `R100` rename carrying the OLD "PARTIALLY CLOSED at Phase
  101" status text, not the new closure text.
- **Fix:** Staged and committed the actual status rewrite as a follow-up commit (`fb96cc45`),
  since the working-tree content was still correct (the Edit itself had succeeded — only the `git
  add` step was missed).
- **Files modified:** `.planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md`
- **Verification:** `grep -n "CLOSED at Phase 107"` and `grep -c "Remains OPEN"` re-run against
  `HEAD` after the follow-up commit — both correct.
- **Committed in:** `fb96cc45`

---

**Total deviations:** 2 auto-fixed (1 blocking-issue fixture technique, 1 bug in commit staging).
**Impact on plan:** No scope creep. Deviation 1 strengthened the evidence beyond what the plan's
own contingency path would have produced (real behavioral proof instead of source-read fallback for
C3a, plus live proof for C4a). Deviation 2 is a corrected process error with no lasting effect —
the final `HEAD` state is exactly what Task 3 specifies.

## Issues Encountered

None beyond the two deviations documented above.

## User Setup Required

None — no external service configuration required.

## Guard Suites Confirmed Green

- `bash scripts/__tests__/doc-links.test.sh` — run in a throwaway `git worktree add --detach` from
  HEAD `fb96cc454d06916f9d22c4e81854eec2a82da30a` (created **after** all four content commits, with
  a clean `git status --porcelain -- CLAUDE.md .planning/todos`): `Results: 6 passed, 0 failed`, no
  `UNCOMMITTED:` line. Also run twice earlier (overlay mode, CLAUDE.md-only) after Task 1's and
  Task 2's commits — both green.

## Todo commit — `git show --stat --name-status`

The status-rewrite content landed across two commits (see Deviation 2); both are quoted so the
full picture is visible:

```
$ git show --stat --name-status dfebb6e71998008886460dddbcda16354b2163df
R100	.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md	.planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md

$ git show --stat --name-status fb96cc454d06916f9d22c4e81854eec2a82da30a
M	.planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md
```

The pending path is recorded as removed (`R100` rename) in the first commit; the actual closure
text landed in the second. `git ls-files` confirms the net result: tracked under `completed/`,
absent from `pending/`.

## Sentences deleted from CLAUDE.md (paired with the justifying ledger row)

Every sub-claim held on 1.14.0, so nothing was deleted for being disproved. What WAS deleted, per
D-05/D-06's mandatory citation-hygiene rules (independent of verdict) and one D-09 non-replacement:

| Deleted text (paraphrased — see git history for exact prior wording) | Justifying ledger row |
|---|---|
| "This repo has five archived milestone buckets under `.planning/milestones/`" (not replaced with a new number) | C4c — the count itself was never re-derivable as a durable fact; described the shape instead |
| All `workflows/*.md:NNN` / `bin/lib/*.cjs:NNN` line-number citations across the C1-C6 paragraphs | C1a-C6a (D-05, unconditional) |
| The `verify-work.md`/`transition.md` drift-history chains ("667→613→615→657→678", "169→165→203→203→205", etc.) | C2a-C2e (D-06, unconditional) |
| "all three re-verified against GSD Core 1.13.0 on 2026-09-07" / "re-read from the installed 1.14.0 source on 2026-09-21" version stamps predating this pass, where superseded by a 1.14.0/2026-09-25 stamp | C1-C6 (D-09 — restamped, not left dangling) |

## Hand-offs for the phase-close pass

(a) **STATE.md's "Open Gaps Carried Forward" bullets** that name this todo and the 1.13.0 pin are
now stale — both the "In v5.4 scope as DOC-18 / Phase 107" bullet and the "gsd-core defect 2"
paragraph's reference to "five specific claims" (now six, all closed). STATE.md is workflow-owned;
not edited by this plan.

(b) **Auto-memory files describing now-fixed defects:** none of the six claims re-probed here were
found newly broken, so no auto-memory file needs correction on that account. (Unrelated to this
plan: `gsd-phase-completion-not-automatic.md` still describes a real, still-current behavior — the
phase-completion wall (C2) held on 1.14.0 — so it is NOT stale.)

(c) **The "five" wording in DOC-18 and the ROADMAP** was widened to six by D-01 and is left as
written, per CONTEXT's explicit instruction.

(d) **Whether Phase 107's own `/gsd-verify-work` close flips its ROADMAP checkbox unaided** is
further evidence for C2 (CONTEXT "Specific Ideas") — left for the verifier to note, not asserted
here.

## Next Phase Readiness

- This was the only plan in Phase 107 (docs-only, no dependents). Nothing blocks phase verification.
- CLAUDE.md's GSD section carries zero "not re-checked" markers; all future re-checks start from a
  clean baseline dated 2026-09-25 against gsd-core 1.14.0.
- The folded todo is closed; the one remaining `.planning/todos/pending/` tooling todo
  (`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`) is unrelated and untouched.

---
*Phase: 107-gsd-core-notes-refresh*
*Completed: 2026-09-25*

## Self-Check: PASSED

- `CLAUDE.md` — FOUND
- `.planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` — FOUND
- `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` — FOUND
- Commit `995b6e5b` (Task 1: C3 re-probe) — FOUND in `git log --oneline --all`
- Commit `f1aabd42` (Task 2: C1/C2/C4-C6 re-probe) — FOUND in `git log --oneline --all`
- Commit `dfebb6e7` (Task 3a: todo git mv) — FOUND in `git log --oneline --all`
- Commit `fb96cc45` (Task 3b: status-rewrite fix) — FOUND in `git log --oneline --all`
