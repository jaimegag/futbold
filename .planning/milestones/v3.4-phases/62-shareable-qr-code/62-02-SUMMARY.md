---
phase: 62-shareable-qr-code
plan: 02
completed: 2026-07-05
status: complete
requirements-completed: [SHARE-02]
---

# Plan 62-02 Summary — Share-link QR + Download in GetLinkDialog

## What was built

Added a client-side QR code of the existing player share URL to `GetLinkDialog`, plus a "Download QR" button that saves it as a PNG for printing (SHARE-02, D-01…D-07).

### Task 1 — QR render + download handler (`GetLinkDialog.tsx`)
- In the **token-exists block only** (D-01), below the URL+Copy row, renders `QRCodeSVG value={shareUrl}` — plain black-on-white (`#000000`/`#ffffff`, D-04), `size={180}`, `level="M"` (D-05), with an `aria-label` referencing the player name. Absent in the no-token and regenerate-confirm branches.
- `handleDownloadQr`: serializes the rendered `<svg>` (via a `qrRef` forwarded to the SVG node) with `XMLSerializer`, rasterizes onto a 4× off-screen `<canvas>` over a solid white fill, `canvas.toBlob(...'image/png')`, then the Phase-61 anchor-download tail → saves `${slugify(player.name)}-qr.png` (D-02/D-03). Download only — no Web Share path.
- Fully client-side: no fetch/XHR, no hosted QR/image service — the token never leaves the browser (success criterion #3).
- Inline feedback via local `qrDownloading`/`qrError` state (spinner label swap + `text-destructive` message, `role="alert"`), no toast (D-07). Both reset on dialog close.

### Task 2 — test suite (`GetLinkDialog.test.tsx`, new)
5 tests: (1) QR encodes the exact `${origin}/players/1?token=abc123`; (2) QR absent in the no-token/generate state; (3) QR absent in the regenerate-confirm state; (4) Download QR triggers the anchor path with `download === 'test-player-qr.png'`; (5) a forced rasterize failure surfaces an inline `text-destructive` "Couldn't download" message and clears the spinner. jsdom canvas (`getContext`/`toBlob`), `Image.onload`, and `URL.createObjectURL/revokeObjectURL` are stubbed; `qrcode.react` is mocked with a ref-forwarding `<svg>` so the encoded value is assertable while the download serialization still works.

## qrcode.react API note
Installed `qrcode.react@^4.2.0` (from 62-01) exports the **named** `QRCodeSVG` as a `ForwardRefExoticComponent` whose ref targets `SVGSVGElement` — confirmed against `node_modules/qrcode.react/lib/index.d.ts`. The plan's assumed export name and ref-forwarding behavior held; **no deviation**. `ref` is attached directly to `QRCodeSVG` (not a wrapping div), matching 62-PATTERNS.md.

## Verification (frontend gate — CLAUDE.md mandatory rule, success criterion #4)
- `npm run lint` → clean ✓
- `npm run test` → 18 files, **141 tests passed** (incl. the 5 new) ✓
- `npm run build` → `tsc -b && vite build` exits 0 ✓

Deferred to UAT (cannot be automated in CI): the physical device scan round-trip (success criteria #1/#2) — the encoded-value assertion is the automated proxy.

## Self-Check: PASSED

## Deviations
None. Dropped one placeholder test (a no-op source assertion) before commit; success criterion #3 is enforced by the plan-level source grep + the client-side-only implementation.
