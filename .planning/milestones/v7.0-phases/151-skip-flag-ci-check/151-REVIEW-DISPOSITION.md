---
phase: 151
review: 151-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Script header says the check matches by shape, not spellings; the test-selector part is two literal spellings"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Local assert_not_contains uses echo | grep -q under pipefail"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "A NUL byte makes grep treat the file as binary, so the FOUND line does not name the flag"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "An argument of / prints an empty path"
open: 0
total: 4
recorded: 2026-12-20T00:00:00.000Z
---

# Phase 151: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | bab25d2a: the header prose now says the `skip` part is matched by shape and the test-selector part is the literal `-Dtest=` / `-Dit.test=`. The pattern was not widened. NAMED RESIDUAL R-151-01: `--define=test=…` and a split `-D test=…` are not caught. Widening the pattern is rule 2(a) hardening, and the offered `test=` shape would also red-flag tokens like `-Dfoo.latest=1`. CLAUDE.md's bullet already lists exact spellings, so it is accurate |
| IN-01 | info | fixed | bab25d2a: here-string `grep -qF -- … <<<` in the new suite and in the three identical copies (`ci-verify-backend-origin`, `confirm-target`, `deploy-cloudrun-resolution`). All four suites are green |
| IN-02 | info | fixed | bab25d2a: `grep -a`. Regression case 8 is red without the fix (red-check: 22 passed, 2 failed) |
| IN-03 | info | fixed | bab25d2a: `/` keeps its name, and paths are joined as `${MVN_DIR%/}/…`. Regression case 9 is red without the fix |

Reviewer note, not a finding: `--fail-never` and `-Dmaven.test.failure.ignore=true` in `maven.config` would also let a failing build report success. They are not test-skipping flags, D-04 does not claim them, and only a deliberate edit adds them. NAMED RESIDUAL R-151-02 (rule 1 / 2(a)).
