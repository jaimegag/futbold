---
phase: 68-architecture-diagram-set
plan: 01
subsystem: docs
tags: [excalidraw, diagrams, readme, architecture, cloud-run, railway, documentation]

# Dependency graph
requires:
  - phase: 66-deploy-repositioning
    provides: README Deploy section skeleton (## Deploy, ## Deploy to GCP Cloud Run, ## Deploy to Railway) + manual workflow_dispatch framing
  - phase: 67-reverse-data-migration-cloud-sql-railway
    provides: current Cloud SQL / Railway Postgres deployment ground-truth
provides:
  - Three hand-drawn Excalidraw architecture sources (logical, GCP, Railway) + rendered PNGs
  - README embeds a platform-agnostic logical diagram under ## Architecture
  - README embeds GCP + Railway deployment diagrams in the Deploy area
  - Removal of the stale single futbold-arch diagram
affects: [future architecture/doc changes, onboarding docs, milestone summary]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Excalidraw sources authored as JSON via a deterministic Node generator (scratchpad), not hand-edited"
    - "Edge labels placed in clear space beside arrows (above horizontal, to the side of vertical) — no halos"
    - "PNG render via manual excalidraw.com export (browser automation of the app is unreliable — mixed-content, non-reinit, save-on-exit clobber)"

key-files:
  created:
    - docs/diagrams/arch-logical.excalidraw
    - docs/diagrams/arch-gcp.excalidraw
    - docs/diagrams/arch-railway.excalidraw
    - docs/images/arch-logical.png
    - docs/images/arch-gcp.png
    - docs/images/arch-railway.png
  modified:
    - README.md
  removed:
    - docs/futbold-arch.excalidraw
    - docs/images/futbold-arch.png

key-decisions:
  - "Authored .excalidraw JSON directly via a Node generator rather than driving excalidraw.com — deterministic, valid JSON guaranteed"
  - "PNG rendering done by user manual export (browser-automation of excalidraw.com proved unreliable); Task 2 human-verify checkpoint covered visual correctness"
  - "Logical diagram kept platform-agnostic (D-06): added Cloudflare R2, dropped stale auto-deploy labels, generic manual CI/CD node"

patterns-established:
  - "Arrow-label legibility: space boxes so arrows are long enough for labels to sit beside (not over) the line; avoid white halos over tinted zones"

requirements-completed: [DIAG-01, DIAG-02, DIAG-03]

# Metrics
duration: ~40min
completed: 2026-07-15
---

# Phase 68: Architecture Diagram Set Summary

**Replaced the single stale `futbold-arch` diagram with an accurate three-diagram set — a platform-agnostic logical view plus Google Cloud and Railway deployment views — authored as editable Excalidraw sources, rendered to PNG, and embedded in the correct README sections.**

## Performance

- **Duration:** ~40 min (incl. several visual-refinement iterations on arrow-label placement)
- **Tasks:** 3/3 (Task 2 was a human-verify checkpoint)
- **Files created:** 6 (3 sources + 3 PNGs)
- **Files modified:** 1 (README.md)
- **Files removed:** 2 (old excalidraw + PNG)

## Accomplishments

- **DIAG-01 (logical):** `docs/diagrams/arch-logical.excalidraw` + `docs/images/arch-logical.png`. Clients → Services → Data structure with session-auth / token-link / REST / JDBC / CSV-upload relationships. Adds **Cloudflare R2 (S3 API, photos)** which was absent before; removes the stale "auto-deploy / test + deploy on main" labels (now a generic "GitHub Actions (manual deploy)" node); no deploy-platform specifics. Embedded under `## Architecture`.
- **DIAG-02 (GCP):** `arch-gcp.excalidraw` + PNG. Cloud Run frontend (scale-to-zero, min-instances=0, port 80) + backend (always-warm, min-instances=1), Cloud SQL via Auth Proxy, Cloudflare R2, and Artifact Registry / Secret Manager / Workload Identity Federation shown compactly; GitHub Actions → WIF → Cloud Run labeled manual (`workflow_dispatch`). Embedded atop `## Deploy to GCP Cloud Run`.
- **DIAG-03 (Railway):** `arch-railway.excalidraw` + PNG. Railway frontend + backend services, Railway Postgres, Cloudflare R2; GitHub Actions → Railway labeled manual (`Railway CI/CD`). Embedded atop `## Deploy to Railway`.
- **Old asset removed:** `git rm` of `docs/futbold-arch.excalidraw` + `docs/images/futbold-arch.png`; no dangling `futbold-arch.png` reference remains; no second `## Deployment` heading introduced.

## Deviations

- **PNG render method:** The plan anticipated Claude driving excalidraw.com via browser automation, with a manual fallback. Automation proved unreliable (HTTPS→localhost fetch blocked by mixed-content; the app does not re-init its scene from the `localStorage` key on reload; its save-on-exit clobbers injected writes). Per the plan's documented fallback and the Task 2 human-verify checkpoint, the user exported the three PNGs manually at excalidraw.com; Claude placed and verified them.
- **Label-legibility iterations:** Initial labels overlapped arrows/box borders. A first white-halo fix was rejected (halos looked poor over tinted zones and could paint out short arrows). Final approach widened box spacing so arrows are long enough for labels to sit beside the line — matching the original diagram's clean look.

## Verification

- All three `docs/diagrams/*.excalidraw` parse as JSON with top-level `"type": "excalidraw"`.
- All three `docs/images/arch-*.png` exist, are valid PNGs, and are non-trivial (219–322 KB, well above the 8 KB floor).
- Content checks: logical has Cloudflare R2 and no `auto-deploy` / no platform names; GCP has `min-instances=1` + `workflow_dispatch`; Railway has `Railway CI/CD`.
- README embeds `arch-logical.png` (Architecture), `arch-gcp.png` (Cloud Run section), `arch-railway.png` (Railway section); no `futbold-arch.png` reference; old assets removed; no duplicate `## Deployment` heading.
- Human-verified: each rendered PNG visually matches its diagram intent (user approved).

## Commits

- `e4b0ee4` feat(68-01): author three architecture Excalidraw sources
- `91520a0` feat(68-01): render three architecture diagram PNGs
- `0c453e6` feat(68-01): wire README diagram embeds, remove old arch asset
