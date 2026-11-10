---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
plan: 01
subsystem: tooling
tags: [gsd-core, upgrade, probes, claude-md]
requires: []
provides:
  - gsd-core 1.16.0 installed by the operator and proven healthy
  - audit sweep, init.phase-op 87, 33-hook check and defect-2 probe recorded verbatim with a T1-T5 ledger
affects: [118-02, 118-03]
tech-stack:
  added: []
  patterns: [throwaway-worktree probes, verbatim evidence in SUMMARY with conclusion plus stamp in CLAUDE.md]
key-files:
  created: []
  modified:
    - CLAUDE.md
    - .planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md
key-decisions:
  - "Defect 2 not fixed on 1.16.0 (null vs Backups & Test Types): monitor todo stays pending, restamped to the eighth version"
  - "1.16.0 installer printed no local-patches notice: prediction replaced with the observed outcome"
requirements-completed: [TOOL-03, TOOL-04]  # left unchecked in REQUIREMENTS.md until phase close (D-01)
duration: continuation segment ~20min (Tasks 2-3; Task 1 was the operator checkpoint)
completed: 2026-10-07
status: complete
actuals:
  tokens: 8000
  tasks: 3
  commits: 2
plan_head_before: 51073a5fdf46b5ef028d2fc6e6c2461cbf3ce76b
plan_head_after: 0a301d599a9007127db93d59d53ea639d4feba57
---

# Phase 118 Plan 01: gsd-core 1.16.0 upgrade and standing probes Summary

gsd-core 1.16.0 installed by the operator and healthy; the audit sweep (10/10), init.phase-op 87 and all 33 manifest hooks hold on it, while defect 2 (`milestone_name` null at tag v5.8) is still present for the eighth version, so its monitor todo is restamped rather than closed.

## Pre-install record (verbatim)

Recorded 2026-10-07 by the executor, read-only toward `~/.claude`. VERSION read 1.15.0, so the install had not happened before prep.

`date +%F`:

```
2026-10-07
```

`cat ~/.claude/gsd-core/VERSION`:

```
1.15.0
```

`node ~/.claude/gsd-core/bin/gsd-tools.cjs runtime-identity --raw`:

```
{"packageName":"@opengsd/gsd-core","version":"1.15.0"}
```

`test -e ~/.claude/gsd-local-patches && echo present || echo absent`:

```
absent
```

Manifest `version` field of `~/.claude/gsd-file-manifest.json` (read with `node -e`):

```
1.15.0
```

### Package legitimacy and D-10 target (T-118-SC)

`npm view @opengsd/gsd-core version` (the D-10 target is whatever latest is at install time):

```
1.16.0
```

`npm view @opengsd/gsd-core@latest maintainers`:

```
[
  'trek-e <trekkie@nomorestars.com>',
  'solvely-colin <colin@solvely.net>',
  'jeremymcs <jeremy@fluxlabs.net>'
]
```

`npm view @opengsd/gsd-core@1.15.0 maintainers`:

```
[
  'trek-e <trekkie@nomorestars.com>',
  'solvely-colin <colin@solvely.net>',
  'jeremymcs <jeremy@fluxlabs.net>'
]
```

Maintainer set for latest (1.16.0) and for the currently installed 1.15.0 is identical (continuity holds).

## Installer output (verbatim)

How the install happened: the operator invoked `/gsd-update` in the orchestrating Claude Code session on 2026-10-07. The workflow showed the 1.15.0 to 1.16.0 changelog and asked "Proceed with the update to gsd-core 1.16.0? (Confirm the npmjs.com page first, per the 118-01 checkpoint.)"; the operator answered "Yes, update now". The orchestrator then ran, from `$HOME`, `npx -y --package=@opengsd/gsd-core@latest -- gsd-core --claude --global` (exit code 0). Before the install `detect-custom-files` reported `custom_count 0` (manifest_version 1.15.0). After it: VERSION 1.16.0, `~/.claude/gsd-local-patches` absent, `restore-custom-files` reported `backup_found false` with 0 entries. The orchestrator did not independently observe the operator visiting the npmjs.com page; the operator's "Yes" answer is the confirmation on record. The executor wrote nothing under `~/.claude`.

Installer output, ANSI color codes stripped:

```

   ██████╗ ███████╗██████╗
  ██╔════╝ ██╔════╝██╔══██╗
  ██║  ███╗███████╗██║  ██║
  ██║   ██║╚════██║██║  ██║
  ╚██████╔╝███████║██████╔╝
   ╚═════╝ ╚══════╝╚═════╝

  GSD Core v1.16.0
  Git. Ship. Done.
  A meta-prompting, context engineering and spec-driven
  development workflows for Claude Code, OpenCode, Kimi CLI, Kilo, Codex, Copilot, Antigravity, Cursor, Windsurf, Augment, Trae, Qwen Code, Hermes Agent, Cline, CodeBuddy, ZCode and pi.

  Installing for Claude Code to ~/.claude

  ✓ Installed workflow assets
  ✓ Installed 72 skills to skills/
  ✓ Installed gsd-core/bin/shared/model-catalog.json
  ✓ Installed gsd-core/bin/shared/config-defaults.manifest.json
  ✓ Installed gsd-core/bin/shared/config-schema.manifest.json
  ✓ Installed gsd-core/bin/shared/runtime-aliases.manifest.json
  ↳ Agents installed via descriptor-driven layout (claude)
  ✓ Wrote VERSION (1.16.0)
  ✓ Wrote runtime marker (.gsd-runtime: claude)
  ✓ Installed hooks (bundled)
  ✓ Installed hooks/lib/ helpers (git-cmd, graphify-rebuild, ...)
  ✓ Installed scripts/changeset/ (changelog preview CLI)
[legacy-cleanup] Removed 0 legacy artifact(s).
  ✓ Wrote file manifest (gsd-file-manifest.json)
  ⚠ Skipping statusline (already configured)
    Use --force-statusline to replace


  Done! Restart Claude Code, then in any directory either type /gsd-new-project or ask Claude to run the gsd-new-project skill.

  Join the community: https://discord.gg/mYgfVNfA2r
```

Local-patches notice: not printed

The installer printed no local-patches notice and no `--reapply` suggestion. Its only warning line was `Skipping statusline (already configured)`.

## Install health (post-install, read-only)

`cat ~/.claude/gsd-core/VERSION`:

```
1.16.0
```

`node ~/.claude/gsd-core/bin/gsd-tools.cjs runtime-identity --raw`:

```
{"packageName":"@opengsd/gsd-core","version":"1.16.0"}
```

`version` field of `~/.claude/gsd-file-manifest.json`:

```
1.16.0
```

`node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.plan-phase 118`: exit 0, output contains `"phase_found": true`, `"phase_number": "118"`, `"phase_dir": "/Users/jaime/workspace/futbold/.planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh"`.

`node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress`: exit 0, output begins:

```
{
  "milestone_version": "v5.9",
  "milestone_name": "Position Roles, Formation Import & gsd-core 1.16",
  "phases": [
```

The three version sources agree (VERSION, runtime-identity, manifest) and both queries exit 0, so the D-11 rollback branch does not apply.

Installed gsd-core version: 1.16.0

D-10 boundary case: the installed version is exactly 1.16.0, so the phase proceeds with the text as written. No amendment of the TOOL-03 / DOC-25 requirement text or the ROADMAP phase name is needed.

## Probe evidence (verbatim)

### T1: audit-count sweep

`bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` (no argument):

```
=== Phase 83 / TOOL-01 audit-open count-contract sweep ===
Scratch base: /var/folders/ft/xgpw5lcx72v6fgwdlwtrrht80000gn/T/tmp.eU7RlZwJ00

PASS [missing] counts.todos=0 counts.total=0 items.todos.length=0 sentinel=none
PASS [empty] counts.todos=0 counts.total=0 items.todos.length=0 sentinel=none
PASS [1] counts.todos=1 counts.total=1 items.todos.length=1 sentinel=none
PASS [4] counts.todos=4 counts.total=4 items.todos.length=4 sentinel=none
PASS [5] counts.todos=5 counts.total=5 items.todos.length=5 sentinel=none
PASS [6] counts.todos=6 counts.total=6 items.todos.length=6 sentinel=1
PASS [7] counts.todos=7 counts.total=7 items.todos.length=6 sentinel=2
PASS [9] counts.todos=9 counts.total=9 items.todos.length=6 sentinel=4
PASS [idempotency] counts identical across two runs: {"debug_sessions":0,"quick_tasks":0,"threads":0,"todos":7,"seeds":0,"uat_gaps":0,"verification_gaps":0,"context_questions":0,"deferred_items":0,"total":7}
PASS [ordering] items.todos sequence identical across two runs: ["t1.md","t2.md","t3.md","t4.md","t5.md","_remainder:2"]

PASS [non-vacuity] executed 10/10 assertions, 0 failed

=== SWEEP PASSED ===
exit=0
```

### T2: init.phase-op on an archived phase

`node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw` (exit 0), the fields the claim covers:

```
  "phase_found": true,
  "phase_dir": "/Users/jaime/workspace/futbold/.planning/milestones/v4.3-phases/87-frontend-fixes",
  "phase_number": "87",
  "phase_name": "frontend-fixes",
  "has_plans": true,
  "has_verification": true,
  "plan_count": 2,
  "verification_path": "/Users/jaime/workspace/futbold/.planning/milestones/v4.3-phases/87-frontend-fixes/87-VERIFICATION.md",
```

All five conditions hold: `phase_found` true, `phase_dir` ends `.planning/milestones/v4.3-phases/87-frontend-fixes`, `has_plans` true, `plan_count` 2, `has_verification` true.

### T3: hook manifest hash check

Script: a node script in the session scratchpad (not committed). It reads `~/.claude/gsd-file-manifest.json`, takes every `files` key starting `hooks/`, sha256s `~/.claude/<key>` and compares the full 64-hex digest. N comes from the manifest. Output:

```
MATCH hooks/gsd-check-update-worker.js
MATCH hooks/gsd-check-update.js
MATCH hooks/gsd-ensure-canonical-path.js
MATCH hooks/managed-hooks-registry.cjs
MATCH hooks/gsd-context-monitor.js
MATCH hooks/gsd-cursor-session-start.js
MATCH hooks/gsd-cursor-post-tool.js
MATCH hooks/gsd-cursor-pre-tool.js
MATCH hooks/gsd-cursor-stop.js
MATCH hooks/gsd-cursor-subagent-start.js
MATCH hooks/gsd-cursor-subagent-stop.js
MATCH hooks/gsd-windsurf-pre-write.js
MATCH hooks/gsd-windsurf-pre-command.js
MATCH hooks/gsd-config-reload.js
MATCH hooks/gsd-agent-isolation-guard.js
MATCH hooks/gsd-prompt-guard.js
MATCH hooks/gsd-read-guard.js
MATCH hooks/gsd-read-injection-scanner.js
MATCH hooks/gsd-secret-read-guard.js
MATCH hooks/gsd-statusline.js
MATCH hooks/gsd-update-banner.js
MATCH hooks/gsd-workflow-guard.js
MATCH hooks/gsd-worktree-path-guard.js
MATCH hooks/gsd-write-guard.js
MATCH hooks/gsd-session-state.sh
MATCH hooks/gsd-validate-commit.sh
MATCH hooks/gsd-phase-boundary.sh
MATCH hooks/gsd-node-runner.sh
MATCH hooks/gsd-graphify-update.sh
MATCH hooks/lib/cursor-workspace.js
MATCH hooks/lib/git-cmd.js
MATCH hooks/lib/gsd-graphify-rebuild.sh
MATCH hooks/lib/injection-patterns.js
hooks: 33 manifest entries, 33 MATCH, 0 DIFFER, 0 MISSING
manifest split: 29 direct, 4 under hooks/lib/
UNMANIFESTED hooks/lib/cli-exit.js
UNMANIFESTED hooks/lib/dispatch-identity.js
UNMANIFESTED hooks/lib/exit-code-registry.js
UNMANIFESTED hooks/lib/filename-classification.js
UNMANIFESTED hooks/lib/git-probe.js
UNMANIFESTED hooks/lib/hook-exit.js
UNMANIFESTED hooks/lib/isolation-deny-reason.js
UNMANIFESTED hooks/lib/isolation-sentinel.js
UNMANIFESTED hooks/package.json
files directly under ~/.claude/hooks/: 30
gsd-node-runner.sh manifest hash: a37d82274b9cc7fdaf143ece3f8d66fa2a164fe2a58a08cf5fa5a3be89c6a449
```

`head -3 ~/.claude/hooks/gsd-node-runner.sh`:

```
#!/bin/sh
# gsd-hook-version: 1.16.0
# gsd-node-runner.sh — GSD portable node resolver (#3662).
```

Manifest hash prefix for `gsd-node-runner.sh`: `a37d8227`. Counts: 30 files directly under `hooks/` against 29 direct manifest keys; the one unaccounted direct file is `hooks/package.json`. The eight unmanifested `hooks/lib/` files are the same eight listed on 1.14.0 and 1.15.0.

### T4: local-patches outcome

`test -e ~/.claude/gsd-local-patches && echo present || echo absent`:

```
absent
```

The installer printed no local-patches notice (see `Local-patches notice: not printed` above), so there was nothing to hash against the manifest and `--reapply` was never relevant.

### T5: defect 2 (`milestone_name` read path) at tag v5.8

Throwaway worktree: `W="$(mktemp -d)/probe"; git worktree add --detach "$W" v5.8`. Removed afterwards with `git worktree remove --force` and `git worktree prune`; `git worktree list` then showed only the main worktree.

```
rev: bf4feb810931a0a8871ce4ca67542ab9846133d8
REQUIREMENTS: absent
```

The checkout has no `.planning/REQUIREMENTS.md`, which is the between-milestones state (D-19).

`grep -n -E '^milestone(_name)?:' "$W/.planning/STATE.md"`:

```
3:milestone: v5.8
4:milestone_name: Backups & Test Types
```

`cd "$W" && node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress --project-dir "$W"` (exit 0), first lines:

```
{
  "milestone_version": "v5.8",
  "milestone_name": null,
  "phases": [],
```

Exact string equality test: `null` is not `Backups & Test Types`. Verdict: NOT fixed (the symptom is the same `null` as on 1.11.0 through 1.15.0).

Source read of `getMilestoneInfo` in `~/.claude/gsd-core/bin/lib/roadmap-parser.cjs` (function starts at line 1743 of the installed 1.16.0 file). The only STATE.md read is:

```js
const m = stateRaw.match(/^milestone:\s*(.+)/m);
if (m) {
    const classified = classifyMilestoneScalar(m[1]);
    explicitlyNoMilestone = classified.explicitNull;
    stateVersion = classified.version;
}
```

That takes the version only. The name then comes from a `🚧` bullet in `ROADMAP.md` or from a matching milestone heading (`selectMilestoneHeading`, `extractMilestoneHeadingName`); when neither resolves it returns `scoped({ version: stateVersion, name: null }, SCOPE.TRUNCATED)` with the comment "never fabricate a name". `grep -n milestone_name` over the file returned nothing: the function never reads STATE.md's `milestone_name`. So the read path still scrapes ROADMAP.md, and the v5.8 checkout reproduces it.

## Claim ledger

| ID | CLAUDE.md lead-in (quoted) | Probe + command | Output anchor (verbatim) | Verdict | CLAUDE.md action |
|---|---|---|---|---|---|
| T1 | "What to do at the next update instead" | `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` | `PASS [non-vacuity] executed 10/10 assertions, 0 failed`, `=== SWEEP PASSED ===`, `exit=0` | HOLDS on 1.16.0 | Replaced the three per-version re-run sentences (1.13.0, 1.14.0, 1.15.0) with one stamp "Re-run on the 1.15.0 → 1.16.0 upgrade (2026-10-07): 10/10 PASS". Kept the "regression check on upstream" sentence and the recovery-diff sentences. |
| T2 | "Also fixed in 1.12.0 — `init.phase-op` resolves archived phases" | `node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw` | `"phase_found": true`, `"phase_dir": ".../.planning/milestones/v4.3-phases/87-frontend-fixes"`, `"has_plans": true`, `"plan_count": 2`, `"has_verification": true` | HOLDS on 1.16.0 | Replaced the "(still holding on 1.15.0, re-probed 2026-09-27 ...)" parenthesis with "(still holding on 1.16.0, re-probed 2026-10-07 ...)". The #4777 sentences are untouched (no probe here covers them, D-15). |
| T3 | "Re-checked again on the installed 1.15.0 (2026-09-27): 33 of 33 MATCH ...", the 1.14.0 paragraph and "Counting caveat" | node sha256 script over every `hooks/` key of `~/.claude/gsd-file-manifest.json` | `hooks: 33 manifest entries, 33 MATCH, 0 DIFFER, 0 MISSING`; `manifest split: 29 direct, 4 under hooks/lib/`; 8 `UNMANIFESTED hooks/lib/...` plus `UNMANIFESTED hooks/package.json`; 30 files directly under `hooks/` | HOLDS on 1.16.0 (N still 33, read from the manifest) | Collapsed the three paragraphs into one "Re-checked on the installed 1.16.0 (2026-10-07)" paragraph (D-04): split, MATCH result, the eight unmanifested `lib/` files, the 30-vs-29 direct count with `package.json` as the unaccounted file, runner header `# gsd-hook-version: 1.16.0` and manifest hash prefix `a37d8227`. |
| T4 | "This section used to predict the message would not recur. That was wrong." | `test -e ~/.claude/gsd-local-patches` plus the installer output | `absent`; `Local-patches notice: not printed` | The no-notice expectation HOLDS on 1.16.0 | Deleted the 1.15.0-recurrence narrative (stale `backup-meta.json` explanation, "next update should print no notice") and replaced it with the observed 1.16.0 outcome. Kept the "Why this section stays" explanation and the fresh-detection guidance. |
| T5 | "Still broken on 1.15.0 — `milestone_name` read path (defect 2), seventh version running." | `query progress --project-dir <worktree at v5.8>` plus a source read of `getMilestoneInfo` | `"milestone_version": "v5.8"`, `"milestone_name": null` against STATE.md `milestone_name: Backups & Test Types`; `const m = stateRaw.match(/^milestone:\s*(.+)/m);` is the only STATE.md read | NOT fixed (exact equality fails) | Rewrote the paragraph as "Still broken on 1.16.0 ... eighth version running", replaced the 2026-09-27 capture sentence with the v5.8-worktree capture, extended the version list with 1.16.0 and **eighth**, kept "Not filed upstream", added the any-time worktree-reproduction note. Monitor todo restamped to match (stays in `pending/`, `resolves_phase: null`). |

Sentences deleted from CLAUDE.md, each paired with its ledger row:

- T1: "Re-run on the 1.12.0 → 1.13.0 upgrade (2026-09-07): 10/10 PASS ... Re-run again on the installed 1.14.0 (2026-09-21) ... Re-run on the 1.14.0 → 1.15.0 upgrade (2026-09-27): 10/10 PASS, exit 0, even though audit.cjs itself changed in that release." Replaced by the single 1.16.0 stamp.
- T4: "This section used to predict the message would not recur. That was wrong. The 1.15.0 installer (2026-09-27) printed `Local patches detected (from v1.12.0): hooks/gsd-node-runner.sh` and suggested `--reapply` again ... The notice is driven by the stale `gsd-local-patches/backup-meta.json` still sitting on disk, not by any fresh detection." Replaced by the 1.16.0 observation.
- T3: the "Re-checked again on the installed 1.15.0 ... The 1.14.0 detail below still describes the shape." paragraph, the "Re-checked on the installed 1.14.0 (2026-09-21) ..." paragraph (including the `dd27144f…` / `d91a24e5…` hash-drift narrative) and the standalone "Counting caveat" paragraph. All facts that still hold were re-derived into the single 1.16.0 paragraph.
- T5: "Re-probed live 2026-09-27, right after the v5.5 close ... The earlier 1.14.0 capture was during v5.2 scoping, 2026-09-20." and the "Confirmed on ... and now 1.15.0 — the seventh consecutive version" sentence. Replaced by the 1.16.0 / eighth versions.
- T2: the clause "`phase_dir` is now reported as an absolute path" lost "now" only.

## Task commits

`git show --stat --name-status --first-parent --pretty=oneline` for each:

```
3f3b484d docs(118-01): re-run audit-count sweep on gsd-core 1.16.0
M	CLAUDE.md

0a301d59 docs(118-01): re-probe init.phase-op, hooks and defect 2 on gsd-core 1.16.0
M	.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md
M	CLAUDE.md
```

The monitor todo did not move (defect 2 is not fixed), so there was no `git mv` or `--files-removed` step and no deletion in either commit. Doc-links ran in a clean `git stash create` worktree before each commit: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. Both scratch worktrees (doc-links and the v5.8 probe) were removed; `git worktree list` shows only the main worktree.

## Hand-offs

The monitor todo stays open, so no STATE.md or PROJECT.md line about it is wrong in kind, but three lines carry the stale count "seventh" or "1.15.0" and should be bumped in the phase-close pass (STATE.md is workflow-owned and PROJECT.md is a living record; neither was edited here):

- `.planning/STATE.md` line 126: "**seventh** consecutive version (1.9.1 → 1.15.0)" should read eighth, 1.9.1 → 1.16.0.
- `.planning/PROJECT.md` line 825: "still open on **1.15.0, the seventh** consecutive version (re-probed 2026-09-27 ...)" should read 1.16.0, the eighth (re-probed 2026-10-07 at tag v5.8).
- `.planning/PROJECT.md` line 92: the active-milestone item "defect 2 (`milestone_name`) on 1.16.0 and close the standing monitor if it is fixed" is answered: not fixed, monitor stays open.

STATE.md carries a pre-existing uncommitted modification from the orchestrator's `state.begin-phase` call; it is committed with the plan metadata.

## Deviations from Plan

None - plan executed exactly as written. Task 1 (the blocking-human install checkpoint) was completed by the operator via `/gsd-update` in the orchestrating session, as recorded under "Installer output (verbatim)".

## Auth gates

Task 1 was the plan's designed human-action gate (D-09), not an auth failure: the operator ran the install and answered "Yes, update now"; the resume signal was `installed 1.16.0`.

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path or schema change; the executor wrote nothing under `~/.claude/`.

## Decisions Made

- Defect 2 is not fixed on 1.16.0 (exact equality fails: `null` vs `Backups & Test Types`), so the monitor todo stays in `pending/` with `resolves_phase: null`, restamped to the eighth version (D-19, D-05, D-08).
- The 1.16.0 installer printed no local-patches notice, so the CLAUDE.md prediction was replaced with the observed outcome.

## Self-Check: PASSED

- FOUND: `/Users/jaime/workspace/futbold/CLAUDE.md`, the todo file in `.planning/todos/pending/`, this SUMMARY.
- FOUND commits: 3f3b484d, 0a301d59 (`git merge-base --is-ancestor` against HEAD).
- Live ROADMAP Phase 118 row and the TOOL-03 / TOOL-04 rows still unchecked (D-01). Only the main worktree is registered.
- Frontend and backend suites do not apply: nothing under `frontend/` or `backend/` changed.
