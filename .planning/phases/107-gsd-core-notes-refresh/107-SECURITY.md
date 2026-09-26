---
phase: "107"
slug: "gsd-core-notes-refresh"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-26"
---

# Phase 107 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Sized per CLAUDE.md calibration rule 4. This docs-only phase takes no untrusted external input, has
no authentication surface and installs no packages. The register below is the realistic-failure
register both plans authored at plan time (107-01: T-107-01..08, 107-02: T-107-09..13), not a STRIDE
enumeration. Neither SUMMARY carries a `## Threat Flags` section.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| installed toolchain → repo documentation | Claims cross from `~/.claude/gsd-core/` (outside the repo) into CLAUDE.md | Tool-behavior claims. Integrity only, nothing sensitive |
| probe worktree → live tree | A state-writing verb (107-01 Task 1) runs in a checkout that shares the live `.git` | Planning-state writes (ROADMAP, STATE, REQUIREMENTS) |
| CLAUDE.md → deploy gate | CLAUDE.md is in doc-links' scan set, and `test-scripts` gates both deploys | Repo-relative path citations |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-107-01 | Tampering (live planning state) | 107-01 Task 1 phase.complete probe | high | mitigate | The probe ran only in a detached throwaway worktree, with the live baseline quoted first (107-01-SUMMARY "Task 1 — C3 behavioral probe"). `git log -S` shows the live Phase 107 ROADMAP row first flipped in `bfc0a9d6`, the legitimate close after UAT. The one early DOC-18 flip (`1342146d`) came from the executor's plan-completion step, not the probe, and was reverted in `e501d977`. Only the main worktree is registered | closed |
| T-107-02 | Repudiation (unbacked claim) | CLAUDE.md verdict edits | high | mitigate | 107-01-SUMMARY carries ledger rows for C1–C6 (C3 in Task 1, C1/C2/C4–C6 in the "Ledger — remaining claims" section), each with a verbatim installed-tree anchor | closed |
| T-107-03 | Tampering (false "fixed" signal) | all probes | medium | mitigate | Ledger anchors are pinned to installed-tree paths (`workflows/*.md`, `bin/lib/*.cjs`) and quoted verbatim. No changelog or tracker is cited as evidence | closed |
| T-107-04 | Repudiation (overclaim softened, not deleted) | CLAUDE.md prose | medium | mitigate | `grep -c "Not re-checked against the installed 1.14.0" CLAUDE.md` returns 0 | closed |
| T-107-05 | Denial of service (deploy gate) | CLAUDE.md citations | medium | mitigate | `doc-links.test.sh` gave 6 passed / 0 failed in a clean detached worktree at `1a57eeed` (2026-09-26, after the final CLAUDE.md edit) | closed |
| T-107-06 | Tampering (dropped deletion) | todo move commit | medium | mitigate | `git ls-files` shows the todo only under `.planning/todos/completed/`, and the pending path is untracked. The dropped status rewrite was caught and fixed in `fb96cc45` | closed |
| T-107-07 | Tampering (repo pollution) | probe snapshots, worktrees | low | mitigate | `git worktree list` shows main only. There is no repo-root `scratchpad/`, and `git status` is clean | closed |
| T-107-08 | Repudiation (dangling cross-reference) | GSD-section pointer sentences | low | mitigate | 107-01-SUMMARY records the cross-reference sweep ("the wall above" references still resolve, since C2 holds) | closed |
| T-107-09 | Repudiation (inaccurate doc claim re-introduced) | WR-01/WR-04/IN-02 rewrites | medium | mitigate | 107-02-SUMMARY has a gap table quoting a source re-check command and a verbatim anchor per edit. The one residual inaccuracy it left (the WR-01 "only … interactive path" clause) was caught by 107-REVIEW and corrected in UAT (`1a57eeed`) | closed |
| T-107-10 | Denial of service (deploy gate) | new `107-01-SUMMARY.md` citation | medium | mitigate | Same clean-worktree doc-links run as T-107-05. The milestone-close repoint is covered by the CLAUDE.md archive-policy close procedure, step 1 | closed |
| T-107-11 | Tampering (live planning state) | any gsd-tools invocation in 107-02 | low | mitigate | `git log -S` confirms the Phase 107 ROADMAP row stayed unchecked until `bfc0a9d6` | closed |
| T-107-12 | Repudiation (hand-written digest / record rewrite) | 107-VERIFICATION.md, 107-01-* | low | mitigate | The `covered_digest` was recomputed with `gsd_run query verification.fingerprint` (2026-09-26), never written by hand | closed |
| T-107-13 | Tampering (repo pollution) | captured output, check worktrees | low | mitigate | Same evidence as T-107-07. This audit's own worktree was created under the session scratchpad and removed | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

No accepted risks.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-26 | 13 | 13 | 0 | /gsd-secure-phase (orchestrator, L1 grep-depth; auditor skipped per short-circuit: register authored at plan time, ASVS 1) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-26
