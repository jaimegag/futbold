# Phase 130: Review Disposition

Source review: `130-REVIEW.md` (not edited). Operator decision: WR-01 fixed now, with no redeploy; it ships with the next Cloud Run deploy.

| ID | Severity | File | Disposition | Commit | Note |
|---|---|---|---|---|---|
| WR-01 | Warning | backend/pom.xml | fixed | a209f9fc | `apache5-client` excluded from the `s3` dependency; `httpcore5.version` and `httpclient5.version` overrides and comments deleted. `dependency:tree` shows no `org.apache.httpcomponents.client5` / `core5` and no `apache5-client` (only legacy 4.x `httpclient`/`httpcore` from the Cloud SQL connector, no findings). `mvn -B test` 201 green; `mvn -B clean verify` green first attempt, 119 ITs, ten `TEST-*IT.xml`, all zero errors/failures/skips; `failsafe-binding.test.sh` 31 passed; jar smoke: Flyway v18, Started FutboldApplication, `http=401`, 0 WARN. Backend rescan re-recorded in commit 3a655661 (backend-deps and backend-image both still only the two D-01 spring-webmvc CRITICALs). |
| IN-01 | Info | backend/pom.xml:11 | fixed | 3d4ca561 | One-line comment at the parent `<version>` pointing at the `<properties>` override block. Comment only; guard still 31 passed. |
| IN-02 | Info | scripts/__tests__/README.md:239 | fixed | 0e9f9f56 | "seven-container Testcontainers run" reworded to "the full Testcontainers IT run". Dated history mentions left alone. `doc-links.test.sh` passes. |
