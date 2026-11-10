---
phase: "117"
slug: "formation-aware-9v9-import"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-07"
---

# Phase 117 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Built from the plan-time registers in 117-01 … 117-06 (State B). ASVS L1, block on high, so the
> mitigations were verified at grep depth by the orchestrator and no auditor was spawned. Per CLAUDE.md
> rule 4, the phase takes no untrusted external input beyond the one manager's own CSV and formation
> pick, so the register is short on purpose.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| migration to prod data | V17 runs at the next deploy's boot against real matches | Schema change + constant backfill |
| manager browser to `/api/import/confirm` | CSV rows plus a formation pick, behind the manager session | Operator-supplied, low sensitivity |
| manager browser to `PUT /api/tournaments/{id}` | Squad-size edit (formation now hidden at read time, not cleared) | Operator-supplied |
| match API to browser | `formation` as one more read-only JSON field | Low sensitivity |
| verifier shell to local Postgres | A mistargeted datasource could reach the real `futbold` dev DB | Local dev data |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-117-01 | Tampering | V17 backfill over matches | medium | mitigate | V17 is two statements (ALTER TABLE + UPDATE matches); `V17MatchFormationMigrationIT` pins the exact per-match map, green in the verifier's `mvn -B verify` | closed |
| T-117-02 | Denial of service | prod backend boot at deploy | low | mitigate | Nullable column + one constant that satisfies its own CHECK; Flyway transactional; Cloud Run keeps the previous revision | closed |
| T-117-03 | Tampering | CsvImportService formation resolution | medium | mitigate | `resolveFormation` (`CsvImportService.java:229`) keep-stored + exact-equality 400s, called at `:307` before any write; covered in CsvImportServiceTest 60/60 | closed |
| T-117-04 | Tampering | translatePositionMinutes LM+RM carve-out | medium | mitigate | Carve-out keyed on 9v9 + 1-3-2-3 + exactly one LM/RM pair; collision tests green; CM-alongside case now refused earlier by D-117-14 | closed |
| T-117-05 | Tampering | confirm transaction | medium | mitigate | `confirm` is `@Transactional` (`:281`); formation resolved and checked before the first save | closed |
| T-117-06 | Information disclosure | 400 reason echoing the formation value | low | accept | See Accepted Risks AR-117-01 | closed |
| T-117-07 | Tampering | ImportDialog confirm payload / initial value | medium | mitigate | One predicate `showFormation` (`ImportDialog.tsx:64`) gates render (`:315`) and payload (`:224`); attach seed from stored value; vitest import suite 18/18 | closed |
| T-117-08 | Tampering | real futbold dev database (117-04) | high | mitigate | One-shot `SPRING_DATASOURCE_URL` prefix; live :8080 process bound to `futbold_demo`; no export in shell; dev DB still at Flyway V15 (re-checked 2026-10-07) | closed |
| T-117-09 | Tampering | dropdb / re-seed against wrong DB | high | mitigate | `scripts/seed-demo.sh` defaults to and guards on local `futbold_demo`; no drop or repair SQL ran outside it | closed |
| T-117-10 | Repudiation | verification evidence | medium | mitigate | 117-04 SUMMARY records verbatim DB read-backs and browser rects, not screen-only claims | closed |
| T-117-11 | Tampering | D-117-14 formation-signature check | medium | mitigate | `rejectColumnsOfTheOtherFormation` (`:262`, called `:309` before first save); both-direction fixture tests; UAT test 2 pass in the real app | closed |
| T-117-12 | Denial of service | D-117-14 false reject | low | mitigate | Zero-minute foreign columns exempt (tested). Mid-match formation switch carrying both exports' columns: see AR-117-02 | closed |
| T-117-13 | Tampering | real futbold dev database (117-06) | high | mitigate | Same controls as T-117-08; 117-06 restarted nothing; dev DB at V15 | closed |
| T-117-14 | Tampering | futbold_demo via a stale backend | low | mitigate | PROBE_OK ran before any browser step; UNCHANGED_OK fingerprint before/after (117-06 SUMMARY) | closed |
| T-117-15 | Tampering | formation clear on squad-size edit | medium | mitigate | Superseded by `f6eed060`: there is no clear any more (`clearFormationByTournamentId` has 0 references). The formation is hidden at read time by the `squadSize == 9` gate (`MatchService.java:314`), proven by TournamentControllerIT's hide matrix and 9→7→9 round trip | closed |
| T-117-SC | Tampering | npm / pip / cargo installs | low | accept | See Accepted Risks AR-117-03 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-117-01 | T-117-06 | The 400 reason echoes the manager's own submitted value and CSV labels back to the same manager, rendered as a React text node in an existing paragraph | plan 117-02 (operator) | 2026-10-07 |
| AR-117-02 | T-117-12 | A mid-match formation switch whose export carries both formations' columns with minutes is refused under either pick. This is the fail-loud norm: before D-117-14 the same file was silently stored under the wrong roles | plan 117-05 named residual (operator) | 2026-10-07 |
| AR-117-03 | T-117-SC | No install task and no new dependency in any plan | plans 117-01 … 117-06 | 2026-10-07 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-07 | 16 | 16 | 0 | /gsd-secure-phase (orchestrator, L1 grep depth) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-07
