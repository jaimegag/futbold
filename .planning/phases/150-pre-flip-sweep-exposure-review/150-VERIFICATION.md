---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-20T15:23:40Z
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
  - .planning/todos/pending/2026-11-05-make-repo-public-with-license.md
  - CLAUDE.md
  - docs/CLOUD-RUN-SETUP.md
  - docs/DB-MIGRATION.md
  - docs/RAILWAY-TEARDOWN.md
  - frontend/README.md
  - scripts/__tests__/README.md
  - scripts/__tests__/ci-verify-backend-origin.test.sh
  - scripts/__tests__/identity-scrub.test.sh
  - scripts/ci-verify-backend-origin.sh
covered_digest: "v4:sha256:84a2c6a531c158e82a1f33a90068daafcb9642069f9094a56eb762bc4754cf7d"
covered_files_note: "Same covered set as the fourth re-verification (b1e92811), recomputed with verification.fingerprint at 0338fa02. Root README.md, edited by 0338fa02, was never in the set; its one-line change is verified in the body below."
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
**Verified:** 2026-12-20T15:23:40Z
**Status:** passed
**Re-verification:** Yes, fifth, narrow: Info-item wording fixes in commit `0338fa02` only. No gap was
open; the prior report (`b1e92811`, passed 5/5) read `stale` only because `docs/CLOUD-RUN-SETUP.md` is
a covered file. Earlier evidence is not re-audited.

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, file names under `local/`, and SHA lists stay in `local/150/`.

## Re-verification of `0338fa02`

`b1e92811..HEAD` is this one commit: 2 files, 3 changed lines, docs only.

| # | Change | Kind | Check | Status |
|---|--------|------|-------|--------|
| 1 | `docs/CLOUD-RUN-SETUP.md` 21-23, zsh note: "prints `command not found: #`" becomes "prints an error for it (usually `command not found: #`) before going on to the next line" | Prose, outside any fence | Each of the 34 full-line comments in the runbook's shell fences pasted alone into stock `zsh -f -i`, followed by a sentinel `echo`: 34 of 34 print an error and the sentinel runs; 29 of 34 print `command not found: #`, the other 5 print `no matches found` (44, 357), `parse error near ')'` (127), `number expected` (158) or `bad pattern` (378). The sentence is now accurate, and "usually" is a true majority. | VERIFIED |
| 2 | `docs/CLOUD-RUN-SETUP.md` 133, A-3 `NOTE:` comment drops the backticks around `gcloud sql users create` | Comment text only; the `gcloud sql users create futbold \` command at 137 and its continuation lines are byte-identical | Line 133 in stock zsh now prints `command not found: #` and runs nothing (before: the backticks ran `gcloud sql users create` with no arguments). Scan of every full-line comment in all 62 `bash` fences of `docs/*.md`, `README.md`, `frontend/README.md`, `scripts/__tests__/README.md` (42 lines): 0 hold a backtick, 0 hold `$(`. The untagged fences hold no comment line with a backtick either. | VERIFIED |
| 3 | `README.md` 117: `# then edit VITE_TEAM_NAME and VITE_TEAM_LOGO_URL` becomes `# copy the template, then edit VITE_TEAM_NAME and VITE_TEAM_LOGO_URL in .env.local` | Comment text only; `cd frontend`, `cp .env.example .env.local`, `npm install`, `npm run dev` unchanged, same indent | Now reads in the order of the `cp` below it. True: `frontend/.env.example` carries both named keys, so the copied `.env.local` holds them to edit. Line is a comment in bash; in stock zsh it prints `command not found: #` and the next line runs. | VERIFIED |

No command text changed in either file. No heading, anchor, link, path or identifier was added.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | Regression only: `0338fa02` touches `README.md` and `docs/CLOUD-RUN-SETUP.md`; `150-SWEEP.md` unchanged. Earlier independent re-derivation stands (3,600 probed, 0 ok200, 3,600 gone, 0 errors, controls ok). |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | Regression only: SEED-001 unchanged. |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | Regression only: `150-EXPOSURE-REVIEW.md` unchanged. |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Clean worktree at `0338fa02` (`git worktree add --detach`, removed after): doc-links `Results: 7 passed, 0 failed`, identity-scrub `Results: 45 passed, 0 failed`, exit 0. |
| 5 | Rule 2(b): the phase's records and the live docs it changed are correct at HEAD | VERIFIED | The three wording fixes above are accurate; no documented command changed, so the fourth report's paste runs (stock zsh and bash, identical arguments) still hold. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/150-sweep.py` (untracked) | PUB-01 sweep tool | VERIFIED | Unchanged |
| `150-SWEEP.md` | counts-only PUB-01 record | VERIFIED | Unchanged |
| `150-EXPOSURE-REVIEW.md` | counts-only PUB-03 record | VERIFIED | Unchanged |
| `.github/workflows/ci-cloudrun.yml` | VITE values from secrets, host mask step | VERIFIED | Unchanged |
| SEED-001 precondition 7 section | PUB-02 record | VERIFIED | Unchanged |
| Make-public todo | preconditions 1 and 2, step 3 pointer | VERIFIED | Unchanged |
| `docs/CLOUD-RUN-SETUP.md` | secrets, migration path, A-8 set block | VERIFIED | Note wording and one comment changed; commands unchanged |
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
| Every runbook comment line in stock zsh | each line alone in `zsh -f -i`, then a sentinel `echo` | 34/34 error then continue; 29/34 `command not found: #` | PASS |
| Backticks in full-line shell comments | scan of 42 comment lines in 62 `bash` fences | 0 | PASS |
| `README.md` 117 in both shells | line plus sentinel in `zsh -f -i` and bash | zsh: `command not found: #`, sentinel runs; bash: sentinel only | PASS |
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
| `0338fa02` diff (2 files) | - | TBD / FIXME / XXX | none | 0 added markers |
| `frontend/README.md` | 34, 36, 38 | Full-line comments with parentheses | Info | Unchanged from the prior report. Stock zsh prints `number expected` / `unknown file attribute` for the comment lines; every `npm` command runs. Harmless noise; this file carries no zsh note. |
| `docs/CLOUD-RUN-SETUP.md` | 383 | `$(gcloud projects describe ...)` inside the A-8 if-branch | Info | Pre-existing Info from earlier reports, unchanged |

Closed since the prior report, by `0338fa02`: the line 133 backtick comment, the zsh note's
"prints `command not found: #`" wording, and the `README.md` 117 comment order.

### Test gates

`0338fa02` is docs only (no `frontend/` code, backend, workflow or script change), so the frontend and
backend gates do not apply. Script suites green in a clean worktree, above.

### Human Verification Required

None for the phase goal. Prior operator calls still stand, not gating: the two extra WIF pools are
Google-managed system pools (`*.system.id.goog`), not created by this project, and stay in place by operator
decision (2026-12-20); precondition 7 is pinned to its recorded HEAD and Phase 153 decides whether to re-run the
HEAD-side counts before the flip. The `GCP_*` values staying repository variables is a settled operator
decision, not an open item.

### Gaps Summary

None. `0338fa02` changes only comment and prose text, alters no command, and each changed sentence is
now accurate: the zsh note matches what stock zsh does on all 34 runbook comment lines, no full-line
shell comment in the live docs holds a backtick, and the `README.md` setup comment reads in command
order. Doc-links and identity-scrub stay green in a clean worktree. Two Info rows remain, both
pre-existing and neither making a documented command fail.

---

_Verified: 2026-12-20T15:23:40Z_
_Verifier: Claude (gsd-verifier)_
