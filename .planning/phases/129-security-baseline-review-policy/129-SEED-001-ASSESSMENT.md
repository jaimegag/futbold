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
