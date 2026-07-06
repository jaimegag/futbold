---
phase: 61-card-image-export
plan: 04
subsystem: infra
tags: [html-to-image, web-share, cloudflare-r2, cors, manual-verification]

# Dependency graph
requires:
  - phase: 61-02
    provides: "Live, scoped R2 bucket CORS policy on the prod futbold-photos bucket (r2.dev honors CORS)"
  - phase: 61-03
    provides: "The shipped Save/Share export control in PlayerTradingCard, D-01..D-07 implementation"
provides:
  - "Real-device confirmation that the 61-02 R2 CORS policy prevents canvas taint against real prod R2 assets (SHARE-01 #3)"
  - "Real-device confirmation of card-only capture with no nav/filter/button chrome, on both manager and token-viewer views (SHARE-01 #1, #2, D-01)"
  - "A desktop-only regression discovered and fixed: navigator.canShare({files}) returns true on macOS Safari/Chrome, so share must be gated to touch-primary devices (pointer: coarse) — fixed in e9b8a95"
  - "D-05 edge-state confirmation (disabled on empty filter, enabled + valid zero-stats export on 'No stats for this selection')"
affects: ["62 (link/QR share — may reuse Web Share plumbing; mobile share verification approach can be reused post-deploy)"]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Touch-primary gating for Web Share: (pointer: coarse) media query check before offering navigator.share, since canShare({files}) is a false positive on desktop Safari/Chrome"

key-files:
  created: []
  modified:
    - frontend/src/features/player-detail/PlayerTradingCard.tsx
    - frontend/src/features/player-detail/PlayerTradingCard.test.tsx

key-decisions:
  - "Mobile Web Share sheet verification (SHARE-01 #4, mobile half) is explicitly DEFERRED to a post-deploy check — the Web Share files API requires an HTTPS secure context and the R2 CORS policy is scoped to real prod origins (not a local LAN IP), so it cannot be verified pre-deploy. Desktop download path, card-only fidelity, and R2/Cloudinary CORS (the highest-risk unknowns) are all confirmed now."
  - "Do not treat SHARE-01 as fully closed — the desktop half (#1, #2, #3, #5, D-05) is verified; the mobile-share half of #4 remains open pending prod deploy."

patterns-established: []

requirements-completed: []  # SHARE-01 NOT marked complete here — desktop half verified, mobile half deferred to post-deploy. See Deferred Items in STATE.md.

# Metrics
duration: 15min
completed: 2026-07-04
---

# Phase 61 Plan 04: End-to-End Real-Device Verification Summary

**Desktop export (manager + token views) confirmed against real prod R2/Cloudinary assets with zero canvas taint and zero chrome leakage; a desktop-only Web Share false-positive was found and fixed live (gate share sheet to touch devices); mobile Web Share sheet verification deferred to post-deploy (requires HTTPS + prod-origin R2 CORS).**

## Performance

- **Duration:** 15 min
- **Started:** 2026-07-04T21:35:00Z
- **Completed:** 2026-07-04T21:50:00Z
- **Tasks:** 1 (checkpoint:human-verify, human-performed)
- **Files modified:** 2 (fix commit only, from the deviation found during verification)

## Accomplishments
- Confirmed the 61-02 R2 CORS policy actually prevents canvas taint end-to-end: a real player with a real R2 photo, and a real Cloudinary card background, both rasterize into the exported PNG with no `SecurityError: Tainted canvas` and no blank photo/background/logo region — the single highest-risk unknown in this phase (SHARE-01 #3) is now closed for desktop.
- Confirmed card-only capture fidelity on both the manager view and the token viewer (`/players/:id?token=…`, logged out): exported PNG contains ONLY the 357×476 card (photo, name, jersey #, position badges, current stat selection) with no nav bar, filter row, or export button leaking into the image (SHARE-01 #1, #2, D-01 shared control).
- Confirmed the accepted fidelity gap: the frosted stats panel exports as a flat tinted strip, and this is the only visual difference from the live UI.
- Confirmed D-05 edge-state gating on the real UI: empty/incomplete filter (— placeholders) disables the control; a filter yielding "No stats for this selection" leaves the control enabled and produces a valid zero-stats card export.
- Found and fixed a desktop-only Web Share false positive live during verification (see Deviations) — without this fix, desktop users could not save the card at all.
- Explicitly deferred the mobile Web Share sheet check (SHARE-01 #4, mobile half) to a post-deploy verification pass, since it structurally requires an HTTPS secure context and R2 CORS scoped to the real prod origins rather than a local dev origin.

## Task Commits

Each task was committed atomically:

1. **Task 1: End-to-end real-device export verification** — human-performed checkpoint (no code commit for the verification itself). During verification, a regression was found and fixed:
   - **Fix commit:** `e9b8a95` (fix) — `fix(61-03): gate share sheet to touch devices; download on desktop (61-04 finding)`

**Plan metadata:** (this commit) `docs: complete plan`

## Files Created/Modified
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` - Gated the Web Share path behind a `(pointer: coarse)` touch-primary check so desktop always shows "Save card" and downloads, while touch devices keep "Share card"; bumped button top margin `mt-4` → `mt-8` to clear the card's bottom shadow. (Commit `e9b8a95`)
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` - Updated share-path unit tests to stub a coarse-pointer (touch) device so the existing Web Share assertions remain meaningful under the new gating. (Commit `e9b8a95`)

## Human Checkpoint Results (Task 1)

Performed by the human directly against the real dev server (`npm run dev`, localhost:5173) with `.env.local` pointing at real Cloudinary assets (card background + team logo) and a player with a real R2 photo, with R2 CORS live for `localhost:5173` from 61-02:

| Surface | Result | Notes |
|---|---|---|
| Manager view (desktop) | **PASS** | After the desktop-download fix, control shows "Save card" and downloads `{slug}-card.png`. Exported image is the 357×476 card only — no nav bar, filter row, or export button. Frosted panel renders as accepted flat tinted strip. No tainted-canvas error, no blank photo/background/logo (confirms R2 + Cloudinary CORS work against real origins — SHARE-01 #3 on desktop). |
| Token viewer (desktop, logged out) | **PASS** | Export works identically to manager view (D-01 shared control); desktop path is download-only so there is no token-URL leak surface. |
| Edge states (D-05) | **PASS** | Empty/incomplete filter (— placeholders) → button disabled. Filter yielding "No stats for this selection" → button enabled, exports a valid zero-stats card. |
| Mobile Web Share sheet | **DEFERRED** | Not yet verified — requires HTTPS secure context (Web Share files API) and R2 CORS scoped to the real prod origins (`riverbendfc.futbold.example-project-000000.co` / `futbold.example-project-000000.co`), neither available from a local dev/LAN origin. Deferred to a post-deploy check on a real mobile browser (iOS Safari / Android Chrome): confirm the control reads "Share card", the native share sheet appears with the image File attached, and the payload is files-only (no URL/text — D-06). Low risk: the files-only share logic is unit-tested (D-06 asserts no title/text/url) and CORS/chrome-exclusion/capture risks are already validated on desktop. |

**SHARE-01 success criteria status:**
- #1 (card-only capture, no chrome): **verified** (manager + token, desktop)
- #2 (all card data present, current stat selection): **verified**
- #3 (real R2/Cloudinary cross-origin assets do not taint canvas): **verified** (desktop)
- #4 (mobile share / desktop download fallback): **desktop half verified**; **mobile share sheet half DEFERRED to post-deploy**
- #5 (frosted panel flat-strip export is the only accepted fidelity gap): **verified**

## Decisions Made
- Mobile Web Share sheet verification is deferred to post-deploy rather than attempted against a local LAN workaround (e.g. self-signed HTTPS tunnel) — the real prod R2 CORS policy is scoped to the actual prod origins, so a local-only HTTPS workaround would not exercise the real CORS path anyway. Deferring to a real post-deploy check on the real origin is more faithful than a partial local simulation.
- SHARE-01 is NOT marked fully complete in this plan's frontmatter (`requirements-completed: []`) — the desktop half is verified but the mobile-share half of success criterion #4 is open. The deferred item is tracked in STATE.md so it isn't lost.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Desktop Web Share false positive blocked the Save path entirely**
- **Found during:** Task 1 (manager-view desktop verification)
- **Issue:** `navigator.canShare({files})` returns `true` in macOS Safari/Chrome, so the adaptive control showed "Share card" and opened the OS share sheet on desktop — which has no "save to disk" option, so the export could not be saved on desktop at all. This is a functional regression against D-02's intent (adaptive label was meant to distinguish mobile-share vs desktop-download, not offer share-with-no-save on desktop).
- **Fix:** Gated the share path behind a `(pointer: coarse)` touch-primary media-query check in `PlayerTradingCard.tsx`. Desktop (pointer: fine) now always falls through to "Save card" + anchor download; touch devices (pointer: coarse) keep "Share card" + `navigator.share`.
- **Files modified:** `frontend/src/features/player-detail/PlayerTradingCard.tsx`, `frontend/src/features/player-detail/PlayerTradingCard.test.tsx`
- **Verification:** Full mandatory CLAUDE.md frontend gate (`npm run lint && npm run test && npm run build`) run and green — 134/134 unit tests passing, share-path tests updated to stub a coarse-pointer device. Human re-verified "Save card" now downloads correctly on desktop.
- **Committed in:** `e9b8a95` (fix)

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** Necessary correctness fix discovered only by real-device verification (jsdom cannot exercise `matchMedia`/pointer characteristics realistically) — exactly the class of defect this plan exists to catch. No scope creep; fix is narrowly scoped to the share/download gating logic.

## Issues Encountered
None beyond the desktop Web Share deviation documented above.

## User Setup Required

None — all required external configuration (R2 CORS) was already completed in 61-02. No further manual setup remains for the desktop surfaces verified here.

**Outstanding for the deferred mobile surface:** after this milestone deploys, a human must open the deployed app on a real mobile browser (iOS Safari or Android Chrome) and confirm: (1) the control reads "Share card", (2) the native OS share sheet appears with the image file attached, (3) the payload carries no URL/title text (D-06). This is tracked as a deferred item in `.planning/STATE.md`.

## Next Phase Readiness
- SHARE-01's desktop-facing surfaces (manager view, token view, edge states, real R2/Cloudinary CORS) are fully verified end-to-end and safe to deploy.
- The mobile Web Share sheet check is deferred but low-risk: the underlying files-only share logic is unit-tested, and the two highest-risk unknowns (CORS taint, chrome leakage) are already confirmed on desktop with the same code path.
- Phase 61 should NOT be marked fully complete/closed until the post-deploy mobile check is performed — see the deferred item added to STATE.md.
- No blockers for proceeding with deployment; the mobile check can happen after deploy without blocking other work.

---
*Phase: 61-card-image-export*
*Completed: 2026-07-04*

## Self-Check: PASSED

Fix commit `e9b8a95` verified present in `git log`; modified files (`PlayerTradingCard.tsx`, `PlayerTradingCard.test.tsx`) verified present on disk.
</content>
