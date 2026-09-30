---
phase: "111"
slug: "copy-link-feedback"
status: approved
shadcn_initialized: true
preset: "new-york / slate / lucide (frontend/components.json)"
created: "2026-09-28"
---

# Phase 111 — UI Design Contract

> Visual and interaction contract for `GetLinkDialog`'s Copy button (SHARE-03). This is a
> one-component, one-requirement phase — the contract below is sized to that: it locks only what
> the planner/executor would otherwise decide ad hoc (icon swap, timing constant, error copy,
> width stability, a11y announcement). It does not re-derive the whole app's design system.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | shadcn |
| Preset | new-york style, slate base, CSS variables, no prefix (`frontend/components.json`) |
| Component library | Radix UI primitives via shadcn/ui (`radix-ui@1.5.0`) |
| Icon library | lucide-react@0.575.0 (already a dependency — `Copy`, `Download` imported today; `Check` is the one new import, same package) |
| Font | System default (Tailwind v4 preflight sans-serif stack) — no custom font token defined anywhere in `src/index.css`; unchanged by this phase |

---

## Component Inventory

Enumerated by `find frontend/src/components/ui -maxdepth 1 -name '*.tsx' ! -name '*.test.tsx'` —
16 files (14 shadcn-registry components + 2 project-authored: `brand-table.tsx`,
`multi-select-dropdown.tsx`) — `radix-ui@1.5.0` / `lucide-react@0.575.0` — 2026-09-28.

Non-exhaustive — only the entries this phase touches or reuses are listed. The executor may use
anything the design system exports; checking for a component outside this table is expected, not
an exception.

| Component | Import path | Notes |
|-----------|-------------|-------|
| Button | `@/components/ui/button` | `variant="outline" size="sm"` unchanged (D-02) — only the icon and label children swap between idle/success states |
| Dialog / DialogContent / DialogHeader / DialogTitle / DialogDescription | `@/components/ui/dialog` | Unchanged. Feedback renders **inside** this existing dialog body — the SHARE-03 boundary that rules out a toast |
| Native `<input readOnly>` (not the shadcn `Input` component) | n/a — `GetLinkDialog.tsx` hand-rolls this element | Gains a `React.useRef<HTMLInputElement>` for D-04's programmatic `.select()` on copy failure; className (`select-all`, muted bg, mono text) is unchanged |

---

## Spacing Scale

Declared values (must be multiples of 4) — app-wide default, unchanged by this phase:

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon gaps, inline padding |
| sm | 8px | Compact element spacing (existing `gap-2` on the URL+Copy row) |
| md | 16px | Default element spacing (existing `space-y-3`/`space-y-4` in the dialog body) |
| lg | 24px | Section padding |
| xl | 32px | Layout gaps |

Exceptions: none. This phase adds no new spacing values — it reuses the row's existing `gap-2`
and the dialog body's existing `space-y-3`.

---

## Typography

Reused from the existing `qrError` and URL-row text — no new sizes or weights are introduced.

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Body / error text | 14px (`text-sm`) | 400 (regular) | 1.5 |
| Button label ("Copy" / "Copied") | 14px (`text-sm`, Button default) | 500 (Button default `font-medium`) | 1.5 |

No heading or display text is touched by this phase.

---

## Color

App-wide default (60/30/10), unchanged by this phase — listed for completeness since the
destructive token is the one this phase actively reuses:

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | `--background` (oklch, near-white / near-black in dark mode) | Page/dialog background — untouched |
| Secondary (30%) | `--muted` | The read-only URL input's background — untouched |
| Accent (10%) | `--primary` / `--ring` | Reserved for: focus rings, primary buttons elsewhere in the app. **Not used by this phase** — D-02 explicitly rejects a success color for the "Copied" state |
| Destructive | `--destructive` (`text-destructive`) | The copy-failure message, styled exactly like the existing `qrError` paragraph — no new color token |

Accent reserved for: focus rings and primary-variant buttons app-wide. The Copy button stays
`variant="outline"` in both idle and success states — no accent or success color is introduced.

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Copy button — idle | `Copy` icon + text **"Copy"** (replaces today's icon-only button whose "Copy" text is `sr-only`) |
| Copy button — success (~2000ms) | `Check` icon + text **"Copied"**, then reverts to idle |
| Error state | **"Couldn't copy — select the link and copy it manually"** — `role="alert"`, `<p className="text-sm text-destructive">`, same shape as the existing `qrError` message. Tells the user what to do because D-04 has already auto-selected the input text for them |
| Destructive confirmation | N/A — no destructive action in this phase (Regenerate's existing confirmation step is untouched) |
| Primary CTA (unchanged) | "Generate Link" / "Regenerate" — not modified by this phase |

---

## Interaction & Timing Contract

> Locks the discretion items named in `111-CONTEXT.md`'s "Claude's Discretion" so the planner
> doesn't re-decide them.

| Property | Value |
|----------|-------|
| Timer constant | `COPY_FEEDBACK_TIMEOUT_MS = 2000` — module-level const beside the existing `QR_RASTERIZE_TIMEOUT_MS`, same naming convention |
| Repeat click during success | Clicking Copy again while "Copied" is showing copies again and restarts the 2000ms window; the prior `setTimeout` is cleared first (D-08) — no early flicker back to "Copy" |
| Button width stability | Add `min-w-24` (96px) to the Copy button so the "Copy"→"Copied" label swap does not reflow the URL input beside it (D-01 intent: "keeps the button width near-constant") |
| Screen-reader announcement | `aria-live="polite"` on the `Button` itself — mirrors the Download QR button's existing treatment in the same file (`aria-live="polite"` on that `Button`, not a separate visually-hidden region) |
| Failure — visual | Same row layout; the error `<p>` renders below the URL+Copy row, same position `qrError` occupies below the QR/Download row |
| Failure — input select | URL `<input>` gets a new `React.useRef<HTMLInputElement>`; on failure, call `.select()` on it so Ctrl/⌘+C works immediately (D-04) — the input already has `select-all` styling, this completes the manual path |
| Failure — persistence | Stays visible until the next Copy click, a successful Regenerate, or the dialog closing (D-06) — no auto-hide timeout. A subsequent **successful** copy clears it |
| Missing `navigator.clipboard` | Treated identically to a rejected `writeText()` promise — same message, same auto-select (D-05). Today this throws an uncaught `TypeError` with no visible effect; that path is closed |
| No `document.execCommand('copy')` fallback | Rejected (D-07) — deprecated API, a second code path to test for no material benefit here |
| Reset on close / Regenerate | Closing the dialog and a successful Regenerate both clear the "Copied" state and the copy error immediately (alongside the existing `qrError`/`qrDownloading` resets in the `!open` branch and in `generateMutation.onSuccess`) (D-09). The pending revert `setTimeout` is also cleared on unmount |
| No new dependency | `Check` comes from the already-installed `lucide-react` package (same import line as `Copy`, `Download`) — no toast library, no new npm package (SHARE-03 boundary) |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official (`@shadcn`) | none new — `Button` and `Dialog` are already installed, no new component added this phase | not required |

No third-party registries are declared or used in this phase. The one new import (`Check`) comes
from `lucide-react`, an already-vetted, already-installed dependency — not a registry block.

---

## UI Considerations

> Written by the orchestrator after verification from the UI-consideration probe
> (4 elements, 16 candidates). Filtered against what this phase changes: 5 specified, 11 dismissed.
> Error/empty COPY lives in the Copywriting Contract above; these rows cover state only.

| # | Element | Category | Status | Truth / reason |
|---|---------|----------|--------|----------------|
| UC-1 | Copy button | populated | resolved (explicit) | After a successful `writeText`, the Copy button shows the `Check` icon and the label "Copied" for `COPY_FEEDBACK_TIMEOUT_MS` (2000ms), then reverts to `Copy` + "Copy"; a repeat click restarts the window |
| UC-2 | Copy button | error | resolved (explicit) | A rejected `writeText` or a missing `navigator.clipboard` renders the Copywriting Contract's error row (`role="alert"`, `text-destructive`) below the URL+Copy row and selects the URL input; the button does not show "Copied" |
| UC-3 | Copy button | loading | resolved (explicit) | No pending indicator while `writeText` resolves — the button stays enabled and shows "Copy" until the promise settles |
| UC-4 | Copy button + URL row | overflow | resolved (explicit) | At a 360px viewport (the narrow reference width since Phase 110; 320px is not a target) and on desktop, the URL+Copy row stays inside DialogContent's content box in both the Copy and Copied states. Two classes do it together: `min-w-0` on GetLinkDialog's `space-y-4` wrapper (DialogContent's grid item) and `min-w-0` on the URL input beside `flex-1`, while the Copy button keeps `min-w-24 shrink-0`. The proof is in a real browser, comparing the row's and the button's right edges with DialogContent's content-box right edge (111-02-PLAN.md's M), not jsdom. Amended by 111-02 (G-111-4): the original put `min-w-0` on the input only and measured the row against itself (`scrollWidth` vs `clientWidth`) at 320px, which cannot see a row wider than the dialog. |
| UC-5 | Copy error message | long-text | resolved (explicit) | The error paragraph wraps onto multiple lines at narrow widths; it is never truncated or given `truncate`/ellipsis |
| UC-6 | Dialog title | overflow | resolved (explicit) | DialogTitle carries `pr-8`, so no player name runs under DialogContent's close button (`top-4 right-4`) at any width, with M's `titleRoom` 0 or more at 360px and on desktop. Added by 111-02 (G-111-4, Phase 92-04 pattern) |

**Dismissed (11):**

- Copy button — empty, long-text: the button only renders inside the token-exists branch, and its label is one of two fixed short strings covered by UC-4's width contract.
- Copy error message — overflow: covered by UC-5 (wraps, cannot overflow horizontally).
- URL input — empty, loading, error, partial, overflow, long-text: this surface is unchanged apart from the `.select()` ref (UC-2) and `min-w-0` (UC-4); its existing long-URL behaviour (horizontal scroll inside a read-only input) is pre-existing, not this phase's.
- Close/Regenerate reset — overflow, long-text: a state-reset behaviour with no rendered content.

---

## Checker Sign-Off

- [x] Dimension 1 Copywriting: PASS
- [x] Dimension 2 Visuals: PASS
- [x] Dimension 3 Color: PASS
- [x] Dimension 4 Typography: PASS
- [x] Dimension 5 Spacing: PASS
- [x] Dimension 6 Registry Safety: PASS
- [x] Dimension 7 Inventory Provenance: PASS

**Approval:** approved 2026-09-28 (gsd-ui-checker, 7/7 PASS, no recommendations)
