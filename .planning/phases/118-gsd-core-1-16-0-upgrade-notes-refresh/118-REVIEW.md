---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
reviewed: 2026-10-08T00:00:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - CLAUDE.md
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 118: Code Review Report

**Reviewed:** 2026-10-08
**Depth:** standard
**Files Reviewed:** 1 (CLAUDE.md, diff `58a160a6..HEAD` only)
**Status:** issues_found

## Summary

I reviewed the Phase 118 diff to CLAUDE.md as prose. I checked every runnable command, quoted
source anchor and repo citation in the changed text against the installed gsd-core 1.16.0
(`~/.claude/gsd-core/VERSION` = 1.16.0) and the repo. Nearly all of it holds:

- `transition.md`: the `<config-check>` `cat` and the `<if mode="interactive" AND="gates.confirm_transition != false">` gate on the ask (line 145) and on both Next Up blocks (lines 502, 637). The safety rail is unconditional. The `ls ...CONTEXT.md 2>/dev/null || true` line is present, and so is the `Stopped at:` template.
- `verify-work.md` (delegation at 724, then "marked complete" at 729, and the `uat-passed --require-verification` pre-check at 702).
- `next.md` Route 6.
- `state-transition.cjs` lines 1668 and 1732. `state-document.cjs`'s `'ready to plan': 'planning'`.
- `verification.cjs`: `FINGERPRINT_VERSION = 3`, the v3 history, the STORED-version recompute, the fingerprint error string, and `stale` having ONE route.
- Both `mark-complete` regexes and the revert gate. `phase.cjs` has no `/^complete$/i`.
- The `fast.md` and `quick.md` migrate/append forms. The quick-task Date comes from `localToday()`.
- `bin/gsd_run`'s `exec` line. `gsd_run` is not on PATH.
- Tag `v5.8` resolves to `fc6338a5`, has no REQUIREMENTS.md, and has the `Backups & Test Types` name.
- Quick task `261004-5ta` exists. `118-02-SUMMARY.md` exists.
- The `gsd-node-runner.sh` header and hash (`a37d8227`) match. `~/.claude/gsd-local-patches` is absent.
- `.planning/config.json` (tracked) carries `gates.confirm_transition: false`.

`doc-links.test.sh` (6/0) and `archive-policy.test.sh` (11/0) pass. The `.planning/debug/` table edit only changes cell content. The column set and the two `.planning/seeds/` rows are untouched. No removed heading is cited by a live doc (only completed todos and this phase's own artifacts mention them).

One substantive defect remains. The new confirm-transition text says turning the flag off is safe because `verify-work.md` prints its own next-step list. But that list sends the user to `/gsd-plan-phase` without checking for a CONTEXT.md, which is the exact handoff this file's discuss-first rule forbids.

## Warnings

### WR-01: The new text treats verify-work's next-step list as a safe replacement for the routing that `confirm_transition: false` turns off, but that list goes straight to `/gsd-plan-phase`

**File:** `CLAUDE.md:297` and `CLAUDE.md:355-357`
**Issue:** With `gates.confirm_transition: false` (now committed in `.planning/config.json`), `transition.md` skips its Route A Next Up block (line 502). That block is the one place in the verify-work path that checks for a CONTEXT.md: it prints `/gsd-discuss-phase [X+1]` when none exists. CLAUDE.md:356 calls this harmless because "`verify-work.md` prints its own next-step list". It does, at `verify-work.md:729-734`, but that list starts with `` `/gsd-plan-phase {next}` — Plan next phase `` and `` `/gsd-execute-phase {next}` ``. It never offers `/gsd-discuss-phase` and never checks for a CONTEXT.md.

So the config change this text documents removes the only correct in-session routing. What remains is a template that breaks the "A closed phase hands off to `/gsd-discuss-phase`, NEVER to `/gsd-plan-phase`" rule (CLAUDE.md:273), which has failed three times already. CLAUDE.md:297 says the persisted string is now "even more the only signal". That is also inaccurate: there is a second, in-session signal, and it points the wrong way too.

This could happen by accident at the very next `/gsd-verify-work` close, so it is in scope under the calibration rules.

**Fix:** Correct the prose, no new guard. Replace the parenthetical at 356-357 with something like:

```markdown
blocks later in `transition.md`, which are skipped too. One of them (Route A) is the only place
in this path that checks the next phase's CONTEXT.md. `verify-work.md` then prints its own
next-step list, and that list starts with `/gsd-plan-phase {next}` with no CONTEXT.md check.
Override it per "A closed phase hands off to `/gsd-discuss-phase`" above: run the `ls` check
before repeating any next-phase command.
```

At line 297, change "the persisted string is even more the only signal" to say that the remaining signals (the persisted string and verify-work's printed list) both point at planning.

## Info

### IN-01: The phase dropped the "phase.complete leaves fields stale" caveat even though its own evidence shows a stale field

**File:** `CLAUDE.md:361-362`
**Issue:** The old note named two stale halves: the ROADMAP descriptive text and `last_activity`. This phase removed both because neither was reproduced (118-02-SUMMARY W5, decision D-06), so only the PROJECT.md sentence is left. However, the same phase's probes recorded that `phase.complete` leaves `completed_plans` stale while `completed_phases` advances (`preservation_warnings: preserved-over-disagreeing-derived`, 118-02-SUMMARY:208 and 118-03-SUMMARY:131). The section now reads as "only PROJECT.md needs a manual pass", which this phase's own evidence contradicts. The memory note on record-session/phase.complete progress covers it, so this is a pointer gap, not a missing rule.
**Fix:** Add one clause: "`completed_plans` is also left at its stored value (preservation warning); hand-correct the progress block per the record-session memory note."

### IN-02: The quoted `audit-open` anchor is not on one line in the source, so a literal grep for it finds nothing

**File:** `CLAUDE.md:205`
**Issue:** The row quotes `if (entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME) continue;` as a single line. In `~/.claude/gsd-core/bin/lib/audit.cjs:295-296`, the `if` and the `continue;` are on separate lines. This file asks future readers to re-locate anchors by content, not line number, and a `grep -F` of the quoted text returns zero hits. A future re-verifier could take that as a regression. The other anchors added in this diff (`state-transition.cjs:1668`/`1732`, the two `mark-complete` regexes, `FINGERPRINT_VERSION = 3;`) do match with a literal grep.
**Fix:** Quote only `entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME` (which matches), or name the constant: `DEBUG_KNOWLEDGE_BASE_FILENAME = 'knowledge-base.md'`.

---

_Reviewed: 2026-10-08_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
