# Phase 62: Shareable QR Code - Pattern Map

**Mapped:** 2026-07-05
**Files analyzed:** 2 (1 modified component, its co-located test file — no other files expected)
**Analogs found:** 2 / 2 (component modification has two partial analogs combined: `GetLinkDialog.tsx` itself for placement/feedback, Phase 61's `PlayerTradingCard.tsx` for the SVG→PNG serialize-and-download mechanics)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `frontend/src/features/roster/GetLinkDialog.tsx` (modified — add QR render + "Download QR" button inside the "token exists" block) | component | event-driven (client-side render + browser download, no HTTP) | same file (self — extend existing "token exists" block) for placement/feedback; `frontend/src/features/player-detail/PlayerTradingCard.tsx` (Phase 61, lines 83-134) for the SVG→canvas→PNG + anchor-download mechanics | role-match (self is exact for placement/inline-feedback shape; Phase 61 is exact for the "serialize client-rendered graphic → Blob → filename → anchor download" mechanism, since no prior file does SVG-to-PNG conversion) |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` (new — no test file currently exists for this component) | test | request-response / event-driven (mocked DOM APIs) | `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (lines 326-490, the `SHARE-01: card image export` describe block) | role-match (closest existing test of "render client-side graphic, click download button, assert filename/anchor/blob behavior"; `frontend/src/features/roster/PlayerTable.test.tsx` is the only other test in this directory but covers table rendering, not dialog/download behavior) |
| `frontend/src/lib/slugify.ts` (existing — reuse as-is, no changes) | utility | transform (pure function) | already used by `GetLinkDialog.tsx`'s sibling feature (Phase 61); import directly, do not duplicate | exact (this file already exists and is exactly what D-03's filename slug needs — `` `${slugify(player.name)}-qr.png` `` mirrors Phase 61's `` `${slugify(player.name)}-card.png` `` at `PlayerTradingCard.tsx:99`) |

**Note on scope:** CONTEXT.md's `<code_context>` and canonical refs confirm this phase touches exactly one component (`GetLinkDialog.tsx`) plus its dependency additions (`qrcode.react`, new in `package.json`). No new route, no backend change, no new API call. `slugify.ts` requires zero changes — it is a already-shipped, already-imported-elsewhere pure function; `GetLinkDialog.tsx` just adds its own `import { slugify } from '@/lib/slugify';` line.

## Pattern Assignments

### `frontend/src/features/roster/GetLinkDialog.tsx` (component, event-driven)

**Analog 1 (placement + inline feedback + button conventions):** the file itself, `frontend/src/features/roster/GetLinkDialog.tsx`
**Analog 2 (SVG→PNG serialize + download mechanics):** `frontend/src/features/player-detail/PlayerTradingCard.tsx:83-134` (Phase 61's `handleExport`)

**Current imports** (lines 1-14, extend with QR lib + `Download` icon + `slugify`):
```typescript
// Existing (frontend/src/features/roster/GetLinkDialog.tsx:1-14)
import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { playerViewApi } from '@/api/playerView';
import { queryKeys } from '@/lib/queryKeys';
import type { Player } from '@/types/player';

// NEW additions for this phase:
import { Download } from 'lucide-react';           // co-import with existing Copy, same line — matches
                                                      // Phase 61's "co-locate icon imports" convention
                                                      // (PlayerTradingCard.tsx:4 `import { Share2, Download } from 'lucide-react';`)
import { QRCodeSVG } from 'qrcode.react';             // NEW dependency (D-06) — SVG mode component
import { slugify } from '@/lib/slugify';              // reuse verbatim (PlayerTradingCard.tsx:10)
```

**Where `shareUrl` is already computed** (lines 56-58) — the QR's `value` prop is this exact string, no new plumbing:
```typescript
// Existing, unchanged (frontend/src/features/roster/GetLinkDialog.tsx:56-58)
const shareUrl = generatedToken && player
  ? `${window.location.origin}/players/${player.id}?token=${generatedToken}`
  : null;
```

**Placement pattern (D-01)** — the QR + Download button attach inside the existing "token exists" block (lines 119-140), directly below the URL+Copy row, as siblings within the same `<div className="space-y-3">`:
```typescript
// Existing structure to extend (frontend/src/features/roster/GetLinkDialog.tsx:119-140)
) : (
  // Token exists — show URL + copy + regenerate
  <div className="space-y-3">
    <div className="flex gap-2">
      <input
        readOnly
        value={shareUrl ?? ''}
        className="flex-1 rounded-md border bg-muted px-3 py-1.5 text-sm font-mono text-muted-foreground select-all"
      />
      <Button variant="outline" size="sm" onClick={handleCopy} title="Copy link">
        <Copy className="h-4 w-4" />
        <span className="sr-only">Copy</span>
      </Button>
    </div>

    {/* NEW: QR render (D-01, D-04, D-05) — always visible in this block only,
        below the URL+Copy row. ref lets the download handler read the <svg> DOM node. */}
    <div className="flex flex-col items-start gap-2">
      <QRCodeSVG
        ref={qrRef}
        value={shareUrl ?? ''}
        size={180}
        level="M"
        bgColor="#ffffff"
        fgColor="#000000"
        aria-label={`QR code for ${player?.name ?? 'player'}'s share link`}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={qrDownloading}
        onClick={handleDownloadQr}
      >
        {qrDownloading ? (
          <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        {qrDownloading ? 'Preparing...' : 'Download QR'}
      </Button>
      {qrError && (
        <p role="alert" className="text-sm text-destructive">{qrError}</p>
      )}
    </div>

    <Button
      variant="outline"
      size="sm"
      onClick={() => setConfirmRegenerate(true)}
    >
      Regenerate
    </Button>
  </div>
)
```
Note: `qrcode.react`'s `QRCodeSVG` forwards its `ref` to the underlying `<svg>` DOM element — that ref is what the download handler serializes (see below). Do NOT attach it to a wrapping `<div>`.

**Inline feedback pattern (D-07)** — reuses the exact button-label-swap + inline-error `<p>` shape already in this file (lines 85-90 for the pending-label swap, lines 142-146 for the error line) and mirrored by Phase 61's export button:
```typescript
// Source: frontend/src/features/roster/GetLinkDialog.tsx:85-90 (existing pending-state precedent)
<Button
  onClick={() => generateMutation.mutate()}
  disabled={generateMutation.isPending}
>
  {generateMutation.isPending ? 'Generating...' : 'Generate Link'}
</Button>

// Source: frontend/src/features/roster/GetLinkDialog.tsx:142-146 (existing inline error precedent, no toast)
{generateMutation.error && (
  <p className="text-sm text-destructive">
    {(generateMutation.error as Error).message}
  </p>
)}
```
Apply the identical shape with local `useState` (`qrDownloading`, `qrError`) — same as Phase 61's `handleExport` used local state (`exporting`, `exportError`) rather than a `useMutation`, since there is no server call to wrap (`PlayerTradingCard.tsx:61-62`).

**Core SVG→PNG serialize + download pattern (D-02, D-03, D-06)** — this is the load-bearing analog from Phase 61. `qrcode.react`'s SVG mode has no built-in `toBlob`; the closest existing "produce a PNG file from client-rendered graphics and trigger a download" pattern in this codebase is Phase 61's `handleExport`. The download-trigger tail (anchor creation, `.download`, deferred revoke) should be copied verbatim; only the *source* of the image bytes differs (canvas-drawn SVG vs. `html-to-image`'s `toBlob`):
```typescript
// Source: frontend/src/features/player-detail/PlayerTradingCard.tsx:83-134 (Phase 61 handleExport)
// — COPY the try/catch/finally shape, the filename convention, and the
//   anchor-download tail verbatim. Replace the `toBlob(cardRef.current, {...})`
//   call with an SVG->canvas->PNG serialization (D-06), e.g.:
async function handleDownloadQr() {
  if (!qrRef.current || !player) return;
  setQrDownloading(true);
  setQrError(null);
  try {
    // Serialize the rendered <svg> to a data URL, draw onto an off-screen canvas,
    // then extract a PNG blob (qrcode.react SVG mode has no native toBlob — this
    // is the browser-native XMLSerializer + canvas approach; see RESEARCH gap below).
    const svgData = new XMLSerializer().serializeToString(qrRef.current);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to rasterize QR SVG'));
      img.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    // Scale factor for a crisp print asset beyond the 180px on-screen size (discretion, D-06).
    const scale = 4;
    canvas.width = 180 * scale;
    canvas.height = 180 * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');
    ctx.fillStyle = '#ffffff'; // D-04: plain white background, no transparency artifacts on print
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(svgUrl);

    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    );
    if (!blob) throw new Error('Export produced no image data');

    // D-03: filename convention — exact mirror of Phase 61's `{slug}-card.png`
    // (PlayerTradingCard.tsx:99), swapping the `-card` suffix for `-qr`.
    const filename = `${slugify(player.name)}-qr.png`;

    // Download-trigger tail — COPIED VERBATIM from PlayerTradingCard.tsx:115-124
    // (the non-share-sheet branch; D-02/CONTEXT explicitly declines any Web Share
    // path for the QR, so only this anchor-download branch is needed, not the
    // navigator.share branch above it).
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a); // Firefox requires the anchor be in the DOM for click() to work reliably
    a.click();
    document.body.removeChild(a);
    // Defer the revoke so the browser can begin the download before the blob
    // URL is invalidated — a synchronous revoke can truncate the file in some browsers.
    setTimeout(() => URL.revokeObjectURL(url), 0);
  } catch (err) {
    console.error('QR download failed:', err);
    setQrError("Couldn't download — try again"); // D-07 inline error copy, same tone as Phase 61's
  } finally {
    setQrDownloading(false);
  }
}
```
**Gap flagged (no internal analog):** the SVG→canvas→PNG rasterization steps (`XMLSerializer`, off-screen `<canvas>`, `Image.onload`) have no precedent anywhere in this codebase — Phase 61 used `html-to-image`'s `toBlob` for its capture, which does its own internal rasterization and cannot be pointed at an arbitrary `<svg>` node directly. The planner should treat only the **download-trigger tail** (`URL.createObjectURL` → anchor → `click()` → deferred `revokeObjectURL`) and the **try/catch/finally + inline-feedback shape** as copied patterns; the canvas-rasterization steps are new browser-API glue (same category as Phase 61's own "no analog found" entry for `html-to-image` itself). If `qrcode.react` ships a version with a documented canvas-mode ref or an official serialize helper, prefer that over hand-rolled `XMLSerializer`/`Image` code — check the installed version's README once `npm install qrcode.react` completes, since research was skipped for this phase.

**Disabled-state pattern** — reuse the `Button`'s own `disabled` prop convention already used throughout this file (`disabled={generateMutation.isPending}` at lines 87, 105, 112) and Phase 61 (`disabled={isEmptySelection || isLoading || exporting}` at `PlayerTradingCard.tsx:608`):
```typescript
<Button disabled={qrDownloading} onClick={handleDownloadQr}>
```

---

### `frontend/src/features/roster/GetLinkDialog.test.tsx` (new test file — none exists yet for this component)

**Analog:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx`, specifically the `describe('SHARE-01: card image export', ...)` block (lines 328-490)

**Module mock pattern** — mirror the existing `html-to-image` mock shape for whatever serialization primitives the implementation ends up using (canvas `toBlob`, `Image`, `URL.createObjectURL`/`revokeObjectURL`):
```typescript
// Pattern source: frontend/src/features/player-detail/PlayerTradingCard.test.tsx:7-12
// (module-level mock + typed mock reference)
vi.mock('html-to-image', () => ({
  toBlob: vi.fn(),
}));
import { toBlob } from 'html-to-image';
const mockToBlob = toBlob as ReturnType<typeof vi.fn>;

// Apply the same shape to whatever this phase needs stubbed — e.g. jsdom has no
// real canvas rasterization, so `HTMLCanvasElement.prototype.toBlob` will need a
// vi.spyOn stub (jsdom doesn't implement it at all by default), and `Image`'s
// onload firing will likely need a manual trigger in the test (set `img.src`
// then synchronously invoke `img.onload()` since jsdom won't decode real images).
```

**Anchor-download assertion pattern** (test precedent already exists and should be copied verbatim for the filename/anchor assertions):
```typescript
// Source: frontend/src/features/player-detail/PlayerTradingCard.test.tsx:390-409
it('triggers the anchor-download path with the slugified filename', async () => {
  mockToBlob.mockResolvedValue(new Blob(['x'], { type: 'image/png' }));
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  // ... render, click Download QR button ...
  const anchor = clickSpy.mock.instances[0] as HTMLAnchorElement;
  expect(anchor.download).toBe('test-player-qr.png'); // slugify('Test Player') === 'test-player', D-03 suffix '-qr'
});
```

**Inline error assertion pattern**:
```typescript
// Source: frontend/src/features/player-detail/PlayerTradingCard.test.tsx:469-483
it('shows an inline text-destructive error and clears the spinner on a download failure (D-07)', async () => {
  // force the serialize/rasterize step to reject
  // ... render, click Download QR ...
  const errorMsg = await screen.findByText(/couldn't download/i);
  expect(errorMsg).toBeTruthy();
});
```

**No existing render harness for `GetLinkDialog`** — this component has no test file today, so the harness (QueryClientProvider wrapper, mock `playerViewApi`) must be authored new. Follow `PlayerTradingCard.test.tsx`'s conventions (lines 15-107: `vi.mock('@/api/playerView', ...)`, a `renderX()` helper wrapping `QueryClientProvider`, `beforeEach(() => vi.clearAllMocks())`) rather than inventing a different harness shape.

---

## Shared Patterns

### Inline (non-toast) async feedback
**Source:** `frontend/src/features/roster/GetLinkDialog.tsx:85-90` (pending-label swap), `:142-146` (inline error `<p>`); reaffirmed by Phase 61's `PlayerTradingCard.tsx:611-622`
**Apply to:** The new "Download QR" button's `qrDownloading`/`qrError` state — same shape, no toast/sonner system exists anywhere in this codebase (D-07).

### Filename slug convention
**Source:** `frontend/src/lib/slugify.ts` (existing, unchanged) + `frontend/src/features/player-detail/PlayerTradingCard.tsx:99` (`` `${slugify(player.name)}-card.png` ``)
**Apply to:** `` `${slugify(player.name)}-qr.png` `` (D-03) — import `slugify` directly, do not reimplement or duplicate it.

### Anchor-download trigger (Blob → file save)
**Source:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:114-124` (the non-share-sheet branch only — `navigator.share` is explicitly NOT used for the QR per D-02/scope)
**Apply to:** `handleDownloadQr`'s final step — `URL.createObjectURL` → temporary anchor with `.download` set → `click()` → `document.body` append/remove → deferred `revokeObjectURL` via `setTimeout(..., 0)`.

### shadcn Button component + lucide-react icons
**Source:** `frontend/src/components/ui/button.tsx:7-33` (variants/sizes), `frontend/src/features/roster/GetLinkDialog.tsx:3` (icon import convention)
**Apply to:** The "Download QR" button — use `variant="outline" size="sm"` to match this dialog's existing Copy/Regenerate buttons (`GetLinkDialog.tsx:127, 132-138`); import `Download` from `lucide-react` (already a dependency, already imported for the same icon in Phase 61's `PlayerTradingCard.tsx:4`).

### `open` in `useEffect` deps for Radix Dialog reset (informational — no new state needed here)
**Source:** `frontend/src/features/roster/GetLinkDialog.tsx:34-45`
**Note:** The QR itself needs no dedicated reset effect — it derives entirely from `shareUrl`/`generatedToken`, which the existing effect (lines 36-45) already resets on dialog close. No new `useEffect` is required unless `qrError`/`qrDownloading` need explicit reset-on-close (recommended: add both to the existing reset branch at line 39-40 alongside `setGeneratedToken(null)` for hygiene, so a stale error/spinner doesn't persist into the next dialog open).

## No Analog Found

| File/Concern | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `qrcode.react` `QRCodeSVG` component usage | third-party component | render (pure) | No existing file in this codebase renders a QR code; this is a net-new dependency (D-06). No internal analog — consult the installed package's own README/types for the exact prop API (`value`, `size`, `level`, `bgColor`, `fgColor`, ref-forwarding behavior) once installed, since RESEARCH.md was skipped for this phase. |
| SVG→canvas→PNG rasterization (`XMLSerializer`, off-screen `<canvas>`, `Image.onload`) | browser API glue | transform | No prior file in this codebase converts an in-DOM `<svg>` to a raster PNG; Phase 61's `html-to-image` `toBlob` solves a related-but-different problem (DOM-subtree capture, not SVG-node rasterization) and cannot be reused directly for this step. Treat as genuinely new glue code, same category as Phase 61's own `html-to-image` "no analog" entry (`61-PATTERNS.md`'s "No Analog Found" table). |
| jsdom canvas/Image test stubbing | test infrastructure | event-driven | No existing test in this codebase stubs `HTMLCanvasElement.prototype.toBlob`, `Image.onload`, or `XMLSerializer` (jsdom doesn't implement canvas rasterization or image decoding). Phase 61's `navigator.share`/`navigator.canShare` `vi.stubGlobal` precedent (`PlayerTradingCard.test.tsx`, `afterEach(() => vi.unstubAllGlobals())`) is the closest shape to copy for global-stubbing conventions, but the specific canvas/Image mocks are new territory for this repo's test suite. |

## Metadata

**Analog search scope:** `frontend/src/features/roster/`, `frontend/src/features/player-detail/`, `frontend/src/lib/`, `frontend/src/components/ui/`
**Files read directly:** `GetLinkDialog.tsx` (full, 151 lines), `PlayerTradingCard.tsx` (lines 1-135, 590-624), `PlayerTradingCard.test.tsx` (grepped for export/download/slugify test cases), `slugify.ts` (full), `button.tsx` (lines 1-60), `61-PATTERNS.md` (full, as a structural/precedent reference for how Phase 61 itself mapped the same export-button pattern)
**Files scanned via grep/find:** `package.json` for `qrcode`/`html-to-image`/`lucide-react`; `frontend/src/features/roster/` and `frontend/src/features/player-detail/` for existing `*.test.tsx` files
**Pattern extraction date:** 2026-07-05
