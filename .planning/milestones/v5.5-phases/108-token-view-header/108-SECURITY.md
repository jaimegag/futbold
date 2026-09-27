---
phase: "108"
slug: "token-view-header"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-26"
---

# Phase 108 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4:** this phase takes no new untrusted external input. It
re-arranges values the token pages already render and adds no endpoint, stored value, request
parameter or dependency. The register is the short list of realistic failure modes authored in
108-01-PLAN.md's `<threat_model>`, not a full STRIDE enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| public token link → rendered header | Header renders on `/players/{id}?token=` and both tournament token pages, reachable by anyone holding the link | Player name, jersey, photo URL (a minor's identity — already rendered pre-phase); build-time `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL` |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-108-01 | Information disclosure | PlayerViewHeader player row | low | mitigate | `PlayerViewHeader.test.tsx:68` pins `header.textContent` to team name + name + `#N` + nav label; no `dangerouslySetInnerHTML`/`innerHTML` in `PlayerViewHeader.tsx` (grep, 2026-09-26) | closed |
| T-108-02 | Tampering (heading structure) | the name element's tag choice | low | mitigate | `PlayerDetailPage.test.tsx:189` asserts exactly one h1 on the token layout; `PlayerViewHeader.test.tsx:51` (T1) and T5's no-heading variant, proven red by the forced-h1 mutation (108-VERIFICATION.md truth 8); `git diff 46d29300 HEAD -- frontend/src/features/tournament` is empty | closed |
| T-108-03 | Information disclosure (a minor's name and photo) | D-10 browser-pass artifacts | medium | mitigate | 108-UAT.md test 5 passed 2026-09-26: findings recorded as text only; no image/HTML file in any phase commit; `git status` clean apart from planning docs; session scratchpad empty | closed |
| T-108-04 | Tampering (build config drift) | the VITE_TEAM_NAME stress run | low | mitigate | Stress run launched via one-shot prefix on a background shell only (never exported, `.env.local` never written); post-run `ps eww` showed no `VITE_` override on the relaunched :5173. Post-run `.env.local` shasum `c0611ff7…` recorded in 108-UAT.md test 4 — no pre-run baseline was captured, so the no-edit evidence is procedural | closed |
| T-108-SC | Tampering | npm / pip / cargo installs | low | accept | No install task, zero new dependencies — package-legitimacy gate does not fire | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-108-01 | T-108-SC | No dependency added or installed in this phase | plan-time disposition (108-01-PLAN.md) | 2026-09-26 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-26 | 5 | 5 | 0 | secure-phase orchestrator (ASVS L1 grep-depth short-circuit; no auditor spawn) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-26
