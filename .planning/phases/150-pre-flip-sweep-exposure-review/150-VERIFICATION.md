---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-20T15:30:00Z
status: gaps_found
score: 4/5 must-haves verified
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
covered_digest: "v4:sha256:c6eea25af16f70deef5741141a265095e3836fef0f0d7463202e253d053b9bd5"
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "The phase's own records and the live docs it changed say what is true at HEAD (CLAUDE.md rule 2(b): a known-wrong sentence is never left in place; found defects are fixed in the phase under way)"
    status: partial
    reason: "Three cheap docs defects, none touching the exposure evidence itself: a stale sentence in the PUB-03 record, a live todo pointer broken by the category 1 fix, and a migration-loop guard that does not stop in the operator's shell as its comment and the review disposition claim"
    artifacts:
      - path: ".planning/phases/150-pre-flip-sweep-exposure-review/150-EXPOSURE-REVIEW.md"
        issue: "Section 'Accepted, out of scope' still says one file under docs/ carries the operator's account address as prose and is handed to the operator as a finding. Commit 926e51e7 removed it; the whole tracked tree at HEAD holds 0 copies (verified by count)."
      - path: ".planning/todos/pending/2026-11-05-make-repo-public-with-license.md"
        issue: "Precondition 1 (GitHub Support purge confirmation, needed by Phase 153) now says the ticket reference is saved at `local/<export-file>`. The category 1 fix (37c49801) applied the export-file label to the ticket-reference file's name, which is not an export; the real file still sits under local/136/. The live pointer the operator needs to follow up on the purge is now wrong."
      - path: "docs/CLOUD-RUN-SETUP.md"
        issue: "A-8 migration loop: `have=\"$(gh variable list ...)\" || { echo ...; return 1 2>/dev/null || exit 1; }`. Pasted into an interactive zsh (the operator's shell) the top-level `return 1` succeeds and the next lines run, so the loop proceeds with an empty list and skips all four names; in interactive bash `return` fails and `exit 1` closes the terminal. The comment 'A read error stops the loop' and 150-REVIEW-DISPOSITION's WR-01 row ('a list failure exits 1') hold only when the block runs as a script."
      - path: ".planning/phases/150-pre-flip-sweep-exposure-review/150-REVIEW-DISPOSITION.md"
        issue: "WR-01 row claims 'a list failure exits 1'; reword once the loop is fixed."
    missing:
      - "150-EXPOSURE-REVIEW.md: replace the last two sentences of 'Accepted, out of scope' with one saying a follow-up commit removed the docs/ copy and the tracked tree at HEAD carries the address as text in no file"
      - "Make-public todo precondition 1: point to the ticket reference without the wrong label, e.g. 'saved in an untracked file under `local/136/`' (no file name needed, so no category 1 hit returns)"
      - "docs/CLOUD-RUN-SETUP.md: wrap the loop as `if have=\"$(gh variable list --json name --jq '.[].name')\"; then for ...; done; else echo \"could not list variables; nothing migrated\"; fi` (no return/exit at top level), then align the comment and the WR-01 disposition row"
---

# Phase 150: Pre-Flip Sweep & Exposure Review Verification Report

**Phase Goal:** The operator has counted evidence, and a reviewed tree, that publishing the repository
exposes neither a pre-rewrite commit GitHub still serves nor tracked content they decided against
publishing.
**Verified:** 2026-12-20
**Status:** gaps_found (goal evidence achieved; three cheap docs defects to fix under rule 2(b))
**Re-verification:** No, initial verification

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, run ids beyond those already in the SUMMARYs, and SHA lists stay in `local/150/`.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | `local/150/sweep-summary.txt` reads `SWEEP: probed=3600 ok200=0 gone=3600 errors=0 controls=ok`, exit 0. Independently re-derived: 3,600 distinct differing old ids in the map; `sweep-raw.tsv` has 3,600 rows, all 422. Map sha256 matches its stored digest; `local/136-probe.py` passes its pre-run checksum; 0 files under `local/136/` newer than the run. `probe()`, `tally()`, `read()` and the slug expression compared line by line with `local/136-probe.py`: identical. Spot-check today (read-only): head control 200, all-f control 422, 4 sampled ids 422. 150-SWEEP.md copies the line verbatim. |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | SEED-001 has a second `## Precondition record` section, `(precondition 7)`, HEAD `b4e75499`, items 1 to 5 all PASS. Every count matches `local/150/precond-summary.txt` line for line (10 rewritten labels 0, kept labels 88/110, 16/26, 16/24; 42 of 42 SCOPE cells 0 with control 508; trivy 0 over 9,138 blobs, planted control 1; WIF/keys/authorized-networks counts; 0 issues/PRs/releases; run counts 122 / 121 / 1). HEAD has moved since by docs-only commits; a HEAD-scope re-run of the v6.2 measurement at `60557fa2` reads NAME 0, TEAM 0, GCP 0. GitHub read-only today: 1 workflow run (the proof run, success, workflow_dispatch), 4 variables all `GCP_*`, 9 secrets (5 `GCP_*`, 4 `VITE_*`), 0 issues, 0 releases, visibility private. |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | 150-EXPOSURE-REVIEW.md records every label (zeros included), the verbatim `SCAN:` and `SCAN-ESCALATE: minor_names=0 credentials=0` lines, per-surface counts, dispositions (1-3 fix, 4 keep, 6-file named exception) and the D-06 HEAD-only statement. One sentence in it is stale (see gap). |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Re-ran `python3 -I local/150-scan.py --check-dispositions` at HEAD `60557fa2` (evidence files restored afterwards): categories 1 and 2 residual 0, category 3 residual 0 outside 6 exceptions, category 4 keep, exit 0. 0 untracked paths, so no ALLOW_ABSENT change. Clean worktree at HEAD: doc-links 7 passed / 0 failed, archive-policy 11/0, identity-scrub 45/0, ci-verify-backend-origin 29/0. The operator's account address: 0 files in the HEAD tree. |
| 5 | Rule 2(b): the phase's records and the live docs it changed are correct at HEAD | FAILED (partial) | Three cheap docs defects; see Gaps Summary. |

**Score:** 4/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/150-sweep.py` (untracked) | PUB-01 sweep tool | VERIFIED | Substantive (checksum, dedup, controls, rate budget, retry, exit codes); ran to exit 0 |
| `150-SWEEP.md` | counts-only PUB-01 record | VERIFIED | Verbatim line; 0 long hex ids, 0 old ids, 0 slug occurrences |
| `150-EXPOSURE-REVIEW.md` | counts-only PUB-03 record | VERIFIED (stale sentence) | All labels, both surfaces, dispositions, limitations |
| `.github/workflows/ci-cloudrun.yml` | VITE values from secrets, host mask step | VERIFIED | 7 `secrets.VITE_`, 0 `vars.VITE_`, 3 `(secret)` messages; `Mask Cloud Run service hosts` is deploy step 4, before the origin gate; unchanged since proof run head `f6e59087`; `ci-railway.yml` untouched in the phase |
| SEED-001 precondition 7 section | PUB-02 record | VERIFIED | Matches local counts |
| Make-public todo | precondition 2 result, step 3 pointer | VERIFIED (broken precondition 1 pointer) | Both Phase 150 notes present; precondition 1 pointer damaged by the category 1 fix |
| Docs (`CLOUD-RUN-SETUP.md`, `RAILWAY-TEARDOWN.md`, `frontend/README.md`, `scripts/__tests__/README.md`) | say secrets, migration path | VERIFIED (loop guard defect) | No live doc reads `vars.VITE_` or `gh variable get VITE_`; teardown uses `gcloud run services describe` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `local/150-sweep.py` | `local/136-commit-map` | sha256 vs `local/136/commit-map.sha256` before reading ids | WIRED | Digest re-computed: match |
| `150-SWEEP.md` | `local/150/sweep-summary.txt` | verbatim copy | WIRED | Identical line |
| `ci-cloudrun.yml` | repository secrets | `secrets.VITE_*` in job env, preflight, build args | WIRED | Proof run green on all 5 jobs; log check: 4 VITE values 0 lines, V62 NAME/TEAM/GCP 0, control 3, trivy 0 |
| SEED-001 record | `local/150/precond-summary.txt` | counts copied | WIRED | Line-by-line match |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data. The equivalent check, record counts traced to their untracked
source files, is in the Key Link table.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Rewritten ids still not served | read-only `gh api repos/<slug>/commits/<id> --silent` on the head control, an all-f id and 4 sampled ids | 200, 422, 422 x4 | PASS |
| Dispositions hold at current HEAD | `python3 -I local/150-scan.py --check-dispositions local/150/dispositions.tsv` | 4 `ok` lines, exit 0 | PASS |
| No v6.2 value at current HEAD | `local/134-measure.py ... --scope head` | NAME/TEAM/GCP head_files 0 | PASS |
| GitHub state | `gh api .../actions/runs`, `gh variable list --json name`, `gh secret list --json name` | 1 run; 4 `GCP_*` variables; 4 `VITE_*` + 5 `GCP_*` secrets | PASS |
| `GCP_*` variables are already public in tracked files | value read into a shell variable, `git grep -l` count only | each of the 4 values appears in 5 to 27 tracked files under docs/, scripts/, .github/ | PASS |
| Script suites in a clean worktree | doc-links, archive-policy, identity-scrub, ci-verify-backend-origin | 7/0, 11/0, 45/0, 29/0 | PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared. The phase's probes are untracked `local/` tools; the sweep
and the disposition check were exercised above in this process.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PUB-01 | 150-01 | Full sweep reads 0 fetchable, counts only | SATISFIED | Truth 1 |
| PUB-02 | 150-03, 150-04, 150-05 | SEED-001 preconditions re-run at HEAD, recorded as precondition 7 | SATISFIED | Truth 2 |
| PUB-03 | 150-02 | Scan, operator disposition for every hit, applied before the flip | SATISFIED | Truths 3 and 4 |

All three IDs mapped to Phase 150 in REQUIREMENTS.md are claimed by a plan; no orphaned requirement.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (phase diff, 13 files) | - | TBD / FIXME / XXX | none | 0 added markers |
| `docs/CLOUD-RUN-SETUP.md` | ~407 | `return 1 2>/dev/null \|\| exit 1` at top level of a paste-in block | Warning | Does not stop the loop in interactive zsh; closes the terminal in interactive bash |
| `150-EXPOSURE-REVIEW.md` | last section | stale statement | Warning | Record claims a remaining exposure that no longer exists |
| make-public todo | precondition 1 | wrong label from the category 1 fix | Warning | Live pointer to the Support ticket reference is wrong |

### Test gates

- Frontend: the only `frontend/` change is `frontend/README.md` (docs), so the frontend lint/test/build
  gate does not apply.
- Backend: no backend change.
- Workflow: `ci-cloudrun.yml` and `scripts/` are byte-identical to the proof run's head, and that run
  passed `test-scripts` (which runs failsafe-binding and ci-wiring) and every other job.

### Human Verification Required

None for the phase goal. Operator calls recorded, not gating:

- The two empty WIF pools (0 providers, named by no binding) are a hygiene choice, not a precondition.
- Precondition 7 is pinned to HEAD `b4e75499`. Phases 151 and 152 will move HEAD before the Phase 153
  flip; the seed asks for the then-current HEAD. Whether Phase 153 re-runs the HEAD-side counts before
  flipping is its call (today's re-run at `60557fa2` reads 0).

### Gaps Summary

The goal evidence is in place and re-checks today: 0 of 3,600 rewritten ids served, preconditions 1 to 5
recorded and matching their source counts, every scanned hit dispositioned with fixes holding at HEAD,
the branding values masked in the one remaining run log, and doc-links green in a clean checkout. The
operator's decisions are reflected as made: the four `GCP_*` values stay variables (each is already in
tracked files, and the composites that pair them with the project id are masked), the commit-author
address in git metadata is accepted.

What blocks a clean close is CLAUDE.md rule 2(b), three cheap docs defects (one root each):

1. **Stale record sentence.** `150-EXPOSURE-REVIEW.md` says a `docs/` file still carries the operator's
   account address. Commit `926e51e7` removed it; the record was never updated.
2. **Over-applied category 1 label.** The fix replaced the Support ticket-reference file name in the live
   make-public todo with `local/<export-file>`. Phase 153's precondition 1 (purge confirmation) uses that
   pointer. Reword it without a file name. Archived copies of the same substitution (the Phase 136 plan)
   are history and can stay.
3. **Migration loop guard.** The WR-01 fix guards `gh variable list` with a top-level `return`/`exit`.
   Pasted into the operator's zsh, the guard prints its message and the loop runs on regardless; in bash it
   closes the terminal. Use an `if ... then ... else ... fi` form, then align the comment and the
   disposition row.

All three are small wording or snippet fixes in this phase; none needs a test (docs-only), and none
changes the counted evidence. Fixing them edits covered files, so re-verify afterwards.

---

_Verified: 2026-12-20_
_Verifier: Claude (gsd-verifier)_
