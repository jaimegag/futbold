---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
reviewed: 2026-10-08T12:30:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - CLAUDE.md
findings:
  critical: 0
  warning: 0
  info: 4
  total: 4
status: issues_found
---

# Phase 118: Code Review Report

**Reviewed:** 2026-10-08
**Depth:** standard
**Files Reviewed:** 1 (CLAUDE.md, incremental: `git diff 2d3c6f32 -- CLAUDE.md`, i.e. the 118-04 gap-closure edit, commit `2cc69946`)
**Status:** issues_found

## Summary

This is an incremental review of the 118-04 prose edit to two CLAUDE.md sections: "A closed phase
hands off to `/gsd-discuss-phase`, NEVER to `/gsd-plan-phase`" (the `One addition:` closing clause)
and "Phase completion — still verify the checkbox after `/gsd-verify-work`" (the `Two side effects:`
sentence). I checked every claim in the new text against the installed gsd-core 1.16.0
(`~/.claude/gsd-core/VERSION` = `1.16.0`), reading the files only:

- `transition.md` `offer_next_phase`: Route A runs `ls .planning/phases/*[X+1]*/*-CONTEXT.md 2>/dev/null || true`
  outside any `<if>`. Only `<if mode="yolo">` and `<if mode="interactive" AND="gates.confirm_transition != false">`
  read its result. The interactive block's `**If CONTEXT.md does NOT exist:**` branch prints
  `/gsd-discuss-phase [X+1] ${GSD_WS}`. Route B's interactive "Next Up" block (`/gsd-complete-milestone`)
  carries the same gate. That makes exactly two gated next-step blocks, matching "Route A and the
  milestone-complete route". Route B1 is "Present (all modes)" and ungated, so the text correctly
  leaves it out. `transition.md` has no other next-phase CONTEXT logic, and nothing under
  `transition/steps/` mentions it.
- `verify-work.md`: `Read and follow $HOME/.claude/gsd-core/workflows/transition.md.` is followed by
  `All tests passed. Phase {phase} marked complete.` and a list whose first entry is
  `` `/gsd-plan-phase {next}` — Plan next phase ``. The list has no `discuss-phase` entry and does
  no CONTEXT check. The file's only `CONTEXT` hit is the current phase's `open_questions` scan.
- The incomplete-plans safety rail reads "ALWAYS prompt regardless of mode". It is unconditional,
  as the text says.

The two sections agree with each other. Each cross-references the other by a heading that exists in
the right direction ("above" and "below"). Both name the same remaining in-session signal, verify-work's
`/gsd-plan-phase {next}` list. The text uses no line-number citations. **WR-01 is resolved** (see below).

I found no new Critical or Warning defects. Two new Info items concern the instruction the edit now
makes mandatory at every close, "run that section's `ls` check before naming any next-phase command".
Under the shell this repo actually runs, that check can misreport, and in the milestone's last-phase
case it routes to a phase that does not exist. Both fail in the safe or loud direction. At Phase 119's
close, discuss-phase stops with "Phase [X] not found in roadmap" when the phase is missing, and offers
"Update it / View it / Skip" when CONTEXT already exists. That is why they are Info, and per
calibration rule 2 they are named residuals, not a second round. IN-01 and IN-02 carry forward
unchanged from the prior review (still `open` in 118-REVIEW-DISPOSITION.md).

## Resolved

### WR-01 (prior review): RESOLVED by 118-04, commit `2cc69946`

The prior finding said the text called the skipped Next Up blocks harmless because "`verify-work.md`
prints its own next-step list", when that list goes straight to `/gsd-plan-phase`. The source check
confirms the fix:
- `display-only` and `even more the only signal` no longer appear in CLAUDE.md.
- "Phase completion" (CLAUDE.md:356-364) now says the Route A block is the only place in the
  `/gsd-verify-work` path that *acts on* the next phase's CONTEXT.md. It says verify-work's list
  leads with `/gsd-plan-phase {next}` and never checks, and that the list must be overridden by the
  discuss-first `ls` check. All three statements match the source as quoted above.
- "A closed phase hands off to" (CLAUDE.md:295-298) now names both remaining signals: verify-work's
  printed list in-session and the persisted "ready to plan" string after `/clear`.

The "acts on" vs "runs" distinction is accurate: the `ls` sits outside both `<if>` blocks.

## Info

### IN-01: The phase dropped the "phase.complete leaves fields stale" caveat even though its own evidence shows a stale field

_Carried forward verbatim from the prior review (still `open`). Line numbers are as of `2d3c6f32`. The cited sentence is now at CLAUDE.md:368._

**File:** `CLAUDE.md:361-362`
**Issue:** The old note named two stale halves: the ROADMAP descriptive text and `last_activity`. This phase removed both because neither was reproduced (118-02-SUMMARY W5, decision D-06), so only the PROJECT.md sentence is left. However, the same phase's probes recorded that `phase.complete` leaves `completed_plans` stale while `completed_phases` advances (`preservation_warnings: preserved-over-disagreeing-derived`, 118-02-SUMMARY:208 and 118-03-SUMMARY:131). The section now reads as "only PROJECT.md needs a manual pass", which this phase's own evidence contradicts. The memory note on record-session/phase.complete progress covers it, so this is a pointer gap, not a missing rule.
**Fix:** Add one clause: "`completed_plans` is also left at its stored value (preservation warning); hand-correct the progress block per the record-session memory note."

### IN-02: The quoted `audit-open` anchor is not on one line in the source, so a literal grep for it finds nothing

_Carried forward verbatim from the prior review (still `open`). Re-checked: `audit.cjs:295-296` still splits the `if` and the `continue;`, and CLAUDE.md:205 still quotes them as one line._

**File:** `CLAUDE.md:205`
**Issue:** The row quotes `if (entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME) continue;` as a single line. In `~/.claude/gsd-core/bin/lib/audit.cjs:295-296`, the `if` and the `continue;` are on separate lines. This file asks future readers to re-locate anchors by content, not line number, and a `grep -F` of the quoted text returns zero hits. A future re-verifier could take that as a regression. The other anchors added in this diff (`state-transition.cjs:1668`/`1732`, the two `mark-complete` regexes, `FINGERPRINT_VERSION = 3;`) do match with a literal grep.
**Fix:** Quote only `entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME` (which matches), or name the constant: `DEBUG_KNOWLEDGE_BASE_FILENAME = 'knowledge-base.md'`.

### IN-03: The new override sends the milestone's last phase to `/gsd-discuss-phase` for a phase that does not exist, and Phase 119 is that phase

**File:** `CLAUDE.md:357` and `CLAUDE.md:362-363`
**Issue:** The new text says the flag also skips "the milestone-complete route", and then gives an
unconditional override: "run that section's `ls` check before naming any next-phase command, and with
no CONTEXT.md the command is `/gsd-discuss-phase`". When the closed phase is the milestone's last,
`transition.md`'s Route B gated block (`/gsd-complete-milestone {version}`) is skipped. verify-work
still prints `/gsd-plan-phase {next}`, and the `ls` for phase N+1 finds nothing. A reader following
the text verbatim then names `/gsd-discuss-phase N+1`, not the milestone close. Under the current
config, nothing in-session points at `/gsd-audit-milestone` or `/gsd-complete-milestone`. This is
immediately relevant: ROADMAP lists Phase 119 as the last unchecked phase, so Phase 119's close is
exactly this case. It fails loud (`discuss-phase.md`: `Phase [X] not found in roadmap.`, exit), which
is why it is Info. 118-04 recorded it as hand-off (f) and chose not to edit it. This finding exists so
the residual is visible in the review record and not only in a SUMMARY.
**Fix (prose, optional):** Append one clause to the override sentence: "unless the closed phase is
the milestone's last, in which case the skipped block was the milestone-close route and the next step
is `/gsd-audit-milestone` / `/gsd-complete-milestone`." Otherwise, record it as a named residual.

### IN-04: The `ls` check the override now makes mandatory misreports under zsh, which the Bash tool here runs

**File:** `CLAUDE.md:278` (referenced by the new text at CLAUDE.md:297 and 362)
**Issue:** The check line predates this diff, but 118-04 makes it the required router at every close.
The line is the multi-pattern glob `ls .planning/phases/NN-*/NN-CONTEXT.md .planning/phases/NN-*/NN-UI-SPEC.md 2>/dev/null`.
CLAUDE.md:572 itself warns that "a multi-pattern `ls` glob aborts the whole command under zsh before
`ls` runs, and `2>/dev/null` does not help — use `find`." This session's Bash tool runs zsh: an
unmatched glob printed `(eval):1: no matches found`. I reproduced it in the scratchpad with
`119-CONTEXT.md` present and no `119-UI-SPEC.md`. zsh printed only
`no matches found: .planning/phases/119-*/119-UI-SPEC.md` and listed nothing, so the existing
CONTEXT.md reads as absent. bash listed `119-CONTEXT.md`. A phase discussed ahead without a UI-SPEC
(the normal non-UI case) is therefore misrouted to `/gsd-discuss-phase`. That is the safe direction
(discuss-phase asks "Update it / View it / Skip"), so this is Info. The file contradicts itself on this
point.
**Fix (prose):** Replace the check with a form that cannot abort:
```bash
find .planning/phases -maxdepth 2 \( -name 'NN-CONTEXT.md' -o -name 'NN-UI-SPEC.md' \)
```
Or split it into two separate `ls` commands. No guard is needed.

---

_Reviewed: 2026-10-08_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
