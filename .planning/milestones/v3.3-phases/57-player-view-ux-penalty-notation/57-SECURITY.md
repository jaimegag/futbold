---
phase: 57
slug: player-view-ux-penalty-notation
status: verified
threats_open: 0
asvs_level: 1
created: 2026-06-30
---

# Phase 57 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Phase 57 is a pure-frontend presentation change: it reorganizes how already-fetched
data is displayed (Card-first labeled Stats/Card toggle + inline-collapsible Match
History) and reformats an existing score string via the shared `formatMatchScore`
helper. It introduces no new API calls, no auth changes, no persisted user input,
and no new dependencies/installs. The plan-time `<threat_model>` register (3 threats,
all `accept`) was verified against the implementation — all closed.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| token-in-URL → player-view API | Public player link carries `?token=` in the URL/query; pre-existing boundary, unchanged by this phase | Read-only player stats / match history |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-57-01 | Information Disclosure | Player token in URL (`?token=`) | accept | Pre-existing exposure from prior phases; this phase adds no new token handling, logging, or network surface. Verified: no new `console.*` token logging and no new `fetch`/XHR calls in `PlayerDetailPage.tsx` / `MatchHistoryTab.tsx`. | closed |
| T-57-02 | Tampering | Score/notation rendering in MatchHistoryTab | accept | Server-provided read-only fields formatted by the pure `formatMatchScore` string helper and rendered as React text (auto-escaped). Verified: no `dangerouslySetInnerHTML` / `innerHTML` / `eval` / `new Function` in changed files. | closed |
| T-57-SC | Tampering (supply chain) | npm package installs | accept | No new packages installed this phase (toggle reuses pre-existing shadcn `tabs` + `button`). Verified: no diff to `frontend/package.json` or `frontend/package-lock.json` across phase commits. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-57-01 | T-57-01 | Token-in-URL is a pre-existing design decision (player-view links carry `?token=`); Phase 57 introduces no new exposure. | Jaime Gonzalez Aguilar | 2026-06-30 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-06-30 | 3 | 3 | 0 | orchestrator (plan-time register verified against implementation; short-circuit, no new-threat scan) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-06-30
