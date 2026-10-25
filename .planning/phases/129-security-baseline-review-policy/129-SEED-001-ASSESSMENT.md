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

Measured at commit: 26bf1b0b85b24124f2724f7d7bb17b8bbb4130dc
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
