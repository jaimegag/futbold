---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-20T16:21:52Z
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
covered_digest: "v4:sha256:6bbc17dc99225c7d87418d6fe91c75d292b3f09e7388856eca0e30b3b7ae2c9f"
covered_files_note: "Same covered set as the fourth and fifth re-verifications, recomputed with verification.fingerprint at 9c99a6c1. STATE.md, edited by 9c99a6c1, is a milestone-wide planning file and stays out of the set; its one-line change is verified in the body below."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 150: Pre-Flip Sweep & Exposure Review Verification Report

**Phase Goal:** The operator has counted evidence, and a reviewed tree, that publishing the repository
exposes neither a pre-rewrite commit GitHub still serves nor tracked content they decided against
publishing.
**Verified:** 2026-12-20T16:21:52Z
**Status:** passed
**Re-verification:** Yes, sixth, narrow: the Workload Identity pool wording in commit `9c99a6c1` only.
No gap was open; the prior report (passed 5/5) read `stale` only because SEED-001 and `150-05-SUMMARY.md`
are covered files. Earlier evidence is not re-audited.

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, file names under `local/`, and SHA lists stay in `local/150/`.

## Re-verification of `9c99a6c1`

Since the fifth report's base, the commits are that report itself, the phase-complete and state-prune
commits (ROADMAP, STATE, STATE-ARCHIVE only, none covered), and `9c99a6c1`: 4 files, 11 insertions,
8 deletions, prose only. It changes no count: pools 3, pools with a provider 1, providers 1, other WIF
members 0, user-managed keys 0 all read the same before and after; the only added digits are the
decision date.

| # | Change | Check | Status |
|---|--------|-------|--------|
| 1 | SEED-001 precondition 7, item 3: "Two further pools exist with 0 providers each" becomes "The two other pools are Google-managed system pools (`agents.global.…system.id.goog` and `default.global.…system.id.goog`), which Google creates itself … They stay in place by operator decision (2026-12-20)" | Read-only gcloud, 2026-12-20: 3 pools, all ACTIVE. One custom pool carries 1 provider. The other two are named `agents.global.proj-<n>.system.id.goog` and `default.global.proj-<n>.system.id.goog`, 0 providers each, and `describe` reports `mode: SYSTEM_TRUST_DOMAIN` for both, the Google-managed pool mode. IAM members naming a WIF pool: 0 on the project, 1 on one service account (the deployer binding), 0 on the other two; members naming a `system.id.goog` pool: 0 everywhere. The text elides the project number with `…`. | VERIFIED |
| 2 | `150-05-SUMMARY.md` key-decision and deviation 1: "empty" / "operator may delete" become the same system-pool description and the 2026-12-20 decision | Same evidence as row 1. The deviation keeps "3 active pools; one carries the provider, two have 0 providers" unchanged. | VERIFIED |
| 3 | `STATE.md` Phase 150 decision line: "two empty WIF pools noted as counts (operator may delete)" becomes "two Google-managed system WIF pools noted as counts (left in place, operator decision 2026-12-20)" | Same evidence as row 1; not a covered file. | VERIFIED |
| 4 | This report's Human Verification paragraph | Carried into the section below, same meaning. | VERIFIED |

No project id or number, hostname, name or email was added by `9c99a6c1`.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | Regression only: `150-SWEEP.md` unchanged. Earlier independent re-derivation stands (3,600 probed, 0 ok200, 3,600 gone, 0 errors, controls ok). |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | Item 3 reworded only; its pass verdict, counts and the provider/binding evidence are unchanged and re-confirmed live (row 1 above). |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | Regression only: `150-EXPOSURE-REVIEW.md` unchanged. |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Clean worktree at `9c99a6c1` (`git worktree add --detach`, removed after): doc-links `Results: 7 passed, 0 failed`, identity-scrub `Results: 45 passed, 0 failed`, exit 0. |
| 5 | Rule 2(b): the phase's records and the live docs it changed are correct at HEAD | VERIFIED | The reworded pool sentences match the live project (rows 1 to 3); no documented command changed. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/150-sweep.py` (untracked) | PUB-01 sweep tool | VERIFIED | Unchanged |
| `150-SWEEP.md` | counts-only PUB-01 record | VERIFIED | Unchanged |
| `150-EXPOSURE-REVIEW.md` | counts-only PUB-03 record | VERIFIED | Unchanged |
| `.github/workflows/ci-cloudrun.yml` | VITE values from secrets, host mask step | VERIFIED | Unchanged |
| SEED-001 precondition 7 section | PUB-02 record | VERIFIED | Item 3 wording only, counts unchanged |
| Make-public todo | preconditions 1 and 2, step 3 pointer | VERIFIED | Unchanged |
| `docs/CLOUD-RUN-SETUP.md` | secrets, migration path, A-8 set block | VERIFIED | Unchanged |
| `150-REVIEW-DISPOSITION.md` | one row per finding | VERIFIED | Unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `local/150-sweep.py` | `local/136-commit-map` | sha256 check before reading ids | WIRED | Unchanged |
| `150-SWEEP.md` | `local/150/sweep-summary.txt` | verbatim copy | WIRED | Unchanged |
| `ci-cloudrun.yml` | repository secrets | `secrets.VITE_*` | WIRED | Unchanged |
| A-8 set block | A-1 preamble exports | if/else over the six names it reads | WIRED | Unchanged |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Pool count and modes | `gcloud iam workload-identity-pools list` / `describe` (read-only) | 3 ACTIVE; 2 named `*.system.id.goog`, `mode: SYSTEM_TRUST_DOMAIN` | PASS |
| Providers per pool | `gcloud iam workload-identity-pools providers list` per pool | 1, 0, 0 | PASS |
| IAM members naming a system pool | project and three service-account policies | 0 | PASS |
| Clean-worktree suites at HEAD | doc-links, identity-scrub | 7/0, 45/0 | PASS |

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
| `9c99a6c1` diff (4 files) | - | TBD / FIXME / XXX | none | 0 added markers |
| `frontend/README.md` | 34, 36, 38 | Full-line comments with parentheses | Info | Unchanged from prior reports. Stock zsh prints `number expected` / `unknown file attribute` for the comment lines; every `npm` command runs. |
| `docs/CLOUD-RUN-SETUP.md` | 383 | `$(gcloud projects describe ...)` inside the A-8 if-branch | Info | Pre-existing, unchanged |

### Test gates

`9c99a6c1` is planning prose only (no `frontend/`, backend, workflow or script change), so the frontend
and backend gates do not apply. Script suites green in a clean worktree, above.

### Human Verification Required

None for the phase goal. Prior operator calls still stand, not gating: the two extra WIF pools are
Google-managed system pools (`*.system.id.goog`), not created by this project, and stay in place by operator
decision (2026-12-20); precondition 7 is pinned to its recorded HEAD and Phase 153 decides whether to re-run the
HEAD-side counts before the flip. The `GCP_*` values staying repository variables is a settled operator
decision, not an open item.

### Gaps Summary

None. `9c99a6c1` rewords how the two extra Workload Identity pools are described and changes no count.
The new description is accurate: both pools carry Google's `*.system.id.goog` names and the
`SYSTEM_TRUST_DOMAIN` mode, have 0 providers, and no IAM member on the project or the three service
accounts names them. Doc-links and identity-scrub stay green in a clean worktree. The two Info rows are
pre-existing and make no documented command fail.

---

_Verified: 2026-12-20T16:21:52Z_
_Verifier: Claude (gsd-verifier)_
