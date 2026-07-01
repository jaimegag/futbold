# Pitfalls Research

**Domain:** Two exploratory sharing/export features on an existing Spring Boot 3 + React 19 app (Futbold v3.4 "Tech Debt & Sharing Explorations") — build-vs-defer feasibility.
**Researched:** 2026-07-01
**Confidence:** HIGH on the two dealbreaker-class pitfalls (backdrop-filter non-rendering, external-shortener token leak — both cross-confirmed by the Stack + Architecture passes and the project's own decision log); MEDIUM on the platform-specific rendering quirks (iOS download, DPR).
**Note:** Written inline by the orchestrator after the background Pitfalls researcher was interrupted by a session limit before it could write this file. Findings consolidate STACK.md, ARCHITECTURE.md, FEATURES.md, and the existing PROJECT.md decision log.

## Critical Pitfalls

### Pitfall 1: Frosted-glass panel silently exports as a flat box (card image)

**What goes wrong:**
The card's signature `backdrop-filter: blur(10px)` frosted-glass stats panel — the deliberately design-approved effect from the Phase 40 mockup gate — renders in the exported PNG as a flat `rgba(0,0,0,0.25)` rectangle with no blur. Photo, gradients, badges, and text-shadow export fine; only the blur is lost.

**Why it happens:**
Every DOM-to-image library in the `dom-to-image`/`html-to-image`/`snapdom` family rasterizes the node inside an isolated SVG `<foreignObject>` with nothing composited "behind" it, so `backdrop-filter` (which samples the pixels behind the element) has nothing to sample. Structural to the technique, not a version bug (confirmed: html-to-image#239).

**How to avoid:**
Decide the trade explicitly, don't discover it in UAT. Options: (a) accept the degraded flat panel for export; (b) render an *export-specific* card variant that swaps the frosted panel for a pre-baked solid/opaque panel so the image still looks intentional; (c) reserve pixel-perfect fidelity for a headless-Chromium path only if it ever becomes a hard requirement (disproportionate now).

**Warning signs:**
Exported image looks "cheap" vs the on-screen card; stakeholders comparing screenshot-vs-export side by side.

**Phase to address:**
The card-image phase — bake the decision into its success criteria and a manual visual-acceptability spike **before** committing the full phase.

---

### Pitfall 2: R2 cross-origin images taint the canvas → the entire export fails (card image)

**What goes wrong:**
Not a partial failure — the whole export throws `SecurityError` and produces nothing. Both the R2 player photo (`<img>`) and the R2 card-template background (CSS `background-image`) are cross-origin to the app domain.

**Why it happens:**
Any canvas rasterization of a cross-origin image without a valid CORS grant taints the canvas, and browsers block `toDataURL`/`toBlob` on a tainted canvas. This project has **no R2 bucket CORS policy today** because normal `<img>` display never needed one.

**How to avoid:**
Add an R2 bucket CORS policy as an infra prerequisite (AllowedOrigins = the app's real origins on both Railway and Cloud Run; **AllowedHeaders must be `"content-type"`, not `"*"`** — the S3-idiomatic wildcard silently fails on R2), and set `crossorigin="anonymous"` on the image(s). Treat "R2 CORS configured" as an explicit, checkable phase task, not an afterthought.

**Warning signs:**
Export works locally (same-origin/cached images) but fails in prod; console `SecurityError: Tainted canvases may not be exported`.

**Phase to address:**
The card-image phase — R2 CORS setup is a first-class task with its own verification (export succeeds against a real prod R2 URL).

---

### Pitfall 3: Routing a live bearer token through an external shortener (short URLs)

**What goes wrong:**
Shortening `/players/:id?token=<UUID>` via Bitly/TinyURL/T.LY hands a **live, non-revocable bearer credential** to a third party that stores it permanently, logs every click, and (via link-unfurling) may pre-fetch it. Per the Phase 52 decision, these tokens are not revoked on deactivation and have no rotation story — so the off-platform copy outlives any control this app has.

**Why it happens:**
"Just shorten the URL" looks like a zero-code win; the token-in-querystring is easy to forget is a secret.

**How to avoid:**
Do **not** use an external shortener for token-bearing URLs. If shortening is built at all, keep it in-house (short-code → token lookup, redirect stays on our infra). Better: question whether shortening is needed at all (see Features — a QR code serves the real "printed/shared link" need without shortening).

**Warning signs:**
Any design that submits the full player URL to a third-party API.

**Phase to address:**
The short-URL decision point — record external shorteners as **rejected on security grounds** in requirements.

---

### Pitfall 4: A short code is itself a bearer credential with less entropy than the UUID (short URLs)

**What goes wrong:**
If built in-app, `/s/{code}` grants the same access as the full token — so the short code *is* a credential. A 7–8 char Base62 code (~42–48 bits) is materially more enumerable than the current 122-bit UUID, and a reversible encoding (hashids) would leak the sequential `player_access_tokens.id`, making guessing *easier* than today.

**Why it happens:**
Treating the short code as a cosmetic alias rather than a secret; reaching for hashids because it avoids a DB lookup.

**How to avoid:**
Generate the code with `SecureRandom` over a Base62 alphabet, persist it with a unique constraint + retry-on-collision, and **never** use reversible ID encoding. Keep the code length sane (≥7), keep the existing `expires_at`, and consider light rate-limiting on `/s/{code}` to blunt enumeration. Accept that shortening trades some entropy for convenience — make that trade consciously.

**Warning signs:**
Sequential-looking codes; hashids/short-uuid in the dependency list; no unique constraint on the code column.

**Phase to address:**
The short-URL phase (only if it proceeds) — entropy/generation is a success criterion, not an implementation detail.

---

### Pitfall 5: Cross-origin 302 from backend to frontend needs config that Design A avoids (short URLs)

**What goes wrong:**
A backend `GET /api/s/{code}` that issues a `302` to `/players/:id?token=...` must know the **frontend's** origin — which differs from the backend's on both Railway and Cloud Run (separate domains). A naive relative redirect lands on the backend domain (no SPA there) and 404s.

**Why it happens:**
The textbook short-URL tutorial assumes one origin; this app is split frontend/backend.

**How to avoid:**
Prefer the Architecture pass's Design A: a **frontend** `/s/:code` route that calls a JSON resolve endpoint and client-navigates to the player view — no `FRONTEND_BASE_URL` env var to wire across two deploy platforms. If a backend 302 is used instead, the frontend base URL becomes a new required env var on both platforms (easy to miss → prod-only breakage).

**Warning signs:**
Short link works locally (same origin) but 404s in prod; a new base-URL env var quietly added to only one platform.

**Phase to address:**
The short-URL phase — lock the redirect topology (frontend-route + JSON resolve) in the plan.

---

### Pitfall 6: iOS Safari download / devicePixelRatio quirks make the export unusable on the primary device (card image)

**What goes wrong:**
Sideline users are on phones. iOS Safari handles programmatic `<a download>` inconsistently (may open the image in a new tab rather than saving) and has canvas-area limits; default `pixelRatio` can produce a blurry or oversized file.

**Why it happens:**
Desktop-first testing; leaving `pixelRatio` at its default.

**How to avoid:**
Set `pixelRatio` explicitly (e.g. 2) for a crisp but bounded file; on iOS prefer the Web Share API (`navigator.share({ files })`, feature-detected) over a raw download; test on a real iPhone. Web Share is solid on iOS 15+/Android Chrome but largely absent on desktop — treat it as a progressive enhancement with download as the fallback.

**Warning signs:**
"It downloads on my laptop" but opens-in-tab / saves nothing on an iPhone; huge multi-MB PNGs.

**Phase to address:**
The card-image phase — mobile behavior is in the UAT script, not assumed from desktop.

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Ship card export with the flat (blur-less) panel and no export-specific variant | Fastest path; ~1hr integration | Exported image diverges from the design-approved card; future card redesigns widen the gap | Acceptable for an explicitly-labeled v1 "download" if the visual delta is signed off |
| Hand-rolled Canvas 2D re-render to preserve the blur | Pixel-perfect client-side export | A second rendering engine that must be kept in sync with every future card CSS change | Never for an exploratory feature; only if export becomes a hard, high-value requirement |
| Backend 302 short-link with a new FRONTEND_BASE_URL env var | Familiar short-URL shape | New cross-platform env var to keep in sync; prod-only failure if missed | Only if a frontend-route resolve is infeasible (it isn't here) |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Cloudflare R2 (card export) | No bucket CORS policy, or `AllowedHeaders: "*"` | Explicit CORS policy, `AllowedHeaders: "content-type"`, AllowedOrigins = real app origins |
| External URL shortener (short URLs) | Submitting the token-bearing URL to Bitly/TinyURL | Don't — keep shortening in-house or use a QR of the existing URL |
| Web Share API (both features) | Assuming it exists everywhere | Feature-detect `navigator.canShare`; fall back to download / copy-link on desktop |
| Headless Chromium on Cloud Run (card export) | Adding Playwright to the lean JRE image | Avoid; it re-opens the rejected `min-instances=0` cost decision (~$44.71/mo) for an occasional export |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Server-side card render on scale-to-zero Cloud Run | Multi-second cold starts per export, or a paid always-warm instance | Keep export client-side | Any real usage; cost/latency both bad immediately |
| Oversized export PNGs (high DPR) | Slow share/upload on mobile data | Explicit bounded `pixelRatio` | Immediately on retina phones |
| `/s/{code}` enumeration | Spike of 404/redirect hits scanning codes | Sufficient entropy + light rate-limit | Only if codes are short/sequential |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Token-bearing URL handed to an external shortener | Live, non-revocable credential stored/logged off-platform (HIGH — confirmed against Phase 52 non-revocable-token decision) | In-house short code or QR only |
| Reversible short-code encoding (hashids) | Leaks sequential token ID → easier enumeration than the current UUID | `SecureRandom` Base62 + unique constraint, no reversibility |
| Under-length short code | Short code is a bearer credential with far less entropy than a UUID | ≥7 Base62 chars, keep `expires_at`, rate-limit the resolve endpoint |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| "Download" button that opens the image in a new tab on iOS | User can't save; feature feels broken on the primary device | Web Share on iOS, download fallback on desktop; test on real iPhone |
| Exporting the card with surrounding nav/filter chrome | Cluttered image users must crop themselves (this is the *one* thing export adds over a native screenshot — so getting it right is the whole point) | Capture only the fixed 357×476 card node |
| Building a URL shortener nobody needs | Effort spent on a non-problem (links are tapped, not typed) | Offer a QR code of the existing URL for the printed-team-sheet case |

## "Looks Done But Isn't" Checklist

- [ ] **Card export:** Often missing R2 CORS — verify export succeeds against a real **prod** R2 photo/template URL, not a cached/local image.
- [ ] **Card export:** Often missing the blur decision — verify the exported panel looks intentional (flat-by-design or export variant), not accidentally broken.
- [ ] **Card export:** Often missing mobile — verify save/share works on a real iPhone (Safari), not just desktop.
- [ ] **Short URL (if built):** Often missing entropy/rate-limit — verify codes aren't guessable/sequential and the resolve endpoint isn't trivially enumerable.
- [ ] **Short URL (if built):** Often missing cross-origin topology — verify the short link resolves to the SPA in **prod**, not just same-origin local.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Shipped export taints canvas in prod (no R2 CORS) | LOW | Add the R2 bucket CORS policy; no code change needed |
| Exported blur looks broken | LOW–MEDIUM | Add an export-specific solid-panel card variant |
| Token leaked via external shortener | HIGH | No true recovery — tokens are non-revocable; would require the (currently absent) token-rotation capability. Avoid entirely. |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Blur degradation | Card-image phase | Visual acceptability spike + UAT sign-off on exported image |
| R2 canvas taint | Card-image phase | Export succeeds against a real prod R2 URL |
| iOS download/DPR | Card-image phase | UAT on a real iPhone; bounded file size |
| External-shortener token leak | Short-URL decision | Requirements record external shorteners as rejected |
| Short-code entropy | Short-URL phase (if built) | Codes non-sequential, unique-constrained, rate-limited |
| Cross-origin redirect | Short-URL phase (if built) | Short link resolves to SPA in prod |

## Sources

- `.planning/research/STACK.md` (this cycle) — html-to-image#239 (backdrop-filter structural limit), R2 CORS `content-type` quirk, library versions
- `.planning/research/ARCHITECTURE.md` (this cycle) — Design A frontend-route resolve vs backend 302, server-side cost re-opening `min-instances=0`
- `.planning/research/FEATURES.md` (this cycle) — Web Share API support matrix, QR-code alternative, native-screenshot delta
- `.planning/PROJECT.md` — Phase 52 decision (player tokens non-revocable on deactivation); `docs/CLOUD-RUN-COST.md` `min-instances=0` decision
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — the exact CSS under export (backdrop-filter, R2 background/photo, text-shadow; no web fonts)

---
*Pitfalls research for: Futbold v3.4 — Tech Debt & Sharing Explorations (exploratory features)*
*Researched: 2026-07-01*
