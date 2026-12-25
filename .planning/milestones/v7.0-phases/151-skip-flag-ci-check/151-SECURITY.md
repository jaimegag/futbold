---
phase: "151"
slug: "skip-flag-ci-check"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-21"
---

# Phase 151 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

At runtime this phase takes no untrusted external input beyond repository file content. Per CLAUDE.md rule 4, the register is the short list of realistic failure modes the two plans wrote at plan time. It does not attempt full STRIDE coverage. Both SUMMARYs report no new threat flags.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| repo file to CI runner | Maven reads `backend/.mvn/maven.config` and `jvm.config` on every build, and so does the new check. Either file can come from any merged commit, including an outside contributor's once the repo is public | build arguments (integrity, not confidentiality) |
| check output to CI log | the check echoes the matched tokens into the test-backend job log | whitespace-free tokens from repo files |
| local main to origin/main | the push publishes Plan 01's commits | the owner's own commits |
| GitHub Actions to Cloud Run | a green dispatch redeploys production from the pushed tree | build artifacts |
| CI log to local disk | job logs are fetched for evidence | CI logs, which may contain GCP identity values |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-151-01 | Tampering | `backend/.mvn/{maven,jvm}.config` applied to CI's `./mvnw --batch-mode verify` | high | mitigate | `scripts/ci-check-maven-config.sh` runs as test-backend step index 1 in both workflows, with no `if:` or `continue-on-error`, and the deploy job needs test-backend. Exits 1 on any D-04 token. Suite 24/0; runner PASSED on run 50675918368 | closed |
| T-151-02 | Denial of service (fail-open) | the check itself | medium | mitigate | `set -euo pipefail`. The default directory comes from `BASH_SOURCE` (script lines 31–32), not the current directory. Exits 2 on bad usage, a missing directory, an unreadable file or a grep error (lines 40, 53, 80, 96). Cases 1 and 7, plus the stub red-check (5/19) | closed |
| T-151-03 | Spoofing | CI log workflow commands | low | mitigate | every printed line starts with `MAVEN CONFIG CHECK:` or a file path (script lines 39–110). Tokens match `[^[:space:]]*`, so no line can start with `::` | closed |
| T-151-04 | Tampering | spellings outside the D-04 shape (`-P` profile defined outside the repo, `~/.m2/settings.xml`, `--define=test=`, `-D test=`) | low | accept | rule 2(a): hardening is recorded, not built. See AR-151-01, R-151-01 and R-151-02 in 151-REVIEW-DISPOSITION.md | closed |
| T-151-05 | Tampering | `git push origin main` | medium | mitigate | fast-forward only, never forced: `4522e61d..f1033704`, and f1033704 is an ancestor of origin/main. The fetch showed no remote-only commits first. The pushed sha is saved in `local/151/pushed_sha.txt` | closed |
| T-151-06 | Spoofing (false green) | workflow_dispatch runs the remote file | medium | mitigate | dispatched only after the push. Run 50675918368 was selected by headSha `f1033704…`, which equals the pushed sha, and concluded success | closed |
| T-151-07 | Information disclosure | CI job logs fetched locally | low | mitigate | logs are under gitignored `local/151/` (`.gitignore:31`). A grep finds 0 service-account, `.run.app` or Cloud SQL identity strings in either SUMMARY | closed |
| T-151-SC | Tampering | npm/pip/cargo installs | low | accept | no package install in either plan. The check uses bash, grep and tr only. See AR-151-02 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-151-01 | T-151-04 | A skip set outside the D-04 shape (a profile in `~/.m2/settings.xml`, `--define=test=`, a split `-D test=`, `--fail-never`, `-Dmaven.test.failure.ignore=true`) needs a deliberate edit or lives outside the repo. Under rules 1 and 2(a) that is recorded rather than built. Profiles declared in `pom.xml` stay covered by failsafe-binding's POM-SKIP-PROPERTY rule | plan 151-01 threat model; review disposition R-151-01/R-151-02 | 2026-12-21 |
| AR-151-02 | T-151-SC | Neither plan installs a package, so there is no supply-chain surface | plans 151-01 and 151-02 threat models | 2026-12-21 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-21 | 8 | 8 | 0 | /gsd-secure-phase orchestrator (L1 short-circuit: register authored at plan time, ASVS 1, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-21
