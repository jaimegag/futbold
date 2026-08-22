---
status: complete
phase: 79-cloud-identity-de-hardcoding
source: [79-01-SUMMARY.md, 79-02-SUMMARY.md, 79-03-SUMMARY.md, 79-04-SUMMARY.md, 79-05-SUMMARY.md]
started: 2026-08-08T00:00:00Z
updated: 2026-08-08T00:00:00Z
completed: 2026-08-08T00:00:00Z
---

## Current Test

number: 3
name: Provisioning script splits identity from shape
expected: |
  `scripts/bootstrap-gcp.sh` hard-fails on the identity and trust-boundary values — `PROJECT_ID`,
  `GITHUB_REPO` (which gates the Workload Identity Federation trust condition), and the apex domain
  — while defaulting the shape values: region, Artifact Registry repo name, Cloud SQL
  instance/database/user, and the WIF pool/provider names.
awaiting: none — all tests complete

## Tests

### 1. Unencoded `@` in a database name aborts with an accurate message
expected: derive_target_db on a URL like postgresql://host:5432/db@name aborts naming the '@' and the %40 fix; the original raw-slash message is preserved where a path segment still follows the last '@'
result: pass
evidence: verified live — case A new message, case B original message preserved, case C derives 'futbold'
coverage_id: 79-02/D1
requirement: OPS-15

### 2. Cloud SQL helpers resolve the instance from required config
expected: db-import-cloudsql.sh and db-export-cloudsql.sh take SQL_INSTANCE_CONN from required configuration rather than a hardcoded literal, hard-failing in this file's existing message style when unset — and the importer's preflight sits after the four pinned validation checks so it cannot repoint them
result: pass
evidence: verified live — importer aborts at line 28 on SQL_INSTANCE_CONN; with both unset it aborts at line 18 on CLOUDSQL_DATABASE_URL, proving the pinned checks still fire first
coverage_id: 79-03/D1
requirement: OPS-15

### 3. Provisioning script splits identity from shape
expected: bootstrap-gcp.sh requires PROJECT_ID, GITHUB_REPO, and the apex domain (identity and trust-boundary values, hard-fail); defaults region, AR repo name, Cloud SQL instance/database/user, and WIF pool/provider names (shape values)
result: pass
evidence: verified live — aborts at lines 7/8/9 citing D-02, each before any gcloud call; nine shape values confirmed defaulted via ${VAR:-default}
coverage_id: 79-03/D3
requirement: OPS-16

### 4. deploy-cloudrun.sh resolves identity from configuration
expected: The deploy script resolves every identity value from local/deploy.env or the shell, hard-fails on missing required values, and echoes the resolved target before any mutating call
result: pass
source: automated
coverage_id: 79-01/D1
requirement: OPS-16

### 5. Emitted command lines byte-identical to HEAD
expected: The gcloud/docker command lines the script emits after parameterization are byte-identical to the pre-change baseline, including --port=80
result: pass
source: automated
coverage_id: 79-01/D2
requirement: OPS-16
evidence: deploy-cloudrun-resolution.test.sh — 39 assertions, 0 failed

### 6. Boundary rule and golden matrix unchanged
expected: The userinfo/host split rule is unchanged and no pinned golden-matrix case is re-pinned; the guard suite grows without deletions
result: pass
source: automated
coverage_id: 79-02/D2
requirement: OPS-15
evidence: confirm-target.test.sh 107 -> 124 assertions, 0 deleted, 0 failed

### 7. No bypass lever added to the guard
expected: The guard gains no environment variable, flag, or argument that skips the parse or the type-to-confirm comparison
result: pass
source: automated
coverage_id: 79-02/D3
requirement: OPS-15

### 8. Integration suite byte-identical
expected: db-migration.integration.test.sh is unmodified at its pinned SHA-256 and still passes
result: pass
source: automated
coverage_id: 79-02/D4
requirement: OPS-15
evidence: sha256 504216b0...31d1 unchanged; 70 passed, 0 failed (Docker up, genuine run)

### 9. Pinned importer assertions not repointed
expected: The four pinned abort-message assertions in confirm-target.test.sh still fire in their original order after the new preflight is added
result: pass
source: automated
coverage_id: 79-03/D2
requirement: OPS-15

### 10. Service-account variable naming collision removed
expected: bootstrap-gcp.sh's RUNTIME_SA/DEPLOYER_SA renamed to *_NAME across all composition sites, removing the collision with deploy-cloudrun.sh
result: pass
source: automated
coverage_id: 79-03/D4
requirement: OPS-16

### 11. gcloud invocations unchanged in the helpers
expected: Every gcloud invocation's flags and ordering in the three scripts are unchanged from HEAD
result: pass
source: automated
coverage_id: 79-03/D5
requirement: OPS-16

### 12. Zero identity literals in the helpers
expected: No real project id, instance name, or hostname remains in db-import-cloudsql.sh, db-export-cloudsql.sh, or bootstrap-gcp.sh
result: pass
source: automated
coverage_id: 79-03/D6
requirement: OPS-16

### 13. CI workflow sources identity from repo config
expected: ci-cloudrun.yml resolves project id, region, AR repo, service names, service accounts, SQL instance, and VITE_API_URL from secrets.*/vars.* per the amended D-05 naming contract
result: pass
source: automated
coverage_id: 79-04/D1
requirement: OPS-16

### 14. Double Cloud SQL hardcode closed
expected: Both the env: block and the inline --set-cloudsql-instances resolve from one source; the workflow contains zero identity literals
result: pass
source: automated
coverage_id: 79-04/D2
requirement: OPS-16
evidence: remote origin/main copy verified — 0 example-project-000000 hits, --set-cloudsql-instances reads ${{ env.SQL_INSTANCE_CONN }}

### 15. Preflight fails before any build
expected: A dispatch with incomplete repository configuration fails before building or pushing an image, naming every missing value
result: pass
source: automated
coverage_id: 79-04/D3
requirement: OPS-16

### 16. Runbook documents the full configuration contract
expected: CLOUD-RUN-SETUP.md documents all ten repository secrets/variables with CLI and browser routes, and local/deploy.env for the script path
result: pass
source: automated
coverage_id: 79-05/D1
requirement: OPS-16

### 17. Docs stop naming the live deployment
expected: DB-MIGRATION.md and backend/README.md no longer carry the real project id or subdomain label; the guard section is untouched
result: pass
source: automated
coverage_id: 79-05/D2
requirement: OPS-16

### 18. Repo-wide zero-hit proof
expected: A repo-wide search for the real project id, project number, and production hostname returns zero committed hits outside .planning/
result: pass
source: automated
coverage_id: 79-05/D3
requirement: OPS-16

### 19. Pattern-based regression gate with teeth
expected: identity-scrub.test.sh catches structural identity shapes and is proven to fail on injection, not merely asserted
result: pass
source: automated
coverage_id: 79-05/D4
requirement: OPS-16
evidence: 45 assertions, 0 failed; teeth-proofed by injection spot-check
note: gate is pattern-based by design and does NOT cover arbitrary production hostnames — 79-05 discloses this; hostname coverage rests on the one-time repo-wide search (test 18), re-verified by the phase verifier

### 20. Live CI deploy succeeds from repo configuration
expected: A real workflow_dispatch completes successfully with identity sourced from repository secrets/variables
result: pass
source: automated
coverage_id: 79-05/D5
requirement: OPS-16
evidence: run 31260616734 at headSha 851b98f — test-backend, test-frontend, test-scripts, deploy all success; preflight, both builds/pushes, both deploys ran

### 21. Deploy invariants survive parameterization
expected: --port=80 on the frontend and --min-instances=1 on the backend survive the rewrite and are asserted
result: pass
source: automated
coverage_id: 79-05/D6
requirement: OPS-16
evidence: present in remote workflow and deploy logs; live check frontend HTTP 200, backend HTTP 401 on /api/auth/me

## Summary

total: 21
passed: 21
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none]

## Notes

- 18 of 21 deliverables were deterministically auto-covered by passing tests (`uat classify-coverage`
  returned `mode: coverage` for all five summaries); only the 3 `human_judgment` entries were
  presented.
- All three human checkpoints were exercised live by the operator against the shipped code, not
  accepted on report.
- Test 3's `GITHUB_REPO` requirement covers a value absent from CONTEXT's 26-hit scrub table. It is
  not a GCP identifier — it gates which repository may assume the deployer identity via Workload
  Identity Federation — and was ruled in scope deliberately during planning.
- Three follow-ups filed rather than absorbed silently: the backend-origin two-name coupling
  (`27278b2`), the remaining D-06 region literals in the Cloud Run runbook (`1ffa04d`), and the
  missing executable bit on the two new suites, tagged for Phase 80 (`48e0544`).
