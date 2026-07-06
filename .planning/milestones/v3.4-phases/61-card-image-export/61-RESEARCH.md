# Phase 61: Card Image Export - Research

**Researched:** 2026-07-02
**Domain:** Client-side DOM-to-image export (`html-to-image`), Web Share API, Cloudflare R2 CORS
**Confidence:** HIGH (library API, Web Share API, R2 CORS syntax) / MEDIUM (whether R2's `pub-<hash>.r2.dev` public URL actually honors bucket CORS config — flagged as an open question requiring an early spike check)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Export control — placement & label
- **D-01:** The control is a button centered **directly below the card**, rendered **inside `PlayerTradingCard`** so both the manager and token-viewer card views get it automatically with no duplication. It must sit outside the captured node (the ref/capture target is the 357×476 card shell `div` only), so the button never appears in the exported image.
- **D-02:** **Adaptive label + icon by platform:** when Web Share is available (mobile), show "Share card" with a share icon; otherwise (desktop) show "Save card" with a download icon. `lucide-react` is available (`Share2`, `Download`).

#### Filename & format
- **D-03:** Export as **PNG** (lossless — keeps the small platinum text, 2px silver borders, position badges, and stat numbers crisp; JPEG softens them). File size is bounded by the spike-tuned `pixelRatio`.
- **D-04:** Downloaded filename is **`{slugified-player-name}-card.png`** (e.g. `jane-doe-card.png`). No jersey number, filter, or date in the name. Same-name collisions overwrite harmlessly.

#### Edge-state behavior
- **D-05:** **Disable the control while the card shows `—` placeholders** — i.e. an incomplete/empty filter selection or still-loading stats (maps to the card's existing `isEmptySelection || isLoading`). **Allow export otherwise, including a legitimate "No stats for this selection" result** — a zero-stats card is a complete, valid card. Do NOT block on zero stats.

#### Mobile share & failure UX
- **D-06:** **Web Share payload is the image file only** — no title text, no URL. This matches "download an image" and avoids a token viewer re-sharing their own private `/players/:id?token=` access token. (Sharing the link is Phase 62's QR job.)
- **D-07:** **Feedback via spinner + inline error**, matching the app's existing inline-feedback pattern (`GetLinkDialog`), NOT a toast system. While rendering: disabled/spinner state on the button. On failure (e.g. tainted-canvas/CORS, or a real render error): a brief inline message near the button (e.g. "Couldn't export — try again"). **Do not add a toast/sonner dependency for this phase.** A user-cancelled Web Share (`AbortError`) is not an error — swallow it silently.

### Claude's Discretion
- Exact spinner/disabled visual treatment and inline error copy wording.
- The slugify implementation for the filename (lowercase, spaces/diacritics → hyphens).
- The precise `pixelRatio` value — set by the research spike (see Canonical References), tuned for a crisp but bounded file.

### Deferred Ideas (OUT OF SCOPE)
- Sharing the player **link / QR code** (rather than the image) — that's Phase 62 (SHARE-02).
- Encoding the active filter (season/tournament) or jersey number into the filename — considered and declined (D-04).
- Including a title/URL in the Web Share payload — declined for token-leak safety (D-06).
- A toast/notification system — declined for this phase (D-07); inline feedback is sufficient.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-------------------|
| SHARE-01 | A user (manager or token viewer) can download a player's trading card as an image file containing all the card's data, capturing only the card itself (no surrounding nav/filter chrome). On supported mobile browsers the native share sheet is offered; download is the fallback. Client-side render (`html-to-image`); the frosted stats panel exports as a flat tinted strip (accepted); requires a Cloudflare R2 bucket CORS policy so cross-origin card images don't taint the canvas. | Standard Stack (`html-to-image` verified), Architecture Patterns (capture-target ref scoping, `toBlob()` single-call pattern), Common Pitfalls #1–#5 (first-capture blank render, CORS taint, R2 `AllowedHeaders` quirk, cache-purge, memory), Code Examples (Web Share feature-detect, AbortError swallow, desktop download fallback), Validation Architecture (full unit test map), and the R2 CORS JSON policy in Common Pitfalls #2 |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

Directives extracted from `./CLAUDE.md` that apply to this phase's plan and verification:

- **Frontend test gate is mandatory and must actually be run, not assumed green.** Any plan/phase touching `frontend/` MUST run `cd frontend && npm run lint && npm run test && npm run build` as part of verification, and must not be marked complete while red. (`npm run test` = `vitest run`, one-shot non-watch.) This phase touches `frontend/src/features/player-detail/PlayerTradingCard.tsx` — the gate applies in full.
- **Canonical CRUD/mutation patterns do not apply here** — this phase adds no new entity, API endpoint, or TanStack Query mutation; it is pure client-side DOM capture + browser API glue. No `use<Feature>Mutations.ts` hook file is required unless the planner chooses to extract `handleExport` into its own hook for size reasons (Architecture Patterns, Recommended Project Structure).
- **Numeric input / RHF+Zod form rules do not apply** — this phase introduces no form.
- **Dialog `open` in `useEffect` deps rule does not apply** — no new Dialog is introduced (D-07 explicitly avoids adding UI chrome beyond an inline spinner/error, matching `GetLinkDialog`'s inline-feedback pattern, not its Dialog-reset pattern).
- **Position badge / avatar-color conventions do not apply** — this phase does not touch badge rendering or avatar colors; `PlayerTradingCard.tsx`'s existing badge/avatar code is captured as-is, unmodified.
- **No dynamic PORT / envsubst in the frontend Dockerfile** — unaffected; this phase makes no Dockerfile or deployment changes.
- **Package structure** — new code belongs under `frontend/src/features/player-detail/` (existing feature slice), consistent with "Frontend features live in `frontend/src/features/<feature>/`."

## Summary

The phase is small and well-bounded: one new npm dependency (`html-to-image`), a `ref`-based capture of the existing 357×476 card shell `div`, a runtime branch between `navigator.share`/`canShare` (mobile) and an anchor-download (desktop), and one piece of external infra (an R2 bucket CORS policy). `html-to-image` v1.11.13 (current, npm-verified, framework-agnostic — no React 19/Vite peer constraints) is the correct library and matches the CONTEXT.md-locked choice (SHARE-01 names it explicitly). The library rasterizes the DOM into an SVG `<foreignObject>` and paints that onto a `<canvas>`; this is *why* `backdrop-filter` cannot be reproduced (there is nothing painted behind the cloned node inside the isolated SVG document for the blur to sample) — confirming the CONTEXT.md-accepted flat-strip degradation is a structural library limitation, not a config the phase can tune away.

Two verification-worthy risks surfaced: (1) `html-to-image`'s well-documented first-call blank/incomplete-render bug (Safari especially, but also font/background-image races elsewhere) — the standard mitigation is a discarded warm-up call before the real capture; and (2) Cloudflare's own CORS docs describe CORS response headers being returned for "custom domains connected to an R2 bucket" but do **not** explicitly confirm the same behavior for the free `pub-<hash>.r2.dev` **Public Development URL** that this project's `R2_PUBLIC_URL` currently uses (per `docs/CLOUDFLARE-R2-SETUP.md` step 4). This should be spiked against the real prod URL immediately — success criterion #3 explicitly requires it — before the planner assumes the CORS policy alone is sufficient.

**Primary recommendation:** Install `html-to-image@^1.11.13`; capture via `toBlob()` (single call path feeds both the Web Share `File` and the desktop download, avoiding a base64 dataURL detour); do the ROADMAP-flagged spike first against the real component *and* the real prod R2 URL to (a) pick `pixelRatio`, (b) confirm the warm-up-call fix is/isn't needed, and (c) confirm the R2 CORS policy is actually respected on the `r2.dev` URL before the planner locks in "CORS policy alone fixes it."

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Card DOM capture (rasterize card shell to PNG blob) | Browser / Client | — | `html-to-image` runs entirely in-browser against the live rendered DOM; no server round-trip exists or is wanted (server-side render explicitly out of scope) |
| Export control UI (button, spinner, inline error, adaptive label) | Browser / Client | — | Lives inside `PlayerTradingCard`, a pure React client component; no SSR in this app |
| Mobile share sheet invocation | Browser / Client | — | `navigator.share`/`canShare` are browser-native APIs, feature-detected at runtime |
| Desktop file download | Browser / Client | — | `URL.createObjectURL` + anchor `download` attribute, no backend involvement |
| Cross-origin image CORS headers (card bg + player photo) | CDN / Static (Cloudflare R2) | — | R2 bucket-level CORS configuration is infra, not app code; must return `Access-Control-Allow-Origin` on the GET responses the `<img>`/`background-image` fetches trigger |
| Player photo storage | Database / Storage (R2) | Backend / API (upload path, unchanged) | Existing Phase 27 infra — this phase only adds a CORS policy on top, no upload-path changes |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `html-to-image` | `^1.11.13` [VERIFIED: npm registry — confirmed via `npm view` and slopcheck `[OK]`] | Rasterize a DOM node into a PNG `Blob`/data-URL via SVG `foreignObject` + `<canvas>` | Most-downloaded, actively maintained DOM-to-image library (~4.2M weekly downloads at research time); framework-agnostic (works with any DOM node, no React-specific version coupling, so no peer-dependency risk against React 19) [VERIFIED: npm registry] |

No supporting libraries are needed — Web Share API and `URL.createObjectURL` are native browser APIs, no polyfill package required for this phase's target browsers (feature-detected, with the anchor-download fallback covering everything else).

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `html-to-image` | `dom-to-image-more` (a fork/successor of the unmaintained `dom-to-image`) | Same SVG-foreignObject technique, same `backdrop-filter` limitation, smaller install base; no advantage found for this use case — `html-to-image` is the more actively maintained descendant [MEDIUM confidence, WebSearch cross-referenced against npm] |
| `html-to-image` | `html2canvas` | Different technique (re-implements CSS painting in a synthetic canvas context instead of SVG serialization); historically slower and has its own long-standing cross-origin-image and text-rendering fidelity issues; no reason to switch given CONTEXT.md already locks `html-to-image` (SHARE-01 requirement text names it explicitly) |
| Client-side render | Server-side headless-Chromium render | Explicitly out of scope (`.planning/REQUIREMENTS.md` Out of Scope table: "Headless-Chromium / server-side card rendering ... contradicts `min-instances=0`") |

**Installation:**
```bash
cd frontend && npm install html-to-image
```

**Version verification:** `npm view html-to-image version` → `1.11.13`, published 2025-02-14, repo `github.com/bubkoo/html-to-image` (MIT license, single maintainer `bubkoo`), no `postinstall` script present in the package's `scripts` field [VERIFIED: npm registry, `npm view html-to-image scripts`]. slopcheck rates it `[OK]` on the `npm` ecosystem (see Package Legitimacy Audit below).

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | slopcheck | Disposition |
|---------|----------|-----|-----------|-------------|-----------|-------------|
| `html-to-image` | npm | ~1st release 2019, latest 1.11.13 published 2025-02-14 (~1.4 yrs old at research time) | ~4.2M/week [VERIFIED: npmjs.org downloads API] | `github.com/bubkoo/html-to-image` | `[OK]` (checked with `--ecosystem npm`) | Approved |

**Packages removed due to slopcheck [SLOP] verdict:** none. (Note: running `slopcheck install html-to-image` with no `--ecosystem` flag defaults to `pypi` and incorrectly reports `[SLOP]` — "does not exist on pypi" — because there is no ecosystem auto-detection cue in the repo root; re-running with `--ecosystem npm` correctly resolves and reports `[OK]`. The planner should always pass `--ecosystem npm` explicitly for this monorepo, or run slopcheck from inside `frontend/`.)
**Packages flagged as suspicious [SUS]:** none.

No `postinstall` script is present on the package (`npm view html-to-image scripts.postinstall` returns empty) — no elevated install-time risk signal.

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│  PlayerTradingCard.tsx (client)                                     │
│                                                                       │
│  cardRef ──► [357×476 card shell div]  (existing, unchanged)         │
│                     │                                                │
│                     │  captured by html-to-image (excludes button)   │
│                     ▼                                                │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │ handleExport()                                                │  │
│  │  1. set exporting=true (spinner)                              │  │
│  │  2. (spike-driven) optional warm-up toBlob() call, discarded  │  │
│  │  3. const blob = await toBlob(cardRef.current, { pixelRatio,  │  │
│  │       cacheBust: true, backgroundColor: '#000' })              │  │
│  │  4. feature-detect: navigator.canShare?.({ files: [file] })    │  │
│  └───────────────┬─────────────────────────┬──────────────────────┘  │
│                   │ supported (mobile)      │ not supported (desktop)│
│                   ▼                         ▼                        │
│     navigator.share({ files: [file] })   anchor.href =               │
│       - AbortError (user cancel)          URL.createObjectURL(blob)  │
│         → swallow silently                anchor.download =          │
│       - other error → inline error msg    `${slug}-card.png`         │
│                                            click() → revokeObjectURL │
│                   │                         │                        │
│                   └───────────┬─────────────┘                       │
│                                ▼                                     │
│                     set exporting=false                              │
└─────────────────────────────────────────────────────────────────────┘

Cross-origin image fetches during capture (both layers, browser-native):
  <img photoUrl> ──GET──► https://pub-<hash>.r2.dev/photos/...
  backgroundImage: url(cardBgUrl) ──GET──► https://pub-<hash>.r2.dev/... (or VITE_CARD_TEMPLATE_URL host)
       Both responses MUST carry Access-Control-Allow-Origin matching the app's
       origin, or html-to-image's inlined canvas draw throws (tainted canvas) →
       caught by handleExport's try/catch → inline error state (D-07).
```

### Recommended Project Structure
```
frontend/src/features/player-detail/
├── PlayerTradingCard.tsx      # add cardRef + export button + handleExport (D-01: inside this component)
├── PlayerTradingCard.test.tsx # extend: mock html-to-image + navigator.share/canShare
└── (no new files required — logic is small enough to inline; extract a
     useCardExport.ts hook only if handleExport grows past ~40 lines,
     per "one hook file per feature" convention already used for mutations)
```

### Pattern 1: `toBlob()` as the single capture call, feeding both paths
**What:** Call `htmlToImage.toBlob(node, options)` once; the resulting `Blob` is used to build a `File` for Web Share AND to build an object URL for the anchor download. Do not call `toPng()` (data-URL) for one path and `toBlob()` for the other — that's two separate renders and doubles the failure surface.
**When to use:** Always, for this phase's export flow.
**Example:**
```typescript
// Source: html-to-image README (github.com/bubkoo/html-to-image) + MDN Navigator.canShare
import { toBlob } from 'html-to-image';

async function handleExport(node: HTMLElement, playerName: string) {
  const blob = await toBlob(node, {
    pixelRatio: 2, // spike-tuned value — see Open Questions
    cacheBust: true, // avoids browser-cached cross-origin image reuse issues across repeat exports
    backgroundColor: '#000000', // card has its own opaque bg; this only guards transparent-corner edge cases from border-radius clipping
  });
  if (!blob) throw new Error('Export produced no image data');

  const filename = `${slugify(playerName)}-card.png`;
  const file = new File([blob], filename, { type: 'image/png' });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] }); // D-06: files only, no title/text/url
    } catch (err) {
      if ((err as DOMException).name === 'AbortError') return; // user cancelled — not an error
      throw err;
    }
  } else {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
```

### Pattern 2: Capture-target ref scoping (D-01)
**What:** Attach the `ref` to the existing "Card shell — fixed 357x476px" `div` (`PlayerTradingCard.tsx` line ~208), NOT to the outer `flex flex-col items-center` wrapper `div` (line 170) that also contains the filter Select row and the new export button.
**When to use:** This phase, exclusively.
**Example:**
```typescript
// Source: existing PlayerTradingCard.tsx structure (read during research)
const cardRef = useRef<HTMLDivElement>(null);
// ...
<div className="flex flex-col items-center">
  {!isControlled && ( /* filter Select row — stays OUTSIDE cardRef, unchanged */ )}
  <div ref={cardRef} className="relative overflow-hidden flex-shrink-0" style={{ width: '357px', height: '476px', /* ...unchanged... */ }}>
    {/* ...3-layer stack, unchanged... */}
  </div>
  {/* NEW: export button goes here, as a sibling AFTER the closing </div> of cardRef,
      so it is provably outside the captured node without needing html-to-image's
      `filter` option at all. */}
  <ExportCardButton cardRef={cardRef} playerName={player.name} disabled={isEmptySelection || isLoading} />
</div>
```
This sibling-placement approach is simpler and more robust than relying on `html-to-image`'s `filter` option to exclude the button — DOM structure alone guarantees exclusion, with zero chance of the filter predicate being wrong.

### Anti-Patterns to Avoid
- **Calling `toPng()`/`toDataUrl()` and shipping the base64 string directly as `<a href>`:** Works for download but Web Share's `File` needs a real `Blob`/`ArrayBuffer`, not a base64 string — you'd have to convert anyway. Just use `toBlob()` once and derive both paths from it.
- **Using `html-to-image`'s `filter` option to exclude the button instead of DOM placement:** Adds an unnecessary predicate function and a marker attribute to maintain; sibling placement (Pattern 2) is simpler and structurally guaranteed.
- **Setting `AllowedHeaders: ["*"]` in the R2 CORS policy:** Community reports (Cloudflare Community threads) that a bare `"*"` wildcard does **not** work reliably on R2 the way it does on AWS S3 — use explicit header names or omit `AllowedHeaders` entirely for a read-only GET-only policy (no custom request headers are sent by an `<img>`/`background-image` fetch, so `AllowedHeaders` can likely be omitted/empty for this use case; only `PUT`/`POST` uploads from the browser would need `content-type` listed, and that's the existing Phase 27 upload path, unaffected by this phase). [MEDIUM confidence — WebSearch, cross-referenced across 2 community threads]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| DOM → image rasterization | A custom canvas-drawing routine that walks the DOM and re-paints each element | `html-to-image` | Font embedding, CSS custom-property resolution, image fetching/inlining, and cross-browser canvas quirks are all handled; a hand-rolled version would essentially re-invent this library from scratch, badly |
| Web Share feature detection | A user-agent sniff (`/Mobi|Android/i.test(navigator.userAgent)`) to decide share-vs-download | `navigator.canShare?.({ files: [file] })` | UA sniffing is unreliable (iPadOS reports as desktop Safari in some configs; desktop Chrome on ChromeOS *does* support native share) — capability detection is correct per D-02's own framing ("when Web Share is available") |
| Filename slugification | Nothing exists in the codebase yet (`grep` confirmed no `slugify` utility in `frontend/src/lib`) — this is legitimately new, small (lowercase, strip diacritics, spaces→hyphens), and does not warrant pulling in a library (e.g. `slugify` npm package) for a ~10-line pure function used in exactly one place | A local helper function (not a new dependency) | CONTEXT.md explicitly leaves "the slugify implementation" to Claude's discretion, and the transformation is trivial (player names are Latin-script, no need for a general-purpose Unicode slugify library) |

**Key insight:** The entire phase is thin glue around three well-established browser primitives (`html-to-image`, Web Share API, `URL.createObjectURL`) — the only genuinely new logic is the ~30-line `handleExport` function and the R2 CORS JSON policy. Resist any urge to add abstraction layers (a "share service", an export-strategy pattern, etc.) for something this small.

## Common Pitfalls

### Pitfall 1: First-capture blank or stale render (font/image race, Safari-specific bug)
**What goes wrong:** The first `toPng()`/`toBlob()` call on a freshly-mounted or freshly-updated node can produce a blank white image or an image missing the background/font, especially in Safari where this is a long-standing, still-open library issue.
**Why it happens:** `html-to-image` serializes the live DOM into an SVG `<foreignObject>` and lets the browser rasterize that SVG onto a `<canvas>`; web fonts and some cross-origin images referenced inside that serialized SVG document don't always finish resolving before the canvas draw happens on the first attempt, and Safari has an additional documented first-call bug independent of fonts.
**How to avoid:** The community-standard mitigation is a discarded warm-up call: call `toBlob(node, options)` once, ignore the result, then call it again and use that result. Confirm during the ROADMAP-flagged spike whether this project's card (system fonts / Tailwind, no custom `@font-face` webfonts observed in `PlayerTradingCard.tsx`) actually needs the warm-up call, or whether it's Safari-only in practice — don't add the double-call unconditionally if the spike shows it's unnecessary for this specific component's font/asset profile.
**Warning signs:** Manual QA export produces a mostly-blank or partially-rendered PNG on the *first* click of a session but a correct one on a second click of the same card.
[MEDIUM confidence — multiple GitHub issues in `bubkoo/html-to-image` (#449, #383, #461, #488, #432) corroborate variants of this; exact trigger conditions vary by issue and are not fully consistent, hence not HIGH]

### Pitfall 2: Cross-origin canvas taint (SecurityError / silently-blank region) if R2 CORS is misconfigured or doesn't apply to the `r2.dev` URL
**What goes wrong:** `toBlob()`/`toPng()` throws (or in some browsers silently produces a canvas that refuses `toBlob`/`toDataURL`, resulting in a caught exception either way) when any image painted into the captured canvas came from a cross-origin response lacking `Access-Control-Allow-Origin`.
**Why it happens:** The card's background (`VITE_CARD_TEMPLATE_URL`) and the player `photoUrl` are both served from the R2 bucket's public URL (`https://pub-<hash>.r2.dev/...` per `docs/CLOUDFLARE-R2-SETUP.md`), a different origin than the app itself (Railway/Cloud Run domain). Any canvas that has painted cross-origin pixels without proof-of-CORS becomes "tainted" per the HTML Canvas spec, and `toBlob()`/`getImageData()` are blocked on tainted canvases as a security measure.
**How to avoid:** Configure the R2 bucket's CORS policy (Cloudflare dashboard → bucket → Settings → CORS Policy, or via `wrangler`/S3 API) to allow the app's origin(s):
```json
[
  {
    "AllowedOrigins": [
      "https://<railway-app-domain>",
      "https://<cloud-run-app-domain>",
      "http://localhost:5173"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": [],
    "MaxAgeSeconds": 3600
  }
]
```
Read-only image fetches (`<img src>`, CSS `background-image`) are "simple" CORS requests (GET, no custom headers) so no preflight `OPTIONS` round-trip is required — the browser just needs `Access-Control-Allow-Origin` on the actual GET response. **Critically unverified by official docs at research time:** Cloudflare's CORS documentation (`developers.cloudflare.com/r2/buckets/cors/`) describes this behavior for "custom domains connected to an R2 bucket" but does not explicitly state whether the free `pub-<hash>.r2.dev` **Public Development URL** (this project's actual `R2_PUBLIC_URL`, per the runbook) also honors bucket-level CORS config, or whether it requires the bucket to be behind a **custom domain** instead. This is flagged HIGH-priority in Open Questions below — spike it against the real prod URL before assuming the CORS JSON policy alone satisfies success criterion #3.
**Warning signs:** Browser console shows `SecurityError: Failed to execute 'toBlob' on 'HTMLCanvasElement': Tainted canvases may not be exported`, or `html-to-image` resolves with a `Blob`/dataURL that renders as a blank rectangle where the photo/background should be.
[HIGH confidence on the mechanism (Canvas/CORS spec is well-established); MEDIUM confidence on r2.dev-specific applicability — see Open Questions]

### Pitfall 3: `AllowedHeaders: ["*"]` doesn't work reliably on R2
**What goes wrong:** A wildcard `"*"` in `AllowedHeaders`, which works on AWS S3, has been reported by multiple Cloudflare Community threads to not reliably produce the expected `Access-Control-Allow-Headers` response on R2.
**Why it happens:** R2's CORS implementation, while S3-API-compatible for most operations, has documented parity gaps; this is one of them per community reports (not officially documented as a known limitation at research time).
**How to avoid:** For this phase's read-only GET use case, omit `AllowedHeaders` entirely or leave it empty — no custom request headers are sent by an `<img>` or CSS `background-image` fetch, so it isn't needed. Only the existing Phase 27 photo-upload path (unaffected by this phase) would need `content-type` explicitly listed if it uses a CORS PUT.
**Warning signs:** CORS still fails after adding the policy, and the failing request is a preflight `OPTIONS` (not the case for this phase's simple GET requests, but worth knowing if the policy is later extended).
[LOW confidence — single-source community reports, not corroborated by official Cloudflare docs; flagged for validation, not a blocker since this phase's read path doesn't need `AllowedHeaders` at all]

### Pitfall 4: R2 CORS policy changes don't apply to already-cached responses
**What goes wrong:** After updating the bucket's CORS policy, a previously-cached image response (browser cache or Cloudflare edge cache) may still lack the new CORS headers, making the fix appear not to have worked.
**Why it happens:** CDN/browser caching is orthogonal to the CORS policy; a cached 200 response from before the policy change doesn't get the new headers retroactively.
**How to avoid:** After setting the CORS policy, hard-refresh (bypass cache) or use Cloudflare's Cache Purge for the bucket when verifying, and prefer testing with `cacheBust: true` (already planned in Pattern 1) during the spike/QA.
**Warning signs:** CORS error persists in devtools Network tab even though the CORS policy dashboard shows the correct config; a fresh/incognito request succeeds where a normal-tab request fails.
[LOW confidence — single community source]

### Pitfall 5: Large card images inflate memory via data-URL string handling
**What goes wrong:** If a data-URL path (`toPng`/`toDataUrl`, base64 string) were used instead of `toBlob`, large captures can hit per-browser data-URI length ceilings or cause noticeable memory/GC pressure, especially at high `pixelRatio`.
**Why it happens:** Base64 encoding inflates binary size by ~33% and the whole image lives as one JS string; `Blob`/`ObjectURL` avoids this by keeping the data as a binary object with a lightweight URL reference.
**How to avoid:** Already addressed by Pattern 1's `toBlob()`-only approach. At a fixed 357×476 card and a `pixelRatio` of 2 (714×952 output) or even 3 (1071×1428), PNG output size stays in the low-single-digit megabytes — not a practical concern at this card's dimensions, but keep `pixelRatio` bounded (don't default to `window.devicePixelRatio` unclamped, which can be 3–4 on some phones) per the spike guidance.
**Warning signs:** Export takes multiple seconds or the tab becomes unresponsive during capture on a high-DPI mobile device.
[MEDIUM confidence — general canvas/memory behavior, not card-specific benchmarked]

## Code Examples

### Feature-detecting Web Share for files (D-02 adaptive label driver)
```typescript
// Source: MDN Navigator.canShare() (developer.mozilla.org/en-US/docs/Web/API/Navigator/canShare)
const canShareFiles =
  typeof navigator !== 'undefined' &&
  typeof navigator.canShare === 'function' &&
  navigator.canShare({ files: [new File([], 'probe.png', { type: 'image/png' })] });
// Use this boolean to choose the D-02 label/icon ("Share card" + Share2 vs "Save card" + Download)
// BEFORE the user clicks — canShare() with a real File requires the capture blob, so for the
// *label* decision (which must render before any click), probe with an empty placeholder File
// of the correct MIME type; the real canShare({ files: [realFile] }) check happens again at
// click-time with the actual captured blob before calling navigator.share().
```

### AbortError swallow (D-07)
```typescript
// Source: MDN Navigator.share() — user cancellation contract
try {
  await navigator.share({ files: [file] }); // D-06: no title/text
} catch (err) {
  if (err instanceof DOMException && err.name === 'AbortError') {
    return; // user dismissed the share sheet — not an error, no inline message (D-07)
  }
  setExportError("Couldn't export — try again"); // D-07 inline error
}
```

### Desktop download fallback
```typescript
// Source: standard Blob-download pattern (MDN URL.createObjectURL)
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = filename; // D-04: `${slug}-card.png`
document.body.appendChild(a); // Firefox requires the anchor be in the DOM for .click() to work reliably
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|---------------|--------|
| `dom-to-image` (original, unmaintained since ~2017) | `html-to-image` (active fork/rewrite) or `dom-to-image-more` (community fork) | `html-to-image` has been the de facto successor for several years | Confirms CONTEXT.md's locked choice is still the current standard, not a stale recommendation |
| `navigator.share({ url, title })` only (Web Share API Level 1) | `navigator.share({ files })` + `navigator.canShare({ files })` (Web Share API Level 2, file sharing) | Level 2 file support landed in Chromium/Android ~2020, Safari/iOS later; still not universal (desktop Firefox/Linux support is inconsistent) | Confirms D-06/D-02's "feature-detected" framing is correct — this is not yet a universally-supported capability, hence the mandatory desktop-download fallback |

**Deprecated/outdated:** None specific to this phase's chosen stack — `html-to-image` and Web Share Level 2 are both current, actively-relevant approaches, not legacy patterns being replaced.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The `pub-<hash>.r2.dev` Public Development URL honors bucket-level CORS policy the same way a custom domain does | Common Pitfalls #2, Open Questions #1 | If wrong, the phase's CORS-policy-only plan fails success criterion #3 ("export succeeds against a real prod R2 URL") and the planner must instead scope a custom-domain migration for `R2_PUBLIC_URL`, which is materially larger (DNS, Railway/Cloud Run env var updates, re-verification of the existing Phase 27 photo pipeline) |
| A2 | `AllowedHeaders` can be safely omitted/empty in the R2 CORS policy for this phase's read-only GET use case | Anti-Patterns, Pitfall 3 | If wrong (R2 requires an explicit `AllowedHeaders` entry even for simple GETs), the CORS policy silently fails to unblock the canvas and the planner needs a fallback header list to try |
| A3 | The card's fonts (system/Tailwind default stack, no custom `@font-face`) mean the warm-up-call workaround for Pitfall 1 is unnecessary in non-Safari browsers | Common Pitfalls #1 | If wrong, first-export-of-session could ship a visibly broken image to real users; low severity (retry works) but worth the spike explicitly checking this rather than assuming |
| A4 | `dom-to-image-more` offers no meaningful advantage over `html-to-image` for this use case | Alternatives Considered | Low risk — CONTEXT.md/SHARE-01 already locks `html-to-image` by name, so this is confirmatory rather than decision-driving |

## Open Questions (RESOLVED)

1. **Does R2's CORS policy apply to the `pub-<hash>.r2.dev` Public Development URL, or only to a connected custom domain?**
   - What we know: Cloudflare's official CORS docs (`developers.cloudflare.com/r2/buckets/cors/`) describe CORS response headers being returned for "custom domains connected to an R2 bucket with a CORS policy." This project's prod `R2_PUBLIC_URL` (per `docs/CLOUDFLARE-R2-SETUP.md` step 4) is the free `pub-<hash>.r2.dev` URL, not a custom domain — the runbook even calls a custom domain "optional."
   - What's unclear: Whether the bucket-level CORS policy configured via the dashboard/API also applies to requests served through `pub-<hash>.r2.dev`, independent of custom domains. WebFetch of the official docs page could not confirm or deny this explicitly.
   - Recommendation: The planner should sequence the R2 CORS policy task *before* the export-flow implementation tasks, and make the first verification step an actual `curl -I -H "Origin: https://<app-domain>" https://pub-<hash>.r2.dev/<some-existing-photo-key>` (or browser devtools Network tab check) to confirm `Access-Control-Allow-Origin` appears on the response, BEFORE writing/testing the `toBlob()` capture code against it. If it doesn't appear, escalate to configuring a custom domain for the bucket (a `checkpoint:human-verify` task, since it needs Cloudflare dashboard DNS access) rather than assuming the JSON policy alone suffices.
   - **RESOLVED by 61-02:** the R2 CORS task is sequenced in wave 1 (before the 61-01 spike and the 61-03 export code). Its checkpoint runs the `curl -I -H "Origin: ..."` verification against the real `pub-<hash>.r2.dev` prod URL and, if r2.dev does not honor bucket-level CORS, escalates to connecting a custom domain and repointing `R2_PUBLIC_URL` — closing this question against real infra.

2. **Exact `pixelRatio` value for a "crisp but bounded" file (Claude's Discretion).**
   - What we know: Card is a fixed 357×476px CSS box. A `pixelRatio` of 2 yields a 714×952 output (comparable to a modern phone's DPR); 3 yields 1071×1428.
   - What's unclear: Exact resulting PNG file size for this specific card's content (photo + gradient + text), which the ROADMAP explicitly flags for a hands-on spike rather than research-time estimation.
   - Recommendation: Planner's first task should be the ROADMAP-flagged ~10-minute spike: render the real `PlayerTradingCard` in a running dev instance, call `toBlob` at `pixelRatio: 2` and `pixelRatio: 3`, compare visual crispness (especially the small platinum text / 2px borders per D-03's PNG rationale) against resulting file size, and lock the value as a plan decision — this research doc intentionally does not prescribe a specific number.
   - **RESOLVED by the 61-01 spike:** the ~10-minute spike renders the real `PlayerTradingCard`, exports at `pixelRatio` 2 and 3, compares crispness vs file size, and locks the chosen value in `61-01-SUMMARY.md` for 61-03 to consume.

3. **Is the warm-up double-call workaround (Pitfall 1) actually needed for this specific component, or Safari-only?**
   - What we know: Multiple `bubkoo/html-to-image` GitHub issues describe first-call blank/partial renders, most reproducibly on Safari, sometimes tied to custom web fonts (which this card doesn't use).
   - What's unclear: Whether this project's specific combination (system fonts, R2-hosted images with `cacheBust`) triggers the bug at all.
   - Recommendation: Same spike as Open Question #2 — test the *first* export click of a fresh page load (not a warmed-up dev session) in at least Chrome and Safari/iOS before deciding whether to add the discarded-warm-up-call mitigation unconditionally or skip it.
   - **RESOLVED by the 61-01 spike:** the same spike tests the first export click of a fresh page load (Chrome + Safari/iOS) and records the warm-up-double-call needed yes/no decision in `61-01-SUMMARY.md`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| `html-to-image` (npm package) | Card capture | ✗ (not yet installed — confirmed via `frontend/package.json`) | install `^1.11.13` | — (required, no fallback; this is the phase's core dependency) |
| Web Share API (`navigator.share`/`canShare`) | Mobile share sheet | Browser-dependent, not installable | n/a | Desktop anchor-download (already the designed fallback, D-06) |
| Cloudflare R2 CORS configuration access | Success criterion #3 | Requires Cloudflare dashboard access (human) | n/a | None — this is infra-as-a-deliverable per CONTEXT.md canonical refs ("No existing doc; planner should capture the CORS config as a deliverable") — must be a `checkpoint:human-verify` task since Claude cannot access the Cloudflare dashboard |
| lucide-react `Share2`/`Download` icons | D-02 adaptive icon | ✓ | `^0.575.0` (already a dependency; both icon files confirmed present in `node_modules/lucide-react/dist/esm/icons/`) | — |

**Missing dependencies with no fallback:**
- Cloudflare R2 dashboard access to configure/verify the CORS policy — must be a human-verified checkpoint task in the plan.

**Missing dependencies with fallback:**
- Web Share API unavailability is itself the designed desktop-fallback branch (D-06), not a blocker.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 + @testing-library/react 16.3.2, jsdom 29.0.1 environment |
| Config file | `frontend/vitest.config.ts` (environment: jsdom, globals: true, no setupFiles currently registered) |
| Quick run command | `cd frontend && npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx` |
| Full suite command | `cd frontend && npm run test` (i.e. `vitest run`, one-shot non-watch per CLAUDE.md) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SHARE-01 | Export button renders with correct adaptive label/icon (D-02) based on mocked `navigator.canShare` | unit | `cd frontend && npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx -t "export"` | ❌ Wave 0 (new test cases in existing file) |
| SHARE-01 | Export button disabled while `isEmptySelection \|\| isLoading` (D-05) | unit | same file | ❌ Wave 0 |
| SHARE-01 | Export button NOT disabled on legitimate zero-stats result (`hasNoStats`) (D-05) | unit | same file | ❌ Wave 0 |
| SHARE-01 | Clicking export on mobile-mocked env calls `navigator.share` with `{ files: [file] }` only — no title/text (D-06) | unit | same file, with `vi.stubGlobal('navigator', ...)` mock | ❌ Wave 0 |
| SHARE-01 | `AbortError` from `navigator.share` is swallowed silently, no inline error shown (D-07) | unit | same file | ❌ Wave 0 |
| SHARE-01 | Non-abort error from capture/share shows inline error message, spinner clears (D-07) | unit | same file | ❌ Wave 0 |
| SHARE-01 | Desktop-mocked env (no `canShare`) triggers anchor-download path with correct filename (D-04) | unit | same file, with `URL.createObjectURL`/`document.createElement('a')` spies | ❌ Wave 0 |
| SHARE-01 | Filename slug matches `{slugified-player-name}-card.png` for names with spaces/diacritics | unit | new `slugify.test.ts` (or inline in the same test file if kept as a local helper, not a separate module) | ❌ Wave 0 |
| SHARE-01 | Card-only capture: capture ref is scoped to the 357×476 shell, excludes the export button and filter row | unit (structural — assert ref target via `data-testid` or DOM query, not actual pixel capture) | same file | ❌ Wave 0 |
| SHARE-01 (CORS) | Manual/infra verification only — cannot be unit tested in jsdom | manual-only | `curl -I -H "Origin: <app-origin>" <r2-photo-url>` (see Open Question #1) | manual-only, justified: real cross-origin browser CORS enforcement cannot be replicated in jsdom, which has no actual network/CORS layer |

### Sampling Rate
- **Per task commit:** `cd frontend && npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx`
- **Per wave merge:** `cd frontend && npm run lint && npm run test && npm run build` (full CLAUDE.md frontend gate)
- **Phase gate:** Full suite green before `/gsd:verify-work`, per CLAUDE.md's mandatory "Frontend test gate — run it, don't assume it ran" rule

### Wave 0 Gaps
- [ ] `html-to-image` must be mocked in `PlayerTradingCard.test.tsx` (`vi.mock('html-to-image', () => ({ toBlob: vi.fn() }))`) — jsdom has no real `<canvas>` rasterization support, so the real library cannot run under vitest; this is a **required** mock, not optional, or all export-path tests will fail/hang.
- [ ] `navigator.share` / `navigator.canShare` do not exist in jsdom's `Navigator` by default — tests need `vi.stubGlobal('navigator', { ...navigator, share: vi.fn(), canShare: vi.fn() })` (or `Object.defineProperty(navigator, 'share', { value: vi.fn(), configurable: true })`) per test, restored via `vi.unstubAllGlobals()`/`afterEach` cleanup. No existing test file in this codebase currently stubs `navigator` (confirmed via grep) — this is genuinely new test-infrastructure territory for the project, though a standard vitest pattern.
- [ ] `URL.createObjectURL`/`URL.revokeObjectURL` exist in jsdom but return non-functional blob URLs; safe to call directly without mocking unless assertions need to inspect the exact URL string, in which case spy with `vi.spyOn(URL, 'createObjectURL')`.
- [ ] No new test framework or config changes needed — extends the existing `PlayerTradingCard.test.tsx` (or a small new `ExportCardButton.test.tsx` if the control is extracted into its own file).

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-------------------|
| V2 Authentication | No | Export reuses the existing page's auth (session or token) — no new auth surface; the export button itself performs no API calls |
| V3 Session Management | No | No new session state |
| V4 Access Control | No | The exported image contains only data the viewer (manager or token holder) can already see on-screen; no new data exposure beyond what the card already renders |
| V5 Input Validation | Marginal | Player name → filename slug: sanitize to a safe filename charset (lowercase alphanumerics + hyphens) so the browser's `download` attribute never receives control characters or path-like sequences from a player name field; a pure client-side `download` attribute is not a server path-traversal vector, but defensive sanitization is still the correct default |
| V6 Cryptography | No | No cryptographic operations in this phase |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|-----------------------|
| Web Share payload leaking the token URL if `title`/`text`/`url` were included in the share data | Information Disclosure | D-06 already locks this down: "files only, no title text, no URL" — this research confirms that decision is the correct mitigation, not an incidental style choice; do not regress it during implementation |
| Overly permissive R2 CORS `AllowedOrigins` (e.g. `"*"`) exposing bucket read access to arbitrary origins | Information Disclosure / Tampering (in combination with a misconfigured write policy) | Scope `AllowedOrigins` to the app's actual deployed origins (Railway domain, Cloud Run domain, `localhost` for dev) rather than a wildcard; this bucket already serves public photo URLs directly (Phase 27), so read-access is already effectively public regardless of CORS — CORS only gates *browser JS* reading the pixels via canvas, not the underlying object's public-read accessibility, so a wildcard `AllowedOrigins` is a minor hardening miss rather than a new exposure, but should still be scoped per CORS best practice |

## Sources

### Primary (HIGH confidence)
- `npm view html-to-image` (registry metadata: version, repository, license, scripts, no postinstall) — run directly, 2026-07-02
- `frontend/package.json`, `frontend/vitest.config.ts`, `frontend/src/features/player-detail/PlayerTradingCard.tsx`, `frontend/src/features/player-detail/PlayerDetailPage.tsx`, `frontend/src/features/player-detail/PlayerTradingCard.test.tsx`, `frontend/src/features/roster/GetLinkDialog.tsx` — read directly, current repo state
- `docs/CLOUDFLARE-R2-SETUP.md` — read directly, confirms `R2_PUBLIC_URL` is a `pub-<hash>.r2.dev` URL in prod
- `.planning/phases/61-card-image-export/61-CONTEXT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md` (§Phase 61), `.planning/STATE.md` — read directly
- slopcheck 0.6.1 run against `html-to-image` with `--ecosystem npm` → `[OK]`

### Secondary (MEDIUM confidence)
- https://developers.cloudflare.com/r2/buckets/cors/ — official R2 CORS docs (WebFetch); confirms JSON policy shape and custom-domain applicability, does NOT explicitly confirm `r2.dev` applicability
- https://github.com/bubkoo/html-to-image (README, via WebFetch of raw README) — options list, function signatures
- https://github.com/bubkoo/html-to-image/issues/239 ("backdrop-filter is not supported") — mechanism explanation for the accepted flat-strip degradation
- https://developer.mozilla.org/en-US/docs/Web/API/Navigator/canShare — feature-detection pattern, AbortError, secure-context requirement

### Tertiary (LOW confidence)
- Cloudflare Community threads on `AllowedHeaders: "*"` not working on R2, and CORS cache-purge-after-policy-change behavior — single-source, unofficial, flagged in Pitfalls #3/#4 for validation
- GitHub issues #449, #383, #461, #488, #432 on `bubkoo/html-to-image` re: first-call blank-render bug — multiple issues corroborate the general phenomenon but with inconsistent exact triggers

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — `html-to-image` version/legitimacy directly verified via `npm view` + slopcheck; no ambiguity, and it's the CONTEXT.md-locked choice already
- Architecture: HIGH — capture-target ref scoping and toBlob-single-call pattern are straightforward, directly informed by reading the actual `PlayerTradingCard.tsx` source
- Pitfalls: MEDIUM — backdrop-filter mechanism and canvas-taint mechanism are HIGH confidence (well-documented, cross-referenced); R2-specific CORS-on-r2.dev-URL applicability and the `AllowedHeaders: "*"` R2 quirk are LOW-MEDIUM (official docs silent, community-sourced only) — explicitly carried into Open Questions rather than asserted as fact

**Research date:** 2026-07-02
**Valid until:** 30 days (stable browser APIs + a slow-moving single-maintainer library; the one fast-moving unknown — R2 CORS/r2.dev behavior — is called out as an Open Question to spike immediately rather than trust research-time findings)
