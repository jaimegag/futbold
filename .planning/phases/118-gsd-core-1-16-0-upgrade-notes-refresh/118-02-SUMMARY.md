---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
plan: 02
subsystem: tooling
tags: [gsd-core, confirm_transition, changelog-sweep, claude-md]
requires: [118-01]
provides:
  - gates.confirm_transition adopt verdict, decided from installed source plus a throwaway-worktree CLI run
  - changelog list, grep list, intersection ledger and D-16 result for Plan 03
affects: [118-03]
key-files:
  modified:
    - CLAUDE.md
    - .planning/config.json
status: complete
---

# Phase 118 Plan 02: gates.confirm_transition probe and changelog sweep Summary

gsd-core 1.16.0 reads `gates.confirm_transition: false` under `mode: interactive` and skips the only ask that sits between `/gsd-verify-work`'s transition delegation and the `phase.complete` write, so the flag is adopted in the live config and the CLAUDE.md wall section is shrunk to that fix. `close_phase_todos` is unchanged and its paragraph is restamped on its own terms. Installed version for every stamp below: gsd-core 1.16.0, dated 2026-10-07.

## Probe evidence (verbatim)

### Task 1 precondition

`cat ~/.claude/gsd-core/VERSION` printed `1.16.0`, equal to 118-01-SUMMARY's `Installed gsd-core version: 1.16.0`, and 118-01-SUMMARY has no `## Upgrade failed` section.

### Step 1: source read of the installed tree

`grep -rn "confirm_transition" ~/.claude/gsd-core/workflows ~/.claude/gsd-core/bin/lib ~/.claude/gsd-core/bin/gsd-tools.cjs ~/.claude/gsd-core/bin/shared`:

```
/Users/jaime/.claude/gsd-core/workflows/transition.md:145:<if mode="interactive" AND="gates.confirm_transition != false">
/Users/jaime/.claude/gsd-core/workflows/transition.md:502:<if mode="interactive" AND="gates.confirm_transition != false">
/Users/jaime/.claude/gsd-core/workflows/transition.md:637:<if mode="interactive" AND="gates.confirm_transition != false">
/Users/jaime/.claude/gsd-core/bin/lib/config.cjs:142:    'gates.confirm_transition': true,
/Users/jaime/.claude/gsd-core/bin/shared/config-defaults.manifest.json:19:    "confirm_transition": true,
/Users/jaime/.claude/gsd-core/bin/shared/config-schema.manifest.json:6:    "gates.confirm_transition",
```

`node ~/.claude/gsd-core/bin/gsd-tools.cjs query config-get mode` (live tree):

```
"interactive"
```

Confirmation points in `transition.md`, each branch condition verbatim with the ask it guards:

- Line 145, in `verify_completion`, under "**If all plans complete:**": `<if mode="interactive" AND="gates.confirm_transition != false">` guarding `Ask: "Phase [X] complete — all [Y] plans finished. Ready to mark done and move to Phase [X+1]?"` followed by `Wait for confirmation before proceeding.` This is the wall. The condition was `mode="interactive" OR="custom with gates.confirm_transition true"` on 1.15.0 per the plan's flagged assumption; on 1.16.0 it is an AND on `!= false`, so under `mode: interactive` the ask is skipped exactly when the flag is `false`.
- Lines 502 and 637, in `offer_next_phase` (Route A and the milestone-complete route): same condition, guarding display-only `## ✓ Phase [X] Complete ... ▶ Next Up` blocks. These sit after the `phase.complete` write (that call is in `update_roadmap_and_state`), so they are not asks and do not block the write. Side effect of the flag: those two "Next Up" blocks are skipped too; `verify-work.md` prints its own next-step list afterwards (quoted below).
- "**If plans incomplete:**" safety rail: `**SAFETY RAIL.** Skipping incomplete plans is destructive — ALWAYS prompt regardless of mode.` Unconditional, and only reached when SUMMARY count differs from PLAN count, so it does not fire on a complete phase.
- Line 117 `Stop before confirming:` guards `VERIFY_STATUS` not `passed`. It is a stop, not a confirmation, and is unchanged by the flag.

How the workflow reads the flag: `verify_completion` carries a `<config-check>` block that runs `cat .planning/config.json 2>/dev/null || true`. The flag is read from the raw config file as the nested key `gates.confirm_transition`. No `config-get` or `init.*` field is involved. `bin/lib/config.cjs:131-143` documents the registration: "#4974: gates.* confirmation toggles — an absent key must resolve to the documented default (true) rather than "Key not found"".

`post_completion_mode` in `transition.md`:

```
2. **Post-completion delegation** (invoked by `execute-phase` after its auto-chain
   completion — #1526): `phase.complete` was already called by execute-phase's
   `update_roadmap` step and verification already passed in execute-phase's
   `verify_phase_goal`. SKIP `verify_completion` and `update_roadmap_and_state`
...
Detect post-completion mode when the caller states that phase completion and
verification have already run. When in doubt, run standalone (mode 1)
```

`verify-work.md` does not state completion already ran, so it takes mode 1 and reaches the ask at line 145 unless the flag is `false`.

`verify-work.md` delegation and completion message (lines 724 and 729):

```
Read and follow `$HOME/.claude/gsd-core/workflows/transition.md`.

After transition completes, present next-step options to the user:

All tests passed. Phase {phase} marked complete.
```

Between those two lines nothing checks that the write happened. New on 1.16.0 and read before the delegation (lines ~700-708): `PHASE_COMPLETE=$(gsd_run phase uat-passed "{phase}" --require-verification)` with the comment "#5170: exit 0 and exit 1 are VERDICTS (1 = not passed)", stopping "before phase advancement" when `PHASE_COMPLETE_PASSED` is not `true`. That checks verification before the write, not that the write landed.

### Step 2: throwaway-worktree CLI run

`W="$(mktemp -d)/probe"; git worktree add --detach "$W" HEAD` (HEAD 9a7788a9). Live tree untouched; every command below used `--project-dir "$W"`.

`node ~/.claude/gsd-core/bin/gsd-tools.cjs query config-set gates.confirm_transition false --project-dir "$W"` (exit 0):

```
{
  "updated": true,
  "key": "gates.confirm_transition",
  "value": false
}
```

`query config-get gates.confirm_transition --project-dir "$W"` (exit 0): `false`. The same call against the live tree, where the key is absent (exit 0): `true`, the registered default. `query config-get mode --project-dir "$W"`: `"interactive"`.

`git -C "$W" diff -- .planning/config.json` after config-set:

```
   "git": {
     "branching_strategy": "none",
     "allow_default_branch_commits": true
+  },
+  "gates": {
+    "confirm_transition": false
   }
 }
```

STATE.md frontmatter `progress:` block in `$W` before the run:

```
progress:
  total_phases: 4
  completed_phases: 2
  total_plans: 9
  completed_plans: 6
  percent: 50
```

`phase.complete 118 --project-dir "$W" --raw` without a fixture refused, then refused again after stub SUMMARYs, naming each missing record in turn. The minimal fixture in `$W` only (never committed) was stub `118-02-SUMMARY.md` and `118-03-SUMMARY.md` (frontmatter `status: complete`) plus stub `118-VERIFICATION.md` (frontmatter `status: passed`). Refusals, verbatim in part:

```
Error: Phase 118 cannot be completed: 2 plan(s) have no completion record (*-SUMMARY.md): 118-02-PLAN.md, 118-03-PLAN.md. ...
Error: Phase 118 verification is incomplete: No verification report found — the verify step never completed. ...
```

With the fixture, exit 0:

```
{
  "completed_phase": "118",
  "phase_name": "gsd-core-1-16-0-upgrade-notes-refresh",
  "plans_executed": "3/3",
  "next_phase": "119",
  "next_phase_name": "residuals-paydown",
  "is_last_phase": false,
  "date": "2026-10-07",
  "roadmap_updated": true,
  "state_updated": true,
  "requirements_updated": true,
  "auto_pruned": false,
  "warnings": [
    "118-01-SUMMARY.md: references 7 file(s) not on disk: ~/.claude, ~/.claude/gsd-file-manifest.json, head -3 ~/.claude/hooks/gsd-node-runner.sh, hooks/package.json, ~/.claude/gsd-core/bin/lib/roadmap-parser.cjs, UNMANIFESTED hooks/package.json, gsd-local-patches/backup-meta.json"
  ],
  "has_warnings": true,
  "verification_stale_check_indeterminate": false,
  "milestone_conflict": null,
  "preservation_warnings": [
    {
      "field": "progress",
      "reason": "preserved-over-disagreeing-derived"
    }
  ]
}
```

A `gsd: warning — milestone 'v5.9' is asserted in STATE.md but matches no ROADMAP heading ... the progress counters (total_phases, completed_phases, total_plans, completed_plans) are left at their stored values. (#3354/#3642/#4094)` line preceded the JSON.

`git -C "$W" diff --stat`:

```
 .planning/REQUIREMENTS.md | 12 ++++++------
 .planning/ROADMAP.md      | 10 +++++-----
 .planning/STATE.md        | 28 ++++++++++++++--------------
 .planning/config.json     |  3 +++
 4 files changed, 28 insertions(+), 25 deletions(-)
```

`git -C "$W" diff -- .planning/ROADMAP.md`, the changed lines (the Phase 118 checkbox flipped):

```
-- [ ] **Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh** - gsd-core is on 1.16.0 ...
+- [x] **Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh** - gsd-core is on 1.16.0 ... (completed 2026-10-07)
-**Plans**: 1/3 plans executed
+**Plans**: 3/3 plans complete
-| 118 — gsd-core 1.16.0 Upgrade & Notes Refresh | 1/3 | In Progress | - |
+| 118 — gsd-core 1.16.0 Upgrade & Notes Refresh | 3/3 | Complete    | 2026-10-07 |
```

(The two plan bullets under "Plans:" flipped to `[x]` too, and REQUIREMENTS.md changed 12 lines.)

STATE.md `progress:` block in `$W` after the run (Plan 03 needs this for the record-session note):

```
progress:
  total_phases: 4
  completed_phases: 3
  total_plans: 9
  completed_plans: 6
  percent: 75
```

Frontmatter and body deltas in STATE.md: `current_phase: 118` to `119`, `status: executing` to `planning`, `stopped_at: Phase 118 complete, ready to plan Phase 119`, `last_activity_desc` rewritten, `## Current Position` rewritten to "Phase: 119 — Residuals Paydown / Status: Ready to plan", `Stopped at:` line under Session Continuity rewritten. `completed_phases` moved 2 to 3 and `percent` 50 to 75, but `completed_plans` stayed 6 of 9 (the `preservation_warnings` entry), so the plan counter did not follow the phase counter. `.planning/PROJECT.md`: no diff. The ROADMAP Phase 118 line had no "pending UAT" caveat to leave stale, so that half of the old "leaves two things stale" note was not exercised; `last_activity` kept the same date (2026-10-07, same day) but `last_activity_desc` was rewritten, so that half was not re-confirmed either.

Worktree removal: `git worktree remove --force "$W"`, `git worktree prune`, then `git worktree list`:

```
/Users/jaime/workspace/futbold 9a7788a9 [main]
```

### Step 3: close_phase_todos grep

`grep -rn "close_phase_todos" ~/.claude/gsd-core/workflows`:

```
/Users/jaime/.claude/gsd-core/workflows/execute-phase.md:1306:<step name="close_phase_todos">
```

`grep -rln "close_phase_todos" ~/.claude/gsd-core/` returns only `workflows/execute-phase.md`. `verify-work.md` and `transition.md` still have no `todos` or `resolves_phase` text; `complete-milestone.md` has 0 matches; `new-milestone.md` lines 625-654 only tag `resolves_phase: [N]`. Position in `execute-phase.md`: `verify_phase_goal` at 1126, the `**If human_needed:**` branch at 1144, its exit line at 1210:

```
**Do NOT advance the phase from this branch.** Phase completion is handled by verify-work's auto-transition after UAT passes.
```

then `update_roadmap` at 1248 and `<step name="close_phase_todos">` at 1306 with "**Auto-close todos whose `resolves_phase` matches this phase (#2433)**, after `update_roadmap`." So the step is still only in `execute-phase.md`, after `verify_phase_goal`, and the `human_needed` branch still exits before it.

## Claim ledger

Header: `| ID | CLAUDE.md lead-in (quoted) | Probe + command | Installed-tree anchor (verbatim) | Verdict | CLAUDE.md action |`

| ID | CLAUDE.md lead-in (quoted) | Probe + command | Installed-tree anchor (verbatim) | Verdict | CLAUDE.md action |
|---|---|---|---|---|---|
| W1 | "`mode: interactive` ..., and `transition.md` **blocks** on "Ready to mark done and move to Phase [X+1]?" before the write" | source read of `transition.md` plus the confirm_transition grep | `<if mode="interactive" AND="gates.confirm_transition != false">` guarding `Ask: "Phase [X] complete — all [Y] plans finished. Ready to mark done and move to Phase [X+1]?"` | FIXED by a config flag: the ask is skipped under `mode: interactive` when the flag is `false`. No other ask lies between the delegation and the write (incomplete-plans safety rail does not fire on a complete phase) | Section shrunk to the config fix, stamped gsd-core 1.16.0 / 2026-10-07 with the anchor. Three-causes paragraph, version chain, 1.12/1.13/1.15 per-version paragraphs and "Ordering does not matter" deleted (D-05) |
| W2 | (CLI acceptance, no prior claim) | `query config-set gates.confirm_transition false --project-dir "$W"`, then `query config-get gates.confirm_transition --project-dir "$W"` | `"updated": true, "key": "gates.confirm_transition", "value": false`; `config-get` printed `false`; live tree absent key printed `true` | HOLDS: key accepted (1.15.0 rejected `gates.*` as unknown per changelog #4974/#5076), reads back false | Config fix stated plainly; live `config.json` gets the key by scoped Edit |
| W3 | "run the deterministic path directly — it updates ROADMAP.md, STATE.md and REQUIREMENTS.md in one call" | worktree `phase.complete 118 --raw` after minimal fixture | `"roadmap_updated": true, "state_updated": true, "requirements_updated": true`; ROADMAP diff flipped `- [ ] **Phase 118` to `- [x] **Phase 118` | HOLDS on 1.16.0 (adopt criterion c met) | Kept the checkbox `grep` and the `phase.complete N` fallback, not-on-PATH note in one clause |
| W4 | "`verify-work.md` prints "All tests passed. Phase {phase} marked complete." with nothing verifying a write occurred." | source read of `verify-work.md` lines 700-735 | `Read and follow $HOME/.claude/gsd-core/workflows/transition.md.` ... `All tests passed. Phase {phase} marked complete.` with nothing between them; the new `phase uat-passed --require-verification` pre-check runs BEFORE the delegation | STILL TRUE (split per D-06): the message is printed unconditionally after the delegation. 1.16.0 added a verification pre-check before it, not a write check | One sentence in the shrunk section: still check the checkbox because the message is not proof of the write |
| W5 | "Note `phase.complete` leaves two things stale ... the ROADMAP line's original descriptive text ... and STATE.md's `last_activity`. It also does not touch PROJECT.md" | worktree diff after `phase.complete 118` | PROJECT.md: no diff. ROADMAP Phase 118 line had no caveat. `last_activity` same-day date, `last_activity_desc` rewritten | SPLIT: PROJECT.md untouched re-confirmed; the other two halves were not exercised or not reproduced | Note reduced to the PROJECT.md half, which was re-confirmed; the two unreproduced halves dropped (D-06) |
| W6 | "**A phase that needs UAT never closes its own todos — same root cause, so check `pending/` by hand.**" | `grep -rn "close_phase_todos" ~/.claude/gsd-core/workflows` | `execute-phase.md:1306:<step name="close_phase_todos">` only; `human_needed` branch: `**Do NOT advance the phase from this branch.**` | HOLDS on 1.16.0 on its own evidence, independent of the confirmation gate (the adopt does not touch it) | Paragraph restamped, "same root cause" pointer removed, cause stated on its own terms |

Sentences deleted from CLAUDE.md in Task 1, each paired with its ledger row:

- W1: "**Why it silently fails.** Three things compound. ... The bug has now survived SEVEN consecutive upgrades verbatim (archived toolchain → 1.9.1 → ... → 1.15.0):" with its numbered items 1 to 3. Item 2 is the fixed confirmation; items 1 and 3 are descriptions of the same wall, whose only operator-facing residue is W4's one sentence.
- W1: "`transition.md` is long and shifts between releases; re-locate every fragment above by content, never by line number."
- W1: "**1.12.0 narrowed the blast radius without fixing the cause; 1.13.0 did not touch it either.**" paragraph, and the "Verified against gsd-core 1.14.0 on 2026-09-25 in a throwaway worktree, run twice ..." paragraph, both of which end on "Neither touches the prose-delegation + interactive-confirm wall above, so **keep verifying the checkbox.**"
- W1: the "**1.13.0 fixed two ways `phase complete` picked the WRONG phase.**" paragraph with its "Verified against gsd-core 1.14.0 on 2026-09-25" follow-up (ends "None of these three 1.13.0 changes touches the wall above.").
- W1: the "**1.15.0 touched the phase-completion *predicate*, not the wall.**" paragraph (ends "Steps 1–3 above are byte-for-byte the same text in 1.15.0's `verify-work.md` and `transition.md`.").
- W1: "**Ordering does not matter.** ... prose-instruction + interactive-confirm wall. Confirmed empirically on Phase 75 (2026-07-31)."
- W5: the ROADMAP-descriptive-text and `last_activity` halves of the "leaves two things stale" note.
- W6: the lead-in "same root cause, so check `pending/` by hand" pointer, the "2026-08-31 / 1.15.0 2026-09-27" grep history, and "Until upstream fixes it".

Adopt verdict: criteria (a) the quoted `transition.md` line 145 is the only ask between the delegation and the write and is skipped under `interactive` when the flag is `false`; (b) `config-set` accepted the key and `config-get` returned `false`; (c) the worktree `phase.complete 118` flipped Phase 118's ROADMAP checkbox. All three hold: ADOPT.

<!-- gsd:write-continue -->
