---
created: 2026-08-08T00:00:00.000Z
title: Eight command blocks in the Cloud Run runbook hardcode us-central1 instead of ${REGION}
area: docs
resolves_phase: TBD
do_at: Any time — cosmetic for a us-central1 deployment, actively misleading for any other region. Cheapest to fold into a phase already editing docs/CLOUD-RUN-SETUP.md.
files:
  - docs/CLOUD-RUN-SETUP.md
---

## Problem

Phase 79's D-06 locked the runbook style: a fill-in-once `export` preamble at A-1, with every later
command block referencing `${PROJECT_ID}`, `${REGION}`, `${SQL_INSTANCE_CONN}` and friends. A-1
states the contract explicitly:

> *"Derived from the two lines above — one place to edit, **not restated elsewhere in this document**."*

Phase 79 applied that to the preamble and to § A-8 (the latter only after the operator found three
defects there while following it — see commits `e5b0696`, `a9bf9d1`, `851b98f`). It was **not**
applied to the rest of the document. Eight command blocks still hardcode the region:

| Section | Line(s) | Current | Should be |
|---------|---------|---------|-----------|
| A-5 Configure Docker for Artifact Registry | 174 | `gcloud auth configure-docker us-central1-docker.pkg.dev` | `${REGION}-docker.pkg.dev` |
| A-6 Map custom domains | 190, 197 | `--region=us-central1` | `--region="${REGION}"` |
| B-2 Viewing logs | 419, 425 | `--region us-central1` | `--region "${REGION}"` |
| B-3 Checking service status | 433 | `--region=us-central1` | `--region="${REGION}"` |
| A-4 Populate Secret Manager | 134 | `<your-project-id>:us-central1:futbold-db` inside the JDBC example | `${SQL_INSTANCE_CONN}` |
| C-1 Rotate Cloud SQL user password | 467 | same JDBC shape | `${SQL_INSTANCE_CONN}` |

Lines 134 and 467 are the same defect shape the operator caught in § A-8: a `<placeholder>` telling
the reader to substitute, sitting directly beside a literal telling them not to.

## Deliberately NOT in scope

These reference `us-central1` legitimately — they state the default rather than issuing a command,
and rewriting them would make the document harder to read, not easier:

- **7, 11** — the Identifiers list at the top ("Region: `us-central1`", "Docker host:
  `us-central1-docker.pkg.dev`"). This is where the default is declared.
- **33** — `export REGION=us-central1` in the A-1 preamble. This is the single source of truth.
- **390** — `REGION=us-central1` in B-1's own preamble. Part B is self-contained by design, the
  same pattern as A-1.
- **78, 79, 177, 511, 513** — descriptive prose and troubleshooting text about what the bootstrap
  script creates and why a push fails.

## Severity: low, but not zero

For a `us-central1` deployment every literal happens to be correct, so nothing breaks today. For
any other region the runbook silently contradicts itself: A-1 tells you to set `REGION`, and A-5
then has you configure Docker auth against the wrong registry host, while A-6 maps domains in the
wrong region. Each failure is confusing in a different way and none of them names the region as the
cause.

This is the same class of defect the operator hit in § A-8 during Phase 79 — where
`GCP_SQL_INSTANCE_CONN`'s example hardcoded `us-central1` two lines above the command that sets
`GCP_REGION`.

## Not covered by Phase 80

Phase 80 (CI Test Coverage & Documentation) carries `DOC-13`, but that requirement is scoped to
`scripts/__tests__/` — per-suite documentation of coverage, prerequisites, and local-skip vs
`CI=true` behavior. It does not open `docs/CLOUD-RUN-SETUP.md`, and none of its four success
criteria concern the Cloud Run runbook. This will not be fixed as a side effect.

## Constraints

- The region is **not** an identity value. OPS-16 names project id, project number, service account
  address, Cloud SQL instance name, Artifact Registry path, and production hostname — region is
  absent, and Phase 79's D-02 deliberately places it in the *defaulted* tier. So this is a
  readability/consistency fix, and `scripts/deploy-cloudrun.sh` and `scripts/bootstrap-gcp.sh`
  keeping `us-central1` as a default is correct and must not be "fixed".
- `scripts/__tests__/identity-scrub.test.sh` must stay green (45 assertions) and the repo-wide
  zero-hit property must hold — neither is affected by this change, but both are cheap to re-check.
- Any rewritten command block must remain copy-pasteable after the A-1 (or B-1) preamble is
  exported — that is the whole point of D-06.

## Related

- `.planning/phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md` — D-06 (the runbook style this
  completes), D-02 (why region is defaulted, not required identity)
- `.planning/phases/79-cloud-identity-de-hardcoding/79-VERIFICATION.md` — records this as a
  non-blocking note, correctly outside OPS-15/16 scope
- Commit `e5b0696` — the § A-8 fix this generalizes to the rest of the document
