---
phase: 147
review: 147-REVIEW.md
titles: json
findings:
  - id: R1-WR-01
    severity: warning
    disposition: fixed
    title: "SecurityPropertiesTest fails when common prod env vars are exported in the shell"
  - id: R1-WR-02
    severity: warning
    disposition: fixed
    title: "StorageConfigTest no longer covers the `R2_*` env-var contract it used to cover"
  - id: R1-IN-01
    severity: info
    disposition: fixed
    title: "`RequiredProperty` rejects a real credential that contains a literal `${`"
  - id: R1-IN-02
    severity: info
    disposition: fixed
    title: "The records' generated `toString()` prints secrets"
  - id: R1-IN-03
    severity: info
    disposition: fixed
    title: "The R2 runbook's new troubleshooting row gives a fix that contradicts its own cause"
  - id: R1-IN-04
    severity: info
    disposition: fixed
    title: "README says passwords are stored as `{noop}`-prefixed plaintext, but the code stores bcrypt (pre-existing)"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "G-147-1 test's end state accepts one photo where it promises two (card and header)"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Helper comment says it lists the per-player keys the detail page reads, but two are deliberately left out"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "Match-stat, match and import mutations still invalidate only players.all, so the player page shows stale totals (pre-existing)"
open: 0
total: 9
recorded: 2026-12-14T04:56:35.000Z
---

# Phase 147: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| R1-WR-01 | warning | fixed | `e7993172` (green with `MANAGER_USERNAME`/`ALLOWED_ORIGIN`/`VIEWER_PASSWORD` exported) |
| R1-WR-02 | warning | fixed | `2a186213` (red-checked by renaming a `${R2_...}` key) |
| R1-IN-01 | info | fixed | `1a0c6b3e` (regression test `unclosedPlaceholderTokenInAValueBinds`) |
| R1-IN-02 | info | fixed | `5f0f806a` |
| R1-IN-03 | info | fixed | `94f0523a` |
| R1-IN-04 | info | fixed | `09c69112` (README + CLAUDE.md § Authentication), `f31aa195` (same sentence in `docs/CLOUD-RUN-SETUP.md`, `docs/RAILWAY-SETUP.md`) |
| WR-01 | warning | fixed | `5733eb13` (end-state assertion is now `toHaveLength(2)`) |
| IN-01 | info | fixed | `8a8e3670` |
| IN-02 | info | fixed | `0dfc6a6c`, `c23eed85` (routed at UAT test 4 to gap-closure plan 147-04; regression test G-147-4 in useStatsMutations.test.ts, red-checked) |

Round 1 (plans 01/02, review at `3adf21cb`), ids prefixed `R1-` here because round 2 reuses them. Round 2 (gap-closure plan 147-03) is the current `147-REVIEW.md`. Round-2 IN-02 was routed under rule 2(b) to gap-closure plan 147-04 and fixed there.

Round 1 fixer pass: `147-REVIEW-FIX.md`. Rule 2(b) of CLAUDE.md: all round-1 findings fixed in-phase; no residuals.
Round 1 post-fix gates: `./mvnw -B verify` BUILD SUCCESS (214 surefire, 129 failsafe, 0 failures); `doc-links.test.sh` 7/0 in a clean worktree.
