---
phase: "132"
slug: "pre-deploy-scan-gate-close-step"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-29"
---

# Phase 132 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase takes no untrusted runtime input (calibration rule 4). The register is the plans' own
short list of realistic failure modes: a tampered download, a gate that reads green without
verifying anything, a close that skips the scan, and one dispatched deploy.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| GitHub release asset → runner / laptop | The trivy tarball the script downloads and executes | Executable binary (integrity-critical) |
| OCI registries → trivy cache | Vulnerability DB and Java DB fetched on every run | Public vulnerability data |
| Maven Central → `~/.m2` | Parent and BOM POMs the pom analyzer needs | Public build metadata |
| Docker Hub → image build | Floating base images pulled by the scan job's own builds | Public images |
| CLAUDE.md → the next milestone close | The procedure a future session follows verbatim | Process text |
| local main → origin → Cloud Run | The push and dispatch that redeploy both services | Source tree, deploy trigger |
| GitHub Actions logs → this repo | The scan job's log quoted into the SUMMARY | CI log text (may carry identity values) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-132-01 | Tampering | trivy tarball download | high | mitigate | `scripts/security-scan.sh:47` pins `TRIVY_VERSION`; lines 120-127 compute sha256 and end COULD NOT RUN on mismatch before extraction; no third-party Action, no PATH binary | closed |
| T-132-02 | Spoofing (of assurance) | gate verdict | high | mitigate | Explicit exit map at `security-scan.sh:189-204` (0 clean, 10 FOUND via `--exit-code 10`, anything else scanner error — WR-01 superseded the plan's "2 found"); ERR/EXIT traps at lines 83-85; fresh `mktemp -d` cache per run (lines 104-105); error-beats-FOUND precedence at 218-223; red-check logs `local/132/132-01-redcheck-{cnr,found,green}.log` | closed |
| T-132-03 | Spoofing (of assurance) | pom target on a cold runner | medium | mitigate | `mvn dependency:resolve` before any scan, failure ends COULD NOT RUN (`security-scan.sh:147-148`); `cache: maven` in the scan job (`ci-cloudrun.yml:131`); 180 pom packages recorded (132-01-SUMMARY) | closed |
| T-132-04 | Tampering | `.trivyignore.yaml` entries | medium | mitigate | Every entry is CVE id + version-pinned purl + statement, no expiry; removing an entry reds the gate (132-01-SUMMARY:90); per-close re-review written into CLAUDE.md close step 0 | closed |
| T-132-05 | Tampering | failsafe-binding corpus | low | mitigate | Records `wf-deploy-drops-test-backend` and `healthy-wf-needs-reordered` re-anchored in the workflow-edit commit; suite 31 passed / 0 failed (132-01-SUMMARY:137) and `test-scripts=success` on the runner | closed |
| T-132-06 | Tampering | floating base republished between scan build and deploy build | low | accept | Accepted gap (D-06); see Accepted Risks Log | closed |
| T-132-07 | Denial of service | Docker Hub / Maven Central rate limit in the scan job | low | accept | Reads COULD NOT RUN, never green; no retry by design; see Accepted Risks Log | closed |
| T-132-SC-01 | Tampering | package installs (132-01) | high | mitigate | No npm/pip/cargo install in the plan; only external binary is the digest-pinned trivy tarball (T-132-01) | closed |
| T-132-08 | Repudiation | milestone close skipping the scan | medium | mitigate | CLAUDE.md Close procedure step 0 sits ahead of every archive step and says a red scan blocks the close; `.planning/MILESTONES.md:3` requires one `**Security posture:**` line per entry from v6.1 on | closed |
| T-132-09 | Tampering | close-procedure citations by step number | low | mitigate | Added as step 0, steps 1-7 keep numbers and text; archive-policy suite 11 passed / 0 failed (132-02-SUMMARY:51) | closed |
| T-132-10 | Denial of service | dead citation blocking both deploys | low | mitigate | Only `scripts/security-scan.sh` cited; doc-links 6/0 in a clean worktree of `cfbd2184` (132-02-SUMMARY:50) | closed |
| T-132-SC-02 | Tampering | package installs (132-02) | low | accept | Documentation only; no package installed or added | closed |
| T-132-11 | Spoofing (provenance) | a verified run that is not the pushed tree | low | mitigate | `pushed_sha` recorded in 132-03-SUMMARY:39; runs 40947481551 and 40950956351 selected by `headSha` equal to the pushed sha | closed |
| T-132-12 | Denial of service | redeploy failing to start a service | low | mitigate | Both runs `deploy=success` (revisions ready); backend/ and frontend/ unchanged since Phase 131's deploy | closed |
| T-132-13 | Information disclosure | GCP identity values in fetched logs | medium | mitigate | Only the security-scan job log fetched, kept under gitignored `local/132/` (`git check-ignore` confirms); `bash local/129-value-gate.sh` exits 0 (re-run 2026-10-29) | closed |
| T-132-14 | Denial of service | accidental Railway dispatch | low | mitigate | Only `ci-cloudrun.yml` dispatched; 132-03-SUMMARY:48,55 record no Railway run for either sha | closed |
| T-132-SC-03 | Tampering | package installs (132-03) | low | accept | No package installed or added; runner's trivy download pinned by T-132-01 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

The three plans each carried a row with the id `T-132-SC`. They are numbered `-01` to `-03` here, in plan order, so each id is unique.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-132-01 | T-132-06 | The scan build and the deploy build run minutes apart, so a base image republished in between goes unscanned for one deploy. Revisit only if base drift ever bites (CONTEXT deferred idea, D-06). | plan 132-01 (operator-approved CONTEXT D-06) | 2026-10-29 |
| AR-132-02 | T-132-07 | A rate limit reads COULD NOT RUN in words, never green. There is deliberately no retry: re-dispatch once the limit clears (A5). | plan 132-01 | 2026-10-29 |
| AR-132-03 | T-132-SC-02 | Documentation-only plan; nothing installed. | plan 132-02 | 2026-10-29 |
| AR-132-04 | T-132-SC-03 | No package installed or added; trivy pin covered by T-132-01. | plan 132-03 | 2026-10-29 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-29 | 17 | 17 | 0 | /gsd-secure-phase (orchestrator, ASVS L1 short-circuit: register authored at plan time, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-29
