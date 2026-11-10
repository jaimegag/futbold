---
phase: 118-gsd-core-1-16-0-upgrade-notes-refresh
verified: 2026-10-09T20:40:46Z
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
covered_digest: "v3:sha256:0d2ef89c2fffa3c686d4f6652173ebebde70cf3e03f05e657fe2e3fc6c03ef31"
covered_files_note: "Memory notes live outside the repo (~/.claude/projects/-Users-jaime-workspace-futbold/memory/) and cannot be fingerprinted; their state is recorded in the report body. REQUIREMENTS/ROADMAP/STATE deliberately excluded per CLAUDE.md. 118-REVIEW*.md excluded because the review gate rewrites them."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 12/12
  trigger: "Report went stale after f86521f3 when 614a0f6b (Phase 116 review IN-01, 2026-10-09) edited CLAUDE.md. `git diff f86521f3 HEAD` over the covered set shows only CLAUDE.md, 1 insertion and 1 deletion: in the D-06 classification-banner bullet, 'Container startup under seven containers' became 'Container startup across the full IT set'. That bullet is Testcontainers/CI prose, not a gsd-core claim. No other commit since f86521f3 touched a covered file; the pending defect-2 monitor todo is byte-identical."
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh Verification Report

**Phase Goal:** The installed GSD toolchain is 1.16.0, and every claim CLAUDE.md and the memory notes make about it is true on 1.16.0: re-verified, then updated, shrunk or retired, with the standing regression probes re-run and recorded. Docs and probes only, no new guards (CLAUDE.md calibration rules 1 and 5).
**Verified:** 2026-10-09T20:40:46Z
**Status:** passed
**Re-verification:** Yes. The prior report (passed, 12/12, commit f86521f3) read `stale` after 614a0f6b edited CLAUDE.md.

## Goal Achievement

**What changed since f86521f3:** `git log f86521f3..HEAD` over the covered files, the phase directory and `.planning/config.json` lists exactly one commit, 614a0f6b (`docs(116): fix review IN-01, IN-02, IN-03`). Over the covered set, `git diff --stat f86521f3 HEAD` shows only `CLAUDE.md | 2 +-`. The hunk is at CLAUDE.md:144, in the "A red `test-backend` prints a classification banner first (D-06)" bullet. It replaces "Container startup under seven containers" with "Container startup across the full IT set". That bullet covers Testcontainers and CI. It makes no gsd-core or 1.16.0 claim, and no must-have depends on it. Because the edit swaps one line for one line, no CLAUDE.md line number shifts: the `###` headings sit at the same lines as in the prior report (278 "A closed phase hands off to", 331 "Phase completion", 548 the `audit.cjs` section).

`.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` has no diff since f86521f3 and is still tracked under `pending/`. The phase's PLAN and SUMMARY files and `.planning/config.json` are also unchanged. 614a0f6b also edited `scripts/__tests__/README.md`, `CsvImportServiceTest.java` and `PositionBreakdownTable.tsx`. That is Phase 116 work, and none of those files is covered by Phase 118.

I re-ran the regression checks below against the live install and HEAD `f121e0ba`. None regressed.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: 1.16.0 installed, installer output and local-patches outcome recorded | ✓ VERIFIED (regression) | `~/.claude/gsd-core/VERSION` = `1.16.0`; `~/.claude/gsd-local-patches` absent (`No such file or directory`) |
| 2 | SC2: three standing probes re-run and recorded | ✓ VERIFIED (regression) | Sweep re-run this round: `PASS [non-vacuity] executed 10/10 assertions, 0 failed`, `=== SWEEP PASSED ===`. `init.phase-op 87 --raw`: `phase_found true`, absolute `phase_dir` `.../.planning/milestones/v4.3-phases/87-frontend-fixes`, `has_plans true`, `plan_count 2`, `has_verification true`. The 33-hook hash check is unchanged from earlier rounds. No commit since touches hook text, and VERSION is unchanged |
| 3 | SC3: defect 2 re-probed at v5.8, monitor todo restamped | ✓ VERIFIED (regression) | Monitor todo still in `pending/`, no diff since f86521f3. CLAUDE.md:594 "Still broken on 1.16.0 ... eighth version running" and :603 "...and now 1.16.0 — the **eighth**" are intact |
| 4 | SC4a: confirm_transition probe recorded and applied | ✓ VERIFIED (regression) | `config-get gates.confirm_transition` returns `false`; `mode` returns `"interactive"`. `git diff --stat 1e1a2390..HEAD -- .planning/config.json` is empty |
| 5 | SC4b / goal: every CLAUDE.md claim the changelog touches is true on 1.16.0 | ✓ VERIFIED (regression) | The only CLAUDE.md change since the prior report is the non-gsd-core D-06 phrase. Source anchors re-grepped: `audit.cjs:295` `if (entry.name === DEBUG_KNOWLEDGE_BASE_FILENAME)`, `audit.cjs:272` `const DEBUG_KNOWLEDGE_BASE_FILENAME = 'knowledge-base.md';`, `verify-work.md:731` `` `/gsd-plan-phase {next}` — Plan next phase ``. CLAUDE.md:210 still quotes both audit.cjs anchors. CLAUDE.md carries 25 `1.16.0` mentions |
| 6 | SC4c: memory notes re-verified/updated/shrunk/retired | ✓ VERIFIED (regression) | Out-of-repo, unchanged by any repo commit. The MEMORY.md index still points to the 1.16.0-stamped notes (`gsd-record-session-zeroes-phase-progress.md`, `gsd-core-migration-2026-08-03.md`, etc.) |
| 7 | SC5: doc-links clean in a throwaway worktree, scratch worktrees removed | ✓ VERIFIED | Re-ran this round in a detached worktree at HEAD f121e0ba (session scratchpad): `Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`. Worktree removed; `git worktree list` shows only main |
| 8 | Docs and probes only, no new guards | ✓ VERIFIED (regression) | Every Phase 118 commit is unchanged, and no Phase 118 commit exists after f86521f3. The later `scripts/__tests__/README.md` edit in 614a0f6b is a Phase 116 prose fix: it adds no guard and is outside this phase |
| 9 | Plan 01: T1–T5 ledger and 1.16.0 stamps, per-version chains collapsed | ✓ VERIFIED (regression) | 614a0f6b does not touch those sections |
| 10 | Plan 02 / 04: no line-number citations into gsd-core; `###` heading order preserved | ✓ VERIFIED (regression) | The 614a0f6b hunk adds no citation and no heading. The `###` list and line numbers are identical to the prior report |
| 11 | Plan 03: folded todo closed under `completed/` | ✓ VERIFIED (regression) | `git ls-files` lists only `.planning/todos/completed/2026-10-05-upgrade-gsd-core-...md` |
| 12 | Plans 01–04: ROADMAP checkbox and requirement flips handled at phase completion; review findings recorded | ✓ VERIFIED (regression) | ROADMAP:63 `- [x] **Phase 118: ...** (completed 2026-10-08)`. REQUIREMENTS:24–26 `[x]` and :61–63 `Complete` (a valid enum value) for TOOL-03, TOOL-04 and DOC-25. 118-REVIEW-DISPOSITION.md unchanged (`open: 0`) |

**Score:** 12/12 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` | 1.16.0-stamped gsd-core sections, confirm_transition routing text, IN-01..IN-04 fixes | ✓ VERIFIED | Unchanged in every gsd-core section; the single edit since the prior report is in the D-06 CI bullet |
| `.planning/config.json` | `gates.confirm_transition: false`, `mode: interactive` | ✓ VERIFIED | Read back via `config-get` |
| `.planning/todos/pending/2026-08-03-...md` | Defect-2 monitor restamped | ✓ VERIFIED | No diff since f86521f3 |
| `.planning/todos/completed/2026-10-05-...md` | Folded upgrade todo closed | ✓ VERIFIED | Tracked under `completed/` only |
| 118-01..04 PLAN/SUMMARY | As prior report | ✓ VERIFIED | No diff since f86521f3 |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| verify-work.md post-transition list | CLAUDE.md phase-completion sentence | first entry `/gsd-plan-phase {next}` | ✓ WIRED | `verify-work.md:731` |
| CLAUDE.md phase-completion sentence | "A closed phase hands off to" section | heading cross-reference | ✓ WIRED | Heading still at line 278 |
| CLAUDE.md debug row | `audit.cjs` | literal anchors | ✓ WIRED | `audit.cjs:272`, `audit.cjs:295` |
| HEAD f121e0ba | clean-checkout doc-links | detached worktree | ✓ WIRED | 6 passed, 0 failed |

### Data-Flow Trace (Level 4)

Not applicable. The phase touches docs and config only.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Audit-count sweep | `bash .planning/milestones/v4.2-phases/83-gsd-core-tooling-defects/83-audit-count-sweep.sh` | 10/10, SWEEP PASSED | ✓ PASS |
| init.phase-op on an archived phase | `gsd-tools.cjs query init.phase-op 87 --raw` | archive path, plan_count 2 | ✓ PASS |
| Flag reads back | `query config-get gates.confirm_transition` / `mode` | `false` / `"interactive"` | ✓ PASS |
| audit.cjs anchors literal | `grep -rnF` of both quoted strings in `bin/lib/` | `audit.cjs:295`, `audit.cjs:272` | ✓ PASS |

### Probe Execution

| Probe | Command | Result | Status |
|---|---|---|---|
| `scripts/__tests__/doc-links.test.sh` (clean worktree at f121e0ba) | `bash scripts/__tests__/doc-links.test.sh` | `Results: 6 passed, 0 failed`, DOC-LINKS PASSED | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| TOOL-03 | 118-01 | Upgrade to 1.16.0, installer output captured, three standing probes re-run and recorded | ✓ SATISFIED | Truths 1, 2 |
| TOOL-04 | 118-01 | Defect 2 re-probed at the v5.8 close; monitor todo closed or restamped | ✓ SATISFIED | Truth 3 |
| DOC-25 | 118-02, 118-03, 118-04 | Changelog-touched CLAUDE.md sections and memory notes re-verified and updated/shrunk/retired, incl. the confirm_transition probe; doc-links clean | ✓ SATISFIED | Truths 4–7 |

No orphaned requirements. REQUIREMENTS.md maps only TOOL-03, TOOL-04 and DOC-25 to Phase 118, and plans claim all three.

### Anti-Patterns Found

None. The 614a0f6b hunk adds no `TBD`/`FIXME`/`XXX` marker.

### Human Verification Required

None. The hand-off noted in the prior report is not a gate. It asks for the first real `/gsd-verify-work` close under `gates.confirm_transition: false`. CLAUDE.md already says to keep the checkbox grep until that happens.

### Gaps Summary

There are no gaps or regressions. The report went stale only because 614a0f6b made a one-phrase edit to CLAUDE.md's D-06 Testcontainers bullet as Phase 116 review cleanup. That bullet makes no gsd-core claim. No gsd-core or 1.16.0 claim this phase verified was altered. The covered pending todo and every phase artifact are byte-identical since f86521f3. The probes still pass on the installed 1.16.0, and doc-links passes in a clean checkout.

---

_Verified: 2026-10-09T20:40:46Z_
_Verifier: Claude (gsd-verifier)_
