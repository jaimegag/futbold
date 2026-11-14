# Phase 129 — SEED-001 Assessment (SEC-04)

This document answers one conditional question (D-12): **if the repository goes public (a listed
Future Requirement), which remedy, and is it a go?** It inventories where each real GCP identity
value sits in HEAD and in git history, compares the remedies, and ends in a written go/no-go that a
later milestone can execute without re-deciding.

**Labels only, never values (D-08).** Every value appears here as a label (PROJECT_ID,
PROJECT_NUMBER, SA_RUNTIME, and so on). Writing a real value into this file would add one more
place it lives, and only a history rewrite could undo that, so the commands below read the values
from an untracked file under `local/` and print labels, counts and paths, never the values.

**These are identifiers, not credentials.** No key, token or secret is involved. The deploy
authenticates through Workload Identity Federation with no stored service-account key. The value of
an identifier to an attacker is reconnaissance only (SEED-001).

Measured at commit: ae93974fd74c7af28d9872b6c46fe4739157b553
Measured on: 2026-10-24
History scope: git log --all — 22 local branches, 2 remote-tracking refs, 42 tags (D-09)

## Recreating local/seed-001-values.txt

The values file is untracked by design: `local/` is gitignored (`git check-ignore -q
local/seed-001-values.txt` exits 0). Nothing here depends on it being present in a clone, and the
doc adds no tracked place where a value lives.

**Format.** One `LABEL=value` per line. Lines starting with `#` and blank lines are comments. A
value holds no spaces. The labels in use are the label scheme:

- PROJECT_ID, PROJECT_NUMBER: the project id and number (SEED-001's own text names both).
- SA_RUNTIME, SA_DEPLOYER, SA_COMPUTE_DEFAULT: the service-account addresses (P1).
- SQL_INSTANCE: the bare Cloud SQL instance name. SQL_CONNECTION: the full connection name (P2).
- AR_PATH: the Artifact Registry repository path (P3).
- WIF_POOL, WIF_PROVIDER: the Workload Identity pool and provider ids (P5).
- RUN_HOST_BACKEND, RUN_HOST_BACKEND_PN, RUN_HOST_FRONTEND_PN: the Cloud Run hostnames, in the form
  carrying the service hash and the form carrying the project number (P6).

**Discovery patterns** (extended regex), used to find candidates:

- P1 service accounts: `[A-Za-z0-9._-]+@[A-Za-z0-9.-]*gserviceaccount\.com`
- P2 Cloud SQL connection names: `[A-Za-z0-9][A-Za-z0-9_-]*:[a-z]+-[a-z]+[0-9]+:[A-Za-z0-9][A-Za-z0-9_-]*`
- P3 Artifact Registry paths: `[a-z0-9-]+-docker\.pkg\.dev/[A-Za-z0-9][A-Za-z0-9_-]*/[A-Za-z0-9_-]+`
- P4 project numbers in resource paths: `projects/[0-9]{5,}`
- P5 Workload Identity pools and providers: `workloadIdentityPools/[A-Za-z0-9_-]+(/providers/[A-Za-z0-9_-]+)?`
- P6 Cloud Run hosts: `[a-z0-9-]+(\.[a-z0-9-]+)?\.run\.app`
- P7 buckets: `gs://[a-z0-9._-]+|storage\.googleapis\.com/[a-z0-9._-]+`
- P8 bare project ids in flags and paths: `(--project[= ]|project=|projects/)[a-z][a-z0-9-]{4,28}[a-z0-9]`

**Two passes per pattern.** HEAD pass: `git grep -hoE '<pattern>' HEAD -- . | sort -u`. History
pass: `git log --all -p -G'<pattern>' | grep -oE '<pattern>' | sort -u`. Send both outputs to a
scratch directory outside the repo (they echo values), never to a file in this phase directory.

**Classification rule.** A candidate is *real* when it contains the project id or the project
number, or when a real candidate names it (a pool id named by a real WIF provider path, for
example). Everything else is synthetic, a placeholder, or excluded, as the Discovery section below
records. Add each real candidate as one `LABEL=value` line.

## Re-running the measurement

Run from the repository root. This block prints label, HEAD file count at the measured commit, and
history commit count, tab-separated, and never the value:

```bash
D=.planning/phases/129-security-baseline-review-policy/129-SEED-001-ASSESSMENT.md
V=local/seed-001-values.txt
SHA=$(sed -n 's/^Measured at commit: \([0-9a-f]\{40\}\)$/\1/p' "$D" | head -1)
printf 'label\thead_files\thistory_commits\n'
grep -vE '^[[:space:]]*(#|$)' "$V" | while IFS='=' read -r label val; do
  h=$(git grep -lF -e "$val" "$SHA" -- . | wc -l | tr -d ' ')
  y=$(git log --all -S"$val" --format=%H | wc -l | tr -d ' ')
  printf '%s\t%s\t%s\n' "$label" "$h" "$y"
done
```

This block prints one label's HEAD paths in C-locale byte order (set `LABEL` first):

```bash
LABEL=PROJECT_ID
val=$(grep -E "^$LABEL=" "$V" | cut -d= -f2-)
git grep -lF -e "$val" "$SHA" -- . | sed "s/^$SHA://" | LC_ALL=C sort
```

`git log -S` counts commits that change the number of occurrences of the string (the pickaxe
definition SEED-001 used on 2026-08-22), so a commit that only moves a value between lines is not
counted. Both commands are case-sensitive fixed-string matches.

## Inventory

| Label | Class | HEAD files | History commits | 2026-08-22 baseline |
|---|---|---|---|---|
| PROJECT_ID | project id | 77 | 104 | 97 |
| PROJECT_NUMBER | project number | 19 | 27 | 23 |
| SA_COMPUTE_DEFAULT | service-account address | 1 | 3 | not measured |
| SA_DEPLOYER | service-account address | 10 | 16 | not measured |
| SA_RUNTIME | service-account address | 11 | 17 | not measured |
| SQL_INSTANCE | Cloud SQL instance name | 81 | 101 | not measured |
| SQL_CONNECTION | Cloud SQL instance name (connection form) | 32 | 47 | not measured |
| AR_PATH | Artifact Registry path | 13 | 18 | not measured |
| RUN_HOST_BACKEND | discovered: Cloud Run host | 1 | 3 | not measured |
| RUN_HOST_BACKEND_PN | discovered: Cloud Run host | 2 | 4 | not measured |
| RUN_HOST_FRONTEND_PN | discovered: Cloud Run host | 2 | 4 | not measured |
| WIF_POOL | discovered: Workload Identity pool | 16 | 26 | not measured |
| WIF_PROVIDER | discovered: Workload Identity provider | 16 | 24 | not measured |

Row order is fixed: PROJECT_ID, PROJECT_NUMBER, the SA_* labels alphabetically, SQL_INSTANCE,
SQL_CONNECTION, AR_PATH, then the other discovered labels alphabetically. All five SEED-001 classes
(project id, project number, service-account addresses, Cloud SQL instance name, Artifact Registry
path) have a real value, so no "not found" row is needed.

**The counts overlap and are not additive.** A value that contains another is counted on its own
string. Every service-account address and AR_PATH contains PROJECT_ID (SA_COMPUTE_DEFAULT contains
PROJECT_NUMBER instead), SQL_CONNECTION contains both PROJECT_ID and SQL_INSTANCE, and the
two PROJECT_NUMBER Cloud Run hosts contain PROJECT_NUMBER. One file or commit
therefore counts toward several rows. The union of files holding any of the 13 values is 116 at the
measured commit: 101 under `.planning/milestones/`, 7 outside `.planning/` (the runbooks, one
workflow and four scripts that carry bare defaults, see the next note) and 8 elsewhere under
`.planning/`.

**Template defaults.** SQL_INSTANCE, WIF_POOL and WIF_PROVIDER are bare identifiers that
`scripts/bootstrap-gcp.sh` creates as literal defaults, and that `docs/CLOUD-RUN-SETUP.md` and
`.github/workflows/ci-cloudrun.yml` name as literals. Each stays a row because SEED-001 names the
Cloud SQL class and because a rewrite would have to reach them, but none of the three identifies
the deployment on its own: SQL_INSTANCE has the highest HEAD count here (81 files) because the
default is reused everywhere, while SQL_CONNECTION (32 files), which prefixes it with PROJECT_ID and
the region, is the identity-bearing row for that class. WIF_POOL and WIF_PROVIDER are bare ids
that only identify the deployment inside a resource path that also carries PROJECT_NUMBER.

**Against SEED-001's "~40 tracked files".** PROJECT_ID alone sits in 77 HEAD files today and the
union across all 13 values is 116, roughly double to triple the 2026-08-22 figure. The extra files
are milestone artifacts written after the seed (v4.3 onward) and the bare-default runbooks and
scripts, which the seed did not count. PROJECT_ID history grew from 97 to 104 commits and
PROJECT_NUMBER from 23 to 27 since the baseline. Both are `git log --all -S` counts, the same
method, so the drift is real growth.

## HEAD paths per value

### PROJECT_ID paths

<details>
<summary>77 files</summary>

- `.planning/PROJECT.md`
- `.planning/milestones/v2.5-ROADMAP.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-01-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-01-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-CONTEXT.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-DISCUSSION-LOG.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-PATTERNS.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-UAT.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-VERIFICATION.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-02-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-SUMMARY.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-CONTEXT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-DISCUSSION-LOG.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-PATTERNS.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-REVIEW.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-VERIFICATION.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-01-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-01-SUMMARY.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-CONTEXT.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md`
- `.planning/milestones/v2.6-phases/39-developer-documentation/39-03-PLAN.md`
- `.planning/milestones/v2.6-phases/39-developer-documentation/39-04-PLAN.md`
- `.planning/milestones/v2.6-phases/39-developer-documentation/39-REVIEW.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-02-PLAN.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-CONTEXT.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-DISCUSSION-LOG.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-PATTERNS.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-REVIEW.md`
- `.planning/milestones/v2.8-MILESTONE-AUDIT.md`
- `.planning/milestones/v2.8-REQUIREMENTS.md`
- `.planning/milestones/v2.8-phases/45-cloud-run-cost-config/45-01-PLAN.md`
- `.planning/milestones/v2.8-phases/45-cloud-run-cost-config/45-01-SUMMARY.md`
- `.planning/milestones/v2.8-phases/45-cloud-run-cost-config/45-RESEARCH.md`
- `.planning/milestones/v2.8-phases/45-cloud-run-cost-config/45-VERIFICATION.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-01-PLAN.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-01-SUMMARY.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-CONTEXT.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-REVIEW.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-UAT.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-VERIFICATION.md`
- `.planning/milestones/v3.4-phases/61-card-image-export/61-02-SUMMARY.md`
- `.planning/milestones/v3.4-phases/61-card-image-export/61-04-SUMMARY.md`
- `.planning/milestones/v3.4-phases/61-card-image-export/61-VERIFICATION.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-01-PLAN.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-CONTEXT.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-VERIFICATION.md`
- `.planning/milestones/v3.6-phases/68-architecture-diagram-set/68-01-PLAN.md`
- `.planning/milestones/v3.6-phases/68-architecture-diagram-set/68-CONTEXT.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-01-PLAN.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-02-PLAN.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-04-PLAN.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-04-SUMMARY.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-CONTEXT.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-DISCUSSION-LOG.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-SECURITY.md`
- `.planning/milestones/v4.2-MILESTONE-AUDIT.md`
- `.planning/milestones/v4.2-REQUIREMENTS.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-01-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-03-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-03-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-UAT.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-VERIFICATION.md`
- `.planning/milestones/v5.0-REQUIREMENTS.md`
- `.planning/seeds/SEED-001-gcp-identity-history-scrub.md`
- `.planning/todos/completed/2026-07-26-extract-confirm-target-guard-shared-helper.md`
- `.planning/todos/completed/2026-08-02-parameterize-cloudsql-instance-and-database.md`
</details>

### PROJECT_NUMBER paths

<details>
<summary>19 files</summary>

- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-SUMMARY.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-VERIFICATION.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-SUMMARY.md`
- `.planning/milestones/v2.8-MILESTONE-AUDIT.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-UAT.md`
- `.planning/milestones/v4.2-MILESTONE-AUDIT.md`
- `.planning/milestones/v4.2-REQUIREMENTS.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-01-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-03-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-03-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-VERIFICATION.md`
- `.planning/seeds/SEED-001-gcp-identity-history-scrub.md`
</details>

### SA_COMPUTE_DEFAULT paths

<details>
<summary>1 files</summary>

- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
</details>

### SA_DEPLOYER paths

<details>
<summary>10 files</summary>

- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-CONTEXT.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-UAT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-CONTEXT.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
</details>

### SA_RUNTIME paths

<details>
<summary>11 files</summary>

- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-CONTEXT.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-UAT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-02-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-CONTEXT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-PATTERNS.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
</details>

### SQL_INSTANCE paths

<details>
<summary>81 files</summary>

- `.planning/MILESTONES.md`
- `.planning/PROJECT.md`
- `.planning/RETROSPECTIVE.md`
- `.planning/milestones/quick/260809-0rz-PLAN.md`
- `.planning/milestones/quick/260809-0rz-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-01-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-CONTEXT.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-DISCUSSION-LOG.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-PATTERNS.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-UAT.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-VERIFICATION.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-02-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-CONTEXT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-PATTERNS.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-VERIFICATION.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md`
- `.planning/milestones/v2.6-phases/39-developer-documentation/39-04-PLAN.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-02-PLAN.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-CONTEXT.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-DISCUSSION-LOG.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-PATTERNS.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-REVIEW.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-01-PLAN.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-CONTEXT.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-REVIEW.md`
- `.planning/milestones/v2.8-phases/46-gcp-docs-ops-recordkeeping/46-VERIFICATION.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-01-PLAN.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-CONTEXT.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-VERIFICATION.md`
- `.planning/milestones/v3.6-phases/68-architecture-diagram-set/68-01-PLAN.md`
- `.planning/milestones/v3.6-phases/68-architecture-diagram-set/68-CONTEXT.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-03-PLAN.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-03-SUMMARY.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-04-PLAN.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-04-SUMMARY.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-05-PLAN.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-PATTERNS.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-SECURITY.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-UAT.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-VALIDATION.md`
- `.planning/milestones/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-VERIFICATION.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-02-PLAN.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-04-PLAN.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-04-SUMMARY.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-CONTEXT.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-DISCUSSION-LOG.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-SECURITY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-03-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
- `.planning/milestones/v4.3-phases/85-ci-wiring-integrity/85-04-SUMMARY.md`
- `.planning/milestones/v5.8-ROADMAP.md`
- `.planning/milestones/v5.8-phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-01-PLAN.md`
- `.planning/milestones/v5.8-phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-01-SUMMARY.md`
- `.planning/milestones/v5.8-phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-CONTEXT.md`
- `.planning/milestones/v5.8-phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-REVIEW.md`
- `.planning/milestones/v5.8-phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-SECURITY.md`
- `.planning/milestones/v5.8-phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-VERIFICATION.md`
- `.planning/milestones/v5.9-ROADMAP.md`
- `.planning/milestones/v5.9-phases/119-residuals-paydown/119-03-PLAN.md`
- `.planning/milestones/v5.9-phases/119-residuals-paydown/119-05-PLAN.md`
- `.planning/milestones/v5.9-phases/119-residuals-paydown/119-05-SUMMARY.md`
- `.planning/milestones/v5.9-phases/119-residuals-paydown/119-CONTEXT.md`
- `.planning/milestones/v5.9-phases/119-residuals-paydown/119-PATTERNS.md`
- `.planning/milestones/v6.0-phases/123-preferred-positions-removal/123-03-PLAN.md`
- `.planning/todos/completed/2026-07-26-extract-confirm-target-guard-shared-helper.md`
- `.planning/todos/completed/2026-08-02-parameterize-cloudsql-instance-and-database.md`
- `.planning/todos/completed/2026-08-08-cloud-run-runbook-region-literals.md`
- `.planning/todos/completed/2026-10-03-enable-cloud-sql-automated-backups-in-bootstrap-and-setup-do.md`
- `docs/CLOUD-RUN-SETUP.md`
- `docs/DB-MIGRATION.md`
- `scripts/__tests__/db-migration.integration.test.sh`
- `scripts/__tests__/deploy-cloudrun-resolution.test.sh`
- `scripts/__tests__/identity-scrub.test.sh`
- `scripts/bootstrap-gcp.sh`
</details>

### SQL_CONNECTION paths

<details>
<summary>32 files</summary>

- `.planning/PROJECT.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-CONTEXT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-02-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-CONTEXT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-PATTERNS.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-VERIFICATION.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-02-PLAN.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-CONTEXT.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-DISCUSSION-LOG.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-PATTERNS.md`
- `.planning/milestones/v2.7-phases/42-db-data-migration/42-REVIEW.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-01-PLAN.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-CONTEXT.md`
- `.planning/milestones/v3.6-phases/67-reverse-data-migration-cloud-sql-railway/67-VERIFICATION.md`
- `.planning/milestones/v3.6-phases/68-architecture-diagram-set/68-01-PLAN.md`
- `.planning/milestones/v3.6-phases/68-architecture-diagram-set/68-CONTEXT.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-02-PLAN.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-04-PLAN.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-04-SUMMARY.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-CONTEXT.md`
- `.planning/milestones/v4.1-phases/77-db-import-guard-extraction/77-DISCUSSION-LOG.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-03-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-SUMMARY.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
- `.planning/todos/completed/2026-07-26-extract-confirm-target-guard-shared-helper.md`
- `.planning/todos/completed/2026-08-02-parameterize-cloudsql-instance-and-database.md`
</details>

### AR_PATH paths

<details>
<summary>13 files</summary>

- `.planning/PROJECT.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-CONTEXT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-02-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-PATTERNS.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-01-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-CONTEXT.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
</details>

### RUN_HOST_BACKEND paths

<details>
<summary>1 files</summary>

- `.planning/milestones/v4.2-phases/80-ci-test-coverage-documentation/80-03-SUMMARY.md`
</details>

### RUN_HOST_BACKEND_PN paths

<details>
<summary>2 files</summary>

- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-SUMMARY.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-VERIFICATION.md`
</details>

### RUN_HOST_FRONTEND_PN paths

<details>
<summary>2 files</summary>

- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-03-SUMMARY.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-VERIFICATION.md`
</details>

### WIF_POOL paths

<details>
<summary>16 files</summary>

- `.github/workflows/ci-cloudrun.yml`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-01-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-PATTERNS.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-UAT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-02-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-PATTERNS.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-CONTEXT.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md`
- `.planning/milestones/v2.6-phases/39-developer-documentation/39-04-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
- `.planning/milestones/v5.9-phases/119-residuals-paydown/119-05-SUMMARY.md`
- `docs/CLOUD-RUN-SETUP.md`
- `scripts/bootstrap-gcp.sh`
</details>

### WIF_PROVIDER paths

<details>
<summary>16 files</summary>

- `.github/workflows/ci-cloudrun.yml`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-01-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-PLAN.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-PATTERNS.md`
- `.planning/milestones/v2.5-phases/36-gcp-bootstrap/36-UAT.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-02-PLAN.md`
- `.planning/milestones/v2.5-phases/37-cloud-run-deployment/37-PATTERNS.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-02-PLAN.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-CONTEXT.md`
- `.planning/milestones/v2.5-phases/38-custom-domains-ci-cd/38-PATTERNS.md`
- `.planning/milestones/v2.6-phases/39-developer-documentation/39-04-PLAN.md`
- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-PATTERNS.md`
- `.planning/milestones/v5.9-phases/119-residuals-paydown/119-05-SUMMARY.md`
- `docs/CLOUD-RUN-SETUP.md`
- `scripts/bootstrap-gcp.sh`
</details>

## Discovery

Re-run for this document at the measured commit (D-11): the HEAD pass and the history pass for
P1 to P8, then classified with the rule in "Recreating local/seed-001-values.txt". Counts are
distinct candidate strings. The Real, Synthetic and Excluded columns classify the union of both
passes, so each row's three cells sum to the size of that union (the history pass is a superset
of the HEAD pass in every row).

| Pattern | Finds | HEAD candidates | History candidates | Real | Synthetic or placeholder | Excluded |
|---|---|---|---|---|---|---|
| P1 | service-account addresses | 4 | 8 | 6 | 2 | 0 |
| P2 | Cloud SQL connection names | 3 | 3 | 1 | 2 | 0 |
| P3 | Artifact Registry paths | 2 | 2 | 1 | 1 | 0 |
| P4 | project numbers in resource paths | 3 | 3 | 1 | 2 | 0 |
| P5 | Workload Identity pools and providers | 2 | 3 | 2 | 1 | 0 |
| P6 | Cloud Run hosts | 4 | 7 | 3 | 4 | 0 |
| P7 | storage buckets | 0 | 0 | 0 | 0 | 0 |
| P8 | bare project ids in flags and paths | 8 | 9 | 2 | 1 | 6 |

Reading the table:

- Every real candidate maps to a label already in `local/seed-001-values.txt`; discovery found no
  identifier missing from the set, so the values file and the value gate are unchanged.
- P1 reports six real strings for three addresses, because the pattern also captures each address
  once with a leading character the regex allows. The P8 real pair is the same effect on the
  PROJECT_ID flag spelling.
- P2 has one real string (the connection name). Its second synthetic string is a scrub-test fixture
  that uses the bare SQL_INSTANCE default under a made-up project id, so it contains a value but
  names no real project.
- P7 finds no bucket, so no bucket label exists.
- Extra passes for IAM `serviceAccount:` and `user:` members, Secret Manager paths and VPC
  connectors found no real identifier beyond those above. The `user:` hits are `user:pass@host`
  URL examples.
- P8 grew from 4 candidates when the values file was built to 9 now. The six excluded strings are
  `projects/` path segments of third-party URLs (the Spring advisory links in this phase's own
  trivy JSON, and one old plan), not GCP project ids.

**Why some things are excluded:**

- Region names are shared by every GCP user and identify no deployment.
- The GitHub account name is public by nature of the repository's URL.
- The custom hostnames are public by DNS, and `scripts/__tests__/identity-scrub.test.sh` explains
  why no pattern can reach them: a hostname's team-specific label has no structural signature, so
  it cannot be matched without an allowlist or a copy of the value.
- The synthetic fixtures in `scripts/__tests__/identity-scrub.test.sh`,
  `scripts/__tests__/confirm-target.test.sh` and
  `scripts/__tests__/deploy-cloudrun-resolution.test.sh` are built from placeholder project ids
  and ids such as `synth-project`; they have the shape of an identifier and none of its content.

## Not measured: GitHub-side surfaces

These surfaces can hold a real value and are listed, not measured (D-10): measurement here stays
local and read-only, and no `gh` read of logs or text was made.

- GitHub Actions run logs (the deploy workflow's output).
- Issue and pull-request text: titles, bodies, comments and review comments.
- Release notes.

A history rewrite reaches none of these: they live outside the repository's git objects, so
rewriting the repository leaves all three as they are.

## Options

Four remedies alone, then realistic combinations (D-13). Each is scored on effect, cost, breakage
and reversibility (D-14). Cost is rough operator hours for one person, an estimate and not a
measurement; there are no dollar figures, and a fresh project's only money line is linking a
billing account to it.

Facts behind the rows, all read locally (the three outside pages were read, not measured):

- The deploy authenticates through Workload Identity Federation with no stored service-account key
  (`docs/CLOUD-RUN-SETUP.md`), and `scripts/bootstrap-gcp.sh` pins the provider with
  `attribute.repository == '${GITHUB_REPO}'` and binds the deployer to that repository only.
- The A-8 table in `docs/CLOUD-RUN-SETUP.md` lists five GitHub Secrets (`GCP_PROJECT_ID`,
  `GCP_PROJECT_NUMBER`, `GCP_RUNTIME_SA`, `GCP_DEPLOYER_SA`, `GCP_SQL_INSTANCE_CONN`) and eight
  Variables (one optional) that hold the deploy identity.
- `.planning/PROJECT.md` records that a fresh `bootstrap-gcp.sh` run on a throwaway GCP project
  brought Cloud SQL up with automated backups and was then deleted (v5.9, OPS-20). It does not record
  a fresh-project rebuild carried through data import, domain mappings and a deploy.
- The repository has 3,498 commits reachable from `--all`; the first commit that introduces
  PROJECT_ID is `bf044645` (2026-05-18) and 2,789 commits are not ancestors of its parent, so a
  rewrite re-hashes about four in five commits. There are 42 tags (`local/129-pre-phase/tags.txt`).
  Backtick-quoted commit SHAs (7 to 40 hex characters, approximate) number 8 in `CLAUDE.md`, 0 in
  `README.md`, 2 under `docs/`, 10 in `.planning/PROJECT.md`, 93 across the live `.planning/` tree
  (which includes those 10) and 2,296 in 567 files under `.planning/milestones/`. A rewrite orphans
  every one of them.
- `git-filter-repo` is not installed (`command -v git-filter-repo` prints nothing).
- GitHub's page "Removing sensitive data from a repository" says that after a rewrite and
  force-push the old commits may still be reachable in clones and forks, by SHA in cached views on
  GitHub, and through pull requests that reference them; that GitHub Support can remove cached
  views and pull-request references, but "will only assist in the removal of sensitive data in
  cases where we determine that the risk can't be mitigated by rotating affected credentials"; and
  that closed pull requests lose their diff view and force-push protections must be lifted.
  Source: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository
- GCP's page on deleting and undeleting service accounts says a deleted service account can be
  undeleted within 30 days, after which IAM removes it permanently and Google cannot recover it.
  Source: https://cloud.google.com/iam/docs/service-accounts-delete-undelete
- GCP's page on creating and managing projects says soft-deleted projects are fully deleted after
  30 days. Source: https://cloud.google.com/resource-manager/docs/creating-managing-projects

| Option | Effect on exposure | Cost (operator hours, one person) | Breakage | Reversibility |
|---|---|---|---|---|
| History rewrite | Removes the 13 values from every git object on every ref. Does not reach forks, clones, pull-request references, cached commit views or the GitHub-side surfaces above; GitHub Support may decline to purge those for identifiers, as the page above ties its help to credentials | 12 to 20: install the tool, write replace rules for 13 values and their variants, rewrite, re-run this inventory down to zero, force-push, re-point 42 tags, repair local clones, repoint citations, ask Support | About 2,789 of 3,498 commits get new SHAs; 42 tags move; every clone breaks; about 20 live and 2,296 archived SHA citations are orphaned; closed-PR diff views break; branch protection is lifted for the push; the tool needs installing | One-way once force-pushed. A local mirror taken first restores the old history locally, not on GitHub |
| Service-account rotation | Retires SA_RUNTIME and SA_DEPLOYER as live targets. PROJECT_ID, PROJECT_NUMBER, SQL_*, AR_PATH, the hosts and the WIF ids stay in history; SA_COMPUTE_DEFAULT is Google-managed and cannot be rotated | 2 to 4: create two accounts, rebind IAM (project roles, self-impersonation, act-as, the WIF principal binding), redeploy both services, delete the old accounts | IAM bindings and the WIF principal binding must be redone exactly; two GitHub Secrets (`GCP_RUNTIME_SA`, `GCP_DEPLOYER_SA`) change; a missed binding fails the next deploy; a brief redeploy of both services | Reversible for 30 days: the old accounts can be undeleted within 30 days, per GCP |
| Fresh project | Moots every GCP-side value in history: they name a project that no longer exists. Git history is left unchanged | 12 to 24: bootstrap (proven in v5.9 on a throwaway project), data move, 5 Secrets and 8 Variables, domains, verification deploys, old-project teardown | New project id and number; the deploy pipeline reconfigured end to end; Cloud SQL data moved with `scripts/db-export-cloudsql.sh` and `scripts/db-import-cloudsql.sh`; both custom-domain mappings and DNS moved; images rebuilt; `VITE_API_URL` changed if the origin changes; billing linked to the new project | Reversible while the old project exists; GCP soft-deletes projects and fully deletes them after 30 days. DNS cutover reverses by repointing |
| Do nothing | None. All 13 values stay readable in any clone of a public repository | 0 | None | Every other option stays available, but a public history cannot be taken back once cloned |
| Service-account rotation + history left alone | As service-account rotation alone | 2 to 4 | As service-account rotation alone | As service-account rotation alone |
| Fresh project + history left alone | As fresh project alone | 12 to 24 | As fresh project alone | As fresh project alone |
| History rewrite + service-account rotation | The rewrite cleans git objects, and rotation retires the SA addresses in the places the rewrite cannot reach (forks, cached views). Project id and number are still exposed there | 14 to 24 | Both sets of breakage | Rewrite half is one-way; rotation half reversible for 30 days |

**The step this analysis turns on is the visibility flip.** Once the repository is public its whole
history can be cloned at once, and a clone cannot be recalled. Any remedy must therefore finish
before the flip, and the checks that decide whether a remedy is needed must run before it too.

## Go/no-go

**Question:** If the repository goes public (a listed Future Requirement), which remedy, and is it a go?

**Decision:** NO-GO — going public is fine as-is for these 13 identifiers, subject to the preconditions below; no remedy in the Options table earns its cost.

**Why:** Every value is an identifier, not a credential, and nothing stored in the repository
authenticates to GCP: the deploy uses Workload Identity Federation with a provider pinned to this
repository. The history rewrite is the costliest row and cannot finish the job, because forks,
cached views and pull-request references survive it and GitHub ties its purge help to credentials.
Rotation retires two of 13 labels, and a fresh project spends 12 to 24 hours hiding identifiers
that carry no access. Doing nothing costs zero and keeps every other row available. What the flip
cannot undo is a mistake in the premise, so the preconditions check the premise first.

### Preconditions

1. Re-run the Re-running the measurement block and the Discovery passes against the then-current
   HEAD. If a label appears that this document does not list, or any count looks wrong for a reason
   no commit explains, re-open this decision before the flip.
2. Confirm no credential has entered the repository or its history (a key, token, password or
   connection string with a secret in it). Secret scanning is canon and is covered by
   `/gsd-secure-phase`; it is not minted here. A credential found overrides this NO-GO: rotate it
   first, then re-decide.
3. Confirm, read-only, that the Workload Identity provider's attribute condition still pins this
   repository, that the deployer's `workloadIdentityUser` binding names only this repository, and
   that neither service account has a user-managed key.
4. Confirm the Cloud SQL instance has no authorized network open to the world, since its name and
   connection name become public.
5. Read the GitHub-side surfaces by hand before the flip: Actions run logs, issue and pull-request
   text, and release notes. This document did not measure them (D-10), and no rewrite reaches them.
6. If precondition 2, 3 or 4 fails and is fixed in place, no remedy from the table is needed. If the
   operator still decides an exposed value is unacceptable, run "Service-account rotation + history
   left alone" first (2 to 4 hours). Escalate to "Fresh project + history left alone" only if the
   project identity itself is unacceptable. Choose a history rewrite only when a credential has to
   be purged from git objects, and then together with rotation.
7. Flip visibility only after preconditions 1 to 5 are done and recorded.

## No history rewrite (SEC-04)

No history-rewriting or remedy command was run in this phase: no `git filter-repo`,
`git filter-branch`, force-push, tag move or rebase of a pre-phase commit, and no `gcloud` create,
delete or IAM change. The proof compares the repository with the snapshot taken before the phase
(`local/129-pre-phase/`, untracked):

| Snapshot file | Content | Lines | sha256 |
|---|---|---|---|
| `head.txt` | `git rev-parse HEAD` before the phase | 1 | `564631e4ed69a4d87a2ea51d80370cb5dc640aee439d50fdcb1065b05f54a92e` |
| `revs.txt` | `git rev-list --all`, C-locale sorted | 3488 | `670b171b5bf659274e590f4ed6abcdf0a9336cf58aba5511dba92c4ad62079c2` |
| `tags.txt` | `git show-ref --tags` | 42 | `f51c18821a8ac4d4b98ed987abbfeb1ce2beb29c0e0614491c5300b405b242d2` |

Pre-phase HEAD: `c7757edc355a5c2f4a393af0334799c75018b42d`.

```bash
P=local/129-pre-phase
m=$(git rev-list --all | LC_ALL=C sort | LC_ALL=C comm -23 $P/revs.txt - | wc -l | tr -d ' ')
git show-ref --tags | cmp -s - $P/tags.txt && t=same || t=changed
git merge-base --is-ancestor "$(cat $P/head.txt)" HEAD && a=yes || a=no
echo "pre-phase commits missing: $m; tags: $t; pre-phase HEAD is ancestor: $a"
```

Result at the time of writing: `pre-phase commits missing: 0; tags: same; pre-phase HEAD is
ancestor: yes`. Every pre-phase commit was still reachable, the tags were byte-identical, and the
pre-phase HEAD was an ancestor of HEAD.

## Outcome (v6.2, Phases 134–136)

Recorded 2026-11-14. The operator's 2026-11-03 decision to scrub minors' names from HEAD and all
history set a different premise from this NO-GO: personal data of minors is not something credential
rotation can mitigate, and once history was being rewritten anyway the identifiers cost little extra.
Phase 134 scrubbed HEAD. Phase 135 rewrote history and took the 10 project-specific GCP identifiers
out with the names; the 3 generic ones (`SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER`) stay, by label.
Phase 136 force-pushed `main` and the 43 tags once and deleted every local copy of the old history;
the all-objects measurement reads 0 in 42 of 42 rows. OPS-28 stands at purge pending: 105 of 107
sampled pre-rewrite commits were still served by SHA after the push, a GitHub Support purge was
requested on 2026-11-13, and going public is gated on the preconditions in the make-public todo
(`2026-11-05-make-repo-public-with-license.md`). See CLAUDE.md § "Git history: rewritten in v6.2".
