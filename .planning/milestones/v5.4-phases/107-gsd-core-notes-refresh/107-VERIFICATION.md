---
phase: 107-gsd-core-notes-refresh
verified: 2026-09-26T04:55:00Z
status: passed
score: 15/15 must-haves verified
covered_files:
  - .planning/phases/107-gsd-core-notes-refresh/107-01-PLAN.md
  - .planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md
  - .planning/phases/107-gsd-core-notes-refresh/107-02-PLAN.md
  - .planning/phases/107-gsd-core-notes-refresh/107-02-SUMMARY.md
  - .planning/phases/107-gsd-core-notes-refresh/107-CONTEXT.md
  - .planning/phases/107-gsd-core-notes-refresh/107-DISCUSSION-LOG.md
  - .planning/phases/107-gsd-core-notes-refresh/107-REVIEW.md
  - .planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md
  - CLAUDE.md
covered_digest: "v1:sha256:334f3b4ad8ef718dd0cdbc89842f03f4095a623c5fbba3515673dc4db16bf8c9"
covered_files_note: "Computed with `gsd_run query verification.fingerprint`. REQUIREMENTS.md, ROADMAP.md and STATE.md are left out on purpose, per CLAUDE.md 'Verification fingerprints'. Re-fingerprinted 2026-09-26 after the UAT-1 option (b) one-clause fix to CLAUDE.md line 283 (commit f4b1e04b); doc-links 6/0 in a clean worktree. Re-fingerprinted again 2026-09-26 at the v5.4 close after commit 512746cb fixed the named residuals IN-01/IN-03/IN-04/IN-05 in CLAUDE.md; re-verified against source, see the Post-close re-verification section."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 11/13
  gaps_closed:
    - "WR-01 / C1b: the `status: planning` source is now attributed to completePhaseCore's separate `Status` write of `Ready to plan`, which the exact-token table maps. The false 'either way' mapping claim is gone"
    - "WR-02 / C2b: the universal 'every other state mutation … is a direct gsd_run query call' sentence was deleted, not reworded"
    - "WR-04 / C4d: the under-select warning sentence is restored, and 'None of these three 1.13.0 changes' now has three described referents"
    - "WR-05: the plan- and phase-relative self-references are replaced by an explicit tracked citation of 107-01-SUMMARY.md and by 'Phase 107's …'"
  gaps_remaining: []
  regressions: []
advisory:
  - finding: "CLAUDE.md, 'Never route from STATE.md's status: or stopped_at: wording' paragraph (single physical line 283). The clause says `update_session_continuity_after_transition` re-instructs 'only that `Stopped at:` line, in prose, on the interactive path'. That clause is inaccurate in two ways (107-REVIEW WR-01)"
    category: other
    reason: "(1) 'only': the step prescribes a three-line block (`Last session:`, `Stopped at:`, `Resume file:`). The only true reading is 'not `Status`'. (2) 'on the interactive path': the step is not mode-gated (no `<if mode>` around it), and post_completion_mode explicitly runs it on execute-phase's post-completion delegation too. The operative routing rule and both persisted values are unaffected, because completePhaseCore writes both on every path. Resolve with a one-clause edit or accept as a named residual. See the human_verification item"
    evidence_status: "installed transition.md read-only: step body; `<if mode=` blocks only at lines inside verify_completion/offer_next_phase; post_completion_mode 'BEGIN at `evolve_project` … session-continuity'"
  - finding: "The adjacent paragraph's 2026-09-25 stamp lists five source files, three of which were read wrongly on 2026-09-25 and re-read on 2026-09-26. It also says 'The unconditional \"ready to plan\" string' in the singular, where there are now two writes (107-REVIEW IN-01)"
    category: other
    reason: "Every claim the paragraph itself makes still holds: next.md Route 6 and the offer_next_phase CONTEXT.md branch. 'String' is loose rather than false, since both writes carry 'ready to plan'. Cosmetic; a named-residual candidate"
    evidence_status: "source read"
human_verification:
  - test: "Decide what happens to the residual inaccurate clause in CLAUDE.md line 283, '`transition.md`'s `update_session_continuity_after_transition` step re-instructs only that `Stopped at:` line, in prose, on the interactive path'. Either (a) accept it as a NAMED RESIDUAL under CLAUDE.md calibration rule 2, or (b) approve a one-clause fix at phase close, without a second gap-closure plan."
    expected: "The user makes an explicit choice. For (b), suggested wording: '`transition.md`'s `update_session_continuity_after_transition` step re-instructs the same `Stopped at:` line in prose (alongside `Last session:`/`Resume file:`, never `Status`) on every transition.md run, including execute-phase's post-completion delegation.' Then re-run doc-links in a clean worktree and re-fingerprint this report."
    why_human: "It is the same defect class as the original WR-01 blocker: a mechanism detail inside a paragraph stamped 'Mechanism re-checked … by source read', which the source contradicts. By gsd-core's default evidence gate it would block, since it is carried-forward WR-01 in a file modified since the last pass. CLAUDE.md calibration rule 2 overrides that: one gap-closure round has run, and a second needs user approval. 107-02-PLAN also prohibits opening one. The disposition is therefore the user's call and not the verifier's."
---

# Phase 107: GSD Core Notes Refresh Verification Report

**Phase Goal:** CLAUDE.md's gsd-core claims accurately reflect the installed 1.14.0 tree, with no stale "not re-checked" markers left behind.
**Verified:** 2026-09-26T04:55:00Z
**Status:** passed. The single human item was resolved in UAT on 2026-09-26: the user picked option (b), and the one-clause fix landed in commit f4b1e04b
**Re-verification:** Yes, after gap-closure plan 107-02

Installed tree: `runtime-identity --raw` returns `{"packageName":"@opengsd/gsd-core","version":"1.14.0"}`. Everything under `~/.claude/` was read only. The only gsd-tools verbs run were `runtime-identity` and `verification.fingerprint`, and neither writes state. `git status --porcelain` is clean and `git worktree list` shows only main.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: each marked claim was re-probed by content | ✓ VERIFIED (regression) | Unchanged since the prior pass. The 107-02 ledger re-read every anchor, and I independently re-located the ones behind this round's edits (below) |
| 2 | SC2: every holding claim is stated plainly and accurately, and non-holding parts are deleted | ✗ One clause inaccurate. NAMED RESIDUAL under rule 2, pending the user's decision | The three prior SC2 failures are fixed (rows 5-7). One clause at line 283 is still inaccurate: "re-instructs **only** that `Stopped at:` line, in prose, **on the interactive path**". The installed step writes three lines, and it is not mode-gated, so post-completion delegation runs it too. See "Review WR-01 weighed" below |
| 3 | SC3: no "not re-checked" marker | ✓ VERIFIED | `grep -c -i "not re-checked" CLAUDE.md` → 0, and `git grep` at HEAD finds no match |
| 4 | SC4: the todo is moved to `completed/` | ✓ VERIFIED | Only the `completed/` path is tracked, and it contains `CLOSED at Phase 107` (count 1) |
| 5 | WR-01 / C1b: `status: planning` is attributed to completePhaseCore's separate `Status` write through the exact-token table, not to a mapping of the stopped-at string | ✓ VERIFIED | `state-transition.cjs`: `const statusValue = intent.isLastPhase ? 'All phases complete' : 'Ready to plan';` written via `stateReplaceFieldWithFallback(body, 'Status', …)`. It separately writes `stoppedAtLine` with `stateReplaceFieldInSession(body, 'Stopped At', 'Stopped at', …)`, next to the comment "The frontmatter `stopped_at` is a projection of this body line". `state-document.cjs` has `'ready to plan': 'planning'` in `STATUS_EXACT_TOKENS`. `normalizeStateStatus` checks the whole field (exact token, then anchored pattern) and otherwise returns the raw value. "Either way" is gone |
| 6 | WR-02 / C2b: the universal claim is deleted, and item 1 still says verify-work delegates as prose | ✓ VERIFIED | Item 1 now ends "— not a CLI call." `verify-work.md`: `grep -c "phase\.complete"` → 0, `Read and follow \`$HOME/.claude/gsd-core/workflows/transition.md\``, and "All tests passed. Phase {phase} marked complete." is present |
| 7 | WR-04 / C4d: the under-select warning is restored and the closing count is consistent | ✓ VERIFIED | CLAUDE.md now reads "It also made `phase complete` warn when a ROADMAP `**Requirements**:` line under-selects REQ-IDs …" and "None of these three 1.13.0 changes touches the wall above". In `phase.cjs`, `formatRequirementsLineWarning` contains "Range forms are not expanded" and "is glued to the ID … NOT selected". `REQ_RANGE_OP` includes `…`, so `REQ-01 … REQ-05` is a detected range. The caller at line 3301 sits inside `cmdPhaseComplete` (2826–3999; the next top-level function starts at 4000). The 1.13.0 attribution matches the pre-phase text at `ba635e14` |
| 8 | WR-05: no plan- or phase-relative self-reference, and the explicit citation is tracked | ✓ VERIFIED | A joined-text grep of the GSD section for `this (plan\|phase)` returns nothing. The citation `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md` is tracked. "Phase 107's probe" and "Phase 107's `**Requirements**:` line" are present |
| 9 | Each edit is backed by a 107-02 ledger row with a verbatim installed-tree anchor | ✓ VERIFIED | The ledger has rows for WR-05 (×2), IN-05, WR-01, WR-02, WR-04 and IN-02. I re-ran each anchor grep and every one matched |
| 10 | 107-01 invariants still hold: markers, line citations, shrink, heading order, NN-CONTEXT rule, wall referent | ✓ VERIFIED | Section by one method: 375 lines at `ba635e14`, 368 at `c962c8a5`, 370 at HEAD. The +2 is the restored sentence, and HEAD is still shorter than pre-phase. `###` headings are identical and in order. The NN-CONTEXT rule is present. "Why it silently fails" is present. `FIVE consecutive` / `five archived milestone buckets` → 0. The only `file:NNN` citations in the region are `milestone.cjs:194` / `phase.cjs:3344` in the REQUIREMENTS-enum subsection, which 107-01-PLAN explicitly flags as out of scope and untouched |
| 11 | Doc-links is green in a clean worktree at HEAD | ✓ VERIFIED | Re-run by me at `417793a9` in a throwaway worktree under the session scratchpad, since removed: `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===` |
| 12 | Optional items are dispositioned: IN-02 and IN-05 fixed, the rest named residuals | ✓ VERIFIED | IN-05: `roadmapUpdated`/`requirementsUpdated`/`stateUpdated` are initialized `false` and assigned only via `contentChangedAfterNormalize` inside `cmdPhaseComplete`, so "all three flags" is correct. IN-02: `fast.md` wraps `gsd_run quick-tasks-migrate \|\| true` in `if grep -q "Quick Tasks Completed" .planning/STATE.md`, which the new wording matches. WR-03, IN-01, IN-03, IN-04 and the IN-05 remainder are listed under 107-02-SUMMARY "Named residuals" |
| 13 | Scope: CLAUDE.md is the only non-`.planning` change, and the monitor todo is untouched | ✓ VERIFIED | `git diff --name-only ba635e14 HEAD -- . ':!.planning'` and the same from `c962c8a5` both return only `CLAUDE.md`. Across the phase the only todo change is the completed-todo path |
| 14 | The upgrade count is rewritten only if C2 is re-confirmed | ✓ VERIFIED (regression) | "SIX consecutive upgrades … → 1.14.0" is unchanged. Items 2 and 3 still hold: the `<if mode="interactive" …>` confirm block sits in `verify_completion`, and `verify-work.md` prints the unverified message |
| 15 | C3a/C4a probe ran in a throwaway worktree and the live tree is untouched | ✓ VERIFIED (regression) | This round added no probe (107-02 is source-read only). The live ROADMAP row still reads `- [ ] **Phase 107…**`, and only the main worktree is registered |

**Score:** 14/15 truths verified (0 present, behavior-unverified). Truth 2 is not counted: it carries one known-inaccurate clause, routed to the user as a residual decision.

### Review WR-01 weighed (the clause at CLAUDE.md line 283)

**The finding is correct.** I checked it against the installed `transition.md`, read only:

- The `update_session_continuity_after_transition` step prescribes three lines: `Last session: [today]`, `Stopped at: Phase [X] complete, ready to plan Phase [X+1]` and `Resume file: None`, with one checklist box each. "Only that `Stopped at:` line" is therefore literally false. The only true reading is "not `Status`", which the file itself confirms: "Status shows \"Ready to plan\" (done by phase complete)".
- The step has no `<if mode=…>` around it. The only mode blocks sit inside `verify_completion` and `offer_next_phase`. `post_completion_mode` says the execute-phase delegation must "BEGIN at `evolve_project` and run every step from there through `offer_next_phase` (… session-continuity, …)". verify-work, execute-phase and autonomous all invoke transition.md. "On the interactive path" is therefore wrong as a restriction.

**Provenance, recorded for honesty.** The review attributes "interactive path" to pre-107 text. It is not: the pre-phase paragraph at `ba635e14` has no such phrase, so it was introduced by 107-01's rewrite and missed by the prior verification. The word "only" was not the executor's invention either. It is quoted almost verbatim from the prior VERIFICATION's own gap `missing:` prescription ("re-instructs only the Stopped-at line in prose"). The inaccurate clause was therefore co-authored by the verification step, not slipped in by 107-02.

**Weighed against the goal: this is a residual, not a goal blocker.**

- It changes no conclusion a reader acts on. `completePhaseCore` writes both the `Ready to plan` Status and the `Stopped at:` line on every path where `phase.complete` runs. The transition.md step only re-instructs the same `Stopped at:` value, so the operative rule is exactly right in every mode: never route from `status:`/`stopped_at:`, and check for `NN-CONTEXT.md`.
- It is still a real inaccuracy under a fresh "Mechanism re-checked … by source read" stamp. That is the same defect class this verifier called a blocker in the first pass, so it is not waved through as `passed`.
- CLAUDE.md calibration rule 2 decides the disposition. 107-02 was this phase's one gap-closure round. "After the first gap-closure round, remaining findings are recorded as NAMED RESIDUALS and the phase closes. A second round needs a specific reason the user approves." 107-02-PLAN also carries "MUST NOT open a second gap-closure round". A second round is not warranted. The fix is one clause and needs no plan.

**Why the status is `human_needed` and not `gaps_found` or `passed`.** `gaps_found` would route to `/gsd-plan-phase --gaps`, which is the second round rule 2 forbids without approval. `passed` would certify full accuracy while the verifier knows one stamped clause is wrong. The Escalation Gate is the honest route: record the finding, then let the user choose between accepting a named residual and a one-clause fix at phase close. If the user accepts it as a residual, the orchestrator may add this override and re-fingerprint:

```yaml
overrides:
  - must_have: "SC2 — every claim that still holds is stated plainly and accurately"
    reason: "Residual after the one gap-closure round (CLAUDE.md calibration rule 2): the transition.md session-continuity clause at CLAUDE.md:283 over-scopes ('only that Stopped at: line', 'on the interactive path'); operative routing rule and both persisted values are unaffected"
    accepted_by: "{user}"
    accepted_at: "{ISO timestamp}"
```

Review IN-01 (the 2026-09-25 stamp's file list, and "string" in the singular) is cosmetic. Every claim that paragraph makes still holds, so it is recorded as advisory.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` | C1 mechanism corrected, C2 universal claim deleted, C4 warning restored, explicit citations | ✓ VERIFIED (with one residual clause) | Contains `.planning/phases/107-gsd-core-notes-refresh/107-01-SUMMARY.md`. All four corrections are present and match the source. One over-scoped clause remains (above) |
| `.planning/phases/107-gsd-core-notes-refresh/107-02-SUMMARY.md` | Gap ledger with anchors, named residuals, hand-offs | ✓ VERIFIED | Contains `\| Gap \|` ledger, "Named residuals" and "Hand-offs" |
| `.planning/todos/completed/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` | Closed todo | ✓ VERIFIED (regression) | Tracked, `CLOSED at Phase 107` |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| Installed-tree anchors (`state-transition.cjs`, `state-document.cjs`, `phase.cjs`, `transition.md`, `verify-work.md`, `fast.md`) | Corrected CLAUDE.md sentences | 107-02 ledger rows | WIRED | Every anchor re-grepped read-only and present |
| New `107-01-SUMMARY.md` citation | `doc-links.test.sh` | Backticked path on one physical line | WIRED | Tracked. The clean-worktree doc-links run passes. Exact-match `ALLOW_ABSENT` means a missed milestone-close repoint will go red, as hand-off (b) intends |
| Final CLAUDE.md commit | doc-links run | Clean worktree at HEAD | WIRED | Re-run by me at `417793a9`: 6 passed, 0 failed |

### Data-Flow Trace (Level 4)

Not applicable. This is a docs-only phase.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Installed version is 1.14.0 | `node ~/.claude/gsd-core/bin/gsd-tools.cjs runtime-identity --raw` | `"version":"1.14.0"` | ✓ PASS |
| Doc-links gate is clean at HEAD | Throwaway worktree at `417793a9`, then `bash scripts/__tests__/doc-links.test.sh` | `Results: 6 passed, 0 failed` | ✓ PASS |
| Section still shorter than pre-phase | Line count of the `## Claude Code / GSD Setup` section | 375 → 370 | ✓ PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` applies. 107-02 declares no behavioral probe; its gaps were decided by read-only source reads, and I repeated those reads.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| DOC-18 | 107-01, 107-02 | Re-check each marked claim by content, update or delete it, leave no marker, close the todo | ✓ SATISFIED (one named residual pending the user's acknowledgment) | Markers 0, todo closed, all six claims re-probed. The three prior accuracy failures are corrected. One over-scoped clause is recorded as a residual. REQUIREMENTS.md currently reads `[ ]` / `Gaps Found` (reverted by `ce3da14d`), and the phase-close pass should flip it once the human item is resolved |

Orphaned requirements: none. REQUIREMENTS.md maps only DOC-18 to Phase 107.

### Prohibitions (107-02, judgment-tier)

| Prohibition | Disposition |
|---|---|
| No state-writing verb against the live tree | Holds. ROADMAP row unchanged at `[ ]`, only the main worktree exists, no probe declared |
| No edits under `~/.claude/`, nothing filed upstream | No contrary evidence. Flagged unverified, since nothing in the repo can prove it |
| No 1.14.0 stamp without an anchor re-read in this plan | Holds for every edit. The one new stamp ("Mechanism re-checked … 2026-09-26") has quoted anchors in the ledger, but covers a clause the anchors do not fully support (the residual) |
| WR-02 deleted, not softened | Holds. Item 1 is the surviving first sentence only |
| No scratch in the repo | Holds. `git status --porcelain` is clean |
| No new test or guard | Holds. CLAUDE.md is the only non-planning change |
| No edit to 107-VERIFICATION.md, 107-01-PLAN or 107-01-SUMMARY by the executor | Holds. None of the three was touched by `245bfaaa`/`881d7e77`/`ee7d2af3` |
| No second gap-closure round | Holds. This report does not open one either |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| CLAUDE.md | 283 | Over-scoped mechanism clause under a fresh source-read stamp | ⚠️ Warning, named residual (rule 2) | Could mislead a future STATE.md-write diagnosis about which paths re-instruct Session Continuity. No effect on the routing rule |
| CLAUDE.md | 288-292 | 2026-09-25 stamp's file list broader than its claims; "string" singular | ℹ️ Info | Cosmetic |
| CLAUDE.md | 52 (ROADMAP, not CLAUDE.md) | `.planning/ROADMAP.md` still says "Phase 107 is discussed and planned (1 plan) — the next command is `/gsd-execute-phase 107`" | ℹ️ Info | Stale prose for the phase-close pass. Outside this phase's goal |

No `TBD` / `FIXME` / `XXX` markers anywhere in CLAUDE.md.

### Human Verification Required

#### 1. Disposition of the residual transition.md clause (CLAUDE.md line 283)

**Test:** Read the "Never route from STATE.md's `status:` or `stopped_at:` wording" paragraph. Choose one:
- (a) Accept "re-instructs only that `Stopped at:` line, in prose, on the interactive path" as a NAMED RESIDUAL (rule 2).
- (b) Approve a one-clause fix at phase close.

**Expected:** An explicit choice. For (b), use this wording: "`transition.md`'s `update_session_continuity_after_transition` step re-instructs the same `Stopped at:` line in prose (alongside `Last session:`/`Resume file:`, never `Status`) on every transition.md run, including execute-phase's post-completion delegation." Then re-run doc-links in a clean worktree and re-fingerprint this report. For (a), add the override block shown above.

**Why human:** The inaccuracy is real and sits under a "re-checked by source read" stamp. Calibration rule 2 makes a second round the user's decision, not the verifier's.

### Gaps Summary

All four prior gaps are closed, and each correction matches the installed 1.14.0 source I re-read:

- The `status: planning` source is now attributed to `completePhaseCore`'s literal `Ready to plan` Status write through the exact-token table (WR-01).
- The false universal "every other state mutation" sentence is deleted (WR-02).
- The under-select warning is restored, so the "three changes" count has referents (WR-04).
- Evidence pointers are explicit, tracked and doc-links-gated (WR-05).

Both optional fixes (IN-02, IN-05) are correct. Nothing regressed: markers stay at 0, the todo stays closed, the section is still shorter than pre-phase, headings are unchanged, the scope is CLAUDE.md only, and doc-links is green in a clean checkout at HEAD.

One inaccuracy remains: the over-scoped transition.md clause at line 283 (review WR-01). It does not block the goal, because it changes no operative conclusion. It is still the same defect class as the original blocker, and part of its wording came from the prior verification's own prescription. Under calibration rule 2 it is a named residual. The phase closes once the user either accepts it or approves the one-clause fix, and no second gap-closure plan is needed either way.

---

_Verified: 2026-09-26T04:55:00Z_
_Verifier: Claude (gsd-verifier)_

## Post-close re-verification (2026-09-26, v5.4 close)

Commit `512746cb` edited `CLAUDE.md`, a covered file. It changed four sentences, all of them named residuals from 107-02-SUMMARY. Each edit was checked against the installed 1.14.0 tree:

- **IN-01:** `.planning/config.json` has `"mode": "interactive"`, which is the source the sentence now names.
- **IN-03:** in `markdown-table.cjs`, `migrateQuickTasksTable` returns `migrated: false` whenever `matchTableSchema` resolves to `QuickTasks`. Either registered variant (`no-status`, `with-status`) resolves that way. Otherwise it rewrites onto the `with-status` columns (`#, Description, Date, Commit, Status, Directory`).
- **IN-04:** `/^complete$/i` is case-insensitive, and the sentence now says so. The gate citation under it is unchanged.
- **IN-05:** the line count was removed. The "re-locate by content" instruction stays.

WR-03 needed no edit. The DOC-18 verdict and the status above are unchanged. The doc-links check was re-run in a clean worktree after this commit.

