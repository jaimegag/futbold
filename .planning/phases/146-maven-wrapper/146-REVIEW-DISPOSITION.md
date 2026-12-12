---
phase: 146
review: 146-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "README says the wrapper \"needs only Java 21\". Without `unzip` it fails with a misleading \"might be compromised\" error"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "`VERIFY_CMD` is a dead constant, and its comment says the suite asserts on it"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "The executor allowlist `Bash(./mvnw:*)` does not match the `backend/mvnw …` form the phase documents"
  - id: IN-03
    severity: info
    disposition: residual
    title: "The new `backend/.mvn/` directory is also where `maven.config` is read from. Record it as a named residual, not a guard"
open: 0
total: 4
recorded: 2026-12-12T00:00:00.000Z
---

# Phase 146: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | fixed in 5829b415 (README lists every tool mvnw needs, `unzip` / `curl` or `wget` / `sha256sum` or `shasum`, and names the missing-`unzip` checksum failure as not tampering; one comment line in the backend Dockerfile build stage. Docs-only, a cheap prose fix under rule 2(b). Checked: `eclipse-temurin:21-jdk-alpine` has `unzip`, `sha256sum` and `wget`) |
| IN-01 | info | fixed | fixed in 5829b415 (deleted the unreferenced `VERIFY_CMD` constant and its misleading comment; no verdict function touched; `failsafe-binding.test.sh` 31 passed, 0 failed, FAILSAFE-BINDING PASSED) |
| IN-02 | info | fixed | fixed in 5829b415 (CLAUDE.md executor allowlist adds `Bash(backend/mvnw:*)` for the repo-root form) |
| IN-03 | info | residual | NAMED RESIDUAL: no guard built (rule 1: only a deliberate owner edit adds a `maven.config` skip flag; a new guard would be rule 2(a) hardening). Recorded as cannot-cover item 4 in CLAUDE.md in 5829b415, reworded in the next commit so the doc-link gate does not score an absent path |

After the fixes, `doc-links.test.sh` in a clean worktree read 7 passed, 0 failed (one failure on the first wording, fixed by the rewording commit); `archive-policy` passed.
