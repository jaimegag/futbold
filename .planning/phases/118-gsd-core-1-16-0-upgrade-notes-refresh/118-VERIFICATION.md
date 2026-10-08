---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
verified: 2026-10-08T13:53:35Z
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
covered_digest: "v3:sha256:be576db5049da0a4b53c9570e80a6e2dfbba3920034fe56d0abe9d29d36abed2"
covered_files_note: "Memory notes live outside the repo (~/.claude/projects/-Users-jaime-workspace-futbold/memory/) and cannot be fingerprinted; their state is recorded in the report body. REQUIREMENTS/ROADMAP/STATE deliberately excluded per CLAUDE.md. 118-REVIEW*.md excluded because the review gate rewrites them."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 11/12
  gaps_closed:
    - "Every CLAUDE.md claim the 1.16.0 changelog touches is true on 1.16.0 (confirm_transition routing side effect, WR-01)"
  gaps_remaining: []
  regressions: []
---

# Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh Verification Report

**Phase Goal:** The installed GSD toolchain is 1.16.0, and every claim CLAUDE.md and the memory notes make about it is true on 1.16.0: re-verified, then updated, shrunk or retired, with the standing regression probes re-run and recorded. Docs and probes only, no new guards (CLAUDE.md calibration rules 1 and 5).
**Verified:** 2026-10-08T13:53:35Z
**Status:** passed
**Re-verification:** Yes, after the single gap-closure round (118-04, commits 2cc69946, fc36cf20)

## Goal Achievement

The one prior gap is closed. Commit 2cc69946 corrected the inaccurate CLAUDE.md text about the `gates.confirm_transition: false` routing side effect. I re-checked every new sentence against the installed 1.16.0 source. The memory note now carries the same fact. Every previously verified truth still holds on a regression re-check.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: 1.16.0 installed, installer output and local-patches outcome recorded | ✓ VERIFIED (regression) | `~/.claude/gsd-core/VERSION` = `1.16.0`; `~/.claude/gsd-local-patches` absent |
| 2 | SC2: three standing probes re-run and recorded | ✓ VERIFIED (regression) | Sweep re-run: `executed 10/10 assertions, 0 failed`, `=== SWEEP PASSED ===`. `init.phase-op 87 --raw`: `phase_found true`, archive phase_dir, `has_plans true`, `plan_count 2`, `has_verification true`. Hook check: verified in the prior round; no hook or CLAUDE.md hook text changed since |
| 3 | SC3: defect 2 re-probed at v5.8, monitor todo restamped | ✓ VERIFIED (regression) | Monitor todo still in `pending/`, unchanged since prior verification; CLAUDE.md defect-2 paragraph untouched by 118-04 (diff has only two hunks, neither in that section) |
| 4 | SC4a: confirm_transition probe recorded and applied | ✓ VERIFIED (regression) | `config-get gates.confirm_transition` returns `false`, `mode` returns `"interactive"`; `git diff 5ab0ae1b..HEAD -- .planning/config.json` empty |
| 5 | SC4b / goal: every CLAUDE.md claim the changelog touches is true on 1.16.0 | ✓ VERIFIED (gap closed) | `display-only` and `even more the only signal` no longer occur (grep count 0). New text checked against source. `verify-work.md` prints `All tests passed. Phase {phase} marked complete.`, then first `- \`/gsd-plan-phase {next}\` — Plan next phase`. Its only `CONTEXT` hit is the `open_questions` scan. `transition.md` Route A has `ls .planning/phases/*[X+1]*/*-CONTEXT.md` outside the `<if>` blocks, `<if mode="yolo">` and `<if mode="interactive" AND="gates.confirm_transition != false">` with `**If CONTEXT.md does NOT exist:**`. Route B carries the same gate. So "acts on" (not "runs"), "two Next Up blocks (Route A and the milestone-complete route)" and "leads with `/gsd-plan-phase {next}`" all hold. Cross-references resolve: "Phase completion" is below (line 318) and "A closed phase hands off to" is above (line 273) |
| 6 | SC4c: memory notes re-verified/updated/shrunk/retired | ✓ VERIFIED | Prior round's 10-note sweep stands. The added gap item is `feedback-discuss-phase-before-planning.md`, read on disk: mtime Oct 8 09:45, `modified: 2026-10-08T13:45:13.000Z`, `name` unchanged. It now says that in this repo `offer_next_phase`'s block is switched off by `gates.confirm_transition: false` and that verify-work's list leads with `/gsd-plan-phase {next}` with no CONTEXT.md check, and it points at CLAUDE.md "Phase completion". The MEMORY.md index line is still accurate |
| 7 | SC5: doc-links clean in a throwaway worktree, scratch worktrees removed | ✓ VERIFIED | Orchestrator run at HEAD 6bbe2f3e: DOC-LINKS PASSED (6). `git worktree list` now shows only main |
| 8 | Docs and probes only, no new guards | ✓ VERIFIED | `git diff --stat 5ab0ae1b..HEAD -- frontend backend scripts .github .planning/config.json` is empty. The 118-04 CLAUDE.md commit touches only CLAUDE.md |
| 9 | Plan 01: T1–T5 ledger and 1.16.0 stamps, per-version chains collapsed | ✓ VERIFIED (regression) | Sections unchanged since prior verification |
| 10 | Plan 02 / 04: no line-number citations into gsd-core; `###` heading order preserved | ✓ VERIFIED | The 118-04 diff adds no `.cjs:`/`.md:`/`line N` citation. Only two hunks changed, so CLAUDE.md outside the two edited paragraphs is byte-identical to 5ab0ae1b |
| 11 | Plan 03: folded todo closed under `completed/` | ✓ VERIFIED (regression) | `git ls-files` lists only the `completed/` path for 2026-10-05 |
| 12 | Plans 01–04: ROADMAP checkbox and requirement flips left for phase completion; WR-01 recorded fixed | ✓ VERIFIED | ROADMAP line 63 `- [ ] **Phase 118`; TOOL-03/TOOL-04/DOC-25 read `Pending` (valid enum). In 118-REVIEW-DISPOSITION.md, WR-01 is `fixed` with Source naming 118-04 and 2cc69946. `open: 4` rather than the plan's `open: 2` because the post-118-04 review added IN-03/IN-04. That is legitimate |

**Score:** 12/12 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` | Corrected confirm_transition routing text in both sections | ✓ VERIFIED | Contains `/gsd-plan-phase {next}` and names the skipped Route A block, the no-CONTEXT.md case and the override |
| `118-04-SUMMARY.md` | Verbatim source anchors, memory-note row, commit stat, doc-links, hand-offs | ✓ VERIFIED | `## Source anchors` quotes match the installed source I re-read |
| `118-REVIEW-DISPOSITION.md` | WR-01 fixed | ✓ VERIFIED | Frontmatter and table agree |
| Plans 01–03 artifacts | as prior report | ✓ VERIFIED | No regression |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| verify-work.md post-transition list | CLAUDE.md phase-completion sentence | first entry `/gsd-plan-phase {next}` | ✓ WIRED | First `- ` line after `All tests passed.` is `/gsd-plan-phase {next}` |
| CLAUDE.md phase-completion sentence | "A closed phase hands off to" section | heading cross-reference | ✓ WIRED | Heading exists at line 273, above line 318 |
| docs(118-04) commit | clean-HEAD doc-links | worktree from HEAD | ✓ WIRED | 118-04 recorded 6/0 at 2cc69946; orchestrator re-ran at 6bbe2f3e: PASSED |

### Data-Flow Trace (Level 4)

Not applicable. The phase touches docs and config only.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Audit-count sweep | `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` | 10/10, SWEEP PASSED | ✓ PASS |
| init.phase-op on an archived phase | `gsd-tools.cjs query init.phase-op 87 --raw` | archive path, plan_count 2 | ✓ PASS |
| Flag reads back | `query config-get gates.confirm_transition` / `mode` | `false` / `"interactive"` | ✓ PASS |
| Removed inaccurate phrases | `grep -c 'even more the only signal\|display-only' CLAUDE.md` | 0 | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
|---|---|---|---|
| `scripts/__tests__/doc-links.test.sh` (clean worktree at 6bbe2f3e) | `bash scripts/__tests__/doc-links.test.sh` | DOC-LINKS PASSED (6), orchestrator run this round | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TOOL-03 | 118-01 | Upgrade to 1.16.0, installer output captured, three standing probes re-run and recorded | ✓ SATISFIED | Truths 1, 2 |
| TOOL-04 | 118-01 | Defect 2 re-probed at the v5.8 close; monitor todo closed or restamped | ✓ SATISFIED | Truth 3 |
| DOC-25 | 118-02, 118-03, 118-04 | Changelog-touched CLAUDE.md sections and memory notes re-verified and updated/shrunk/retired, incl. the confirm_transition probe; doc-links clean | ✓ SATISFIED | Truths 4–7; the gap is closed |

No orphaned requirements. REQUIREMENTS.md maps only TOOL-03, TOOL-04 and DOC-25 to Phase 118, and plans claim all three.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| CLAUDE.md | 205 | IN-02: a quoted audit.cjs anchor spans two source lines | ℹ️ Info | The fact is true; only grep-ability is affected. Named residual |
| CLAUDE.md | ~368 | IN-01: no mention that `phase.complete` leaves `completed_plans` stale | ℹ️ Info | The memory note covers it; this is a pointer gap, not a false claim. Named residual |
| CLAUDE.md | 362-363 | IN-03: the override does not carve out the milestone's last phase (Phase 119's close) | ℹ️ Info | Fails loud (`Phase [X] not found in roadmap`). Not a false claim about 1.16.0: the text correctly says the milestone-complete route is skipped too. Named residual |
| CLAUDE.md | 278 | IN-04: the multi-pattern `ls` routing check aborts under zsh when one glob has no match | ℹ️ Info | Predates this phase. It misroutes in the safe direction (to discuss). Named residual |
| .planning/STATE.md:127,153; .planning/PROJECT.md:91,825 | — | stale "seventh"/1.15.0 and "pending todo" wording | ⚠️ Warning | Outside goal scope (CLAUDE.md and memory). Phase-close hand-off |

No `TBD`/`FIXME`/`XXX` markers in CLAUDE.md. None of IN-01..IN-04 falsifies a must-have. Under calibration rule 2 they stay named residuals, not a second round.

### Human Verification Required

None as a must-have. There is one hand-off, not a gate. The first real `/gsd-verify-work` close under `gates.confirm_transition: false` is the first live confirmation that the checkbox write lands without the prompt. CLAUDE.md already says to keep the checkbox grep until then. At that close, route the next step with the discuss-first `ls` check, not verify-work's printed list (see IN-03 for the last-phase case and IN-04 for the zsh caveat).

### Gaps Summary

There are no gaps. The single prior gap (WR-01) is closed by 118-04. Both CLAUDE.md passages now state what a source read confirms: the flag skips the only CONTEXT-aware block, verify-work's list leads with `/gsd-plan-phase {next}` and never checks, and that list must be overridden by the discuss-first check. The memory note says the same. There are no regressions.

Phase-close hand-offs: the STATE.md/PROJECT.md stale lines; `phase.complete 118` followed by the checkbox grep; a manual `close_phase_todos` check; and the named residuals IN-01..IN-04.

---

_Verified: 2026-10-08T13:53:35Z_
_Verifier: Claude (gsd-verifier)_
