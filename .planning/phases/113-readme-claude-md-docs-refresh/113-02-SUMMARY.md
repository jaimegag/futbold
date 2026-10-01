---
phase: 113-readme-claude-md-docs-refresh
plan: 02
subsystem: docs
tags: [readme, claude-md, docs, features, testing, gsd-core]
requires: []
provides:
  - README intro, Features list (10 flat bullets), Node 20.19+ prerequisite, gsd-core link, runbook links, Testing section
  - CLAUDE.md public-route and migration-status corrections
affects: [113-03]
tech-stack:
  added: []
  patterns: []
key-files:
  created: []
  modified: [README.md, CLAUDE.md]
key-decisions:
  - "Features stays one flat list; three new bullets (Match timeline, Private player link, Share link), four merges (16 positions, penalty shootouts, /cards, viewer role)"
  - "Both runbook links sit in the Deploy overview, each exactly once"
  - "CLAUDE.md Public routes bullet not widened; tournaments-route residual recorded below"
requirements-completed: [DOC-21, DOC-22, DOC-23]
duration: 12min
completed: 2026-10-01
status: complete
actuals:
  tokens: 2200
  tasks: 3
  commits: 3
plan_head_before: bceb7fbdc46feecd21aa652125c1d76ad28dfa80
plan_head_after: f179077e3f17d096bdea05ee860a5fb0085f7816
---

# Phase 113 Plan 02: README and CLAUDE.md Docs Refresh Summary

README now describes the product through v5.6 (private Stats/Card/Pitch link, QR share link, match timeline, penalty shootouts, viewer role, `/cards`, 16 positions), carries Node.js 20.19+, the gsd-core link, both runbook links and a short Testing section; CLAUDE.md names `/players/:id?token=` and states V16 is the next migration.

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | README intro and Features list (DOC-21) | 2c91ecd7 | README.md |
| 2 | Prerequisites, GSD link, runbook links, Testing section (DOC-22) | 396cc3a5 | README.md |
| 3 | CLAUDE.md public route and Database note (DOC-23) | f179077e | CLAUDE.md |

## Deviations from Plan

None - plan executed as written, with one fact-check rewording under the plan's own allowance (Task 1):

- **Player stats bullet:** the plan sentence claimed "a pitch diagram of where each player actually played" on the Stats page. `frontend/src/features/stats/StatsPage.tsx` renders no pitch diagram (the pitch lives in `PlayerPitchView`, reached through the player's Pitch tab). Reworded to "top scorer and top assister highlights and a per-position minutes breakdown" (`PositionBreakdownTable.tsx` exists). Bold names and all seven markers unaffected.

All other claims were checked against `types/player.ts` (16 codes), `App.tsx` (`/players/:id`, `/cards`, ManagerRoute), `PlayerDetailPage.tsx` (Stats/Card/Pitch tabs, token param), `GetLinkDialog.tsx` (QRCodeSVG, Copy, download), `MatchEventTimeline.tsx` (substitution toggle), `MatchScoreboard.tsx` (penalty fields), `useCanWrite.ts` (ROLE_VIEWER), `statsFilterOptions.ts` (By Tournament / By Season / All Time order).

## Verification

- FEATURES_SHAPE_OK, all seven markers count 1, INTRO_AND_STALE_OK
- PREREQS_LINKS_OK, TESTING_OK
- CLAUDE_MD_OK (numstat vs `cff3aaec`: `2 2 CLAUDE.md`; the base was still valid, CLAUDE.md had not changed since planning), FACTS_OK (highest migration V15, no CREATE TABLE in V10-V15)
- `doc-links.test.sh`: Results: 6 passed, 0 failed (working tree; Plan 03 owns the clean-worktree pass)
- `archive-policy.test.sh`: Results: 11 passed, 0 failed
- No frontend/ or backend/ file changed, so the frontend gate does not apply (D-22).
- README Screenshots section untouched. Plan 01's docs/images/ and local/ changes stayed unstaged; each commit listed only its own file.

## Named Residual (for the operator)

`/tournaments` and `/tournaments/:id` also sit outside `ProtectedRoute` (App.tsx lines 44-49, 93-01 D-11), so CLAUDE.md's "all manager routes are inside it" remains broad. D-19 locks only the route-token swap, so the bullet was not widened. A possible follow-up if the operator wants it.

## Known Stubs

None.

## Threat Flags

None. Docs-only; no new surface.

## Self-Check: PASSED

- README.md, CLAUDE.md modified and present; commits 2c91ecd7, 396cc3a5, f179077e exist on main.
