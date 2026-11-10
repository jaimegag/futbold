---
phase: 107-gsd-core-notes-refresh
reviewed: 2026-09-26T04:37:34Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - CLAUDE.md
findings:
  critical: 0
  warning: 1
  info: 1
  total: 2
status: issues_found
---

# Phase 107: Code Review Report (re-review after gap-closure plan 107-02)

**Reviewed:** 2026-09-26T04:37:34Z
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

**Scope.** The review covers `git diff c962c8a5 HEAD -- CLAUDE.md`, which is the 107-02 gap-closure edits to the `## Claude Code / GSD Setup` section. I checked every changed sentence by read-only greps against the installed tree at `~/.claude/gsd-core/`. `runtime-identity --raw` reports `{"packageName":"@opengsd/gsd-core","version":"1.14.0"}`. Nothing under `~/.claude/` was modified, and no scratch files were created in the repo.

**Result.** 107-02 closed all four verification gaps (WR-01, WR-02, WR-04, WR-05) and both optional fixes (IN-02, IN-05 flag count). Each corrected sentence matches the installed source. One sentence in the rewritten `status:`/`stopped_at:` paragraph is still not literally accurate, and that paragraph now carries a fresh "Mechanism re-checked … by source read" stamp. That sentence is WR-01 below. There are no blockers.

**Calibration note (CLAUDE.md rule 2).** 107-02 was this phase's one gap-closure round. Both findings below are one-clause documentation nits. They do not change the routing rule the paragraph exists to state. They are candidates for **named residuals**, not a reason to open a second round, unless the user says otherwise.

**Checks that passed:**
- `bash scripts/__tests__/doc-links.test.sh` at HEAD reports `Results: 6 passed, 0 failed`.
- The new citation `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` is tracked. It contains the run-1 JSON (`true/true/true`, lines 211-213) and the run-2 JSON (`false/true/false`, lines 280-282) that CLAUDE.md:346-350 describes.
- The citation sits inside backticks on a single physical line (347), so the extractor picks it up.
- `ALLOW_ABSENT` matching is exact-string (`[[ "$p" == "$a" ]]`, doc-links.test.sh:208). The `.planning/phases/` entry therefore does **not** mask this deeper path, so the milestone-close safety net named in 107-02-SUMMARY hand-off (b) really does fire.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: The `transition.md` clause in the re-stamped mechanism paragraph says "only that `Stopped at:` line … on the interactive path". Neither part matches the source.

**File:** `CLAUDE.md:283`

**Issue:** The rewritten paragraph ends with "Mechanism re-checked against gsd-core 1.14.0 on 2026-09-26 by source read." One of its sentences reads:

> `transition.md`'s `update_session_continuity_after_transition` step re-instructs only that `Stopped at:` line, in prose, on the interactive path.

The installed `transition.md` differs in two ways:

1. **Not "only that line".** The step (`transition.md`, `<step name="update_session_continuity_after_transition">`) prescribes a three-line block (`Last session: [today]`, `Stopped at: Phase [X] complete, ready to plan Phase [X+1]`, `Resume file: None`). Its checklist has one box per line. What the paragraph actually needs to say is narrower and true: this step never writes `Status`. That is also why `transition.md`'s own checklist says Status is "(done by phase complete)".
2. **Not only "the interactive path".** The step is not mode-gated. There is no `<if mode=…>` around it; the only mode blocks are inside `verify_completion` and `offer_next_phase`. `post_completion_mode` also says that when `execute-phase` delegates to `transition.md` after its auto-chain completion, the model must "BEGIN at `evolve_project` and run every step from there through `offer_next_phase` (this is the post-processing parity set: graduation scan, session-continuity, …)". So the prose re-instruction runs on the execute-phase auto-chain path too, which covers yolo as well as interactive.

**Where the error came from.** The "interactive path" wording was carried forward from the pre-107 text, and the "only" was added by 107-02. The routing conclusion ("never route from `status:`/`stopped_at:`") is unaffected. However, this is the same defect class as the original WR-01: a mechanism detail presented as source-read-verified that the source does not support. The next person diagnosing a STATE.md write will read the "only … on the interactive path" scoping as fact.

**Everything else in the paragraph checks out:**
- `state-transition.cjs` `completePhaseCore` sets `const statusValue = intent.isLastPhase ? 'All phases complete' : 'Ready to plan'`.
- It separately writes `stoppedAtLine` via `stateReplaceFieldInSession`, with the "frontmatter `stopped_at` is a projection of this body line" comment.
- `state-document.cjs` has `'ready to plan': 'planning'` in `STATUS_EXACT_TOKENS`, and `normalizeStateStatus` matches the whole field only.
- `state.cjs` normalizes the body `Status` value.
- In `phase.cjs`, `isLastPhase` is cleared exactly where `nextPhaseNum` is set, so "whenever a next phase exists" is correct.

**Fix** (single clause, no new claim):
```markdown
`transition.md`'s `update_session_continuity_after_transition` step re-instructs the same
`Stopped at:` line in prose (alongside `Last session:`/`Resume file:`, never `Status`) on every
transition.md run, including execute-phase's post-completion delegation.
```
Alternatively, record it as a named residual per calibration rule 2.

## Info

### IN-01: The adjacent paragraph's 2026-09-25 stamp still vouches for the source read that WR-01 overturned

**File:** `CLAUDE.md:288-292`

**Issue:**
- Paragraph 2 closes with "Verified against gsd-core 1.14.0 on 2026-09-25 by source read (`state-transition.cjs`, `phase.cjs`, `transition.md`, `next.md`, `state-document.cjs`)". Three of those five files are the ones whose 2026-09-25 reading produced the mechanism error that paragraph 1 now corrects under a 2026-09-26 stamp. Two adjacent stamps now cover overlapping file sets on different dates, and the older one lists files it got wrong.
- Line 289 also still says "The unconditional 'ready to plan' **string** is the one that gets persisted" (singular). Paragraph 1 now describes two separate persisted writes: the `Ready to plan` Status write and the `Stopped at:` line.

**Fix:** Narrow the 2026-09-25 stamp's file list to what paragraph 2 itself asserts (`next.md`, `transition.md`'s `offer_next_phase`). Optionally, change "string" to "strings". This is cosmetic. It can also be recorded as a residual.

## Status of prior findings (107-REVIEW.md of 2026-09-26T03:52:12Z)

| Prior ID | Status | Evidence (installed 1.14.0, read-only) |
|---|---|---|
| WR-01 `status: planning` mechanism | **Resolved.** One residual clause is inaccurate; see new WR-01 | `completePhaseCore` Status literal `Ready to plan` → `STATUS_EXACT_TOKENS['ready to plan'] = 'planning'`; `stopped_at` projection comment present |
| WR-02 "every other state mutation … is a `gsd_run query` call" | **Resolved** (sentence deleted) | The surviving sentence holds: `verify-work.md` has `grep -c "phase\.complete"` → 0; `:650` "Read and follow `$HOME/.claude/gsd-core/workflows/transition.md`." |
| WR-03 resume branch trigger | **Named residual** (107-02-SUMMARY). Not re-raised | Unchanged by this diff |
| WR-04 dangling under-select warning | **Resolved** | `phase.cjs` `formatRequirementsLineWarning`: "Range forms are not expanded", "a `;` or `:` is glued to the ID … NOT selected"; `REQ_RANGE_OP` includes `…`, so the `REQ-01 … REQ-05` example is a detected range; "None of these three 1.13.0 changes" now has three described referents |
| WR-05 plan-relative pointers | **Resolved** | Citation tracked, evidence present, doc-links green, exact-match allow-list keeps the milestone-close repoint check live |
| IN-01 `mode: interactive` source file | **Named residual.** Not re-raised | — |
| IN-02 fast.md "unconditionally" | **Resolved** | `fast.md` wraps `gsd_run quick-tasks-migrate \|\| true` in `if grep -q "Quick Tasks Completed" .planning/STATE.md` |
| IN-03 `with-status` migrate target | **Named residual.** Not re-raised | — |
| IN-04 "exact `Complete`" vs `/i` | **Named residual.** Not re-raised | — |
| IN-05 "both flags" | **Resolved** | `cmdPhaseComplete`: `roadmapUpdated`/`requirementsUpdated`/`stateUpdated` are initialized `false` and assigned only via `contentChangedAfterNormalize`; `wc -l transition.md` is still 718 |
| IN-05 remainder (718 figure, unwrapped lines) | **Named residual.** Slightly worse, cosmetic only, not raised as a finding | 107-02 joined "Why it silently fails" item 1 (line 335) onto one unwrapped line and left a ragged short line at 351. It falls under the same residual, and I list it here only so the residual stays accurate |

---

_Reviewed: 2026-09-26T04:37:34Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
