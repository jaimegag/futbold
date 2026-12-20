---
phase: 150-pre-flip-sweep-exposure-review
verified: 2026-12-20T15:11:33Z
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
covered_digest: "v4:sha256:afa87671f5d82415c590bb24c770d59effd13f47615195d6ad71d9b266b0c46a"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 4/5
  gaps_closed:
    - "Lone apostrophe in a shell comment (docs/CLOUD-RUN-SETUP.md A-2 line 64, A-8 line 385): both reworded in 2e384461; 0 comments with an unbalanced apostrophe, double quote or backtick across the 62 shell fences of docs/*.md, README.md, frontend/README.md and scripts/__tests__/README.md"
  gaps_remaining: []
  regressions: []
gaps:
  - truth: "The phase's own records and the live docs it changed say what is true at HEAD (CLAUDE.md rule 2(b): found defects are fixed in the phase under way)"
    status: partial
    reason: "Same scenario as the closed gap (paste into zsh with interactivecomments off, the zsh default; macOS /etc/zshrc does not set it), a second mechanism the prior check could not see: a trailing '# comment' on a command line is passed to the command as extra arguments. Real gh 2.93.0 rejects them before any network call ('accepts at most 1 arg(s), received 8'; 'unknown command \"#\" for \"gh secret list\"'). Pasted into stock zsh with the preamble set and gh logged in, the A-8 block makes 9 of its 10 set calls: VITE_API_URL, a secret CI requires, is not set. The error is printed, so the failure is loud, not silent. The prior report's statement that removing the line-385 apostrophe makes stock zsh behave exactly as bash was wrong: its stub gh, like the orchestrator's, ignored extra arguments. The operator's zsh has interactivecomments on and bash ignores the comment, so neither is affected."
    artifacts:
      - path: "docs/CLOUD-RUN-SETUP.md"
        issue: "Phase-written (ae1efc83 or later), trailing comment after a gh command: line 385 (gh secret set VITE_API_URL ... # same origin as ...: not set), line 421 (gh secret list # expect ...: errors), line 431 (gh secret set VITE_CARD_TEMPLATE_URL ... # optional: not set). Pre-existing, same class, harmless in stock zsh (extra args ignored or printed): lines 63-64 (export), 123 (echo)."
      - path: "README.md"
        issue: "Pre-existing (Phase 39), line 117: 'cp .env.example .env.local # then edit ...' fails in stock zsh ('cp: VITE_TEAM_LOGO_URL: Not a directory'); .env.local is not created."
      - path: "frontend/README.md"
        issue: "Pre-existing (Phase 39), lines 34-36: 'npm install / npm run dev / npm run build # ...' fail in stock zsh ('zsh: number expected', 'unknown file attribute'); the npm commands do not run."
    missing:
      - "Cheap prose fix, no test (rule 2(b)): move each trailing comment onto its own line above its command (full-line comments in stock zsh only print 'command not found: #' noise and leave the next line intact, provided they hold no unbalanced quote). At minimum lines 385, 421 and 431 of docs/CLOUD-RUN-SETUP.md (phase-written); README.md 117 and frontend/README.md 34-36 are the same class and break their command too. Alternative one-liner the operator may prefer: a note before the first block saying zsh users run 'setopt interactivecomments' first. Either way it edits a covered file, so re-fingerprint or re-verify afterwards."
---

# Phase 150: Pre-Flip Sweep & Exposure Review Verification Report

**Phase Goal:** The operator has counted evidence, and a reviewed tree, that publishing the repository
exposes neither a pre-rewrite commit GitHub still serves nor tracked content they decided against
publishing.
**Verified:** 2026-12-20T15:11:33Z
**Status:** gaps_found (goal evidence achieved; the apostrophe gap is closed; one minor, loud docs defect
of the same stock-zsh scenario remains, a prose fix)
**Re-verification:** Yes, third, focused, after gap closure (commit `2e384461`)

This report holds counts and labels only. Values, the repository owner/name, project identifiers,
hostnames, file names under `local/`, and SHA lists stay in `local/150/`.

## Re-verification of the prior gap

| # | Prior gap | Status | Evidence |
|---|-----------|--------|----------|
| 1 | Lone apostrophe in two shell comments (`docs/CLOUD-RUN-SETUP.md` 64 and 385) opens a quote in stock zsh and swallows the rest of the block | CLOSED | `git show 2e384461`: 1 file, 2 lines, both comments reworded with no apostrophe, nothing else changed; `5970355c..HEAD` is that one commit. Independent scan of every comment in the 62 shell fences of `docs/*.md`, `README.md`, `frontend/README.md`, `scripts/__tests__/README.md` for an odd count of `'`, `"` or a backtick: 0 at HEAD; the same scanner on the pre-fix runbook reports exactly lines 64 and 385 (red-checked). A-8 block (lines 369-388, verbatim) piped into `zsh -f -i` (stock options) and `bash --norc --noprofile --noediting -i`, 4 modes each: the shell stays open in all 8 runs; every missing-preamble or failed-auth mode makes 0 calls and prints "nothing was set". A-2 block (63-66, placeholders filled, bootstrap stubbed) in stock zsh: both variables set and the bootstrap line reached; the pre-fix A-2 reached neither and left the shell at `quote>`. |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1 / PUB-01: a full sweep of every rewritten old id in the commit map reads 0 fetchable, with `local/150-sweep.py` reusing Phase 136's request, controls and classification, counts only | VERIFIED | Regression only: `2e384461` touches one file, `docs/CLOUD-RUN-SETUP.md`; `150-SWEEP.md` unchanged. Earlier independent re-derivation stands (3,600 probed, 0 ok200, 3,600 gone, 0 errors, controls ok). |
| 2 | SC2 / PUB-02: SEED-001's preconditions re-run at the then-current HEAD and recorded as precondition 7, counts only | VERIFIED | Regression only: SEED-001 unchanged. |
| 3 | SC3 / PUB-03: tracked `.planning/`, `CLAUDE.md`, `mockup/` scanned beyond the v6.2 list; every hit has a keep/fix/untrack disposition, recorded | VERIFIED | Regression only: `150-EXPOSURE-REVIEW.md` unchanged. |
| 4 | SC4 / PUB-03: every fix/untrack applied before close; doc-links green in a clean checkout | VERIFIED | Clean worktree at `2e384461` (`git worktree add --detach`, removed after): doc-links 7 passed / 0 failed, identity-scrub 45 / 0. The two reworded comments add no path and no identifier. |
| 5 | Rule 2(b): the phase's records and the live docs it changed are correct at HEAD | FAILED (partial) | Apostrophe gap closed. In the same stock-zsh paste scenario a trailing `# comment` becomes extra arguments; real `gh` rejects them, so the A-8 block sets 9 of 10 (not `VITE_API_URL`) and lines 421 and 431 fail too, each with a printed error. See Gaps Summary. |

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
| `docs/CLOUD-RUN-SETUP.md` | secrets, migration path, A-8 set block | VERIFIED (stock-zsh trailing-comment defect) | Apostrophes gone; three phase-written `gh` lines carry a trailing comment that stock zsh passes as arguments |
| `150-REVIEW-DISPOSITION.md` | one row per finding | VERIFIED | Unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `local/150-sweep.py` | `local/136-commit-map` | sha256 check before reading ids | WIRED | Unchanged |
| `150-SWEEP.md` | `local/150/sweep-summary.txt` | verbatim copy | WIRED | Unchanged |
| `ci-cloudrun.yml` | repository secrets | `secrets.VITE_*` | WIRED | Unchanged |
| A-8 set block | A-1 preamble exports | if/else over the six names it reads | WIRED | Unchanged; six checked names equal the six referenced |

### Data-Flow Trace (Level 4)

Not applicable: no rendered dynamic data.

### Behavioral Spot-Checks

Stub `gh` on PATH logs each call; in the second row it also applies real gh's rule of at most one
positional argument for `secret set` / `variable set` (confirmed against real gh 2.93.0 offline, with an
empty config dir, no token and a nonexistent repo, so nothing could be written: "accepts at most 1
arg(s), received 8").

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| A-8 block, 4 modes, bash and stock zsh, stub ignoring extra args (the prior harness) | block piped into `bash --norc --noprofile --noediting -i` and `zsh -f -i` | both shells: set+ok 10 calls, 0 empty; other 3 modes 0 calls + message; open in all 8 | PASS (matches orchestrator) |
| A-8 block, same, stub with real gh's arg rule | same | bash: 10 calls; stock zsh: 9 calls, `VITE_API_URL` missing (`accepts at most 1 arg(s)`); other modes unchanged; open in all 8 | FAIL (new gap) |
| A-2 block, stock zsh, placeholders filled | `zsh -f -i` | both exports set, bootstrap line reached, shell open (pre-fix: neither, shell at `quote>`) | PASS |
| `gh secret list   # expect ...` (line 421) | real gh, offline, no auth | `unknown command "#" for "gh secret list"` | FAIL (same gap) |
| `README.md` 117 and `frontend/README.md` 34-36 in stock zsh (scratch dir, stub npm) | `zsh -f -i` vs `bash` | zsh: `cp: ... Not a directory`, `.env.local` not created; npm lines: `number expected` / `unknown file attribute`, npm never runs. bash: all four run | FAIL (pre-existing, same class) |
| Comment-quote scan | scan of 62 shell fences | 0 unbalanced `'`/`"`/backtick (pre-fix file: lines 64, 385) | PASS |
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
| `2e384461` diff (1 file) | - | TBD / FIXME / XXX | none | 0 added markers |
| `docs/CLOUD-RUN-SETUP.md` | 385, 421, 431 | trailing `#` comment on a `gh` command line in a paste-in block (phase-written) | Warning (rule 2(b) defect) | Stock zsh passes the comment as arguments; gh errors, the secret is not set / the list check fails |
| `README.md`, `frontend/README.md` | 117; 34-36 | same, pre-existing (Phase 39) | Warning (same class) | `cp` and the three `npm` commands do not run in stock zsh |
| `docs/CLOUD-RUN-SETUP.md` | 63-64, 123 | same, pre-existing | Info | Extra args to `export` / `echo` are harmless; commands still work |
| `docs/CLOUD-RUN-SETUP.md` | 376 | `$(gcloud projects describe ...)` inside the A-8 if-branch | Info | Pre-existing Info from the prior report, unchanged |

### Test gates

`2e384461` is docs only (no `frontend/` code, backend, workflow or script change), so the frontend and
backend gates do not apply. Script suites green in a clean worktree, above.

### Human Verification Required

None for the phase goal. Prior operator calls still stand, not gating: the two empty WIF pools are a
hygiene choice; precondition 7 is pinned to its recorded HEAD and Phase 153 decides whether to re-run the
HEAD-side counts before the flip. The four `GCP_*` values staying repository variables is a settled
operator decision, not an open item.

### Gaps Summary

The apostrophe gap is closed: `2e384461` is exactly the two reworded comments, no comment in any live
shell fence holds an unbalanced quote, the A-2 and A-8 blocks no longer open a quote in stock zsh, and
nothing regressed (one file changed; doc-links and identity-scrub green in a clean worktree).

One rule 2(b) defect remains in the same scenario, minor and loud:

1. **Trailing comments become arguments in stock zsh.** With `interactivecomments` off (zsh's default,
   and not set by macOS's `/etc/zshrc`), `#` mid-line is an ordinary word, so `cmd args   # comment`
   runs `cmd args # comment ...`. The prior check (and the orchestrator's) used a stub `gh` that ignored
   extra arguments, which hid this; real `gh` rejects them before any network call. Pasting the A-8
   block into a stock zsh with everything in place sets 9 of 10 names: `VITE_API_URL`, which CI
   requires, is not set, and `gh` prints the error. Lines 421 (`gh secret list`) and 431
   (`VITE_CARD_TEMPLATE_URL`) fail the same way. All three lines are phase-written. The same class,
   pre-existing since Phase 39, breaks `README.md` 117 (`cp`) and `frontend/README.md` 34-36 (`npm`).
   Fix (cheap prose, no test): move each trailing comment onto its own line above its command, or add one
   note that zsh users run `setopt interactivecomments` first. It edits covered files, so re-fingerprint
   or re-verify afterwards. The prior report's line "with only the line-385 apostrophe removed, the A-8
   block in stock zsh behaves exactly as in bash" was wrong for this reason; this report replaces it.

**If the operator decides stock zsh is out of scope** (the fences are labelled `bash`, and the operator's
zsh has `interactivecomments` on), carrying it needs a written reason per rule 2(b); the override would
read:

```yaml
overrides:
  - must_have: "The phase's own records and the live docs it changed say what is true at HEAD"
    reason: "Shell fences are bash; pasting into zsh without interactivecomments is out of scope"
    accepted_by: "{name}"
    accepted_at: "{ISO timestamp}"
```

---

_Verified: 2026-12-20T15:11:33Z_
_Verifier: Claude (gsd-verifier)_
