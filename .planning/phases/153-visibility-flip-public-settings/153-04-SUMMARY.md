---
phase: 153-visibility-flip-public-settings
plan: 04
subsystem: docs
tags: [doc-38, todo-move, doc-links, verification-fingerprint, ruleset, push]
requires:
  - phase: 153-visibility-flip-public-settings
    provides: Plan 02 flip (FLIP-DATE 2026-12-24) and Plan 03 public-only settings, including the main ruleset
provides:
  - the make-public todo closed byte-identical in todos/completed/, with every live citation of its old path repointed in the same commit (DOC-38)
  - the purge and flip outcome stated in CLAUDE.md, STATE.md, PROJECT.md and the ROADMAP note (D-09, D-10)
  - the D-07 proof record (route re-verify), ready for the interactive session's re-verification of Phases 150 and 151
affects: [153 verification, v7.0 milestone audit]
actuals:
  tokens: 4500
  tasks: 2
  commits: 2
plan_head_before: 76fc042eef9fd51f4a13320cc101865be2039422
plan_head_after: fd203041d5a5d36e46c23afd9341f5a283c36c00
tech-stack:
  added: []
  patterns:
    - "Move and every live citation repoint in one commit, doc-link gate proved in a clean-checkout worktree"
duration: 8 min
completed: 2026-12-24
status: checkpoint
---

# Phase 153 Plan 04: Close the make-public todo, state the purge outcome, re-verify and push (checkpoint)

**Tasks 1 and 2 are done and committed: the make-public todo sits in `todos/completed/` at its original blob with every live citation repointed in one commit, and CLAUDE.md, STATE.md, PROJECT.md and the ROADMAP note state the purge and flip outcome; the plan stops at Task 3, the interactive session's re-verification of Phases 150 and 151 and the push of main.**

This SUMMARY is written at a blocking checkpoint, so `requirements-completed`, `key-files` and `key-decisions` are deliberately absent. Whoever finishes Task 3 adds them (see "Continuation").

## Performance

- **Duration:** about 8 min
- **Tasks:** 2 of 3 executed (Task 3 is `checkpoint:human-action`, `gate="blocking-human"`)
- **Files:** 13 paths in the move commit (one rename plus 12 edits), 3 in the live-docs commit

## Task 1: tracer, the todo move and repoints (D-06 to D-10)

Commit `c067637c`.

- **D07-PROOF** (local/153/d07-proof.txt, gitignored): `D07-PROOF base=4522e61d covered=26 identical=22 differ=4 route=re-verify`. The four differing covered files are `.github/workflows/ci-cloudrun.yml`, `CLAUDE.md`, `scripts/__tests__/README.md` and `scripts/__tests__/ci-verify-backend-origin.test.sh`, all changed by Phases 151 and 152. Same counts as at planning time. The route is therefore re-verify: no digest was written or recomputed, and `covered_digest` still reads the `v4:sha256:6bbc17dc...` value.
- **Move:** `git mv` from `todos/pending/` to `todos/completed/`; the moved blob reads `86e8207ba9b1c98bc9622ae52b581488f2aeaaa8`, byte-identical. It was not moved before (D-10 branch not needed).
- **Repoints (D-08):** the full old path was replaced in ROADMAP.md, REQUIREMENTS.md, 150-CONTEXT.md, 150-01-PLAN.md, 150-01-SUMMARY.md, 150-05-PLAN.md, 150-05-SUMMARY.md, 150-VERIFICATION.md (the `covered_files` entry only), 152-CONTEXT.md and, on the canonical-refs line only, 153-CONTEXT.md. D-06's own sentence in 153-CONTEXT.md, this phase's PLAN and PATTERNS files, `.planning/milestones/**`, STATE-ARCHIVE.md and MILESTONES.md keep the old path.
- **CLAUDE.md (D-09):** the GitHub-side exposure bullet keeps the 105-of-107 fact and now says Support confirmed the purge on 2026-12-17, Phase 150's sweep read 0 of 3,600 old ids fetchable (2026-12-19), the repository went public on 2026-12-24 (Phase 153), and the todo is closed at its completed/ path. The force-push bullet gained the two-line ruleset sentence (D-12).
- **STATE.md Open Items:** the make-public bullet is removed from the pending list and the `Closed in Phase 153 (DOC-38)` line added (see the deviation below for the list wording).
- **Checks:** `TODO_MOVED_OK`, `REPOINT_OK`, `D07_AND_ARCHIVE_POLICY_OK` and `DOC_LINKS_CLEAN_OK` (clean-checkout worktree, `scan set is non-empty (17 files)`, `Results: 7 passed, 0 failed`, worktree removed). `git show --stat -M HEAD` lists the rename and the 12 edited files in one commit.

## Task 2: live docs (D-08, D-09, D-10)

Commit `fd203041`.

- PROJECT.md: the Key Decisions row for the one approved force-push now has the outcome `Good` with the purge confirmation, the 0-of-3,600 sweep and the public date; the Active section gained the one-sentence Phase 153 paragraph; the checkboxes and all per-milestone history lines are untouched (3 history lines still read purge-pending, as intended).
- ROADMAP.md: SC5 reads `every live citation of its old path repointed`; the scope note now gives `resolves_phase: 153`, explains why `close_phase_todos` does not run after UAT, and states the SEED-001 measurement is re-run at the HEAD being flipped.
- STATE.md: the first Operator Next Steps bullet now points at the milestone audit and close after Phase 153's verification and UAT.
- **Checks:** `LIVE_DOCS_OK`; `SCRUB_ZERO_OK` (CLAUDE.md, ROADMAP.md, STATE.md, REQUIREMENTS.md, PROJECT.md: narrow and broad hits=0 for all 10 runs, measured on the committed HEAD); `BOUNDARY_AND_DOC_LINKS_OK` (nothing under frontend/, backend/, `.github/`, docker-compose.yml, `.planning/milestones/` or MILESTONES.md changed since 14092b00; clean-checkout doc-link gate `Results: 7 passed, 0 failed`); `archive-policy.test.sh` green.

## Verification state at the checkpoint

- `verification.status`: Phase 150 `stale`, Phase 151 `stale`, Phase 152 `passed` (Plan 03 left SECURITY.md unchanged, `D18 SECURITY.md changed=no`, so 152 needs no re-verification).
- Local `main` is `fd203041`; `git fetch origin` then `git log HEAD..origin/main` prints nothing (origin/main is `803201fa`, 4 commits behind local: `20cab0fb`, `76fc042e`, `c067637c`, `fd203041`).
- Working tree clean.

## Task 3: checkpoint, not executed

Task 3 belongs to the interactive session (a headless executor can neither spawn gsd-verifier nor push). Nothing was pushed and no re-verification was run. `pushed_sha:` is therefore not yet recorded.

### Continuation (what the interactive session does and records)

1. Re-verify Phase 150 with gsd-verifier (re-verification mode, scope: Phase 151-152 edits listed in local/153/d07-proof.txt, the todo move, the citation repoints in 150's own PLAN, SUMMARY and VERIFICATION files, and the CLAUDE.md bullets). Tell it: Phase 153 D-02 deleted every pre-flip workflow run, so run evidence comes from the SUMMARY quotes, never `gh run view`; `covered_files` must list `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` (already repointed in `c067637c`); the digest comes from `verification.fingerprint`, never by hand; REQUIREMENTS.md, ROADMAP.md and STATE.md stay out of `covered_files`.
2. Re-verify Phase 151 the same way (already stale from Phase 152's README edit; this plan's CLAUDE.md edit changes another covered file). Phase 152 is not needed.
3. A gap either re-verification reports is a found defect: fix it in Phase 153 with a fix plan (rule 2(b)).
4. Push: `git fetch origin`; `git log --oneline HEAD..origin/main` must print nothing; `git push origin main`, never forced. This is the owner's first ordinary push after the ruleset, so it is the D-12 / OPS-33 proof. A rejection means fix the ruleset, never disable it. Then `git rev-parse origin/main > local/153/pushed_sha.txt`.
5. Read back `gh api 'repos/{owner}/{repo}/rules/branches/main' --jq '[.[].type] | unique | join(",")'` (expect `deletion,non_fast_forward`).
6. Run the three Task 3 automated checks (`REVERIFIED_OK`, the `grep -cxF` printing 1, `PUSH_AFTER_RULESET_OK`).
7. Record in this SUMMARY: `pushed_sha: <40-hex>`, the verification status of 150 and 151, and the 150 and 151 re-verification commits. Then flip `status: complete` and add `requirements-completed: [DOC-38, OPS-33]`, `key-files`, `key-decisions`, update `actuals` (tasks 3, commits measured with `git rev-list --count 76fc042e..HEAD`) and a full `plan_head_after`, then run the STATE and ROADMAP updates. Do not mark Phase 153 complete: UAT and verification follow.

## Deviations from Plan

**1. [Dispatch instruction] STATE.md Open Items lists the two 2026-12-24 todos**
- **Found during:** Task 1 (STATE.md edit)
- **Issue:** the plan's lead-in text assumed three pending todos after the make-public one leaves; the interactive session has since filed `2026-12-24-audit-first-public-deploy-log-and-short-retention.md` and `2026-12-24-app-hardening-after-public-source.md`.
- **Fix:** both are listed as pending follow-ups, not closed or moved; the lead-in keeps the required phrase `the first two acknowledged at a milestone close` and says the third and the last two are not yet acknowledged. A matching Operator Next Steps bullet names both as still pending, outside Phase 153.
- **Files modified:** .planning/STATE.md
- **Committed in:** `c067637c` (Open Items), `fd203041` (Operator Next Steps)

**Total deviations:** 1 (per the dispatching instruction; no rule 1-3 auto-fix). **Impact:** wording only; every planned grep and acceptance check still passes.

## Authentication gates

None before the checkpoint.

## Issues Encountered

None.

## Known stubs and threat flags

None. No application file changed; no new network or auth surface. Planned mitigations: T-153-11 (scrub 0 over the five edited live docs, narrow and broad), T-153-12 (D-07 proof recorded first, no digest touched), T-153-13 (move and repoints in one commit, doc-link gate green in a clean checkout after each commit).

## Self-Check: PASSED

- FOUND: `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` (blob `86e8207b...`); pending path absent from disk and index.
- FOUND: commits `c067637c` and `fd203041` on `main`.
- FOUND: `local/153/d07-proof.txt` (gitignored).
- Task 3 items (re-verification statuses, `pushed_sha`) are intentionally pending.

---
*Phase: 153-visibility-flip-public-settings*
*Checkpointed: 2026-12-24*
