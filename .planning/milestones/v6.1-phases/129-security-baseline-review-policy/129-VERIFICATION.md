---
phase: 129-security-baseline-review-policy
verified: 2026-11-01T23:11:59Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .planning/milestones/v4.3-phases/84-failsafe-binding-it-quarantine/84-REVIEW.md
  - .planning/phases/129-security-baseline-review-policy/129-01-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-01-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-02-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-02-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-03-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-03-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-04-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-04-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-05-PLAN.md
  - .planning/phases/129-security-baseline-review-policy/129-05-SUMMARY.md
  - .planning/phases/129-security-baseline-review-policy/129-CONTEXT.md
  - .planning/phases/129-security-baseline-review-policy/129-REVIEW-DISPOSITION.md
  - .planning/phases/129-security-baseline-review-policy/129-REVIEW-FIX.md
  - .planning/phases/129-security-baseline-review-policy/129-REVIEW.md
  - .planning/phases/129-security-baseline-review-policy/129-SCAN-BASELINE.md
  - .planning/phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md
  - .planning/phases/129-security-baseline-review-policy/129-UAT.md
  - .planning/phases/129-security-baseline-review-policy/129-trivy-backend-deps.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-backend-image.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-frontend-image.json
  - .planning/phases/129-security-baseline-review-policy/129-trivy-frontend-lockfile.json
  - .planning/seeds/SEED-001-gcp-identity-history-scrub.md
  - CLAUDE.md
covered_digest: "v3:sha256:b0ac0668e1e468b9d6e1b32fa517a1ea2d74443825edbaff132d708ace2813f7"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: passed
  previous_score: 5/5
  staleness_cause: "CLAUDE.md, a covered file, was edited after the prior report (commit a13e28cf) by later v6.1 phases: f653d7ea and 00911f23 (132-02 close step 0 and security-scan bullet), 2561bae8 and fdf99657 (Phase 132 review fixes), 5cf6641d, 64df4db6 and 2c532d43 (133-02), and f2dc5987 (360px phone-width rule). No other covered file changed."
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 129: Security Baseline & Review Policy Verification Report

**Phase Goal:** The app's exposure is measured before anything is changed. What trivy finds in the backend and frontend dependencies and in both runtime images, and where real GCP identity values sit in HEAD and in history, are recorded and triaged into a worklist and a decision. The review policy that governs the rest of v6.1, found defects are fixed by default, is in place before the next phase's review findings arrive.
**Verified:** 2026-11-01T23:11:59Z (HEAD `25a48b4d`)
**Status:** passed
**Re-verification:** Yes. The prior report (`a13e28cf`, status passed after UAT, 5/5) read `stale` because later phases edited CLAUDE.md. This pass checks whether those edits regress anything Phase 129 verified, then regenerates the digest.

## Goal Achievement

None of the later CLAUDE.md edits touch what this phase delivered. The `### Calibration` section, from its heading through "down rather than executing it as scoped.", is byte-identical between `a13e28cf` and HEAD (81 lines, sha256 `f20ac28d…` at both revisions). So rule 2(a), rule 2(b) with its "Where (a) ends and (b) begins" dividing line, the cheap-prose bullet and rules 1/3/4/5 are exactly the text the operator approved in 129-UAT.md test 1. All eight hunks of `git diff a13e28cf HEAD -- CLAUDE.md` land outside that section: the deploy job-set sentence, the new security-scan bullet, close procedure step 0, the new "REVIEW.md `status:` is not the record" subsection, the defect-2 re-probe paragraph and the 360px UI rule. Every other covered file (the phase dir, SEED-001, archived 84-REVIEW.md) is unchanged since `a13e28cf`.

Two of the new passages cite this phase or rule 2. I read both against the phase's artifacts, and neither contradicts them:

- The security-scan bullet and step 0 route a FOUND finding to "fix the finding, or triage it not-affected into `.trivyignore.yaml` with a reason, rule 2(b)". That follows (b): fix by default, and a carry needs a written reason. It also uses the same fix / not-affected-with-reason vocabulary that 129-SCAN-BASELINE.md set up.
- The REVIEW.md-status note says Phase 129's REVIEW.md still reads `issues_found`, and that where a phase has both a disposition and a REVIEW-FIX, the disposition wins. Both claims hold. 129-REVIEW.md frontmatter reads `status: issues_found`. 129-REVIEW-DISPOSITION.md has 7 rows, all `fixed`. 129-REVIEW-FIX.md reads `fixed: 7`, `skipped: 0`, `status: all_fixed`. The two records agree, so the precedence rule changes nothing here.

### Observable Truths (ROADMAP success criteria)

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | Scan record covers all four targets, names tool version and scan date, and gives severity, package, installed and fixed-in version per finding (SEC-01) | VERIFIED (regression check) | `git diff --stat a13e28cf HEAD` over the phase directory is empty, so 129-SCAN-BASELINE.md and the four trivy JSONs are byte-identical to what the prior report recomputed (trivy 0.76.1; unique counts 125/163/126/1 matching the record's Findings lines) |
| 2 | Every finding triaged (fix naming DEP-0N, not-affected with a reason, or no-fix-upstream) into a worklist for Phases 130/131 (SEC-01) | VERIFIED (regression check) | Bytes unchanged. Advisory-scope correctness of the not-affected rows was resolved by the operator in 129-UAT.md test 2 (pass; five advisories fetched, each limited to the feature its row names) |
| 3 | Every SEED-001 GCP identity value inventoried in HEAD and history, per value and per path, with reproducible commands (SEC-04) | VERIFIED (regression check) | 129-SEED-001-ASSESSMENT.md and the seed file are unchanged since `a13e28cf`. Labels-only check over the later edits: 0 of the 13 values appear in the lines `git diff a13e28cf HEAD -- CLAUDE.md` adds, or anywhere in CLAUDE.md at HEAD. `bash local/129-value-gate.sh`: `VALUE-GATE: clean (13 values checked)` (the gate only covers pending changes, and the tree is clean, hence the separate check over the added lines) |
| 4 | Scrub options compared on cost and reversibility, written go/no-go, no history rewritten (SEC-04) | VERIFIED (regression check) | Decision line unchanged (`NO-GO`). No-rewrite re-run at HEAD `25a48b4d`: 0 revs from `local/129-pre-phase/revs.txt` missing from `git rev-list --all`. `git show-ref --tags` is byte-identical to `local/129-pre-phase/tags.txt`. Pre-phase `c7757edc` is an ancestor of HEAD |
| 5 | CLAUDE.md rule 2 reads in two parts: the one-round limit still bounds new guards and hardening, found defects are fixed by default with a written reason to carry one, and the prose-fix and named-residuals wording do not contradict it (DOC-32) | VERIFIED | The Calibration section is byte-identical to `a13e28cf`, where the prior report verified this truth and walked the operator-approved routing table (84-REVIEW.md WR-03 → (a); 84-REVIEW-GAPS.md IN-02 → (a); WR-04 second half → (b); wording gap → (b) cheap-prose; post-close defect → (b) via `/gsd-quick` or a new phase), and the UAT approved its wording (test 1, pass). Phrases present at HEAD: "fixed in the current plan by default" (line 39), "Where (a) ends and (b) begins:" (line 46), "hardening under (a), not a defect under (b)" (line 49), the application-controls sentence (line 50), "A docs-only fix needs no test" (line 57), "simplest case of (b)" (line 62), NAMED RESIDUALS (lines 37, 61). The new text elsewhere in CLAUDE.md does not restate or contradict rule 2 |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Plan-level must-haves (129-05) and prohibitions: regression check

| Item | Status | Evidence |
|---|---|---|
| (a) unchanged; rule 2 hunks only in the lead-in and item 2; rules 1, 3, 4, 5 unchanged | VERIFIED | The Calibration section is identical from `a13e28cf` to HEAD, so the prior diff against `62a1f930` still holds |
| Memory mirror agrees; `feedback-milestone-clean-slate.md` untouched | VERIFIED (out of repo) | `feedback-test-guard-calibration.md` mtime is 2026-10-25 13:26 (before `a13e28cf`) and it still holds "misses another spelling, route or shape". The MEMORY.md index line still reads "(test-guard-miss findings included)". `feedback-milestone-clean-slate.md` mtime is 2026-10-24 18:45, before the phase |
| Disposition all fixed; REVIEW-FIX reconciles | VERIFIED | 7/7 `fixed`; REVIEW-FIX `all_fixed`, 7/0. Consistent with CLAUDE.md's new REVIEW.md-status note |
| MUST NOT commit a real GCP identity value | verified | 0 hits (Truth 3) |
| MUST NOT rewrite history | verified | Truth 4 |
| MUST NOT fix a finding / touch backend, frontend, scripts, .github, docs during the phase | verified | `git diff --stat c7757edc a13e28cf -- backend frontend scripts .github docs` is empty. Later phases' changes there are their own scope |
| MUST NOT measure GitHub-side surfaces (04), judgment tier | verified (human-resolved) | The prior report flagged this one as unverified-prohibition. 129-UAT.md test 3 resolved it: pass, the operator confirmed no `gh` reads. Nothing since reopens it |
| Other prohibitions (no guard for rule 2, no secret/misconfig scanners, SEED-001 status unchanged, no hand-edit of REQUIREMENTS/ROADMAP/REVIEW.md) | verified | Covered artifacts unchanged since `a13e28cf`; the prior evidence stands |

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `CLAUDE.md` | Rule 2 in two parts with the dividing line | VERIFIED | Calibration section byte-identical to the UAT-approved text. Read verbatim every session (wired) |
| `129-SCAN-BASELINE.md`, 4× `129-trivy-*.json` | Baseline and worklist | VERIFIED | Unchanged |
| `129-SEED-001-ASSESSMENT.md`, SEED-001 pointer | Inventory, options, decision | VERIFIED | Unchanged; seed still live under `.planning/seeds/` (dormant, correct per the archive policy) |
| `129-REVIEW-FIX.md`, `129-REVIEW-DISPOSITION.md` | Fix records, `open: 0` | VERIFIED | Unchanged; 7/7 fixed |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| CLAUDE.md rule 2(b) | memory `feedback-test-guard-calibration.md` | restated dividing line | WIRED | Phrase present in both; neither changed |
| 129-SCAN-BASELINE.md | Phases 130/131/132 | `## Worklist` DEP-01/02/03 | WIRED | Unchanged. CLAUDE.md's security-scan bullet now reuses the same triage vocabulary |
| 129-SEED-001-ASSESSMENT.md | Phase 133 | `**Decision:**` line | WIRED | Unchanged |
| 129 plans' `requirements` | REQUIREMENTS.md | `phase.complete 129` | WIRED | SEC-01, SEC-04, DOC-32 all `[x]` / `Complete` |

### Data-Flow Trace (Level 4)

Not applicable. The phase delivers documents and committed tool output, and nothing in it renders dynamic data.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Calibration section unchanged since the prior verification | awk-extract `### Calibration` → "down rather than…" at `a13e28cf` and HEAD, `cmp` | identical, sha256 `f20ac28d…` both | PASS |
| Other covered files unchanged | `git diff --stat a13e28cf HEAD -- <phase dir, SEED-001, 84-REVIEW.md>` | empty | PASS |
| No identity value in later CLAUDE.md edits | `grep -ciFf` (13 needles) over the lines `git diff a13e28cf HEAD -- CLAUDE.md` adds, and over CLAUDE.md | 0 and 0 | PASS |
| Value gate | `bash local/129-value-gate.sh` | `VALUE-GATE: clean (13 values checked)` | PASS |
| No-rewrite invariant | `comm` on revs, `cmp` on show-ref tags, `merge-base --is-ancestor c7757edc HEAD` | 0 missing; identical; ancestor | PASS |
| Doc-links and archive policy at HEAD | orchestrator regression gate logs (2026-11-01) | `=== DOC-LINKS PASSED ===`, `=== ARCHIVE-POLICY PASSED ===` | PASS |

Full suites were not re-run here, by instruction. The orchestrator's HEAD gate (2026-11-01) recorded `mvn -B verify` BUILD SUCCESS (119 IT tests, 0 failures/skips), vitest 53 files / 675 tests passed, lint and build OK, and all 13 `scripts/__tests__/*.test.sh` suites passed. The logs are under `/private/tmp/claude-501/-Users-jaime-workspace-futbold/e985b9e8-8e17-4ef3-bfe7-36d7e6624a71/scratchpad/regress/`. The phase itself changed no code.

### Probe Execution

No `scripts/*/tests/probe-*.sh` is declared or implied. The phase-specific runnable check is the untracked value gate. It ran above and passed.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| SEC-01 | 129-02, 129-03 | Baseline trivy scan of four targets, every finding triaged | SATISFIED | SC1, SC2; REQUIREMENTS.md `Complete` |
| SEC-04 | 129-01, 129-04 | SEED-001 inventory, options, go/no-go, no rewrite | SATISFIED | SC3, SC4; REQUIREMENTS.md `Complete` |
| DOC-32 | 129-01, 129-05 | Rule 2 split; round limit bounds guards and hardening; found defects fixed by default, with a written reason to carry | SATISFIED | SC5; REQUIREMENTS.md `Complete` |

No orphaned requirements. REQUIREMENTS.md maps exactly SEC-01, SEC-04 and DOC-32 to Phase 129, and plan frontmatter claims all three.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| CLAUDE.md (later edits) | — | No TBD/FIXME/XXX introduced in the hunks since `a13e28cf` | — | — |
| CLAUDE.md security-scan bullet and close step 0 | "triage it not-affected … with a reason, rule 2(b)" | A not-affected finding is not strictly a "defect carried forward", which is what (b)'s written-reason clause covers. The citation reads as "(b) governs this, and a reason is required", which is consistent | Info | Reading note only. Not a contradiction of DOC-32, and not this phase's text |

### Human Verification Required

None. The prior report's three items (final rule 2 wording, advisory scope of not-affected rows, no GitHub-side reads in Plan 04) were all resolved `pass` in 129-UAT.md (status complete, 3/3). The later edits reopen none of them: the rule 2 text is byte-identical to what UAT approved, and the scan and assessment artifacts are unchanged.

### Gaps Summary

None. The staleness came only from CLAUDE.md edits outside the Calibration section. The DOC-32 text is byte-identical to the UAT-approved version, and the two new passages that cite rule 2 or Phase 129 are consistent with it and with the phase's records. The SEC-01 and SEC-04 artifacts are unchanged, and their invariants (no identity value committed, no history rewritten) re-checked green at HEAD. The digest is regenerated over the same evidence set plus 129-UAT.md.

---

_Verified: 2026-11-01T23:11:59Z_
_Verifier: Claude (gsd-verifier)_
