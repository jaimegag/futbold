---
phase: 41-card-react-implementation
fixed_at: 2026-06-08T19:44:00Z
review_path: .planning/phases/41-card-react-implementation/41-REVIEW.md
iteration: 1
findings_in_scope: 3
fixed: 3
skipped: 0
status: all_fixed
---

# Phase 41: Code Review Fix Report

**Fixed at:** 2026-06-08T19:44:00Z
**Source review:** .planning/phases/41-card-react-implementation/41-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 3 (WR-01, WR-02, WR-03)
- Fixed: 3
- Skipped: 0

## Fixed Issues

### WR-01: `VITE_CARD_TEMPLATE_URL` not wired into Docker / CI

**Files modified:** `frontend/Dockerfile`, `docker-compose.yml`, `scripts/deploy-cloudrun.sh`, `.github/workflows/ci-cloudrun.yml`
**Commit:** ec09cbd
**Applied fix:** Added `ARG VITE_CARD_TEMPLATE_URL=""` and `ENV VITE_CARD_TEMPLATE_URL=$VITE_CARD_TEMPLATE_URL` to `frontend/Dockerfile` after the existing `VITE_TEAM_LOGO_URL` lines. Added `VITE_CARD_TEMPLATE_URL: ${VITE_CARD_TEMPLATE_URL:-}` to the frontend build-args section in `docker-compose.yml`. Added `--build-arg VITE_CARD_TEMPLATE_URL="${VITE_CARD_TEMPLATE_URL:-}"` to the docker build command in `scripts/deploy-cloudrun.sh`. Added `--build-arg VITE_CARD_TEMPLATE_URL="${{ vars.VITE_CARD_TEMPLATE_URL }}"` to the Build frontend image step in `.github/workflows/ci-cloudrun.yml`.

### WR-02: `.env.example` comment implies production support it does not have

**Files modified:** (none — resolved by WR-01)
**Commit:** ec09cbd (included in WR-01 commit)
**Applied fix:** WR-01's changes make the `.env.example` comment accurate — once `VITE_CARD_TEMPLATE_URL` is wired through the ARG/ENV chain in all deployment artifacts, the documented behavior (setting the variable enables the background in production) is true. No change to `.env.example` text was needed.

### WR-03: Uncontrolled mode fires extra card-stats fetch on initial mount

**Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`
**Commit:** 6b9f6a7
**Applied fix:** Updated the `card-stats` queryKey to gate each filter dimension on the corresponding `activeTab` value:
```ts
queryKey: [
  'player-detail', 'card-stats', playerId, token ?? 'manager', activeTab,
  activeTab === 'by-tournament' ? effectiveTournamentId : null,
  activeTab === 'by-season'     ? effectiveSeason        : null,
],
```
This prevents the spurious second fetch on the `all-time` tab when secondary queries (`seasons`, `tournaments`) resolve and change `effectiveSeason`/`effectiveTournamentId`, since neither value is relevant to `filterParams` on that tab. All 6 existing tests pass.

---

_Fixed: 2026-06-08T19:44:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
