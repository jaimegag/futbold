# Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh - Pattern Map

**Mapped:** 2026-10-07
**Files analyzed:** 8 (docs/config/memory only, no application code)
**Analogs found:** 8 / 8 (all Phase 107, plus tracked repo precedents)

Phase 107 dir (tracked): `.planning/milestones/v5.4-phases/107-gsd-core-notes-refresh/`

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `CLAUDE.md` (GSD Setup section, Archive Policy `.planning/debug/` rows) | doc | transform (edit in place) | 107-01-PLAN Tasks 2-3 | exact |
| `.planning/config.json` (`gates.confirm_transition`) | config | n/a | none (no `gates` block exists) | no analog |
| `118-01-PLAN.md` / `118-02-PLAN.md` | plan | probe + edit | `107-01-PLAN.md` | exact |
| `118-01-SUMMARY.md` (probe evidence + claim ledger) | summary | evidence record | `107-01-SUMMARY.md` | exact |
| `.planning/todos/pending/2026-10-05-upgrade-...md` -> `completed/` | todo | git mv | 107 todo close, `56b94dc3` | exact |
| `.planning/todos/pending/2026-08-03-gsd-core-audit-open-...md` | todo | close or restamp | same | exact |
| `~/.claude/projects/-Users-jaime-workspace-futbold/memory/gsd-*.md` + `MEMORY.md` | memory | edit/delete | `gsd-commit-files-drops-deletions.md` | exact |
| `.planning/REQUIREMENTS.md`, `ROADMAP.md` (TOOL-03/DOC-25 text, phase name if version != 1.16.0) | planning doc | edit | prior phase closes | role-match |

## Pattern Assignments

### 118-01-PLAN.md (checkpoint upgrade + standing probes + defect 2)
**Analog:** `107-01-PLAN.md`
- Frontmatter: `phase, plan, type: execute, wave, depends_on, files_modified, autonomous, requirements, estimate, must_haves{truths,prohibitions,assumptions,artifacts,key_links}` (lines 1-95). Set `autonomous: false` because the first task is `checkpoint:human-action` (D-09; 107 had no such task).
- Prohibitions to copy (107 lines ~40-60): no state-writing gsd-tools verb against the live tree, no restamp without a recorded probe, delete rather than soften, no changelog-only verification, no edits under `~/.claude/` (exception here: the operator's own `/gsd-update`), no scratch files in repo, no new guards.
- Objective section structure: lines 98-116 ("Re-probe ... against the installed tree; probes are the work; evidence in SUMMARY, conclusions in CLAUDE.md").
- Claim ledger table header: `| ID | Where in CLAUDE.md (lead-in) | Sub-claim | Probe | Installed-tree anchors to quote |`, with a marker-inventory grep recorded verbatim first.

**Throwaway worktree probe recipe** (107-01-PLAN lines 195-199, 229):
```bash
W="$(mktemp -d)/probe"; git worktree add --detach "$W" <ref>
# run the CLI with --project-dir "$W"; never the live tree
git worktree remove --force "$W"; git worktree prune   # then `git worktree list` shows only main
```
Defect 2 (D-19): ref = tag `v5.8` (`fc6338a5`). Run `node ~/.claude/gsd-core/bin/gsd-tools.cjs query progress` there; compare `milestone_name` with that checkout's `.planning/STATE.md` frontmatter. Version: `cat ~/.claude/gsd-core/VERSION` (107 used `runtime-identity --raw`).
Note: 107 needed a worktree-only completion-record fixture to unblock `phase.complete`; the confirm_transition CLI run (D-12) may need the same. Fixtures are evidence only, never committed.

**Doc-links gate** (107-01-PLAN line 229, 326; CLAUDE.md Close procedure step 4):
```bash
W="$(mktemp -d)/check"; git worktree add --detach "$W" HEAD
( cd "$W" && bash scripts/__tests__/doc-links.test.sh )   # want "Results: N passed, 0 failed"
git worktree remove --force "$W"
```
Run it after the final commit, with an `UNCOMMITTED:` refusal if CLAUDE.md or todos have uncommitted changes (107 line 370).

**Standing probes** (CONTEXT canonical refs): `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` (want 10/10, `=== SWEEP PASSED ===`); `node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw`; the 33-hook sha256 vs `gsd-file-manifest.json` check (29 direct + 4 under `hooks/lib/`, `package.json` unmanifested; CLAUDE.md lines ~620-640 describe the shape).

### 118-01-SUMMARY.md
**Analog:** `107-01-SUMMARY.md`. Sections in order: frontmatter (`requires/provides/affects/actuals/tech-stack.patterns/key-files/key-decisions/requirements-completed/coverage[]`), `## Probe evidence (verbatim)` (line 102), claim-ledger tables `| Claim | CLAUDE.md lead-in (quoted) | Probe method + command | Installed-tree anchor (verbatim) | Verdict | CLAUDE.md action |` (lines 399, 574), `## Task Commits`, `## Deviations from Plan`, `## Guard Suites Confirmed Green`, `## Todo commit - git show --stat --name-status` (727), `## Sentences deleted from CLAUDE.md (paired with the justifying ledger row)` (744), `## Hand-offs`, `## Self-Check`. Add a `## Memory note changes` table (D-17: filename | updated/shrunk/retired | claim before -> after) and the D-16 gate-verb grep result (zero hits is valid; grep found no `uat-passed` or `query verify` use in `scripts/` or `.github/` for this mapping, but the planner must re-run it).

### CLAUDE.md edits
**Analog:** 107 Task 2 (content anchors, no line numbers, deleted drift chains).
Stamp shape to keep: "Re-checked/Verified against gsd-core X on YYYY-MM-DD" (e.g. line 563 "Re-run on the 1.14.0 -> 1.15.0 upgrade (2026-09-27): 10/10 PASS"; line 626 "Re-checked again on the installed 1.15.0 (2026-09-27): 33 of 33 MATCH").
Rules: restamp only what was probed (D-15); a fixed defect's narrative is deleted (D-05); bump the upgrade count only if re-confirmed (defect 2: "seventh" -> "eighth").

**Stamp inventory: lines in CLAUDE.md mentioning `1.15.0`** (grep -n at mapping time; re-run before editing, since line numbers shift):
| Line | Topic | In scope? |
|---|---|---|
| 285 | "Never route from STATE.md" paragraph (state-transition 1.15.0 re-check) | only if changelog touches |
| 293 | "unchanged on 1.15.0 (2026-09-27), by source read" (routing) | only if touched |
| 333, 335 | "Why it silently fails": 1.15.0 re-verified, 7-upgrade chain | YES (confirm_transition probe) |
| 375, 382 | "1.15.0 touched the phase-completion predicate"; "byte-for-byte same in 1.15.0" | YES (wall) |
| 400 | `close_phase_todos` re-grepped on 1.15.0 | YES (D-13a) |
| 447, 450 | quick-tasks-append #4736; markdown-table.cjs identical to 1.14.0 | if changelog touches |
| 459, 471 | REQUIREMENTS status-enum re-reads | if changelog touches |
| 507 | fingerprint v2 (#4623) | if changelog touches |
| 563 | audit-count sweep re-run (standing probe) | YES (restamp) |
| 571, 581 | `init.phase-op` still holding on 1.15.0; #4777 | YES (standing probe) |
| 589, 597 | defect 2 "Still broken on 1.15.0 ... seventh" | YES (D-19) |
| 619 | installer printed local-patches notice (1.15.0) | YES (checkpoint reveals whether it recurs) |
| 626, 628 | 33-hook check; `gsd-hook-version: 1.15.0`, hash `f10dbf81` | YES (restamp) |

Sections to shrink if the confirm_transition probe passes (D-13): "Phase completion is NOT automatic - verify the checkbox" (starts near line 305) -> config fix plus one line "still check the ROADMAP checkbox"; keep the separate todo-closing subsection until D-13a's `close_phase_todos` grep decides it.

### `.planning/config.json`
**No analog:** the file has no `gates` block. Current top-level keys: `mode, parallelization, commit_docs, model_profile, model_overrides, workflow{...}, granularity, git{...}`. Nested objects are 2-space-indented, snake_case. If D-13 adopts, add `"gates": { "confirm_transition": false }` following the `workflow`/`git` object shape. Confirm the key name and nesting from the installed `bin/lib/` resolver (D-12), not this guess. Edit the file only after the worktree probe passes. Never leave a stray flag in the live file for a failed probe (D-13).

### Todo closing
**Analog:** 107 Plan Task 3 (line 367) and CLAUDE.md "`gsd commit --files` drops deletions".
```bash
git mv .planning/todos/pending/<todo>.md .planning/todos/completed/<todo>.md
node ~/.claude/gsd-core/bin/gsd-tools.cjs query commit "docs(118-01): close <todo>" \
  --files .planning/todos/completed/<todo>.md --files-removed .planning/todos/pending/<todo>.md
git show --stat --name-status HEAD   # confirm R/D rows landed
```
(Message is positional; no `-m`.) Edit the todo front matter: `status:` leads with `CLOSED at Phase 118`, keeps `resolves_phase: 118` (107 pattern). The monitor todo `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` has `resolves_phase: null`: close it only if defect 2 is fixed, else restamp `status:`/`do_at:` with the installed version. Any other `resolves_phase: 118` todo is handled by the phase-close `close_phase_todos` pass (prior closes: `56b94dc3`, `e7f2c624`).

### Memory notes
**Analog:** `~/.claude/projects/-Users-jaime-workspace-futbold/memory/gsd-commit-files-drops-deletions.md`. Frontmatter:
```yaml
---
name: gsd-commit-files-drops-deletions
description: "one-line claim"
metadata:
  node_type: memory
  type: feedback
  originSessionId: <uuid>
  modified: 2026-09-15T00:00:00.000Z
---
```
Each note has an index line in `MEMORY.md` under "GSD Workflow Notes" (`- [Title](file.md) - hook`). Retire = delete file plus remove index line. Shrink = hook plus "see CLAUDE.md section ..." (D-18). Notes in scope: `gsd-phase-completion-not-automatic`, `gsd-verification-stale-from-requirements-md`, `gsd-commit-files-drops-deletions`, `gsd-record-session-zeroes-phase-progress` (memory-only, re-verify in place), `gsd-decision-bullet-second-colon` (already marked FIXED), `gsd-planner-escapes-ampersands`, plus other `gsd-*` / `feedback-*` notes the changelog touches. Memory is outside git, so record changes only in the SUMMARY table. Do not fix the stale "Current State" block (deferred).

## Shared Patterns

- **No scratch in repo:** use `mktemp -d` or `/private/tmp/claude-501/-Users-jaime-workspace-futbold/<session>/scratchpad`. Remove worktrees after use (`git worktree list` must show only main).
- **Frontend/backend gates do not apply** (no `frontend/` or `backend/` change). The only gate is `doc-links.test.sh` in a clean worktree at HEAD after the commit.
- **Evidence placement:** raw output in SUMMARY/VERIFICATION, conclusion plus "verified against <ver> on <date>" in CLAUDE.md. Do not list REQUIREMENTS/ROADMAP/STATE in VERIFICATION `covered_files`.
- **Do not write free text into the REQUIREMENTS Status column.** When amending TOOL-03/DOC-25 text for the real version, touch only the description cells, not the traceability `Status` cell, and leave the 3-column header unchanged. Do not add table columns to any GSD-parsed table.
- **Rollback (D-11):** `npx -y @opengsd/gsd-core@1.15.0 --claude --global`; leave CLAUDE.md and memory untouched.

## No Analog Found

| File | Reason |
|---|---|
| `.planning/config.json` `gates` block | No `gates` key exists; derive the exact key from the installed `bin/lib/` resolver |
| `checkpoint:human-action` upgrade task | 107 had no install step; use the standard plan checkpoint task type, with the pasted installer output including any local-patches notice recorded in the SUMMARY |

## Metadata

**Analog search scope:** `.planning/milestones/v5.4-phases/107-*`, `CLAUDE.md`, `.planning/config.json`, memory dir, `.planning/todos/`, `scripts/` and `.github/` (gate-verb grep)
**Pattern extraction date:** 2026-10-07
