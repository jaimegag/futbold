---
created: 2026-08-07T00:00:00.000Z
title: The backend origin is named BACKEND_URL locally but VITE_API_URL in CI — same fact, two names, two places to change
area: ops
resolves_phase: 86
do_at: Any time — no runtime risk today. Cheapest to fold into a phase already opening scripts/deploy-cloudrun.sh or .github/workflows/ci-cloudrun.yml.
files:

  - scripts/deploy-cloudrun.sh
  - .github/workflows/ci-cloudrun.yml
  - docs/CLOUD-RUN-SETUP.md

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
---

## Problem

Surfaced by the operator during Phase 79's § A-8 setup gate, while reviewing why `VITE_API_URL`
had become a GitHub repository variable.

The backend's custom origin is a single fact about the deployment, but after Phase 79 it is
supplied under **two different names, through two different mechanisms**, depending on which
deploy path runs:

| Path | Name | How it is supplied |
|------|------|--------------------|
| `scripts/deploy-cloudrun.sh` | `BACKEND_URL` | required via `${VAR:?}`; `VITE_API_URL` is **derived** from it at `deploy-cloudrun.sh:65` — `VITE_API_URL="${VITE_API_URL:-${BACKEND_URL}}"` |
| `.github/workflows/ci-cloudrun.yml` | `VITE_API_URL` | required directly as `vars.VITE_API_URL`; there is no `BACKEND_URL` in CI at all |

Change the backend hostname and you must edit `BACKEND_URL` in `local/deploy.env` **and**
`VITE_API_URL` in GitHub repository variables. Nothing links the two or detects a mismatch.

## Why it is not a bug today

Each path is internally correct, and the asymmetry is a consequence of a real difference in what
the two paths do — not an oversight:

- The local script maps custom domains and prints a closing URL summary, so it genuinely needs
  `BACKEND_URL` and `FRONTEND_URL` as first-class values. Deriving `VITE_API_URL` from
  `BACKEND_URL` there is exactly D-06's derivation-over-duplication.

- CI does neither of those things. The backend origin reaches CI in exactly one place — the
  frontend image's `--build-arg VITE_API_URL`. Requiring the single value it actually consumes is
  correct; adding a `BACKEND_URL` variable purely to derive `VITE_API_URL` from would mean
  creating **two** names in CI to avoid creating one.

At the pre-Phase-79 baseline the two were already byte-identical literals
(`BACKEND_URL` at `deploy-cloudrun.sh:12` and `VITE_API_URL` at `:14`, plus
`ci-cloudrun.yml:78`), so the duplication predates this phase — Phase 79 made it *visible* by
turning both into configuration rather than introducing it.

## Failure mode this invites

A hostname change applied to only one path. The consequences are asymmetric and the CI direction
is the nastier one:

- **`VITE_API_URL` stale in CI:** the deploy **succeeds**. The frontend bundle is built pointing
  at the old API origin, and the failure appears at runtime in the browser, not in the deploy log.
  Nothing in the pipeline catches it — the value is baked into the image at build time and all six
  `VITE_TEAM_NAME` consumers read it as a module-level const, so it is fixed for the life of the
  bundle.

- **`BACKEND_URL` stale locally:** the domain mapping and the closing summary disagree with
  reality; more visible, less damaging.

## Options

1. **Rename for symmetry.** Use one name in both paths (`BACKEND_URL`, deriving `VITE_API_URL` in
   CI too). Cleanest conceptually; costs a repo-variable rename, a doc rewrite of § A-8, and
   coordination so no deploy runs against half-renamed config.

2. **Add a cross-path consistency assertion.** Leave both names, and have the CI preflight (added
   in Phase 79 plan 79-04) fail when `vars.VITE_API_URL` does not match the backend service's
   resolved custom domain. Catches the real failure mode without touching either contract; costs
   an extra lookup in the preflight.

3. **Document and accept.** Note the coupling in `docs/CLOUD-RUN-SETUP.md` § A-8 and in the
   rotation procedures so a hostname change has a checklist covering both. Cheapest; relies on the
   reader.

Option 2 is the one that actually closes the silent-success case; option 3 is the honest minimum.

## Constraints

- Do not weaken the CI preflight into a warning that continues — Phase 79 established it as
  fail-closed before any build or `gcloud` call, and that property is what makes the
  config-incomplete window safe.

- Any repo-variable rename must land with its § A-8 documentation in the same change, or the
  setup instructions and the workflow disagree.

- `--port=80` on the frontend deploy and `--min-instances=1` on the backend must survive any
  workflow edit (CLAUDE.md; both are asserted by existing checks).

## Related

- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-CONTEXT.md` — D-05 (amended 2026-08-07,
  secrets/vars split), D-06 (derivation over duplication), D-02 (required vs defaulted)

- `.planning/milestones/v4.2-phases/79-cloud-identity-de-hardcoding/79-04-PLAN.md` — `<naming_contract>`, the
  binding list of the ten repository secrets/variables

- `scripts/deploy-cloudrun.sh:65` — the local derivation this todo proposes mirroring or asserting
- `CLAUDE.md` § "Team branding env vars" — why a wrong `VITE_*` value is invisible to file
  inspection and fixed for the life of a bundle

## Resolution (2026-08-30, Phase 86 plan 86-02, OPS-17)

**Option 2 was taken — a cross-path consistency assertion, not a rename.** `BACKEND_URL` (local)
and `VITE_API_URL` (CI) still exist under their own names; nothing in `scripts/deploy-cloudrun.sh`,
`.github/workflows/ci-cloudrun.yml`, or `docs/CLOUD-RUN-SETUP.md` was renamed. This retires the
todo on the grounds recorded in `.planning/phases/86-deploy-path-consistency/86-CONTEXT.md` D-05:
ROADMAP criterion 1 explicitly permits a fail-closed consistency check as an alternative to a
single named source, so the silent-divergence risk this todo actually cared about is closed
without touching either name.

**What actually closes the risk:** `scripts/ci-verify-backend-origin.sh` (Phase 80's D-13 gate,
CI-only until now) now also runs on the local deploy path, called unconditionally from
`scripts/deploy-cloudrun.sh` immediately before the frontend Docker build — the one step that
bakes `VITE_API_URL` into the image. A `VITE_API_URL`/`BACKEND_URL` that no longer matches the
backend service's real origin now aborts the local deploy the same way it already aborted CI,
before any frontend image is built. Proven against a stubbed `gcloud` in
`scripts/__tests__/deploy-cloudrun-resolution.test.sh` (41 assertions; no live deploy required).

**Stated explicitly, because it is the reasoning that makes leaving the names split safe:** nothing
compares the local `BACKEND_URL` against CI's `vars.VITE_API_URL` directly — the local path cannot
read a GitHub repository variable, and CI cannot read `local/deploy.env`. What the design actually
achieves is that **each path independently compares its own value against gcloud**, so the two are
*transitively* consistent (both must equal the resolved backend origin, therefore they equal each
other) rather than *directly* compared. That is a sound answer to this todo's failure mode and it
is precisely why the rename (option 1) was declined — a direct comparison would need one of the two
paths to read the other's config source, which neither can do today.

A rename (option 1) was considered — see this file's own Options section above — and declined,
because it would touch a configured GitHub repository variable, the deploy script, the workflow,
and `docs/CLOUD-RUN-SETUP.md` for no behavioral gain over the gate. The residual fresh-project
bootstrap case this move narrows (the backend Cloud Run service does not exist on a project's very
first deploy) is documented as a one-time procedure in `docs/CLOUD-RUN-SETUP.md` §A-7, not answered
by a flag or conditional — see D-06/D-12 in `86-CONTEXT.md`.
