---
phase: "112"
slug: "roster-avatar-link"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-30"
---

# Phase 112 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Calibrated per CLAUDE.md rule 4: the phase takes no untrusted external input, so the register
> lists realistic failure modes only (authored at plan time in `112-01-PLAN.md`).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| roster UI to client-side router | A click on an in-app Link changes the route. `/players/:id` is already linked from the same row's name and keeps its own unchanged session and token checks. | None (route change only) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-112-01 | Tampering (navigation integrity) | `PlayerAvatarLink` href at both call sites | low | mitigate | `PlayerAvatarLink.tsx` builds `to={`/players/${props.id}`}` from the same `id` the row's name uses (`columns.tsx:39`, `PlayerTable.tsx:131`); tests A1, A3, A4 assert href equality in row order, 31/31 green on 2026-09-30 | closed |
| T-112-02 | Denial of service (accessibility) | the duplicate link | low | mitigate | `aria-hidden="true"` and `tabIndex={-1}` in `PlayerAvatarLink.tsx`; pinned by A1, A3, A4; real-browser Tab order confirmed in UAT test 2 | closed |
| T-112-03 | Information disclosure | `/players/{id}` reached from the avatar | low | accept | See Accepted Risks Log AR-112-01 | closed |
| T-112-04 | Tampering (local roster data) | the end-of-phase deactivated-player check | low | mitigate | UAT test 5 was driven by hand; no browser automation was used in the verify session and Delete was not clicked | closed |
| T-112-05 | Information disclosure (minors' names) | the end-of-phase browser checks | low | mitigate | `112-UAT.md` records results only (UAT test 7 passed); no image files are tracked under the phase directory | closed |
| T-112-SC | Tampering | npm / pip / cargo installs | low | accept | See Accepted Risks Log AR-112-02; `git diff --name-only 80fb6d3e -- frontend/package.json frontend/package-lock.json` is empty | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-112-01 | T-112-03 | The same viewer already reaches the same URL through the adjacent name link; no new data, route or permission | plan-time threat model (112-01-PLAN.md) | 2026-09-30 |
| AR-112-02 | T-112-SC | Zero new dependencies; package manifests unchanged from the phase base | plan-time threat model (112-01-PLAN.md) | 2026-09-30 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-30 | 6 | 6 | 0 | /gsd-secure-phase (L1 short-circuit: plan-time register, ASVS 1, no auditor spawned) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-30
