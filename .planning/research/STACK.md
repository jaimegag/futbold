# Stack Research

**Domain:** Two exploratory sharing/export features bolted onto an existing Spring Boot 3 + React 19 app (v3.4 "Tech Debt & Sharing Explorations") — this is a **build-vs-defer feasibility study**, not a green light to build either feature.
**Researched:** 2026-07-01
**Confidence:** MEDIUM overall (HIGH on library versions/backend patterns via npm registry + official docs; MEDIUM/LOW on exact per-library `backdrop-filter` behavior, verified for the two leading candidates and inferred structurally for the rest)

---

## Feature 1 — Card Image Download

**What's being exported:** `PlayerTradingCard.tsx` — a fixed 357×476px, 3-layer absolutely-positioned stack: (0) a full-bleed `background-image: url(...)` from `VITE_CARD_TEMPLATE_URL` (Cloudflare R2, cross-origin) or a CSS radial-gradient fallback, (1) a legibility gradient overlay, (2) content — a cross-origin R2 `<img>` player photo, a semi-opaque name/badge block, and a **frosted-glass stats panel** using `backdropFilter: 'blur(10px)'` + `WebkitBackdropFilter` + `background: rgba(0,0,0,0.25)`, plus `textShadow` on the jersey number and (long-name variant) the name. No custom web fonts are used anywhere in the app (confirmed — no `@font-face`/Google Fonts import found in `frontend/`); the card renders on Tailwind's default system font stack. This matters because "web font embedding" — a classic pain point for DOM-to-image libraries — is **not a concern here**.

### Core Technologies (client-side DOM-to-image libraries)

| Technology | Version (npm, verified 2026-07-01) | Purpose | Why / Why Not |
|------------|---------|---------|-----------------|
| `html-to-image` | 1.11.13 | Actively-maintained fork of `dom-to-image`; renders DOM subtree via an SVG `<foreignObject>` snapshot, then rasterizes to canvas → PNG/blob | Best-maintained of the "classic" family; good TS support, good flexbox/grid handling. **Does NOT render `backdrop-filter`** — [confirmed via open GitHub issue](https://github.com/bubkoo/html-to-image/issues/239): the node is rasterized inside an isolated `foreignObject` with nothing "behind" it for the filter to sample, so the property has zero visible effect. Structural limitation, not a bug that gets fixed by upgrading. |
| `@zumer/snapdom` | 2.12.9 | Newest engine (2025), zero dependencies, captures via inlined computed styles + SVG, markets itself as the html2canvas/html-to-image replacement | Fastest of the family per its own benchmarks; inlines external background-images and pseudo-elements more faithfully than the older libs. **`backdrop-filter` support is unverified** (LOW confidence) — no dedicated GitHub issue found either way, but it uses the same SVG-capture-in-isolation technique as `html-to-image`, so the same structural blocker likely applies. Newer/less battle-tested in production than `html-to-image`. |
| `html2canvas` | 1.4.1 | Long-standing (pre-2015) pure-canvas re-implementation of a CSS renderer (walks the DOM, manually paints each box per its own parsed CSS) | Most widely used historically, but it hand-implements CSS support property-by-property — `filter`/`backdrop-filter` are not in its implemented set at all (documented, longstanding limitation across many issue threads). `useCORS`/cross-origin handling is also the most finicky of the three (documented redirect and header edge cases in [niklasvh/html2canvas#3020](https://github.com/niklasvh/html2canvas/issues/3020), [#3240](https://github.com/niklasvh/html2canvas/issues/3240)). Not recommended for new work over `html-to-image`. |
| `modern-screenshot` | 4.7.0 | Fork of `html-to-image` aiming for better perf/CSS coverage | Same foreignObject technique and same structural `backdrop-filter` blocker as its parent; no material advantage over `html-to-image` for this card's specific CSS. |
| `dom-to-image-more` | 3.10.0 | Fork of the original (now-abandoned) `dom-to-image` | **Avoid** — effectively unmaintained, carries a known-vulnerable transitive dependency (`xmldom`). Same `backdrop-filter` blocker as the rest of the family. Only upside is its explicit CORS proxy-routing option, which `html-to-image` can replicate via `fetchRequestInit`. |

**Bottom line for the whole client-side-library family:** every one of them will render the card's photo, badges, gradients, and text-shadow correctly (these are ordinary paint operations), **but the frosted-glass stats panel — the one deliberately-designed signature visual effect from the Phase 40 mockup-approval gate — degrades to a flat `rgba(0,0,0,0.25)` box with no blur.** This is a visible, structural fidelity loss in the exported image, not a config knob to tune.

### Cross-origin (R2) image requirements — concrete and currently unmet

Both the R2 player photo (`<img src={player.photoUrl}>`) and the R2 card-template background (CSS `background-image: url(...)`) are cross-origin to the app domain. Any canvas-based export (all five libraries above, plus a hand-rolled `<canvas>` re-render) requires **both**:
1. The `<img>` element sets `crossOrigin="anonymous"` (`html-to-image`/`snapdom` do this internally when given a `cacheBust`/`fetch` option; a hand-rolled canvas approach must set it explicitly).
2. The **R2 bucket itself must serve a `Access-Control-Allow-Origin` response header** matching the app's origin(s). [Cloudflare's own CORS docs](https://developers.cloudflare.com/r2/buckets/cors/) confirm this is an explicit bucket-level CORS policy, not a default — a public R2 bucket with no CORS policy attached will **not** include the header, and the browser will taint the canvas, silently failing (`SecurityError`) the whole export, not just the image.

**This CORS policy does not currently exist in this project** (no reference to R2 CORS config anywhere in `docs/`, `README.md`, or the `storage/` package) — because normal `<img>` display never needed it. Adding card-image export means adding a first-time R2 bucket CORS policy as an infra prerequisite, plus one caveat specific to R2: [`AllowedHeaders` must be `"content-type"`, not `"*"`](https://patrykkalinowski.com/blog/how-to-setup-cors-for-cloudflare-r2-bucket-using-aws-cli/) — the AWS-S3-idiomatic wildcard silently fails on R2.

### Native/browser alternatives (no library)

| Option | Fit | Notes |
|--------|-----|-------|
| **OS/mobile native screenshot** (long-press / Cmd+Shift+4 / share-sheet) | **Best fidelity, zero engineering cost** | The browser paints the real DOM with real `backdrop-filter` and real cross-origin images (no canvas-taint model applies to a framebuffer screenshot) — this is the *only* option that reproduces the frosted-glass effect exactly as designed. Downsides: captures browser chrome/nav unless the user manually crops; not a branded one-click "Download Card" button; quality depends on the user's OS know-how. |
| `getDisplayMedia()` (Screen Capture API) | **Poor fit — do not use** | Requires an explicit OS/browser permission dialog per invocation (user must pick screen/window/tab), returns a live `MediaStream` (built for video/streaming, not snapshots), and needs manual frame-grab-to-canvas code on top. All of that ceremony for strictly *worse* UX than the free native screenshot above — there's no scenario where this beats either the library route or the native-screenshot route for a single-click static image download. |
| Hand-rolled `<canvas>` 2D re-render (draw photo, gradients, badges, text imperatively) | **High effort, but the only client-side route that preserves the blur** | Canvas 2D's `ctx.filter = 'blur(10px)'` genuinely blurs pixels (unlike DOM `backdrop-filter`, it isn't compositor-isolated) — you can fake the frosted panel by drawing the background layer to an offscreen canvas, blurring it, then compositing the semi-opaque black rect and text on top. But this means hand-duplicating the *entire* card's visual logic (photo crop, gradients, badge tiers, stat-box icons as SVG paths, text-shadow via `ctx.shadowBlur`) in imperative Canvas API calls, fully decoupled from the JSX/CSS the card already uses — a second rendering engine to keep in sync on every future card design tweak. Same R2 CORS prerequisite applies. |

### Server-side option (for completeness — verified disproportionate here)

| Technology | Version | Cost/fit on this stack |
|------------|---------|------------------------|
| Playwright | 1.61.1 | Full-fidelity — real Chromium renders `backdrop-filter`, cross-origin images (no canvas-taint model server-side), and fonts exactly as displayed, because it's screenshotting a real rendered page, not re-implementing CSS. But: Microsoft's own Docker guidance recommends **≥2GB memory** and an enlarged `/dev/shm` (Docker's 64MB default crashes Chromium) per container — a real jump from this app's current lean containers. On **Cloud Run**, this either means staying cold (multi-second per-request cold starts to launch a full browser) or setting `min-instances≥1`, which directly contradicts the `docs/CLOUD-RUN-COST.md` v2.9 decision to keep `min-instances=0` because the always-warm premium (~$44.71/mo) was judged not worth it for the *whole backend* — paying that same premium (or worse, since Chromium is heavier than the JVM) just for an occasional card-image export is a clear over-payment. On **Railway**, usage-based billing means every card download launches (or keeps warm) a Chromium process — real, scaling dollar cost for a "nice to have" export button. |
| Puppeteer | 25.3.0 | Same tradeoffs as Playwright; Chrome-only (no Firefox/WebKit), otherwise equivalent cost profile. No advantage over Playwright here. |

**Verdict: disproportionate.** Standing up a headless-Chromium render path is the only way to get pixel-perfect fidelity *and* avoid the R2-CORS/backdrop-filter problems entirely, but it's a new always-on-or-cold-starting service with a real recurring cost, for a feature this milestone explicitly frames as "build only if worth it." Reserve this option only if a later milestone upgrades card-export to a hard, high-volume requirement.

---

## Feature 2 — Short Player Share URLs

**Current shape:** `/players/:id?token=<UUID>`, where the UUID is looked up in `player_access_tokens` (unique, `expires_at`-gated) by `PlayerViewInterceptor` (`AntPathMatcher` on `/api/player/{token}/**`, `FetchType.EAGER` on the joined `Player`). Goal is a visibly shorter shareable form.

### In-app option (recommended default framing)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| **No new library — `SecureRandom` + Base62 in the existing Spring Boot service layer** | n/a (JDK built-in) | Generate a 7–8 char short code, retry-on-collision against a unique DB constraint (the textbook pattern for short-URL codes) | Zero new dependencies; ~15–20 lines of Java in the existing `playerview` package. Fits the codebase's stated preference for minimal-dependency, framework-light solutions (`PlayerViewInterceptor` is a plain `HandlerInterceptor`, not Spring Security, for exactly this reason). |
| New Flyway migration (**V13**) — add `short_code` column (unique, indexed) to `player_access_tokens`, or a small dedicated lookup table | Postgres 16 (existing) | Persist the code → token/player mapping | Matches the "no new tables without a Flyway migration" rule already in CLAUDE.md; a single indexed column is the smallest possible schema change. |
| New `GET /s/{code}` (or `/r/{code}`) endpoint → `302` redirect to `/players/{id}?token={uuid}` | Spring MVC (existing) | Resolve the short code and redirect to the existing, unmodified token-auth flow | The existing `PlayerViewInterceptor`, token expiry, and player-view rendering path are **completely untouched** — the short link is a thin redirect wrapper in front of what already works. Frontend change is limited to displaying a different string on the existing "Get Link" UI; no new frontend architecture. |

**Libraries considered and explicitly not recommended:**

| Library | Version | Why not used here |
|---------|---------|--------------------|
| `nanoid` | 5.1.16 (npm) | This is a **frontend/Node package** — the short code must be generated server-side in the Spring Boot backend, so the npm version is irrelevant. A JVM port exists (`com.aventrix.jnanoid:jnanoid`) but adds a dependency for something `SecureRandom` + a small Base62 alphabet does in a few lines — not worth the import. |
| `hashids` | 2.3.0 (npm) / Java ports exist | Hashids is built to make a **numeric ID reversibly encodable without a DB lookup** (decode the short code straight back to `player_access_tokens.id`). That's actively the wrong property here: reversible encoding means the short code's structure leaks the underlying sequential ID, making enumeration *easier* than today's opaque random UUID, for a token system whose entire security model is "unguessable token." A plain indexed lookup table (which Postgres resolves in microseconds) gives the same shortness with none of the enumeration risk. |
| `short-uuid` / `shortid` | 6.0.3 / 2.2.17 (npm, `shortid` explicitly deprecated by its own maintainer) | Same "wrong side of the stack" issue as `nanoid` above, plus `shortid` is deprecated upstream — do not add it to either codebase. |

### External URL-shortener services (Bitly, TinyURL, T.LY, self-hosted)

| Service | Free tier | Paid tier (API + custom domain) | Privacy implication |
|---------|-----------|----------------------------------|----------------------|
| **Bitly** | 5 links / 1,000 API calls per month, no custom domain | Growth plan **$29/mo** for a branded custom domain | The token-bearing URL (`?token=<uuid>` **is the live bearer credential**) is submitted to and permanently stored on Bitly's servers; Bitly can see/log every click per player, and the shortened link persists as a durable off-premises copy of a live secret with no tie to this app's own `expires_at` revocation. |
| **TinyURL** | API usable free, but no custom domain and **no link editing after creation** | Pro **$9.99–13/mo** for custom domain + analytics + editing | Same third-party-custody issue as Bitly; the free tier's "no editing" limitation is a real problem if a token is ever rotated — the old short link would keep pointing at a dead token with no way to fix it. |
| **T.LY** | Free tier is UI/extension-only, not really an unattended API tier | Hobby $5/mo (500 links), Basic $20/mo, Pro $50/mo for custom domain | Same third-party-custody issue as above; recurring cost scales with player-link volume. |
| **Self-hosted shortener** (Shlink, YOURLS) | N/A | Infra cost only (own deploy) | Avoids handing tokens to a third party, but adds a **whole new service** — another container, another DB/table, another TLS-terminated subdomain to stand up on both Railway and Cloud Run — to solve a problem the in-app 20-line redirect controller already solves at near-zero marginal cost. Disproportionate given the app already has its own Postgres + Spring Boot + custom-domain TLS on both platforms. |

**Bottom line:** every external option requires handing a live, unrevoked bearer token to a third party for storage and click-analytics — a real regression from the current architecture where the token never leaves this app's own database — and costs $0–50/month depending on tier, for a problem the existing stack already solves in-house with a single migration and a single redirect endpoint.

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|--------------|
| `dom-to-image-more` | Effectively unmaintained; known-vulnerable transitive dependency (`xmldom`) | `html-to-image` if a client-side library is chosen at all |
| `html2canvas` for this card | No `filter`/`backdrop-filter` support at all (not even a degraded flat box — a manually-reimplemented CSS painter that simply doesn't have the property); most finicky CORS/`useCORS` behavior of the family | `html-to-image` (still degrades the panel, but has the best-maintained CORS/fetch story) |
| `getDisplayMedia()` for a "Download Card" button | Built for live screen/video sharing with a mandatory permission dialog, not one-click static export; strictly worse UX than a native screenshot for identical fidelity | Native OS/mobile screenshot |
| `hashids`/reversible ID encoding for the short code | Leaks the underlying sequential ID structure, weakening the "unguessable token" security model the current UUID approach relies on | A random Base62 code + indexed lookup table (no reversibility needed) |
| Any external URL shortener for this token | Hands a live, unrevoked bearer credential to a third party for storage/click-analytics, with real recurring cost | In-app `short_code` column + `GET /s/{code}` redirect controller |
| Standing up headless Chromium (Playwright/Puppeteer) as a first cut | ≥2GB memory footprint + cold-start-or-always-warm tradeoff directly fights the `min-instances=0` cost decision already made in `docs/CLOUD-RUN-COST.md`; disproportionate infra investment for an exploratory feature | Client-side library (accepting panel degradation) or native screenshot |

## Version Compatibility

| Package | Compatible with | Notes |
|---------|------------------|-------|
| `html-to-image@1.11.13` | React 19, Vite (existing) | Pure client-side, no SSR concerns; works against a `useRef<HTMLDivElement>` wrapping the card's outer div |
| `@zumer/snapdom@2.12.9` | React 19, Vite (existing) | Same integration shape as `html-to-image`; newer/less production-proven — verify `backdrop-filter` behavior with a throwaway spike before committing, since this research could not confirm it either way |
| Flyway V13 migration | Postgres 16 (existing), migrations V1–V12 already applied | Additive column/table only — no risk to existing 12-table schema |

## Sources

- npm registry (`npm view <pkg> version`, live 2026-07-01) — `html-to-image`, `html2canvas`, `dom-to-image-more`, `modern-screenshot`, `@zumer/snapdom`, `nanoid`, `hashids`, `short-uuid`, `shortid`, `playwright`, `puppeteer` — HIGH confidence (authoritative, current)
- [bubkoo/html-to-image#239](https://github.com/bubkoo/html-to-image/issues/239) — `backdrop-filter` not rendered, structural cause — HIGH confidence (primary source, official repo issue)
- [niklasvh/html2canvas#3020](https://github.com/niklasvh/html2canvas/issues/3020), [#3240](https://github.com/niklasvh/html2canvas/issues/3240) — CORS/`useCORS` limitations — HIGH confidence (official repo issues)
- [Cloudflare R2 CORS docs](https://developers.cloudflare.com/r2/buckets/cors/) — bucket-level CORS policy required for canvas-safe cross-origin fetch — HIGH confidence (official docs)
- [patrykkalinowski.com — R2 CORS via AWS CLI](https://patrykkalinowski.com/blog/how-to-setup-cors-for-cloudflare-r2-bucket-using-aws-cli/) — `AllowedHeaders: "content-type"` not `"*"` quirk — MEDIUM confidence (single third-party source, but consistent with R2's documented S3-API differences)
- [MDN — Screen Capture API / `getDisplayMedia()`](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia) — permission-gated, stream-based, secure-context-only — HIGH confidence (official MDN)
- [Playwright Docker docs](https://playwright.dev/docs/docker) + Microsoft container guidance — ≥2GB memory, `/dev/shm` sizing — MEDIUM confidence (WebSearch-aggregated, consistent across multiple sources, not independently verified against a running container in this project)
- Bitly, TinyURL, T.LY pricing pages (aggregated via WebSearch, dated 2026) — MEDIUM confidence (pricing tiers change; verify exact current numbers before any purchase decision)
- `snapdom` `backdrop-filter` behavior — **LOW confidence**, unverified either way; flagged as needing a throwaway spike if the client-side-library path is chosen
- Repo files read directly: `frontend/src/features/player-detail/PlayerTradingCard.tsx`, `backend/src/main/java/com/futbold/playerview/{PlayerAccessToken,PlayerViewInterceptor,PlayerAccessTokenRepository}.java`, `.planning/PROJECT.md` — HIGH confidence (ground truth for this codebase)

---

## Build-vs-Defer signal (stack view)

**Feature 1 — Card image download: MEDIUM-effort path exists, but it silently breaks the card's signature visual effect; HIGH-effort paths exist to avoid that.** The cheap path (`html-to-image`, ~1 hour of integration) requires adding R2 bucket CORS as a new infra prerequisite and will render the frosted-glass stats panel — the one deliberately design-approved (Phase 40 mockup gate) visual flourish on this card — as a flat, unblurred translucent box. Getting true fidelity means either a bespoke Canvas 2D re-implementation of the whole card (dual-maintenance forever) or standing up headless Chromium (real, recurring infra cost that contradicts the already-made `min-instances=0` cost decision). The honest options to present for a decision are: (a) ship the degraded-but-cheap client-side export and accept the visual downgrade, (b) defer and rely on native OS/mobile screenshot (free, pixel-perfect, but not a branded one-click button), or (c) defer entirely pending stronger signal that users actually want a downloadable card. Do not reach for headless-Chromium or a hand-rolled canvas re-render unless this becomes a hard requirement — both are disproportionate for an exploratory feature.

**Feature 2 — Short URLs: LOW-effort in-app path fully covers the ask; external services actively regress privacy for real recurring cost.** A `short_code` column (Flyway V13) + a single `GET /s/{code}` redirect controller, with zero new dependencies, reuses 100% of the existing token/interceptor/expiry machinery untouched. Every external shortener (Bitly, TinyURL, T.LY) requires handing a live, unrevoked bearer token to a third party — a genuine security/privacy regression from the current model — and costs $0–50/month depending on tier. This is the rare case where "build" is clearly cheaper, safer, and less effort than "defer to a vendor"; the main open question for the roadmap is just how short (7 vs 8 chars) and where the redirect lives, not whether to build it in-house.

---
*Stack research for: Futbold v3.4 — Tech Debt & Sharing Explorations (exploratory features)*
*Researched: 2026-07-01*
