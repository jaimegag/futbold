---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-24T16:31:51Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-01-PLAN.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-01-SUMMARY.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-02-PLAN.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-02-SUMMARY.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-03-PLAN.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-03-SUMMARY.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-04-PLAN.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-04-SUMMARY.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-05-PLAN.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-05-SUMMARY.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-EXPOSURE-REVIEW.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-REVIEW-DISPOSITION.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-REVIEW.md
  - .planning/phases/150-pre-flip-sweep-exposure-review/150-SWEEP.md
  - .planning/todos/completed/2026-11-05-make-repo-public-with-license.md
  - CLAUDE.md
  - docs/CLOUD-RUN-SETUP.md
  - docs/DB-MIGRATION.md
  - docs/RAILWAY-TEARDOWN.md
  - frontend/README.md
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-verify-backend-origin.test.sh
  - scripts/__tests__/identity-scrub.test.sh
  - scripts/ci-verify-backend-origin.sh
covered_digest: "v4:sha256:672d3b0f85b49b5a6a67addd2dd74110ba1d13760f30eca962f82c5f1a5c592f"
covered_files_note: "Same 26-file set as the fourth to sixth re-verifications, except the make-public todo, which Phase 153 (c067637c) moved from pending/ to completed/ with an identical blob. Recomputed with verification.fingerprint at 90f69476. STATE.md, ROADMAP.md and REQUIREMENTS.md are milestone-wide planning files and stay out of the set; the STATE.md line 90f69476 changed is verified in the body below."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed:
    - "Rule 2(b): CLAUDE.md dated Phase 150's sweep (2026-12-20); the sweep ran 2026-12-19. Found by an earlier, unrecorded re-verification run against b26be6ab; closed by 90f69476."
  gaps_remaining: []
  regressions: []
---

# Phase 150: Pre-Flip Sweep & Exposure Review Verification Report

**Phase Goal:** The operator has counted evidence, and a reviewed tree, that publishing the repository
exposes neither a pre-rewrite commit GitHub still serves nor tracked content they decided against
publishing.
**Verified:** 2026-12-24T16:31:51Z
**Status:** passed
**Re-verification:** Yes, seventh. The sixth report (passed 5/5, base `4522e61d`) went `stale` because
Phases 151 to 153 changed covered files. An earlier run today against `b26be6ab` found one gap, a wrong
sweep date in CLAUDE.md. That run's report was never written to the tree. This round checks that commit
`90f69476` closes that gap and re-checks the covered-file drift since `4522e61d`.

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, file names under `local/`, and SHA lists stay in `local/150/`. Phase 153 D-02 deleted every
pre-flip Actions run, so run evidence comes from the SUMMARY quotes. No workflow was dispatched.

## Gap closure: the sweep date (`90f69476`)

| # | Check | Evidence | Status |
|---|-------|----------|--------|
| 1 | When the sweep ran | `150-01-SUMMARY.md`: Started 2026-12-19T04:33:25Z, Completed 2026-12-19T05:03:49Z, `completed: 2026-12-19`. Commit `64f5ae57` (records the sweep in `150-SWEEP.md`) is dated 2026-12-19 00:03:29 -0500. `150-SWEEP.md` holds the single `SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok` line; the SUMMARY says no retry pass ran. | VERIFIED |
| 2 | CLAUDE.md line 924 | Now reads `... read 0 of 3,600 old ids fetchable (2026-12-19).` | VERIFIED |
| 3 | The rest of `90f69476` | 6 files, 10 insertions, 10 deletions. Every changed line swaps `2026-12-20` for `2026-12-19` in a sweep-date phrase: STATE.md (1), `153-04-PLAN.md` (4, counting the automated grep that now pins `(2026-12-19)`), `153-04-SUMMARY.md` (1), `153-CONTEXT.md` (2), `153-PATTERNS.md` (1), CLAUDE.md (1). Nothing else changed. | VERIFIED |
| 4 | No sweep-date claim of 2026-12-20 remains | `git grep` over the whole tree for `sweep` or `3,600` or `SWEEP:` within one line of `2026-12-20`, in either order: 0 hits. A full list of every `12-20` in CLAUDE.md, STATE.md, ROADMAP.md, REQUIREMENTS.md and the Phase 153 directory turns up 5 hits. All are correct: ROADMAP's Phase 150 completion date (2), `153-CONTEXT.md`'s Actions-run dates (1), and the 2 references to `Precondition record — 2026-12-20` (`153-PATTERNS.md` spells it with a hyphen), which stay as instructed. The other 2026-12-20 dates in the Phase 150 directory are plan completion, review, approval and pool-decision dates, which really are 2026-12-20. | VERIFIED |
| 5 | Debt markers | 0 `TBD`/`FIXME`/`XXX` added by `90f69476`. | VERIFIED |

## Covered-file drift since `4522e61d`

8 of the 26 covered files differ from the base. The make-public todo is compared against its base path in
`pending/`.

| Class | Files | Check | Status |
|-------|-------|-------|--------|
| Path repoint only | `150-01-PLAN.md` (8 changed lines), `150-01-SUMMARY.md` (2), `150-05-PLAN.md` (6), `150-05-SUMMARY.md` (2) | Swapping the todo's `pending/` path for its `completed/` path in each base file reproduces the current file byte for byte (`cmp`). | VERIFIED |
| Content, later phases | `.github/workflows/ci-cloudrun.yml` (+7, the Phase 151 maven-config steps), `scripts/__tests__/README.md` (+23/-1, the Phase 151 suite entry and Phase 152's `SECURITY.md` in the doc-links scan list), `scripts/__tests__/ci-verify-backend-origin.test.sh` (1 line, Phase 151's `grep -qF --` here-string fix), CLAUDE.md (Phase 151 cannot-cover item 4 removed, Phase 153 ruleset sentence and exposure bullet) | Every line that Phase 150's commits added to these 4 files is still present at HEAD: `686f9b73` 29 lines in the workflow and 1 in the test, `ae1efc83` 1 line in the README, `37c49801` 1 line in CLAUDE.md, 0 missing. The workflow still reads the VITE values from `secrets.VITE_*` and keeps the `::add-mask::` host step. | VERIFIED |
| Identical | the other 18, including the make-public todo | Its blob in `pending/` at `4522e61d` equals its blob in `completed/` at HEAD. | VERIFIED |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | Regression only: `150-SWEEP.md` unchanged since `4522e61d`. The earlier independent re-derivation still holds: 3,600 probed, 0 ok200, 3,600 gone, 0 errors, controls ok, on 2026-12-19. |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | Regression only: SEED-001 unchanged since `4522e61d`. `150-05-PLAN`/`SUMMARY` differ only by the todo path repoint. |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | Regression only: `150-EXPOSURE-REVIEW.md` unchanged. |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Clean worktree at `90f69476` (`git worktree add --detach`, removed after): doc-links `Results: 7 passed, 0 failed`, identity-scrub `Results: 45 passed, 0 failed`, ci-verify-backend-origin `Results: 29 passed, 0 failed`, each exit 0. `37c49801`'s disposition line in CLAUDE.md is intact. |
| 5 | Rule 2(b): the phase's records and the live docs it changed are correct at HEAD | VERIFIED | The one known-wrong sentence (the sweep date) is fixed in CLAUDE.md, STATE.md and the Phase 153 docs. The other content changes in covered files come from later phases and leave Phase 150's edits intact. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/150-sweep.py` (untracked) | PUB-01 sweep tool | VERIFIED | Unchanged, not re-run |
| `150-SWEEP.md` | counts-only PUB-01 record | VERIFIED | Unchanged |
| `150-EXPOSURE-REVIEW.md` | counts-only PUB-03 record | VERIFIED | Unchanged |
| `.github/workflows/ci-cloudrun.yml` | VITE values from secrets, host mask step | VERIFIED | Phase 150 lines intact; Phase 151 steps added |
| SEED-001 precondition 7 section | PUB-02 record | VERIFIED | Unchanged |
| Make-public todo | preconditions 1 and 2, step 3 pointer | VERIFIED | Moved to `completed/` by Phase 153, blob identical |
| `docs/CLOUD-RUN-SETUP.md` | secrets, migration path, A-8 set block | VERIFIED | Unchanged |
| `150-REVIEW-DISPOSITION.md` | one row per finding | VERIFIED | Unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `local/150-sweep.py` | `local/136-commit-map` | sha256 check before reading ids | WIRED | Unchanged |
| `150-SWEEP.md` | `local/150/sweep-summary.txt` | verbatim copy | WIRED | Unchanged |
| `ci-cloudrun.yml` | repository secrets | `secrets.VITE_*` | WIRED | Present at HEAD |
| A-8 set block | A-1 preamble exports | if/else over the six names it reads | WIRED | Unchanged |
| Phase 150 PLAN/SUMMARY citations | make-public todo | `.planning/todos/completed/...` path | WIRED | Repointed; resolves (doc-links green) |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| No sweep-date claim of 2026-12-20 | `git grep -n -iE` over sweep/3,600/SWEEP: near 2026-12-20 | 0 hits | PASS |
| Repoint-only files | `sed` path swap on base blob, `cmp` with HEAD | 4 of 4 identical | PASS |
| Clean-worktree suites at HEAD | doc-links, identity-scrub, ci-verify-backend-origin | 7/0, 45/0, 29/0 | PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PUB-01 | 150-01 | Full sweep reads 0 fetchable, counts only | SATISFIED | Truth 1 |
| PUB-02 | 150-03, 150-04, 150-05 | SEED-001 preconditions re-run at HEAD, recorded as precondition 7 | SATISFIED | Truth 2 |
| PUB-03 | 150-02 | Scan, operator disposition for every hit, applied before the flip | SATISFIED | Truths 3 and 4 |

No orphaned requirement.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `90f69476` diff (6 files) | - | TBD / FIXME / XXX | none | 0 added markers |
| `frontend/README.md` | 34, 36, 38 | Full-line comments with parentheses | Info | Unchanged from prior reports. Stock zsh prints `number expected` / `unknown file attribute` for the comment lines; every `npm` command runs. |
| `docs/CLOUD-RUN-SETUP.md` | 383 | `$(gcloud projects describe ...)` inside the A-8 if-branch | Info | Pre-existing, unchanged |

### Test gates

`90f69476` is prose only. The later-phase changes to covered files (Phase 151 workflow steps and test fix,
Phase 152/153 docs) belong to those phases' own gates. No `frontend/` or backend file is covered, so the
frontend and backend gates do not apply here. The script suites are green in a clean worktree (above).

### Human Verification Required

None for the phase goal. Earlier operator calls still stand and do not gate: the two extra WIF pools are
Google-managed system pools (`*.system.id.goog`), not created by this project, and stay in place by operator
decision (2026-12-20). The `GCP_*` values staying repository variables is a settled operator decision, not
an open item.

### Gaps Summary

None. `90f69476` closes the one gap from the earlier run: CLAUDE.md, STATE.md and the Phase 153 docs now
date the sweep 2026-12-19, which matches `150-01-SUMMARY.md` and commit `64f5ae57`. No sweep-date claim of
2026-12-20 remains. Of the 8 covered files that changed since `4522e61d`, 4 differ only by the todo path
repoint and 4 carry later-phase content with Phase 150's lines intact. The make-public todo blob is
unchanged. Doc-links, identity-scrub and ci-verify-backend-origin are green in a clean worktree.

---

_Verified: 2026-12-24T16:31:51Z_
_Verifier: Claude (gsd-verifier)_
