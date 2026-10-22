---
phase: "126"
slug: "residuals-paydown"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-21"
---

# Phase 126 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

The phase adds no endpoint, auth path, input boundary, schema change or dependency. `hasMatches` is
a read-only field on existing responses. The 409 sits on the existing session-authenticated
`PUT /api/tournaments/{id}`. The CSV change only branches the reason text of an unchanged refusal,
and the rest is frontend display logic, tests and docs. Per CLAUDE.md calibration rule 4, the
register lists only the realistic failure modes, as authored in the five plans. ASVS L1, block on
high. No entry is high, and every entry is closed. The plans' per-plan `T-126-SC` rows (no package
installed) are merged into one row here.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser to `/api/tournaments` (GET, PUT) | Existing manager API, access rules unchanged; the backend, not the form, enforces the squad-size lock | Tournament fields plus read-only `hasMatches`; manager session |
| shared player link to `/api/player/{token}/tournaments` | Token-reachable list and detail reuse `toResponse`, so they gain `hasMatches` too | Whether a tournament has a match (already readable via the token's matches endpoint) |
| browser to `/api/import/confirm` | Existing manager-only CSV confirm; predicate and access unchanged | Operator-supplied CSV; refusal reason text only changed |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-126-01 | Tampering (data integrity) | TournamentService.update | medium | mitigate | Changed size with matches refused before any setter; `TournamentControllerIT` asserts name, size and stored formation unchanged after the 409 for 9→7, 9→11, 7→9, NULL→9 (32/32 green) | closed |
| T-126-02 | Information disclosure | token-side tournament endpoints | low | accept | See AR-126-01 | closed |
| T-126-03 | Tampering (race) | existsByTournamentId read vs. commit | low | accept | See AR-126-02 | closed |
| T-126-04 | Denial of service | GET /api/tournaments | low | accept | See AR-126-03 | closed |
| T-126-05 | Tampering (data integrity) | reject9v9ColumnsInA7v7Tournament | medium | mitigate | Predicate untouched; `verifyNothingWritten` in both modes of the parameterized test; only the reason text branches (`CsvImportServiceTest` 63/63) | closed |
| T-126-06 | Repudiation (misleading remedy) | attach-mode refusal text | low | mitigate | Exact-string assertion per mode, seen failing on the old text first (126-02-SUMMARY RED evidence) | closed |
| T-126-07 | Tampering (displayed data) | PlayerTradingCard tiers | low | mitigate | Rendered-card `it.each` for the rounded tie and the equal-minutes tie, red on the old comparator; `cardBadges.ts` byte-identical to `5d502f77` | closed |
| T-126-08 | Repudiation (manager misreads link state) | GetLinkDialog failed Regenerate | low | mitigate | R7 pins that a failure keeps the confirm step and shows the error; red-checked against two broken gates; `GetLinkDialog.tsx` unchanged | closed |
| T-126-09 | Tampering (stale client state) | TournamentForm from a stale tournaments.all row | low | mitigate | Backend 409 is authoritative and its reason shows in the root error with the dialog open; tested and red-checked (`TournamentForm.test.tsx` 7/7). Stale-lock window is review WR-01, left open in 126-REVIEW-DISPOSITION.md | closed |
| T-126-10 | Denial of service (form unusable) | locked Edit form | low | mitigate | Disabled Select keeps its value, so a save sends the stored size and passes the same-size rule; asserted on the update mock's dto; UAT test 1 confirmed rename of a locked tournament saves | closed |
| T-126-11 | Repudiation (doc misstates behavior) | docs/POSITION-MAPPING.md | low | mitigate | Both refusal texts copied from the shipped code and checked by exact grep (`DOC29_OK`); Fix bullet states the MATCH-16 lock | closed |
| T-126-12 | Tampering (front matter made unparseable) | four archived SUMMARY files | low | mitigate | One-line key edit per file, diffed against `5d502f77`; read back through `summary-extract` (`DOC30_OK`) | closed |
| T-126-SC | Tampering | package installs | low | accept | See AR-126-04 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-126-01 | T-126-02 | `hasMatches` on the token-side list and detail says only whether a tournament has a match, which a token holder can already read from `/api/player/{token}/tournaments/{id}/matches` | operator (plan 126-01, approved at planning) | 2026-10-21 |
| AR-126-02 | T-126-03 | A match inserted in the instant between the exists check and the commit could let one size change through; one manager, no lock (flagged assumption) | operator (plan 126-01) | 2026-10-21 |
| AR-126-03 | T-126-04 | One exists query per tournament on the list; a handful of tournaments for one manager, so no batching | operator (plan 126-01) | 2026-10-21 |
| AR-126-04 | T-126-SC | No package is installed or added in any plan | operator (plans 126-01..05) | 2026-10-21 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-21 | 13 | 13 | 0 | /gsd-secure-phase 126 (orchestrator; ASVS L1 short-circuit, register authored at plan time, evidence from 126-VERIFICATION.md and the HEAD regression run) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-21
