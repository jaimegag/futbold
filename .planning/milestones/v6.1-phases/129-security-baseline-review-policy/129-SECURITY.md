---
phase: "129"
slug: "security-baseline-review-policy"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-25"
---

# Phase 129 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase takes no untrusted external input and changes no application code (`git diff
<pre-phase HEAD> HEAD -- backend frontend .github` is empty). Per CLAUDE.md calibration rule 4 the
register holds realistic failure modes only, merged from the five PLAN `<threat_model>` blocks.
Evidence was re-run at HEAD on 2026-10-25, after the round-2 review fixes and UAT.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local working tree to git history | Anything committed is permanent without a rewrite | Real GCP identity values (must stay in gitignored `local/seed-001-values.txt`) |
| trivy output to the committed record | A misread or dropped finding leaves Phases 130/131 an incomplete worklist | Vulnerability findings (public) |
| local Docker store to a registry | Baseline images must never be pushed | Built app images |
| CLAUDE.md to every later session | Rule text governs how later phases handle findings | Policy prose |
| repo to out-of-repo memory | The memory mirror can drift from CLAUDE.md unseen | Policy prose |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-129-01 | Information disclosure | Any commit in this phase | high | mitigate | Value gate `local/129-value-gate.sh` clean (13 values); phase-wide check at HEAD: 0 added lines and 0 phase-directory files carry a real value (`PHASE-VALUE-CHECK: PASS`) | closed |
| T-129-02 | Tampering | Git history | medium | mitigate | `NO-REWRITE: PASS` at HEAD: pre-phase commits missing 0, tags identical, pre-phase HEAD an ancestor | closed |
| T-129-03 | Repudiation (policy drift) | CLAUDE.md rule 2 | low | mitigate | `RULE2-OK`, `GUARD-SIDE-UNCHANGED` (hunks confined to lead-in and rule 2); final wording approved in 129-UAT.md test 1 | closed |
| T-129-04 | Repudiation (silent omission) | 129-SCAN-BASELINE.md | medium | mitigate | Record check recomputes from JSON: backend-deps 59/59, frontend-lockfile 64/64 CRITICAL+HIGH rows, 0 rows lacking disposition/reason, 0 fixed-in mismatches; DEP-01/02/03 worklists PASS | closed |
| T-129-05 | Information disclosure | committed trivy JSON | low | mitigate | 0 of 4 JSON files contain a home-directory path; value gate clean | closed |
| T-129-06 | Tampering (scope creep) | backend/, frontend/, .github/ | low | mitigate | `git diff --quiet` vs pre-phase HEAD over all three trees: no change | closed |
| T-129-07 | Information disclosure | baseline images | low | mitigate | Neutral tags; every `RepoDigests` entry is the registry-less local `futbold-<name>@sha256:` form of the containerd store (deviation recorded in 129-03-SUMMARY.md:150); no push | closed |
| T-129-08 | Repudiation (silent omission) | image sections and worklist | medium | mitigate | Four-target record check (backend-image 60/60, frontend-image 1/1), three-carrier worklist PASS | closed |
| T-129-09 | Tampering (baseline drift) | base image tags | low | mitigate | Digests recorded for all four bases; layer-prefix check `true` for backend on `eclipse-temurin:21-jre-alpine` and frontend on `nginx:alpine` | closed |
| T-129-10 | Information disclosure | 129-SEED-001-ASSESSMENT.md, SUMMARYs, seed pointer | high | mitigate | Labels-only; same phase-wide value check as T-129-01, PASS at HEAD | closed |
| T-129-11 | Tampering | git history | medium | mitigate | Same no-rewrite check as T-129-02, PASS at HEAD | closed |
| T-129-12 | Repudiation (stale numbers) | Inventory counts | low | mitigate | Inventory check recomputes all 13 labels exactly (`INVENTORY ...: PASS`) | closed |
| T-129-13 | Repudiation (policy drift) | CLAUDE.md rule 2 | medium | mitigate | Bullet (a) unchanged and hunks confined (`GUARD-SIDE-UNCHANGED`); operator approval in 129-05 checkpoint and 129-UAT.md test 1 | closed |
| T-129-14 | Repudiation (mirror drift) | out-of-repo memory files | low | mitigate | Memory mirror content check green; clean-slate memory sha256 matches pin `60d9bbcf…` | closed |
| T-129-15 | Repudiation (record drift) | 129-REVIEW-FIX.md, 129-REVIEW-DISPOSITION.md | low | mitigate | REVIEW-FIX headings byte-identical to REVIEW's (7, after round 2), `status: all_fixed`, `open: 0` | closed |
| T-129-16 | Information disclosure | commits in plan 05 | low | mitigate | Value gate clean; covered by the phase-wide check (T-129-01) | closed |
| T-129-SC | Tampering | package installs | low | accept | No package installed into the project; see Accepted Risks | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-129-01 | T-129-SC | No package is installed into the project: trivy, jq, yq and docker were already present; `mvn help:effective-pom` uses the cached maven-help-plugin 3.5.1; `npm ci` in the frontend build stage installs the committed lockfile as every deploy does; git-filter-repo is only checked for | plan-time register (Plans 01–05) | 2026-10-25 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-25 | 17 | 17 | 0 | /gsd-secure-phase 129 (orchestrator, ASVS L1 short-circuit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-25
