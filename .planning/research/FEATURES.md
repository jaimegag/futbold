# Feature Research

**Domain:** Sharing/export UX for a single-team player-management app (card image export + short share links)
**Researched:** 2026-07-01
**Confidence:** MEDIUM — grounded in Web Share API / html-to-image ecosystem docs (HIGH) and youth-sports-app / trading-card-app patterns (MEDIUM, WebSearch-verified across multiple independent sources, no single-source claims)

## Context Recap

Futbold already has: `PlayerTradingCard` (357×476px, fixed dimensions, photo + stats + position badges), a `/cards` grid, and `/players/:id?token=<UUID>` read-only share links with an existing "Get Link" (copy-to-clipboard) action for managers. Both features under evaluation are **additions to something that already works** — the question is whether the added convenience clears the bar of "worth the complexity" for a single team's manager + ~15–20 players/parents, given that free native alternatives (screenshot, existing copy-link) already cover much of the need.

---

## Feature Landscape

### A. Card Image Download

#### Table Stakes (what comparable apps ship)

Youth-sports platforms (TeamSnap, SportsEngine, GameChanger) treat photo/roster sharing as basic utility, not a showcase feature — "share and store photos," "print rosters." None of them center a polished single-card export flow; that pattern comes from the collectible/trading-card-maker category (Ultimate Card Creator, Deckromancy, AI Trading Card Generator), where export is the entire point of the product.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Download as image file (PNG) | Baseline of every card-maker app reviewed — "save to Camera Roll," "download in high quality" | LOW | Client-side `html-to-image` (DOM→PNG) is the standard React pattern; no backend needed |
| No page chrome in the export (nav bar, filter bar, buttons cropped out) | This is the actual differentiator vs. a raw screenshot — every card-maker tool exports *only the card*, never the surrounding app UI | LOW | Render target is the existing fixed-size `PlayerTradingCard` DOM node — trivial to scope the capture to just that element |
| Correct/current data baked in | Card already shows the selected stats filter (season/tournament) at capture time | LOW (already true) | No new work — export just needs to snapshot whatever the card currently renders |

#### Differentiators (nice, not required for THIS audience)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| One-tap native share (Web Share API `navigator.share` with a `File`) | Skips the "download → open Photos → find file → share" hop on mobile; goes straight to the WhatsApp/Messages share sheet | LOW–MEDIUM | iOS Safari supports file sharing via `navigator.share`/`canShare` since iOS 15; Android Chrome has full support. **Desktop Chrome/Firefox largely do not support Web Share API** — must feature-detect (`navigator.canShare`) and fall back to plain download |
| Higher-than-viewport export resolution (render at 2x/3x) | Crisper image than a raw device screenshot, especially on non-Retina/lower-DPI displays | LOW | `html-to-image`'s `pixelRatio` option — cheap to add once the base export exists |
| Batch/whole-roster export | Coach wants all cards at once (e.g. for a team photo album) | MEDIUM–HIGH | Not requested in this milestone's scope; would need either sequential client-side capture or a server-side renderer |

#### Anti-Features (would look attractive, wrong for this app)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|------------------|-------------|
| Server-side image rendering service (headless browser / Puppeteer render endpoint) | "More reliable," pixel-perfect fonts, avoids client CORS/font issues | Real infra cost (compute, a new service, another deploy target) for a feature used a handful of times per player per season | Client-side `html-to-image` is sufficient; the card is already a simple, self-contained DOM tree with no complex CSS the library struggles with |
| Full card template/skin designer (à la Deckromancy/TCG Card Maker) | "Let parents customize the card" | Out of scope — this is a stats-display card tied to real match data, not a creative tool; customization dilutes the "official card" feel | None needed — the existing fixed maroon/platinum template *is* the differentiator already shipped in v2.6 |
| Video/animated card export | Social-media trend ("shareable card reveal") | Large complexity jump (canvas animation, video encoding) for an unvalidated ask | Static PNG covers the stated use case (WhatsApp/social sharing of a snapshot) |

#### What does in-app export actually add over a native screenshot?

This is the crux question. Broken down by the axes in the brief:

| Axis | Native screenshot | In-app export | Real delta? |
|------|--------------------|----------------|-------------|
| **Data completeness** | Identical — same DOM, same data on screen | Identical | No difference |
| **Crop precision / no-UI-chrome** | Captures full viewport: nav bar, filter bar, browser chrome (address bar on some devices) unless the user manually crops | Captures exactly the 357×476 card, nothing else | **Real, the biggest genuine delta** — but modern phone users crop screenshots constantly (this is second-nature muscle memory, not a technical skill gap) |
| **Resolution** | Native device resolution (already Retina/high-DPI on virtually every phone sold since ~2015) | Can force a fixed high pixel ratio | Marginal — screenshots are already crisp on the actual target device |
| **One-tap share** | Screenshot → Photos app → share icon → WhatsApp (2–3 taps, but a completely familiar OS-level flow) | `navigator.share` direct from the page (1 tap) *where supported* | Small, mobile-only, and not universally supported (desktop falls back to download anyway) |

**Bottom line:** the in-app export's only unambiguous win is removing UI chrome — everything else (data, resolution, "one-tap") is a wash or a marginal convenience that a screenshot-savvy parent audience barely notices. This is a low-cost, low-risk, purely client-side feature (no backend, no new tables, no auth surface) — it is cheap enough to build for a modest, real convenience win, but it is not solving a broken user need. It's polish, not a gap.

---

### B. Short Player Share URLs

#### Table stakes and what's actually being asked for

There's an important framing correction here: `/players/:id?token=<UUID>` is not a plain content link — the token **is a bearer credential** (it grants read access without login). That changes the calculus from "make the URL pretty" to "don't weaken the access-control property while making it prettier."

Looking at how similar link-sharing is actually consumed:

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Copy-link button | Already shipped (manager "Get Link", CARD-03) | — (done) | This is the true table-stakes primitive — every sharing flow starts here |
| Link works when pasted into SMS/WhatsApp/email | Already true today — long UUID URLs auto-linkify fine in every modern messaging app | — (done) | The "ugly URL" problem is aesthetic, not functional: nobody re-types these links; they're tapped from a message bubble |
| QR code for printed materials | Youth-sports orgs commonly print QR codes on flyers/team sheets linking to schedules, rosters, sign-up forms (Athletic.net, generic "QR codes for sports teams" guides) | LOW | Client-side QR generation (e.g. `qrcode.react`) encoding the *existing* token URL — no backend change, no shortening needed. QR length has no real user-facing cost; scanning doesn't care if the payload is 40 or 100 characters |

#### Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|--------------------|------------|-------|
| Native share-sheet on the "Get Link" button (`navigator.share({url})`) | Turns copy-link into a genuine one-tap "send to WhatsApp/Messages" action on mobile | LOW | Same Web Share API caveat as above — mobile wins, desktop falls back to clipboard copy (which already works) |
| QR code rendering of the existing token link | Solves the *actual* stated use case ("printed on a team sheet") directly, without touching the URL at all | LOW | This is the right tool for the "team sheet" scenario named in the brief — a short URL is not required for a QR code to be small/scannable |

#### Anti-Features

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|------------------|-------------|
| In-app short-code/redirect service (own URL shortener) | "The UUID is long and ugly" | Requires a new table + short-code generation/collision handling + a public redirect endpoint — real backend surface for a cosmetic problem. It also doesn't reduce risk: the short code still has to resolve to the same bearer token, so it's just an alias, not a smaller secret | Skip it — see build-vs-defer note below |
| External URL-shortener service (bit.ly, TinyURL, etc.) for the token link | Zero engineering cost, looks like the "easy" answer | **This is a genuine (if minor) security/privacy regression, not just extra complexity.** A player-access token URL is a bearer credential; routing it through a third party means that third party's database durably stores a mapping to a live access-granting link, and (per Phase 52's existing decision) these tokens are **not revocable on deactivation** — so a leaked/scraped short-code mapping has no cleanup path. Also fragile: shortener outages or link-rot policies (some free shorteners expire links) would silently break player access | Copy-link (already shipped) + QR code covers the same convenience without a third party ever seeing the token |
| Cosmetic-only short code (e.g. base62 hash of the player id) that's still guessable/short enough to enumerate | "Make it look nicer" | If the short code is derived from something low-entropy (sequential ID, short hash), it weakens the access-control property the UUID currently provides — turns a token-based access model into a guessable-ID model | If shortening is ever pursued, the short code must carry equivalent entropy to the UUID (i.e., it isn't actually "short" in any way that matters for pasting) — which defeats the original motivation |

#### Is a short URL even the real need?

Re-reading the brief's own framing: the actual pain points named are "share via text message," "WhatsApp," or "printed QR on a team sheet." None of those three actually require a *shorter string*:
- **Texting/WhatsApp:** links are tapped, not typed or read aloud — length is invisible to the recipient's experience.
- **Printed QR:** QR codes absorb arbitrary-length payloads with no perceptible difference in scan reliability or visual complexity at typical URL lengths (this is a non-issue up to a few hundred characters).

The only place a short URL would matter is a link **read aloud verbally** or **manually retyped from print** — a genuinely rare path for this audience. So the "short URL" ask, taken literally, is solving for a scenario (verbal/manual retyping) that isn't actually one of the three sharing channels named. The real underlying needs — "make it easy to send" and "make it printable" — are already served by copy-link (shipped) + a QR code (cheap to add) without introducing a new redirect surface or a third-party credential leak.

---

## Feature Dependencies

```
[Card image export]
    └──uses──> [existing PlayerTradingCard fixed-size DOM] (already shipped, no dependency work needed)

[Native share-sheet on Get Link]
    └──enhances──> [existing "Get Link" copy-to-clipboard button] (CARD-03, already shipped)

[QR code for token URL]
    └──uses──> [existing /players/:id?token=<UUID> link] (already shipped, no backend change)

[In-app URL shortener] ──conflicts──> [Phase 52 decision: tokens are not revocable]
    (a shortener's mapping table becomes a second, non-revocable copy of live access)

[External URL-shortener] ──conflicts──> [access-token confidentiality]
    (routes a bearer credential through a third party's logs/database)
```

### Dependency Notes

- **Card export uses the existing card DOM:** no new component, no new API call — this is a pure client-side add-on to something already fully built (v2.6 CARD-11–15).
- **Native share-sheet enhances Get Link:** it's additive, not a replacement — desktop and unsupported browsers keep the current copy-to-clipboard behavior via feature detection.
- **QR code uses the existing token URL as-is:** shortening is not a prerequisite for QR — this decouples "make it printable" from "make it short," which is the key insight for the build-vs-defer call.
- **Both shortener approaches conflict with the token model:** the current design intentionally treats the token as a durable, non-revocable bearer credential (Phase 52). Any shortening approach that stores or forwards that token to a new subsystem (in-app table or third party) either weakens confidentiality (external) or adds surface without reducing risk (internal alias, since it must preserve full entropy to stay safe).

---

## MVP Definition

### Launch With (if building at all)

- [ ] **Card image download button** on `PlayerTradingCard` — client-side `html-to-image` capture of the card DOM node → PNG blob → browser download. No backend change.
- [ ] **QR code render** next to the existing "Get Link" button, encoding the current `/players/:id?token=` URL as-is — client-side only (`qrcode.react` or equivalent), no backend change.

### Add After Validation

- [ ] `navigator.share` progressive enhancement on both the card-download button and the Get Link button (feature-detected via `canShare`; falls back to today's download/copy behavior everywhere it's unsupported).

### Explicitly Defer / Do Not Build

- [ ] In-app short-code/redirect system — cosmetic win, real backend surface, no reduction in actual sharing friction (see analysis above).
- [ ] External URL-shortener integration — same cosmetic win plus a genuine confidentiality regression on a non-revocable access token.
- [ ] Server-side card image rendering — unneeded infra for a rarely-used, purely visual export.
- [ ] Whole-roster batch card export — unrequested scope expansion.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|----------------------|----------|
| Card image download (client-side) | MEDIUM (real but marginal over screenshot) | LOW | P2 |
| QR code for existing token link | MEDIUM (directly serves the named "team sheet" use case) | LOW | P2 |
| Native share-sheet enhancement | LOW–MEDIUM (mobile-only convenience) | LOW | P3 |
| In-app URL shortener | LOW (solves a non-problem) | MEDIUM–HIGH | Do not build |
| External URL-shortener | LOW (solves a non-problem, adds risk) | LOW effort / HIGH risk | Do not build |

## Competitor Feature Analysis

| Feature | Trading-card-maker apps (Ultimate Card Creator, Deckromancy, etc.) | Youth-sports platforms (TeamSnap, SportsEngine, GameChanger) | Our approach |
|---------|----------------------------------------------------------------|----------------------------------------------------------------|--------------|
| Card image export | Core feature — download + direct social share (WhatsApp/X/Facebook) is the entire product | Not a distinct feature — general "photo sharing" only | Client-side download button, no template editor, no server render |
| Short/shareable links | Some tools generate a "live link or QR code" as an alternative to file download | Team invite codes / QR onboarding codes are common (Athletic.net, GroupMe) — but these are *join codes*, not per-player access tokens | QR code of the existing token URL; no shortener |

## Sources

- [MDN — Navigator: share() method](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share)
- [MDN — Navigator: canShare() method](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/canShare)
- [web.dev — How to share files](https://web.dev/patterns/files/share-files)
- [web.dev — Integrate with the OS sharing UI with the Web Share API](https://web.dev/web-share/)
- [caniuse.com — Web Share API](https://caniuse.com/web-share)
- [Medium — Why replacing html2canvas with html-to-image](https://medium.com/better-programming/heres-why-i-m-replacing-html2canvas-with-html-to-image-in-our-react-app-d8da0b85eadf)
- [npm-compare — dom-to-image vs html-to-image vs html2canvas](https://npm-compare.com/dom-to-image,html-to-image,html2canvas)
- [TeamSnap app listing](https://apps.apple.com/us/app/teamsnap/id393048976), [SportsEngine features](https://www.sportsengine.com/hq/features/mobile-app/), [TeamLinkt](https://teamlinkt.com/sports-management-software/team-app) — youth-sports sharing feature baseline
- [QRNova — QR Codes for Sports Teams and Athletic Events](https://qrnova.pro/blog/qr-codes-for-sports-teams-and-athletic-events)
- [Athletic.net — Additional Ways to Share Team Code](https://support.athletic.net/article/39t6f4riu6-additional-ways-to-share-team-code)
- [Ultimate Card Creator (App Store)](https://apps.apple.com/us/app/ultimate-card-creator/id6480251529), [AI Trading Card Generator](https://www.template.net/ai-trading-card-generator) — card-export/share pattern baseline
- [ByteByteGo — Design a URL Shortener](https://bytebytego.com/courses/system-design-interview/design-a-url-shortener) — short-code + redirect design pattern reference
- [Short.io blog — self-hosted vs. hosted shortener tradeoffs](https://blog.short.io/how-short-io-is-better-than-self-hosted-link-shorteners/)

---
*Feature research for: Futbold v3.4 — card image export & short share URL evaluation*
*Researched: 2026-07-01*

---

## Build-vs-Defer signal (features view)

**Card image download — BUILD (small).** The only genuine advantage over a native screenshot is removing UI chrome around the card; resolution and data-completeness are non-issues (screenshots are already high-DPI and show identical data), and "one-tap share" is a marginal, mobile-only, partially-supported bonus (Web Share API file sharing is solid on iOS/Android but largely absent on desktop browsers). That said, the chrome-removal win is real, the audience (parents on phones) will use it occasionally but repeatedly across a season, and the implementation is cheap and purely client-side (`html-to-image` on the existing fixed-size card DOM, no backend, no new tables, no auth surface). Recommend building a minimal version — download button only, PNG, no template editor, no server rendering, no batch export — and treating `navigator.share` as an optional, feature-detected enhancement rather than a requirement.

**Short player share URLs — DEFER the shortener; build the QR code instead.** The premise conflates "the URL is long" with "sharing is hard," but neither texting nor WhatsApp sharing is actually impacted by URL length (links are tapped, never typed or read aloud), and QR codes — the one channel from the brief that's genuinely about printed/physical sharing — don't need a short URL either; they encode the existing token URL exactly as well as a short one. Meanwhile, both shortening approaches carry real downsides disproportionate to a cosmetic win: an in-app shortener adds a new stateful subsystem (short-code table, generation, resolution endpoint) to solve a non-problem, and an external shortener routes a non-revocable bearer credential (per the existing Phase 52 decision that tokens survive deactivation) through a third party's logs — a small but real confidentiality regression on an access-granting link. Recommend: do not build a shortener of either kind; instead ship a client-side QR code next to the existing "Get Link" button, which directly satisfies the named "printed team sheet" use case at near-zero cost and risk.
