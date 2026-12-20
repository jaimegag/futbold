---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-20T15:45:00Z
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
covered_digest: "v4:sha256:8ef0d90185b337f3e782ad5eb7898e57f4ba44f6f4a4f721bcd8b660c057edb8"
covered_files_note: "Same covered set as the third re-verification (9b36ecf5), recomputed with verification.fingerprint at 611ab673. Root README.md, edited by 611ab673, was never in the set; its change is verified in the body below."
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 4/5
  gaps_closed:
    - "Trailing '# comment' on a shell command line passed as arguments in stock zsh (docs/CLOUD-RUN-SETUP.md 385, 421, 431, plus 63-64 and 123; README.md 117; frontend/README.md 34-36): all ten moved onto their own line above the command in 611ab673, plus a setopt interactivecomments note before Part A. 0 non-comment lines with ' #' across the 62 shell fences of docs/*.md, README.md, frontend/README.md and scripts/__tests__/README.md (6 in the pre-fix runbook, red-checked); A-8 block in stock zsh now makes 10 of 10 set calls with an arg-strict gh stub."
  gaps_remaining: []
  regressions: []
---

# Phase 150: Pre-Flip Sweep & Exposure Review Verification Report

**Phase Goal:** The operator has counted evidence, and a reviewed tree, that publishing the repository
exposes neither a pre-rewrite commit GitHub still serves nor tracked content they decided against
publishing.
**Verified:** 2026-12-20T15:45:00Z
**Status:** passed
**Re-verification:** Yes, fourth, focused, after gap closure (commit `611ab673`)

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, file names under `local/`, and SHA lists stay in `local/150/`.

## Re-verification of the prior gap

| # | Prior gap | Status | Evidence |
|---|-----------|--------|----------|
| 1 | In stock zsh (`interactivecomments` off) a trailing `# comment` on a command line becomes extra arguments; real `gh` rejects them, so the A-8 block set 9 of 10 names (not `VITE_API_URL`), and `gh secret list`, the optional `VITE_CARD_TEMPLATE_URL` set, `README.md`'s `cp` and `frontend/README.md`'s three `npm` lines failed | CLOSED | `git show 611ab673`: 3 files, docs only; `9b36ecf5..HEAD` is that one commit. Each of the ten trailing comments moved verbatim onto its own line directly above its command at the same indentation; no command text changed. Independent fence scan: 0 non-comment lines containing ` #` in the 62 shell fences at HEAD; the same scanner on the pre-fix runbook reports exactly 63, 64, 123, 385, 421, 431 (red-checked). Paste runs below, stock `zsh -f -i` vs `bash --norc --noprofile --noediting -i`, with logging stubs on PATH and a `gh` stub that rejects `secret set` / `variable set` unless argc is exactly 5 and `secret list` unless argc is 2 (real gh's rule, per the prior report): every documented command now receives the same arguments in both shells. |

### Paste runs at HEAD (stock zsh and bash, logging stubs)

| Block | zsh | bash | Status |
|-------|-----|------|--------|
| A-8 set block (376-396), preamble set, auth ok | 10 set calls, all argc 5, 0 arg errors, `VITE_API_URL` set; END marker reached; 3 `command not found: #` lines | 10 set calls, 0 arg errors | PASS |
| VITE migration block (418-430) | `gh secret list` called with argc 2, 0 arg errors | same | PASS |
| Fresh-setup block (438-441) | 3 set calls, argc 5 each, incl. `VITE_CARD_TEMPLATE_URL`; 1 `command not found: #` | 3 set calls | PASS |
| A-2 block (67-72), placeholders filled, bootstrap replaced by an echo | both exports set, bootstrap line reached with both values | same | PASS |
| A-3 block (126-144) | `openssl rand`, `gcloud sql users create futbold ...` (argc 7) and `gcloud sql databases create ...` run with the bash arguments | same | PASS (see Info: comment line 133) |
| `README.md` item 3 (116-120) | `cp` creates `.env.local`; `npm install`, `npm run dev` called with their exact args (pre-fix: `cp` failed, no `.env.local`) | same | PASS |
| `frontend/README.md` (34-39) | `npm install` (argc 1), `npm run dev`, `npm run build` (argc 2) all called (pre-fix: none ran) | same | PASS |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | Regression only: `611ab673` touches `README.md`, `docs/CLOUD-RUN-SETUP.md`, `frontend/README.md`; `150-SWEEP.md` unchanged. Earlier independent re-derivation stands (3,600 probed, 0 ok200, 3,600 gone, 0 errors, controls ok). |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | Regression only: SEED-001 unchanged. |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | Regression only: `150-EXPOSURE-REVIEW.md` unchanged. |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Clean worktree at `611ab673` (`git worktree add --detach`, removed after): doc-links `Results: 7 passed, 0 failed`, identity-scrub `Results: 45 passed, 0 failed`, exit 0. The moved comments and the new note add no path and no identifier. |
| 5 | Rule 2(b): the phase's records and the live docs it changed are correct at HEAD | VERIFIED | Trailing-comment gap closed (table above); apostrophe gap stays closed (no comment text gained a quote). No documented command fails or misbehaves in bash or in stock zsh. |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Regression check on the diff

- **`README.md` numbered list renders as before.** The moved comment line carries the same three-space
  indent as every other line of the fence inside item 3 (`···# then edit ...`, `···cp ...`); the fence
  opener and closer are unchanged at three spaces, and item `4.` follows directly. Under CommonMark the
  fence stays inside item 3 and the ordered list continues 3 → 4; a `#` inside a fenced block is code,
  not a heading. The only rendered change is one extra line inside the code block. (No local Markdown
  renderer is installed, so this is by structure, not by a render.)
- **`frontend/README.md`**: one unindented fence, six lines, same commands in the same order.
- **`docs/CLOUD-RUN-SETUP.md`**: six comment moves plus one three-line paragraph between the intro and
  the `---` before Part A; no heading, anchor or link touched (doc-links green).
- 0 TBD/FIXME/XXX markers added.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/150-sweep.py` (untracked) | PUB-01 sweep tool | VERIFIED | Unchanged |
| `150-SWEEP.md` | counts-only PUB-01 record | VERIFIED | Unchanged |
| `150-EXPOSURE-REVIEW.md` | counts-only PUB-03 record | VERIFIED | Unchanged |
| `.github/workflows/ci-cloudrun.yml` | VITE values from secrets, host mask step | VERIFIED | Unchanged |
| SEED-001 precondition 7 section | PUB-02 record | VERIFIED | Unchanged |
| Make-public todo | preconditions 1 and 2, step 3 pointer | VERIFIED | Unchanged |
| `docs/CLOUD-RUN-SETUP.md` | secrets, migration path, A-8 set block | VERIFIED | Trailing comments gone; zsh note added; paste runs above |
| `150-REVIEW-DISPOSITION.md` | one row per finding | VERIFIED | Unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `local/150-sweep.py` | `local/136-commit-map` | sha256 check before reading ids | WIRED | Unchanged |
| `150-SWEEP.md` | `local/150/sweep-summary.txt` | verbatim copy | WIRED | Unchanged |
| `ci-cloudrun.yml` | repository secrets | `secrets.VITE_*` | WIRED | Unchanged |
| A-8 set block | A-1 preamble exports | if/else over the six names it reads | WIRED | Unchanged; 10 set calls in both shells |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Trailing-comment scan | fence scanner over 62 shell fences | 0 at HEAD; 6 in the pre-fix runbook | PASS |
| Paste runs | see table above | all documented commands receive identical args in zsh and bash | PASS |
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
| `611ab673` diff (3 files) | - | TBD / FIXME / XXX | none | 0 added markers |
| `docs/CLOUD-RUN-SETUP.md` | 133 | Full-line comment holding a backtick pair (`` `gcloud sql users create` ``), pre-existing since Phase 46 | Info | In stock zsh without the new `setopt` the backticks run `gcloud sql users create` with no arguments; gcloud rejects it at argument parsing (`argument USERNAME --instance: Must be specified`, reproduced offline with an empty `CLOUDSDK_CONFIG`), so nothing is created, and the two real `gcloud` lines that follow run with their bash arguments. Noise, covered by the new note. Optional cheap wording tweak: drop the backticks. |
| `docs/CLOUD-RUN-SETUP.md` | 21-23 (new note) | Note says zsh "prints `command not found: #`" | Info | Accurate for most comment lines; a few print other noise instead (`no matches found` on 44 and 357, `parse error near ')'` on 127). The remedy it gives is correct and makes all of it go away. Not wrong enough to be a defect. |
| `frontend/README.md` | 34, 36, 38 | Full-line comments with parentheses | Info | Stock zsh prints `number expected` / `unknown file attribute` for the comment lines; every `npm` command runs. Harmless noise; this file carries no zsh note. |
| `README.md` | 117 | `# then edit ...` now sits above `cp` | Info | Reads slightly out of order ("then" before the copy); style only. |
| `docs/CLOUD-RUN-SETUP.md` | 383 | `$(gcloud projects describe ...)` inside the A-8 if-branch | Info | Pre-existing Info from earlier reports, unchanged |

### Test gates

`611ab673` is docs only (no `frontend/` code, backend, workflow or script change), so the frontend and
backend gates do not apply. Script suites green in a clean worktree, above.

### Human Verification Required

None for the phase goal. Prior operator calls still stand, not gating: the two empty WIF pools are a
hygiene choice; precondition 7 is pinned to its recorded HEAD and Phase 153 decides whether to re-run the
HEAD-side counts before the flip. The `GCP_*` values staying repository variables is a settled operator
decision, not an open item.

### Gaps Summary

None. The trailing-comment gap is closed: no live shell fence holds a command line with a trailing
comment, and every documented command in the changed blocks receives the same arguments in stock zsh as
in bash (A-8: 10 of 10 set calls, 0 arg errors). Nothing regressed: the `README.md` list keeps its
structure, doc-links and identity-scrub are green in a clean worktree at `611ab673`. Remaining stock-zsh
behavior is comment-line noise only, documented by the new note in the runbook (four Info rows above;
none makes a documented command fail).

---

_Verified: 2026-12-20T15:45:00Z_
_Verifier: Claude (gsd-verifier)_
