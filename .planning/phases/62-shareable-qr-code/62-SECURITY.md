---
phase: 62
slug: shareable-qr-code
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-05
---

# Phase 62 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| npm registry → local dependency tree | Untrusted third-party code (`qrcode.react`) enters the frontend build via `npm install` | Executable dependency code |
| Encoded token → QR image (SVG on screen + downloaded PNG) | The QR encodes a live, non-revocable bearer token (`/players/:id?token=`); it must be produced without transmitting the token off-device | Bearer access token (share link) |
| Client → any external service | No third-party QR/image service may receive the token (ROADMAP success criterion #3) | Bearer access token (share link) |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-62-SC | Tampering (supply chain) | `npm install qrcode.react` | mitigate | Research was disabled for this phase, so the package was treated as `[ASSUMED]`. A **blocking-human legitimacy checkpoint** (Plan 62-01, Task 1) was performed before install: `qrcode.react@4.2.0` verified on npmjs.com as the genuine `zpao/qrcode.react` (author Paul O'Shannessy, repo github.com/zpao/qrcode.react, ~6.2M weekly downloads, exact name with the dot, exports `QRCodeSVG`), user-approved. Pinned in `frontend/package.json` (`^4.2.0`) + `package-lock.json`. | closed |
| T-62-01 | Information Disclosure | QR render + PNG download in `GetLinkDialog` | mitigate | QR generated fully client-side via `qrcode.react` (SVG mode) and rasterized with `XMLSerializer` → off-screen `<canvas>` → `canvas.toBlob`. **Zero network egress of the token**: a grep of `GetLinkDialog.tsx` shows no `fetch`/`XMLHttpRequest`/`axios`/external URL, and no hosted QR/image service is referenced — independently confirmed in this audit and by the phase verifier (`62-VERIFICATION.md`) and code reviewer (`62-REVIEW.md`). The download is a local Blob → anchor click; no share payload carries the token. | closed |
| T-62-02 | Information Disclosure | Bearer token encoded in the QR / downloaded PNG | accept | The token is already displayed (and copyable) in the dialog's read-only URL `<input>`; the QR and PNG add no disclosure surface beyond what the manager already sees and controls. The existing **Regenerate** action invalidates a leaked token. No logo/brand asset is embedded in the QR (D-04 — plain black-on-white), so there is no cross-origin/CORS asset dependency. See Accepted Risks Log. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-62-01 | T-62-02 | The QR/PNG encode a bearer token that is already visible and copyable in the same dialog's URL field — the QR adds convenience, not a new exposure surface. A leaked link is revocable via the existing Regenerate action. This matches the Phase 52 decision that the token link is a bearer credential the manager already controls. | Jaime (project owner) | 2026-07-05 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-05 | 3 | 3 | 0 | /gsd-secure-phase (short-circuit: threats_open 0, register authored at plan time) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-05
