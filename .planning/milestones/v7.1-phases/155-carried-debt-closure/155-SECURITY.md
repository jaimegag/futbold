---
phase: "155"
slug: "carried-debt-closure"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-27"
---

# Phase 155 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase changes a CI check, image build files and records. It adds no application input, so per CLAUDE.md rule 4 the register is the short list the plans wrote at plan time. No SUMMARY reports a new threat flag.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| merged change to CI's Maven build | flags in `backend/.mvn/` apply to every build | command-line flags |
| public registries to the image build | base images, Alpine packages, Maven and dependencies come from the network | packages |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-155-01 | Tampering | `backend/.mvn/` flags that skip tests or hide failures | medium | mitigate | `PATTERN` in `scripts/ci-check-maven-config.sh` over the file read as one line; suite cases 10 and 11 | closed |
| T-155-02 | Tampering | `check_file`: a read or search error taken as clean | medium | mitigate | `tr` and `grep` statuses are handled apart, and anything but 0 or 1 exits 2; probed by hand in 155-01, with no suite case | closed |
| T-155-03 | Denial of service | a harmless flag blocks every deploy | low | mitigate | case 12 pins `-Dfoo.latest=1` and `-Dfoo-fn=1` | closed |
| T-155-04 | Tampering | a spelling the pattern does not know | low | accept | AR-155-01 | closed |
| T-155-05 | Tampering | `apk upgrade` lines dropping a package the base still ships vulnerable | medium | mitigate | the amd64 bases were read before each edit, and the scan of both images passed after it | closed |
| T-155-06 | Repudiation | comments or PROJECT.md claiming a state nobody checked | low | mitigate | version tables in the 155-02 and 155-03 SUMMARYs; PROJECT.md was edited after 155-01's cases passed | closed |
| T-155-07 | Denial of service | a Maven Central outage fails the image build | low | accept | AR-155-02 | closed |
| T-155-SC | Tampering | npm / pip / cargo installs | low | accept | AR-155-03 | closed |

*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-155-01 | T-155-04 | One approved round; review of a change to `backend/.mvn/` is the remaining control | 155-CONTEXT.md D-06 | 2026-12-27 |
| AR-155-02 | T-155-07 | The same build fetches every dependency from Central, so removing the Maven download would not help | 155-CONTEXT.md D-12 (DOC-40) | 2026-12-27 |
| AR-155-03 | T-155-SC | No plan installs a package | plans 155-01 and 155-02 threat models | 2026-12-27 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-27 | 8 | 8 | 0 | /gsd-secure-phase steps run by the phase orchestrator (L1 short-circuit: register authored at plan time, ASVS 1, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-27
