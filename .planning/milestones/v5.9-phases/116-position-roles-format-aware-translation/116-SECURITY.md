---
phase: "116"
slug: "position-roles-format-aware-translation"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-06"
---

# Phase 116 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
>
> Calibrated per CLAUDE.md rule 4: the only external input in this phase is an operator-uploaded
> CSV from the one manager user, behind manager auth. Each plan carried a short register of
> realistic failure modes (wrong rows rewritten, a failed prod boot, a write to the wrong database,
> silent import corruption) instead of a full STRIDE enumeration. The register was authored at plan
> time and ASVS is L1, so the auditor was skipped (short-circuit rule); every row below was checked
> at grep depth plus the re-run tests and the UAT observations cited.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| migration to prod data | V16 runs at the next deploy's boot against real match history; the one irreversible step | Stored position minutes (internal team data) |
| operator shell to prod Cloud SQL | The D-116-04 pre-check reads prod through cloud-sql-proxy | Read-only aggregate counts |
| manager browser to /api/import/confirm | Manager uploads a SubTime CSV and submits parsed rows back (ManagerRoute + Spring Security session) | Operator-supplied CSV labels, minutes, player names |
| verifier shell to local Postgres | A mistargeted or exported datasource could reach the real `futbold` dev DB | Local dev data |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-116-01 | Tampering | V16 over player_match_position_minutes | high | mitigate | V16 is exactly two UPDATEs on one table (grep: 2 statements, no DELETE/INSERT/ALTER/DROP). `V16PositionRewriteMigrationIT` asserts exact per-stat maps for 7v7/9v9/11v11/NULL, the `player_positions` set and the 17-row count; re-run green 2026-10-06 | closed |
| T-116-02 | Denial of service | prod backend boot at deploy | medium | mitigate | D-116-04 pre-check `collisions=0 null_squad_size=0` committed in V16's header; Flyway runs it transactionally, and Cloud Run keeps the prior revision. Dev DB collision query also 0 (2026-10-06). Abort-on-collision accepted on Postgres semantics by the operator (116-UAT.md test 6) | closed |
| T-116-03 | Tampering | operator pre-check session | low | mitigate | SELECT-only queries run by the operator, not the executor (116-01-SUMMARY.md § D-116-04 gate); operator confirmed no prod write in UAT test 6 | closed |
| T-116-13 | Tampering | scripts/seed-demo.sql | low | mitigate | `seed-demo.test.sh` 55/55 (verifier run); seed runs only via `seed-demo.sh`, whose target guard pins `futbold_demo` | closed |
| T-116-04 | Tampering | CsvImportService.confirm position write | medium | mitigate | D-116-05 400 naming both labels; `confirm_rejectsTwoLabelsMappingToOneCode`, `confirm_9v9CmAndCdmCollide`, zero-minute and 11v11 edges in `CsvImportServiceTest` (22/22, re-run 2026-10-06) | closed |
| T-116-05 | Tampering | confirm transaction | medium | mitigate | `@Transactional` on confirm (CsvImportService.java:205), reached through the Spring proxy; real-DB rollback observed in UAT test 4 (matches/import_log 7/2 before and after) | closed |
| T-116-06 | Tampering | format resolution | low | mitigate | Format read only from the resolved match's tournament (CsvImportService.java:251) via `effectiveSquadSize` (NULL as 7); four-format matrix test green | closed |
| T-116-07 | Information disclosure | 400 reason echoed to the UI | low | accept | See Accepted Risks Log AR-116-01 | closed |
| T-116-08 | Tampering | vocabulary lists | medium | mitigate | Lockstep edit; `PositionTest` (3/3) and `position.test.ts` drift guards green, both pinning 16 codes in `…, LW, ST, RW` order | closed |
| T-116-09 | Tampering | POSITION_GROUP / PITCH | low | mitigate | Only the LW/RW lines changed; LW/RW `fwd` tests and the F3 pitch-fill test green; `?? 'mid'` fallback intact | closed |
| T-116-10 | Tampering | real futbold dev database | high | mitigate | One-shot datasource prefix; DATASOURCE_OK in 116-04; re-checked live 2026-10-06: the listening backend's env is `futbold_demo`, all connections are to `futbold_demo`, and `futbold` is still at Flyway 15 (installed 2026-09-09) | closed |
| T-116-11 | Tampering | re-seed / dropdb against the wrong database | high | mitigate | `seed-demo.sh` two-layer target guard (static URL + live `current_database()`); local databases are exactly `futbold`, `futbold_demo`, `jaime`, `postgres`; operator confirmed in UAT test 6 | closed |
| T-116-12 | Repudiation | verification evidence | medium | mitigate | 116-04-SUMMARY records verbatim sequences, class lists, measurements and DB read-backs; every visual claim re-confirmed by the operator in UAT tests 1-5 | closed |
| T-116-SC | Tampering | npm / pip / cargo installs | low | accept | See Accepted Risks Log AR-116-02 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-116-01 | T-116-07 | The 400 reason echoes CSV labels and a roster player's name back to the same manager who uploaded the file, rendered by React as a text node in an existing paragraph. No new disclosure or markup path | plan 116-02 threat model | 2026-10-06 |
| AR-116-02 | T-116-SC | No install task and no new dependency; Testcontainers, Flyway and JUnit params were already present | plans 116-01..04 threat models | 2026-10-06 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-06 | 14 | 14 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-06
