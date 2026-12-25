---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-24T22:00:12Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .github/workflows/ci-cloudrun.yml
  - .planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-01-PLAN.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-01-SUMMARY.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-02-PLAN.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-02-SUMMARY.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-03-PLAN.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-03-SUMMARY.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-04-PLAN.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-04-SUMMARY.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-05-PLAN.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-05-SUMMARY.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-EXPOSURE-REVIEW.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-REVIEW-DISPOSITION.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-REVIEW.md
  - .planning/milestones/v7.0-phases/150-pre-flip-sweep-exposure-review/150-SWEEP.md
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
covered_digest: "v4:sha256:41dd75ad74d3746773b61a9e5c658b1defe347eba675a486d9bfa53f3c1194d1"
covered_files_note: "Same 26-file set as the seventh re-verification (base 240cdd7f). Recomputed with verification.fingerprint at 8398f99d. Only CLAUDE.md changed since the base (16a0698e). STATE.md, ROADMAP.md, REQUIREMENTS.md and PROJECT.md are milestone-wide planning files and stay out of the set; 8398f99d's PROJECT.md and SECURITY.md lines are checked in the body below. Paths repointed to .planning/milestones/v7.0-phases/ after the v7.0 archive move and re-fingerprinted; every covered file is byte-identical to its state at commit 311b5a2a, which wrote the previous digest. No .planning/REQUIREMENTS.md, ROADMAP.md or STATE.md."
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
**Verified:** 2026-12-24T22:00:12Z
**Status:** passed
**Re-verification:** Yes, eighth. The seventh report (passed 5/5) wrote its digest at `240cdd7f`. It went
`stale` because Phase 153's `16a0698e` edited CLAUDE.md, a covered file. This round checks that edit
against the phase's own evidence and re-checks the rest of the covered set.

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, file names under `local/` and SHA lists stay in `local/`. No workflow was dispatched.

**Point-in-time checks.** The repository went public on 2026-12-24 (Phase 153). The sweep (2026-12-19),
SEED-001 precondition 7 and the exposure review were run while it was private, against the HEAD of that
time. Plan checks that assumed a private repository or pinned the HEAD SHA or digest of that time are judged
against the record of that time. They are not counted as failures because the repository is now public or
HEAD has moved on.

## Covered-file drift since `240cdd7f`

`git diff --quiet 240cdd7f HEAD` over all 26 covered files: 1 changed (CLAUDE.md), 25 identical. Working
tree clean.

| # | CLAUDE.md change (`16a0698e`) | Check against Phase 150's evidence | Status |
|---|-------------------------------|-------------------------------------|--------|
| 1 | "Phase 150's full sweep of the commit-map then read 0 of its 3,600 rewritten old ids fetchable (2026-12-19)" | `150-SWEEP.md`: `SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok`, input "every old commit id ... whose new id differs, de-duplicated". `150-01-SUMMARY.md` dates the run 2026-12-19. Re-derived from `local/136-commit-map`: 3,600 distinct old ids whose new id differs. | VERIFIED |
| 2 | "the map's other 108 rows are commits the rewrite left unchanged, still on `main`" | `150-01-PLAN.md` line 104: a header row plus 3,708 rows, 3,600 with old != new. Re-derived: `wc -l` 3,709 (header + 3,708), 108 rows with old == new. Each of the 108 is an ancestor of `origin/main` (`git merge-base --is-ancestor`): 108 on `main`, 0 off, 0 missing. | VERIFIED |
| 3 | Ruleset sentence reworded ("The empty bypass list binds the owner too, ...") | A Phase 153 claim (D-12), not Phase 150's. It does not touch Phase 150's evidence. | N/A to this phase |
| 4 | Phase 150's own CLAUDE.md line (`37c49801`, PUB-03 disposition) | The line `37c49801` added is still present at HEAD. | VERIFIED |

`8398f99d` touches `SECURITY.md` (tab label) and `.planning/PROJECT.md` (current-state paragraph). Neither
is covered, and neither changed line mentions Phase 150, the sweep or the exposure review. PROJECT.md's
Phase 150 lines (89, 1163, 1173) were not touched.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | `150-SWEEP.md` unchanged since the base. The 3,600 probed count again equals the distinct differing old ids in the map. Spot-check today, after the public flip: 10 randomly chosen rewritten old ids via `gh api repos/<slug>/commits/<id>` read 0 at 200, 10 at 404/422, 0 errors, with the `main` tip control at 200. So going public did not bring any back. |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | SEED-001 and `150-03`/`04`/`05` PLAN and SUMMARY unchanged since the base. Judged against the record of that time (point-in-time, see above). |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | `150-EXPOSURE-REVIEW.md` and `150-REVIEW-DISPOSITION.md` unchanged. |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Clean worktree at `8398f99d` (`git worktree add --detach`, removed after): doc-links `Results: 7 passed, 0 failed`, identity-scrub `Results: 45 passed, 0 failed`, ci-verify-backend-origin `Results: 29 passed, 0 failed`, each exit 0. `37c49801`'s line intact. |
| 5 | Rule 2(b): the phase's records and the live docs that cite it are correct at HEAD | VERIFIED | CLAUDE.md's two Phase 150 claims (3,600 rewritten ids at 0 fetchable on 2026-12-19; 108 unchanged rows on `main`) both match the phase evidence and the map. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/150-sweep.py` (untracked) | PUB-01 sweep tool | VERIFIED | Unchanged, not re-run in full |
| `150-SWEEP.md` | counts-only PUB-01 record | VERIFIED | Unchanged |
| `150-EXPOSURE-REVIEW.md` | counts-only PUB-03 record | VERIFIED | Unchanged |
| `.github/workflows/ci-cloudrun.yml` | VITE values from secrets, host mask step | VERIFIED | Unchanged since base |
| SEED-001 precondition 7 section | PUB-02 record | VERIFIED | Unchanged |
| Make-public todo (`completed/`) | preconditions 1 and 2, step 3 pointer | VERIFIED | Unchanged since base |
| `docs/CLOUD-RUN-SETUP.md` | secrets, migration path, A-8 set block | VERIFIED | Unchanged |
| `150-REVIEW-DISPOSITION.md` | one row per finding | VERIFIED | Unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `local/150-sweep.py` | `local/136-commit-map` | sha256 check before reading ids | WIRED | Unchanged |
| `150-SWEEP.md` | `local/150/sweep-summary.txt` | verbatim copy | WIRED | Unchanged |
| `ci-cloudrun.yml` | repository secrets | `secrets.VITE_*` | WIRED | Unchanged |
| CLAUDE.md "GitHub-side exposure" | `150-SWEEP.md` / commit map | 3,600 / 108 counts | WIRED | Counts agree (above) |
| Phase 150 PLAN/SUMMARY citations | make-public todo | `.planning/todos/completed/...` path | WIRED | Resolves (doc-links green) |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Covered-file drift | `git diff --quiet 240cdd7f HEAD -- <file>` x26 | 1 changed (CLAUDE.md) | PASS |
| Commit-map counts | `awk` over `local/136-commit-map` | 3,708 rows, 3,600 distinct differing, 108 identical | PASS |
| Unchanged rows on `main` | `git merge-base --is-ancestor <id> origin/main` x108 | 108 / 0 / 0 | PASS |
| Rewritten ids still gone after the flip | `gh api repos/<slug>/commits/<id>`, 10-id sample + `main` control | 0 ok200, 10 gone, 0 err, control 200 | PASS |
| Clean-worktree suites at HEAD | doc-links, identity-scrub, ci-verify-backend-origin | 7/0, 45/0, 29/0 | PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PUB-01 | 150-01 | Full sweep reads 0 fetchable, counts only | SATISFIED | Truth 1 |
| PUB-02 | 150-03, 150-04, 150-05 | SEED-001 preconditions re-run at HEAD, recorded as precondition 7 | SATISFIED | Truth 2 |
| PUB-03 | 150-02 | Scan, operator disposition for every hit, applied before the flip | SATISFIED | Truths 3 and 4 |

REQUIREMENTS.md maps PUB-01..03 to Phase 150, all `Complete`. Every plan's `requirements:` ID is accounted
for. No orphaned requirement.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `16a0698e` diff (CLAUDE.md) | - | TBD / FIXME / XXX | none | 0 added markers |
| `frontend/README.md` | 34, 36, 38 | Full-line comments with parentheses | Info | Unchanged from prior reports; every `npm` command runs |
| `docs/CLOUD-RUN-SETUP.md` | 383 | `$(gcloud projects describe ...)` inside the A-8 if-branch | Info | Pre-existing, unchanged |

### Test gates

`16a0698e` and `8398f99d` are prose only. No `frontend/` or backend file is covered, so the frontend and
backend gates do not apply. The script suites are green in a clean worktree (above).

### Human Verification Required

None for the phase goal. Earlier operator calls still stand and do not gate: the two extra WIF pools are
Google-managed system pools and stay by operator decision (2026-12-20); the `GCP_*` values staying
repository variables is settled.

### Gaps Summary

None. The only covered file that changed since the seventh report is CLAUDE.md. Its reworded Phase 150
sentence matches the phase evidence: 3,600 is the count of distinct rewritten old ids the sweep probed
(0 fetchable, 2026-12-19), and the map's remaining 108 rows are old == new, each an ancestor of `main`.
`8398f99d` does not touch any Phase 150 claim. A 10-id sample after the public flip still reads 0 fetchable.

---

_Verified: 2026-12-24T22:00:12Z_
_Verifier: Claude (gsd-verifier)_
