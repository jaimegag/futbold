---
created: 2026-07-26T00:00:00.000Z
title: Gate the Cloud Run deploy on backend + frontend tests (primary path has no app-level test gate)
area: ci
files:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - CLAUDE.md
---

## Problem

**The primary production deploy path is not gated on backend or frontend tests.**

Current job graphs:

| Workflow | Deploy target | Jobs | `deploy.needs` |
|---|---|---|---|
| `ci-cloudrun.yml` | **Cloud Run — primary** | `test-scripts`, `deploy` | `[test-scripts]` |
| `ci-railway.yml` | Railway — manual-only secondary | `test-backend`, `test-frontend`, `test-scripts`, `deploy` | `[test-backend, test-frontend, test-scripts]` |

The full test suite gates the workflow that was *demoted*, while the workflow that was *promoted*
to primary can ship backend and frontend code to production having run neither `mvn -B test` nor
the frontend type-check/lint/unit suite.

**How it happened (historical accident, not a decision):** `ci-cloudrun.yml` was created as a
deploy-only pipeline in Phase 38 (`cd75160 ci(38): add Cloud Run workflow_dispatch deploy pipeline`).
Every commit to it since has touched deploy mechanics only — `--port=80`, VIEWER_* secrets, gcloud
action version bumps, keep-warm `min-instances=1`. When Cloud Run became the primary target in v2.5
and Railway was demoted to manual-only, the test gates were never backfilled.

Surfaced during Phase 74 UAT (2026-07-26) — see the Follow-Ups section of
`.planning/phases/74-db-migration-ephemeral-postgres-test/74-UAT.md`.

Phase 74's D-08 partially addressed this: it added `test-scripts` to **both** workflows, giving
`ci-cloudrun.yml` its first-ever `needs:` gate. Closing the backend/frontend half was explicitly
outside that phase's charter (chartered for the DB-migration test only).

**Mitigating factor, not a fix:** both workflows are `workflow_dispatch`-only, so nothing deploys
without a human clicking it. This bounds the blast radius — it does not remove the gap, since the
human clicking deploy gets no signal that the app tests were never run.

## Solution

Add `test-backend` and `test-frontend` jobs to `ci-cloudrun.yml` and extend its deploy gate to
`needs: [test-backend, test-frontend, test-scripts]`.

The job bodies already exist and are proven — copy them verbatim from `ci-railway.yml`:

- **`test-backend`** — `defaults.run.working-directory: backend`, `actions/setup-java@v5` (JDK 21),
  then `mvn -B test` (unit + Testcontainers ITs).
- **`test-frontend`** — `actions/setup-node@v5` (Node 24), install deps, then type-check → lint →
  unit tests. This is the exact suite CLAUDE.md's "Frontend test gate" rule already mandates.

Notes:

- **Keep the two workflows' shared job bodies byte-identical**, matching the convention Phase 74
  established for `test-scripts` (74-05 enforced this with a `diff` in its automated check). Two
  copies that silently drift on what they actually run is worse than one gate.
- Preserve everything Phase 74 was careful not to disturb in `ci-cloudrun.yml`: the
  `workflow_dispatch: {}`-only trigger, `environment: production`, the `id-token: write` OIDC
  permission on `deploy`, and `--port=80` on the frontend deploy (per CLAUDE.md, omitting it makes
  Cloud Run default to 8080 and the service 503s).
- New test jobs must stay **credential-free** — `permissions: contents: read` only, no
  `environment:`, no `secrets.*` — matching the `test-scripts` job's T-74-06 posture.
- **Update CLAUDE.md.** The Testing & Verification section currently says CI's `test-frontend` job
  "gates the Railway deploy (manual `Railway CI/CD` workflow)". Once this lands, it gates both,
  including the primary Cloud Run path — the stated rationale for the manual frontend-test rule
  changes accordingly.
- Consider whether the duplication itself is worth resolving (a reusable workflow via
  `workflow_call`, or a composite action) rather than maintaining a third and fourth copied job.
  Weigh against Phase 74's deliberate choice of straightforward duplication + a diff check; the
  duplication is only worth abstracting if it keeps growing.

## Closed — 2026-07-26 (same day, during v4.0 debt cleanup)

Delivered exactly as sketched in the Solution section:

- `test-backend` and `test-frontend` copied **verbatim** from `ci-railway.yml` into
  `ci-cloudrun.yml`; `deploy.needs` extended from `[test-scripts]` to
  `[test-backend, test-frontend, test-scripts]`. Both workflows now have identical job
  graphs (same four jobs, at the same line offsets).
- The `test-scripts` job body remains **byte-identical** across both files (verified by
  `diff`), per the convention Phase 74 established.
- Everything the todo flagged as not-to-disturb is intact: `workflow_dispatch`-only
  trigger, `environment: production`, the `id-token: write` OIDC permission, and
  `--port=80` on the frontend deploy.
- Verified by the `[D-08]` assertions added during `/gsd-validate-phase 74` — all 12 pass
  against the edited file — plus a full green run of the Phase 74 suite (67/0, exit 0).

**Not done (deliberately):** the todo's last two notes remain open.

1. **CLAUDE.md still says** CI's `test-frontend` job "gates the Railway deploy (manual
   `Railway CI/CD` workflow)". That is now understated — it gates both, including the
   primary Cloud Run path. Left for a docs pass rather than edited mid-CI-change.
2. **The duplication question** (reusable workflow via `workflow_call`, or a composite
   action) was not taken up. There are now four duplicated jobs across the two files
   rather than one, which strengthens the case — but Phase 74's deliberate choice of
   straightforward duplication plus a `diff` check still holds for now. Worth revisiting
   if a fifth job appears.
