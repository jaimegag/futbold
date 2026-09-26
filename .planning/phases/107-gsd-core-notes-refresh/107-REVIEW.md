---
phase: 107-gsd-core-notes-refresh
reviewed: 2026-09-26T03:52:12Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - CLAUDE.md
findings:
  critical: 0
  warning: 5
  info: 5
  total: 10
status: issues_found
---

# Phase 107: Code Review Report

**Reviewed:** 2026-09-26T03:52:12Z
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

Scope is the `## Claude Code / GSD Setup` hunks of `CLAUDE.md` changed since `84fba309`. I checked each rewritten claim against the installed read-only gsd-core 1.14.0 tree at `~/.claude/gsd-core/`. Nothing under `~/.claude/` was modified.

These anchors held up:
- `next.md` Route 6
- `transition.md`'s `offer_next_phase` / `post_completion_mode` / confirm gate / 718 lines
- `verify-work.md`'s prose delegation and false "marked complete" message
- `cmdPhaseComplete`'s three `contentChangedAfterNormalize` flag assignments
- `extractCurrentMilestone` scoping
- the `[—–:\-]` separator class
- `fast.md` / `quick.md` migrate split
- `applyQuickTasksReset` → `resetQuickTaskRows`
- `cmdRequirementsRevertPhase`'s `/^complete$/i`
- ROADMAP's 16 colon-grammar / 0 dash-grammar rows

`bash scripts/__tests__/doc-links.test.sh` is green (6 passed, 0 failed). The diff adds no new repo-relative paths.

The problems:
- Three rewritten claims, each labelled "verified by source read", misdescribe the source: the `status: planning` mechanism, "every other state mutation is a CLI call", and the resume-and-close trigger. The last one hides a UAT-bypass path that this project is directly exposed to.
- One paragraph refers to a warning whose description was deleted.
- Three evidence pointers ("this plan", "this phase") cannot be resolved from a standing project doc.

No blockers. This is documentation, so nothing crashes or loses data, but WR-03 can lead an operator to close a phase before its UAT.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: `status: planning` is attributed to the wrong writer, and "either way" is false

**File:** `CLAUDE.md:283`
**Issue:** The text says that `state-document.cjs` "then maps 'ready to plan' to `status: planning` either way", after describing the two writers of the `Stopped at: … ready to plan Phase [X+1]` string. The source doesn't match that description in three ways:
- **Exact-match only.** `normalizeStateStatus` (`state-document.cjs:711-724`) matches `STATUS_EXACT_TOKENS` / `STATUS_ANCHORED_PATTERNS` against the *whole* `Status` body field. The #4186 header comment says prose that merely contains a status word passes through verbatim. The stopped-at sentence `Phase 107 complete, ready to plan Phase 108` is never mapped to anything.
- **The real source of `status: planning`.** It is a separate write: `completePhaseCore` sets the body `Status` field to the literal `Ready to plan` (`state-transition.cjs:1633-1634`, `intent.isLastPhase ? 'All phases complete' : 'Ready to plan'`), and that value hits the exact token `'ready to plan': 'planning'`.
- **"Either way" is wrong.** `transition.md`'s `update_session_continuity_after_transition` (lines 418-436) writes only the `Stopped at:` line and never sets status. `transition.md:338,352` itself says Status is "done by phase complete".

In addition, `completePhaseCore` writes the *body* `Stopped at:` line in the `## Session` section through a replace-only helper (`stateReplaceFieldInSession`), and frontmatter `stopped_at` is a projection of that line. So "writes it into `stopped_at:`" versus transition.md writing "into STATE.md's body" reverses the real relationship: both writers target the same body line.

The routing advice is still correct. The explanation labelled "verified by source read" is not. The SUMMARY ledger row C1b rests on a bare grep hit for `'ready to plan': 'planning'` and never checked the matching semantics.

**Fix:**
```markdown
`completePhaseCore` (via `cmdPhaseComplete`) writes two unconditional fields whenever a next phase
exists: the body `Status` field as the literal `Ready to plan` (which `state-document.cjs`'s exact-token
table maps to `status: planning`) and the `## Session` `Stopped at:` line as
`Phase [X] complete, ready to plan Phase [X+1]` (projected into frontmatter `stopped_at`).
`transition.md`'s `update_session_continuity_after_transition` re-instructs the same `Stopped at:`
line in prose on the interactive path.
```

### WR-02: "Every other state mutation in both files is a direct `gsd_run query ...` call" is false, and the same diff contradicts it

**File:** `CLAUDE.md:337-338`
**Issue:** `transition.md` gives several STATE.md/PROJECT.md mutations as *prose* instructions, not CLI calls:
- `evolve_project`: "Make the edits inline" (`transition.md:259-261`)
- `update_current_position_after_transition`: "Update the progress bar line in STATE.md" (`:346`)
- `update_project_reference` (`:359`, `:370`)
- `update_session_continuity_after_transition` (`:420`)

The rewritten line 283 cites that last step as a prose writer of STATE.md. `verify-work.md` also calls non-`query` verbs (`gsd_run phase uat-passed`, `gsd_run check …`, `gsd_run loop render-hooks`), although those are reads. The old wording ("these workflows") was already loose. The rewrite narrowed it to "both files" and re-asserted it as verified, which makes it concretely false.

**Fix:** Drop the universal claim, or scope it to what is true:
```markdown
1. `verify-work.md` delegates the transition as *prose* — "Read and follow `transition.md`" — rather
   than calling `gsd_run query phase.complete` itself, so the one write that matters depends on the
   model reading and executing a separate 718-line workflow at the tail of an already-long run.
```

### WR-03: The resume-and-close claim overstates its trigger. The path also fires on `human_needed` and bypasses UAT

**File:** `CLAUDE.md:342-353`
**Issue:** The text says resuming `/gsd-execute-phase` "on a phase whose verification passed" finishes the job, and adds "The resume-and-close claim holds too". The actual branch (`execute-phase.md:376-381`) is keyed on `VERIFY_STATUS ≠ missing` + `PHASE_MARKED` not `true`. It never tests for `passed`.

`VERIFY_STATUS` values come from `verification.cjs`'s routing table: `passed | gaps_found | human_needed | stale | unknown`. All of them except `missing` take the branch.

So re-running `/gsd-execute-phase N` on a phase that stopped at `human_needed` (UAT pending) goes straight to `update_roadmap`, which runs `gsd_run query phase.complete`, then continues to `close_phase_todos`. The result is a phase marked complete and its todos closed with no UAT.

This project routinely has `human_needed` phases. The reworded text presents the resume path as a safe way to finish a phase, and a reader could use it as a workaround for the verify-work wall described just above. It also quietly undercuts `CLAUDE.md:380` ("A phase that needs UAT never closes its own todos"): such a phase *does* close them, through this path, without UAT.

**Fix:**
```markdown
... and resuming `/gsd-execute-phase` on a phase that has ANY `*-VERIFICATION.md` (the branch tests
`VERIFY_STATUS ≠ missing`, not `passed`) but is not yet checked in ROADMAP jumps straight to
`update_roadmap` → `close_phase_todos`. **Do not re-run `/gsd-execute-phase` on a phase sitting at
`human_needed` or `gaps_found`** — it marks the phase complete and closes its todos without UAT.
```

### WR-04: The `**Requirements**:` under-select warning is referenced but never described, so "None of the three" dangles

**File:** `CLAUDE.md:356-369`
**Issue:** The rewrite deleted the sentence that explained this 1.13.0 change: `phase complete` warns when a `**Requirements**:` line under-selects REQ-IDs through a range (`REQ-01 … REQ-05`) or a glued `;`/`:` delimiter. The replacement heading introduces only "two ways `phase complete` picked the WRONG phase". Line 367 then mentions "The `**Requirements**:` under-select warning" as if already defined, and line 368 says "None of the three". A reader sees two described changes plus an undefined third. The behavior still exists in 1.14.0 (`phase.cjs:2760-2813`), so the description should not have been dropped.

**Fix:** Restore one sentence in the first paragraph:
```markdown
`phase complete` also warns when a ROADMAP `**Requirements**:` line under-selects REQ-IDs — a range
(`REQ-01 … REQ-05`) or a glued `;`/`:` delimiter matches fewer requirements than it reads as covering.
```

### WR-05: Evidence pointers "this plan's SUMMARY", "this plan's own probe" and "this phase's own line" can't be resolved from CLAUDE.md

**File:** `CLAUDE.md:348`, `CLAUDE.md:363`, `CLAUDE.md:368`
**Issue:** CLAUDE.md is a standing project doc read at the start of every session. It is not a plan artifact, so "this plan" and "this phase" have no referent. The only clue is "Phase 107" at line 364, and nothing tells a reader where the "full evidence" lives. The repo's own rule is to repoint a citation, never to leave it implicit, which suggests the author intended a real path.

**Fix:** Cite the artifact explicitly, e.g. "full evidence in `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md`". Replace "this plan's own probe" with "Phase 107's probe" and "this phase's own line" with "Phase 107's `**Requirements**:` line". The path must then be repointed to `.planning/milestones/<vX.Y>-phases/107-…` at milestone close, per the archive policy. Its presence in a live doc makes `doc-links.test.sh` catch a missed repoint, which is the point.

## Info

### IN-01: `mode: interactive` lost its source file

**File:** `CLAUDE.md:339`
**Issue:** The old text said `.planning/config.json` has `mode: interactive`. The rewrite says bare "`mode: interactive`, and `transition.md` blocks…", which reads like a transition.md property. The value is still in `.planning/config.json:2`.
**Fix:** Change it to "`.planning/config.json` has `mode: interactive`, and `transition.md` **blocks** …".

### IN-02: `fast.md` does not run the migrator "unconditionally every time"

**File:** `CLAUDE.md:428-429`
**Issue:** `fast.md:86-91` wraps `gsd_run quick-tasks-migrate || true` in `if grep -q "Quick Tasks Completed" .planning/STATE.md`. That condition is mechanical, which is the real contrast with `quick.md`, but it is still a condition.
**Fix:** Change it to "`fast.md` runs it mechanically whenever STATE.md has a Quick Tasks section".

### IN-03: The migrator's target is the `with-status` schema, which interacts with the Status-column rule above

**File:** `CLAUDE.md:425-426`
**Issue:** "repairs … onto the canonical schema". `migrateQuickTasksTable`'s doc (`markdown-table.cjs:797-798`) says it migrates onto the canonical **`with-status`** variant, which adds a `Status` column. The table rule at `CLAUDE.md:~399` says to add `Status` only for `--validate`/`--full`. A reader relying on the migrator should know it produces that wider header.
**Fix:** Say "onto the canonical `with-status` schema (adds a `Status` column)".

### IN-04: "exact `Complete`" versus a case-insensitive regex

**File:** `CLAUDE.md:450-452`
**Issue:** The same bullet says "only from an **exact** `Complete`" and cites `/^complete$/i`, which also accepts `complete` and `COMPLETE`. The regex is exact about the whole cell but not about case.
**Fix:** Say "only from a cell that is exactly `Complete` (whole-cell, case-insensitive)".

### IN-05: Minor precision and drift nits in the rewritten text

**File:** `CLAUDE.md:341`, `CLAUDE.md:352`, `CLAUDE.md:283`, `CLAUDE.md:339`
**Issue:**
- Line 341, "`transition.md` is 718 lines": this installs a new drift-prone number in the same sentence that forbids line numbers. It is also detached from the argument it once served (the model must read a long workflow at the end of a run; see WR-02's fix).
- Line 352, "sets both flags": this comes right after a sentence listing three flags. `requirements_updated` is also set via `contentChangedAfterNormalize` (`phase.cjs:3554`).
- Lines 283 and 339 are single unwrapped lines inside a section otherwise hard-wrapped at about 100 columns.

**Fix:**
- Fold the line count into the item-1 argument, or drop it.
- Change "both" to "all three".
- Rewrap the two long lines.

---

_Reviewed: 2026-09-26T03:52:12Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
