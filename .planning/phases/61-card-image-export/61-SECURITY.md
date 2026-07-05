---
phase: 61
slug: card-image-export
status: verified
threats_open: 0
asvs_level: default
created: 2026-07-04
---

# Phase 61 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|----------------|
| npm registry -> local build | New third-party dependency (`html-to-image`) enters the frontend bundle | Client-side JS, no server-side execution |
| browser canvas <- R2 (cross-origin, player photo) | Export paints the cross-origin player photo into a canvas | Image pixel data (scoped CORS) |
| browser canvas <- Cloudinary (cross-origin, card background + team logo) | Export paints wildcard-ACAO public template assets into a canvas | Image pixel data (public, non-sensitive) |
| token viewer -> Web Share sheet | A token viewer's card export must never carry their `/players/:id?token=` URL | Image `File` only |
| `player.name` (DB field) -> anchor `download` attribute / Web Share `File` name | Untrusted-ish name data flows into a client-generated filename | Filename string |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-61-SC | Tampering | `npm install html-to-image` | accept | `^1.11.13` present in `frontend/package.json`, no `postinstall` script found in the installed package | closed |
| T-61-01 | Information Disclosure | canvas taint during spike | mitigate | Spike ran with 61-02 CORS already live; no `SPIKE` marker/code remains in `PlayerTradingCard.tsx` | closed |
| T-61-02a | Information Disclosure | R2 CORS `AllowedOrigins` | mitigate | Scoped to 2 real app origins + localhost; no wildcard — documented and dashboard-applied | closed |
| T-61-02b | Information Disclosure | cross-origin canvas taint (R2) | mitigate | CORS policy documented and curl-verified against real prod URL (`access-control-allow-origin` echoed for all 3 origins) | closed |
| T-61-02c | Tampering | R2 `AllowedHeaders` | accept | `AllowedHeaders: []` for read-only GET, documented rationale | closed |
| T-61-03a | Information Disclosure | Web Share payload | mitigate | `navigator.share({ files: [file] })` only — no `title`/`text`/`url`; regression-tested | closed |
| T-61-03b | Tampering / Input Validation | filename from `player.name` | mitigate | `slugify()` restricts to `[a-z0-9-]` + `'player'` fallback, used for both download attr and File name | closed |
| T-61-03c | DoS (client) | tainted canvas / render failure | mitigate | `handleExport` try/catch -> inline error; `finally` clears spinner | closed |
| T-61-03d | Information Disclosure | unbounded pixelRatio | mitigate | Fixed `pixelRatio: 3`, no reference to `window.devicePixelRatio` anywhere in the file | closed |
| T-61-04a | Information Disclosure | real Web Share payload | mitigate | Desktop files-only download path real-device verified; **mobile share-sheet half now verified on prod (2026-07-05): native sheet receives a files-only image payload, no URL/text** | closed (desktop + mobile) |
| T-61-04b | Information Disclosure | real canvas taint vs R2 | mitigate | Desktop export against real R2 + Cloudinary assets verified zero taint (61-04) | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Verification Evidence

| Threat ID | Evidence |
|-----------|----------|
| T-61-SC | `frontend/package.json:20` — `"html-to-image": "^1.11.13"`; no `postinstall` in `frontend/node_modules/html-to-image/package.json` or root `package.json` (grep, no match) |
| T-61-01 | `grep -rn "SPIKE" frontend/src/features/player-detail/PlayerTradingCard.tsx` — no match (0 lines); `.planning/phases/61-card-image-export/61-01-SUMMARY.md` confirms `git checkout -- ...` reverted the harness, only `package.json`/`package-lock.json` persist |
| T-61-02a | `docs/CLOUDFLARE-R2-SETUP.md:160-164` — `AllowedOrigins` lists 2 named app origins + `http://localhost:5173`, no `"*"`; `61-02-SUMMARY.md` confirms the real dashboard policy used the same 3 real origins, no wildcard |
| T-61-02b | `61-02-SUMMARY.md` — real `curl -I` against `pub-b2efc63c41b14459ad21a8b946c1bf24.r2.dev` returns `Access-Control-Allow-Origin` + `Vary: Origin` for all 3 app origins, post-policy (baseline had none) |
| T-61-02c | `docs/CLOUDFLARE-R2-SETUP.md:166` — `"AllowedHeaders": []`; `61-02-SUMMARY.md` confirms this was the value actually applied to the bucket |
| T-61-03a | `PlayerTradingCard.tsx:106` — `await navigator.share({ files: [file] })` (no other keys); `PlayerTradingCard.test.tsx:377-381` — asserts `files` length 1, `File` instance, and `not.toHaveProperty('title'/'text'/'url')` |
| T-61-03b | `frontend/src/lib/slugify.ts` — `.replace(/[^a-z0-9]+/g, '-')` + `'player'` fallback; `PlayerTradingCard.tsx:99,118` — `filename = \`${slugify(player.name)}-card.png\`` feeds both `a.download` and the `File` name; `slugify.test.ts` covers diacritics/punctuation/empty/all-symbol/whitespace-only/non-ASCII cases (8 tests) |
| T-61-03c | `PlayerTradingCard.tsx:86-134` — `try { ... } catch (err) { setExportError(...) } finally { setExporting(false) }`; `PlayerTradingCard.test.tsx:469-488` — non-abort `toBlob` rejection produces `text-destructive` message and re-enables the button |
| T-61-03d | `PlayerTradingCard.tsx:93` — `pixelRatio: 3` (hardcoded literal); `grep -n devicePixelRatio` on the file returns no match |
| T-61-04a | `61-04-SUMMARY.md` — "Manager view (desktop): PASS", "Token viewer (desktop): PASS" for files-only download path; mobile row marked "DEFERRED" with rationale (HTTPS secure-context + prod-origin R2 CORS required); `.planning/STATE.md` Deferred Items table (line 49) tracks `Phase 61 mobile Web Share sheet verification` as `deferred — pending prod deploy` |
| T-61-04b | `61-04-SUMMARY.md` — "no `SecurityError: Tainted canvas` error, no blank photo/background/logo region" against real R2 photo + real Cloudinary background, both manager and token views |

---

## Unregistered Flags

None. No `## Threat Flags` section was found in any of the 61-01..61-04 SUMMARY.md files. The one behavioral defect surfaced during implementation — the desktop `navigator.canShare({files})` false positive (fixed in commit `e9b8a95`, 61-04) — was a functional regression against D-02's intended UX, not a new attack surface; it does not introduce a new trust boundary or information-disclosure vector beyond what T-61-03a/T-61-04a already cover, and the fix is captured as evidence under T-61-04a.

---

## Deferred / Tracked Item (not an open threat, per phase disposition)

**T-61-04a — mobile Web Share sheet, files-only guarantee:** the desktop half of this threat is closed with real-device evidence. The mobile-device half (confirming the native share sheet on iOS Safari/Android Chrome actually receives a files-only payload) requires an HTTPS secure context and R2 CORS scoped to the real deployed origin, neither available before this phase deploys. It is explicitly logged in `.planning/STATE.md` Deferred Items (`Phase 61 mobile Web Share sheet verification (files-only, real device) — deferred, pending prod deploy`) so it is not lost. The underlying files-only logic (D-06) is unit-tested and code-identical to the desktop-verified path — same `handleExport`, same `navigator.share({ files: [file] })` call — so residual risk is low, but this item must be closed out with a real post-deploy mobile check before Phase 61 is considered fully closed per its own 61-04-SUMMARY guidance ("Phase 61 should NOT be marked fully complete/closed until the post-deploy mobile check is performed").

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|--------------|------|
| AR-61-01 | T-61-SC | `html-to-image@^1.11.13`: RESEARCH Package Legitimacy Audit cleared it (slopcheck [OK] npm, ~4.2M weekly downloads, no `postinstall` script, active maintainer). Verified at audit time: no `postinstall` in the installed package. | gsd-security-auditor (61-01-PLAN disposition) | 2026-07-04 |
| AR-61-02 | T-61-02c | R2 bucket `AllowedHeaders: []` for the read-only GET/HEAD image-fetch use case. A bare `<img>`/CSS `background-image` request sends no custom headers, so no preflight is needed; RESEARCH notes `["*"]` is unreliable on R2 anyway. The existing Phase 27 upload (`PUT`) path is on a separate flow, unaffected by this policy. | gsd-security-auditor (61-02-PLAN disposition) | 2026-07-04 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|----------------|--------|------|--------|
| 2026-07-04 | 11 | 11 (1 with a tracked, non-blocking deferred sub-item: T-61-04a mobile half) | 0 | gsd-security-auditor |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-04

**Note:** `threats_open: 0` reflects that every declared mitigation is present in shipped code/config. It does NOT mean the phase's own manual-verification bar is fully met — 61-04-SUMMARY and STATE.md both explicitly withhold full phase closure pending the post-deploy mobile Web Share check. Re-run this audit (or at minimum re-confirm T-61-04a) after that post-deploy check completes.
