---
phase: "133"
slug: "carried-forward-residuals-sweep"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-30"
---

# Phase 133 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

This phase takes no untrusted external input (CLAUDE.md calibration rule 4): one test-file change,
a local browser measurement, a read-only tooling probe and planning-record edits. The register
lists realistic failure modes only. The register was written at plan time (133-01/02/03-PLAN.md),
ASVS level 1, so the evidence below is at grep depth and no auditor was spawned.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser session → local backend | The 133-01 measurement runs signed in as the manager against the local database | Player-link tokens (stubbed, never fetched) |
| scratch worktree → main checkout | Red-checks and probes mutate files that must never reach a commit | Source and planning files |
| CLAUDE.md → every later session | Read verbatim each session; a wrong version record misleads the next upgrade check | Tooling defect record |
| PROJECT.md / STATE.md → the next milestone's scoping | `/gsd-new-milestone` reads both to decide what is still open | Residual list |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-133-01 | Information disclosure | 133-BROWSER-CHECK.md | medium | mitigate | Record holds M JSON lines and method notes only; zero UUID-shaped strings in it; no player name, screenshot or DOM dump committed (133-01-SUMMARY Threat Flags) | closed |
| T-133-02 | Tampering | real player links in the local database | medium | mitigate | Fetch stub rejects every POST to `/api/player/<id>/token`; 133-BROWSER-CHECK.md lines 13–24 record one GET per view, no POST, and "Yes, regenerate" never clicked | closed |
| T-133-03 | Tampering | red-check mutations | low | mitigate | Red-check ran in a `mktemp -d` worktree, removed afterwards (133-01-SUMMARY); `frontend/src/features/roster/GetLinkDialog.test.tsx` is the only frontend/backend file changed since the phase base; `git worktree list` shows main only | closed |
| T-133-04 | Repudiation | the defect-2 version record | medium | mitigate | CLAUDE.md:626 bold lead reads "Still broken on 1.18.0", and CLAUDE.md:636 states 1.17.0 was never probed rather than claiming an unbroken run | closed |
| T-133-05 | Denial of service | a dead citation in CLAUDE.md | low | mitigate | `doc-links.test.sh` in a clean detached worktree of HEAD: `=== DOC-LINKS PASSED ===` (2026-10-30) | closed |
| T-133-06 | Tampering | probe and doc-links worktrees | low | mitigate | `git worktree list` shows only the main checkout | closed |
| T-133-07 | Repudiation | the carried-forward list | medium | mitigate | PROJECT.md carries exactly 8 struck bullets marked "in Phase 133", each with its reason (lines 947–961) | closed |
| T-133-08 | Tampering | history: struck bullets, archives, todos, seeds, REVIEW.md | medium | mitigate | Diff from the phase base touches nothing under `.planning/todos`, `.planning/milestones` or `.planning/seeds`; the only REVIEW.md in the diff is the phase's own new `133-REVIEW.md` | closed |
| T-133-09 | Denial of service | a dead citation in STATE.md | low | mitigate | Same clean-worktree doc-links run as T-133-05: passed | closed |
| T-133-SC | Tampering | package installs | low | accept | No `package.json`, `package-lock.json` or `pom.xml` change since the phase base | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-133-01 | T-133-SC | No package was installed, added or upgraded by any 133 plan, so there is no supply-chain surface to mitigate | plan-time register (133-01/02/03) | 2026-10-30 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-30 | 10 | 10 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-30
