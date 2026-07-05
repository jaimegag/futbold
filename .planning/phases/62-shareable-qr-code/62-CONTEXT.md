# Phase 62: Shareable QR Code - Context

**Gathered:** 2026-07-05
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver a client-side QR code of the existing player share URL on the "Get Link" surface (`GetLinkDialog`). When a token exists for a player, the dialog renders a QR code encoding the exact existing `/players/:id?token=` URL, plus a control to download the QR as an image file for sharing or printing (e.g. on a team sheet). The QR is generated entirely in the browser — no shortener, no backend, the token is never sent to any third-party service.

**In scope:** the QR render inside `GetLinkDialog`, its placement/visibility, size/error-correction, plain black-on-white styling, a "Download QR" action producing an image file, and the new `qrcode.react` frontend dependency.

**Out of scope (own phases / already done):** card *image* export (Phase 61, SHARE-01, done); any URL shortener or short-code subsystem (explicitly rejected in REQUIREMENTS.md); a browser Print action (declined — download-then-print suffices); logo/brand-color QR variants (declined this phase); any backend/token changes.
</domain>

<decisions>
## Implementation Decisions

### Placement & visibility
- **D-01:** The QR code is **always visible** in `GetLinkDialog`, rendered directly below the existing URL + copy row, in the "token exists" block only. It does **not** appear in the no-token (generate) state or the regenerate-confirmation state (no URL/token to encode there). Zero clicks to scan — the QR is the reason a printer/sharer opens this dialog.

### Print / download
- **D-02:** Add a **"Download QR" button** that produces an **image file** of the QR for printing on a team sheet. On-screen display alone (screenshot) is not enough — printing wants a crisp asset. **No browser Print action** (download-then-print covers it).
- **D-03:** Downloaded file is a **PNG** named **`{slugified-player-name}-qr.png`** (e.g. `jane-doe-qr.png`), mirroring Phase 61's approved `{slug}-card.png` filename pattern (D-04 there). Same-name collisions overwrite harmlessly.

### Styling & sizing
- **D-04:** **Plain black-on-white** QR — no team logo, no brand-color tint. Maximum scan reliability on any printer, and zero cross-origin/asset dependency (avoids the logo CORS concern that would otherwise mirror Phase 61's R2 issue).
- **D-05:** **~180px** square on screen (fits the dialog cleanly), **error-correction level M** (~15%, the standard default — adequate for the ~80-char token URL without inflating module count).

### Library & render
- **D-06:** Use **`qrcode.react` in SVG mode** — crisp on screen and scales to any print size. For the D-02 download, **serialize the SVG → canvas → PNG** (or equivalent) to produce the file. `qrcode.react` is a new frontend dependency (not currently installed).

### Feedback UX (carried from Phase 61)
- **D-07:** Follow the app's **inline-feedback pattern** for the download action (spinner/disabled while producing the file, brief inline error on failure) — **no toast/sonner system** (matches `GetLinkDialog`'s existing inline style and Phase 61 D-07).

### Claude's Discretion
- Exact slugify implementation for the filename (lowercase, spaces/diacritics → hyphens) — reuse or mirror whatever Phase 61 shipped for `{slug}-card.png`.
- Precise SVG→PNG serialization approach and any `pixelRatio`/scale for a crisp downloaded PNG.
- Exact button label/icon wording and the QR's surrounding layout/spacing within the dialog.
- Accessibility treatment (alt text / `aria-label` on the QR and download button).
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase requirements & scope
- `.planning/ROADMAP.md` §"Phase 62: Shareable QR Code" — goal, 4 success criteria, "no shortener / token never leaves the app," UI hint.
- `.planning/REQUIREMENTS.md` — **SHARE-02** (the locked requirement: client-side QR of the existing `/players/:id?token=` URL, no shortener, no backend, token never leaves the app). Also note the rejected-alternatives table: URL shorteners (external and in-app) are explicitly out of scope — the QR *is* the accepted solution.

### Integration target
- `frontend/src/features/roster/GetLinkDialog.tsx` — the exact host component. `shareUrl` is already computed here (`${window.location.origin}/players/${player.id}?token=${generatedToken}`); the QR encodes that same value. The "token exists" render block (URL input + Copy + Regenerate) is where the QR + Download button attach (D-01). The dialog uses inline feedback, no toast (D-07).
- `frontend/src/api/playerView.ts` — token fetch/generate API backing the dialog (no changes expected; QR consumes the URL only).

### Prior-phase pattern to mirror
- `.planning/phases/61-card-image-export/61-CONTEXT.md` — Phase 61 (SHARE-01) established: inline feedback (no toast), `{slug}-card.png` filename convention (mirror as `{slug}-qr.png`, D-03), and client-side image production. The card *image* export is a sibling feature; the QR is the *link* share. Note the R2 CORS lesson — avoided here by choosing a plain (no cross-origin logo) QR (D-04).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `GetLinkDialog.tsx`: already computes `shareUrl` and already has the inline-feedback / no-toast pattern — the QR slots into its existing "token exists" block with no new data plumbing.
- `lucide-react`: already a dependency (`Download` icon available, used in Phase 61) for the Download-QR button.
- `@/components/ui/button` (shadcn Button) for the download control — consistent with the dialog's existing Copy/Regenerate buttons.
- Phase 61's slugify + client-side image-file production logic — reuse/mirror for `{slug}-qr.png`.

### Established Patterns
- Feedback is inline, never toast (D-07 honors this; matches `GetLinkDialog` and Phase 61).
- Filename convention `{slug}-{kind}.png` set by Phase 61 (`-card.png`) → extend to `-qr.png`.
- Env-driven brand assets exist (`VITE_TEAM_LOGO_URL`) but are deliberately NOT used here (D-04) to keep the QR CORS-free and maximally scannable.

### Integration Points
- New QR render + Download button live inside `GetLinkDialog`'s token-exists block; no other component or route changes.
- `qrcode.react` is a new frontend dependency (not installed) — the only new dep this phase.
- QR value = the existing `shareUrl` string; no new API calls, no backend, no token transmission (satisfies success criterion #3).

</code_context>

<specifics>
## Specific Ideas

- QR encodes the exact existing URL already shown in the dialog's read-only input — scanning must round-trip to the working token player view (success criterion #2).
- Filename example the user's Phase 61 approved pattern implies: `jane-doe-qr.png`.
- Plain black-on-white, ~180px, ECC M, SVG-rendered, PNG on download.
- Frontend gate is the completion bar: `cd frontend && npm run lint && npm run test && npm run build` (success criterion #4).

</specifics>

<deferred>
## Deferred Ideas

- Team-logo-in-center or brand-maroon QR styling — considered and declined this phase (D-04); a future polish could revisit with ECC H + a CORS-safe logo.
- Browser Print action (`window.print`) for the QR — declined (D-02); download-then-print covers the team-sheet use case.
- Any URL shortener / short-code subsystem — explicitly rejected at the requirements level (REQUIREMENTS.md rejected-alternatives); the QR is the accepted answer.
- Sharing the QR via the native Web Share sheet (as Phase 61 did for the card image) — not raised; the existing Copy-link + Download-QR cover the need. Could be a trivial future add.

None of these are blockers — discussion stayed within phase scope.

</deferred>

---

*Phase: 62-shareable-qr-code*
*Context gathered: 2026-07-05*
