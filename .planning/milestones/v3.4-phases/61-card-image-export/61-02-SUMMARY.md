---
phase: 61-card-image-export
plan: 02
subsystem: infra
tags: [cloudflare-r2, cors, canvas-export, html-to-image]

# Dependency graph
requires: []
provides:
  - "Verified, scoped R2 bucket CORS policy on the prod `futbold-photos` bucket (real dashboard config, not just documentation)"
  - "Resolution of RESEARCH Open Question #1: the free `pub-<hash>.r2.dev` Public Development URL DOES honor bucket-level CORS — no custom domain escalation needed"
  - "Reproducible CORS section (§11) in docs/CLOUDFLARE-R2-SETUP.md documenting the policy JSON, curl verification, and escalation path"
affects: ["61-03 (export implementation)", "61-04 (end-to-end real-device verification)"]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "R2 bucket CORS scoped to real deployed origins + localhost, never a wildcard (Information Disclosure hardening per threat T-61-02a)"
key-files:
  created: []
  modified:
    - docs/CLOUDFLARE-R2-SETUP.md

key-decisions:
  - "Confirmed via real prod curl that the r2.dev Public Development URL honors bucket CORS — custom-domain escalation path in the runbook is documented but was NOT triggered"
  - "R2_PUBLIC_URL is unchanged (still the r2.dev URL); no Phase 27 photo-pipeline re-confirmation is required by this plan"
  - "Final AllowedOrigins scoped to the three real app origins (two prod + localhost dev), AllowedMethods GET/HEAD, AllowedHeaders empty, MaxAgeSeconds 3600 — no wildcard"

patterns-established:
  - "Bucket CORS verification workflow: baseline curl (no header) -> apply scoped policy in dashboard -> re-verify curl with cache-bust -> confirm access-control-allow-origin echoes the requesting origin"

requirements-completed: [SHARE-01]

# Metrics
duration: 25min
completed: 2026-07-04
---

# Phase 61 Plan 02: R2 CORS Policy Card

**Scoped R2 CORS policy verified live against the prod `futbold-photos` bucket via the free `pub-<hash>.r2.dev` URL — no custom domain required, resolving RESEARCH Open Question #1.**

## Performance

- **Duration:** 25 min
- **Started:** 2026-07-03T16:00:00-04:00
- **Completed:** 2026-07-04T00:00:00Z
- **Tasks:** 2 (1 auto, 1 checkpoint:human-verify)
- **Files modified:** 1

## Accomplishments
- Documented a reproducible, scoped CORS policy (JSON, dashboard path, curl verification, escalation note, cache-purge caveat) in `docs/CLOUDFLARE-R2-SETUP.md` §11
- Human verified against the REAL prod bucket: baseline showed no CORS headers on any of the three app origins; after applying the scoped policy, all three origins now correctly receive `Access-Control-Allow-Origin` with `Vary: Origin` present
- Resolved RESEARCH Open Question #1: the free `pub-<hash>.r2.dev` Public Development URL (actual: `pub-b2efc63c41b14459ad21a8b946c1bf24.r2.dev`) DOES honor bucket-level CORS configuration — the custom-domain escalation path documented in §11 was NOT needed
- Confirmed `R2_PUBLIC_URL` did not change, so no Phase 27 photo-pipeline re-confirmation is required

## Task Commits

Each task was committed atomically:

1. **Task 1: Document the R2 CORS policy and its verification** - `2431d6d` (docs) — Appended §11 CORS Policy for Client-Side Card Export to the R2 runbook: scoped `AllowedOrigins` JSON policy with portable placeholders, dashboard path, curl verification command, r2.dev-vs-custom-domain escalation note, and cache-purge caveat.
2. **Task 2: Verify + configure R2 CORS against the real prod bucket** — human-performed checkpoint (no code commit; dashboard-only change). Results recorded in this SUMMARY.

**Plan metadata:** (this commit) `docs: complete plan`

## Files Created/Modified
- `docs/CLOUDFLARE-R2-SETUP.md` - §11 CORS Policy for Client-Side Card Export: scoped JSON policy, dashboard steps, curl verification, escalation note, cache-purge caveat (Task 1, commit `2431d6d`)

## Human Checkpoint Results (Task 2)

Performed by the human directly against the real prod `futbold-photos` R2 bucket (not simulated, not re-run by the executor):

- **Baseline (before policy):** None of the three app origins (`https://riverbendfc.futbold.example-project-000000.co`, `https://futbold.example-project-000000.co`, `http://localhost:5173`) returned an `access-control-allow-origin` header — confirms R2 served no CORS at all prior to the policy being applied.
- **After configuring the scoped CORS policy on the `futbold-photos` bucket:** all three origins now correctly receive `Access-Control-Allow-Origin` echoing their own origin, with `Vary: Origin` present.
- **Final `AllowedOrigins` configured:**
  - `https://riverbendfc.futbold.example-project-000000.co`
  - `https://futbold.example-project-000000.co`
  - `http://localhost:5173`
  - `AllowedMethods`: `["GET", "HEAD"]`
  - `AllowedHeaders`: `[]` (empty)
  - `MaxAgeSeconds`: `3600`
  - No wildcard — matches threat T-61-02a mitigation.
- **Which URL form honored CORS:** the free **`pub-<hash>.r2.dev` Public Development URL** (actual: `pub-b2efc63c41b14459ad21a8b946c1bf24.r2.dev`). No custom domain was required.
- **RESEARCH Open Question #1 resolution:** RESOLVED — the r2.dev Public Development URL DOES honor bucket-level CORS configuration. The custom-domain escalation path documented in §11 was NOT needed.
- **`R2_PUBLIC_URL` did NOT change** (still the r2.dev URL). No Phase 27 photo-pipeline re-confirmation is triggered by this plan.

Representative passing response header (localhost origin):
```
HTTP/1.1 200 OK
Content-Type: image/png
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Server: cloudflare
```
The two prod origins (`riverbendfc.futbold.example-project-000000.co`, `futbold.example-project-000000.co`) returned the same response shape, each echoing its own origin.

## Decisions Made
- The r2.dev free Public Development URL is sufficient for CORS on this bucket; no custom domain migration is required for card export (61-03/61-04 can proceed against the existing `R2_PUBLIC_URL`).
- CORS scoped to exactly the app's three real origins, no wildcard, per threat T-61-02a disposition (mitigate).

## Deviations from Plan

None - plan executed exactly as written. Task 1 documentation and Task 2 human verification both matched the plan's specified acceptance criteria with no auto-fixes required.

## Issues Encountered
None.

## User Setup Required

None - the Cloudflare R2 dashboard CORS configuration was the external service action required by this plan, and it was completed by the human during the Task 2 checkpoint (documented above). No further manual setup remains.

## Next Phase Readiness
- 61-03 (export implementation) and 61-04 (end-to-end real-device verification) can proceed: the prod R2 bucket now returns `Access-Control-Allow-Origin` for the app's real origins, so cross-origin card background + player photo images will not taint the html-to-image export canvas.
- No blockers. `R2_PUBLIC_URL` unchanged means no other phase/config needs updating as a result of this plan.

---
*Phase: 61-card-image-export*
*Completed: 2026-07-04*
