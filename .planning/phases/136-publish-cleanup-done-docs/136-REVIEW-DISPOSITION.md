# Phase 136: Review Disposition

Source review: `136-REVIEW.md` (not edited). Findings: 0 critical, 1 warning, 3 info. WR-01, IN-01 and IN-02 were fixed in one commit under CLAUDE.md rule 2(b). WR-01 is behavior a test can observe: the existing `deploy-cloudrun-resolution.test.sh` pins the exact `docker build` command lines, so updating those two pinned lines is the regression test. It was red-checked: with the script fix stashed the suite fails, and with it the suite reads `Results: 41 passed, 0 failed`. IN-01 and IN-02 are prose-only fixes. IN-03 proposes a new guard, so it is a named residual under rule 2(a). After the fix, `doc-links.test.sh` read 6/0 and `archive-policy.test.sh` 11/0.

| ID | Severity | File | Disposition | Commit | Note |
|---|---|---|---|---|---|
| WR-01 | Warning | scripts/deploy-cloudrun.sh | fixed | 2ff721b2 | Both `docker build` calls carry `--pull`, so a stale cached `nginx:alpine` cannot reintroduce the brotli/curl CVEs whose upgrade line 136-06 dropped. A comment above the backend build says why. |
| IN-01 | Info | CLAUDE.md | fixed | 2ff721b2 | The force-push line now says it is the only force-push of `main`, and that the push policy otherwise allows forcing only a moved version tag at a milestone close. The same correction was made to the operator's push-policy memory note (outside the repo). |
| IN-02 | Info | CLAUDE.md | fixed | 2ff721b2 | The DB-migration test bullet names client major 16 and points to `docs/DB-MIGRATION.md`. |
| IN-03 | Info | scripts/__tests__/db-migration.integration.test.sh | residual | — | NAMED RESIDUAL R3 (rule 2(a), joins 136-06's R1/R2): the preflight checks that `psql`/`pg_dump` exist, not their major. A version check would be a new guard. A mismatch already reds the test loudly (red run of 136-06), and CI pins client 16. |
