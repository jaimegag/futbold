# Architecture Research

**Domain:** Feature integration / build-vs-defer feasibility for two exploratory features on an existing Spring Boot + React app (Futbold v3.4)
**Researched:** 2026-07-01
**Confidence:** HIGH (grounded directly in the read source files — `PlayerTradingCard.tsx`, `CardsPage.tsx`, `PlayerViewInterceptor.java`, `PlayerAccessToken.java`, `PlayerViewController.java`, `SecurityConfig.java`, `App.tsx` — plus verified current library behavior via WebSearch)

## Existing Architecture Anchor (not re-researched, just the load-bearing facts)

- **Card component:** `PlayerTradingCard.tsx` — fixed 357×476px, 3-layer absolutely-positioned stack (background image/gradient → legibility overlay → content), with a **`backdrop-filter: blur(10px)`** frosted-glass stats panel. Rendered in two modes: self-managed (`PlayerDetailPage`, one card) and controlled (`CardsPage` `/cards`, N cards in a grid, filter props passed down, no internal filter UI).
- **Auth boundary:** Session (JSESSIONID) for managers; UUID token for external viewers. `PlayerViewInterceptor` only intercepts paths matching `/api/player/{token}/**` (AntPathMatcher), validates UUID format + expiry, sets `request.setAttribute("resolvedPlayer", ...)`. Everything else passes through untouched.
- **SecurityConfig authorization order (load-bearing for feature 2):** explicit `permitAll` matchers for `/api/auth/*`, `/api/player/**`, `/api/files/**` → MANAGER-only write verbs on `/api/**` → `authenticated()` catch-all for remaining `/api/**` GETs → **`.anyRequest().permitAll()`** as the final fallback for anything outside `/api/**`.
- **Frontend routing:** `/players/:id` is already a **standalone, non-`ProtectedRoute` route** that self-resolves dual auth (session vs `?token=`) — this is the existing precedent for "public-ish standalone route."
- **DB:** 12 Flyway migrations (V1–V12) applied; next is V13. `player_access_tokens` (id, player_id FK, token UUID unique, expires_at, created_at).
- **Deployment:** Backend is a lean `eclipse-temurin-21-jre-alpine` image (no headless-browser tooling, no Node runtime present in the Java stack). Both Railway and Cloud Run run this backend scale-to-zero; `docs/CLOUD-RUN-COST.md` (Phase 45) already investigated and **rejected** `min-instances=1` (~$44.71/mo) for this same lean image, keeping `min-instances=0`.

---

## Feature 1 — Card Image Download

### Client-side path (render the existing React card to an image in-browser)

**How it works:** capture the already-rendered 357×476px "card shell" DOM node with a DOM-to-canvas/PNG library, then trigger a browser download via a generated `<a download>` link. No round-trip to the backend.

**Library choice — `html-to-image`, not `html2canvas`:**
Both are DOM-to-image libraries, but they use different techniques and it matters here.

| | `html2canvas` | `html-to-image` |
|---|---|---|
| Technique | Re-implements CSS rendering in JS onto a `<canvas>` | Rasterizes the DOM into an SVG `foreignObject`, then draws that to canvas |
| Maintenance / DX | Older, larger, more edge-case bugs | Actively maintained fork of `dom-to-image`, better TS support, smaller |
| `backdrop-filter` support | **Not supported** — CSS re-implementation doesn't model it | **Not supported** — structural limitation of the `foreignObject` technique (nothing is painted "behind" the captured node to sample) |

**Critical finding (MEDIUM confidence, WebSearch-verified across multiple sources):** neither library renders `backdrop-filter`. The frosted-glass stats panel (`backdropFilter: 'blur(10px)'` + `rgba(0,0,0,0.25)` background) will export as a **flat translucent dark panel with no blur** — the panel is still visible (its `background-color` alpha is independent of the filter), the effect is just less "frosted." This is a cosmetic degradation, not a broken export, but it should be spot-checked against the exported PNG before considering the feature done — if it looks bad, the mitigation is trivial (temporarily swap the panel's `backdropFilter` to a slightly more opaque flat `background` only during the capture, then restore).

**Second finding — CORS/canvas tainting:** the card renders three externally-sourced images (`VITE_CARD_TEMPLATE_URL` background, player photo from R2, `VITE_TEAM_LOGO_URL`). DOM-to-image libraries load these into an off-DOM canvas; if the image host doesn't send permissive CORS headers, the resulting canvas is "tainted" and export silently fails or blanks that layer. This is not a code change but an **infra check**: confirm the R2 bucket (and wherever `VITE_CARD_TEMPLATE_URL`/`VITE_TEAM_LOGO_URL` are hosted) serves `Access-Control-Allow-Origin` for the frontend's origin, and set `crossOrigin: 'anonymous'` on the `<img>` tags (or pass the library's `skipFonts`/`cacheBust` options as needed). Worth a manual verification pass, not a build blocker.

**New surface (client-side):**
- 1 new npm dependency (`html-to-image`, ~30KB).
- 1 new ref on the card-shell `<div>` inside `PlayerTradingCard.tsx` (currently no ref exists — must be added).
- 1 new "Download" button/icon, most naturally placed:
  - **In scope for MVP:** on `PlayerDetailPage`'s card view (covers both manager session and token viewers for free — it's the same dual-auth standalone route already in place; no new auth surface).
  - **Optional stretch, not MVP:** per-card download affordance inside the `/cards` grid — each `PlayerTradingCard` instance in the `.map()` already has its own component identity, so a ref-per-card has no collision risk, but it's N buttons on one page and wasn't asked for by the milestone framing ("export a player card" reads singular/per-player, not bulk).
- Zero backend changes: **no Flyway migration, no new endpoint, no auth change.**

### Server-side path (headless-browser render on the backend)

**How it works:** a new endpoint renders the card to an image server-side (e.g. Puppeteer/Playwright driving headless Chromium, or an equivalent) and returns the PNG bytes.

This path is structurally expensive for this codebase, for three compounding reasons:

1. **Duplicated rendering logic.** The backend is pure Java/Spring — there is no Node runtime anywhere in the deployed stack. To reuse the actual React component you'd need to either (a) run a Node-based renderer as a sidecar/subprocess the Spring app shells out to, or (b) hand-rebuild the card's visual layout server-side (HTML/CSS template, or a Java imaging library composing layers manually) as a **second implementation of the same card design**. Both are exactly the "duplicated codepath" anti-pattern this project has explicitly avoided before — see the Phase 56 decision to delegate token-scoped season/tournament endpoints to the existing manager services "to avoid a duplicated codepath." A second card renderer is a bigger version of the same mistake, and it *will* visually drift from `PlayerTradingCard.tsx` the next time the card design changes (and this card has been redesigned multiple times already — Phase 22, 40/41, CARD-09 through CARD-15 — it is clearly not a stable target to freeze into a second implementation).
2. **Container weight.** The backend image today is a slim `eclipse-temurin-21-jre-alpine` runtime. Headless Chromium (via Puppeteer/Playwright) adds on the order of 300–500MB to that image, plus the memory needed to run a browser process (typically 512MB–1GB+ per concurrent render), which is a large jump from the current lean footprint.
3. **Scale-to-zero conflict.** This exact tradeoff was already litigated for this app in `docs/CLOUD-RUN-COST.md` (Phase 45/47): keeping a service "warm" to avoid cold starts was evaluated and **rejected** (~$44.71/mo premium judged not worth it) for the *existing* lean backend. A headless-browser render path either (a) pays a much larger cold-start penalty on every scale-from-zero invocation (browser process boot + page render, likely several extra seconds on top of the JVM's own cold start), or (b) requires `min-instances≥1` to keep a warm browser resident — which is the exact configuration this project already decided against, and would cost *more* than the already-rejected $44.71/mo given the larger memory allocation a Chromium-bearing instance needs.

**New surface (server-side, if attempted):** 1–2 new endpoints (mirroring the existing manager/token dual-auth split, e.g. `/api/players/{id}/view/card-image` + `/api/player/{token}/card-image`), a second rendering implementation (Node sidecar or hand-built template), a materially heavier container image, and a direct conflict with a cost decision already made in this same project. No Flyway migration is needed either way (rendering is stateless), but everything else about this path is more surface than the client-side path, for a worse result (duplicated design source of truth).

### New vs Modified — Feature 1

| Component | New / Modified | Path |
|---|---|---|
| `html-to-image` dependency | New | `frontend/package.json` |
| Card-shell ref | Modified | `frontend/src/features/player-detail/PlayerTradingCard.tsx` |
| Download button | New (small) | `frontend/src/features/player-detail/PlayerDetailPage.tsx` (or inline in `PlayerTradingCard.tsx`) |
| R2/image-host CORS headers | Infra check, not code | R2 bucket config (out-of-repo) |
| ~~Card-image render endpoint~~ | ~~New (rejected)~~ | ~~backend~~ — not recommended |
| ~~Headless-browser runtime~~ | ~~New (rejected)~~ | ~~backend container~~ — not recommended |

### Integration Points — Feature 1

| Boundary | Communication | Notes |
|---|---|---|
| Download button ↔ card DOM node | Direct ref | No network call; capture happens in-browser |
| `html-to-image` ↔ externally-hosted images (R2 photo, template bg, team logo) | Browser `fetch`/`<img>` under the hood | Requires CORS-friendly headers from the image host or export silently blanks/fails |
| Download button ↔ browser | `<a download>` synthetic click | Standard client-side file-save pattern, no backend involved |

---

## Feature 2 — Short Player Share URLs

The milestone framing (`/s/{code}` → resolve → `/players/:id?token=<UUID>`) implies a code-to-token mapping and a public resolution step. Two concrete in-app designs were considered, plus the true zero-footprint external alternative.

### Design A (in-app, recommended if built) — frontend-route resolver, no cross-origin redirect problem

Rather than having the **backend** issue an HTTP 302 (which requires the backend to know the frontend's own base URL — Railway and Cloud Run deploy frontend and backend as separate origins/subdomains, e.g. `riverbendfc.futbold.example-project-000000.co` vs `api.riverbendfc.futbold.example-project-000000.co` — so a server-side redirect target has to be built from a *new* config value, not a relative path), let the **frontend own the short route**:

- New frontend route `/s/:code` (standalone, same precedent as the existing standalone `/players/:id` route — no `ProtectedRoute`, no new auth pattern to invent).
- It calls a new lightweight lookup endpoint, e.g. `GET /api/s/{code}`, which resolves the code server-side and returns `{ playerId, token }` (or a 404 JSON error, mirroring the existing `writeError`/`ResponseStatusException` conventions) — **not** an HTTP redirect.
- The route then does `<Navigate to={`/players/${playerId}?token=${token}`} replace />`.
- This sidesteps the entire "backend needs to know the frontend's own domain" problem, and keeps the short link naturally on the frontend's existing domain (which is what a "short" URL implies anyway — a link to `api.*` is not the intuitive target).

**Data model:** add `short_code VARCHAR(10) UNIQUE` (nullable) directly to the existing `player_access_tokens` table via a **V13 Flyway migration**, rather than a new join table — it's a 1:1 attribute of an existing token, not a separate entity. Generate the code at token-creation time inside `PlayerViewService.generateToken()` alongside the existing UUID.

**Short-code generation/collision handling:** a small hand-rolled generator (SecureRandom + fixed base62 alphabet, ~6–8 chars — no new dependency needed, in the same spirit as `CsvParser` being a pure static utility with no framework dependency) is sufficient; verified via WebSearch that this length gives negligible collision odds at this app's scale (single team, dozens of players). On the rare unique-constraint hit, catch `DataIntegrityViolationException` and retry with a freshly generated code (bounded retries) — this is the **same pattern already codified in CLAUDE.md** for unique-constraint handling, just used as an internal retry loop instead of surfacing a 409 (the code is server-generated, not user input, so there's nothing for a client to fix).

**Auth — does it need to bypass auth, and does that require a SecurityConfig change?** Yes it must be public (no session, no pre-known UUID token — that's the whole point), but **only if it's namespaced under `/api/`.** `SecurityConfig`'s final rule is `.anyRequest().permitAll()`, which already covers any path *outside* `/api/**` for free. Two sub-options:
- `GET /api/s/{code}` → needs one explicit `.requestMatchers("/api/s/**").permitAll()` line added before the generic `authenticated()` catch-all (small, mirrors the existing `/api/player/**` permitAll line and its inline comment about ordering).
- `GET /s/{code}` (no `/api` prefix) → already permitAll via the existing catch-all rule, **zero SecurityConfig change** — but breaks the codebase's convention that all backend routes live under `/api/*` (`/api/files/**` is the closest precedent, also permitAll). Recommend keeping the `/api/s/{code}` naming for consistency even though it costs one extra line, since the milestone context's own example (`/s/{code}`) is describing the *public-facing* short link the frontend owns (see Design A above) — the backend lookup endpoint is a separate, internal detail and doesn't need to match that path literally.

**New surface (Design A):**
- V13 Flyway migration: 1 new nullable unique column on an existing table.
- 1 new backend endpoint (`GET /api/s/{code}`) + 1 SecurityConfig permitAll matcher line.
- Small code-gen/retry logic inside the existing `PlayerViewService.generateToken()` (modified, not new file).
- 1 new frontend standalone route (`/s/:code`) + a tiny resolver component.
- "Get Link" UI (wherever the manager currently copies the `?token=` link) needs a small addition to also surface the short link once generated — modified, not new component.
- Pre-V13 tokens have `short_code IS NULL` until regenerated — handle as a nullable/backward-compat case (same pattern already used for `round` on `matches` — "nullable column avoids retrofitting").

### Design B (in-app, heavier variant, not recommended) — dedicated join table + backend 302

A separate `short_links` table (short_code, player_access_token_id FK) plus a backend-issued `302` redirect. This is strictly more surface than Design A for no real benefit: an extra table/repository/FK instead of one column, *and* it reintroduces the cross-origin redirect-target problem (needs a new `FRONTEND_BASE_URL`-style env var wired across **both** Railway and Cloud Run, plus doc updates on both runbooks — the same "document every external prerequisite across all deployment surfaces" pattern this project already follows for `VIEWER_USERNAME`/`VIEWER_PASSWORD`, just for a feature that didn't need it). Not recommended.

### Design C (do-nothing / external shortener) — zero backend surface

Point the manager at any free external URL shortener (Bitly, TinyURL, etc.) and have them paste the *existing* `/players/:id?token=...` link (already produced by the current "Get Link" button) into it manually.

- **Zero Flyway migration, zero new endpoint, zero SecurityConfig change, zero new frontend route.**
- Tradeoffs: an extra manual step per share (paste into a third-party tool), no control over link persistence (external shorteners can expire or get ad-blocked), no custom/branded domain, and it depends on an external service being up. For a single-team, single-manager app where the manager already generates one token per player on demand, this is a complete functional substitute for a build effort of ~0.

### New vs Modified — Feature 2 (Design A, the recommended build)

| Component | New / Modified | Path |
|---|---|---|
| V13 migration (`short_code` column) | New | `backend/src/main/resources/db/migration/V13__*.sql` |
| Code generator + retry-on-collision | New (small utility) | `backend/src/main/java/com/futbold/playerview/` (new class) or inline in service |
| `generateToken()` | Modified | `PlayerViewService.java` |
| `GET /api/s/{code}` endpoint | New | `PlayerViewController.java` (new method) or a new small controller |
| SecurityConfig permitAll matcher | Modified (1 line) | `SecurityConfig.java` |
| `/s/:code` frontend route | New | `App.tsx` + new resolver component |
| "Get Link" UI | Modified | wherever the token link is currently surfaced to the manager |

### Integration Points — Feature 2

| Boundary | Communication | Notes |
|---|---|---|
| `/s/:code` frontend route ↔ `GET /api/s/{code}` | REST GET, JSON response (not HTTP redirect) | Avoids the cross-origin redirect-target problem entirely |
| `GET /api/s/{code}` ↔ `player_access_tokens.short_code` | JPA repository lookup | Same repository/entity as existing token flow — no new entity if Design A |
| Short-code generation ↔ existing token generation | Same service method (`generateToken()`), same transaction | Keeps code and token created atomically — no orphaned short codes |
| SecurityConfig ↔ `/api/s/**` | New explicit `permitAll` matcher | Must be ordered before the generic `authenticated()` `/api/**` catch-all, same as the existing `/api/player/**` comment warns |

---

## Anti-Patterns to Avoid (specific to these two features)

### Anti-Pattern: server-side re-implementing a still-evolving visual component
**What people do:** stand up a headless-browser or template-based renderer that duplicates `PlayerTradingCard.tsx`'s layout server-side "for reliability."
**Why it's wrong:** this card has been redesigned repeatedly (Phase 22, 40/41, CARD-09 through CARD-15) — freezing a second implementation guarantees drift the next time the design changes, and this project has already explicitly called out avoiding duplicated codepaths (Phase 56 decision).
**Do this instead:** capture the real rendered component client-side; if a visual detail (like backdrop-filter) doesn't survive capture, fix it with a small conditional style swap during capture, not a parallel render pipeline.

### Anti-Pattern: backend-issued redirect across origins without a resolved base-URL
**What people do:** implement the "short URL" purely as a backend `302 Location` header pointing at a relative `/players/:id?token=...` path.
**Why it's wrong:** frontend and backend are deployed as separate origins on both Railway and Cloud Run; a relative path in a `Location` header resolves against the *backend's* domain, not the frontend's, producing a broken redirect (or requires yet another cross-platform env var to fix).
**Do this instead:** resolve the code via a JSON API call from a frontend-owned route, and let client-side routing (`<Navigate>`) do the actual redirect — this is already the shape of the existing standalone `/players/:id` route.

## Sources

- Direct source reads: `PlayerTradingCard.tsx`, `CardsPage.tsx`, `PlayerViewInterceptor.java`, `PlayerAccessToken.java`, `PlayerViewController.java`, `SecurityConfig.java`, `App.tsx`, `.planning/PROJECT.md`, `frontend/Dockerfile`, `backend/Dockerfile` (all HIGH confidence — read directly from this repo)
- [html2canvas vs html-to-image vs dom-to-image comparison](https://npm-compare.com/dom-to-image,html-to-image,html2canvas) — MEDIUM confidence, cross-referenced across multiple independent sources in the same search
- [dom-to-image-more npm — backdrop-filter / foreignObject limitation](https://www.npmjs.com/package/dom-to-image-more) — MEDIUM confidence
- [Capturing DOM as Image Is Harder Than You Think — monday.com engineering](https://engineering.monday.com/capturing-dom-as-image-is-harder-than-you-think-how-we-solved-it-at-monday-com/) — MEDIUM confidence, independent corroboration of html2canvas/html-to-image CSS-fidelity limits
- [nanoid — GitHub](https://github.com/ai/nanoid) — MEDIUM confidence, used only to sanity-check short-code length/collision math (no new JS dependency recommended for the Java backend; informs the hand-rolled Java generator's length choice)
- `docs/CLOUD-RUN-COST.md` (this repo, Phase 45/47 decisions) — HIGH confidence, directly informs the server-side-render rejection

---
*Architecture research for: Futbold v3.4 exploratory features (card image download, short player share URLs)*
*Researched: 2026-07-01*

## Build-vs-Defer Signal (architecture view)

**Card image download:** Client-side is a small, self-contained frontend change — one dependency, one ref, one button, zero backend/Flyway/auth surface. The only real risk (backdrop-filter not surviving capture) is cosmetic and cheap to verify or patch. Server-side is disproportionately expensive: it duplicates a visual component that changes often, meaningfully grows the backend container, and directly re-opens a cost tradeoff (`min-instances` warm cost) this project already closed against. **Architecture view: build the client-side path if the feature is wanted at all — it's cheap; do not build server-side.**

**Short player share URLs:** The minimal in-app design (Design A: one nullable column + V13 migration, one small endpoint + one SecurityConfig line, one frontend route, small service-method edit) is a genuinely small, well-contained change that reuses the existing token model rather than replacing it — no new entity, no new auth model, no cross-origin redirect trap. But it is still real backend surface (schema change, new public endpoint, security-matcher edit) for a feature whose entire value is shaving characters off a URL that a manager already generates on demand — and the external-shortener option delivers the same practical outcome today for zero engineering cost. **Architecture view: this is a legitimate build if short/branded links matter to the manager's workflow (e.g. texting links to players), but it's the more marginal of the two features — worth an explicit go/no-go conversation on value before committing, since "defer to an external shortener" is a fully adequate substitute, not just a stopgap.**
