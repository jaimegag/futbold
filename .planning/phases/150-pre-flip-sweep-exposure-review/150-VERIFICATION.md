---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-20T15:06:27Z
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
covered_digest: "v4:sha256:b40c003099a9bdcd78c5c1898d9dba231fb78a1881bf070c96fc73420d941787"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 4/5
  gaps_closed:
    - "A-8 'Via the gh CLI' block in docs/CLOUD-RUN-SETUP.md: the ten set calls now sit inside one if/else over the six preamble variables and gh auth status; a missing preamble or login sets nothing and leaves the shell open"
  gaps_remaining: []
  regressions: []
gaps:
  - truth: "The phase's own records and the live docs it changed say what is true at HEAD (CLAUDE.md rule 2(b): found defects are fixed in the phase under way)"
    status: partial
    reason: "New finding, not introduced by f3205d5f: in zsh without the interactivecomments option (zsh's own default, and so a stock macOS terminal with no rc file that sets it), '#' does not start a comment when pasted. The A-8 block's last set line ends in a comment holding one apostrophe ('A-1's'), which opens a single quote that swallows the rest of the block, 'fi' included. The block then sets nothing even with the preamble set and gh logged in, and the shell waits at a quote> prompt. Fails safe (0 set calls in all 4 stock-zsh runs), and the operator's own zsh has interactivecomments on, so it does not affect the operator; it affects a reader of the soon-public runbook on a stock zsh. The phase wrote that line (ae1efc83, variable to secret, comment carried over). Same class, pre-existing since 2026-08-07 and outside the phase's changed lines: A-2's 'export APEX_DOMAIN=... # used in the script's closing DNS reminder' line, which in stock zsh swallows the 'bash scripts/bootstrap-gcp.sh' that follows it."
    artifacts:
      - path: "docs/CLOUD-RUN-SETUP.md"
        issue: "Line 385 (A-8 block, phase-written): trailing comment 'same origin as A-1's BACKEND_URL' holds a lone apostrophe. Line 64 (A-2 block, pre-existing): trailing comment 'used in the script's closing DNS reminder' holds a lone apostrophe. These are the only two such lines across docs/*.md, README.md, frontend/README.md and scripts/__tests__/README.md shell fences."
    missing:
      - "Reword the two comments without an apostrophe (e.g. 'same origin as the A-1 BACKEND_URL', 'used in the closing DNS reminder of the script'). Cheap prose fix, no test needed (rule 2(b)). Checked here: with only the line-385 apostrophe removed, the A-8 block in stock zsh behaves exactly as in bash (10 calls when set and logged in; 0 calls plus the message otherwise; shell open in all 4 runs)."
---

# Phase 150: Pre-Flip Sweep & Exposure Review Verification Report

**Phase Goal:** The operator has counted evidence, and a reviewed tree, that publishing the repository
exposes neither a pre-rewrite commit GitHub still serves nor tracked content they decided against
publishing.
**Verified:** 2026-12-20T15:06:27Z
**Status:** gaps_found (goal evidence achieved; the prior A-8 gap is closed; one new, minor, fail-safe docs
defect in the same block, a two-word prose fix)
**Re-verification:** Yes, second, after gap closure (commit `f3205d5f`)

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, file names under `local/`, and SHA lists stay in `local/150/`.

## Re-verification of the prior gap

| # | Prior gap | Status | Evidence |
|---|-----------|--------|----------|
| 1 | A-8 `gh` set block's top-level `${VAR:?}` and `return 1 2>/dev/null \|\| exit 1` guards did not stop a paste | CLOSED | Block read at `docs/CLOUD-RUN-SETUP.md` 368-389: one `if [ -n "${PROJECT_ID:-}" ] && ... && [ -n "${BACKEND_URL:-}" ] && gh auth status >/dev/null; then <10 set calls>; else echo "...nothing was set."; fi`; no `:?`, `return` or `exit` left. The six names checked are exactly the six the set calls read. Re-run here, the block extracted verbatim from the doc, against a stub `gh` (logs each call and its `--body`) and stub `gcloud`, piped into `bash --norc --noprofile --noediting -i` and `zsh -f -i` with `setopt interactivecomments`, 4 modes each (preamble set/unset x auth ok/fail): set+ok gives 10 calls, 0 empty bodies; every other mode gives 0 calls plus the "nothing was set" message; the shell stays open in all 8 runs. Matches the orchestrator's 6-run result. The new comment ("sets nothing when either is missing, whether the block is pasted into an interactive shell or run as a script") holds in every shell tested, stock zsh included. |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | Regression check: `150-SWEEP.md` untouched by `f3205d5f` (one file, `docs/CLOUD-RUN-SETUP.md`). Earlier independent re-derivation stands (3,600 probed, 0 ok200, 3,600 gone, 0 errors, controls ok). |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | Regression check: SEED-001 untouched. GitHub read-only today: 4 variables (all `GCP_*`), 9 secrets (5 `GCP_*`, 4 `VITE_*`), 1 workflow run, visibility private; unchanged. |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | `150-EXPOSURE-REVIEW.md` untouched since the prior report. |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Disposition check at HEAD: 4 `ok`, exit 0 (category 3 residual 0 with its 6 named exceptions, category 4 keep); `local/150/` byte-identical before and after (sha256 over every file). Clean worktree at HEAD (`git worktree add --detach`, removed after): doc-links 7/0, archive-policy 11/0, identity-scrub 45/0, ci-verify-backend-origin 29/0. |
| 5 | Rule 2(b): the phase's records and the live docs it changed are correct at HEAD | FAILED (partial) | Prior gap closed. One new minor defect: the A-8 block does not run when pasted into stock zsh (no `interactivecomments`), because of an apostrophe in a trailing comment; fails safe. See Gaps Summary. |

**Score:** 4/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `local/150-sweep.py` (untracked) | PUB-01 sweep tool | VERIFIED | Unchanged |
| `150-SWEEP.md` | counts-only PUB-01 record | VERIFIED | Unchanged |
| `150-EXPOSURE-REVIEW.md` | counts-only PUB-03 record | VERIFIED | Unchanged |
| `.github/workflows/ci-cloudrun.yml` | VITE values from secrets, host mask step | VERIFIED | Unchanged |
| SEED-001 precondition 7 section | PUB-02 record | VERIFIED | Unchanged |
| Make-public todo | preconditions 1 and 2, step 3 pointer | VERIFIED | Unchanged |
| `docs/CLOUD-RUN-SETUP.md` | secrets, migration path, A-8 set block | VERIFIED (stock-zsh paste defect) | A-8 guard fixed; trailing-comment apostrophe breaks a paste in stock zsh |
| `150-REVIEW-DISPOSITION.md` | one row per finding | VERIFIED | Unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `local/150-sweep.py` | `local/136-commit-map` | sha256 check before reading ids | WIRED | Unchanged |
| `150-SWEEP.md` | `local/150/sweep-summary.txt` | verbatim copy | WIRED | Unchanged |
| `ci-cloudrun.yml` | repository secrets | `secrets.VITE_*` | WIRED | 4 `VITE_*` secrets present |
| A-8 set block | A-1 preamble exports | if/else over the six names it reads | WIRED | Six checked names equal the six referenced |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| A-8 block, 4 modes, bash | block piped into `bash --norc --noprofile --noediting -i`, stub `gh`/`gcloud` on PATH | set+ok: 10 calls, 0 empty; other 3 modes: 0 calls + message; shell open in all 4 | PASS |
| A-8 block, 4 modes, zsh with `interactivecomments` (the operator's setting) | same, `zsh -f -i` + `setopt interactivecomments` | same as bash | PASS |
| A-8 block, 4 modes, stock zsh | same, `zsh -f -i` | 0 calls in all 4 (fail-safe), no message, shell left at `quote>` | FAIL (new gap) |
| A-8 block with the line-385 apostrophe removed, stock zsh | same | identical to bash in all 4 modes | PASS (fix confirmed) |
| Dispositions hold at HEAD | `python3 -I local/150-scan.py --check-dispositions local/150/dispositions.tsv` | 4 `ok`, exit 0; `local/150/` unchanged | PASS |
| Script suites in a clean worktree | doc-links, archive-policy, identity-scrub, ci-verify-backend-origin | 7/0, 11/0, 45/0, 29/0 | PASS |
| GitHub state | `gh variable list`, `gh secret list` (prefix counts), `gh run list`, `gh repo view` | 4 `GCP_*` vars; 5 `GCP_*` + 4 `VITE_*` secrets; 1 run; private | PASS |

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
| `f3205d5f` diff (1 file) | - | TBD / FIXME / XXX | none | 0 added markers |
| `docs/CLOUD-RUN-SETUP.md` | 385 | lone apostrophe in a trailing `#` comment inside a paste-in block | Warning (rule 2(b) defect) | Stock zsh treats `#` as a word, opens a quote, swallows `fi`: nothing set, shell at `quote>` |
| `docs/CLOUD-RUN-SETUP.md` | 64 | same, A-2 block (pre-existing, not a phase-changed line) | Warning (same class) | Stock zsh swallows the `bash scripts/bootstrap-gcp.sh` line that follows |
| `docs/CLOUD-RUN-SETUP.md` | 376 | `$(gcloud projects describe ...)` inside the A-8 if-branch | Info | A failing gcloud call would set `GCP_PROJECT_NUMBER` empty. The A-1 preamble runs `gcloud auth login` just before, so not reachable in the documented flow; pre-existing, not a gap |

### Test gates

`f3205d5f` is docs only (no `frontend/`, backend, workflow or script change), so the frontend and backend
gates do not apply. Script suites green in a clean worktree, above.

### Human Verification Required

None for the phase goal. The operator calls from the prior reports still stand, not gating: the two empty
WIF pools are a hygiene choice; precondition 7 is pinned to HEAD `b4e75499` and Phase 153 decides whether to
re-run the HEAD-side counts before the flip. The four `GCP_*` values staying repository variables is a
settled operator decision (confirmed by the coordinator for this run), not an open item.

### Gaps Summary

The prior gap is closed. The A-8 block now sets nothing when the preamble or the gh login is missing, and
it never closes the shell. Checked by reading the block and by running it verbatim in 16 shell runs (bash,
zsh with and without `interactivecomments`, 4 modes each). Nothing regressed: `f3205d5f` touches one file,
the disposition check and the four script suites are green at HEAD in a clean worktree, and GitHub state
is unchanged.

One new rule 2(b) defect, minor and fail-safe:

1. **A-8 block does not run when pasted into stock zsh.** zsh leaves `interactivecomments` off by
   default, so a pasted `#` is a word, not a comment. Line 385's trailing comment (`same origin as A-1's
   BACKEND_URL`) holds one apostrophe, which opens a quote that swallows the rest of the block, `fi`
   included. The block sets nothing even with everything in place, and the terminal waits at `quote>`.
   The operator's own zsh has `interactivecomments` on, and bash has it on by default, so neither is
   affected. A reader of the runbook on a stock macOS zsh is. The phase wrote that line (`ae1efc83`).
   Line 64 (A-2) has the same apostrophe pattern, pre-existing since 2026-08-07; these are the only two
   such lines across the shell fences of the live docs. Fix: reword both comments without an apostrophe.
   It is docs-only, so no test is needed (cheap prose case). It edits a covered file, so re-fingerprint
   or re-verify afterwards.

**If the operator decides this is out of scope** (for example, because the fences are labelled `bash`),
carrying it needs a written reason per rule 2(b); the override would read:

```yaml
overrides:
  - must_have: "The phase's own records and the live docs it changed say what is true at HEAD"
    reason: "Shell fences are bash; stock-zsh paste of a trailing apostrophe comment is out of scope"
    accepted_by: "{name}"
    accepted_at: "{ISO timestamp}"
```

---

_Verified: 2026-12-20T15:06:27Z_
_Verifier: Claude (gsd-verifier)_
