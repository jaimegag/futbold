---
phase: 65
slug: always-warm-cost-measurement
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-12
---

# Phase 65 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| user → doc | Four numeric/date strings the user reads from GCP billing are transcribed into a Markdown file. No execution, no persistence beyond the doc, no downstream consumer parses these values. | Aggregate monthly cloud-cost figures + dates (non-sensitive) |
| user → deploy config | Deviation from plan: the backend `--min-instances` flag was changed `0 → 1` in two git-tracked deploy files. Applied to the live Cloud Run service by the user via the manual `workflow_dispatch` deploy. | Cloud Run autoscaling setting (no auth/secret/network/IAM data) |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-65-01 | Tampering | docs/CLOUD-RUN-COST.md edit | accept | Documentation-only Markdown change to a repo-tracked file; git history is the audit trail. No auth, endpoint, or data-flow touched. | closed |
| T-65-02 | Information Disclosure | measured $ figures | accept | Aggregate monthly cloud-cost figures for a hobby app are not sensitive; no credentials, PII, tokens, or account identifiers recorded. | closed |
| T-65-03 | Tampering / Denial of Service | scripts/deploy-cloudrun.sh + .github/workflows/ci-cloudrun.yml (backend `--min-instances=1`) | accept | **Not in the plan register — added retroactively because the phase deviated from its docs-only premise (user chose keep-warm).** Git-tracked config change, both files edited in sync (peer-reviewable, auditable). No secrets, IAM, service account, network exposure, or `--allow-unauthenticated` posture changed. `--max-instances=1` is unchanged, so the always-on instance cannot scale out — no cost-explosion / resource-exhaustion blast radius. Change was reviewed and deployed by the user via manual `workflow_dispatch`. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**Note on original conclusion:** the PLAN.md threat model concluded "no code, config, endpoint, auth, or data-flow is touched" and asserted a verify gate of "only docs/CLOUD-RUN-COST.md changed." That premise was intentionally superseded by the approved keep-warm deviation (see 65-01-SUMMARY.md). T-65-03 captures the resulting config-change surface; it remains accept-level.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-65-01 | T-65-01 | Docs-only Markdown edit; git-audited. | Jaime (user) | 2026-07-12 |
| AR-65-02 | T-65-02 | Aggregate hobby-app cost figures; no sensitive data. | Jaime (user) | 2026-07-12 |
| AR-65-03 | T-65-03 | Autoscaling flag change only; no auth/secret/network/IAM change; `--max-instances=1` caps blast radius; git-audited and user-deployed. | Jaime (user) | 2026-07-12 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-12 | 3 | 3 | 0 | orchestrator (inline — all accept-disposition, no code mitigation to verify) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-12
