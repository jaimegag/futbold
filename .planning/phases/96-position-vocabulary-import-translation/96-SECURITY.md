---
phase: "96"
slug: "position-vocabulary-import-translation"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-16"
---

# Phase 96 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Register origin:** `register_authored_at_plan_time: true` — both `96-01-PLAN.md` and
`96-02-PLAN.md` carried a `<threat_model>` block authored before execution. This is a verification
of pre-declared threats, not a retroactive STRIDE reconstruction.

**Sizing note.** Both plans state the register is deliberately short per CLAUDE.md calibration
rule 4: this phase adds two enum values, three derived-map entries and a two-entry lookup table,
creates no endpoint, no auth surface, no new dependency and no package-manager install, and takes
no untrusted external input beyond a manager-supplied CSV the app already parses. A full STRIDE
enumeration would be theatre for a two-user app. There is no `T-96-SC` supply-chain row because
neither plan installs anything.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| manager browser → `/api/import/parse` | Pre-existing boundary, unchanged by this phase — same authenticated manager role, same endpoint, same parser | Manager-supplied SubTime CSV |
| gitignored `local/` → git index | The only boundary this phase creates. Crossed if fixture anonymization is incomplete | Real children's first names, jersey numbers, opponent club, match date |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-96-01 | Tampering | CsvImportService translation table / import position vocabulary | medium | accept | Residual R-96-01. A position code outside the vocabulary and outside the two-entry table still stores raw and later 400s the manual stats editor. Accepted, not closed, by D-96-08 — a strict import-side check was rejected because no real 9v9 SubTime file had been captured when the decision was made, so rejecting an unanticipated code risked blocking a legitimate import. Extension point is the two-entry table. | closed (accepted) |
| T-96-02 | Information Disclosure | committed CSV fixtures | high | mitigate | D-96-09 anonymization plus `local/` gitignored. Verified by repo-wide sweep — see evidence below. | closed |
| T-96-03 | Tampering | the two duplicated vocabulary sources | low | mitigate | Two existing drift guards whose `EXPECTED` lists hardcode the vocabulary independently, plus compile-time `Record<Position, …>` coupling on `PITCH` and `COLUMN_RANK`. No new guard warranted. | closed |
| T-96-04 | Tampering | fixture canonical header shape | medium | mitigate | Per-fixture header acceptance criteria; `CsvParserTest` / `CsvImportServiceTest` fail loudly on a mis-shaped header. | closed |
| T-96-05 | Tampering | CsvParserTest coverage | medium | mitigate | Nine `Opp Goal` events made an explicit acceptance criterion; `git diff` proof that inline-synthetic tests below the fixture-keyed block are byte-unchanged. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Verification Evidence

Each closure below was verified directly during the Phase 96 execute/verify run, not asserted from
the plan text.

**T-96-02 (high — the one that mattered).** A repo-wide PII sweep compared every capitalized token
in both gitignored source exports (`local/GreenAsphalt.csv`, `local/Home-Ironbound-09132026_2.csv`)
against all tracked files. Final result: **clean** — no real player name from either export appears
in any tracked file. `git ls-files local/` is empty and `git check-ignore` confirms `local/` is
ignored.

That sweep was not a rubber stamp — it **found two genuine leaks**, both now fixed:

1. `275f062a` — a real child's first name left in a `CsvImportServiceTest.java` comment by the
   anonymization pass (surfaced as WR-01 in `96-REVIEW.md`; the assertion below it was always
   correct, only the comment was stale).
2. `88403bc6` — a **pre-existing** leak outside this phase's scope: `scripts/__tests__/csv-cleanup-dirty.csv`
   carried five real children's first names across 12 occurrences, plus the real team code,
   opponent and match date, committed since Phase 43 (`ce9ef56f`). Fixed at operator direction as a
   deliberate scope extension, with byte-level substitution preserving the leading UTF-8 BOM and all
   load-bearing trailing whitespace; `csv-cleanup.test.sh` holds at 13/13 with its self-count intact.

**T-96-03.** `PositionTest.java` and `position.test.ts` `EXPECTED` lists read byte-for-byte
identical, element for element, at 16 codes. Both guards pass.

**T-96-04.** Canonical headers confirmed on both committed fixtures — 9v9 carries `LF`/`RF`, 7v7
does not, and `Number` appears only in the whitespace-indented verbose block (D-96-10), never in a
canonical stats header. `CsvParserTest` 21/21, `CsvImportServiceTest` 9/9.

**T-96-05.** Nine `Opp Goal` lines confirmed present in the refreshed 7v7 fixture, matching the
source export's own count exactly. The `Felix. M`/`Felix. S` name-disambiguation pair and the single
empty `Number` cell both survive.

**Whole-phase gates.** `mvn -B verify` 90/90 with all seven Testcontainers ITs executed and none
skipped; frontend lint clean, 440/440 vitest, `npm run build` green; `csv-cleanup.test.sh` 13/13,
`ci-wiring.test.sh` 41/41, `doc-links.test.sh` 6/6 — each matching its README assertion count.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-96-01 | T-96-01 | The import path stays permissive by design (D-96-08). A position code outside the 16-code vocabulary and outside the two-entry translation table is stored raw and surfaces later as a 400 from the manual stats editor. A strict import-side check was considered and rejected: at decision time no real 9v9 SubTime export had been captured, so rejecting an unanticipated code risked blocking a legitimate import. Severity medium — below the `high` blocking threshold. Extension point is the named two-entry table, extended by adding entries. | Operator (D-96-08, `96-CONTEXT.md`) | 2026-09-16 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-16 | 5 | 5 | 0 | Claude (`/gsd-secure-phase 96`) |

**Auditor spawn:** none. `secure-phase.md` Step 3's short-circuit rule applies verbatim —
`threats_open: 0` AND `register_authored_at_plan_time: true` AND `asvs_level == 1` → skip directly
to the SECURITY.md write, since L1 grep-depth classification is sufficient at ASVS 1. Had
`asvs_level` been ≥ 2, the rule would have required a `gsd-security-auditor` spawn for L2/L3
boundary and trace checks regardless of the clean register.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-16
