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
key-decisions:
  - "Adopt gates.confirm_transition: false (config.json) and shrink the CLAUDE.md phase-completion section; keep the checkbox grep because verify-work's 'marked complete' message is still unconditional"
  - "close_phase_todos unchanged on 1.16.0: UAT-todos paragraph restamped on its own evidence"
  - "The 'stale routes to gsd-verifier' sentence was disproved: stale has one route, execute-phase, whose step re-runs the verifier"
requirements-addressed: [DOC-25]  # left unchecked in REQUIREMENTS.md until phase close (D-01); Plan 03 finishes the memory half
duration: single session
completed: 2026-10-07
status: complete
actuals:
  tokens: 23500
  tasks: 2
  commits: 2
plan_head_before: 9a7788a9feed157d00b8dc7004a20d31d662d25a
plan_head_after: 767af1af64c3e0c69a7cdaf7c1beb791d2d163f9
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

## Changelog list

Source: `curl -fsSL https://raw.githubusercontent.com/open-gsd/gsd-core/main/CHANGELOG.md` into a `mktemp -d` directory on 2026-10-07 (the same source `/gsd-update` reads); the directory was deleted afterwards. The changelog is the index of what to check, never the evidence (D-02). Sections between `## [1.15.0]` (exclusive) and the installed version, comparing components numerically: only `## [1.16.0] - 2026-10-05` (`## [Unreleased]` excluded). It has a `### Changed` group (CL-01 to CL-03) and a `### Fixed` group (CL-04 to CL-49). Issue refs are every `#NNNN` in the bullet text, in order. Bold leads over 130 characters are cut with `...`.

Releases covered: 1.16.0

Bullets: 49

CL-01 — Command arguments now arrive in a labeled `<arguments>` block (#4780, #5145)
CL-02 — `/gsd-fast` now appears in the generated CLAUDE.md entry-point list (#5110)
CL-03 — gsd-tools and the hooks that load gsd-core/bin/lib start faster (#5183, #5191)
CL-04 — `roadmap analyze` now reports phases whose ROADMAP checkbox disagrees with their disk status (#4757, #5146)
CL-05 — Blocking PreToolUse guards no longer silently allow a denied edit on a slow host (#5180, #5185)
CL-06 — Roadmap analyze now reads each phase's own checkbox (#4965, #5063)
CL-07 — The secret-read guard no longer blocks `git check-ignore`, `git ls-files`, `git rm --cached` or a template copy on a secret file (#5047)
CL-08 — The debugger's knowledge base is no longer treated as a debug session (#4869, #5011, #5041)
CL-09 — TDD RED-evidence gate now recognizes a genuine Python unittest failure (#4970, #5062)
CL-10 — `/gsd-pause-work` now detects the active phase (#4966)
CL-11 — `milestone: null` in STATE.md no longer produces a false "asserted ... matches no ROADMAP heading" warning (#5111)
CL-12 — gsd-verifier now resolves gsd-tools in re-verification mode (#5004, #5142)
CL-13 — Installer no longer crashes on a malformed extended-hook entry in settings.json (#5207, #5208)
CL-14 — A verification report with a status outside `passed | gaps_found | human_needed` is now a hard error, and a stale phase re-veri... (#5118, #5131)
CL-15 — `summary-extract` now fails loudly on malformed SUMMARY frontmatter (#5013, #5070)
CL-16 — A gate verb that failed no longer exits 0, and a gate that could not read its evidence no longer passes (#5170, #5171)
CL-17 — Quick-task rows, audit acknowledgements and the context-exhaustion breadcrumb are dated with your local day, and honor the test... (#4905, #5043)
CL-18 — Fixed the manager's ROADMAP checkbox projection mis-attributing phase checkboxes (#4982, #5064)
CL-19 — A green `/gsd-verify-work` run no longer leaves its own verification report stale (#5105, #5114)
CL-20 — Gates and workflows evaluate a phase, plan or quick task through one scope resolver (#5164, #5168)
CL-21 — A resolved UAT issue no longer blocks phase completion forever (#4983, #5066)
CL-22 — `/gsd-progress`, `/gsd-stats`, `init plan-phase`, `roadmap analyze` and `state.json` now agree on what state a phase is in (#5060, #5077)
CL-23 — `/gsd-quick` now pre-commits the plan when `workflow.use_worktrees` is unset (#4977, #5025)
CL-24 — A throw inside `check prohibition-enforcement` no longer crashes the gate (#5219, #5220)
CL-25 — Fixed skills/*/SKILL.md still telling agents to run a bare `gsd-tools` command (#4995, #5075)
CL-26 — A top-level `context_coverage_gate: false` no longer disables the blocking decision-coverage gate (#5139, #5144)
CL-27 — `frontmatter set` and `frontmatter merge` no longer lose or corrupt frontmatter (#5105, #5114)
CL-28 — `gates.*` confirmation toggles now actually take effect (#4974, #5076)
CL-29 — With `GSD_HOME` set, `/gsd-new-project` now seeds the project config from the same `defaults.json` the config loader reads (#3532, #4976, #5015)
CL-30 — A passed verification no longer goes permanently stale on its own report or on plans the verifier forgot to list (#5095, #5103)
CL-31 — Every remaining hand-rolled phase-heading regex, and every bold-label markdown field mutation that bypassed the PlanningDoc sea... (#4906, #5007, #5022)
CL-32 — Mempalace gates on default-true keys now say what they mean (#5173, #5184)
CL-33 — `phase.plan-index` and the other readers of a `*-PLAN.md` file's frontmatter (`wave`, `depends_on`, `autonomous`, `agent_hint`,... (#4906, #5026, #5028)
CL-34 — Keep dispatch isolation sentinels out of Git status (#5086, #5154)
CL-35 — `effort sync` and `resolve-execution` use a project-local Claude install's agents (#4988, #5160)
CL-36 — Shipped instructions now point at live phase and backlog commands (#5002, #5044)
CL-37 — `gsd-tools check tdd-red-evidence` now recognizes a genuine swift-testing failure (#4957, #5055)
CL-38 — `roadmap update-plan-progress` no longer wipes the Progress-table Status cell (#4925, #4931)
CL-39 — `/gsd-debug` no longer re-asks symptoms already given (#5012, #5087)
CL-40 — TDD mode accepts a genuine Vitest RED instead of rejecting it as `zero_tests_discovered` (#4701)
CL-41 — An unknown runtime id is refused instead of installing into Claude Code's directory, and the shell launcher no longer probes th... (#5169, #5206)
CL-42 — `phase-plan-index` now reports each plan's `gap_closure` value (#4924, #4934)
CL-43 — Open debug sessions stay visible under an active workstream (#5042, #5155)
CL-44 — The installer no longer tells pi, windsurf (global) and cline/kimi/kimi-code (local) installs to run a command they never regis... (#4567, #5216)
CL-45 — `audit.enabled: true` in `.planning/config.json` now turns on the dispatch audit trail (#4975, #5023)
CL-46 — `roadmap upgrade` and `phase complete` no longer rewrite planning documents with raw string edits (#5217, #5218)
CL-47 — Workstream-scoped commands now load the right skills and paths (#4772, #5147)
CL-48 — `/gsd-quick` no longer strands locked decisions and research in worktree mode (#4996, #5078)
CL-49 — The codebase-drift gate now flags a map made stale by edits or deletions, and never prints unsafe paths (#5134, #5137)

## Grep list

Taken at commit bcf210bd (after Task 1, before the Task 2 CLAUDE.md edits), so CLAUDE.md line numbers below are pre-Task-2. Memory dir `~/.claude/projects/-Users-jaime-workspace-futbold/memory/` is shown as `memory/`; text truncated to 170 characters.

Command (one `grep -n -E`):

```
M=~/.claude/projects/-Users-jaime-workspace-futbold/memory
PAT='1\.1[0-9]\.[0-9]+|[Ss]till broken|[Vv]erified against|[Rr]e-checked|[Rr]e-verified|[Rr]e-probed|[Rr]e-grepped|[Rr]e-read|[Rr]e-run|[A-Za-z-]+\.cjs|(verify-work|transition|execute-phase|next|quick|fast|complete-milestone|new-milestone|update|plan-phase|debug)\.md|gsd_run query [a-z.-]+|gsd-tools(\.cjs)? (query )?[a-z.-]+|#[0-9]{4}'
grep -n -E "$PAT" CLAUDE.md $M/*.md
```

Hits:

```
memory/docker-wedge-masked-by-skip-banner.md:23:running, restart Docker Desktop rather than concluding the environment lacks Docker. Then re-run
memory/estimate-actuals-scale-mismatch.md:19:**Why it matters:** `gsd-tools query estimate-calibrate` feeds
CLAUDE.md:142:  an auto re-run was rejected in favour of correct diagnosis.
CLAUDE.md:172:  runnable commands in this file (the `audit.cjs` recovery patch and the count sweep, both directly
CLAUDE.md:221:7. **Where one entry carries MORE THAN ONE row, re-run its distinguishing check after any edit to the table — the enumeration guard cannot see a collap...
CLAUDE.md:268:  - **GSD CLI:** `Bash(gsd_run:*)` and `Bash(gsd-tools:*)`. The old `Bash(gsd-sdk:*)` entry is obsolete since the 2026-08-03 migration to GSD Core — ke...
CLAUDE.md:285:**Never route from STATE.md's `status:` or `stopped_at:` wording.** Whenever a next phase exists, both point at planning, and neither checks the next pha...
CLAUDE.md:287:The bitter part is that GSD gets this right twice and then throws it away: `next.md`'s "Route 6:
CLAUDE.md:289:`transition.md`'s own `offer_next_phase` step branches on
CLAUDE.md:292:a fresh session sees — and it points the wrong way. Verified against gsd-core 1.14.0 on 2026-09-25,
CLAUDE.md:293:and unchanged on 1.15.0 (2026-09-27), by source read (`state-transition.cjs`, `phase.cjs`, `transition.md`, `next.md`,
CLAUDE.md:294:`state-document.cjs`). Monitor-only, not filed upstream, per the 2026-08-22 operator decision.
CLAUDE.md:316:checks that the write landed — verified against gsd-core 1.16.0 on 2026-10-07 by source read of
CLAUDE.md:317:`verify-work.md`: `Read and follow $HOME/.claude/gsd-core/workflows/transition.md.` is followed
CLAUDE.md:318:directly by `All tests passed. Phase {phase} marked complete.` (1.16.0 added a
CLAUDE.md:330:~/.claude/gsd-core/bin/gsd_run query phase.complete N
CLAUDE.md:334:`node ~/.claude/gsd-core/bin/gsd-tools.cjs query phase.complete N` — identical effect).
CLAUDE.md:338:with `mode` left `interactive`. Verified against gsd-core 1.16.0 on 2026-10-07 by source read of
CLAUDE.md:339:`transition.md`: the only ask between the delegation and the `phase.complete` write is
CLAUDE.md:348:On 1.15.0 the same block was gated on `mode="interactive"` OR a custom mode, so the flag was a
CLAUDE.md:350:blocks later in `transition.md`, which are skipped too (`verify-work.md` prints its own next-step
CLAUDE.md:355:`phase.complete` does not touch `PROJECT.md` (re-confirmed in the 1.16.0 worktree run) — moving
CLAUDE.md:359:`close_phase_todos` (#2433) moves every `.planning/todos/pending/*.md` whose `resolves_phase`
CLAUDE.md:360:matches to `completed/`. Re-grepped on gsd-core 1.16.0 on 2026-10-07: it exists in exactly one
CLAUDE.md:361:place, `execute-phase.md` (`<step name="close_phase_todos">`), positioned after `verify_phase_goal`
CLAUDE.md:364:UAT passes" and exits before reaching it. `verify-work.md` and `transition.md` have no todo-closing
CLAUDE.md:365:step, and neither does `complete-milestone.md`; `new-milestone.md` *tags* `resolves_phase` but
CLAUDE.md:374:`execute-phase.md` is the reference. Stale pending todos misreport `/gsd-progress` and
CLAUDE.md:379:`gsd-core/bin/lib/markdown-table.cjs` declares a `TABLE_SCHEMAS` registry and matches a table by its
CLAUDE.md:392:Quick Tasks table, which made `gsd-tools quick-tasks-append` — the write path behind `/gsd-quick` —
CLAUDE.md:399:`node ~/.claude/gsd-core/bin/gsd-tools.cjs quick-tasks-append --task probe` from a scratch dir
CLAUDE.md:402:**1.13.0 softened the Quick Tasks case only — the rule above is unchanged for the other three
CLAUDE.md:403:tables.** A `quick-tasks-migrate` command (#3730, `markdown-table.cjs`'s `migrateQuickTasksTable`)
CLAUDE.md:409:Verified against gsd-core 1.14.0 on 2026-09-25 by source read. **`/gsd-fast` and `/gsd-quick` don't
CLAUDE.md:410:run it the same way** (split from the prior single claim): `fast.md` runs it as a shell command
CLAUDE.md:411:whenever STATE.md has a Quick Tasks Completed section; `quick.md` only as a conditional prose
CLAUDE.md:412:instruction, depending on the model recognizing a legacy header first. **1.15.0 (#4736)
CLAUDE.md:413:moved `quick.md`'s Step 7c *append* onto the `quick-tasks-append` CLI** (new optional `--status`),
CLAUDE.md:415:is still prose. Re-read on 1.15.0, 2026-09-27; `markdown-table.cjs` is byte-identical to 1.14.0. **Not permission to add a column:** `markdown-table.cjs`...
CLAUDE.md:423:the GSD CLI, not just read by humans. Two gates bound the vocabulary — and, re-read from the
CLAUDE.md:424:installed 1.14.0 source on 2026-09-21 and again on 1.15.0 on 2026-09-27, the two forward-flip gates **do not accept the same list**:
CLAUDE.md:427:  that implement it**: `gsd-core/bin/lib/milestone.cjs:194` accepts only
CLAUDE.md:429:  `gsd-core/bin/lib/phase.cjs:3507` (was `:3344` on 1.14.0) accepts `/^(?:pending|in progress|gaps found)$/i` — the same
CLAUDE.md:431:  through the `phase.cjs` path but not through the `milestone.cjs` path. This section previously
CLAUDE.md:433:  `milestone.cjs`, which has never accepted `In Progress`.
CLAUDE.md:435:  so `complete`/`COMPLETE` also match). Verified against gsd-core 1.14.0 on
CLAUDE.md:436:  2026-09-25 and 1.15.0 on 2026-09-27: `milestone.cjs`'s `cmdRequirementsRevertPhase` gates the flip on
CLAUDE.md:437:  `/^complete$/i.test(current.trim())`; `phase.cjs` has no second revert implementation.
CLAUDE.md:444:against gsd-core 1.11.0 on 2026-08-29 and re-read from the installed source again on 1.14.0
CLAUDE.md:447:surface is rolled back to match (#2788 defect 2), so the two surfaces stay consistent while both
CLAUDE.md:453:column is untested against `markdown-table.cjs`'s declared `['Requirement','Phase','Status']`
CLAUDE.md:459:**For `gsd-verifier` (and anyone writing a VERIFICATION.md):** the agent's #4155 instruction says to
CLAUDE.md:472:**1.15.0 fixed the cause upstream (#4623), and the rule stays anyway.** Fingerprint v2 (`v2:sha256:…`,
CLAUDE.md:473:`verification.cjs`'s `isSharedPlanningDoc`) leaves the direct children of `.planning/` out of the
CLAUDE.md:485:recomputing with `gsd_run query verification.fingerprint <phaseDir> <files...>` is legitimate. Add a
CLAUDE.md:491:The plain `--files` flag on `gsd_run query commit` (or `gsd-tools commit`) **drops deletions**: a
CLAUDE.md:496:commit alongside the new ones. Added in 1.14.0: pass paths that were deleted or moved-away-from to
CLAUDE.md:505:### The gsd-core local `audit.cjs` patch is RETIRED — 1.12.0 fixed it upstream
CLAUDE.md:507:**Do not reapply it. Do not carry it forward.** On the 1.11.0 → 1.12.0 upgrade (2026-08-31) the
CLAUDE.md:508:installer backed up our patched `audit.cjs` as usual, and the **stock 1.12.0 file already contains
CLAUDE.md:511:- On-disk hash equals the manifest entry for `gsd-core/bin/lib/audit.cjs` (`74cd5c80…`), so the
CLAUDE.md:519:The patch survived three upgrades (1.9.1 → 1.10.0 → 1.11.0) and is now redundant.
CLAUDE.md:524:still adds the sentinel back in. Re-run on the 1.15.0 → 1.16.0 upgrade (2026-10-07): **10/10 PASS**,
CLAUDE.md:533:**Also fixed in 1.12.0 — `init.phase-op` resolves archived phases** (still holding on 1.16.0,
CLAUDE.md:534:re-probed 2026-10-07: `node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw`;
CLAUDE.md:539:1.13.0-era observation — where it previously returned
CLAUDE.md:542:`extract-learnings`, …) report a completed phase as *never executed* and suggest re-running
CLAUDE.md:543:execution against it. **The `find`-based workaround is no longer needed.** **1.15.0 (#4777) fixed a
CLAUDE.md:551:**Still broken on 1.16.0 — `milestone_name` read path (defect 2), eighth version running.**
CLAUDE.md:552:Re-probed 2026-10-07 in a throwaway worktree at tag `v5.8` (`fc6338a5`, no `REQUIREMENTS.md`, so
CLAUDE.md:556:(`gsd-core/bin/lib/roadmap-parser.cjs`) still reads only `milestone:` from STATE.md and scrapes
CLAUDE.md:560:Confirmed on 1.9.1, 1.10.0, 1.11.0, 1.12.0, 1.13.0, 1.14.0, 1.15.0 and now 1.16.0 — the **eighth**
CLAUDE.md:564:**RETIRED — the `⚠ stale hooks` statusline banner patch. 1.13.0 fixed it upstream (#4092).**
CLAUDE.md:565:**Do not reapply it. Do not carry it forward.** The 1.12.0-era defect: `gsd-check-update-worker.js`
CLAUDE.md:567:(pre-version-tracking)"*, and 1.12.0 added `gsd-node-runner.sh` to `MANAGED_HOOKS` without one — so
CLAUDE.md:571:The stock 1.13.0 file **ships `# gsd-hook-version: 1.13.0` on line 2**, so the patch is redundant.
CLAUDE.md:572:Verified on the 1.12.0 → 1.13.0 upgrade (2026-09-07) with zero local patching:
CLAUDE.md:575:**Why this section stays rather than being deleted outright:** the 1.13.0 installer reported
CLAUDE.md:578:correctly** — it was detecting our now-obsolete header patch against the 1.12.0 manifest, and
CLAUDE.md:581:backup (`from_version: 1.12.0`). The directory was deleted 2026-09-27, and the 1.16.0 installer
CLAUDE.md:585:**Re-checked on the installed 1.16.0 (2026-10-07): 33 of 33 MATCH, 0 DIFFER, 0 MISSING** — all
CLAUDE.md:591:manifest rather than assuming it. `gsd-node-runner.sh` carries `# gsd-hook-version: 1.16.0` on
CLAUDE.md:666:  All six `VITE_TEAM_NAME` consumers read it as a **module-level const**, so the value is fixed for the life of a bundle — if the displayed name change...
memory/feedback-discuss-phase-before-planning.md:33:**Why (root cause, traced 2026-09-02 against gsd-core 1.12.0):** `transition.md`'s
memory/feedback-discuss-phase-before-planning.md:37:right twice — `next.md` Route 6 (line 255) says `/gsd-discuss-phase <next-phase>`, and
memory/feedback-discuss-phase-before-planning.md:38:`transition.md`'s own `offer_next_phase` (line ~475) branches on whether CONTEXT.md exists — but both
memory/feedback-executor-premature-phase-complete.md:14:**How to apply:** After execute-phase, before celebrating, check the ROADMAP phase line/progress row. If verifi...
memory/gsd-core-migration-2026-08-03.md:3:description: GSD toolchain migrated from archived get-shit-done-cc to @opengsd/gsd-core 1.9.1 — CLI is now gsd_run/gsd-tool...
memory/gsd-core-migration-2026-08-03.md:24:**The `query <verb>` surface survived** — `gsd_run query phase.complete N`,
memory/gsd-core-migration-2026-08-03.md:27:`node ~/.claude/gsd-core/bin/gsd-tools.cjs`, so `node <that path> query ...` is equivalent and is
memory/gsd-core-migration-2026-08-03.md:31:untracked files. `gsd_run query commit "<msg>" --files <new-untracked-path>` returns
memory/gsd-core-migration-2026-08-03.md:36:delegation at `verify-work.md:667`, unconditional "marked complete" at `:672`, interactive block
memory/gsd-core-migration-2026-08-03.md:37:at `transition.md:120-122` still gating the write at `:169`.
memory/gsd-commit-files-drops-deletions.md:3:description: "gsd-tools commit --files still drops staged deletions; 1.14.0 adds --files-removed (the fix) and a skipped_f...
memory/gsd-commit-files-drops-deletions.md:11:`node ~/.claude/gsd-core/bin/gsd-tools.cjs commit "<message>" --files <paths>` scopes the underlying
memory/gsd-commit-files-drops-deletions.md:19:**gsd-core 1.14.0 changes this in two ways** (verified 2026-09-15 in a scratch repo, not from the
memory/gsd-commit-files-drops-deletions.md:21:- **`--files-removed <paths>` is the fix (#4208)** — a second path list for removed paths.
memory/gsd-planner-escapes-ampersands.md:18:`perl -pi -e 's/&amp;/&/g'` over the PLAN.md files, then re-run the probe to confirm
memory/gsd-planner-escapes-ampersands.md:22:**1.15.0 changed the detection step. The probe no longer catches this.** `check verify-command-paths`
memory/gsd-planner-escapes-ampersands.md:23:(#4730, `verify-command-grounding.cjs`'s `decodeEntityAmps`) now decodes `&amp;` → `&` before
memory/gsd-planner-escapes-ampersands.md:27:The perl fix is still harmless if you want literal `&&` on disk. Re-read 2026-09-27.
memory/gsd-decision-bullet-second-colon.md:10:colon**. The three regexes live in `~/.claude/gsd-core/bin/lib/decisions.cjs:36-57`;
memory/gsd-decision-bullet-second-colon.md:25:**FIXED in gsd-core 1.15.0 (#4960, plus the code-span fix).** Red-checked 2026-09-27: the same two
memory/gsd-decision-bullet-second-colon.md:27:"ignored unparseable decision bullet" under the 1.14.0 `decisions.cjs`, and to both D-04 and D-05
memory/gsd-decision-bullet-second-colon.md:28:under 1.15.0. The separator is now the last bare colon before the closing `**`, and backticked
memory/gsd-plan-decision-coverage-gate.md:15:3. **XML tag bodies** — `extractXmlTagBodies` (`~/.claude/gsd-core/bin/lib/check-command-router.cjs:207`, called at `:24...
memory/gsd-plan-decision-coverage-gate.md:17:**Correction (verified against gsd-core on 2026-09-16, Phase 96):** surface 3 supersedes this file's earlier claim that th...
memory/gsd-phase-completion-not-automatic.md:3:description: "/gsd-verify-work claims 'Phase N marked complete' without writing it; run gsd_run query phase.complete N. ...
memory/gsd-phase-completion-not-automatic.md:15:~/.claude/gsd-core/bin/gsd_run query phase.complete N   # updates ROADMAP.md, STATE.md, REQUIREMENTS.md
memory/gsd-phase-completion-not-automatic.md:18:**Re-verified against GSD Core 1.9.1 on 2026-08-03** — the bug survived the migration off the
memory/gsd-phase-completion-not-automatic.md:21:**Why:** `verify-work.md:667` delegates the transition as prose ("Read and follow
memory/gsd-phase-completion-not-automatic.md:22:`transition.md`") rather than a CLI call — the only state mutation in these workflows that
memory/gsd-phase-completion-not-automatic.md:23:isn't a deterministic CLI invocation. `transition.md:120-122` then blocks on an interactive
memory/gsd-phase-completion-not-automatic.md:24:confirmation (this project is `mode: interactive`), and the actual write at `transition.md:169`
memory/gsd-phase-completion-not-automatic.md:25:sits behind that gate. Meanwhile `verify-work.md:672` prints the success line unconditionally.
memory/gsd-phase-completion-not-automatic.md:40:`gsd_run query audit-uat`. Related: [[feedback-executor-premature-phase-complete]].
memory/gsd-security-auditor-filename-fixup.md:12:**Why:** GSD's detection glob is `*-SECURITY.md` (State A audit detection in secure-phase.md step 1, and the `init.ver...
memory/MEMORY.md:28:- [gsd commit --files drops deletions](gsd-commit-files-drops-deletions.md) — use 1.14.0's `--files-removed` for deletes/renames; message is posi...
memory/MEMORY.md:29:- [verification.status "stale" is usually REQUIREMENTS.md](gsd-verification-stale-from-requirements-md.md) — covered_files includes planning file...
memory/MEMORY.md:43:- [Phase completion is not automatic](gsd-phase-completion-not-automatic.md) — verify-work *claims* "Phase N marked complete" without writing it;...
memory/MEMORY.md:48:- [Decision bullet: no second colon](gsd-decision-bullet-second-colon.md) — the blocking coverage gate fails on PARSE (`covered: 0`) when a `D-NN...
memory/MEMORY.md:49:- [Planner escapes ampersands](gsd-planner-escapes-ampersands.md) — gsd-planner writes `&amp;&amp;` into `<automated>` blocks; since 1.15.0 `chec...
memory/MEMORY.md:56:the `gsd-tools commit --files` call must explicitly include the deleted paths:
memory/MEMORY.md:78:- [Probe before re-running prod commands](feedback-confirm-ambiguous-prod-commands.md) — "run X" may mean "I ran X"; check state read-only first,...
memory/gsd-ui-probe-overfires-all-categories.md:11:`/gsd-ui-phase` step 9.5's `ui-consideration-probe.cjs` is maximally permissive: on Phase 98 it
memory/gsd-verification-stale-from-requirements-md.md:11:`gsd_run query verification.status <phase_dir>` returns `stale` when any file in that report's
memory/gsd-verification-stale-from-requirements-md.md:57:**Upstream fix in gsd-core 1.15.0 (#4623): fingerprint v2.** Direct children of `.planning/` are
memory/gsd-record-session-zeroes-phase-progress.md:11:`gsd_run query state.record-session` reports `updated: [... "progress.completed_phases",
memory/gsd-record-session-zeroes-phase-progress.md:15:It corrupts in both directions.** Two observations on gsd-core 1.13.0:
memory/gsd-record-session-zeroes-phase-progress.md:26:`/gsd-plan-phase 97`).** `gsd_run query state.planned-phase --phase 97 --plans 2` reported
memory/gsd-record-session-zeroes-phase-progress.md:39:progress table (a planned phase's row stays `0/TBD | Not started` — verified against `1518e484`).
memory/gsd-record-session-zeroes-phase-progress.md:42:phase close (2026-09-17, end of `/gsd-verify-work 97`).** `gsd_run query phase.complete 97` wrote
memory/gsd-record-session-zeroes-phase-progress.md:53:`roadmap_updated: true` / `state_updated: true` were both real (the 1.12.0 honesty fix holds), and
memory/gsd-record-session-zeroes-phase-progress.md:100:1. **At phase start** — `gsd_run query state.begin-phase --phase 98 --name ... --plans 3` reported
memory/position-vocabulary-current.md:22:**How to apply:** Never quote a position list from memory — re-read `Position.java` / `POSITIONS` before stating it; any cha...
memory/gsd-ui-researcher-prewrites-empty-considerations.md:13:covered, 0 backstop, 0 unresolved"** in prose. The actual `ui-consideration-probe.cjs` run at
memory/gsd-ui-researcher-prewrites-empty-considerations.md:29:`node script.cjs` — a large `node -e '…'` script gets torn apart by zsh globbing (parentheses,
memory/gsd-ui-researcher-prewrites-empty-considerations.md:32:(`plan-phase.md` `## UI Considerations` rule + its no-silent-drops quality gate) — so
```

Count: 138 hits, 81 in CLAUDE.md and 57 in memory (47 memory files scanned, 17 with hits).

## Intersection ledger

Header: `| ID | Changelog entry | Grep hits touched (file:line) | Probe + command | Installed-tree anchor (verbatim) | Verdict | Action |`. CLAUDE.md line numbers in this ledger refer to CLAUDE.md at commit bcf210bd (after Task 1, before the Task 2 edits), the file the grep list was taken from.

| ID | Changelog entry | Grep hits touched (file:line) | Probe + command | Installed-tree anchor (verbatim) | Verdict | Action |
|---|---|---|---|---|---|---|
| CL-01 | arguments block (#4780, #5145) | none | none | n/a | no claim | none |
| CL-02 | `/gsd-fast` in CLAUDE.md entry-point list (#5110) | none (this repo's CLAUDE.md is hand-written) | none | n/a | no claim | none |
| CL-03 | compile cache (#5183, #5191) | none | none | n/a | no claim | none |
| CL-04 | `roadmap analyze` `checkbox_conflict` (#4757, #5146) | memory/gsd-record-session-zeroes-phase-progress.md (ROADMAP-checkbox-authoritative advice), memory/feedback-executor-premature-phase-complete.md:14 | none here (memory claim) | n/a | no CLAUDE.md claim | Plan 03 |
| CL-05 | PreToolUse guard budget (#5180, #5185) | none | none | n/a | no claim | none |
| CL-06 | roadmap analyze reads own checkbox (#4965, #5063) | memory/gsd-record-session-zeroes-phase-progress.md | none here | n/a | no CLAUDE.md claim | Plan 03 |
| CL-07 | secret-read guard (#5047) | none | none | n/a | no claim | none |
| CL-08 | debugger knowledge base is not a session (#4869, #5011, #5041) | CLAUDE.md:205 (`.planning/debug/` open-sessions row), CLAUDE.md:206 | source read `bin/lib/audit.cjs` `scanDebugSessions`; `ls .planning/debug/` shows only `resolved` | `const DEBUG_KNOWLEDGE_BASE_FILENAME = 'knowledge-base.md';` ... `if (entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME) continue;` ("Ignores the resolved/ subdirectory and the debugger's knowledge base.") | HOLDS on 1.16.0 | Added one clause to the open-sessions row (the debugger's `knowledge-base.md` is a document, skipped by name). No classification row added, `.planning/seeds/` rows untouched |
| CL-09 | TDD unittest RED (#4970, #5062) | none | none | n/a | no claim | none |
| CL-10 | `/gsd-pause-work` active phase (#4966) | none | none | n/a | no claim | none |
| CL-11 | `milestone: null` normalizer (#5111) | CLAUDE.md defect-2 paragraph ("Still broken on 1.16.0 — `milestone_name` read path"), memory/gsd-record-session-zeroes-phase-progress.md | defect 2 already re-probed in 118-01 (T5); this entry normalizes YAML null in the `milestone:` field, not the `milestone_name` read path | 118-01 T5: `"milestone_name": null` against STATE.md `milestone_name: Backups & Test Types` | does not touch the defect-2 claim | defect-2 paragraph keeps its 118-01 stamp; memory half to Plan 03 |
| CL-12 | gsd-verifier resolves gsd-tools (#5004, #5142) | none | none | n/a | no claim | none |
| CL-13 | installer extended-hook crash (#5207, #5208) | none | none | n/a | no claim | none |
| CL-14 | verification status enum, one stale route (#5118, #5131) | CLAUDE.md:472-479 ("The `stale` status now routes to `gsd-verifier`"), memory/gsd-verification-stale-from-requirements-md.md | source read `bin/lib/verification.cjs` and `workflows/verify-work.md` | `* \`stale\` has ONE route: \`execute-phase\`. Its regenerating action is the shared step \`gsd-core/workflows/execute-phase/steps/verify-phase-goal.md\` (execute-phase's verify_phase_goal, which verify-work's stale arm includes too): it re-runs the verifier, which regenerates VERIFICATION.md and its digest (#4682, #4887).`; verify-work.md: "`PHASE_VERIFICATION_STATUS` is `stale` (#4682/#5118)" | The old sentence is DISPROVED as worded (stale does not route to `gsd-verifier`; it routes to `execute-phase`, whose step re-runs the verifier, and verify-work runs the same step) | Replaced the sentence with the 1.16.0 route and its anchor. Memory half to Plan 03 |
| CL-15 | `summary-extract` malformed frontmatter (#5013, #5070) | none | none | n/a | no claim | none |
| CL-16 | gate-verb exit codes (#5170, #5171) | the D-16 grep, see `## Gate-verb grep (D-16)` | grep over `scripts`, `.github/workflows`, CLAUDE.md, memory | n/a | zero scripted or documented uses assuming exit 0 | none (D-16 result recorded) |
| CL-17 | local-day dates for `quick-tasks-append` (#4905, #5043) | CLAUDE.md:392, :399, :402-415 (planning-tables quick-tasks paragraphs) | `quick-tasks-append --task probe-118` in a scratch dir holding a copy of STATE.md, at UTC 2026-10-08T03:40Z / local 2026-10-07 23:40 EDT | returned `"row": "\| 6 \| probe-118 \| 2026-10-07 \| — \| — \|"`, `"variant": "no-status"`; source read of `quick.md`/`fast.md`: `gsd_run quick-tasks-append --task "$TASK"`, `gsd_run quick-tasks-migrate \|\| true`, `If the table already exists in a legacy (pre-registry) column format, first run \`gsd_run quick-tasks-migrate\`` | HOLDS: Date column is the local day | Rewrote the paragraph's stamp: removed "byte-identical to 1.14.0" and the 1.15.0 chain, stated the 1.16.0 anchors and the probe |
| CL-18 | manager ROADMAP checkbox projection (#4982, #5064) | none | none | n/a | no claim | none |
| CL-19 | green `/gsd-verify-work` does not stale its own report (#5105, #5114) | CLAUDE.md:459-485 (fingerprints section), memory/gsd-verification-stale-from-requirements-md.md | source read `workflows/verify-work.md`, `workflows/secure-phase.md` | `the completion verb computes the persisted \`status\` itself, #5105 R1`; secure-phase: "it compares against the LAST \`## Security Audit\` block and skips the write entirely when nothing material changed (#5105 R3 ...)" | HOLDS, does not contradict the CLAUDE.md rule (listing REQUIREMENTS.md still earns nothing) | none in CLAUDE.md; memory half to Plan 03 |
| CL-20 | one scope resolver (#5164, #5168) | none | none | n/a | no claim | none |
| CL-21 | resolved UAT issue no longer blocks (#4983, #5066) | the deleted "1.15.0 touched the phase-completion predicate" paragraph (CLAUDE.md:375, Task 1) | covered by W1 deletion | n/a | the predicate narrative was not an operator rule | deleted under W1 (D-05) |
| CL-22 | progress, stats, init, roadmap analyze, state.json agree on phase state (#5060, #5077) | memory/gsd-record-session-zeroes-phase-progress.md (progress `percent`), MEMORY.md:~30 | Plan 03 re-probes per state verb; this plan captured the `phase.complete` STATE progress before and after | STATE `progress:` before `completed_phases: 2 ... completed_plans: 6 ... percent: 50`, after `completed_phases: 3 ... completed_plans: 6 ... percent: 75`, plus `preservation_warnings ... "reason": "preserved-over-disagreeing-derived"` | `phase.complete` still leaves `completed_plans` at its stored value while `completed_phases` moves | Plan 03 |
| CL-23 | `/gsd-quick` pre-commit when `use_worktrees` unset (#4977, #5025) | none (config pins `use_worktrees: false`) | none | n/a | no claim | none |
| CL-24 | `check prohibition-enforcement` (#5219, #5220) | none | none | n/a | no claim | none |
| CL-25 | SKILL.md bare `gsd-tools` (#4995, #5075) | CLAUDE.md:268 (`Bash(gsd_run:*)` and `Bash(gsd-tools:*)` allowlist entries) | none needed: the allowlist covers both spellings and the claim is a permission entry, not a version claim | n/a | no claim falsified | none |
| CL-26 | `context_coverage_gate` read (#5139, #5144) | memory/gsd-plan-decision-coverage-gate.md:15, :17 | none here | n/a | no CLAUDE.md claim | Plan 03 |
| CL-27 | `frontmatter set/merge` (#5105, #5114) | none | none | n/a | no claim | none |
| CL-28 | `gates.*` toggles take effect (#4974, #5076) | CLAUDE.md phase-completion section (Task 1), memory/gsd-phase-completion-not-automatic.md:21-25 | W1, W2 | `<if mode="interactive" AND="gates.confirm_transition != false">`; `config-set` returned `"updated": true` | ADOPTED | CLAUDE.md done in Task 1; memory half to Plan 03 |
| CL-29 | `GSD_HOME` config seed (#3532, #4976, #5015) | none | none | n/a | no claim | none |
| CL-30 | fingerprint v3 (#5095, #5103) | CLAUDE.md:472-473 ("1.15.0 fixed the cause upstream (#4623) ... Fingerprint v2"), memory/gsd-verification-stale-from-requirements-md.md:57 | source read `bin/lib/verification.cjs` | `const FINGERPRINT_VERSION = 3;`, `const KNOWN_FINGERPRINT_VERSIONS = new Set([1, 2, 3]);`, "v3 (#5095, ADR-5057 Phase 2) — v2 PLUS: (a) report-shaped declared paths (\`isVerificationReportPath\`) are filtered before hashing — a report is never an input to its own digest (#4857)", "A stored digest names its own version (\`v<N>:sha256:…\`), and \`readVerificationStatus\` recomputes under the STORED version" | HOLDS and extends: new reports are `v3:`, old reports keep their own semantics | Restamped the section to 1.16.0 / 2026-10-07 with v3 and the anchors. The rule against listing REQUIREMENTS.md / ROADMAP.md / STATE.md stays (it earns nothing under v2 or v3). Memory half to Plan 03 |
| CL-31 | one PlanningDoc owner, STATE.md field writers (#4906, #5007, #5022) | CLAUDE.md:285, :287-294 (routing paragraph and its two stamps), memory/feedback-discuss-phase-before-planning.md:33-38 | source read `state-transition.cjs`, `state-document.cjs`, `transition.md`, `next.md`; plus the Task 1 worktree `phase.complete` that wrote `status: planning`, `Status: Ready to plan`, `stopped_at: Phase 118 complete, ready to plan Phase 119` | `const statusValue = intent.isLastPhase ? 'All phases complete' : 'Ready to plan';`; `` `Phase ${intent.phaseNum} complete${intent.nextPhaseNum ? `, ready to plan Phase ${intent.nextPhaseNum}` : ''}` ``; `'ready to plan': 'planning',`; `Stopped at: Phase [X] complete, ready to plan Phase [X+1]`; `**Route 6: Phase complete, next phase exists → advance**` ... `→ Next action: \`/gsd-discuss-phase <next-phase>\``; `ls .planning/phases/*[X+1]*/*-CONTEXT.md 2>/dev/null \|\| true` | HOLDS: defect and operator rule both stand on 1.16.0 | Collapsed the two stamp sentences into one current stamp with content anchors; removed the `:1668`/`:1732` line numbers; added the `gates.confirm_transition` side effect on the in-session block. The NN-CONTEXT.md operator rule and its justification untouched. Memory half (it cites `line 255`, `line ~475`, 1.12.0) to Plan 03 |
| CL-32 | mempalace gate wording (#5173, #5184) | none | none | n/a | no claim | none |
| CL-33 | `phase.plan-index` seam (#4906, #5026, #5028) | none | none | n/a | no claim | none |
| CL-34 | dispatch sentinels out of git status (#5086, #5154) | none | none | n/a | no claim | none |
| CL-35 | `effort sync` (#4988, #5160) | none | none | n/a | no claim | none |
| CL-36 | `/gsd:phase`, `/gsd:capture --backlog` spellings (#5002, #5044) | memory/feedback-gsd-command-hyphen-form.md (index line; no grep hit because the note carries no version stamp or verb) | none here | n/a | no CLAUDE.md claim (CLAUDE.md uses `/gsd-<name>` throughout) | Plan 03 re-verifies the hyphen-form note |
| CL-37 | swift-testing RED (#4957, #5055) | none | none | n/a | no claim | none |
| CL-38 | `roadmap update-plan-progress` keeps Status cell prose (#4925, #4931) | none in CLAUDE.md (the ROADMAP-progress header row names columns only) | none | n/a | no claim | none |
| CL-39 | `/gsd-debug` symptoms (#5012, #5087) | none | none | n/a | no claim | none |
| CL-40 | Vitest RED adapter (#4701) | none | none | n/a | no claim | none |
| CL-41 | unknown runtime refused, `gsd_run` launcher home list (#5169, #5206) | CLAUDE.md:330-334 (`gsd_run` not on PATH, `exec`s node), memory/gsd-core-migration-2026-08-03.md:24-27 | `command -v gsd_run`; `head -30 ~/.claude/gsd-core/bin/gsd_run` | `command -v gsd_run` printed nothing (rc 1); `exec node "$dir/gsd-tools.cjs" "$@"` | HOLDS: `bin/gsd_run` is still the thin exec launcher and still not on PATH | Re-stamped the sentence in the phase-completion section with both anchors. Memory half to Plan 03 |
| CL-42 | `gap_closure` in plan index (#4924, #4934) | none | none | n/a | no claim | none |
| CL-43 | open debug sessions under a workstream (#5042, #5155) | CLAUDE.md:205-206 (`.planning/debug/` rows) | source read `bin/lib/audit.cjs` `auditOpenArtifacts` | `// #5042: debug sessions are shared project state; workflow writers use the root .planning/debug directory even when a workstream is active.` | HOLDS; this repo uses no workstream, so the rows are unaffected | none beyond the CL-08 clause |
| CL-44 | installer completion message (#4567, #5216) | none | none | n/a | no claim | none |
| CL-45 | `audit.enabled` config (#4975, #5023) | none | none | n/a | no claim | none |
| CL-46 | `roadmap upgrade` and `phase complete` through the PlanningDoc seams, flips the real plan bullet (#5217, #5218) | CLAUDE.md:423-437 (REQUIREMENTS-enum section, both allowlists and the revert gate), CLAUDE.md phase-completion section, memory/gsd-record-session-zeroes-phase-progress.md | Task 1 worktree `phase.complete 118`; source read of the two allowlists | worktree ROADMAP diff flipped the Phase 118 checkbox and both `118-0N-PLAN.md` plan bullets; `phase.cjs`: `if (/^(?:pending\|in progress\|gaps found)$/i.test(current.trim())) {` under `// #2788: accept \`Gaps Found\` too`; `milestone.cjs`: `if (/^(pending\|gaps found)$/i.test(current.trim())) {` and `if (/^complete$/i.test(current.trim())) {` | HOLDS; the asymmetry between the two forward-flip allowlists is unchanged | Replaced the `milestone.cjs:194` and `phase.cjs:3507` line numbers (drifted again to 3704 on 1.16.0) with content anchors; restamped the lead-in and revert sentence to 1.16.0 / 2026-10-07; deleted the "previously stated one combined list" drift note. Memory half to Plan 03 |
| CL-47 | `--ws` forwarded to skills (#4772, #5147) | none | none | n/a | no claim | none |
| CL-48 | `/gsd-quick` worktree decisions (#4996, #5078) | none | none | n/a | no claim | none |
| CL-49 | codebase-drift gate (#5134, #5137) | none | none | n/a | no claim | none |

Line-number citation rows (D-04):

| ID | Citation (quoted) | Location | Content search in the installed file | Replacement |
|---|---|---|---|---|
| LN-1 | "`state-transition.cjs:1668` and `:1732`" | CLAUDE.md:285 | `grep -n "Ready to plan\|ready to plan Phase" state-transition.cjs` still hits lines 1668 and 1732 on 1.16.0 | the two code lines quoted verbatim (see CL-31); no line number |
| LN-2 | "`gsd-core/bin/lib/milestone.cjs:194`" | CLAUDE.md:427 | `grep -n "pending\|gaps found" milestone.cjs` hit line 194 | `milestone.cjs` plus `if (/^(pending\|gaps found)$/i.test(current.trim()))` |
| LN-3 | "`gsd-core/bin/lib/phase.cjs:3507` (was `:3344` on 1.14.0)" | CLAUDE.md:429 | same grep found the line at 3704, the drift the citation form invites | `phase.cjs` plus `if (/^(?:pending\|in progress\|gaps found)$/i.test(current.trim()))` under the "#2788: accept `Gaps Found` too" comment; the was-on note deleted |

Hits that no CL bullet touches (listed once, they keep their stamp, D-15): CLAUDE.md:491-496 (`gsd commit --files` section; no CL bullet names `commit` or `--files-removed`), the REQUIREMENTS-enum "fails silently in both directions" behavior (kept at its 1.11.0 stamp and now says so), the `audit.cjs` patch retirement narrative and the 33-hook check (restamped in 118-01 because re-run), the `Planning Directory Archive Policy` divergence notes, and the CLAUDE.md hits outside the GSD section (CLAUDE.md:142, :172, :221: testing and archive-policy prose that cites guard behavior, not a gsd-core claim). Memory hits not named in a CL row (docker-wedge, estimate-actuals, security-auditor-filename, ui-probe, ui-researcher, position-vocabulary, planner-ampersands, decision-bullet-second-colon) are Plan 03's to confirm as untouched.

Seed check (the 2026-10-05 todo's bullets, D-14): #5095 is CL-30, #5118 is CL-14, #4974 is CL-28, #5170 is CL-16, #4869 is CL-08, #4905 is CL-17, #5060 is CL-22. The eighth seed (local-patches notice) is T4 in 118-01-SUMMARY. All seven numbers appear in the ledger above.

## Gate-verb grep (D-16)

Command, run over `scripts`, `.github/workflows`, `CLAUDE.md` and the memory dir (`$M`) after the Task 2 edits:

```
grep -rn -E 'phase[ .]uat-passed|verify[ .](artifacts|plan-structure|phase-completeness|references|commits|key-links)' scripts .github/workflows CLAUDE.md $M
```

Output:

```
CLAUDE.md:323:`phase uat-passed --require-verification` pre-check before the delegation; it verifies the report,
```

A second grep for the other gate verbs the changelog entry names or implies, `verify[ .](schema-drift|context-drift|codebase-drift)|check (prohibition-enforcement|verify-codebase-drift)` over the same paths, printed nothing (0 lines). Those verbs stay payload mode per the changelog (a blocking verdict is still exit 0), so no script could assume otherwise.

Gate-verb hits: 1

The single hit is this plan's own new prose in the phase-completion section, describing verify-work's new pre-check. It documents no invocation and assumes no exit code, so nothing to fix. `scripts/` and `.github/workflows/` have no hit, so nothing is handed to the operator. Zero scripted or documented uses assumed exit 0.

## CLAUDE.md sentences deleted in Task 2, with their ledger rows

- CL-30 / CL-14: "The `stale` status now routes to `gsd-verifier` rather than looping back into `/gsd-verify-work`." Disproved as worded, replaced by the `execute-phase` route sentence.
- CL-30: "**1.15.0 fixed the cause upstream (#4623), and the rule stays anyway.** Fingerprint v2 (`v2:sha256:…`) ... every v1 report written before 2026-09-27 keeps v1 semantics" folded into the 1.16.0 v3 paragraph (the facts that still hold were re-derived with anchors; the "before 2026-09-27" date qualifier was dropped because the stored-version rule is the actual mechanism).
- CL-31: "Mechanism re-checked against gsd-core 1.14.0 on 2026-09-26 and again against 1.15.0 on 2026-09-27 by source read (`state-transition.cjs:1668` and `:1732`, ...)" and "Verified against gsd-core 1.14.0 on 2026-09-25, and unchanged on 1.15.0 (2026-09-27), by source read (...)" replaced by one 1.16.0 stamp (LN-1).
- CL-17: "Verified against gsd-core 1.14.0 on 2026-09-25 by source read.", "(split from the prior single claim)", "**1.15.0 (#4736) moved `quick.md`'s Step 7c *append* onto the `quick-tasks-append` CLI**", "Re-read on 1.15.0, 2026-09-27; `markdown-table.cjs` is byte-identical to 1.14.0." (drift history, D-04). The facts that hold are restated under the 1.16.0 stamp.
- CL-46: "(was `:3344` on 1.14.0)", "This section previously stated one combined three-value list attributed to both files — that was wrong for `milestone.cjs`, which has never accepted `In Progress`." and "re-read from the installed source again on 1.14.0 (2026-09-21) — see the asymmetric two-file breakdown above, which corrects this section's former single combined-list claim" (drift history, D-04; LN-2, LN-3).

## Cross-reference sweep

Every GSD-section sentence that points at text this plan rewrote or deleted, after the edits:

- Routing paragraph: "described under "Phase completion" below" points at the renamed `### Phase completion — still verify the checkbox after `/gsd-verify-work`` heading, which exists.
- Phase-completion section: "keep the checkbox grep above" and "Turning off the confirmation above does not change this" both point at text inside the same section, which exists.
- Planning-tables section: "the rule above is unchanged for the other three tables" points at the unchanged opening paragraphs.
- REQUIREMENTS-enum section: its former back-reference to the "asymmetric two-file breakdown above" was deleted with the sentence, and "see the asymmetric ..." no longer appears anywhere.
- No sentence anywhere still says "wall above", "same root cause" or "Why it silently fails" (the adjacency-edge grep prints nothing). The only other `grep -n "above\|below"` hits in the GSD section point at text that exists.

## Verification run before the Task 2 commit

- Headings: the diff between the phase-base commit's `###` headings (minus the phase-completion one) and the current ones is empty, and exactly one `### Phase completion` heading exists.
- No `.cjs:NNN` line-number citation and no bare backticked `:NNN` remains in CLAUDE.md.
- The two `.planning/seeds/` classification rows are still two (`grep -E '^\| `.planning/seeds/`' CLAUDE.md` prints both a `stays live` and an `archive` row), and `git ls-files -- .planning/milestones/seeds/` still lists SEED-002.
- Doc-links in a clean `git stash create` worktree: see the commit paragraph below.

## Hand-offs to Plan 03

Memory rows routed by the ledger (Plan 03 owns them, D-18): `gsd-phase-completion-not-automatic.md` (CL-28, CL-41-style citations `verify-work.md:667` / `transition.md:120-122` / `:169` are line numbers into gsd-core, and the verdict is now ADOPT); `gsd-verification-stale-from-requirements-md.md` (CL-14, CL-19, CL-30); `feedback-discuss-phase-before-planning.md` (CL-31, cites `line 255`, `line ~475`, 1.12.0); `gsd-record-session-zeroes-phase-progress.md` (CL-04, CL-06, CL-11, CL-22, CL-46; use the Task 1 STATE `progress:` before and after blocks and the `preservation_warnings` entry); `gsd-core-migration-2026-08-03.md` (CL-28, CL-41; same stale line numbers); `gsd-plan-decision-coverage-gate.md` (CL-26); `feedback-gsd-command-hyphen-form.md` (CL-36); `feedback-executor-premature-phase-complete.md` (CL-04, CL-46). Also for Plan 03: the worktree `phase.complete` printed `gsd: warning — milestone 'v5.9' is asserted in STATE.md but matches no ROADMAP heading ...`, and it left `completed_plans` at 6 while `completed_phases` moved 2 to 3.

First real-world confirmation of the adopted flag: Phase 118's own `/gsd-verify-work` close if it runs after this plan, otherwise Phase 119's close. A hand-off, not verified here.

## Task commits

`git show --stat --first-parent --pretty=oneline` for each:

```
bcf210bd docs(118-02): probe gates.confirm_transition on gsd-core 1.16.0
 .planning/config.json | 3 +  ;  118-02-SUMMARY.md (new, partial) ;  CLAUDE.md | 129 ++++-------
767af1af docs(118-02): re-verify changelog-touched CLAUDE.md claims on gsd-core 1.16.0
 CLAUDE.md | 95 +++++++++++++++++++++++++++++++++++++--------------------------
```

No deletions in either commit (`git show --first-parent --diff-filter=D` printed nothing). Doc-links ran in a clean `git stash create` worktree before each commit. Task 1's first run scored 5 passed / 1 failed because the then-untracked SUMMARY was cited by the new CLAUDE.md text and was absent from the clean checkout; staging the SUMMARY into the Task 1 commit fixed it (that is why the partial SUMMARY is in `bcf210bd`). Both final runs: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. All scratch worktrees (probe, two doc-links checks per task) and the fetched changelog directory were removed; `git worktree list` shows only the main worktree. Live ROADMAP Phase 118 and DOC-25 rows are still unchecked.

## Deviations from Plan

None - plan executed exactly as written. Two notes that are not deviations: the Task 1 SUMMARY was committed with the CLAUDE.md/config commit rather than with the final metadata (forced by the doc-links gate, above), and the changelog window held a single release (1.16.0), so `Releases covered:` names one version.

## Auth gates

None.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or schema change. The one live behaviour change is the `gates.confirm_transition: false` key, mitigated per T-118-04 (adopt criteria a-c met, one scoped key, read back through `config-get`, revertible with git). Probe worktrees were created and removed per T-118-03; no state-writing verb ran in the live tree.

## Decisions Made

- Adopt `gates.confirm_transition: false` with `mode` left `interactive` (all three adopt criteria met).
- Keep the checkbox grep and the `phase.complete N` fallback: verify-work's "marked complete" line is still printed unconditionally after the delegation (W4).
- Restamp the UAT-todos paragraph on its own evidence; it is unaffected by the flag (W6).
- Disproved and rewrote the "stale routes to gsd-verifier" sentence (CL-14).

## Self-Check: PASSED

- FOUND: `/Users/jaime/workspace/futbold/CLAUDE.md`, `/Users/jaime/workspace/futbold/.planning/config.json`, this SUMMARY.
- FOUND commits: bcf210bd, 767af1af (`git merge-base --is-ancestor` against HEAD).
- `config-get gates.confirm_transition` prints `false`; `config-get mode` prints `"interactive"`.
- Live ROADMAP Phase 118 row and the DOC-25 row still unchecked; only the main worktree is registered.
- Frontend and backend suites do not apply: nothing under `frontend/` or `backend/` changed.
