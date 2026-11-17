---
phase: "138"
slug: "import-dialog-phone-fit"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-17"
---

# Phase 138 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4.** This phase takes no new untrusted external input: no endpoint,
input or dependency is added. The CSV is parsed server-side by code this phase changed only in its
fetch shape (`@EntityGraph` on `findByMatchIdAndSource`). The register lists realistic failure
modes of a UI re-layout and of a browser check run against seeded data, not a STRIDE enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser state → confirm payload | The manager's picks in `resolvedOverrides` become the `ConfirmRequest`. 138-01 adds a second rendering of those picks (the phone cards). | Player-mapping choices (internal, manager-authored) |
| browser check ↔ local databases | The 138-02 check runs a backend that can bind to the real local `futbold` database (minors' data) or the throwaway `futbold_demo`. | Player names of minors (sensitive) vs. synthetic data |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-138-01 | Tampering (a wrong mapping imported) | ImportPreviewTable card and table halves | medium | mitigate | One `PlayerSelect` (`ImportPreviewTable.tsx:51`) renders both halves (`:120`, `:168`) over one `resolvedOverrides` entry and one `onOverrideChange`. Tracer test `ImportDialog.test.tsx:406` sets three rows from the cards, asserts each table trigger mirrors its card, and asserts the exact `ConfirmRequest.players` payload. | closed |
| T-138-02 | Tampering | Rule 2(b) option-list change in PlayerSelect | low | mitigate | The `onValueChange` handler text is moved verbatim (diff vs `f0f074e6`); `ImportDialog.handleConfirm` is untouched. Test D (`ImportPreviewTable.test.tsx:232`) covers the restored matched option. | closed |
| T-138-03 | Information disclosure | :8080 backend datasource during the browser check | medium | mitigate | DATASOURCE_OK verify (`138-02-PLAN.md:323`) proves the futbold_demo URL via `ps eww`; `138-BROWSER-CHECK.md:7` records `SPRING_DATASOURCE_URL=…/futbold_demo`. The record holds counts and layout facts only — 0 image references. | closed |
| T-138-04 | Tampering | `local/138/138-scratch.sql` against the wrong database | medium | mitigate | First statement raises unless `current_database()` is futbold_demo, run under `ON_ERROR_STOP=1` with the explicit demo URL (`138-02-PLAN.md:195`, `:211`; FILES_OK greps the guard). File deleted at teardown: `local/138` absent on 2026-11-17. | closed |
| T-138-05 | Information disclosure | Session cookie jar and parse output in `local/138/` | low | mitigate | `local/138/cookies.txt` is gitignored (`.gitignore:31` `local/`); `local/138` removed, confirmed absent on 2026-11-17. | closed |
| T-138-06 | Tampering | `scripts/seed-demo.sh` TRUNCATE target | low | mitigate | Two-layer guard in `seed-demo.sh` (URL name pre-check `:57`–`:62`, live database checks) unchanged since `f0f074e6`; run with no `DEMO_DATABASE_URL` override. | closed |
| T-138-07 | Information disclosure (stale demo DB mistaken for real data) | `futbold_demo` after the check | low | mitigate | TEARDOWN-OK recorded twice (`138-BROWSER-CHECK.md:94`–`:95`). Re-confirmed 2026-11-17: no `futbold_demo` in `psql -l`, :8080 has no listener. | closed |
| T-138-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and zero new dependencies (`tech-stack.added: []`). | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

SUMMARY threat flags: 138-01 reports none (no new endpoint, input or dependency); 138-02 has no
Threat Flags section. The 138-02 rule 2(b) backend fix (`@EntityGraph` on
`PlayerMatchStatRepository.findByMatchIdAndSource`) changes fetch shape only, adds no input, and
is covered by `CsvImportReimportParseIT`.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-138-SC | T-138-SC | No dependency is installed or added, so there is no supply-chain surface to mitigate. | plan-time disposition (138-01, 138-02) | 2026-11-17 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-17 | 8 | 8 | 0 | /gsd-secure-phase orchestrator (L1 grep-depth; auditor short-circuited: ASVS 1, register authored at plan time, threats_open 0) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-17
