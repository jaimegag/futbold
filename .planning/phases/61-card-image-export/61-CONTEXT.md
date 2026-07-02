# Phase 61: Card Image Export - Context

**Gathered:** 2026-07-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver a client-side export of the player trading card as an image. From a player's Card view — in both the manager layout and the token-viewer (public) layout — a control produces an image of **just the 357×476 card** (no nav bar, no filter/toggle chrome). On supported mobile browsers the native share sheet is offered (Web Share API, feature-detected); download is the desktop fallback. Rendered client-side with `html-to-image`.

**In scope:** the export control + its rendering, filename/format, edge-state gating, mobile share vs desktop download, and the Cloudflare R2 bucket CORS policy needed so the cross-origin card background + player photo don't taint the canvas.

**Out of scope (own phases / already done):** any trading-card visual redesign (card visuals are unchanged — 357×476, platinum/maroon, per sketch-findings); sharing the *link* / QR code (Phase 62); a server-side/headless-Chromium render path; a bespoke solid-panel export variant (the flat frosted-panel export is accepted).
</domain>

<decisions>
## Implementation Decisions

### Export control — placement & label
- **D-01:** The control is a button centered **directly below the card**, rendered **inside `PlayerTradingCard`** so both the manager and token-viewer card views get it automatically with no duplication. It must sit outside the captured node (the ref/capture target is the 357×476 card shell `div` only), so the button never appears in the exported image.
- **D-02:** **Adaptive label + icon by platform:** when Web Share is available (mobile), show "Share card" with a share icon; otherwise (desktop) show "Save card" with a download icon. `lucide-react` is available (`Share2`, `Download`).

### Filename & format
- **D-03:** Export as **PNG** (lossless — keeps the small platinum text, 2px silver borders, position badges, and stat numbers crisp; JPEG softens them). File size is bounded by the spike-tuned `pixelRatio`.
- **D-04:** Downloaded filename is **`{slugified-player-name}-card.png`** (e.g. `jane-doe-card.png`). No jersey number, filter, or date in the name. Same-name collisions overwrite harmlessly.

### Edge-state behavior
- **D-05:** **Disable the control while the card shows `—` placeholders** — i.e. an incomplete/empty filter selection or still-loading stats (maps to the card's existing `isEmptySelection || isLoading`). **Allow export otherwise, including a legitimate "No stats for this selection" result** — a zero-stats card is a complete, valid card. Do NOT block on zero stats.

### Mobile share & failure UX
- **D-06:** **Web Share payload is the image file only** — no title text, no URL. This matches "download an image" and avoids a token viewer re-sharing their own private `/players/:id?token=` access token. (Sharing the link is Phase 62's QR job.)
- **D-07:** **Feedback via spinner + inline error**, matching the app's existing inline-feedback pattern (`GetLinkDialog`), NOT a toast system. While rendering: disabled/spinner state on the button. On failure (e.g. tainted-canvas/CORS, or a real render error): a brief inline message near the button (e.g. "Couldn't export — try again"). **Do not add a toast/sonner dependency for this phase.** A user-cancelled Web Share (`AbortError`) is not an error — swallow it silently.

### Claude's Discretion
- Exact spinner/disabled visual treatment and inline error copy wording.
- The slugify implementation for the filename (lowercase, spaces/diacritics → hyphens).
- The precise `pixelRatio` value — set by the research spike (see Canonical References), tuned for a crisp but bounded file.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase requirements & scope
- `.planning/ROADMAP.md` §"Phase 61: Card Image Export" — goal, 5 success criteria, the `html-to-image` spike research flag, and UI hint.
- `.planning/REQUIREMENTS.md` — **SHARE-01** (the locked requirement: client-side `html-to-image`, card-only capture, mobile share + download fallback, flat frosted-panel export accepted, R2 CORS required).

### Capture target & integration
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — the card component; the 357×476 card shell `div` (the 3-layer absolute stack, currently starting at the comment "Card shell — fixed 357x476px") is the exact capture node. The filter Select row above it is outside the shell and must stay excluded. Card state `isEmptySelection` / `isLoading` drive D-05.
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — where `PlayerTradingCard` is embedded in both the manager layout (§5) and the token/external layout (§6); confirms the control gets both contexts for free by living inside the card component.

### Design system (card visuals — do not change)
- `.claude/skills/sketch-findings-futbold/SKILL.md` — validated card design (357×476, platinum `#b8b8c8` / maroon `#450a0a`, frosted panel `rgba(0,0,0,0.25)` + `blur(10px)`, `VITE_CARD_TEMPLATE_URL` background). The frosted panel exporting as a flat tinted strip is the known/accepted fidelity gap.

### External infra
- Cloudflare R2 bucket CORS policy — must allow the app origin so the cross-origin card background (`VITE_CARD_TEMPLATE_URL`) and player `photoUrl` don't taint the canvas. Success criterion #3 requires the export to succeed against a real prod R2 URL. (No existing doc; planner should capture the CORS config as a deliverable.)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerTradingCard.tsx`: the card shell `div` is already a self-contained, fixed-size (357×476), deterministic node — ideal single capture target via a `ref`. No layout depends on viewport width.
- `lucide-react`: already a dependency (`Download`, `Share2` icons available) — used elsewhere via `ChevronDown/Up`, `Copy`, `Pencil`.
- `GetLinkDialog.tsx`: the reference pattern for inline, non-toast success/failure feedback (D-07).
- `@/components/ui/button` (shadcn Button) for the control.

### Established Patterns
- Card renders identically in manager + token views through one `PlayerTradingCard` component — a control placed inside it (D-01) needs no per-layout duplication.
- No toast/sonner system exists; feedback is inline (D-07 honors this).
- Env-driven assets: `VITE_CARD_TEMPLATE_URL` (card background) and player `photoUrl` are the cross-origin images that make R2 CORS mandatory.

### Integration Points
- New export logic lives inside `PlayerTradingCard`; the capture ref attaches to the existing card-shell `div`.
- `html-to-image` is a new frontend dependency (not currently installed).
- Web Share feature detection (`navigator.canShare?.({ files })`) selects share-vs-download at runtime and drives the D-02 adaptive label.

</code_context>

<specifics>
## Specific Ideas

- Begin with the ROADMAP-flagged ~10-min `html-to-image` spike against the real `PlayerTradingCard` to confirm the only fidelity gap is the known frosted-panel blur and to set `pixelRatio`.
- Capture node = the 357×476 card shell only; the filter Select row and the new export button both stay outside it.
- Filename example the user approved: `jane-doe-card.png`.

</specifics>

<deferred>
## Deferred Ideas

- Sharing the player **link / QR code** (rather than the image) — that's Phase 62 (SHARE-02).
- Encoding the active filter (season/tournament) or jersey number into the filename — considered and declined (D-04).
- Including a title/URL in the Web Share payload — declined for token-leak safety (D-06).
- A toast/notification system — declined for this phase (D-07); inline feedback is sufficient.

None of these are blockers — discussion stayed within phase scope.

</deferred>

---

*Phase: 61-card-image-export*
*Context gathered: 2026-07-02*
