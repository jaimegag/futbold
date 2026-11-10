---
phase: 56-token-card-view-auth-fix
plan: "03"
subsystem: frontend
tags: [auth, error-handling, player-view, bug-fix]
dependency_graph:
  requires: []
  provides: [three-way-stats-error-branch]
  affects: [frontend/src/features/player-detail/PlayerDetailPage.tsx]
tech_stack:
  added: []
  patterns: [ApiError.message error branching]
key_files:
  modified:
    - frontend/src/features/player-detail/PlayerDetailPage.tsx
decisions:
  - "Read ApiError.message (not .code) because handleResponse stores the backend JSON 'error' field in the Error message constructor arg — ApiError has no .code property"
  - "Three-way branch: EXPIRED / INVALID_TOKEN / fallback; exact wording follows D-05 tone consistency"
metrics:
  duration: "~10 minutes"
  completed: "2026-06-29"
  tasks_completed: 2
  files_changed: 1
---

# Phase 56 Plan 03: Invalid-Token Error Message Fix Summary

Fix silently-dead EXPIRED branch and add distinct INVALID_TOKEN message in `PlayerDetailPage` stats-error branch — three-way error copy keyed on `ApiError.message`.

## What Was Built

AUTH-07 (D-05): `PlayerDetailPage`'s stats-error branch now reads `(statsQuery.error as Error).message` instead of the nonexistent `.code` field, making the EXPIRED branch fire for the first time, and adds a third `INVALID_TOKEN` outcome with a distinct "invalid link" message.

Three outcomes:
- `errMsg === 'EXPIRED'` → "This link has expired. Ask your manager for a new one."
- `errMsg === 'INVALID_TOKEN'` → "This player link is invalid. Ask your manager for a new one." (new)
- anything else → "Player not found." (fallback)

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Rewrite stats-error branch as three-way message keyed on ApiError.message | 129103b | frontend/src/features/player-detail/PlayerDetailPage.tsx |
| 2 | Run full frontend gate (lint + test + build) | 129103b | (verification only — no source changes) |

## Deviations from Plan

None — plan executed exactly as written.

The `.code` -> `.message` fix was already identified as a latent bug in the plan (D-05 / 56-PATTERNS.md CRITICAL note) and was the primary motivation for this plan. No additional deviations were required.

## Verification

- `npm run lint` — passed (no lint errors)
- `npm run test` — passed (61/61 tests, 10 test files)
- `npm run build` — passed (tsc -b clean, vite build successful)

## Known Stubs

None.

## Threat Flags

No new security surface introduced. This plan contains pure string/branch logic changes in an existing component with no new network endpoints, auth paths, or schema changes. T-56-06 (information disclosure) is satisfied — the three messages are generic and do not reveal player existence, token format validity, or internal detail beyond the coarse error category.

## Self-Check: PASSED

- [x] `frontend/src/features/player-detail/PlayerDetailPage.tsx` modified and committed
- [x] Commit 129103b exists in git log
- [x] Frontend gate (lint + test + build) all green
- [x] Three-way error branch present in modified file
