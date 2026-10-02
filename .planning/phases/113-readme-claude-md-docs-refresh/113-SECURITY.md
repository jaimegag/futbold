---
phase: "113"
slug: "readme-claude-md-docs-refresh"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-01"
---

# Phase 113 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibrated per CLAUDE.md rule 4.** This phase takes no untrusted external input. It edits two
markdown files and replaces six README images captured from a local synthetic database. The register
below is the plan-time register of realistic failure modes, not a full STRIDE enumeration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| local database to committed image | Whatever the demo backend reads ends up as pixels in a public README image | Roster names/photos; the real `futbold` DB holds minors' PII (high) |
| shell environment to browser bundle | Branding comes from process env; an exported variable silently rebrands later sessions | Team name / logo env vars (low) |
| live docs to CI | README.md and CLAUDE.md are in `doc-links.test.sh`'s scan set, which gates `deploy` in both workflows via `test-scripts` | Repo-relative paths (none sensitive) |
| local commit to CI | README.md and `docs/images/` are read by `doc-links.test.sh` and `seed-demo.test.sh` in `test-scripts` | Committed files (none sensitive) |
| demo state to the operator's machine | A leftover `futbold_demo` or demo server can be mistaken for real data | Synthetic data (low) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-113-01 | Information disclosure | the six captured images | high | mitigate | Layered: `ps eww` on :8080 showed `SPRING_DATASOURCE_URL=…/futbold_demo` before any page load and before the re-shoot; :5173 showed `VITE_TEAM_NAME=Riverbend`; `scripts/seed-demo.sql:11` seeds `photo_url` NULL on every row and `document.images` was empty on every page; per-image name allowlist passed; operator approval recorded ("approved", 113-01-SUMMARY). | closed |
| T-113-02 | Information disclosure | share tokens | low | mitigate | `player_access_tokens` held 0 rows; Pitch view captured as `/players/9` with no `?token=`; no URL bar, share link or token in any image (113-01-SUMMARY). | closed |
| T-113-03 | Tampering | the real `futbold` database | medium | mitigate | `scripts/seed-demo.sh:22-62` guard refuses non-localhost hosts, query strings, failover lists and any DB name other than `futbold_demo`; `DEMO_DATABASE_URL` not overridden; demo backend read `futbold_demo` via one-shot prefix. | closed |
| T-113-04 | Tampering | developer shell and bundle branding | low | mitigate | `env \| grep -cE '^(VITE_\|SPRING_)'` printed 0; frontend dotfile listing identical to the before-capture record (113-01-SUMMARY); restored listeners carry 0 SPRING_/VITE_ tokens (113-03-SUMMARY). | closed |
| T-113-05 | Denial of service | both deploy workflows | medium | mitigate | New citations (`docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md`, `scripts/__tests__/README.md`) all resolve; `doc-links.test.sh` passes on working tree and in Plan 03's clean worktree; re-run at audit time: `=== DOC-LINKS PASSED ===`. | closed |
| T-113-06 | Tampering | CLAUDE.md guidance | low | mitigate | numstat vs `cff3aaec` = `2 2 CLAUDE.md`; `archive-policy.test.sh` 11 passed, 0 failed (113-02-SUMMARY). | closed |
| T-113-07 | Repudiation (doc accuracy) | README Features and Testing | low | mitigate | Every feature bullet fact-checked against a named source file (`types/player.ts`, `App.tsx`, `PlayerDetailPage.tsx`, `GetLinkDialog.tsx`, etc., 113-02-SUMMARY); commands copied from CLAUDE.md Testing & Verification; code review (113-REVIEW.md) found no inaccurate claim left unresolved. | closed |
| T-113-08 | Denial of service | both deploy workflows | medium | mitigate | Clean `git worktree add --detach` at HEAD: doc-links 6/0, archive-policy 11/0, seed-demo 55/0; worktree removed (`git worktree list` shows main only); images + README row landed in one commit `bf121053`. | closed |
| T-113-09 | Tampering | `futbold_demo` left on the machine | low | mitigate | `dropdb futbold_demo` succeeded; re-checked at audit time: `psql -l \| grep -c futbold_demo` = 0. | closed |
| T-113-10 | Denial of service | the operator's normal dev servers | low | mitigate | Restored from recorded command/cwd with no env prefixes, both probed (113-03-SUMMARY TEARDOWN_OK / RESTORED_OK). Now `nohup`-detached rather than shell children — noted deviation, not a gap. | closed |
| T-113-11 | Information disclosure | the committed images | medium | mitigate | Approval precondition met; commit `bf121053` file list is exactly the seven paths (README.md + six PNGs), verified at audit time with `git show --stat`. | closed |
| T-113-SC | Tampering | npm / pip / cargo installs | low | accept | No install task and zero new dependencies across Plans 01–03. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-113-01 | T-113-SC | No install step and no new dependency in any of the three plans; image work used preinstalled `sips`, `screencapture`, `swift`. Accepted at plan time. | operator (plan-time disposition) | 2026-10-01 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-01 | 12 | 12 | 0 | /gsd-secure-phase (orchestrator, L1 short-circuit — register authored at plan time, ASVS 1, no auditor spawn) |

Threat Flags from SUMMARYs: 113-02 "None. Docs-only; no new surface."; 113-01 and 113-03 carry no
Threat Flags section. No new threats added.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-01
