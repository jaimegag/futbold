---
phase: "122"
slug: "position-mapping-doc"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-16"
---

# Phase 122 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4: a docs-only phase with no untrusted external input, and no new
endpoint, field, code path or dependency. The register is the plan's own
(`122-01-PLAN.md` `<threat_model>`): wrong statement, broken citation, leaked name, scope creep.
ASVS L1, block on high, no entry is high. The SUMMARY raised no threat flags.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Repo docs → reader | The manager, and anyone browsing the public repo, reads `docs/POSITION-MAPPING.md`. It takes no input | Position-label mapping rules (public); must carry no personal data |
| Live docs → CI | `docs/*.md` and `README.md` are in the doc-links scan set. That gate runs in `test-scripts`, which gates `deploy` in both workflows | Repo-relative path citations |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-122-01 | Tampering | docs/POSITION-MAPPING.md tables and prose | medium | mitigate | One-time `translate()` scratch run shows zero diffs against all 25 mapped rows (`122-01-SUMMARY.md`, Row check). TABLES_OK exact-set diff and MESSAGES_OK verbatim-refusal check both re-run green against `f553a465` on 2026-10-16 | closed |
| T-122-02 | Denial of service | doc-links gate, test-scripts, both deploys | medium | mitigate | Doc-links passed in a clean throwaway worktree of `f553a465` (`Results: 6 passed, 0 failed`, `=== DOC-LINKS PASSED ===`), re-run by the orchestrator on 2026-10-16. CONTENT_OK green | closed |
| T-122-03 | Information disclosure | docs/POSITION-MAPPING.md content (player or team names) | medium | mitigate | CONTENT_OK derives every fixture first name and asserts that none appears in the doc. Re-run green 2026-10-16 | closed |
| T-122-04 | Tampering | backend, frontend, scripts, .github files | low | mitigate | SCOPE_OK green. `git diff 8ad7831d HEAD -- backend frontend scripts .github` is empty | closed |
| T-122-05 | Tampering | scratch row check left in the repo | low | mitigate | No `rowcheck` directory under the session temp root. `git ls-files` has no match. `git status --porcelain` is clean (checked 2026-10-16) | closed |
| T-122-SC | Tampering | npm / pip / cargo installs | low | accept | See R-122-01 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-122-01 | T-122-SC | No install task and no new dependency. The scratch check used the JDK and Maven the backend already requires | plan (122-01-PLAN.md threat model) | 2026-10-16 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-16 | 6 | 6 | 0 | /gsd-secure-phase (L1 short-circuit, orchestrator evidence; dispatched from /gsd-execute-phase 122) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-16
