# TEST-22 Validation Backfill — Triage Ledger

This ledger records the D-101-02 mechanical triage screen applied to each of the ten phases that
never received a `VALIDATION.md` (79, 81, 82, 83, 84, 85, 87, 92, 94, 95). For each phase's
recorded requirements it answers three mechanical questions only — (1) do the phase's own
SUMMARY/VERIFICATION artifacts name an automated test plus a runnable command, (2) does that test
file exist in the live tree today, (3) does that command pass today — never re-deriving from
requirement text what coverage *ought* to exist (D-101-02). Missing at any of the three is
FLAGGED. A test that exists and passes but cannot distinguish the state it claims to guard is
RESIDUAL-VACUITY (D-101-05) — recorded, never closed, and does not count toward the flag count.

| Phase | Requirement | Named automated test | Command run | Result | Verdict |
|---|---|---|---|---|---|
| 81 | BACK-02 | `backend/src/test/java/com/futbold/hygiene/NoDeprecatedMockAnnotationsTest.java` | `mvn -B test -Dtest=NoDeprecatedMockAnnotationsTest,PlayerBuilderDefaultsTest` | `Tests run: 2, Failures: 0` (this class); overall `Tests run: 6, Failures: 0, Errors: 0, Skipped: 0` — `BUILD SUCCESS` | CLEAN |
| 81 | BACK-03 | `backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java` | `mvn -B test -Dtest=NoDeprecatedMockAnnotationsTest,PlayerBuilderDefaultsTest` | `Tests run: 4, Failures: 0` (this class); overall `Tests run: 6, Failures: 0, Errors: 0, Skipped: 0` — `BUILD SUCCESS` | CLEAN |

**Location note (D-101-08):** this ledger deliberately lives inside the phase directory
(`.planning/phases/101-validation-backfill-planning-hygiene/`) rather than directly under
`.planning/`. A tracked file directly under `.planning/` would be a new top-level entry, and
`scripts/__tests__/archive-policy.test.sh` group 2 enumerates those from `git ls-tree HEAD
.planning/` and requires a backtick-quoted classification row in CLAUDE.md for each one — landing
this file there would red that suite, which gates `test-scripts`, which gates `deploy` in both
`.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`. Placing it inside the
phase directory adds no top-level `.planning/` entry, so no table edit is required, and it
archives with the phase at the v5.2 close like every other phase-scoped artifact.
