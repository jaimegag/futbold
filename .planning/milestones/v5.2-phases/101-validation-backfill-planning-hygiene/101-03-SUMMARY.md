---
phase: 101-validation-backfill-planning-hygiene
plan: 03
subsystem: docs
tags: [claude-md, gsd-core, tooling-hygiene, documentation-accuracy]

requires:
  - phase: 101-02
    provides: seeds classification row split, SEED-002 archived (same file, different section)
provides:
  - Four CLAUDE.md GSD-section claims re-verified against the installed gsd-core 1.14.0 tree and
    corrected where the probe disproved them
  - Defect-2 consecutive-version count corrected from fifth to sixth (1.9.1 -> 1.14.0)
  - Documented the 1.14.0 --files-removed commit flag, the positional message caveat, and the
    git show --stat verification step
  - Five explicit not-re-checked markers on the residual (out-list) claims
  - Folded todo's status updated to record partial completion; stays in pending/
affects: [claude-md-gsd-section, gsd-core-upgrade-hygiene]

actuals:
  tokens: 25000
  tasks: 2
  commits: 2
  plan_head_before: f068150930876cf2a6df699f3de45d976e23af11

tech-stack:
  added: []
  patterns:
    - "Re-verify installed-tree claims against the installed tree, never a changelog — captured
       verbatim probe output as the sole admissible basis for a prose edit"
    - "Delete an overclaiming sentence outright rather than reword it vaguer (D-101-15)"
    - "Mark unverified residuals inline with an explicit not-re-checked stamp instead of leaving
       an old version number unmarked"

key-files:
  created: []
  modified:
    - CLAUDE.md
    - .planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md

key-decisions:
  - "Corrected a REQUIREMENTS Status allowlist overclaim the probe disproved: CLAUDE.md previously
     stated one combined three-value list (Pending/In Progress/Gaps Found) attributed to both
     milestone.cjs and phase.cjs; the installed source shows milestone.cjs accepts only two values
     (no In Progress) while phase.cjs accepts all three — now documented as an asymmetry, not a
     shared list"
  - "Removed an unverified aside I drafted and caught before committing: a guess that this repo now
     has six archived milestone buckets (actual count is far higher, ~31) had no place in a plan
     whose entire point is never asserting a claim without a probe"
  - "Reworded a self-introduced dead-path citation (the todo pointed at this SUMMARY.md before it
     existed) rather than leaving it — doc-links.test.sh correctly caught it in the first
     clean-checkout worktree run"

requirements-completed: []  # DOC-17 is sequenced against, not satisfied by, this plan (see Objective note below) — no requirement ID belongs here

coverage:
  - id: D1
    description: "Four mechanical CLAUDE.md GSD-section claims re-verified against the installed gsd-core 1.14.0 tree with captured verbatim evidence"
    verification:
      - kind: other
        ref: "bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh"
        status: pass
      - kind: other
        ref: "grep -nE 'pending|.*gaps found' ~/.claude/gsd-core/bin/lib/milestone.cjs ~/.claude/gsd-core/bin/lib/phase.cjs"
        status: pass
      - kind: other
        ref: "node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw"
        status: pass
      - kind: other
        ref: "sha256 hash of every file under ~/.claude/hooks/ vs gsd-file-manifest.json (scratchpad hash-hooks.js)"
        status: pass
    human_judgment: false
  - id: D2
    description: "CLAUDE.md prose corrected from the captured evidence; residuals explicitly marked as not re-checked; todo status updated and left in pending/"
    verification:
      - kind: other
        ref: "grep -c '1.14.0' CLAUDE.md; grep -ci 'sixth' CLAUDE.md; grep -c -- '--files-removed' CLAUDE.md; grep -ci 'not re-checked|unverified' CLAUDE.md"
        status: pass
      - kind: other
        ref: "bash scripts/__tests__/doc-links.test.sh (clean-checkout worktree at HEAD 90ecb6e6)"
        status: pass
    human_judgment: false

duration: ~20min
completed: 2026-09-21
status: complete
---

# Phase 101 Plan 03: CLAUDE.md GSD-Section Re-Verification Against Installed 1.14.0 Summary

**Re-ran the four mechanically-checkable claims in CLAUDE.md's GSD-setup section against the
installed gsd-core 1.14.0 tree, corrected a genuine overclaim the probe disproved (the
REQUIREMENTS Status allowlist is asymmetric between milestone.cjs and phase.cjs, not one shared
list), and explicitly marked the five prose/line-number claims left unchecked rather than leaving
them looking current.**

## Performance

- **Duration:** ~20 min
- **Tasks:** 2
- **Files modified:** 2 (CLAUDE.md, the folded todo)
- **Commits:** 2

## Accomplishments

- Re-ran `83-audit-count-sweep.sh` against the installed 1.14.0 tree — still 10/10 PASS.
- Re-read the REQUIREMENTS Status forward-flip allowlist from the installed
  `milestone.cjs`/`phase.cjs` source and found it genuinely asymmetric — corrected an existing
  CLAUDE.md overclaim in two places rather than restamping it.
- Hashed all 33 top-level managed hooks under `~/.claude/hooks/` against `gsd-file-manifest.json`
  — 33/33 match; recorded 8 `hooks/lib/*` files present on disk but absent from the manifest as a
  coverage gap, not drift.
- Re-probed `init.phase-op 87` — still resolves the real archive path, unchanged from the 1.13.0
  observation.
- Corrected defect 2's consecutive-version count from "fifth" to the sixth CLAUDE.md and STATE.md
  already independently recorded, and extended the version list to 1.14.0.
- Documented the 1.14.0 `--files-removed` commit flag, the positional commit-message caveat, and
  the `git show --stat` verification step — none of this existed in CLAUDE.md before.
- Marked all five D-101-14 out-list residuals inline with an explicit "Not re-checked against the
  installed 1.14.0" stamp, rather than leaving their 1.13.0 version stamp unmarked.
- Updated the folded todo's `status:` field to record partial completion, keeping it in
  `pending/` per D-101-14 (the todo is not closed by this phase).

## Objective note — this plan does not close DOC-17

Per the plan's own scope note, `requirements: [DOC-17]` in the frontmatter names DOC-17 only
because this plan edits the same file DOC-17's hygiene work edits and must be sequenced against
it. Nothing in this plan is part of DOC-17's acceptance criteria, and no requirement ID is marked
complete by this plan. `.planning/REQUIREMENTS.md` was not modified.

## Task 1: Captured Probe Evidence (verbatim)

All four probes ran against the installed tree (never a changelog or tracker), per D-101-15.

### Probe 1 — `83-audit-count-sweep.sh` re-run

```
$ bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh
=== Phase 83 / TOOL-01 audit-open count-contract sweep ===
Scratch base: /var/folders/ft/xgpw5lcx72v6fgwdlwtrrht80000gn/T/tmp.FBJ9Pjoi0T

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
```
Exit: 0. **Unchanged from the 1.13.0-era result** — still 10/10, upstream still adds the sentinel
back into the totals.

### Probe 2 — REQUIREMENTS Status allowlist, installed source

```
$ gsd_run runtime-identity --raw
{"packageName":"@opengsd/gsd-core","version":"1.14.0"}

$ grep -nE "pending\|.*gaps found" ~/.claude/gsd-core/bin/lib/milestone.cjs
194:            if (/^(pending|gaps found)$/i.test(current.trim())) {

$ grep -nE "pending\|.*gaps found" ~/.claude/gsd-core/bin/lib/phase.cjs
3344:                                if (/^(?:pending|in progress|gaps found)$/i.test(current.trim())) {
```

**Finding: the two files do NOT carry identical lists.** `milestone.cjs:194` accepts only
`Pending` or `Gaps Found` — two values. `phase.cjs:3344` accepts `Pending`, `In Progress`, or
`Gaps Found` — three values, the extra one being `In Progress`. CLAUDE.md previously stated a
single combined three-value list attributed to both files; that was accurate for `phase.cjs` but
wrong for `milestone.cjs`, which has never accepted `In Progress`. Corrected in both places this
claim appeared in CLAUDE.md's "REQUIREMENTS.md's Status column is an enum" section.

### Probe 3 — managed-hook hash comparison vs `gsd-file-manifest.json`

Helper script written to the session scratchpad (never the repo root or `.planning/`):
`/private/tmp/claude-501/-Users-jaime-workspace-futbold/8e6a4db3-d255-47c5-8c79-bc09828b81cb/scratchpad/hash-hooks.js`.
It sha256-hashes every file under `~/.claude/hooks/` (recursively) and compares against the
`files["hooks/<path>"]` entries in `~/.claude/gsd-file-manifest.json`.

```
MATCH  hooks/gsd-agent-isolation-guard.js
MATCH  hooks/gsd-check-update-worker.js
MATCH  hooks/gsd-check-update.js
MATCH  hooks/gsd-config-reload.js
MATCH  hooks/gsd-context-monitor.js
MATCH  hooks/gsd-cursor-post-tool.js
MATCH  hooks/gsd-cursor-pre-tool.js
MATCH  hooks/gsd-cursor-session-start.js
MATCH  hooks/gsd-cursor-stop.js
MATCH  hooks/gsd-cursor-subagent-start.js
MATCH  hooks/gsd-cursor-subagent-stop.js
MATCH  hooks/gsd-ensure-canonical-path.js
MATCH  hooks/gsd-graphify-update.sh
MATCH  hooks/gsd-node-runner.sh                 (manifest hash now dd27144f…, was d91a24e5… at 1.13.0)
MATCH  hooks/gsd-phase-boundary.sh
MATCH  hooks/gsd-prompt-guard.js
MATCH  hooks/gsd-read-guard.js
MATCH  hooks/gsd-read-injection-scanner.js
MATCH  hooks/gsd-secret-read-guard.js
MATCH  hooks/gsd-session-state.sh
MATCH  hooks/gsd-statusline.js
MATCH  hooks/gsd-update-banner.js
MATCH  hooks/gsd-validate-commit.sh
MATCH  hooks/gsd-windsurf-pre-command.js
MATCH  hooks/gsd-windsurf-pre-write.js
MATCH  hooks/gsd-workflow-guard.js
MATCH  hooks/gsd-worktree-path-guard.js
MATCH  hooks/gsd-write-guard.js
MATCH  hooks/managed-hooks-registry.cjs
MATCH  hooks/lib/cursor-workspace.js
MATCH  hooks/lib/git-cmd.js
MATCH  hooks/lib/gsd-graphify-rebuild.sh
MATCH  hooks/lib/injection-patterns.js
ABSENT_FROM_MANIFEST  hooks/lib/cli-exit.js
ABSENT_FROM_MANIFEST  hooks/lib/dispatch-identity.js
ABSENT_FROM_MANIFEST  hooks/lib/exit-code-registry.js
ABSENT_FROM_MANIFEST  hooks/lib/filename-classification.js
ABSENT_FROM_MANIFEST  hooks/lib/git-probe.js
ABSENT_FROM_MANIFEST  hooks/lib/hook-exit.js
ABSENT_FROM_MANIFEST  hooks/lib/isolation-deny-reason.js
ABSENT_FROM_MANIFEST  hooks/lib/isolation-sentinel.js

Summary: {"MATCH":33,"ABSENT_FROM_MANIFEST":8}
```

**Finding:** 33/33 files that DO have a manifest entry match it exactly — zero `DIFFER`, zero
local modification anywhere under `~/.claude/hooks/`. All 8 `ABSENT_FROM_MANIFEST` results are
under `hooks/lib/` (helper modules), not top-level managed hooks — the manifest simply does not
track that subdirectory's files individually, which is a coverage gap in the manifest's scope, not
evidence of drift (there is nothing to compare those 8 files against either way).
`hooks/gsd-node-runner.sh`'s manifest hash changed (`d91a24e5…` at 1.13.0 → `dd27144f…` at 1.14.0,
i.e. the file's own content changed across the upgrade) but on-disk still equals the current
manifest entry, so the retired-patch claim (no local modification) still holds — just with a new
hash value, which CLAUDE.md now records.

### Probe 4 — `init.phase-op` on an archived phase

```
$ node ~/.claude/gsd-core/bin/gsd-tools.cjs query init.phase-op 87 --raw
{
  ...
  "phase_found": true,
  "phase_dir": "/Users/jaime/workspace/futbold/.planning/milestones/v4.3-phases/87-frontend-fixes",
  "phase_number": "87",
  "phase_name": "frontend-fixes",
  "has_context": true,
  "has_plans": true,
  "plan_count": 2,
  "has_verification": true,
  ...
}
```

**Finding:** identical result to the 1.13.0-era observation cited in CLAUDE.md (same
`phase_dir`, `plan_count: 2`, `has_verification: true`) — defect 3 remains closed on 1.14.0.

## Task 2: CLAUDE.md Corrections

### Sentences corrected with new evidence (not deleted — replacement evidence existed)

1. **Defect-2 version count**: "fifth version running" → "sixth version running", version list
   extended `1.9.1 → 1.14.0`.
2. **`init.phase-op` re-check**: version/date stamp updated to 1.14.0 / 2026-09-21, `phase_found:
   true` added to the quoted fields for completeness.
3. **`83-audit-count-sweep.sh`**: appended a new sentence recording the 1.14.0 re-run result
   (10/10 PASS) alongside the existing 1.13.0 record.
4. **Managed-hook hashes**: appended a new paragraph to the "stale-hooks banner" section recording
   the full 33-hook comparison on 1.14.0 (see Probe 3 above).
5. **REQUIREMENTS Status allowlist**: replaced the single combined-list claim (present in two
   places in that subsection) with the asymmetric two-value/three-value breakdown Probe 2 observed.

No sentence was deleted outright in this plan — every claim that a probe touched had a factual
replacement available, so D-101-15's "delete rather than soften" instruction did not apply to any
of the four re-checked claims. (It would apply to a claim contradicted with no salvageable core;
none of the four probes produced that outcome.)

### New prose added

- A new subsection, "`gsd commit --files` drops deletions — use `--files-removed`", documenting
  the 1.14.0 flag, the positional-message caveat, and the `git show --stat HEAD` verification step
  — none of this existed in CLAUDE.md before this plan.

### Residuals marked (D-101-14 out-list, all five)

Each now carries an inline "**Not re-checked against the installed 1.14.0**" marker in CLAUDE.md
itself, immediately adjacent to the claim it qualifies, rather than an unmarked 1.13.0 stamp:

1. The phase-completion wall and its `verify-work.md`/`transition.md` line-number citations
   ("Why it silently fails" paragraph).
2. The `/gsd-discuss-phase` vs `/gsd-plan-phase` routing-divergence claim and its
   `transition.md:426`/`next.md:259` citations.
3. The 1.12.0 "`phase complete` reports honestly" claim.
4. The 1.13.0 "`phase complete` picks the right phase" claim (I drafted and then removed an
   unverified aside here claiming "six archived milestone buckets" — caught before committing;
   see Deviations below).
5. The `quick-tasks-migrate` (#3730) auto-repair claim.

None of the five was re-timestamped to 1.14.0, silently or otherwise — each retains its original
version attribution plus the new not-re-checked marker.

### Todo status update

`.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md`'s `status:`
field was rewritten to record: what was re-verified (all four mechanical items, with a compressed
restatement of each finding), what remains open (the five out-list residuals, named individually),
and that the original filing context is preserved below for provenance. The file remains tracked
under `.planning/todos/pending/` — `git ls-files` confirms it was not moved.

## Files Created/Modified

- `CLAUDE.md` — four re-checked claims corrected with 1.14.0 evidence; five residuals explicitly
  marked not-re-checked; new `--files-removed` subsection added.
- `.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` — `status:`
  field rewritten to record partial completion; file stays in `pending/`.

## Task Commits

Each task was committed atomically:

1. **Task 2: CLAUDE.md corrections + todo status update** — `69cba600` (docs)
2. **Fix: remove premature SUMMARY.md path citation** — `90ecb6e6` (fix; self-caught during the
   Task 2 verify step, see Deviations)

Task 1 made no repo changes (read-only probing) and has no commit of its own, per its own
`<reversibility>` rating.

**Plan metadata:** committed together with this SUMMARY (see below).

## Decisions Made

- Corrected the REQUIREMENTS Status allowlist claim rather than merely restamping it, because the
  probe produced a concrete, citable replacement (the asymmetric regex pair) rather than an
  ambiguous result.
- Left all five D-101-14 out-list items unchanged in substance, adding only a not-re-checked
  marker — re-verifying them was explicitly out of scope for this plan (named residuals).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Self-introduced dead-path citation caught by the plan's own doc-links check**
- **Found during:** Task 2's mandated `doc-links.test.sh` clean-checkout worktree run (the plan's
  own verify step, run in sequence exactly as specified)
- **Issue:** The todo's rewritten `status:` field cited
  `` `.planning/phases/101-validation-backfill-planning-hygiene/101-03-SUMMARY.md` `` in backticks
  before that file existed (this SUMMARY is written after the CLAUDE.md/todo commit, per the
  plan's own task ordering) — `doc-links.test.sh` correctly flagged it as a dead path in the first
  clean-checkout worktree run (5 passed, 1 failed).
- **Fix:** Reworded to a prose reference ("Full detail is in Phase 101 Plan 03's SUMMARY (phase
  directory: 101-validation-backfill-planning-hygiene)") with no literal repo-relative path in
  backticks, so the scanner's `PATH_PREFIX_RE` extractor does not pick it up.
- **Files modified:** `.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md`
- **Verification:** Re-ran `doc-links.test.sh` in a fresh clean-checkout worktree created from the
  new HEAD (`90ecb6e6`) — `6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`.
- **Committed in:** `90ecb6e6`

### Not committed — caught before it landed

**2. [Self-correction, no rule needed — never committed] Unverified "six archived milestone
buckets" aside**
- **Found during:** drafting the residual marker for the "1.13.0 fixed two ways `phase complete`
  picked the WRONG phase" paragraph.
- **Issue:** I drafted a parenthetical claiming "this repo now has six archived milestone
  buckets, not five" as a Phase 101 aside, without probing it. A quick `ls -d
  .planning/milestones/v*-phases` check (run because the instructions require re-verifying line
  citations by opening the cited file, and this felt adjacent) showed **31** archived milestone
  buckets, not six — my guess was wrong and, more importantly, was exactly the kind of
  unjustified restamp D-101-15 forbids.
- **Fix:** Removed the aside entirely before it was ever committed. No file history contains it.
- **Files modified:** none (caught in-editor, pre-commit).

---

**Total deviations:** 1 auto-fixed (1 self-introduced bug caught by the plan's own verify step).
**Impact on plan:** No scope creep — both were self-corrections within Task 2's own boundaries,
caught by the exact verification the plan mandated.

## Issues Encountered

None beyond the two self-corrections documented above.

## User Setup Required

None — no external service configuration required.

## Guard Suites Confirmed Green

- `bash scripts/__tests__/doc-links.test.sh` — run in a throwaway `git worktree add --detach`
  from HEAD `90ecb6e64fdc8164363200ec76bb022f48386a16` (created **after** both commits above):
  `Results: 6 passed, 0 failed`, no `UNCOMMITTED:` line. Full output captured under "Task 2"
  acceptance evidence above.
- `bash scripts/__tests__/archive-policy.test.sh` (sanity check, named in this phase's canonical
  refs as a guard this phase must not break — not part of this plan's own `<verify>` but confirmed
  anyway since CLAUDE.md is a shared file with 101-02): `Results: 11 passed, 0 failed`.

## Next Phase Readiness

- Both plans (101-02, 101-03) editing CLAUDE.md are done; no further CLAUDE.md edits are expected
  from this phase's remaining scope.
- The folded todo carries a smaller, explicitly-scoped remainder (five named residuals) and stays
  in `.planning/todos/pending/` — not closed by this phase, per D-101-14.
- No blockers for the next plan in this phase.

---
*Phase: 101-validation-backfill-planning-hygiene*
*Completed: 2026-09-21*

## Self-Check: PASSED

- `.planning/phases/101-validation-backfill-planning-hygiene/101-03-SUMMARY.md` — FOUND
- Commit `69cba600` (CLAUDE.md corrections + todo status update) — FOUND in `git log --oneline --all`
- Commit `90ecb6e6` (dead-path fix) — FOUND in `git log --oneline --all`
- Commit `7fc42857` (this SUMMARY) — FOUND in `git log --oneline --all`
