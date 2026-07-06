---
phase: 61-card-image-export
reviewed: 2026-07-04T00:00:00Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - frontend/src/lib/slugify.ts
  - frontend/src/lib/slugify.test.ts
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - docs/CLOUDFLARE-R2-SETUP.md
  - frontend/package.json
findings:
  critical: 0
  warning: 2
  info: 4
  total: 6
status: issues_found
---

# Phase 61: Code Review Report

**Reviewed:** 2026-07-04T00:00:00Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Reviewed the client-side card export feature added in this phase: `slugify()` filename
sanitization, the `handleExport` export/share flow in `PlayerTradingCard.tsx`, its test
coverage, the new Cloudflare R2 CORS runbook section, and the `html-to-image` dependency
addition.

The security-sensitive areas called out in scope check out:
- `slugify()` strips all non-`[a-z0-9]` characters (after NFD/diacritic stripping) into hyphens
  and falls back to `'player'` on an empty result, so control characters, `/`, `\`, `..`, and
  non-Latin scripts can never survive into the `download` attribute or `File` name — no path
  traversal or filename injection is possible from an untrusted `player.name`.
- The Web Share payload is `{ files: [file] }` only — no `title`/`text`/`url` — so a token
  viewer's `/players/:id?token=` URL can never round-trip through the OS share sheet (D-06
  confirmed by both code and `PlayerTradingCard.test.tsx`).
- `(pointer: coarse)` gating for the share-vs-download branch is defensively coded (four
  `typeof` guards before touching `navigator`/`window`), and `cacheBust: true` is correctly
  paired with `toBlob` to avoid the documented opaque-cache canvas-taint pitfall.
- The `backgroundColor: '#000000'` fill was a deliberate, documented tradeoff (guards the
  border-radius clip corners; card content is opaque everywhere else) — not a defect.

Two real robustness gaps remain in the export/download path (see Warnings), plus a handful of
minor quality items. Nothing here blocks the phase, but the Warnings should be fixed before this
ships broadly, since neither is exercised by the current test suite (jsdom fully mocks
`URL.createObjectURL`/`click()`/errors, so these two behaviors have never actually executed).

## Warnings

### WR-01: Object URL revoked synchronously right after `a.click()` — real cross-browser download-reliability risk

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:111-118`
**Issue:** In the desktop download fallback:
```ts
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = filename;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
```
`URL.revokeObjectURL(url)` is called in the same synchronous tick as `a.click()`. This is a
long-documented cross-browser flakiness pattern: some browsers (historically Firefox, and
intermittently Safari) initiate the blob read asynchronously off the click event, and revoking
the object URL before that read completes can silently truncate or fail the download —
especially for a larger payload like a `pixelRatio: 3` rasterized PNG of a 357×476 card (which
can run into several hundred KB to a few MB). This exact code path is never exercised by the
test suite because `PlayerTradingCard.test.tsx` stubs `URL.createObjectURL`/`URL.revokeObjectURL`
with no-ops and never asserts ordering or actually downloads bytes, so a regression or a
browser-specific failure here would go undetected by CI.
**Fix:** Defer the revoke to the next tick (or `a.onclick`) instead of calling it inline:
```ts
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
// Defer revocation so the browser's download stream has a chance to read the blob first
// (immediate revocation is a known cause of silently-truncated downloads in some browsers).
setTimeout(() => URL.revokeObjectURL(url), 0);
```

### WR-02: All export failures are swallowed into one generic message with no diagnostic logging

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:120-124`
**Issue:**
```ts
} catch {
  setExportError("Couldn't export — try again");
} finally {
  setExporting(false);
}
```
The catch has no bound parameter and no logging, so every distinct failure mode — a tainted
canvas (CORS misconfiguration on the R2 bucket), a `navigator.share` permission/policy denial
that isn't `AbortError`, a network failure fetching the cross-origin background/photo, or a
`toBlob` producing `null` — collapses into the same opaque user-facing string with zero signal
left behind for engineers. Given this phase's own CORS runbook documents multiple ways this
export can fail in production (r2.dev vs. custom-domain CORS behavior, stale edge/browser
caches), losing the underlying `err` makes those failures effectively undebuggable from
production reports alone.
**Fix:**
```ts
} catch (err) {
  console.error('[card-export] export failed:', err);
  setExportError("Couldn't export — try again");
} finally {
  setExporting(false);
}
```

## Info

### IN-01: `canShareFiles` is recomputed on every render with a fresh probe `File`

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:71-77`
**Issue:** `canShareFiles` is a plain `const` in the render body, so every re-render (e.g. every
stats refetch, tab switch, or filter change) re-invokes `navigator.canShare()` with a newly
allocated zero-byte `File`. Device share capability doesn't change within a session, so this
work is unnecessary on each render.
**Fix:** Compute once with `useMemo(() => ..., [])` (or `useState(() => ...)` lazy initializer)
since the inputs (`navigator`, `window.matchMedia`) don't change across the component's lifetime.

### IN-02: Zero-byte probe `File` may not reflect `canShare`'s real-file behavior on every UA

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:71-77, 98`
**Issue:** The button label/icon is decided from `navigator.canShare({ files: [probe] })` where
`probe` is a 0-byte `File`. If some UA's `canShare` implementation gates on file size/type more
strictly than "MIME type only," the label chosen up front (`canShareFiles`) could disagree with
the real check performed at click time (`navigator.canShare?.({ files: [file] })` with the actual
PNG). The code already handles the mismatch gracefully (falls through to the anchor-download
`else` branch), so this is not a functional bug, but it means "Share card" could occasionally be
shown on a device that silently downloads instead of sharing.
**Fix:** Optional — if this proves to matter in practice, use a non-empty probe (e.g. a 1×1 PNG
data blob) so the up-front check and the real check are testing equivalent file shapes.

### IN-03: No `aria-live` region around the exporting/spinner state change

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:601-609`
**Issue:** The button's visible content swaps between icon+label and a spinner+"Exporting...",
but nothing marks this region as a live announcement zone, so screen reader users may not be
notified that an export started/finished beyond whatever the button's own focus/label change
happens to surface.
**Fix:** Wrap the button (or a sibling status node) with `aria-live="polite"` / `role="status"`
if accessibility parity for this control is in scope for the phase.

### IN-04: `slugify` test suite doesn't cover whitespace-only or fully non-Latin-script input

**File:** `frontend/src/lib/slugify.test.ts`
**Issue:** Existing tests cover empty string and all-ASCII-symbol input (both correctly fall back
to `'player'`), but there's no test for a whitespace-only name (`'   '`) or a name composed
entirely of non-Latin script (e.g. `'日本語'`) — both of which also collapse to the `'player'`
fallback per the current implementation, but aren't directly asserted.
**Fix:**
```ts
it('falls back to "player" for whitespace-only input', () => {
  expect(slugify('   ')).toBe('player');
});

it('falls back to "player" for a name with no ASCII-representable characters', () => {
  expect(slugify('日本語')).toBe('player');
});
```

---

_Reviewed: 2026-07-04T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
