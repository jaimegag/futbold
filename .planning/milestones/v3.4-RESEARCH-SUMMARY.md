# Project Research Summary

**Project:** Futbold — v3.4 Tech Debt & Sharing Explorations
**Domain:** Sharing/export features on an existing Spring Boot 3 + React 19 single-team app
**Researched:** 2026-07-01
**Confidence:** MEDIUM-HIGH (HIGH on the decisive constraints; MEDIUM on youth-sports UX conventions and one unverified library's backdrop-filter behavior)
**Note:** Synthesized inline by the orchestrator; the background Stack + Pitfalls agents were interrupted by a session limit, but STACK.md was fully written and PITFALLS.md was reconstructed inline from the other three passes + the codebase.

## Executive Summary

This milestone bundles three committed tech-debt fixes (from the v3.3 code review) with two **exploratory** sharing features that were researched to decide build-vs-defer. The research produces a clear split verdict.

**Card image download → BUILD (client-side, small).** Exporting the `PlayerTradingCard` to an image is a cheap, purely client-side addition (`html-to-image` on the existing card node — no backend, no Flyway, no new table). Its one genuine advantage over a free native screenshot is cropping out the nav/filter chrome around the fixed 357×476 card. Two constraints must be handled, not discovered later: (1) the `backdrop-filter` frosted-glass panel **will not render** through any DOM-to-image library (structural limitation) — it exports as a flat translucent box, so we either accept that or ship an export-specific solid-panel variant; (2) the R2 player photo + card background are cross-origin, so a **first-time R2 bucket CORS policy** is a hard prerequisite or the whole export fails with a tainted-canvas error.

**Short URLs → DEFER shortening; build a QR code instead.** The research is consistent across all four passes: shortening solves a non-problem (links are tapped, not typed/read aloud), and every *external* shortener would route a live, **non-revocable** bearer token (Phase 52 decision) through a third party — a real confidentiality regression. An *in-app* shortener is buildable at low footprint (a `short_code` column + a frontend `/s/:code` resolve route), but it adds a stateful subsystem to solve that non-problem. The actual named need — a shareable/printable link for a team sheet — is better served by a **client-side QR code** (`qrcode.react`) encoding the existing `/players/:id?token=` URL as-is: near-zero cost, no token leaves the app, no new backend surface.

## Key Findings

### Recommended Stack

Client-side only for both recommended features — no backend/Flyway/dependency-heavy work.

**Core technologies:**
- `html-to-image` (1.11.13): rasterize the card node to PNG/blob — best-maintained of the family, best CORS/fetch story. Accept that it drops `backdrop-filter`.
- `qrcode.react` (or equivalent): render a QR of the existing player URL client-side — serves the "printed team sheet" use case without shortening or a token leak.
- Web Share API (`navigator.canShare`/`share({files})`): progressive enhancement for mobile save/share (iOS 15+/Android Chrome); download is the desktop fallback.
- **Explicitly NOT:** `html2canvas` (no filter support, finicky CORS), `dom-to-image-more` (unmaintained, vuln dep), headless Chromium/Playwright (re-opens the rejected `min-instances=0` cost decision), `hashids`/reversible codes (leak sequential IDs), any external URL shortener (token leak).

### Expected Features

**Must have (table stakes):**
- Card export: one-tap download of the clean card (no surrounding chrome) — this is the whole value over a native screenshot.

**Should have (competitive):**
- Card export: mobile share-sheet via Web Share API where supported.
- QR code of the existing share link (the real answer to the "short URL" ask).

**Defer (later / reject):**
- URL shortening (in-app or external) — solves a non-problem; external variants leak the token. Record as deferred with the entropy constraint noted if ever revisited.
- Server-side / pixel-perfect card render (headless Chromium) — disproportionate cost.

### Architecture Approach

Both recommended features are **frontend-only**. Card export adds a download/share button that captures the existing card `ref`; the QR code is a client-side component on the existing "Get Link" surface. The only non-code work is the R2 bucket CORS policy for card export. No new endpoints, no V13 migration, no auth change — *if* we stick to the recommended shapes. (An in-app shortener, if ever built, would be the only piece needing a V13 column + a frontend `/s/:code` resolve route + a JSON resolve endpoint — Design A from ARCHITECTURE.md; kept out of scope for now.)

**Major components (if the recommended set is built):**
1. Card export button + `html-to-image` capture on `PlayerTradingCard` (and reusable from the `/cards` grid).
2. Optional export-specific card variant (solid stats panel) to sidestep the blur loss.
3. QR-code component on the Get-Link UI.
4. R2 bucket CORS policy (infra config, not code).

### Critical Pitfalls

1. **`backdrop-filter` won't render** — the frosted panel exports flat. Decide up front: accept it, or ship a solid-panel export variant. Verify with a 10-min spike before committing the phase.
2. **R2 canvas taint** — no CORS policy today; without it the export fails entirely in prod. Add the R2 bucket CORS policy (`AllowedHeaders: "content-type"`, not `"*"`) as a first-class task; verify against a real prod R2 URL.
3. **External-shortener token leak** — a share token is a non-revocable bearer credential; never hand it to a third party. Reject external shorteners in requirements.
4. **iOS download quirks / DPR** — set `pixelRatio` explicitly; use Web Share on iOS; test on a real iPhone (the primary device), not just desktop.
5. **Short-code entropy (only if a shortener is ever built)** — a short code is a credential with far less entropy than the UUID; use `SecureRandom` Base62, unique constraint, no reversible encoding.

## Implications for Roadmap

Suggested phase structure for v3.4 (continuing numbering from Phase 58 → **Phase 59+**). Tech debt first (fast, de-risks the release), then the researched features.

### Phase 59: CSV Import Hardening (tech debt)
**Rationale:** P1 live-500 path on real user input; small and self-contained; backend fix + a friendlier message ride together (backlog 999.1 + 999.3).
**Delivers:** Malformed/edited CSV (missing Score field, bad Sub line, non-numeric cell) returns a descriptive 400, never a raw 500.
**Avoids:** The uncaught-`ArrayIndexOutOfBoundsException` → 500 class.

### Phase 60: Centralize Frontend Query Keys (tech debt)
**Rationale:** P2 recurring bug class (the CI break); pure refactor, best done before adding new frontend surface (999.2).
**Delivers:** A single `queryKeys` factory; no raw-literal duplicates of a keyed cache entry.
**Avoids:** Constant-vs-literal drift silently no-op-ing invalidations.

### Phase 61: Card Image Export
**Rationale:** Researched BUILD; small, client-side, high delight for parents/players.
**Delivers:** One-tap download (and mobile share) of the clean card, from the player card view and the `/cards` grid.
**Uses:** `html-to-image` + Web Share API.
**Avoids:** Pitfalls 1, 2, 4 (blur decision, R2 CORS prerequisite, iOS/DPR) — each an explicit success criterion. Recommend a short visual-acceptability spike at the top of the phase.

### Phase 62: Shareable QR Code (replaces the "short URL" ask)
**Rationale:** The researched answer to the sharing ask — serves the real need without shortening or a token leak.
**Delivers:** A QR code of the existing `/players/:id?token=` URL on the Get-Link surface.
**Avoids:** Pitfall 3 (no external shortener); no new backend surface.
**Gated by:** a quick user confirm that printed/QR sharing is a real practice (see Gaps) — if not, drop this phase and record short-URL as deferred.

### Phase Ordering Rationale
- Tech debt before features: the CSV 500 is a live prod issue; the query-key refactor is cleanest before new frontend code lands on top of it.
- Card export before QR: higher-confidence value and the more substantial of the two feature phases.
- Both features are frontend-only and independent — could be merged into one "Sharing" phase if fewer/larger phases are preferred (config granularity is `coarse`).

### Research Flags
- **Phase 61 (card export):** needs a 10-minute `html-to-image` spike against the real component to confirm the only fidelity gap is the known blur, and to set `pixelRatio`. R2 CORS is infra — verify in prod.
- **Phases 59, 60, 62:** standard patterns; skip deeper research.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Library versions/behavior verified via npm + official GitHub issues; only `snapdom` backdrop-filter unverified (not the recommendation) |
| Features | MEDIUM | Youth-sports/trading-card sharing conventions via WebSearch across product pages; consistent but no authoritative source |
| Architecture | HIGH | Grounded in read source files; server-side cost cross-referenced to the project's own cost doc |
| Pitfalls | HIGH | The two dealbreakers cross-confirmed by Stack + the project's Phase 52 decision |

**Overall confidence:** MEDIUM-HIGH

### Gaps to Address
- **Is printed/QR team-sheet sharing a real practice for this team, or hypothetical?** Confirm with the user before committing Phase 62 (Features open question). If hypothetical, defer.
- **Card export blur:** accept the flat panel, or invest in a solid-panel export variant? A product/visual call for the user, made concrete by the Phase 61 spike.
- **`html-to-image` exact version/maintenance:** trivially confirmed at implementation time.

## Sources

### Primary (HIGH confidence)
- STACK.md — npm registry (live), html-to-image#239, html2canvas CORS issues, Cloudflare R2 CORS docs
- ARCHITECTURE.md — read source (`PlayerTradingCard.tsx`, `SecurityConfig.java`, `PlayerViewInterceptor.java`); project cost doc
- PROJECT.md — Phase 52 non-revocable-token decision; `min-instances=0` cost decision

### Secondary (MEDIUM confidence)
- FEATURES.md — TeamSnap/SportsEngine/trading-card app conventions; Web Share API support matrix (MDN/caniuse)

### Tertiary (LOW confidence)
- `@zumer/snapdom` backdrop-filter behavior — unverified; not the recommendation

---
*Research completed: 2026-07-01*
*Ready for roadmap: yes*
