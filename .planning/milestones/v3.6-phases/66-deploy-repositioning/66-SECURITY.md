---
phase: 66
slug: deploy-repositioning
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-12
---

# Phase 66 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|----------------|
| GitHub Actions → Railway production | The `deploy` job in `ci-railway.yml` crosses into a live production deploy using `secrets.RAILWAY_TOKEN` under `environment: production`. This phase changes what TRIGGERS that crossing (push → manual dispatch), not the crossing itself. | Railway API token (secret, never logged/printed) |
| Repo docs → operators | Docs instruct humans how/when a production deploy fires; stale prose could mislead an operator into expecting an auto-deploy that no longer happens. | Prose only — no secret values |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-66-01 | Tampering | `ci-railway.yml` `on:`/jobs edit | mitigate | Verified: only line 1 (`name: Railway CI/CD`) and the `on:` block (lines 3-4, `workflow_dispatch:` alone) changed. `git show 7155472` = pure rename (100% similarity, 0 diff). `git show ec04176` = the only content diff, touching exactly `name:` and the `push:`/`branches:` removal. The `deploy` job (lines 47-66), `needs: [test-backend, test-frontend]` (line 49), `environment: production` (line 50), and both `secrets.RAILWAY_TOKEN` references (lines 62, 66) are present and byte-identical to pre-rename `ci.yml`. | closed |
| T-66-02 | Denial of Service (deployability) | Removed `push` trigger | mitigate | Verified: `ci-railway.yml` line 4 contains `workflow_dispatch:`, and no `push:` key exists anywhere in the file (`grep -qE '^[[:space:]]*push:'` → no match). A valid manual deploy path survives. Static inspection only — no live dispatch performed (a real dispatch would trigger an actual Railway production deploy, explicitly out of scope per D-05). | closed |
| T-66-03 | Information Disclosure | Docs referencing `RAILWAY_TOKEN` | accept | Verified: every reference to `RAILWAY_TOKEN` across `docs/RAILWAY-SETUP.md` (lines 10, 76, 84, 88) and `.github/workflows/ci-railway.yml` (lines 62, 66) uses the secret by NAME only (`${{ secrets.RAILWAY_TOKEN }}` / prose instructing the operator to create a GitHub Actions secret named `RAILWAY_TOKEN`) — no value, no partial value, no example token string appears anywhere. The rename does not add or change any secret-handling surface. | closed |
| T-66-SC | Tampering (supply chain) | npm/pip/cargo installs | accept | Verified: `ci-railway.yml` line 58 (`npm install -g @railway/cli`) is the only package-install line in the file and is confirmed unchanged by both the Task-1 rename diff (100% similarity) and the Task-1 content-edit diff (`ec04176`, which touched only lines 1 and 3-6). No new package installs introduced this phase. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-66-01 | T-66-03 | `RAILWAY_TOKEN` is referenced by name only in all docs and workflow YAML; no value ever appears in a git-tracked file. Low risk, no PII. | Jaime (user) | 2026-07-12 |
| AR-66-02 | T-66-SC | No new package installs introduced this phase; the pre-existing `@railway/cli` install line is unchanged (confirmed via commit diff). No supply-chain surface added. | Jaime (user) | 2026-07-12 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-12 | 4 | 4 | 0 | gsd-security-auditor (static YAML/prose inspection only — no live push or `workflow_dispatch` triggered) |

---

## Unregistered Flags

SUMMARY.md (`66-01-SUMMARY.md`) contains no `## Threat Flags` section and no new attack surface beyond the register — the two "Deviations" logged (missed content-edit commit; stale Architecture-section sentence) are both scope-contained doc/workflow-content fixes within files already covered by T-66-01/T-66-03, not new attack surface. None found.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-12
