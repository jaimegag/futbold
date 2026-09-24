---
phase: "104"
slug: "match-timeline-roster-dialog-fixes"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-23"
---

# Phase 104 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4:** neither plan takes untrusted external input — one client-side
display filter and one diagnosis-only plan with no code change. The register below is the short
realistic-failure-mode register the plans authored, not a STRIDE enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| manager or viewer session → `GET /api/matches/{id}/events` | Existing session-authenticated read, unchanged by this phase | Match events (low sensitivity) |
| manager session → `/api/players` (POST, PUT, DELETE) | Existing session-authenticated writes, used only by the Plan 02 diagnosis (probe create, unchanged save, probe delete) | Player records (roster PII of minors — local dev DB only) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-104-01 | Tampering | `MatchEventTimeline` filter and `MatchEventTable` save | medium | mitigate | Filter is a render-time derivation (`MatchEventTimeline.tsx:315`, no cache write); test "hiding substitutions never filters the events cache…" (`MatchEventTimeline.test.tsx:496`) and refetch-while-hidden test (`:539`) green | closed |
| T-104-02 | Tampering | `MatchEventTimeline` filter predicate | low | mitigate | Single `isSubstitution` predicate reads `eventType` only (`MatchEventTimeline.tsx:80`), reused for count/filter/OUT-only; OUT-only hide asserted at `MatchEventTimeline.test.tsx:433` | closed |
| T-104-03 | Tampering | Plan 02 diagnosis on local `futbold` DB | low | mitigate | Probe `DELETE /api/players/27` → 204; C5 `GET /api/players/16` byte-identical before/after (todo Diagnosis section, lines 82–88) | closed |
| T-104-04 | Denial of Service | `Deactivate`/`Delete` row actions | low | mitigate | Todo Diagnosis line 88: no Deactivate or Delete row action clicked by automation; cleanup via DELETE fetch | closed |
| T-104-05 | Tampering | `PlayerForm` and its two call sites | low | mitigate | D-12 branch: `git diff --stat 863e7b53 -- frontend/src/features/roster frontend/src/features/player-detail` empty | closed |
| T-104-SC | Tampering | npm installs | n/a | accept | No install task; `frontend/package.json`/lockfile unchanged since phase base `863e7b53` | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-104-01 | T-104-SC | Zero new dependencies — the package-legitimacy gate has nothing to check | plan-time (104-01/104-02 PLAN) | 2026-09-23 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-23 | 6 | 6 | 0 | /gsd-secure-phase (L1 short-circuit, orchestrator grep-depth evidence) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-23
