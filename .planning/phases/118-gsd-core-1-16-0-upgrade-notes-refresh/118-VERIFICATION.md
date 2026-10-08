---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
verified: 2026-10-08T18:02:05Z
status: passed
score: 12/12 must-haves verified
covered_files:
  - ".planning/config.json"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-01-PLAN.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-01-SUMMARY.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-02-PLAN.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-02-SUMMARY.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-03-PLAN.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-03-SUMMARY.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-04-PLAN.md"
  - ".planning/phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-04-SUMMARY.md"
  - ".planning/todos/completed/2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md"
  - ".planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md"
  - "CLAUDE.md"
covered_digest: "v3:sha256:1520f6fdd90218decd00d6d99fa689987c1b21ce440875fa62010d11886fa9eb"
covered_files_note: "Memory notes live outside the repo (~/.claude/projects/-Users-jaime-workspace-futbold/memory/) and cannot be fingerprinted; their state is recorded in the report body. REQUIREMENTS/ROADMAP/STATE deliberately excluded per CLAUDE.md. 118-REVIEW*.md excluded because the review gate rewrites them."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 12/12
  trigger: "Report went stale twice on 2026-10-08. First, 6b08e76c (user-approved second fix round) edited CLAUDE.md to fix IN-01..IN-04; that was verified at 077fd001. Then b2833912 (user-approved) edited CLAUDE.md again to amend calibration rule 2 and fix the ls/find wording residual. CLAUDE.md is the only covered file changed in either commit."
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh Verification Report

**Phase Goal:** The installed GSD toolchain is 1.16.0, and every claim CLAUDE.md and the memory notes make about it is true on 1.16.0: re-verified, then updated, shrunk or retired, with the standing regression probes re-run and recorded. Docs and probes only, no new guards (CLAUDE.md calibration rules 1 and 5).
**Verified:** 2026-10-08T18:02:05Z
**Status:** passed
**Re-verification:** Yes. The prior report (passed, 12/12, commit 077fd001) went stale when b2833912 edited CLAUDE.md. That commit amends calibration rule 2 and fixes the `ls`/`find` wording residual. Before that, 6b08e76c fixed IN-01..IN-04.

## Goal Achievement

Commit 6b08e76c changes CLAUDE.md in three hunks and nothing else among the covered files (`git diff --stat ed0b8c7a 6b08e76c` over the covered set: only `CLAUDE.md`, 18 insertions and 4 deletions). The edit is additive prose plus one replaced command line. Commit b2833912 (`git diff --stat 077fd001 b2833912`: only `CLAUDE.md`, 7 insertions and 2 deletions) adds the rule-2 exemption paragraph in the Calibration section and replaces `ls` with `find` in two cross-references (lines 292 and 375). Neither hunk touches text that any must-have depends on. The only side effect is that later line numbers shift by 5. I re-checked each of the four fixes against the installed gsd-core 1.16.0 source and re-ran the regression checks for all 12 truths. None regressed. (Note: the prior report's `13:53:35Z` stamp was local time labelled as UTC. This report's stamp is real UTC.)

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: 1.16.0 installed, installer output and local-patches outcome recorded | ✓ VERIFIED (regression) | `~/.claude/gsd-core/VERSION` = `1.16.0`; `~/.claude/gsd-local-patches` absent |
| 2 | SC2: three standing probes re-run and recorded | ✓ VERIFIED (regression) | Re-ran the sweep this round: `PASS [non-vacuity] executed 10/10 assertions, 0 failed`, `=== SWEEP PASSED ===`. `init.phase-op 87 --raw`: `phase_found true`, phase_dir `.planning/milestones/v4.3-phases/87-frontend-fixes` (absolute), `has_plans true`, `plan_count 2`, `has_verification true`. Hook check: verified in an earlier round; 6b08e76c changes no hook text |
| 3 | SC3: defect 2 re-probed at v5.8, monitor todo restamped | ✓ VERIFIED (regression) | Monitor todo `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` still in `pending/`. 6b08e76c does not touch the defect-2 paragraph |
| 4 | SC4a: confirm_transition probe recorded and applied | ✓ VERIFIED (regression) | `config-get gates.confirm_transition` returns `false`; `mode` returns `"interactive"`. `git diff 5ab0ae1b..HEAD -- .planning/config.json` is empty |
| 5 | SC4b / goal: every CLAUDE.md claim the changelog touches is true on 1.16.0 | ✓ VERIFIED | The WR-01 text from 118-04 is intact (`display-only` / `even more the only signal` grep count 0). Each of the four new claims matches source; see "Second fix round (IN-01..IN-04)" below. The new IN-03 clause in "Phase completion" agrees with the new paragraph in "A closed phase hands off to" |
| 6 | SC4c: memory notes re-verified/updated/shrunk/retired | ✓ VERIFIED (regression) | Unchanged since the prior round. The note that the new IN-01 clause points to, `gsd-record-session-zeroes-phase-progress.md`, exists and already states "phase.complete leaves completed_plans stale and still warns preserved-over-disagreeing-derived" |
| 7 | SC5: doc-links clean in a throwaway worktree, scratch worktrees removed | ✓ VERIFIED | Re-ran this round in a detached worktree at HEAD b2833912 (session scratchpad): `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. Worktree removed; `git worktree list` shows only main |
| 8 | Docs and probes only, no new guards | ✓ VERIFIED | `git diff --stat 5ab0ae1b..HEAD -- frontend backend scripts .github .planning/config.json` is empty. 6b08e76c touches only CLAUDE.md and 118-REVIEW-DISPOSITION.md; b2833912 touches only CLAUDE.md |
| 9 | Plan 01: T1–T5 ledger and 1.16.0 stamps, per-version chains collapsed | ✓ VERIFIED (regression) | 6b08e76c does not touch those sections |
| 10 | Plan 02 / 04: no line-number citations into gsd-core; `###` heading order preserved | ✓ VERIFIED | The added lines of 6b08e76c and b2833912 match no `.cjs:N`/`.md:N`/`line N` pattern (grep exit 1). The new IN-01 citation is `118-02-SUMMARY`, with no line number. `###` heading order is unchanged. b2833912 adds no heading; the lines shifted by 5, to 278 "A closed phase hands off to" and 331 "Phase completion" |
| 11 | Plan 03: folded todo closed under `completed/` | ✓ VERIFIED (regression) | `git ls-files` lists only the `completed/` path for 2026-10-05 |
| 12 | Plans 01–04: ROADMAP checkbox and requirement flips handled at phase completion; review findings recorded | ✓ VERIFIED | Phase completion has run since the prior report (ed0b8c7a). ROADMAP line 63 reads `- [x] **Phase 118 ... (completed 2026-10-08)`. TOOL-03, TOOL-04 and DOC-25 read `Complete` (a valid enum value) with `[x]` checkboxes. 118-REVIEW-DISPOSITION.md: all five findings `fixed`, `open: 0`, frontmatter and table agree |

**Score:** 12/12 truths verified (0 present, behavior-unverified)

### Second fix round (IN-01..IN-04), checked against installed 1.16.0

| Finding | CLAUDE.md change | Source check | Verdict |
|---|---|---|---|
| IN-01 | "Phase completion": `phase.complete` also leaves `completed_plans` at its stored value while `completed_phases` advances, with a `preserved-over-disagreeing-derived` warning; hand-correct per the memory note | 118-02-SUMMARY:208 says "`completed_phases` moved 2 to 3 and `percent` 50 to 75, but `completed_plans` stayed 6 of 9 (the `preservation_warnings` entry)". Lines 166 and 500 carry `"reason": "preserved-over-disagreeing-derived"`. The string exists in `phase.cjs` and `milestone.cjs`. The memory note says the same | ✓ accurate |
| IN-02 | Anchor reduced to `entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME` plus `const DEBUG_KNOWLEDGE_BASE_FILENAME = 'knowledge-base.md';` | `grep -F` finds both literally: `audit.cjs:295` `if (entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME)` (followed by `continue;` on 296), and `audit.cjs:272` `const DEBUG_KNOWLEDGE_BASE_FILENAME = 'knowledge-base.md';` | ✓ accurate, now grep-matchable |
| IN-03 | Last phase of a milestone: next step is `/gsd-audit-milestone`, then `/gsd-complete-milestone`; the `find` check applies only when a next phase exists. "Phase completion" says the skipped block was then the milestone-close route | `transition.md` Route B ("All phases complete", reached only when `is_last_phase: true`) has its interactive Next Up block under `<if mode="interactive" AND="gates.confirm_transition != false">`, and that block prints `/gsd-complete-milestone {version}`. So with the flag off, the skipped block is the milestone-close route. Route B names only `/gsd-complete-milestone`. Running `/gsd-audit-milestone` first is project practice (the `<vX.Y>-MILESTONE-AUDIT.md` archive row), and `complete-milestone.md` itself offers "Run audit first — `/gsd-audit-milestone`". These are consistent and do not contradict | ✓ accurate |
| IN-04 | Two-pattern `ls` replaced by `find .planning/phases -maxdepth 2 \( -name 'NN-CONTEXT.md' -o -name 'NN-UI-SPEC.md' \)`, plus a sentence on why | Scratchpad fixture under `zsh` 5.9. CONTEXT only: find lists `119-CONTEXT.md`, exit 0. UI-SPEC only: lists `120-UI-SPEC.md`. Neither: empty, exit 0. The old `ls` form on the CONTEXT-only case: `zsh:1: no matches found: .../119-UI-SPEC.md`, exit 1, nothing listed. `-maxdepth 2` covers `phases/NN-slug/NN-*.md`. Live repo: the find for 119 prints nothing, which matches "no 119-CONTEXT.md" | ✓ accurate, works where the old form failed |

The `ls`/`find` wording residual from the previous round is closed. b2833912 changed both cross-references to say `find` (CLAUDE.md:292 "The `find` check above", and CLAUDE.md:375 "run that section's `find` check"). A grep for '`ls` check' or '`ls`/`find`' in CLAUDE.md now returns nothing.

**Rule-2 amendment (b2833912, user-approved):** calibration rule 2 now exempts cheap prose fixes, meaning wording corrections to docs or comments with no new test, guard, check or behavior change. These are fixed in whatever round they surface, rather than carried as named residuals. This is a policy edit, not a 1.16.0 claim, so no must-have depends on it.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` | Corrected confirm_transition routing text in both sections (118-04) plus the IN-01..IN-04 prose fixes | ✓ VERIFIED | Contains `/gsd-plan-phase {next}`, the `find` router, the last-phase carve-out in both sections, the `completed_plans` clause and the grep-matchable anchor |
| `118-04-SUMMARY.md` | Verbatim source anchors, memory-note row, commit stat, doc-links, hand-offs | ✓ VERIFIED (regression) | Unchanged since prior verification |
| `118-REVIEW-DISPOSITION.md` | All findings dispositioned | ✓ VERIFIED | WR-01 and IN-01..IN-04 `fixed`, `open: 0`, `total: 5` |
| Plans 01–03 artifacts | as prior report | ✓ VERIFIED | No regression |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| verify-work.md post-transition list | CLAUDE.md phase-completion sentence | first entry `/gsd-plan-phase {next}` | ✓ WIRED | `verify-work.md:731` `- \`/gsd-plan-phase {next}\` — Plan next phase` |
| CLAUDE.md phase-completion sentence | "A closed phase hands off to" section | heading cross-reference | ✓ WIRED | Heading at line 278, above line 375 |
| CLAUDE.md last-phase carve-out | transition.md Route B | skipped gated block → `/gsd-complete-milestone` | ✓ WIRED | Route B interactive block gated on `gates.confirm_transition != false`, prints `/gsd-complete-milestone {version}` |
| commit b2833912 | clean-HEAD doc-links | worktree from HEAD | ✓ WIRED | 6 passed, 0 failed |

### Data-Flow Trace (Level 4)

Not applicable. The phase touches docs and config only.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Audit-count sweep | `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` | 10/10, SWEEP PASSED | ✓ PASS |
| init.phase-op on an archived phase | `gsd-tools.cjs query init.phase-op 87 --raw` | archive path, plan_count 2 | ✓ PASS |
| Flag reads back | `query config-get gates.confirm_transition` / `mode` | `false` / `"interactive"` | ✓ PASS |
| IN-02 anchors literal | `grep -rnF` of both quoted strings in `bin/lib/` | `audit.cjs:295`, `audit.cjs:272` | ✓ PASS |
| IN-04 router under zsh | `zsh -c "find ... \( -name '119-CONTEXT.md' -o -name '119-UI-SPEC.md' \)"` on a CONTEXT-only fixture | lists CONTEXT.md, exit 0 (old `ls`: no matches, exit 1) | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
|---|---|---|---|
| `scripts/__tests__/doc-links.test.sh` (clean worktree at b2833912) | `bash scripts/__tests__/doc-links.test.sh` | `Results: 6 passed, 0 failed`, DOC-LINKS PASSED, run this round | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TOOL-03 | 118-01 | Upgrade to 1.16.0, installer output captured, three standing probes re-run and recorded | ✓ SATISFIED | Truths 1, 2 |
| TOOL-04 | 118-01 | Defect 2 re-probed at the v5.8 close; monitor todo closed or restamped | ✓ SATISFIED | Truth 3 |
| DOC-25 | 118-02, 118-03, 118-04 | Changelog-touched CLAUDE.md sections and memory notes re-verified and updated/shrunk/retired, incl. the confirm_transition probe; doc-links clean | ✓ SATISFIED | Truths 4–7; IN-01..IN-04 fixes accurate |

No orphaned requirements. REQUIREMENTS.md maps only TOOL-03, TOOL-04 and DOC-25 to Phase 118, and plans claim all three.

### Anti-Patterns Found

None. The `ls`/`find` wording residual reported in the previous round was fixed by b2833912.

There are no `TBD`/`FIXME`/`XXX` markers in CLAUDE.md. The earlier IN-01..IN-04 rows are closed by 6b08e76c. The prior report's STATE.md/PROJECT.md stale-wording warning was a phase-close hand-off. a37a05ae has since edited both files, and STATE.md:127 now names the eighth version. It is outside goal scope either way.

### Human Verification Required

None as a must-have. There is one hand-off, not a gate. The first real `/gsd-verify-work` close under `gates.confirm_transition: false` is the first live confirmation that the checkbox write lands without the prompt. CLAUDE.md already says to keep the checkbox grep until then. Phase 119 is the milestone's last phase, so its close is the first live use of the new IN-03 carve-out.

### Gaps Summary

There are no gaps or regressions. The user-approved second round (6b08e76c) closes IN-01..IN-04 with prose that matches the installed 1.16.0 source:
- the `completed_plans` caveat matches 118-02-SUMMARY's captured before/after;
- both quoted anchors grep-match `audit.cjs` literally;
- the last-phase carve-out matches `transition.md` Route B's gated block;
- the `find` router works under zsh exactly where the old `ls` form aborted.

b2833912 then fixed the one leftover `ls`/`find` label and amended calibration rule 2 to exempt cheap prose fixes. Neither change affects a must-have. No residuals remain.

---

_Verified: 2026-10-08T18:02:05Z_
_Verifier: Claude (gsd-verifier)_
