---
phase: "149"
slug: "toggle-tap-area"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
block_on: high
register_authored_at_plan_time: true
created: "2026-12-16"
---

# Phase 149 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4: this phase takes no untrusted external input.** The change adds two
Tailwind utilities (`py-1 -my-1`) to one client-side button in `TopPerformersTable.tsx`. The register lists
the realistic local failure modes of the Task 2 browser check, not a STRIDE enumeration. SUMMARY Threat
Flags: none (no new network, auth or file surface).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local databases | The browser check rebinds the :8080 backend from the real local `futbold` database to the throwaway `futbold_demo` and back, and the teardown drops a database by name. | Minors' names in `futbold` (must not be read or shown); fabricated demo data in `futbold_demo` |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-149-01 | Information disclosure | :8080 datasource during the browser check | medium | mitigate | DEMO-STACK-OK printed before any page opened (`149-BROWSER-CHECK.md` line 7; `149-01-SUMMARY.md`); the record names ids and counts only; no image files in the phase diff (`149-VERIFICATION.md` P3: HOLDS) | closed |
| T-149-02 | Tampering | the tie-tweak UPDATE and the teardown's dropdb | medium | mitigate | UPDATE ran against `futbold_demo` only (`UPDATE 5`, "No committed file changed", `149-BROWSER-CHECK.md` line 8); `dropdb futbold_demo` at 0 sessions (line 36); RECORD-OK printed; `git diff --quiet c822abae HEAD -- scripts/seed-demo.sql scripts/seed-demo.sh` exits 0 and `psql -l` lists `futbold`, no `futbold_demo` (`149-VERIFICATION.md` P4 and truth 9) | closed |
| T-149-03 | Denial of service | the developer's :8080 backend after the check | low | mitigate | Step 1 pre-check recorded RESTORE-FUTBOLD; teardown restarted :8080 with `SPRING_PROFILES_ACTIVE=local` only (pid 59247) and printed RESTORE-FUTBOLD (`149-BROWSER-CHECK.md` lines 6, 34); verifier confirmed no `SPRING_DATASOURCE_URL` on the live process (`149-VERIFICATION.md` truth 9) | closed |
| T-149-04 | Tampering | the toggle's accessible name (Phase 143 voice-control regression) | low | mitigate | Test commit `07051c94` is 34 insertions, 0 deletions, and looks each toggle up by exact `name` and `description` on both variants; feat commit `3978fc3b` touches only `TopPerformersTable.tsx`; the G-143-2 tests (`TopPerformersTable.test.tsx:581`) are unedited | closed |
| T-149-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and no new dependency | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-149-01 | T-149-SC | The phase adds no dependency and runs no install, so the package-legitimacy gate has nothing to check. | plan-time threat model (149-01-PLAN.md) | 2026-12-16 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-16 | 5 | 5 | 0 | /gsd-secure-phase orchestrator (L1 short-circuit: register authored at plan time, ASVS 1, evidence checked by grep against the record, the verification report and git) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-16
