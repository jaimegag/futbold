---
phase: "114"
slug: "cloud-sql-backups-in-bootstrap-setup-doc"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-04"
---

# Phase 114 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4. This phase takes no untrusted external input: it edits one
shell-script command and one runbook, and it ran no command against a live project. The register
below is the plan-time list of realistic failure modes (114-01-PLAN `<threat_model>`), not a full
STRIDE enumeration. SUMMARY Threat Flags: none.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| repo doc → operator's shell | The operator copies commands from `docs/CLOUD-RUN-SETUP.md` into a shell authenticated against the live GCP project; a wrong command changes production | gcloud commands with a `${PROJECT_ID}` placeholder (no secrets) |
| local commit → CI | `doc-links.test.sh` and `identity-scrub.test.sh` read both edited files in `test-scripts`, which gates both deploys | repo text |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-114-01 | Tampering | scripts/bootstrap-gcp.sh create command | medium | mitigate | The OPS-19 comment sits above the command (`scripts/bootstrap-gcp.sh:119-121`); create starts at `:122` as one unbroken 7-line continuation chain. Task 1 `TRACER_OK` (exact block comparison, plus `bash -n`) re-run green 2026-10-04 | closed |
| T-114-02 | Tampering | the `--backup-start-time=10:00` literal | low | mitigate | The identical literal appears in all 4 places: `bootstrap-gcp.sh:127`, `CLOUD-RUN-SETUP.md:79` (A-2 row), `:584` (manual create), `:585` (patch). `DOC_OK` exact-string checks re-run green; value matched to OPS-19 at UAT test 1 | closed |
| T-114-03 | Information disclosure | docs/CLOUD-RUN-SETUP.md expected-output excerpt | medium | mitigate | The excerpt holds only the 7 `backupConfiguration` lines; every command uses `${PROJECT_ID}`; `identity-scrub.test.sh` 45/0 in a clean worktree | closed |
| T-114-04 | Denial of service | both deploy workflows (`test-scripts`) | medium | mitigate | `CLEAN_WORKTREE_OK`: `doc-links` 6/0 and `identity-scrub` 45/0 in a `git worktree add --detach` checkout at HEAD, re-run after the `624ed061` fix | closed |
| T-114-05 | Denial of service | recoverability of futbold-db | medium | mitigate | The flag is in both creation paths (script `:127`, manual create `:584`); A-2 verify block with the `enabled: true` excerpt and empty-until-first-window note; patch row `:585` for `enabled: false`. UAT tests 1–2 passed | closed |
| T-114-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and no new dependency; the phase used bash, awk, grep and git only | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-114-01 | T-114-SC | No dependency was installed or changed; there is no supply-chain surface to mitigate | plan-time disposition (114-01-PLAN) | 2026-10-04 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-04 | 6 | 6 | 0 | secure-phase orchestrator (ASVS L1 short-circuit: plan-time register, L1 grep-depth evidence) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-04
