---
phase: "106"
slug: "match-timeline-substitution-accessibility-refactor"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-25"
---

# Phase 106 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4. The phase takes no untrusted external input: 106-01 restructures
client-side rendering and adds a text node built from an existing integer count, and 106-02 is a
local-only browser check against the dev database. The register is the short list of realistic
failure modes authored in the two PLANs, not a STRIDE enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| none new (106-01) | The session-authenticated `GET /api/matches/{id}/events` behind the timeline is unchanged | none new: an integer count plus fixed ASCII words |
| executor → local dev database, through the running app (106-02) | Throwaway rows are written through the app's own authenticated API, on localhost only | match/event rows (local dev data) |
| screenshots / SUMMARY → git (106-02) | Evidence that could carry real roster names (minors) into a tracked file | player names (PII of minors) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-106-01 | Tampering (integrity of what a screen-reader user hears) | Live region in `MatchEventTimeline.tsx` | low | mitigate | Exact-text tests cover plural (`MatchEventTimeline.test.tsx:854,900`), refetch (`:917`, '3 substitutions hidden'), singular (`:941`), empty-while-shown (`:817` test) and no-region (`:944`). Each was mutation-red-checked (106-01-SUMMARY). Confirmed in a real browser: '2 substitutions hidden' while hidden, '' while shown (106-02-SUMMARY) | closed |
| T-106-02 | Tampering (regression in visible timeline states from the refactor) | Single render path and `TimelineMessage` | low | mitigate | Test diff since phase base `991f9128` is 147 added / 0 removed (D-04). Copy is byte-identical (verified with `od -c` in 106-VERIFICATION). The node-identity test is at `:817`. The full suite passes, 528/528 | closed |
| T-106-03 | Tampering (real match data) | Seeding "Save events" and the cleanup DELETE | medium | mitigate | Events were saved only on `/matches/36`, after psql confirmed the id-to-name mapping. The DELETE came only after a GET confirmed opponent 'ZZ throwaway 106'. The pre-seed and post-cleanup per-match event-count snapshots are identical (106-02-SUMMARY) | closed |
| T-106-04 | Denial of service (data left behind) | Interrupted or failed run | low | mitigate | The idempotency pre-check found 0 leftovers. psql shows 0 'ZZ throwaway 106' matches after cleanup (re-checked 2026-09-25). DELETE returned 204 and both follow-up GETs returned 404 | closed |
| T-106-05 | Information disclosure (minors' names) | Screenshots and the SUMMARY | medium | mitigate | Screenshots are only in `local/106-evidence/`, and `git check-ignore` confirms it is ignored. The untracked-image gate is clean. The SUMMARYs refer to players by id only. The verifier found none of the visible roster names in the phase dir | closed |
| T-106-06 | Repudiation (false evidence) | The 1280/390 viewport claims | low | mitigate | innerWidth 1280 / 390 and matchMedia false / true were measured inside the iframe harness and recorded in 106-02-SUMMARY. The verifier viewed both screenshots and confirmed the desktop and mobile layouts | closed |
| T-106-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and zero new dependencies, so the package-legitimacy gate does not fire | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-106-01 | T-106-SC | No dependency was added or installed in this phase | plan-time disposition (106-01/106-02 PLAN) | 2026-09-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-25 | 7 | 7 | 0 | orchestrator, L1 evidence check (register authored at plan time, ASVS 1, so the auditor spawn is skipped per secure-phase Step 3) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-25
