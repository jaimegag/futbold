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
  - id: R2-WR-01
    severity: warning
    disposition: fixed
    title: "G-147-1 test's end state accepts one photo where it promises two (card and header)"
  - id: R2-IN-01
    severity: info
    disposition: fixed
    title: "Helper comment says it lists the per-player keys the detail page reads, but two are deliberately left out"
  - id: R2-IN-02
    severity: info
    disposition: fixed
    title: "Match-stat, match and import mutations still invalidate only players.all, so the player page shows stale totals (pre-existing)"
  - id: R3-WR-01
    severity: warning
    disposition: fixed
    title: "Import and match delete leave the player page's By Tournament list stale"
  - id: R3-WR-02
    severity: warning
    disposition: fixed
    title: "Score, status, delete and import never refresh League standings"
  - id: R3-WR-03
    severity: warning
    disposition: fixed
    title: "Stat writes refresh /stats aggregates but not the position breakdown or the per-player breakdown dialog"
  - id: R3-IN-01
    severity: info
    disposition: fixed
    title: "useUpdateSquad pairs an every-player detailAll invalidation with a comment arguing for affected-player scoping"
  - id: R3-IN-02
    severity: info
    disposition: fixed
    title: "detailAll JSDoc trigger list includes a write that must not use it and omits one that should"
  - id: R3-X-01
    severity: warning
    disposition: fixed
    title: "useUpdateTournament leaves the player page's By Season card stats, the seasons list and the manager By Tournament list stale"
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Import History's Match column goes stale after a match edit or delete; matrix row R-21 is wrong"
open: 0
total: 16
recorded: 2026-12-14T07:00:00.000Z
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
| R2-WR-01 | warning | fixed | `5733eb13` (end-state assertion is now `toHaveLength(2)`) |
| R2-IN-01 | info | fixed | `8a8e3670` |
| R2-IN-02 | info | fixed | `0dfc6a6c`, `c23eed85` (routed at UAT test 4 to gap-closure plan 147-04; regression test G-147-4 in useStatsMutations.test.ts, red-checked) |
| R3-WR-01 | warning | fixed | `19fbd458`, `8648096d` (routed by the operator under rule 2(b) to gap-closure plan 147-05; regression test 147-05 in useMatchMutations.test.ts, red-checked) |
| R3-WR-02 | warning | fixed | `19fbd458`, `8648096d` (routed by the operator under rule 2(b) to gap-closure plan 147-05; regression test 147-05 in useMatchMutations.test.ts, red-checked) |
| R3-WR-03 | warning | fixed | `19fbd458`, `8648096d` (routed by the operator under rule 2(b) to gap-closure plan 147-05; regression test 147-05 in useMatchMutations.test.ts, red-checked) |
| R3-IN-01 | info | fixed | `8648096d` (comment fix) |
| R3-IN-02 | info | fixed | `19fbd458` (JSDoc fix) |
| R3-X-01 | warning | fixed | `7b977824` (unnumbered note in 147-REVIEW.md's summary and 147-04-SUMMARY's routing note) |
| WR-01 | warning | fixed | `5d8463a6` (hook fix), `ee270ecb` (regression test in useMatchMutations.test.ts, red-checked: `importLogFn` called 1 time, expected 2), `60fc76f9` (matrix R-21 corrected, S-10 recorded); round 4, same defect class as the 147-05 sweep (S-10), fixed in-phase; fixer pass in `147-REVIEW-FIX.md` § Round 4 fixer pass |

Round 1 (plans 01/02, review at `3adf21cb`), ids prefixed `R1-` here because round 2 reuses them. Round 2 (gap-closure plan 147-03, review at `e25087aa`) ids are prefixed `R2-` here because round 3 reuses them. Round-2 IN-02 was routed under rule 2(b) to gap-closure plan 147-04 and fixed there.

Round 1 fixer pass: `147-REVIEW-FIX.md`. Rule 2(b) of CLAUDE.md: all round-1 findings fixed in-phase; no residuals.
Round 1 post-fix gates: `./mvnw -B verify` BUILD SUCCESS (214 surefire, 129 failsafe, 0 failures); `doc-links.test.sh` 7/0 in a clean worktree.

Round 3 (gap-closure plan 147-04, review at `0cd96cb0`) ids are prefixed `R3-` here because round 4 reuses them. The round-3 findings and R3-X-01 were routed under rule 2(b) to gap-closure plan 147-05 and fixed there; 147-05's sweep found nine more gaps of the same class (S-01..S-09), fixed in the same plan and recorded in `147-05-CACHE-MATRIX.md`.

Round 4 (gap-closure plan 147-05, review at `edcac1b8`) is the current `147-REVIEW.md`. Its one finding, WR-01, is fixed (S-10 in `147-05-CACHE-MATRIX.md`); the round-4 fixer pass is appended to `147-REVIEW-FIX.md`. Rule 2(b) of CLAUDE.md: no residuals.
