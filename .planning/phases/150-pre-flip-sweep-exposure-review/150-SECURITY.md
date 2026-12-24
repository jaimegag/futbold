---
phase: "150"
slug: "pre-flip-sweep-exposure-review"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-24"
---

# Phase 150 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Evidence phase, run while the repository was private: read-only requests to GitHub and GCP, a
> counts-only scan of the operator's own tree, and moving four branding values from variables to
> secrets. It took no untrusted input. Per CLAUDE.md calibration rule 4, the register lists the
> realistic failure modes from the five plans' `<threat_model>` blocks. Written after execution at the
> v7.0 milestone audit's request (State B). Evidence comes from the 2026-12-24 re-run in
> `150-VALIDATION.md` unless a row says otherwise. This file holds no value, id or hostname.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local tool to GitHub API | read-only `gh api` GETs with the operator's token, classified by status | HTTP status codes only |
| local session to GCP | read-only `describe`, `list` and `get-iam-policy` with the operator's credentials | IAM and resource metadata, kept in `local/150/` |
| local/ to tracked tree | value lists, hit rows, raw sweep rows and trivy JSON stay in gitignored `local/150/` | count lines and labels only cross |
| repository variables and secrets to run logs | variables print in clear and secrets as `***`; logs went public with the repository | branding values (moved to secrets) |
| tracked tree to public (Phase 153) | whatever HEAD held at the flip was published | the whole tracked tree |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-150-01 | Information disclosure | 150-SWEEP.md, commit message | high | mitigate | Record copies the SWEEP lines verbatim (150-01 T2a green). The hex/GitHub-URL gate over 150-SWEEP.md finds 0 (T2c green) | closed |
| T-150-02 | Repudiation | sweep counts | high | mitigate | `local/150-sweep.py` runs controls and a rate check before each pass. The recorded line reads `controls=ok errors=0`, and probed equals the rewritten-id count and the sum of classes (T1a, T1b green) | closed |
| T-150-03 | Information disclosure | 150-EXPOSURE-REVIEW.md, commit messages, SUMMARY | high | mitigate | Scan's self-leak check is present in `local/150-scan.py`. The record copies the SCAN lines verbatim (150-02 T3c green). Post-fix and post-record summaries are kept | closed |
| T-150-04 | Tampering | archived planning docs, GSD-parsed tables | medium | mitigate | Only matched spans were replaced. `--check-dispositions` is green after `d2fe2bcf`, `archive-policy.test.sh` 11/0, and `doc-links` 7/0 in a clean worktree | closed |
| T-150-05 | Information disclosure | minors' names, credentials at HEAD | high | mitigate | `SCAN-ESCALATE: minor_names=0 credentials=0` in the scan summary and the record (150-02 T1c, T3c green) | closed |
| T-150-06 | Information disclosure | VITE values read from variables | high | mitigate | The only file holding the values, `local/150/vite-values.txt`, is mode 600. Logcheck output is counts only. No `vars.VITE_` is left in the workflow or setup docs (150-03 T1b, T2b green) | closed |
| T-150-07 | Denial of service | deploy job after the edit | medium | mitigate | `failsafe-binding` 31/0, `ci-wiring` 41/0, `ci-verify-backend-origin` 29/0, `identity-scrub` 45/0. The proof run's record reads success (150-04 T1b green) | closed |
| T-150-08 | Information disclosure | Cloud Run hosts in public logs | high | mitigate | The pre-scan found hits in the pre-edit log. `ci-cloudrun.yml` now masks them (an `::add-mask::` step), and the proof log re-check reads `LOGCHECK-V62 NAME=0 TEAM=0 GCP=0` (150-04 T1a green) | closed |
| T-150-09 | Information disclosure | the surviving proof run's log | high | mitigate | Proof log: V62 0/0/0, `LOGCHECK-TRIVY findings=0`, no clear VITE line, positive control fired, `***` observed (150-04 T1a, T1b green). Phase 153-01 later deleted this run too | closed |
| T-150-10 | Repudiation | deleted run history | medium | mitigate | Operator approved at 150-04 Task 2. `github-counts.txt` records before, deleted and after counts (121 deleted, 0 failed, 1 proof run kept) | closed |
| T-150-11 | Tampering | GCP project state | high | mitigate | 150-05's tasks name only `describe`, `get-iam-policy` and list-type verbs. No create, update, delete or set verb appears | closed |
| T-150-12 | Information disclosure | SEED-001 entry, commit message | high | mitigate | The hex/URL/address gate finds 0 matches inside the precondition 7 section. The two 12-digit matches elsewhere in the file are the `000000000000` placeholder in "What is actually exposed". The record carries counts and PASS lines (150-05 T2a, T2b green) | closed |
| T-150-SC | Tampering | npm/pip/cargo installs | high | accept | No plan installs a package (AR-150-01) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**Found while auditing, fixed (rule 2(b)).** T-150-04 / PUB-03: a scratch session path written into
`.planning/milestones/quick/261222-vnw-SUMMARY.md` after the Phase 150 fix made category 1 read
`residual=1` at HEAD. It was fixed in `d2fe2bcf` (HEAD only, per D-06). The old wording stays in public
history. It names the local user id and a session folder, nothing from the team. See `150-VALIDATION.md`.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-150-01 | T-150-SC | No plan installs a package, so there is no supply-chain surface | plan-time disposition (150-01..05-PLAN) | 2026-12-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-24 | 13 | 13 | 0 | /gsd-secure-phase 150 (orchestrator, L1; auditor skipped per short-circuit: register authored at plan time, ASVS 1, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-24
