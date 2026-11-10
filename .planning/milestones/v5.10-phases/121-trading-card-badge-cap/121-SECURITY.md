---
phase: "121"
slug: "trading-card-badge-cap"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-16"
---

# Phase 121 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4: the phase takes no untrusted external input. It changes which
already-fetched entries one component displays. The register is the plan's own
(`121-01-PLAN.md` `<threat_model>`); ASVS L1, block on high, no entry is high. The SUMMARY raised no
threat flags.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| API response → `PlayerTradingCard` | `positionBreakdown` from the existing stats endpoints (manager session or player token). No new endpoint, field or input; the card only shows fewer of the entries it already rendered | Position minutes of a youth roster (low sensitivity) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-121-01 | Tampering | selectCardBadges (wrong badges kept or mis-stated %) | low | mitigate | `cardBadges.test.ts` pins ranking, tie-break, raw minutes and the all-minutes %, each red-checked by mutation (m1–m4, `121-01-SUMMARY.md`); tracer render test seen red before the fix. Both files 37/37 green on 2026-10-16 | closed |
| T-121-02 | Denial of service | PlayerTradingCard badge row (labels pushed down and clipped) | low | mitigate | Real-browser proof at 357×476 (PROOF_OK, plus a control run that sees the wrap); `flex-wrap` kept as the safety net (`PlayerTradingCard.tsx`, `justify-center flex-wrap`). Residual A-04 (non-macOS font headroom) checked by hand in `121-UAT.md` test 3 — passed | closed |
| T-121-03 | Information disclosure | public token view (`/players/:id?token=`) | low | accept | See R-121-01 | closed |
| T-121-04 | Tampering | scratch harness and local `.claude/` edits | low | mitigate | `frontend/local/card-proof` absent; `git ls-files -- .claude` empty (re-checked 2026-10-16) | closed |
| T-121-SC | Tampering | npm / pip / cargo installs | low | accept | See R-121-02; `git diff f7fd22aa -- frontend/package.json frontend/package-lock.json` is empty | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-121-01 | T-121-03 | The token view renders the same component; the cap only hides entries the viewer could already see and adds no field | plan (121-01-PLAN.md threat model) | 2026-10-16 |
| R-121-02 | T-121-SC | No install task and no new dependency | plan | 2026-10-16 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-16 | 5 | 5 | 0 | /gsd-secure-phase (L1 short-circuit, orchestrator grep evidence; dispatched from /gsd-verify-work 121) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-16
