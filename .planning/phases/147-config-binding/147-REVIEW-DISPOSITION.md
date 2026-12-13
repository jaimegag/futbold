---
phase: 147
review: 147-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "SecurityPropertiesTest fails when common prod env vars are exported in the shell"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "StorageConfigTest no longer covers the `R2_*` env-var contract it used to cover"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "`RequiredProperty` rejects a real credential that contains a literal `${`"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "The records' generated `toString()` prints secrets"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "The R2 runbook's new troubleshooting row gives a fix that contradicts its own cause"
  - id: IN-04
    severity: info
    disposition: fixed
    title: "README says passwords are stored as `{noop}`-prefixed plaintext, but the code stores bcrypt (pre-existing)"
open: 0
total: 6
recorded: 2026-12-13T00:00:00.000Z
---

# Phase 147: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | `e7993172` (green with `MANAGER_USERNAME`/`ALLOWED_ORIGIN`/`VIEWER_PASSWORD` exported) |
| WR-02 | warning | fixed | `2a186213` (red-checked by renaming a `${R2_...}` key) |
| IN-01 | info | fixed | `1a0c6b3e` (regression test `unclosedPlaceholderTokenInAValueBinds`) |
| IN-02 | info | fixed | `5f0f806a` |
| IN-03 | info | fixed | `94f0523a` |
| IN-04 | info | fixed | `09c69112` (README + CLAUDE.md § Authentication), `f31aa195` (same sentence in `docs/CLOUD-RUN-SETUP.md`, `docs/RAILWAY-SETUP.md`) |

Fixer pass: `147-REVIEW-FIX.md`. Rule 2(b) of CLAUDE.md: all findings fixed in-phase; no residuals.
Post-fix gates: `./mvnw -B verify` BUILD SUCCESS (214 surefire, 129 failsafe, 0 failures); `doc-links.test.sh` 7/0 in a clean worktree.
