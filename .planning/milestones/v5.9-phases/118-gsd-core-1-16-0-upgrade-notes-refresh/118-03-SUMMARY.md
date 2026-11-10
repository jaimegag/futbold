---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
plan: 03
subsystem: tooling
tags: [gsd-core, memory-notes, todo-close, doc-links]
requires: [118-01, 118-02]
provides:
  - ten memory-note rows (five updated, five shrunk, none retired) with CLAUDE.md as the single owner of each duplicated fact
  - STATE.md progress verbs re-verified per verb on gsd-core 1.16.0 in a throwaway worktree
  - the folded 2026-10-05 phase todo closed under completed/
affects: []
key-files:
  modified:
    - .planning/todos/completed/2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md
key-decisions:
  - "No memory note retired: every D-18 duplicate still carries a memory-only fact or is the target of live [[wikilinks]] from out-of-scope notes, so each was shrunk to a hook plus a CLAUDE.md pointer"
  - "CLAUDE.md untouched in this plan: the only note that could have left a dangling pointer (commit-files) was shrunk, not retired"
requirements-completed: [DOC-25]  # left unchecked in REQUIREMENTS.md until phase close (D-01)
duration: single session
completed: 2026-10-07
status: complete
actuals:
  tokens: 40000
  tasks: 3
  commits: 2
plan_head_before: a839307eb5c32f253f8cce7be3d76f74fc103437
plan_head_after: 18237df3bbc2c5376afc93aaa87b08903a1fa198
---

# Phase 118 Plan 03: Memory notes and close-out Summary

Ten memory entries brought in line with the final CLAUDE.md (five updated, five shrunk to a pointer, none retired), the `state.*` progress verbs re-probed one by one in a throwaway worktree on gsd-core 1.16.0, and the folded phase todo closed under `completed/`. Installed version for every stamp: gsd-core 1.16.0, 2026-10-07.

## Memory note changes

Memory edits live in `~/.claude/projects/-Users-jaime-workspace-futbold/memory/`, outside git, so this table is their only record (D-17). Notes outside this list are untouched (D-15).

| Memory note | Verdict | Claim before | Claim after |
|---|---|---|---|
| gsd-phase-completion-not-automatic.md | shrunk | verify-work's "marked complete" is a lie because a prose-delegated transition blocks on an interactive confirm (cites `verify-work.md:667`, `transition.md:120-122`, `:169`); ordering is not the cause | two body lines plus pointer: the line is still printed without checking the write, so grep the checkbox; keeps the memory-only `human_needed` clean-up tip (not re-probed); "See CLAUDE.md Phase completion" |
| gsd-verification-stale-from-requirements-md.md | shrunk | stale means a planning file in `covered_files`; long v5.1 incident narrative, repair procedure and the 1.15.0 fingerprint-v2 paragraph | hook, the digest-prefix check (`v1:`/`v2:` plus planning-only diff vs a real `v3:` change), the frontmatter-vs-`verification.status` distinction (not re-probed); "See CLAUDE.md Verification fingerprints" |
| gsd-commit-files-drops-deletions.md | shrunk | `--files` drops deletions, `--files-removed` is the fix, message is positional (full rule restated) | rule left to CLAUDE.md; keeps the Phase 91 incident, the `skipped_files` signal (1.14.0, not re-probed) and the `--amend --no-edit` recovery; "See CLAUDE.md `gsd commit --files` drops deletions" |
| gsd-record-session-zeroes-phase-progress.md | updated | four verbs plus the executor write corrupt STATE progress in both directions (0/0, 4/100, 6/75, 7/88, 8/100; garbage `current_phase_name`; one run corrupted it three times) | per verb on 1.16.0: record-session correct; begin-phase leaves counters and drops `percent`; planned-phase still rewrites `total_plans` 9 to 3 and drops `percent`; phase.complete phase counters correct, `completed_plans` stale; old over/under-counts not reproduced; unexercised sub-claims kept and listed |
| feedback-executor-premature-phase-complete.md | updated | the executor flips the ROADMAP phase checkbox `[x]` when the last plan lands, before verification | not reproduced on 1.16.0: with 3 of 3 SUMMARYs and no VERIFICATION, `roadmap.update-plan-progress` left the phase checkbox and `In Progress` row; `roadmap.cjs` gates it on verification passed (#2022); revert advice kept as a one-line fallback |
| feedback-discuss-phase-before-planning.md | shrunk | root-cause paragraph citing `transition.md` line 424, `next.md` line 255, `offer_next_phase` line ~475 and gsd-core 1.12.0 | three-sentence cause without line numbers, pointing at CLAUDE.md "A closed phase hands off to /gsd-discuss-phase" (1.16.0 stamp); trigger and how-to-apply untouched |
| gsd-core-migration-2026-08-03.md | updated | "NOT fixed, still applies" for the confirm wall (with `:667`/`:672`/`:120-122`/`:169`), `milestone_name` a 1.9.1 regression, audit-open cap of 5 carried over unfixed | wall is config-disabled and the "marked complete" line is still unconditional; `milestone_name` null still present on 1.16.0; audit-open cap fixed in 1.12.0 (sweep 10/10 on 1.16.0); launcher claim re-checked |
| gsd-plan-decision-coverage-gate.md | updated | `extractXmlTagBodies` at `check-command-router.cjs:207`/`:246`; a bare phase number gives a false 0/N | file moved: `decision-coverage-support.cjs`, tag list in `markdown-sectionizer.cjs`; tag list and directory-first form unchanged; added the nested-only `workflow.context_coverage_gate` switch (#5139); flag form not re-run |
| feedback-gsd-command-hyphen-form.md | updated | workflow files use the colon form `/gsd:<name>`, so copy-paste emits the wrong one | hyphen form still the only registered name (72 `gsd-*` skills, `~/.claude/commands` empty); 1.16.0 workflows print no colon-form command (2573 hyphen hits, 0 colon), so the copy-paste hazard is gone |
| MEMORY.md | shrunk | inline "phase archival commit must include deletions" block (with a fenced `--files` example) tells the reader to pass deleted paths to `--files`, contradicting CLAUDE.md; seven GSD index hooks carried 1.9.1 to 1.15.0 claims | block replaced by one line pointing at CLAUDE.md and the commit-files note; seven index hooks rewritten in place (record-session, commit-files, stale, phase-completion, executor-premature, hyphen, migration), none moved; the stale Current State block untouched (deferred) |

In-scope list (Task 2 step 1): the eight notes the 118-02 hand-off routed (`gsd-phase-completion-not-automatic.md`, `gsd-verification-stale-from-requirements-md.md`, `feedback-discuss-phase-before-planning.md`, `gsd-record-session-zeroes-phase-progress.md`, `gsd-core-migration-2026-08-03.md`, `gsd-plan-decision-coverage-gate.md`, `feedback-gsd-command-hyphen-form.md`, `feedback-executor-premature-phase-complete.md`), the third D-18 duplicate `gsd-commit-files-drops-deletions.md`, and MEMORY.md's inline archival block. Memory hits the ledger did not name stay untouched (D-15): docker-wedge-masked-by-skip-banner, estimate-actuals-scale-mismatch, gsd-security-auditor-filename-fixup, gsd-ui-probe-overfires-all-categories, gsd-ui-researcher-prewrites-empty-considerations, position-vocabulary-current, gsd-planner-escapes-ampersands, gsd-decision-bullet-second-colon.

Why none was retired: the phase-completion note keeps a memory-only fact (the `human_needed` clean-up) and seven other notes hold `[[gsd-phase-completion-not-automatic]]` links, two of them out of scope (docker-wedge, estimate-actuals); the stale and commit-files notes keep an incident narrative that CLAUDE.md deliberately points at. A retired note would have forced edits to out-of-scope notes (D-15) for no gain.

Adjacency edge, DOC-25 (D-18): each of the three duplicates is shrunk to a hook plus a pointer to a CLAUDE.md heading that exists. The four headings used were each matched in CLAUDE.md with `grep -F`: "Phase completion — still verify the checkbox after `/gsd-verify-work`", "Verification fingerprints — never put `.planning/REQUIREMENTS.md` in `covered_files`", "`gsd commit --files` drops deletions — use `--files-removed` for anything moved or deleted" and "A closed phase hands off to `/gsd-discuss-phase`, NEVER to `/gsd-plan-phase`". The CLAUDE.md sentence that sends the reader to the commit-files note for the original incident stays valid because the note still holds it. Every `](file.md)` link in MEMORY.md resolves (zero `DEAD-INDEX-LINK` lines).

## Record-session note: per-verb re-verification (D-01, D-18)

Workflow invocations, `grep -rn -E "state\.(begin-phase|record-session|planned-phase)" ~/.claude/gsd-core/workflows` (trimmed to the verbs' own calls):

```
plan-phase.md:1395:gsd_run query state.planned-phase --phase "${PHASE_NUMBER}" --name "${PHASE_NAME}" --plans "${PLAN_COUNT}"
execute-plan.md:477:gsd_run query state.record-session \   (--stopped-at "Completed ${PHASE}-${PLAN}-PLAN.md" --resume-file "None")
execute-phase.md:318:gsd_run query state.begin-phase --phase "${PHASE_NUMBER}" --name "${PHASE_NAME}" --plans "${PLAN_COUNT}"
```

Each run: `node ~/.claude/gsd-core/bin/gsd-tools.cjs query <verb> ... --project-dir "$W"` inside a worktree `W` added with `git worktree add --detach "$W" HEAD` (HEAD `a839307e`), under the session scratchpad. Every call printed the same stderr line, `gsd: warning — milestone 'v5.9' is asserted in STATE.md but matches no ROADMAP heading ... the progress counters (total_phases, completed_phases, total_plans, completed_plans) are left at their stored values. (#3354/#3642/#4094)`.

Expected phase-based values, from the worktree ROADMAP's active-milestone rows (`- [x]` Phases 116 and 117, `- [ ]` Phases 118 and 119): `completed_phases: 2`, `total_phases: 4`, `percent: 50`. The stored block already agreed with them. `current_phase_name` at start: `gsd-core 1.16.0 Upgrade & Notes Refresh`.

Starting `progress:` block (frontmatter lines 13 to 18):

```
progress:
  total_phases: 4
  completed_phases: 2
  total_plans: 9
  completed_plans: 6
  percent: 50
```

`query state.begin-phase --phase 118 --name "gsd-core 1.16.0 Upgrade & Notes Refresh" --plans 3` (exit 0), JSON:

```
{"updated": ["Status","Last Activity","Current Position","last_activity","Last Activity Description","state_head","progress.percent"],
 "phase": "118", "phase_name": "gsd-core 1.16.0 Upgrade & Notes Refresh", "plan_count": 3, "milestone_conflict": null}
```

`progress:` block after it (the `percent` line is gone, the `current_phase_name` line is unchanged):

```
progress:
  total_phases: 4
  completed_phases: 2
  total_plans: 9
  completed_plans: 6
```

Body "Current Position" was rewritten to `Plan: 1 of 3 / Status: Executing Phase 118`. Verdict: phase counters correct (2 of 4), but the `percent` key was removed.

`query state.record-session --stopped-at "Completed 118-03-PLAN.md" --resume-file "None"` (exit 0), JSON `{"recorded": true, "updated": ["Last session", "Stopped At"], "replacedRecord": {...}}`. `progress:` block after it (same worktree, after begin-phase):

```
progress:
  total_phases: 4
  completed_phases: 2
  total_plans: 9
  completed_plans: 6
```

`current_phase_name` unchanged, `stopped_at` set to the new value. Verdict: correct on the installed version.

`query state.planned-phase --phase 118 --name "gsd-core 1.16.0 Upgrade & Notes Refresh" --plans 3` run from a clean HEAD copy of STATE.md (so begin-phase's edit did not pollute it; reset with `git checkout -- .planning/STATE.md` on that one file), JSON:

```
{"updated": ["Current Position","progress.total_plans","Current Phase Name","state_head","progress.percent"], "phase": "118", "plan_count": 3}
```

`progress:` block after it:

```
progress:
  total_phases: 4
  completed_phases: 2
  total_plans: 3
  completed_plans: 6
```

Verdict: still wrong. `total_plans` went 9 to 3 (the phase's own plan count replaced the milestone total) while `completed_plans` stayed 6, so completed exceeds total, and `percent` was removed. A first run with `--phase 119 --plans 2` also moved `current_phase` to 119 and `current_phase_name` to `Residuals Paydown` and wrote `total_plans: 2`.

`phase.complete` verdict, from 118-02's captured before and after blocks (cited, not re-run for this table) and one confirming fixture run in a second throwaway worktree (stub `118-03-SUMMARY.md` and `118-VERIFICATION.md`, never committed): before `completed_phases: 2 / completed_plans: 6 / percent: 50`, after `completed_phases: 3 / total_phases: 4 / completed_plans: 6 / percent: 75`, with `preservation_warnings: [{"field": "progress", "reason": "preserved-over-disagreeing-derived"}]`. Phase counters correct (3 of 4 matches ROADMAP after Phase 118 closes); `completed_plans` stale at its stored value. In the confirming run the frontmatter after the call read `current_phase: 119`, `current_phase_name: Residuals Paydown`, `status: planning`, `stopped_at: Phase 118 complete, ready to plan Phase 119`: the name was present, not deleted, on this non-last-phase close.

Roadmap probe for the premature-checkbox note, same second worktree: `query roadmap.update-plan-progress 118` with a stub `118-03-SUMMARY.md` returned `"updated": true, "plan_count": 3, "summary_count": 3, "status": "In Progress", "complete": false`; the ROADMAP diff changed only `**Plans**: 2/3 plans executed` to `3/3 plans executed`, the `118-03-PLAN.md` bullet to `[x]`, and the progress row's `2/3` to `3/3` with `In Progress` kept. The Phase 118 checkbox did not flip. Source read of `roadmap.cjs`: "Verification gate (#2022): do NOT check the phase checkbox or stamp a completion date until the phase's verification status is 'passed'".

Per-verb verdicts: record-session correct; begin-phase correct on counters, drops `percent`; planned-phase still wrong; phase.complete correct on phase counters, stale on plan counters. Not re-probed (kept in the note and listed there): the multi-line `Stopped at:` orphaning, begin-phase's body half-sentence mangling, stale Operator Next Steps, the body-scrape of `current_phase_name`, the last-phase close that once deleted `current_phase_name`, and the sequential executor's own `state.advance-plan` / `state.update-progress` write. Both probe worktrees were removed (`git worktree remove --force`, `git worktree prune`); `git worktree list` showed only `/Users/jaime/workspace/futbold a839307e [main]`.

## Verification of the tracer slice and Task 2

- MEMORY.md link check: zero `DEAD-INDEX-LINK` lines; `grep -n 'phase archival commit must include' MEMORY.md` matches only the new heading line (the pointer line below it replaces the contradicting block).
- The three D-18 duplicates each name `CLAUDE.md` in the note body; none is retired, so none needs a deleted CLAUDE.md sentence and CLAUDE.md is not edited by this plan.

## D-10 and the folded todo

D-10: installed 1.16.0, no amendment

`cat ~/.claude/gsd-core/VERSION` printed `1.16.0`, equal to 118-01-SUMMARY's `Installed gsd-core version: 1.16.0`, so the TOOL-03, TOOL-04 and DOC-25 text and every `1.16.0` in the Phase 118 ROADMAP heading, Goal, success criteria, phase-list line and progress row stand as written. The milestone name ending "gsd-core 1.16" needs no hand-off (only 1.17.0 or later would). REQUIREMENTS.md still carries the header `| Requirement | Phase | Status |` and `Pending` in the TOOL-03, TOOL-04 and DOC-25 Status cells, untouched.

Todo close (D-08), one commit carrying both sides of the move. `git show --stat --name-status HEAD` after `query commit "docs(118-03): close gsd-core upgrade todo" --files <completed path> --files-removed <pending path>`:

```
commit 18237df3bbc2c5376afc93aaa87b08903a1fa198
    docs(118-03): close gsd-core upgrade todo

R077	.planning/todos/pending/2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md	.planning/todos/completed/2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md
```

The moved file keeps `resolves_phase: 118` and every other key; the new `status:` leads `CLOSED at Phase 118 (2026-10-07)` and states the counts from the three SUMMARYs (1.15.0 to 1.16.0; standing probes re-run; defect 2 still present; `gates.confirm_transition` adopted; 18 CLAUDE.md rows edited or restamped, 5 in Plan 01 and 13 in Plan 02; 10 memory entries, 5 updated and 5 shrunk). `git ls-files` finds it under `completed/` and not under `pending/`. The defect-2 monitor todo (`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`) stays in `pending/` with `resolves_phase: null`, because 118-01 found defect 2 not fixed.

## Final doc-links gate (D-07, ROADMAP SC5)

Run after the todo commit: the `git status --porcelain` guard over `CLAUDE.md .planning/todos .planning/ROADMAP.md .planning/REQUIREMENTS.md .planning/config.json` printed nothing (no `UNCOMMITTED:` line), then a worktree from HEAD `18237df3`:

```
[scan set]
  PASS: scan set is non-empty (11 files)
[non-vacuity]
  PASS: extracted 121 concrete paths (floor 40)
[path existence]
  PASS: all 111 checkable cited paths resolve
        (skipped 5 gitignored, 5 allow-listed)

Results: 6 passed, 0 failed
=== DOC-LINKS PASSED ===
```

The worktree was removed (`git worktree remove --force`, `git worktree prune`); `git worktree list` shows only `/Users/jaime/workspace/futbold 18237df3 [main]`. The metadata commit that follows (this SUMMARY, STATE.md, ROADMAP.md) touches no cited path; its own clean-HEAD run is reported in the executor's return message.

## State updates

`state.advance-plan` reported `advanced: false, reason: last_plan, status: ready_for_verification` and dropped the `percent` key again; `state.update-progress` refused with `phase scope is unscoped, not complete`; `state.record-metric`, two `state.add-decision` calls and `state.record-session` ran clean. STATE.md's progress block was then hand-corrected to `completed_plans: 7`, `percent: 50` (phase counters stay 2 of 4 until Phase 118 verification passes), as the record-session note instructs. `roadmap.update-plan-progress 118` set `Plans: 3/3 plans executed`, flipped the `118-03-PLAN.md` bullet and left the Phase 118 checkbox `[ ]` with the row at `In Progress`, as probed. `requirements.mark-complete` was deliberately not run: the Phase 118 checkbox and the TOOL-03, TOOL-04 and DOC-25 Status flips belong to phase completion.

## Task commits

```
14c9a920 docs(118-03): record memory note changes and state-verb re-verification   (A 118-03-SUMMARY.md, first version)
18237df3 docs(118-03): close gsd-core upgrade todo                                (R todos/pending -> todos/completed)
```

No deletion other than the todo rename (`git show --first-parent --diff-filter=D` on both commits printed nothing for any other path). Task 1 and Task 2 produced no repo change other than the SUMMARY: memory is outside git, and CLAUDE.md is untouched. No frontend or backend suite applies, because nothing under `frontend/` or `backend/` changed.

## Hand-offs

- (a) For the phase-close pass (STATE.md is workflow-owned, PROJECT.md is a living record; neither edited here): `.planning/STATE.md` line 153 and `.planning/PROJECT.md` line 91 still name the 2026-10-05 todo as pending; it is now under `completed/`. The monitor todo stays open, so its lines are right in kind, but three lines carry the stale count from 118-01: `.planning/STATE.md` line 127 ("seventh" and 1.15.0, should be eighth and 1.16.0), `.planning/PROJECT.md` line 825 (same, re-probed 2026-10-07 at tag `v5.8`), and `.planning/PROJECT.md` line 92 (the active-milestone item "close the standing monitor if it is fixed": answered, not fixed, monitor stays open).
- (b) `gates.confirm_transition: false` is adopted. Its first real-world confirmation is this phase's own `/gsd-verify-work` close; if that falls through, Phase 119's close. Either way, still check the ROADMAP checkbox afterwards (`grep -n "Phase 118" .planning/ROADMAP.md`).
- (c) The ROADMAP Phase 118 checkbox and the TOOL-03, TOOL-04 and DOC-25 REQUIREMENTS Status flips belong to phase completion. They are still `[ ]` and `Pending`.
- (d) MEMORY.md's stale `Current State` block (still describes v4.3 and v4.0) was noted and not fixed (CONTEXT Deferred Ideas).
- (e) D-16: 118-02 found zero gate-verb hits in `scripts/` or `.github/workflows/`, so nothing is handed to the operator.
- (f) New, from this plan: `state.planned-phase` still rewrites `progress.total_plans` to the phase's own plan count and `state.begin-phase`, `state.planned-phase` and `state.advance-plan` all drop `progress.percent`. Hand-correct STATE.md's progress block after each (also in the memory note). Monitor-only, per the 2026-08-22 operator decision.

## Deviations from Plan

None - plan executed exactly as written. Two notes that are not deviations: no note was retired (the plan allowed retire or shrink, and shrinking kept two memory-only facts and seven wikilinks valid), and the first SUMMARY version was committed after Task 2 because the final doc-links gate needs every tracked file committed.

## Auth gates

None.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or schema change; nothing was installed. The only writes outside the repo were the memory-dir edits this plan exists for, and nothing under `~/.claude/` outside that directory. Probe worktrees were created and removed (`git worktree list` shows one entry).

## Decisions Made

- No memory note retired: each D-18 duplicate was shrunk to a hook plus a CLAUDE.md pointer.
- `feedback-executor-premature-phase-complete.md` updated: the premature checkbox is gated on verification passing on 1.16.0 (live and worktree runs agree).
- STATE.md progress block hand-corrected after the state verbs, per the re-verified note.

## Self-Check: PASSED

- FOUND: this SUMMARY, `/Users/jaime/workspace/futbold/.planning/todos/completed/2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md`; the pending path is absent from `git ls-files`.
- FOUND commits: 14c9a920, 18237df3 (`git merge-base --is-ancestor` against HEAD).
- Memory: every `](file.md)` link in MEMORY.md resolves; all ten D-17 rows carry verdict `updated` or `shrunk`; the contradicting inline archival block is gone.
- Live ROADMAP Phase 118 row and the TOOL-03, TOOL-04 and DOC-25 rows still unchecked; only the main worktree is registered.
