---
phase: 107-gsd-core-notes-refresh
verified: 2026-09-26T03:56:43Z
status: gaps_found
score: 11/13 must-haves verified
covered_files:
  - .planning/phases/107-gsd-core-notes-refresh/107-01-PLAN.md
  - .planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md
  - .planning/phases/107-gsd-core-notes-refresh/107-CONTEXT.md
  - .planning/phases/107-gsd-core-notes-refresh/107-DISCUSSION-LOG.md
  - .planning/phases/107-gsd-core-notes-refresh/107-REVIEW.md
  - .planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md
  - CLAUDE.md
covered_digest: "v1:sha256:c3717c1a8c373b37f01ba05bb34f6b423b01d636d6f76bc58e34c0aed4da40fb"
covered_files_note: "Per CLAUDE.md 'Verification fingerprints', REQUIREMENTS.md / ROADMAP.md / STATE.md are deliberately excluded."
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "SC2 — every claim that still holds is stated plainly and accurately; nothing inaccurate is stamped 'Verified against gsd-core 1.14.0' (WR-01, C1b)"
    status: failed
    reason: "The C1 paragraph says state-document.cjs 'then maps \"ready to plan\" to status: planning either way', implying the persisted Stopped-at string is mapped into status. Installed normalizeStateStatus (state-document.cjs, #4186 comment: 'prose that merely CONTAINS a status word — falls through to the caller's raw value') is whole-field exact-match only; the Stopped-at sentence is never mapped. status: planning actually comes from completePhaseCore's separate write of the body Status field ('const statusValue = intent.isLastPhase ? 'All phases complete' : 'Ready to plan''), which hits the exact token 'ready to plan': 'planning'. transition.md's update_session_continuity_after_transition writes only the Stopped-at line; transition.md itself says Status is '(done by phase complete)'. The outcome (both status and stopped_at point at plan) is right; the mechanism stated as source-read-verified is wrong."
    artifacts:
      - path: "CLAUDE.md"
        issue: "'Never route from STATE.md's status: or stopped_at: wording' paragraph (single unwrapped line ~283) misattributes status: planning to a mapping of the stopped-at string"
    missing:
      - "Rewrite the mechanism sentence: completePhaseCore writes (a) body Status = literal 'Ready to plan' (mapped by state-document.cjs's exact-token table to status: planning) and (b) the ## Session 'Stopped at:' line 'Phase [X] complete, ready to plan Phase [X+1]' (projected to frontmatter stopped_at); transition.md's update_session_continuity_after_transition re-instructs only the Stopped-at line in prose. Drop 'either way'."
  - truth: "SC2 — a sub-claim no probe could establish is deleted, not kept (WR-02, C2b; plan prohibition 'MUST NOT restamp a claim as verified unless a probe established it')"
    status: failed
    reason: "CLAUDE.md item 1 of 'Why it silently fails' keeps 'Every other state mutation in both files is a direct `gsd_run query ...` call' under the header 'All three re-verified against gsd-core 1.14.0'. Installed transition.md has several prose-instructed state writes: evolve_project 'Make the edits inline' (PROJECT.md), update_current_position_after_transition 'Update the progress bar line in STATE.md with the result', update_project_reference 'Update Project Reference section in STATE.md', update_session_continuity_after_transition 'Update Session Continuity section in STATE.md'. The same diff's C1 paragraph cites that last step as a prose STATE.md writer, so CLAUDE.md contradicts itself. The SUMMARY ledger row C2b itself records 'Holds (supportable, not exhaustively provable)' and the probe only grepped for 'Read and follow' delegations — the plan's C2 instruction was to delete the sentence unless the grep established it."
    artifacts:
      - path: "CLAUDE.md"
        issue: "'Why it silently fails' item 1, second sentence — a false universal claim stamped as re-verified"
    missing:
      - "Delete 'Every other state mutation in both files is a direct gsd_run query ... call' (D-08), or scope item 1 to what is true: verify-work.md delegates the transition as prose instead of calling gsd_run query phase.complete itself"
  - truth: "SC2 + adjacency edge — a claim that holds is not deleted, and no sentence refers to deleted text (WR-04, C4d)"
    status: failed
    reason: "The pre-phase sentence describing the 1.13.0 `**Requirements**:` under-select warning (range 'REQ-01 … REQ-05' or glued ';'/':' delimiter) was deleted, although the behavior still exists in 1.14.0 (phase.cjs warning text 'Range forms are not expanded') and the SUMMARY ledger row C4d says 'Holds … State plainly'. The deletion is also absent from the SUMMARY's 'Sentences deleted from CLAUDE.md' table. The surviving text then says 'The `**Requirements**:` under-select warning is also source-read only' and 'None of the three changes the wall above' after a heading that introduces only 'two ways' — an undefined referent and a dangling count. The SUMMARY's cross-reference sweep listed 'the three' as checked but did not catch it."
    artifacts:
      - path: "CLAUDE.md"
        issue: "'1.13.0 fixed two ways `phase complete` picked the WRONG phase' subsection — under-select warning referenced but never described; 'None of the three' dangles"
    missing:
      - "Restore one sentence describing the warning: phase complete warns when a ROADMAP `**Requirements**:` line under-selects REQ-IDs — a range (REQ-01 … REQ-05) or a glued ;/: delimiter matches fewer requirements than it reads as covering"
  - truth: "Evidence pointers in CLAUDE.md resolve from a standing doc (D-04: evidence in SUMMARY, conclusion in CLAUDE.md — the pointer must be followable) (WR-05)"
    status: partial
    reason: "CLAUDE.md is read every session and has no 'this plan'/'this phase'. Three pointers are unresolvable: 'full evidence in this plan's SUMMARY', 'this plan's own probe resolved Phase 107', 'this phase's own line carries a single ID'. Not an accuracy failure; a traceability defect that also hides the citation from the doc-links gate that would catch a missed repoint at milestone close."
    artifacts:
      - path: "CLAUDE.md"
        issue: "C3 and C4 verdict paragraphs use plan-relative self-references"
    missing:
      - "Cite `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` explicitly and say 'Phase 107's probe' / 'Phase 107's `**Requirements**:` line' (repoint to the archive path at milestone close per the archive policy)"
advisory:
  - finding: "WR-03 (review) — resume branch keyed on VERIFY_STATUS ≠ missing, not 'passed'"
    category: other
    reason: "Confirmed the branch (execute-phase.md 'VERIFY_STATUS ≠ missing + PHASE_MARKED not true … resuming at update_roadmap (#3684)') fires for human_needed/gaps_found too. But the review's harm claim is refuted: cmdPhaseComplete returns early and calls error('Phase N verification is incomplete…', PHASE_VERIFICATION_INCOMPLETE) whenever readVerificationStatus is not 'passed', so the ROADMAP/STATE write cannot happen without passed verification (the SUMMARY's own un-fixtured probe runs refused for the same reason). CLAUDE.md's sentence ('on a phase whose verification passed … finishes the job') is therefore accurate as scoped. Residual: close_phase_todos is unconditional prose after update_roadmap, so a model that continues past phase.complete's error could still close todos without UAT. Optional one-clause hardening; not a goal gap."
    evidence_status: "source read of installed execute-phase.md, phase.cjs, verification.cjs"
---

# Phase 107: GSD Core Notes Refresh Verification Report

**Phase Goal:** CLAUDE.md's gsd-core claims accurately reflect the installed 1.14.0 tree, with no stale "not re-checked" markers left behind.
**Verified:** 2026-09-26T03:56:43Z
**Status:** gaps_found
**Re-verification:** No (initial verification)

Installed tree confirmed: `runtime-identity --raw` → `{"packageName":"@opengsd/gsd-core","version":"1.14.0"}`. Everything under `~/.claude/` was read only.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: each marked claim (six, per D-01) re-probed against the installed tree, located by content | ✓ VERIFIED | SUMMARY ledger has rows C1a–C6a. I independently re-located the anchors: next.md "Route 6: Phase complete, next phase exists", `/gsd-discuss-phase <next-phase>`; transition.md `ls .planning/phases/*[X+1]*/*-CONTEXT.md`, "Ready to mark done…", "Wait for confirmation", `post_completion_mode`; verify-work.md "Read and follow `…/transition.md`" + "All tests passed. Phase {phase} marked complete."; phase.cjs `#4078` + `[—–:\-]`, `extractCurrentMilestone`, "Range forms are not expanded"; milestone.cjs `cmdRequirementsRevertPhase` `/^complete$/i.test(current.trim())`, `applyQuickTasksReset` → `resetQuickTaskRows`; fast.md `gsd_run quick-tasks-migrate \|\| true`. All present |
| 2 | SC2: each holding claim stated plainly and accurately; each non-holding/unprobeable part deleted | ✗ FAILED | WR-01 (C1 status mechanism misstated), WR-02 (false universal "every other state mutation" claim kept under "re-verified"), WR-04 (holding C4d description deleted, reference left dangling). See Gaps |
| 3 | SC3: no "not re-checked" marker in CLAUDE.md | ✓ VERIFIED | `grep -c -i "not re-checked" CLAUDE.md` → 0 (working tree, and `git grep` at HEAD → no match) |
| 4 | SC4: folded todo moved to `completed/` | ✓ VERIFIED | `git ls-files` shows only the `completed/` path; status contains `CLOSED at Phase 107`, zero `Remains OPEN`, `resolves_phase: 107` kept |
| 5 | Ledger covers every line the marker inventory returned | ✓ VERIFIED | Ledger rows C1a–C1e, C2a–C2f, C3a–C3c, C4a–C4e, C5a–C5e, C6a present |
| 6 | C3a/C4a decided by phase.complete in a throwaway worktree; live tree untouched | ✓ VERIFIED | SUMMARY quotes run 1 (`roadmap/state/requirements_updated: true`) and run 2 (`false/true/false`) JSON; live ROADMAP still `- [ ] **Phase 107…**`; `git worktree list` shows only main. DOC-18 is `[x]` in REQUIREMENTS.md, but that came from the normal plan-close commit `1342146d`, not the probe |
| 7 | No `.md:<digits>` / backticked `:<digits>` citation or drift chain in the GSD section | ✓ VERIFIED | Region grep printed nothing |
| 8 | GSD section shrank; `###` headings kept in order | ✓ VERIFIED | before=374 after=367; OUT-OF-ORDER check silent |
| 9 | Upgrade count rewritten only if C2 re-confirmed, chain ends at 1.14.0; no `FIVE consecutive` / `five archived milestone buckets` | ✓ VERIFIED | C2's three causes independently re-confirmed (prose delegation, `<if mode="interactive">` confirm gate before `phase.complete`, unverified completion message; `config-get mode` → `"interactive"`). CLAUDE.md reads "SIX consecutive upgrades … → 1.14.0"; forbidden phrases count 0 |
| 10 | NN-CONTEXT operator rule retained | ✓ VERIFIED | `ls .planning/phases/NN-*/NN-CONTEXT.md` line and "Why this rule is in CLAUDE.md" paragraph present |
| 11 | Adjacency edge: no GSD-section sentence refers to deleted text | ✗ FAILED | The "wall" references resolve ("Why it silently fails" present), but "The `**Requirements**:` under-select warning" and "None of the three" point at a deleted sentence (WR-04) |
| 12 | Doc-links green in a clean worktree at HEAD | ✓ VERIFIED | Re-run by the verifier at `1f1d50d2`: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`; worktree removed |
| 13 | Scope: CLAUDE.md is the only changed path outside `.planning/`; only the folded todo's two paths changed under todos; monitor todo untouched | ✓ VERIFIED | `git diff --name-only 84fba309 HEAD -- . ':!.planning'` → `CLAUDE.md`; todo diff lists only the pending/completed pair; `2026-08-03-…` unchanged |

**Score:** 11/13 truths verified (0 present, behavior-unverified)

### Independent re-check of the code-review warnings

| Review item | Verdict | Installed-tree evidence |
|---|---|---|
| WR-01 `status: planning` attribution | **Confirmed. Gap** | `normalizeStateStatus` matches the whole field only (`STATUS_EXACT_TOKENS[key]`, then anchored patterns, else `return status`). `completePhaseCore` writes Status `'Ready to plan'` separately from the Stopped-at line. transition.md's session step sets no status |
| WR-02 "every other state mutation … is a `gsd_run query` call" | **Confirmed. Gap** | transition.md: "Make the edits inline", "Update the progress bar line in STATE.md with the result", "Update Project Reference section in STATE.md", "Update Session Continuity section in STATE.md" |
| WR-03 resume path fires on any VERIFICATION.md | **Trigger confirmed; harm refuted. Advisory only** | The branch tests `VERIFY_STATUS ≠ missing`, but `cmdPhaseComplete` does `if (verificationStatus.status !== 'passed') return verificationStatus;` and then calls `error('Phase N verification is incomplete…')`. So no phase is marked complete without passed verification, and CLAUDE.md's "whose verification passed" scoping is accurate. The residual risk is that `close_phase_todos` is unconditional prose |
| WR-04 dangling under-select reference | **Confirmed. Gap** | Pre-phase CLAUDE.md (at `84fba309`) described the warning. HEAD does not. phase.cjs still has "Range forms are not expanded" |
| WR-05 plan-relative pointers | **Confirmed. Gap (partial)** | CLAUDE.md: "this plan's SUMMARY", "this plan's own probe", "this phase's own line" |
| IN-01…IN-05 | Info, not gaps | Spot-checked IN-02: fast.md wraps the migrate in `if grep -q "Quick Tasks Completed" .planning/STATE.md`, so "unconditionally every time" slightly overstates it. IN-05: three `contentChangedAfterNormalize` assignments (roadmap/requirements/state), not "both" |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` | GSD section re-probed, content anchors, no markers | ⚠️ PARTIAL | Markers gone, anchors and line-number hygiene correct, but three sub-claims are inaccurate or dangling (see Gaps) |
| `.planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` | Closed todo | ✓ VERIFIED | Contains `CLOSED at Phase 107` |
| `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` | Verbatim evidence + ledger | ✓ VERIFIED (with defects) | Ledger and probe JSON present. The "Sentences deleted" table omits the under-select sentence deletion. C2b's ledger verdict ("not exhaustively provable") contradicts the plan's delete-unless-established rule |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| Probe worktree (phase.complete 107, runs 1/2) | C3a/C4a verdicts | verbatim JSON in SUMMARY | WIRED | Both payloads quoted; the CLAUDE.md verdict matches them |
| Installed-tree anchors | CLAUDE.md citations | file name + quote, no line numbers | WIRED | Region grep clean. Anchors located by content |
| `git mv` of todo | a single commit carrying both sides | `dfebb6e7` + fix-forward `fb96cc45` | WIRED | pending path untracked, completed tracked |
| Final commit | doc-links run | clean worktree at HEAD | WIRED | Verifier re-ran it: 6 passed, 0 failed |

### Data-Flow Trace (Level 4)

Not applicable. This is a docs-only phase and nothing is rendered dynamically.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Installed version is 1.14.0 | `node ~/.claude/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` | `"version":"1.14.0"` | ✓ PASS |
| Project mode is interactive (C2 cause 2) | `query config-get mode` | `"interactive"` | ✓ PASS |
| Doc-links gate clean at HEAD | worktree at `1f1d50d2` → `bash scripts/__tests__/doc-links.test.sh` | `Results: 6 passed, 0 failed` | ✓ PASS |

No state-writing gsd-tools verb was run against the live repo.

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared or relevant. The phase's own D-02 probe was a phase.complete run in a throwaway worktree. I did not repeat it, because it writes state. Its verbatim JSON is in the SUMMARY, and my source read of `cmdPhaseComplete` corroborates it.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DOC-18 | 107-01 | Re-check each marked CLAUDE.md gsd-core claim by content; update if it holds, delete if not; no marker remains; todo closed | ✗ BLOCKED (partial) | Markers gone and todo closed are satisfied. "Updated if it holds" is not met accurately for C1b, C2b and C4d. REQUIREMENTS.md already reads `[x]` / `Complete` from the plan-close commit `1342146d`. The phase-close pass should treat that as premature until the gaps close |

Orphaned requirements: none. REQUIREMENTS.md maps only DOC-18 to Phase 107.

### Prohibitions (judgment-tier)

| Prohibition | Disposition |
|---|---|
| No state-writing verb against the live tree | Holds on the evidence. The live ROADMAP row is unchecked and only the main worktree is registered |
| No restamp without a probe | **Violated for C2b.** The sentence was kept under "All three re-verified" although the ledger says it was not established (WR-02) |
| Delete, don't reword, an unprobeable sentence | **Violated for C2b** (same) |
| No changelog/tracker as evidence | No contrary evidence. The ledger cites the installed tree throughout |
| No edits under `~/.claude/`, nothing filed upstream | No contrary evidence. Flagged unverified: nothing in the repo can prove this |
| Monitor todo untouched | Holds. The file is unchanged between `84fba309` and HEAD |
| No new test/guard | Holds. CLAUDE.md is the only non-`.planning` change |
| No scratch in the repo | Holds. `git status --porcelain` is clean |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| CLAUDE.md | ~283 | Mechanism labelled "verified by source read" that the source contradicts | 🛑 Blocker (goal accuracy) | Misleads the next gsd-core diagnosis |
| CLAUDE.md | ~336 | False universal claim kept under "re-verified" | 🛑 Blocker (goal accuracy) | Contradicts the same diff's C1 paragraph |
| CLAUDE.md | ~367-369 | Undefined referent / "None of the three" dangling | 🛑 Blocker (adjacency truth) | A reader cannot tell what the third change is |
| CLAUDE.md | ~348, 363, 368 | Plan-relative self-reference in a standing doc | ⚠️ Warning | Evidence cannot be followed |

No `TBD` / `FIXME` / `XXX` debt markers were introduced.

### Human Verification Required

None. Every finding was decidable from the installed source.

### Gaps Summary

The mechanical half of the phase is solid. The markers are gone, the todo is closed, line-number citations and drift chains are removed, the section shrank, the doc-links gate is green in a clean checkout, and the scope is clean. The goal's accuracy half is not met. Three rewritten sentences in CLAUDE.md, each presented as re-verified against 1.14.0, do not match the installed tree:

1. **C1b (WR-01):** it credits `status: planning` to a mapping of the stopped-at string. The real source is a separate exact-token Status write in `completePhaseCore`.
2. **C2b (WR-02):** it keeps a universal "every other state mutation is a `gsd_run query` call" claim that `transition.md` disproves. The SUMMARY's own ledger admits it was not established, which breaks the plan's delete-unless-established rule.
3. **C4d (WR-04):** it deletes a claim that holds (the `**Requirements**:` under-select warning) and leaves "None of the three" pointing at nothing.

A fourth, lower-severity item (WR-05) is that the C3/C4 evidence pointers are plan-relative and cannot be followed from a standing doc.

The review's WR-03 is **not** a gap. The branch trigger is broader than "passed", but `cmdPhaseComplete` refuses to write unless verification is `passed`, so the CLAUDE.md sentence is accurate as scoped. It is recorded as advisory.

All four gaps come from one root cause: the verdict prose was written from ledger conclusions rather than re-checked against the source's matching semantics. All four are one-sentence edits to CLAUDE.md, so a single gap-closure round is enough. Per CLAUDE.md calibration rule 2, anything found after that round becomes a named residual. The fix round must re-run the clean-worktree doc-links gate, and must re-fingerprint this report, because CLAUDE.md is in `covered_files`.

Phase-close notes:
- REQUIREMENTS.md already marks DOC-18 `[x]` / `Complete` (from commit `1342146d`), ahead of verification.
- Per CONTEXT "Specific Ideas", whether Phase 107's own close flips its ROADMAP checkbox unaided is further evidence for C2. It had not happened at verification time: the row still reads `[ ]`.

---

_Verified: 2026-09-26T03:56:43Z_
_Verifier: Claude (gsd-verifier)_
