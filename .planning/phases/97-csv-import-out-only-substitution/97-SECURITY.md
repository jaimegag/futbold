---
phase: "97"
slug: "csv-import-out-only-substitution"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-19"
---

# Phase 97 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Written retroactively (State B) during the v5.1 milestone audit, which found this phase had no
> SECURITY.md while 96, 98 and 99 each had one. The register was authored at plan time in both
> PLAN files' `<threat_model>` blocks, so this run verifies mitigations rather than scanning for
> new threats.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| operator's CSV file → `CsvParser` (97-01) | The one untrusted-ish input in scope. An authenticated manager uploads a SubTime export; the parser reads it line by line. | Match/player names, minutes, substitution lines |
| none newly crossed (97-02) | Client-side form validation and one placeholder string on a manager-only, `useCanWrite()`-gated surface. No endpoint, query, input path or package added. | None |

Per CLAUDE.md calibration rule 4, both registers are deliberately short. Neither plan adds an
endpoint, an auth surface, a schema change or a new database write, and neither installs a package —
so there is no package-legitimacy row and no supply-chain row.

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-97-01 | Tampering | `CsvParser` Subs block | medium | mitigate | D-97-07 gates acceptance on an explicit ` OUT` suffix, and the loud-failure guard was repointed rather than deleted. **Hardened after the fact** by commit `a9298e35` (97-REVIEW WR-01): a line meant to name both players but breaking the exact ` IN ` token also ends in `OUT`, and was being silently imported as a one-sided sub with a corrupted name — precisely this threat. Verified at HEAD: `CsvParserTest` carries `missingInSeparatorThrowsIllegalArgument` (:237), `outOnlySubstitutionParsesWithNullPlayerIn` (:256) and `inOnlySubstitutionStillThrowsIllegalArgument` (:275); 26/26 green. | closed |
| T-97-02 | Information Disclosure | `test-game-9v9.csv` | high | mitigate | The source line derives from a gitignored capture carrying children's real first names; only the anonymized `Bruno` spelling is committed, under the mapping Phase 96 established, with the real captures left in gitignored `local/`. Verified at HEAD: the anonymized line `53:49,  Sub: Bruno OUT` is present exactly once, and a scan for known real-name spellings returns **0 occurrences** in both this fixture and `csv-cleanup-dirty.csv`. | closed |
| T-97-03 | Denial of Service | `CsvParser` Subs block | low | accept | File size is already bounded by the existing upload path; the change adds no unbounded loop and no backtracking regex — the suffix test reuses the regex already applied on the two-sided path. Documented as RISK-97-01. | closed |
| T-97-04 | Elevation of Privilege | `MatchEventTable.validate()` | low | accept | Removing a client-side validation branch cannot weaken authorization: the grid is gated on `useCanWrite()` and `MatchService.java:216-221` enforces the substitution rule server-side. Client validation is a UX affordance, never the security boundary. Documented as RISK-97-02. | closed |
| T-97-05 | Tampering | bulk event replace payload | low | accept | A hand-entered OUT-only substitution is now possible — the accepted consequence recorded in D-97-05. The server already accepts exactly this shape from the import path, so the grid does not widen what the API permits. Documented as RISK-97-03. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

No `T-97-SC` supply-chain row in either plan: this phase installs no npm, pip or cargo package.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| RISK-97-01 | T-97-03 | Upload path already bounds file size; no unbounded loop or backtracking regex introduced. | Plan 97-01 threat model (operator-approved at planning) | 2026-09-17 |
| RISK-97-02 | T-97-04 | Server-side rule at `MatchService.java:216-221` is the actual boundary; the removed branch was a UX affordance on a `useCanWrite()`-gated surface. | Plan 97-02 threat model (operator-approved at planning) | 2026-09-17 |
| RISK-97-03 | T-97-05 | The API already accepts this shape from the import path (D-97-05); the grid is not widening server-accepted input. | Plan 97-02 threat model (operator-approved at planning) | 2026-09-17 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-19 | 5 | 5 | 0 | Claude (/gsd-secure-phase, retroactive — v5.1 audit follow-up) |

Audit depth: ASVS L1 (`workflow.security_asvs_level: 1`), blocking threshold
`workflow.security_block_on: high`. Per secure-phase §3, `threats_open: 0` with
`register_authored_at_plan_time: true` at ASVS L1 short-circuits to the file write, so
`gsd-security-auditor` was deliberately not spawned. Both `mitigate` threats carry evidence re-run
at HEAD during this audit rather than cited from the executor's narration.

**Note on T-97-02's severity.** This is the only `high` in the register and the only one touching
real children's data. It is worth recording that the *same* repo-wide PII class was found again
outside this phase, in `scripts/__tests__/csv-cleanup-dirty.csv` (fixed by `88403bc6`, now recorded
in `.planning/todos/completed/2026-09-16-anonymize-csv-cleanup-dirty-fixture-pii.md`). Both are
closed; the pattern is that anonymization must be checked repo-wide, not per-phase.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer) — 2 mitigate, 3 accept
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-19
