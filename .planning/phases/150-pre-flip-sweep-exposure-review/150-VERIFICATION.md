---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-20T15:01:51Z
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
covered_digest: "v4:sha256:38c2f62cd4e8971177a68380e103c59ca86cac92f9e2ff594f7dacb7205c1b89"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 4/5
  gaps_closed:
    - "150-EXPOSURE-REVIEW.md 'Accepted, out of scope' no longer claims a docs/ file still carries the operator's account address"
    - "Make-public todo precondition 1 points at an untracked file under local/136/ for the Support ticket reference"
    - "docs/CLOUD-RUN-SETUP.md variable-to-secret migration loop guards the list call with if/else; comment and WR-01 disposition row aligned"
  gaps_remaining: []
  regressions: []
gaps:
  - truth: "The phase's own records and the live docs it changed say what is true at HEAD (CLAUDE.md rule 2(b): found defects are fixed in the phase under way)"
    status: partial
    reason: "New finding, same defect class as the closed migration-loop gap: the A-8 'Via the gh CLI' block in docs/CLOUD-RUN-SETUP.md (the block Phase 150 edited for VITE_API_URL) guards on the A-1 preamble and gh auth with top-level `${VAR:?}` and `return 1 2>/dev/null || exit 1`. Pasted into an interactive shell, neither guard stops the block."
    artifacts:
      - path: "docs/CLOUD-RUN-SETUP.md"
        issue: "Lines 369-372 (A-8 gh block, comment 'Verify both:'). Exercised against a stub gh in interactive bash (--noediting) and zsh: with the preamble unset, the `:?` expansion prints its message and all 10 following gh set commands still run in both shells, 7 of them with an empty value (the 3 service/repo names are literals). With gh unauthenticated, zsh prints the message and runs all 10 commands anyway; bash exits the interactive shell, discarding the exported A-1 preamble. Run as a script, both guards stop correctly (exit 1, 0 set calls). The stop callout right after the block says everything above it is 'safe to re-run' because it rewrites each name from the preamble; with no preamble it writes empty values instead (gh's help says --body falls back to reading the value interactively when not given, so an empty value may also swallow the next pasted line; not exercised, since it needs a write). Pre-existing since 2026-08-07, found now; rule 2(b) applies regardless of origin."
    missing:
      - "Wrap the A-8 set commands in one `if [ -n \"${PROJECT_ID:-}\" ] && [ -n \"${REGION:-}\" ] && ... && gh auth status >/dev/null; then ...; else echo \"run the A-1 preamble in this shell and 'gh auth login' first; nothing set\"; fi` (no top-level `:?`, return or exit), matching the migration loop's if/else shape, and keep the comment true"
---

# Phase 150: Pre-Flip Sweep & Exposure Review Verification Report

**Phase Goal:** The operator has counted evidence, and a reviewed tree, that publishing the repository
exposes neither a pre-rewrite commit GitHub still serves nor tracked content they decided against
publishing.
**Verified:** 2026-12-20T15:01:51Z
**Status:** gaps_found (goal evidence achieved; all three prior gaps closed; one new docs defect of the
same class as the closed migration-loop gap)
**Re-verification:** Yes, after gap closure (commit `919f868d`)

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, file names under `local/`, and SHA lists stay in `local/150/`.

## Re-verification of the prior gaps

| # | Prior gap | Status | Evidence |
|---|-----------|--------|----------|
| 1 | `150-EXPOSURE-REVIEW.md` "Accepted, out of scope" said a `docs/` file still carries the operator's account address | CLOSED | The section now says the docs copy was replaced in a follow-up commit during the phase and no tracked file carries the address as text. Checked: `926e51e7` (`docs(150-02)`) touches `docs/DB-MIGRATION.md` only; 1 docs file held the address before it; `git grep -lF` (and `-liF`) over the HEAD tree: 0 files. |
| 2 | Make-public todo precondition 1 pointed at the wrong label for the Support ticket reference | CLOSED | Now reads "saved in an untracked file under `local/136/`"; that directory holds the ticket-reference file (checked by name locally, name not copied here). No file name, so no category 1 hit returns: `python3 -I local/150-scan.py --check-dispositions local/150/dispositions.tsv` at HEAD prints category 1 `residual=0 ok`, all four categories `ok`, exit 0; `local/150/` byte-identical before and after (sha256 of every file compared). |
| 3 | Migration loop guard used a top-level `return`/`exit`; comment and WR-01 row overstated it | CLOSED | Block is now `if have="$(gh variable list ...)"; then for ...; done; else echo "could not list variables; nothing migrated"; fi`; no top-level return/exit. Re-run here, extracted verbatim from the doc, against a stub `gh` in interactive bash and zsh, three modes each: normal migrates only the two present names (list, get, secret set, variable delete per name, then `gh secret list`); list failure prints the message, calls only `gh secret list`, migrates nothing; read failure migrates the first name, prints "could not read ...; stopping", stops. All six runs end with the shell still open. Comment ("A list or read error stops the migration") and the WR-01 disposition row match this behaviour. |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | Regression check only (evidence unchanged since the prior report): `150-SWEEP.md` untouched by `919f868d`; the prior report's independent re-derivation stands (3,600 probed, 0 ok200, 3,600 gone, 0 errors, controls ok). |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | Regression check: SEED-001 untouched by `919f868d`. GitHub read-only today: 4 variables (all `GCP_*`), 9 secrets (5 `GCP_*`, 4 `VITE_*`), 1 workflow run, visibility private, unchanged from the prior report. |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | `150-EXPOSURE-REVIEW.md` changed only in its last section (gap 1); its labels, `SCAN:` lines, counts and dispositions are byte-identical to the prior report's reading. |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Disposition check at HEAD: 4 `ok`, exit 0 (category 3 residual 0 outside its 6 named exceptions, category 4 keep). Clean worktree at HEAD (`git worktree add --detach`, removed after): doc-links 7/0, archive-policy 11/0, identity-scrub 45/0, ci-verify-backend-origin 29/0. |
| 5 | Rule 2(b): the phase's records and the live docs it changed are correct at HEAD | FAILED (partial) | The three prior defects are fixed. One new defect found in the A-8 `gh` block of `docs/CLOUD-RUN-SETUP.md`; see Gaps Summary. |

**Score:** 4/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/150-sweep.py` (untracked) | PUB-01 sweep tool | VERIFIED | Unchanged; prior report |
| `150-SWEEP.md` | counts-only PUB-01 record | VERIFIED | Unchanged |
| `150-EXPOSURE-REVIEW.md` | counts-only PUB-03 record | VERIFIED | Stale sentence fixed |
| `.github/workflows/ci-cloudrun.yml` | VITE values from secrets, host mask step | VERIFIED | Not touched since the prior report |
| SEED-001 precondition 7 section | PUB-02 record | VERIFIED | Unchanged |
| Make-public todo | preconditions 1 and 2, step 3 pointer | VERIFIED | Precondition 1 pointer fixed |
| `docs/CLOUD-RUN-SETUP.md` | secrets, migration path | VERIFIED (A-8 guard defect) | Migration loop fixed; the A-8 set block's own guard does not stop a paste |
| `150-REVIEW-DISPOSITION.md` | one row per finding | VERIFIED | WR-01 row reworded to match the fixed loop |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `local/150-sweep.py` | `local/136-commit-map` | sha256 check before reading ids | WIRED | Prior report; unchanged |
| `150-SWEEP.md` | `local/150/sweep-summary.txt` | verbatim copy | WIRED | Unchanged |
| `ci-cloudrun.yml` | repository secrets | `secrets.VITE_*` | WIRED | Unchanged; 4 `VITE_*` secrets present |
| Make-public todo precondition 1 | Support ticket reference | untracked file under `local/136/` | WIRED | File present there |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Migration loop, 3 modes x 2 shells | doc block piped into `bash --noediting -i` / `zsh -i`, stub `gh` on PATH | expected output and gh calls in all 6; shell open after each | PASS |
| A-8 set block, preamble unset / gh unauthenticated | same harness | `:?` message then 10 set calls (7 with empty values) in both shells; unauthenticated: zsh runs 10 calls, bash closes the shell | FAIL (new gap) |
| Dispositions hold at HEAD | `python3 -I local/150-scan.py --check-dispositions local/150/dispositions.tsv` | 4 `ok`, exit 0; `local/150/` unchanged | PASS |
| Operator address in tracked tree | `git grep -lF` / `-liF` at HEAD, count only | 0 files | PASS |
| Script suites in a clean worktree | doc-links, archive-policy, identity-scrub, ci-verify-backend-origin | 7/0, 11/0, 45/0, 29/0 | PASS |
| GitHub state | `gh variable list`, `gh secret list` (names, prefix counts), runs, visibility | 4 `GCP_*` vars; 5 `GCP_*` + 4 `VITE_*` secrets; 1 run; private | PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared. The phase's untracked `local/` tools were exercised above.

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
| `919f868d` diff (4 files) | - | TBD / FIXME / XXX | none | 0 added markers |
| `docs/CLOUD-RUN-SETUP.md` | 369-372 | top-level `${VAR:?}` and `return 1 2>/dev/null \|\| exit 1` in a paste-in block | Warning (rule 2(b) defect) | Missing preamble: 7 deploy-config names set from empty values in either shell. Unauthenticated gh: zsh runs on, bash closes the shell |

### Test gates

`919f868d` is docs and planning only (no `frontend/` source, backend, workflow or script change), so the
frontend and backend gates do not apply. Script suites green in a clean worktree, above.

### Human Verification Required

None for the phase goal. The operator calls from the prior report still stand, not gating: the two empty
WIF pools are a hygiene choice; precondition 7 is pinned to HEAD `b4e75499` and Phase 153 decides whether to
re-run the HEAD-side counts before the flip.

Note for the coordinator: the four `GCP_*` repository variables still exist (read-only check today). The
phase records the decision that they stay variables, since each value is already in tracked files. If that
decision has changed, the records saying so (`150-EXPOSURE-REVIEW.md`, the SEED-001 precondition 7
section, and the migration loop's "expect the four VITE_ names beside the five GCP_ names" comment) would need
updating with it. This report does not treat it as a gap.

### Gaps Summary

All three prior gaps are closed, checked against the files and by re-running the migration loop under both
shells. Nothing earlier regressed: the counted evidence files are untouched, the disposition check and the four
script suites are green at HEAD in a clean worktree, and GitHub state is unchanged.

One new rule 2(b) defect, the same class as the gap just closed, sits a few lines above it in the same doc:

1. **A-8 `gh` block guard does not stop a paste.** `docs/CLOUD-RUN-SETUP.md` lines 369-372 guard the
   `gh secret set` / `gh variable set` block with `: "${PROJECT_ID:?...}" ...` and
   `gh auth status >/dev/null || { ...; return 1 2>/dev/null || exit 1; }`, under a comment saying
   "Verify both:". In an interactive shell, where the doc says to run it ("in the same shell where you set
   the A-1 preamble"), a missing preamble prints a message and then all 10 set calls run, 7 of them with an
   empty value, in both bash and zsh. A missing gh login closes the terminal in bash and is ignored in zsh. The stop
   callout below the block tells an existing deployment that everything above it is safe to re-run. That
   holds only when the preamble is set, and a new terminal tab is the obvious way to lose it. Cheap
   fix: one `if ...; then ...; else echo ...; fi` around the set commands, the same shape as the fixed
   loop. Docs-only, so no test is needed (CLAUDE.md rule 2(b), cheap prose/snippet case). It edits a covered
   file, so re-verify afterwards.

---

_Verified: 2026-12-20T15:01:51Z_
_Verifier: Claude (gsd-verifier)_
