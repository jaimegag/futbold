# Phase 62: Shareable QR Code - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-05
**Phase:** 62-shareable-qr-code
**Areas discussed:** QR visibility, Print / download QR, Styling & size, Library & render

---

## QR visibility

| Option | Description | Selected |
|--------|-------------|----------|
| Always visible | QR renders directly below the URL/copy row whenever a token exists. Zero clicks to scan. Dialog taller but QR is the point. | ✓ |
| Behind a toggle | A 'Show QR code' button reveals it. Keeps dialog compact for copy-link users. | |
| Separate tab/section | URL and QR in separate segments (Copy vs Scan tabs). More UI. | |

**User's choice:** Always visible
**Notes:** QR is the reason a sharer/printer opens the dialog — no reason to hide it. Appears only in the token-exists block.

---

## Print / download QR

| Option | Description | Selected |
|--------|-------------|----------|
| Display only | Render QR on screen; users scan or screenshot. Simplest; screenshots low-res for print. | |
| Download QR image | Add a 'Download QR' button producing a crisp image file for printing on a team sheet. | ✓ |
| Download + Print | Download plus a browser Print action. Print adds UI/edge-cases for marginal gain. | |

**User's choice:** Download QR image
**Notes:** Goal calls out printing on a team sheet — download gives a crisp asset; no separate Print action needed.

---

## Styling & size

| Option | Description | Selected |
|--------|-------------|----------|
| Plain black-on-white | Standard high-contrast QR, no logo. Max scan reliability, no CORS/asset dependency. | ✓ |
| Team logo in center | Embed VITE_TEAM_LOGO_URL (needs ECC H + CORS-safe logo). Nicer, adds dependency + scan risk. | |
| Maroon on white | Brand maroon (#450a0a) instead of black. On-brand but darker inks reduce scan margin. | |

**User's choice:** Plain black-on-white

### Size / ECC (follow-up)

| Option | Description | Selected |
|--------|-------------|----------|
| ~180px, ECC M | Fits dialog cleanly; Medium error-correction (~15%) is the standard default. | ✓ |
| ~256px, ECC M | Larger/easier to scan from distance, but taller dialog. | |
| You decide | Pick exact size/ECC during planning. | |

**User's choice:** ~180px, ECC M
**Notes:** Avoids the logo CORS concern that mirrored Phase 61's R2 issue; keeps module count low for the ~80-char token URL.

---

## Library & render

| Option | Description | Selected |
|--------|-------------|----------|
| qrcode.react (SVG) | Tiny React component. SVG crisp on screen, scales to any print size. Serialize SVG→canvas→PNG for download. | ✓ |
| qrcode.react (Canvas) | Same library, Canvas mode. toDataURL() gives easy PNG, but on-screen raster (fixed res). | |
| You decide | Pick library/render mode during research/planning. | |

**User's choice:** qrcode.react (SVG)
**Notes:** Download format PNG named `{slug}-qr.png`, mirroring Phase 61's `{slug}-card.png` convention.

---

## Claude's Discretion

- Exact slugify implementation for the filename (reuse/mirror Phase 61's `{slug}-card.png`).
- Precise SVG→PNG serialization approach and any pixelRatio/scale.
- Button label/icon wording and QR layout/spacing within the dialog.
- Accessibility treatment (alt text / aria-label).

## Deferred Ideas

- Team-logo-in-center or brand-maroon QR styling (declined; future polish with ECC H + CORS-safe logo).
- Browser Print action (declined; download-then-print suffices).
- URL shortener / short-code subsystem (rejected at requirements level).
- Native Web Share of the QR (not raised; trivial future add).
