---
phase: 41-card-react-implementation
reviewed: 2026-06-08T00:00:00Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/.env.example
findings:
  critical: 0
  warning: 3
  info: 3
  total: 6
status: issues_found
---

# Phase 41: Code Review Report

**Reviewed:** 2026-06-08T00:00:00Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found

## Summary

Three files reviewed: the `PlayerTradingCard` component, its test suite, and `.env.example`. The component is well-structured with correct query key isolation (BUG-03 fix), proper controlled/uncontrolled mode separation (BUG-04 fix), and accurate opacity-dimming scoped to the stats panel (BUG-05 fix). The test suite validates all three behaviors clearly.

Two deployment-breaking issues were found: `VITE_CARD_TEMPLATE_URL` is missing from the Dockerfile, docker-compose, and all CI/CD scripts, meaning the card template feature is dead in any containerized deployment. The `.env.example` documents it as if it works in production. A secondary query key design issue causes unnecessary double-fetches in uncontrolled mode. Three informational items round out the review.

## Warnings

### WR-01: `VITE_CARD_TEMPLATE_URL` not wired into Docker / CI — feature silently broken in production

**File:** `frontend/Dockerfile:6-10`
**Issue:** `VITE_CARD_TEMPLATE_URL` is documented in `.env.example` and read by `PlayerTradingCard.tsx` at build time (`import.meta.env.VITE_CARD_TEMPLATE_URL`), but it is absent from every deployment artifact:
- `frontend/Dockerfile` declares ARGs for `VITE_API_URL`, `VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL` — not `VITE_CARD_TEMPLATE_URL`
- `docker-compose.yml` passes only those three vars to the build context
- `.github/workflows/ci-cloudrun.yml` and `scripts/deploy-cloudrun.sh` pass only those three `--build-arg`s

Because Vite bakes env vars at compile time, any value set outside the Docker ARG chain is invisible to the bundle. The result: every Docker/Railway/Cloud Run deployment silently falls back to the maroon gradient regardless of what the operator configures. The feature works only in `vite dev` (local, reading `.env.local`).

**Fix:** Add `VITE_CARD_TEMPLATE_URL` to all four locations:

```dockerfile
# frontend/Dockerfile — add after VITE_TEAM_LOGO_URL lines
ARG VITE_CARD_TEMPLATE_URL=""
ENV VITE_CARD_TEMPLATE_URL=$VITE_CARD_TEMPLATE_URL
```

```yaml
# docker-compose.yml — add under VITE_TEAM_LOGO_URL
VITE_CARD_TEMPLATE_URL: ${VITE_CARD_TEMPLATE_URL:-}
```

```bash
# scripts/deploy-cloudrun.sh — add to docker build command
--build-arg VITE_CARD_TEMPLATE_URL="${VITE_CARD_TEMPLATE_URL:-}"
```

```yaml
# .github/workflows/ci-cloudrun.yml — add to docker build step
--build-arg VITE_CARD_TEMPLATE_URL="${{ vars.VITE_CARD_TEMPLATE_URL }}"
```

---

### WR-02: `VITE_CARD_TEMPLATE_URL` in `.env.example` implies production support it does not have

**File:** `frontend/.env.example:19-23`
**Issue:** The comment block says "When unset (or empty), the card falls back to a maroon radial gradient — this is the default and does not require any configuration." This implies setting the variable enables the background in production. Given WR-01 above, that statement is false for Docker-based deployments. An operator following this file will configure the variable, observe it has no effect in production, and be unable to diagnose the cause.

**Fix:** Once WR-01 is resolved, the comment becomes accurate. If WR-01 is deferred, add a clarifying note:

```
# NOTE: For Docker/Railway/Cloud Run builds you must also add VITE_CARD_TEMPLATE_URL
# to the Dockerfile ARG list, docker-compose.yml, and CI build-arg flags — it is not
# wired in yet. In local dev (vite dev), .env.local is sufficient.
```

---

### WR-03: Uncontrolled mode fires an extra card-stats fetch when secondary queries resolve late

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:63-84`
**Issue:** In uncontrolled mode the card-stats query key includes `effectiveSeason` and `effectiveTournamentId`:

```ts
queryKey: ['player-detail', 'card-stats', playerId, token ?? 'manager', activeTab, effectiveTournamentId, effectiveSeason],
```

On first render, `seasons` and `tournaments` are both `[]` (defaults), so `effectiveSeason = null` and `effectiveTournamentId = null`. The card-stats fetch fires immediately with this key. When the secondary queries resolve (e.g., `seasons = ['2024', '2023']`), `effectiveSeason` becomes `'2024'`, changing the key and triggering a second fetch — even when `activeTab = 'all-time'` where neither filter is used in `filterParams`. This double-fetch on initial mount is observable as two identical backend requests when the user is on the `all-time` tab.

**Fix:** Exclude irrelevant filter dimensions from the queryKey when they have no effect on `filterParams`:

```ts
queryKey: [
  'player-detail', 'card-stats', playerId, token ?? 'manager', activeTab,
  activeTab === 'by-tournament' ? effectiveTournamentId : null,
  activeTab === 'by-season'     ? effectiveSeason        : null,
],
```

This ensures the key only changes when the change actually affects the fetched data.

---

## Info

### IN-01: No test coverage for `by-season` and `by-tournament` filter paths

**File:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx`
**Issue:** All three tests exercise the `'all-time'` tab only. There are no tests that set `tab = 'by-season'` or `tab = 'by-tournament'` and verify that `filterParams.season` or `filterParams.tournamentId` are forwarded correctly to the API. The `controlledSeason` / `controlledTournamentId` controlled-mode paths are also untested.

**Fix:** Add at least two tests:
1. Render with `controlledTab="by-season"` and `controlledSeason="2024"` → assert `getManagerStats` was called with `{ season: '2024' }`.
2. Render with `controlledTab="by-tournament"` and `controlledTournamentId={3}` → assert `getManagerStats` was called with `{ tournamentId: 3 }`.

---

### IN-02: `isTripleDigit` threshold cuts at 3 characters but `'—'` (em dash) re-uses large font

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:366`
**Issue:** The logic `String(stat.value).length >= 3` is intended to shrink font for three-digit numbers. This works correctly — `'—'` has length 1 and renders at 25 px, `100` has length 3 and shrinks to 19 px. However the variable name `isTripleDigit` is misleading: it triggers for any 3-character string (e.g., `'100'`, `'999'`), not specifically for triple-digit numbers. If negative stats were ever possible, `'-9'` (length 2) would render at 25 px while `'-10'` (length 3) would shrink. The current domain (goals/assists/appearances) prevents negatives, so this is not a bug, but the threshold is fragile against future stat types.

**Fix:** Rename for clarity and document the intent:

```ts
// Shrink font for values that would overflow the 56 px badge (≥3 chars covers 100–999+)
const isWideValue = typeof stat.value === 'number'
  ? stat.value >= 100
  : false;
```

---

### IN-03: Module-level env var capture loses Vite HMR reactivity in dev

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:32-33`
**Issue:**
```ts
const teamLogoUrl = import.meta.env.VITE_TEAM_LOGO_URL as string | undefined;
const cardBgUrl   = import.meta.env.VITE_CARD_TEMPLATE_URL as string | undefined;
```
These are evaluated once at module load. In production this is irrelevant (values are baked). In local development, if a developer changes `.env.local` and Vite hot-reloads, the module might not fully re-execute, leaving stale values. Other files in the codebase (e.g., `AppNav.tsx`, `LoginPage.tsx`) follow the same pattern, so this is project-wide convention, not an anomaly. Noted for consistency awareness only.

**Fix:** No action required given project convention. If reactivity were needed, the values would need to move inside the component function body.

---

_Reviewed: 2026-06-08T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
