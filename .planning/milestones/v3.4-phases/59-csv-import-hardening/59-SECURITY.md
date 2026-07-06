---
phase: 59
slug: csv-import-hardening
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-01
---

# Phase 59 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| client upload → CsvImportService → CsvParser | Uploaded CSV content is fully untrusted (hand-editable, truncatable) and crosses into the parser as raw strings | Untrusted CSV text (opponent name, dates, scores, player names, minute values) |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-59-01 | Information Disclosure | `CsvParser.parse` error messages | mitigate | `parseIntOrThrow` (`CsvParser.java:322-328`) catches `NumberFormatException` and re-throws `IllegalArgumentException` with **only** the caller-supplied friendly message — the raw `For input string: "x"` text is never propagated. Enforced by 5 numeric-cell tests asserting `!message.contains("For input string")` covering all 6 parse sites. | closed |
| T-59-02 | Denial of Service | `CsvParser` malformed-input paths | mitigate | Every structural split/index/parseInt is length/index-guarded before access (score marker & `scoreParts` `CsvParser.java:81-98`, Subs comma split `:222-225`, `' IN '` split `:234-237`, Events tokens `:272-275`, player-row & header cols). The sole `Integer.parseInt` (`:324`) sits inside `parseIntOrThrow`'s try block. Malformed uploads fail fast as a 400, not a 500. No unbounded loops/allocations added. | closed |
| T-59-03 | Tampering | Uploaded CSV cell values | accept | Parser validates numeric/structural shape only; semantic cell content is manager-supplied match data with no auth/authz boundary crossed (player identities resolved server-side via roster lookup, never taken verbatim from CSV text). | closed |
| T-59-SC | Tampering | Supply chain (dependencies) | accept | Zero dependency changes — `git diff --stat` on `pom.xml` empty; only `CsvParser.java` + `CsvParserTest.java` changed. Package Legitimacy Gate N/A. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-59-01 | T-59-03 | Well-formed CSV cells (player names, minute values) are not semantically validated beyond numeric/structural shape. Accepted because no auth/authz boundary is crossed — cell content is manager-supplied match data and player identities are resolved server-side via roster lookup in `CsvImportService`, never taken verbatim from CSV text as an identifier. ASVS L1 appropriate. **Review trigger:** if CSV cell content is ever used to gate a privileged action. | Manager uploading the CSV | 2026-07-01 |
| AR-59-02 | T-59-SC | A malicious dependency could taint the build. Accepted because this phase made zero `pom.xml`/`package.json` changes (verified via `git diff --stat`) — only `CsvParser.java` + `CsvParserTest.java` changed. **Review trigger:** any future revision to this phase's files that adds an import outside `java.*`. | N/A — no new package introduced | 2026-07-01 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-01 | 4 | 4 | 0 | gsd-security-auditor (ASVS L1, block_on: high) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-01
