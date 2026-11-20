---
phase: "140"
slug: "verification-records-postgres-18-assessment"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-20"
---

# Phase 140 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Built from the plan-time registers of plans 01 and 02. No untrusted external input reaches the app
(calibration rule 4), so the register lists realistic failure modes of regenerating verification
records and assessing a database upgrade without performing one. ASVS L1, so grep-depth evidence
is enough and the auditor was not spawned (short-circuit: register authored at plan time, nothing
open). Privacy rule observed: labels, counts and paths only.

Evidence is either the sentinel recorded in a SUMMARY or a read-only re-check run at this audit
(2026-11-20, HEAD `e38ff0f6`).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| verifier output → committed record | gsd-verifier writes each regenerated report; only shape-gated reports read from a clean checkout are committed | verification verdicts and digests |
| this workstation → live Cloud SQL instance | read-only `gcloud` describe and list calls | instance metadata (project id must not cross into tracked files) |
| public web docs → the assessment | desk sources read as data, cited with URL and date, never executed | public upgrade facts |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-140-01 | Tampering | `covered_digest` in the five reports | high | mitigate | Digests come from `verification.fingerprint`, never typed (140-01-SUMMARY). Re-checked: all five reports (97, 100, 112, 124, 136) carry `v4:sha256:` digests and `verification.status` reads `passed` for each. | closed |
| T-140-02 | Tampering | live STATE.md, ROADMAP.md, REQUIREMENTS.md, todos | medium | mitigate | The route proof ran in a throwaway worktree, since removed (WORKTREES_CLEAN; `git worktree list` shows main only). The fallback route never called `phase.complete` on main: STATE.md's history shows no commit from the proof. | closed |
| T-140-03 | Repudiation | a report going stale again | low | mitigate | Re-checked: no report's `covered_files` lists `.planning/REQUIREMENTS.md`, `ROADMAP.md` or `STATE.md`. 136's CLAUDE.md exposure is written down (D-07, `covered_files_note`). | closed |
| T-140-04 | Tampering | supersession scoring | medium | mitigate | Each report carries a "Superseded Plan Clauses" section; spot-checked lines name the superseding phase and commit (D-01). No regression surfaced that needed a D-02 fix plan beyond the one recorded in 140-01. | closed |
| T-140-05 | Information disclosure | report text | low | mitigate | B9 (labels and counts only) applied; archived sources were scrubbed in v6.2. | closed |
| T-140-06 | Tampering | live Cloud SQL instance `futbold-db` | high | mitigate | 140-02-SUMMARY lists the three commands run word for word (instances describe, flags list, tiers list) and "No other gcloud verb was run". Re-grep finds no mutating verb. | closed |
| T-140-07 | Information disclosure | `140-PG18-ASSESSMENT.md`, follow-up todo or seed | medium | mitigate | DOC_CLEAN and FOLLOWUP_CLEAN printed (140-02-SUMMARY). Re-checked: the assessment uses only the `<PROJECT_ID>` placeholder. | closed |
| T-140-08 | Tampering | pin files, migration directory | medium | mitigate | NO_UPGRADE_SHIPPED printed. Re-checked: `git diff f94da712 HEAD` over `docker-compose.yml`, `backend/pom.xml`, the migration directory, workflows and the DB-migration test is empty. | closed |
| T-140-09 | Denial of service | local Postgres and its data | low | mitigate | Trial on port 55433 with throwaway names. Re-checked: no postgres container remains (`docker ps -a`). | closed |
| T-140-10 | Repudiation | the go/no-go | low | accept | Every desk claim carries URL and date; the decision (NO-GO) ships nothing and the revisit trigger reopens it. | closed |
| T-140-SC | Tampering | npm / pip / cargo installs | low | accept | Neither plan installs a package; the trial pulled only the official `postgres:18` image. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

T-140-SC appears in both plans' registers with the same disposition; it is listed once.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-140-01 | T-140-10 | Reversible decision with cited, dated sources; nothing ships | plan-time register (140-02) | 2026-11-20 |
| AR-140-02 | T-140-SC | No package-manager install in either plan | plan-time register (140-01, 140-02) | 2026-11-20 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-20 | 11 | 11 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-20
