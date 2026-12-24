---
phase: 153-visibility-flip-public-settings
plan: 04
subsystem: docs
tags: [doc-38, ops-33, todo-move, doc-links, verification-fingerprint, ruleset, push]
requires:
  - phase: 153-visibility-flip-public-settings
    provides: Plan 02 flip (FLIP-DATE 2026-12-24) and Plan 03 public-only settings, including the main ruleset
provides:
  - the make-public todo closed byte-identical in todos/completed/, with every live citation of its old path repointed in the same commit (DOC-38)
  - the purge and flip outcome stated in CLAUDE.md, STATE.md, PROJECT.md and the ROADMAP note (D-09, D-10)
  - Phases 150 and 151 re-verified (passed) after this plan's doc changes, regenerated digests from verification.fingerprint
  - the owner's first ordinary push of main after the ruleset, accepted (OPS-33 ordinary-push half)
affects: [153 verification, v7.0 milestone audit]
pushed_sha: 240cdd7fa10c4d03ed9c9a409793a4d09be11711
verification_after_task_3:
  phase_150: "passed, 5/5, seventh re-verification, digest v4:sha256:672d3b0f...592f"
  phase_151: "passed, 24/24, digest v4:sha256:cfc6f9a2...7b99"
  phase_152: "passed, not re-verified (SECURITY.md unchanged, D18 changed=no)"
  re_verification_commit: 240cdd7f
actuals:
  tokens: 15700
  tasks: 3
  commits: 5
plan_head_before: 76fc042eef9fd51f4a13320cc101865be2039422
plan_head_after: 240cdd7fa10c4d03ed9c9a409793a4d09be11711
tech-stack:
  added: []
  patterns:
    - "Move and every live citation repoint in one commit, doc-link gate proved in a clean-checkout worktree"
    - "Stale verification reports re-verified by gsd-verifier and fingerprinted through verification.fingerprint, never by hand"
key-files:
  created:
    - .planning/phases/153-visibility-flip-public-settings/153-04-SUMMARY.md
  modified:
    - .planning/todos/completed/2026-11-05-make-repo-public-with-license.md
    - CLAUDE.md
    - .planning/STATE.md
    - .planning/PROJECT.md
    - .planning/ROADMAP.md
    - .planning/REQUIREMENTS.md
    - .planning/phases/150-pre-flip-sweep-exposure-review/150-VERIFICATION.md
    - .planning/phases/151-skip-flag-ci-check/151-VERIFICATION.md
key-decisions:
  - "D-07: the D-07 proof found 4 of 26 covered files changed since the digest base, so Phase 150 was re-verified (route re-verify), never re-fingerprinted, and no digest was written by hand"
  - "D-08: the todo move and all live-citation repoints landed in one commit (c067637c); the doc-link gate was green in a clean checkout"
  - "D-09: CLAUDE.md, STATE.md and PROJECT.md state that GitHub Support confirmed the purge on 2026-12-17, that Phase 150's sweep read 0 of 3,600 old ids fetchable on 2026-12-19, and that the repository went public on 2026-12-24"
  - "D-12: the push was an ordinary fast-forward and the ruleset (deletion, non_fast_forward) accepted it, so the ruleset blocks no more than force-push and deletion"
  - "Rule 2(b): a wrong sweep date (2026-12-20 for a sweep that ran 2026-12-19) found by the Phase 150 re-verification was fixed in this phase as cheap prose, not carried"
requirements-completed: [DOC-38, OPS-33]
coverage:
  - id: D1
    description: "The make-public todo is in todos/completed/ at its original blob, the pending path is gone, and every live citation of the old path is repointed in one commit"
    requirement: "DOC-38"
    verification:
      - kind: other
        ref: "TODO_MOVED_OK, REPOINT_OK, DOC_LINKS_CLEAN_OK (clean-checkout worktree, Results: 7 passed, 0 failed)"
        status: pass
    human_judgment: false
  - id: D2
    description: "CLAUDE.md, STATE.md, PROJECT.md and the ROADMAP note state the purge and flip outcome; no live doc calls the purge pending; scrub counts 0"
    requirement: "DOC-38"
    verification:
      - kind: other
        ref: "LIVE_DOCS_OK, SCRUB_ZERO_OK, BOUNDARY_AND_DOC_LINKS_OK"
        status: pass
    human_judgment: false
  - id: D3
    description: "Phases 150 and 151 re-verified and read passed, with 150's covered_files listing the moved todo"
    requirement: "DOC-38"
    verification:
      - kind: other
        ref: "REVERIFIED_OK (verification.status passed for both); grep -cxF on 150-VERIFICATION.md covered_files printed 1"
        status: pass
    human_judgment: false
  - id: D4
    description: "The owner's ordinary fast-forward push of main was accepted with the ruleset active, and the ruleset still reads deletion,non_fast_forward"
    requirement: "OPS-33"
    verification:
      - kind: other
        ref: "PUSH_AFTER_RULESET_OK (pushed_sha is on origin/main, descends from the DOC-38 move commit, rules/branches/main reads deletion,non_fast_forward)"
        status: pass
    human_judgment: false
duration: 8 min plus the interactive session's Task 3
completed: 2026-12-24
status: complete
---

# Phase 153 Plan 04: Close the make-public todo, state the purge outcome, re-verify and push

**The make-public todo sits in `todos/completed/` at its original blob with every live citation repointed in one commit, CLAUDE.md, STATE.md, PROJECT.md and the ROADMAP note state the purge and flip outcome, Phases 150 and 151 were re-verified and read passed, and main was pushed to origin as an ordinary fast-forward that the active ruleset accepted.**

## Performance

- **Duration:** about 8 min for the headless executor's Tasks 1 and 2, plus the interactive session's Task 3
- **Tasks:** 3 of 3 (Task 3 was `checkpoint:human-action`, `gate="blocking-human"`, run by the interactive session)
- **Files:** 13 paths in the move commit (one rename plus 12 edits), 3 in the live-docs commit, 2 verification reports plus the date fix in the re-verification commits

## Task commits

1. **Task 1: tracer, todo move and repoints (D-06 to D-10)** - `c067637c`
2. **Task 2: live docs (D-08 to D-10)** - `fd203041`
3. **Checkpoint SUMMARY** - `b26be6ab`
4. **Task 3, fix: sweep date corrected to 2026-12-19** - `90f69476`
5. **Task 3, re-verification of 150 and 151** - `240cdd7f`

**Plan metadata:** the commit that records this completed SUMMARY, followed by the STATE, ROADMAP and REQUIREMENTS close commit. `actuals.commits: 5` is measured with `git rev-list --count 76fc042e..240cdd7f` and counts the five commits above; the close-out commits come after `plan_head_after`.

## Task 1: tracer, the todo move and repoints (D-06 to D-10)

Commit `c067637c`.

- **D07-PROOF** (local/153/d07-proof.txt, gitignored): `D07-PROOF base=4522e61d covered=26 identical=22 differ=4 route=re-verify`. The four differing covered files are `.github/workflows/ci-cloudrun.yml`, `CLAUDE.md`, `scripts/__tests__/README.md` and `scripts/__tests__/ci-verify-backend-origin.test.sh`, all changed by Phases 151 and 152. Same counts as at planning time, so the route is re-verify: no digest was written or recomputed by hand.
- **Move:** `git mv` from `todos/pending/` to `todos/completed/`; the moved blob reads `86e8207ba9b1c98bc9622ae52b581488f2aeaaa8`, byte-identical. It was not moved before (D-10 branch not needed).
- **Repoints (D-08):** the full old path was replaced in ROADMAP.md, REQUIREMENTS.md, 150-CONTEXT.md, 150-01-PLAN.md, 150-01-SUMMARY.md, 150-05-PLAN.md, 150-05-SUMMARY.md, 150-VERIFICATION.md (the `covered_files` entry only), 152-CONTEXT.md and, on the canonical-refs line only, 153-CONTEXT.md. D-06's own sentence in 153-CONTEXT.md, this phase's PLAN and PATTERNS files, `.planning/milestones/**`, STATE-ARCHIVE.md and MILESTONES.md keep the old path.
- **CLAUDE.md (D-09):** the GitHub-side exposure bullet keeps the 105-of-107 fact and now says Support confirmed the purge on 2026-12-17, Phase 150's sweep read 0 of 3,600 old ids fetchable, the repository went public on 2026-12-24 (Phase 153), and the todo is closed at its completed/ path. The force-push bullet gained the two-line ruleset sentence (D-12).
- **STATE.md Open Items:** the make-public bullet is removed from the pending list and the `Closed in Phase 153 (DOC-38)` line added.
- **Checks:** `TODO_MOVED_OK`, `REPOINT_OK`, `D07_AND_ARCHIVE_POLICY_OK` and `DOC_LINKS_CLEAN_OK` (clean-checkout worktree, `scan set is non-empty (17 files)`, `Results: 7 passed, 0 failed`, worktree removed).

## Task 2: live docs (D-08, D-09, D-10)

Commit `fd203041`.

- PROJECT.md: the Key Decisions row for the one approved force-push now has the outcome `Good` with the purge confirmation, the 0-of-3,600 sweep and the public date; the Active section gained the one-sentence Phase 153 paragraph; the checkboxes and all per-milestone history lines are untouched.
- ROADMAP.md: SC5 reads `every live citation of its old path repointed`; the scope note gives `resolves_phase: 153`, explains why `close_phase_todos` does not run after UAT, and states the SEED-001 measurement is re-run at the HEAD being flipped.
- STATE.md: the first Operator Next Steps bullet points at the milestone audit and close after Phase 153's verification and UAT.
- **Checks:** `LIVE_DOCS_OK`; `SCRUB_ZERO_OK` (CLAUDE.md, ROADMAP.md, STATE.md, REQUIREMENTS.md, PROJECT.md: narrow and broad hits 0 for all 10 runs); `BOUNDARY_AND_DOC_LINKS_OK` (nothing under frontend/, backend/, `.github/`, docker-compose.yml, `.planning/milestones/` or MILESTONES.md changed since 14092b00; clean-checkout doc-link gate `Results: 7 passed, 0 failed`); `archive-policy.test.sh` green.

## Task 3: re-verification of Phases 150 and 151, and the push (interactive session)

Run by the interactive session, recorded here as facts.

- **First Phase 150 re-verification** (at `b26be6ab`) returned `gaps_found` with one gap, fixed in `90f69476` (see Deviations, item 2). The first Phase 151 re-verification, at the same commit, passed, but its report was discarded because `90f69476` changed CLAUDE.md, a file it covers.
- **Both phases re-verified at `90f69476`**, committed in `240cdd7f` (`docs(150,151): re-verify after Phase 153 doc changes, both passed`):
  - Phase 150: `passed`, 5/5 (seventh re-verification), digest `v4:sha256:672d3b0f...592f` from `verification.fingerprint`. Its `covered_files` lists the completed/ path (the `grep -cxF` check printed 1).
  - Phase 151: `passed`, 24/24, digest `v4:sha256:cfc6f9a2...7b99` from `verification.fingerprint`.
  - Phase 152: not re-verified, still `passed` (D18 `SECURITY.md changed=no`).
- **Push:** `git push origin main`, ordinary and fast-forward, `803201fa..240cdd7f`, accepted with the ruleset active. `pushed_sha: 240cdd7fa10c4d03ed9c9a409793a4d09be11711`, saved in `local/153/pushed_sha.txt` (gitignored). The ruleset read-back after the push is `deletion,non_fast_forward`. That is the D-12 / OPS-33 ordinary-push proof.
- **Checks:** `REVERIFIED_OK`, the `grep -cxF` on 150's covered_files printed 1, `PUSH_AFTER_RULESET_OK`.
- **Privacy screen before the push:** 0 scrubbed-value hits and 0 name or team-form expression hits in the outgoing diff. There were 8 line hits on the 4 deleted pre-flip run identifiers, all in 151-VERIFICATION.md, which cites Phase 151's own proof runs from its SUMMARY. The same identifiers were already in 10 tracked files on origin/main before this push, and those runs are deleted, so they lead nowhere. Accepted, no identifier cited here.

## Deviations from Plan

**1. [Dispatch instruction] STATE.md Open Items lists the two 2026-12-24 todos**
- **Found during:** Task 1 (STATE.md edit)
- **Issue:** the plan's lead-in text assumed three pending todos after the make-public one leaves; the interactive session has since filed `2026-12-24-audit-first-public-deploy-log-and-short-retention.md` and `2026-12-24-app-hardening-after-public-source.md`.
- **Fix:** both are listed as pending follow-ups, not closed or moved; the lead-in keeps the required phrase `the first two acknowledged at a milestone close` and says the third and the last two are not yet acknowledged. A matching Operator Next Steps bullet names both as still pending, outside Phase 153.
- **Files modified:** .planning/STATE.md
- **Committed in:** `c067637c` (Open Items), `fd203041` (Operator Next Steps)

**2. [Rule 2(b) - Found defect, cheap prose] Phase 150's sweep date was 2026-12-20, the sweep ran 2026-12-19**
- **Found during:** Task 3 (first Phase 150 re-verification, `gaps_found`)
- **Issue:** CLAUDE.md dated Phase 150's sweep `(2026-12-20)`, but the sweep ran 2026-12-19 04:33 to 05:03 UTC (150-01-SUMMARY, commit `64f5ae57`). The error came from 153-CONTEXT D-05 and D-09 and was carried into this plan.
- **Fix:** the date was corrected in CLAUDE.md, STATE.md, 153-CONTEXT.md (2 lines), 153-04-PLAN.md (4 lines, including the Task 2 automated grep), the earlier 153-04-SUMMARY.md and 153-PATTERNS.md. The `Precondition record - 2026-12-20` references are a different fact and are correct, so they were kept. Both phases were then re-verified at the fixed commit.
- **Committed in:** `90f69476`

**3. [Known, accepted] Task 1's last REPOINT_OK clause pins the old Phase 150 digest**
- **Found during:** Task 3 (after the re-verification)
- **Issue:** the last clause of Task 1's `REPOINT_OK` check asserts the old Phase 150 `covered_digest` (`v4:sha256:6bbc17dc...2c9f`). It passed when Task 1 ran and now fails by design, because the re-verification regenerated the digest.
- **Fix:** none. This is recorded as a historical check. Neither the check nor the report is edited to make it pass.

**Total deviations:** 3 (1 per the dispatching instruction, 1 cheap-prose defect fixed under rule 2(b), 1 accepted historical check). **Impact:** wording and a date only; every other planned check passed.

## Authentication gates

None.

## Issues Encountered

- **Open point carried from Phase 151 (not a gap):** fix commit `bab25d2a` has no CI run on record yet. The next Cloud Run CI/CD dispatch exercises it.

## Known stubs and threat flags

None. No application file changed; no new network or auth surface. Planned mitigations: T-153-11 (scrub 0 over the five edited live docs, narrow and broad), T-153-12 (D-07 proof recorded first, no digest hand-written, Phase 150 re-verified), T-153-13 (move and repoints in one commit, doc-link gate green in a clean checkout after each commit, before the push).

## Self-Check: PASSED

- FOUND: `.planning/todos/completed/2026-11-05-make-repo-public-with-license.md` (blob `86e8207b...`); pending path absent from disk and index.
- FOUND: commits `c067637c`, `fd203041`, `b26be6ab`, `90f69476` and `240cdd7f` on `main`.
- FOUND: `verification.status` reads `passed` for Phases 150, 151 and 152.
- FOUND: `pushed_sha` equals `origin/main` at write time, and the ruleset reads `deletion,non_fast_forward`.
- FOUND: `local/153/d07-proof.txt` and `local/153/pushed_sha.txt` (gitignored).

## Next Phase Readiness

- All four plans of Phase 153 have a SUMMARY. Verification and UAT follow (the logged-out Security tab check from Plan 03 is carried to the end-of-phase verification).
- Phase 153 is not marked complete here.

---
*Phase: 153-visibility-flip-public-settings*
*Completed: 2026-12-24*
