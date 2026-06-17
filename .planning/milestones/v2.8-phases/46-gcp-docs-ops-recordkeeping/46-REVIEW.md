---
phase: 46-gcp-docs-ops-recordkeeping
reviewed: 2026-06-16T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - docs/CLOUD-RUN-SETUP.md
  - backend/README.md
findings:
  critical: 1
  warning: 3
  info: 2
  total: 6
status: resolved
resolution: >
  CR-01 fixed — A-3 now passes --password="$PW" explicitly (no false "you will be prompted"
  claim), preventing an empty-password user. WR-01 — C-1 Step 4 now requires bumping the :1 pin
  in BOTH deploy-cloudrun.sh and ci-cloudrun.yml and redeploying via the updated path. WR-02 —
  troubleshooting row now gives the full manual `gcloud sql instances create ... --edition=ENTERPRISE`
  command. WR-03 — added URL-encode note for the base64 password in DATABASE_JDBC_URL (A-3 + C-1 Step 3).
  IN-02 — dropped the internal "Phase 36" reference. IN-01 left as-is (README's genericized example
  domain is intentional for a public README).
---

# Phase 46: Code Review Report

**Reviewed:** 2026-06-16T00:00:00Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Two documentation artifacts reviewed: a new GCP Cloud Run setup runbook (`docs/CLOUD-RUN-SETUP.md`) and a pointer edit to `backend/README.md`. I verified all flag values (`example-project-000000`, `futbold-db`, `us-central1`, `us-central1-docker.pkg.dev`, `--edition=ENTERPRISE`, `--port=80`, `--min-instances=0`, `DATABASE_JDBC_URL:1` pin) against the real `scripts/bootstrap-gcp.sh`, `scripts/deploy-cloudrun.sh`, and `.github/workflows/ci-cloudrun.yml` — they are internally consistent and match the live scripts. I confirmed all cross-referenced files exist (`CLOUD-RUN-COST.md`, `CLOUDFLARE-R2-SETUP.md`, `RAILWAY-SETUP.md`) and relative paths resolve. The stale `gcloud sql connect` + `CREATE DATABASE` flow is correctly absent and explicitly warned against. No real password/secret values are leaked — only command templates with placeholders. The README GCP section is a clean pointer with no leftover runbook duplication.

The runbook has one blocker: the A-3 database-user creation procedure describes a password-entry mechanism that does not exist in `gcloud sql users create`, so following it verbatim produces a DB user whose password does not match the `DATABASE_JDBC_URL` secret. There are also several consistency/robustness warnings around the version-pin language and the manual-command edition flag.

## Critical Issues

### CR-01: A-3 user-creation flow never applies the generated password — DB auth will fail

**File:** `docs/CLOUD-RUN-SETUP.md:58-73`
**Issue:** The runbook runs `openssl rand -base64 32` as a standalone command (output goes to the terminal, not captured), then runs:

```bash
gcloud sql users create futbold \
  --instance=futbold-db \
  --project=example-project-000000
```

with the comment "you will be prompted for the password — paste the openssl output." This is incorrect: `gcloud sql users create` does **not** interactively prompt for a password. When `--password` is omitted, gcloud creates the user with an empty password and prints a warning (`Creating Cloud SQL user without setting password...`). The operator is never prompted, so the openssl-generated password is silently discarded. The operator then records that password and bakes it into the `DATABASE_JDBC_URL` secret (A-4 / line 95), but the actual Cloud SQL user has no/empty password. Result: every backend connection fails authentication and the service cannot start. This breaks the primary purpose of the runbook ("all commands are exact — do not paraphrase," line 3).

Note the rotation procedure C-1 (line 220) correctly uses the explicit `--password=<new-generated-password>` flag on `set-password` — A-3 should mirror that.

**Fix:** Pass the password explicitly on creation, matching the C-1 pattern:
```bash
# Generate a strong random password (44 characters) and record it out-of-band first.
openssl rand -base64 32

# Create the database user WITH the generated password (no interactive prompt exists).
gcloud sql users create futbold \
  --instance=futbold-db \
  --password='<paste-the-openssl-output>' \
  --project=example-project-000000
```
Then remove the "you will be prompted for the password" sentence. (If avoiding the password appearing in shell history is desired, capture into a shell variable: `PW=$(openssl rand -base64 32)` then `--password="$PW"`.)

## Warnings

### WR-01: Version-pin note (A-4) contradicts itself on what file holds the pin

**File:** `docs/CLOUD-RUN-SETUP.md:105` and `:235-237`
**Issue:** The A-4 note (line 105) says rotating the DB password requires the new version number to be "updated in `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml`," which is accurate (both files hard-code `DATABASE_JDBC_URL:1`, verified). But C-1 Step 4 (line 237) describes the pin as living only in `scripts/deploy-cloudrun.sh` "(and the corresponding `--set-secrets` line in `.github/workflows/ci-cloudrun.yml`)" while the redeploy command (line 240) only runs the local script. An operator who deploys via GitHub Actions (the "preferred" path per B-1/line 165) and updates only the local script will deploy a stale `:1` pin and re-break auth after a rotation.
**Fix:** In C-1 Step 4, state plainly that BOTH `scripts/deploy-cloudrun.sh` AND `.github/workflows/ci-cloudrun.yml` must have the `:1` pin bumped before redeploying via either path, and that the chosen redeploy path must be the one whose file was updated.

### WR-02: Troubleshooting row for manual edition flag points to a command the runbook never shows manually

**File:** `docs/CLOUD-RUN-SETUP.md:276`
**Issue:** The troubleshooting row says "if running the command manually, add that flag [`--edition=ENTERPRISE`]," but the runbook never documents a manual `gcloud sql instances create` command — instance creation is only done inside `bootstrap-gcp.sh` (A-2). An operator hitting this error has no documented manual command to add the flag to, leaving the fix unactionable.
**Fix:** Either provide the full manual `gcloud sql instances create futbold-db --database-version=POSTGRES_16 --tier=db-f1-micro --edition=ENTERPRISE --region=us-central1 --project=example-project-000000` command in the troubleshooting cell, or reword to "re-run `bootstrap-gcp.sh`, which already includes the flag."

### WR-03: A-3 "44 characters" is a brittle hard-coded claim in the comment

**File:** `docs/CLOUD-RUN-SETUP.md:59`
**Issue:** The comment "Generate a strong random password (44 characters)" hard-codes the output length. `openssl rand -base64 32` does yield 44 characters (verified), but base64 output can contain `/`, `+`, and `=` characters which, if placed unencoded into the `password=` portion of a JDBC URL query string (lines 95, 231), can break URL parsing (`+` decodes to space; `/` and `=` are query-significant). The runbook offers no warning about URL-encoding the password inside `DATABASE_JDBC_URL`.
**Fix:** Add a note that the password must be URL-encoded when embedded in the JDBC query string, or recommend a URL-safe generator such as `openssl rand -base64 32 | tr '+/' '-_' | tr -d '='` (and update the length claim accordingly). At minimum, flag the URL-encoding requirement at lines 95 and 231.

## Info

### IN-01: README example domain inconsistent with runbook example domain

**File:** `backend/README.md:23` vs `docs/CLOUD-RUN-SETUP.md:96`
**Issue:** The README ALLOWED_ORIGIN example uses `https://riverbendfc.example.com` while the runbook uses `https://riverbendfc.futbold.example-project-000000.co` (which matches the real `FRONTEND_URL` in `deploy-cloudrun.sh:13`). Not a defect — the README intentionally genericizes — but the mismatch could confuse a reader cross-referencing the two.
**Fix:** Optional: align both to the same placeholder style (`<your-domain>`) or note the README uses a generic example.

### IN-02: A-3 forward-reference to "Phase 36 ground truth" leaks internal process detail into an ops runbook

**File:** `docs/CLOUD-RUN-SETUP.md:73`
**Issue:** "(confirmed via ground truth in Phase 36)" references an internal planning phase that has no meaning to an external operator reading the runbook. Harmless but out of place for a standalone ops document.
**Fix:** Drop the parenthetical or reword to "(verified in production)."

---

_Reviewed: 2026-06-16T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
