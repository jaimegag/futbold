---
phase: 61-card-image-export
plan: 01
subsystem: ui
tags: [html-to-image, canvas-export, cors, cloudinary, r2]

# Dependency graph
requires:
  - phase: 61-02
    provides: "Live R2 CORS policy on the prod futbold-photos bucket (scoped AllowedOrigins, no wildcard) — precondition for a non-tainting spike capture of the player photo"
provides:
  - "html-to-image@^1.11.13 installed and build-verified"
  - "Locked pixelRatio = 3 for card export (D-03)"
  - "Warm-up double-call NOT needed for this card's asset/font profile"
  - "Fidelity confirmed: only gap is the accepted frosted-panel flat tinted strip"
  - "Corrected cross-origin asset map: card background + team logo are Cloudinary (ACAO: *), only player photo is R2 (scoped ACAO); handleExport MUST pass cacheBust: true"
affects: ["61-03 (export implementation reads pixelRatio/warm-up/cacheBust decisions directly)", "61-04 (end-to-end real-device verification)"]

# Tech tracking
tech-stack:
  added: ["html-to-image@^1.11.13"]
  patterns:
    - "toBlob({ pixelRatio: 3, cacheBust: true }) against the 357x476 card-shell ref — cacheBust forces a fresh CORS-mode fetch that both Cloudinary (wildcard ACAO) and R2 (scoped ACAO) honor, avoiding the opaque-cached-image taint"

key-files:
  created: []
  modified:
    - frontend/package.json
    - frontend/package-lock.json

key-decisions:
  - "pixelRatio locked at 3 (not 2): human compared spike-px2.png (~798,493 bytes / ~780 KB) vs spike-px3.png (~1,509,954 bytes / ~1.47 MB) against the live card and chose px3 for maximum crispness of the small platinum #b8b8c8 text, 2px silver stat-cell borders, and stat numbers. ~1.5 MB is bounded and acceptable for a single on-demand download."
  - "Warm-up double-call (Pitfall 1) is NOT needed for this card: first click on a fresh page load produced a fully-rendered image with no missing/blank assets. 61-03's handleExport does not need a throwaway warm-up capture before the real one."
  - "Fidelity confirmed: no visible gaps observed beyond the already-accepted frosted-stats-panel flat-tinted-strip behavior (no live backdrop-filter blur in the export, per RESEARCH A3). Photo, name, jersey #, position badges, and stat cells all render faithfully."
  - "CRITICAL CORRECTION to RESEARCH: RESEARCH assumed the card background was hosted on R2. This is WRONG. In prod, BOTH the card background (VITE_CARD_TEMPLATE_URL) and the team logo (VITE_TEAM_LOGO_URL) are hosted on Cloudinary (res.cloudinary.com/dqcwi4c1p/...). Only the player photo (photoUrl) is on R2."
  - "Cloudinary delivery URLs already return access-control-allow-origin: * out of the box (verified via curl) — NO Cloudinary CORS configuration and NO asset migration to R2 are needed. The 61-02 R2 CORS policy (scoped AllowedOrigins) correctly covers only the R2 player photo; Cloudinary's wildcard ACAO covers the background + logo, which is acceptable because those are public, non-sensitive template images."
  - "The browser CORS/taint error initially seen during the spike was the classic 'image cached without CORS mode (opaque cache)' problem, not a missing-CORS-header problem. The proven fix is passing cacheBust: true to html-to-image's toBlob() — it forces a fresh CORS-mode fetch that both Cloudinary (ACAO: *) and R2 (scoped ACAO) honor. 61-03's handleExport implementation MUST pass cacheBust: true."

patterns-established:
  - "Client-side card export capture: ref on the 357x476 card-shell div, toBlob(ref.current, { pixelRatio: 3, cacheBust: true })"

requirements-completed: [SHARE-01]

# Metrics
duration: 20min
completed: 2026-07-04
---

# Phase 61 Plan 01: html-to-image Spike Summary

**Locked pixelRatio=3 (crisp small text/borders, ~1.47MB bounded) and cacheBust:true as the fix for the real CORS-taint bug — plus a critical correction that the card background and team logo live on Cloudinary (wildcard ACAO), not R2, so only the player photo needs the 61-02 R2 CORS policy.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-07-04T16:30:00Z
- **Completed:** 2026-07-04T17:00:00Z
- **Tasks:** 3 (2 auto, 1 checkpoint:human-verify)
- **Files modified:** 2 (package.json, package-lock.json) — the spike harness in PlayerTradingCard.tsx was reverted per plan

## Accomplishments
- `html-to-image@^1.11.13` installed; `npm run build` confirmed clean with it present (Task 1, commit `2b07343`)
- Human ran a live spike button against the real `PlayerTradingCard` (real Cloudinary background/logo + real R2 photo) and locked three decisions the implementation plan depends on: pixelRatio, warm-up necessity, and fidelity scope
- Discovered and corrected a load-bearing RESEARCH error: the card background is NOT on R2 (it's Cloudinary), which changes the CORS story for 61-03
- Identified the exact fix (`cacheBust: true`) for the CORS/taint error observed during the spike
- Spike harness fully reverted; only the dependency install persists from this plan

## Task Commits

Each task was committed atomically:

1. **Task 1: Install html-to-image and confirm the build** - `2b07343` (chore)
2. **Task 2: Add a temporary spike harness on the real card** - included in working tree only, never committed as a standalone commit (reverted per Task 3 action, no durable commit)
3. **Task 3: Run the spike, lock the decisions, revert the harness** - human-performed checkpoint (spike run + decisions reported); harness reverted via `git checkout -- frontend/src/features/player-detail/PlayerTradingCard.tsx` (no code change persists)

**Plan metadata:** (this commit) `docs: complete plan`

## Files Created/Modified
- `frontend/package.json` - added `html-to-image` at `^1.11.13` (Task 1, commit `2b07343`)
- `frontend/package-lock.json` - resolved html-to-image dependency tree (Task 1, commit `2b07343`)

## Decisions Made

### 1. pixelRatio locked at 3
Human compared exported PNGs at pixelRatio 2 and 3 against the live 357×476 card:
- **px2 blob size:** ≈798,493 bytes (~780 KB)
- **px3 blob size:** ≈1,509,954 bytes (~1.47 MB)

px3 was chosen because it kept the small platinum `#b8b8c8` text, 2px silver stat-cell borders, and stat numbers visibly sharper. ~1.5 MB was deemed acceptable and bounded for a single on-demand download. **61-03 MUST use `pixelRatio: 3`.**

### 2. Warm-up double-call NOT needed
The RESEARCH-flagged Pitfall 1 (first-capture blank/partial render requiring a throwaway warm-up call before the real capture) did NOT manifest for this card. The human's first click on a fresh page load produced a fully-rendered image with no missing or blank assets. **61-03 does NOT need to implement a warm-up double-call.**

### 3. Fidelity confirmed — only gap is the accepted frosted-panel flat strip
No missing content and no unexpected rendering differences were observed beyond the already-accepted frosted-stats-panel exporting as a flat tinted strip (no live `backdrop-filter` blur — a known html-to-image limitation per RESEARCH A3). Photo, name, jersey #, position badges, and stat cells all rendered faithfully.

### 4. CRITICAL CORRECTION — cross-origin asset map (supersedes RESEARCH)
RESEARCH assumed the card background was hosted on R2. **This is wrong.** In prod:
- **Card background** (`VITE_CARD_TEMPLATE_URL`) — hosted on **Cloudinary** (`res.cloudinary.com/dqcwi4c1p/...`)
- **Team logo** (`VITE_TEAM_LOGO_URL`) — hosted on **Cloudinary** (`res.cloudinary.com/dqcwi4c1p/...`)
- **Player photo** (`photoUrl`) — hosted on **R2** (only this asset is covered by the 61-02 R2 CORS policy)

Cloudinary delivery URLs already return `access-control-allow-origin: *` out of the box (verified via curl) — **no Cloudinary CORS configuration and no asset migration to R2 are needed.** The 61-02 R2 CORS policy (scoped `AllowedOrigins`, no wildcard) correctly and sufficiently covers the R2 player photo; Cloudinary's wildcard `ACAO` covers the background + logo, which is acceptable because those are public, non-sensitive template images (not per-player secrets).

### 5. The fix for the observed CORS/taint error: `cacheBust: true`
The browser CORS/taint error initially seen during the spike was the classic "image cached without CORS mode (opaque cache)" problem — not a missing-CORS-header problem. Once an image has been fetched by the browser in `no-cors` mode (e.g. a normal `<img>` load before the export code path runs), a subsequent `fetch()` in CORS mode by html-to-image can be served the cached opaque response, which taints the canvas even though the server's CORS headers are correct.

**Proven fix:** pass `cacheBust: true` to html-to-image's `toBlob()`. This forces a fresh CORS-mode fetch (cache-busted URL) that both Cloudinary (`ACAO: *`) and R2 (scoped `ACAO`) honor cleanly. **61-03's `handleExport` implementation MUST pass `cacheBust: true`** in addition to `pixelRatio: 3`.

## Deviations from Plan

None - plan executed exactly as written. The RESEARCH correction (Cloudinary vs. R2 for background/logo) was discovered during the human's checkpoint verification exactly as the plan anticipated (Task 3's purpose was to convert RESEARCH assumptions into locked facts) — this is the plan working as designed, not a deviation from it.

## Issues Encountered

None beyond the RESEARCH assumption correction documented above, which was the expected purpose of this spike plan.

## User Setup Required

None - no additional external service configuration required by this plan. The relevant Cloudinary CORS behavior (wildcard ACAO) already works out of the box with no dashboard changes; the R2 CORS policy was already configured in 61-02.

## Next Phase Readiness

61-03 (export implementation) can proceed with three locked, load-bearing facts:
1. Use `pixelRatio: 3` in `toBlob()`.
2. No warm-up double-call is required — a single `toBlob()` call on click is sufficient.
3. `handleExport` MUST pass `cacheBust: true` to avoid the opaque-cache CORS taint; this applies uniformly to all three cross-origin assets (Cloudinary background, Cloudinary logo, R2 photo) since cacheBust is not asset-specific.

No blockers. The corrected asset map (background/logo = Cloudinary, photo = R2) should be treated as authoritative over RESEARCH's "background on R2" assumption for all subsequent 61-xx plans.

---
*Phase: 61-card-image-export*
*Completed: 2026-07-04*
</content>
</invoke>
