---
phase: "135"
slug: "history-rewrite-reference-repoint"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-14"
---

# Phase 135 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Written retroactively at the v6.2 audit (2026-11-14) from the plan-time registers of plans 01–05. No
untrusted external input (calibration rule 4): the register covers realistic failure modes of the history
rewrite and the SHA repoint. Privacy rule observed: labels, counts and paths only.

Evidence is the recorded result in `135-MEASUREMENT.md`, the SUMMARYs and `135-VERIFICATION.md`, plus
read-only checks the auditor re-ran (tool code under `local/135-*.py`, blob equality since `a720573c`,
15 image blobs reachable, a fresh-clone doc-links 6/0 and archive-policy 11/0). The backup and
`.git/filter-repo` were deleted in Phase 136 plan 04 by design, so the restore proof rests on the record.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| `local/` (real values) → tracked files and agent output | values must never cross it | names, team forms, GCP identity values |
| Homebrew → this machine | `git-filter-repo` installed and run with repo write access | third-party code |
| local repository → backup | the only undo path until Phase 136 | full pre-rewrite history |
| commit-map → tracked docs | a wrong lookup silently points a citation at the wrong commit | SHA citations |
| rewritten local history → Phase 136 publish | anything left here is published | every blob and message |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-135-01 | Information disclosure | missed or half-replaced GCP value | high | mitigate | `local/135-gen.py` longest-first sort and no-real-value-in-fake assertion; `local/135-predict.py` exits non-zero unless transformed HEAD reads 0 (`135-MEASUREMENT.md:123`, 185-194) | closed |
| T-135-02 | Information disclosure | value printed into agent output or the record | high | mitigate | every tool emits through the SELF-LEAK scan and catches tracebacks; value gate clean before/after each commit; `--where` on the record empty (`135-MEASUREMENT.md:321-322`) | closed |
| AR-135-01 | Information disclosure | research-session debug print in one subagent's tool output | low | accept | see Accepted Risks Log | closed |
| T-135-SC | Tampering | npm/pip/cargo/brew installs (plans 01, 03, 04, 05) | low | accept | see Accepted Risks Log | closed |
| T-135-03 | Denial of service | backup not restorable or deleted before Phase 136 | high | mitigate | `RESTORE-PROOF: ok refs=67 heads=22 tags=43 commits=3710` (`135-MEASUREMENT.md:144-147`); mode 700; deleted only in 136-04 after operator `go` | closed |
| T-135-04 | Denial of service | work lost to filter-repo `reset --hard`, or a stale `.git/filter-repo` | medium | mitigate | clean-tree and absent-`.git/filter-repo` assertions before the single run (`135-02-SUMMARY.md:59-61`) | closed |
| T-135-05 | Tampering | deploy file, lockfile or binary changed by text replacement | high | mitigate | `local/135-file-info-callback.py` skips binaries, lockfile `integrity` lines and gitlinks; HEAD tree equals the prediction, 0 paths outside `.planning/` changed (`135-MEASUREMENT.md:175-181`) | closed |
| T-135-06 | Information disclosure | origin URL from filter-repo's NOTICE in the record | medium | mitigate | verify asserted absence (`135-02-SUMMARY.md:125-126`); 0 tracked files hold the URL | closed |
| T-135-07 | Tampering | partial history reaches GitHub before Phase 136 | high | mitigate | origin removed, no push, `git remote` empty (`135-MEASUREMENT.md:373`); first push was 136-01 under approval | closed |
| T-135-SC (02) | Tampering | `brew install git-filter-repo` | high | mitigate | blocking-human checkpoint showed tap/version/homepage/bottle; operator `go`; `ANCHORS: ok` re-read (`135-MEASUREMENT.md:150-155`) | closed |
| T-135-08 | Information disclosure | a missed spelling survives in a blob, message or tag message | high | mitigate | all-scope ten-run 30/30 zero (`135-MEASUREMENT.md:183-196`, 332-342); later all-objects 42/42 zero (`136-MEASUREMENT.md:245-252`) | closed |
| T-135-09 | Information disclosure | a real image left in history | high | mitigate | 15 image blobs exported and judged, operator `approve — all synthetic or diagram` (`135-MEASUREMENT.md:238-262`); 15 reachable now | closed |
| T-135-10 | Tampering | dangling or wrong SHA repoint, or a non-commit hex edited | medium | mitigate | unique-prefix lookup, byte-proof `--verify-commit`, `stale_old=0`, `REPOINT-RESIDUAL occurrences=0` (`135-MEASUREMENT.md:270-295`) | closed |
| T-135-11 | Repudiation | a report re-fingerprinted though its change was not a pure repoint | medium | mitigate | only the 134 report eligible, fingerprinted via `verification.fingerprint` (`135-MEASUREMENT.md:301-311`); 42 other digests byte-identical | closed |
| T-135-12 | Information disclosure | a value reaching a repointed file, the record or a message | high | mitigate | hex-token-only swap; value gate before/after the three repoint commits (`135-04-SUMMARY.md:211`) | closed |
| T-135-13 | Tampering | seed move breaks a citation, or the two seeds rows collapse | low | mitigate | worktree rehearsal `seeds-rows=2` (`135-MEASUREMENT.md:325-328`); move and repoint in one commit `77d7266d`; clean-clone doc-links 6/0 | closed |
| T-135-14 | Information disclosure | a value in the resolved seed record or a message | high | mitigate | labels-only `resolved:` note; `--where` empty; value gate clean (`135-MEASUREMENT.md:320-322`) | closed |
| T-135-15 | Tampering | anything reaches GitHub before Phase 136 | high | mitigate | no remote, no push, refs `main` + 43 tags (`135-MEASUREMENT.md:373`); all 135 commits precede the 2026-11-12 push | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-135-01 | AR-135-01 | a research-session debugging print exposed `LABEL=value` lines of the identity-values file in one subagent's tool output only; nothing reached a tracked file, the scratchpad, a document or any git object (ten-value scans 0 in every scope); the plan's tools never print that file | plan 135-01 (operator-approved plan) | 2026-11-08 |
| AR-135-02 | T-135-SC | plans 01, 03, 04 and 05 install no package (`tech-stack.added: []` in each SUMMARY); the one install is mitigated under T-135-SC (02) | plans 135-01..05 | 2026-11-08 |

*Accepted risks do not resurface in future audit runs.*

Residuals accepted by decision elsewhere, not part of this register: the 3 kept GCP labels (D-01, SEC-05),
`TEAM_ABBR` inside lockfile `integrity` strings and binary blobs (AR-134-01, D-10), and the GitHub-side
exposure of old SHAs (Phase 136, T-136-08, OPS-28).

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-14 | 18 | 18 | 0 | gsd-security-auditor (retroactive, at the v6.2 milestone audit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-14
