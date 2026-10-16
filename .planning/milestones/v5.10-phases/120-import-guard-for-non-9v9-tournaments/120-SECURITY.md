---
phase: "120"
slug: "import-guard-for-non-9v9-tournaments"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-15"
---

# Phase 120 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4: the phase takes no new untrusted external input. It adds one refusal
in front of an existing, authenticated, manager-only write path. The register is the plan's own
(`120-01-PLAN.md` `<threat_model>`); ASVS L1, block on high, no entry is high. The SUMMARY raised no
threat flags.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| manager's browser → `POST /api/import/confirm` | Operator-supplied CSV labels and minutes, behind the authenticated manager session. No new input, endpoint or field | Match stats of a youth roster (low sensitivity) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-120-01 | Tampering | CsvImportService.reject9v9ColumnsInA7v7Tournament (false accept) | medium | mitigate | `COLUMNS_ONLY_A_9V9_EXPORT_HAS = Set.of("LF", "RF")` (`CsvImportService.java:260`); non-zero LF/RF minutes into an effective-7 tournament throw 400. Pinned by `confirm_7v7_9v9ExportColumns_isA400BeforeAnyWrite` (3 rows) and `confirm_1323FixtureInto7v7_isRefusedOnItsFirstLfOrRfMinute`, both green. Residual R-120-01 accepted below | closed |
| T-120-02 | Denial of service | the same check (false reject) | medium | mitigate | Zero minutes skipped (`pm.minutes() != 0`); the guard returns early unless `squadSize == 7`. Pinned by `confirm_real7v7ExportColumns_importsWithThe7v7Translation` and `confirm_7v7_zeroMinuteLfAndRf_isNotRefused`, both green | closed |
| T-120-03 | Tampering | confirm transaction (partial write) | low | mitigate | Call at `CsvImportService.java:347`, before the first `matchRepository.save` (`:360`); `confirm` stays `@Transactional` (`:318`); `verifyNothingWritten()` asserted in both refusal tests | closed |
| T-120-04 | Tampering | 11v11 tournaments (unguarded) | low | accept | See R-120-02 | closed |
| T-120-SC | Tampering | npm / pip / cargo installs | low | accept | See R-120-03; `git diff c25fc080 -- backend/pom.xml frontend/package.json` is empty | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-120-01 | T-120-01 | LF/RF minutes belonging to players left out of the confirm request are not inspected; only the submitted rows are stored, so nothing unchecked is written | plan (120-01-PLAN.md threat model) | 2026-10-15 |
| R-120-02 | T-120-04 | D-120-03: no 11v11 export exists to choose a signature a genuine 11v11 game never trips. Deferred until the first 11v11 tournament | plan (D-120-03) | 2026-10-15 |
| R-120-03 | T-120-SC | No install task and no new dependency | plan | 2026-10-15 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-15 | 5 | 5 | 0 | /gsd-secure-phase (L1 short-circuit, orchestrator grep evidence; dispatched from /gsd-verify-work 120) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-15
