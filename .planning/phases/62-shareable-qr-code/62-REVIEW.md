---
phase: 62-shareable-qr-code
reviewed: 2026-07-05T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - frontend/src/features/roster/GetLinkDialog.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
findings:
  critical: 0
  warning: 2
  info: 3
  total: 5
status: issues_found
---

# Phase 62: Code Review Report

**Reviewed:** 2026-07-05
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Reviewed the SHARE-02 addition to `GetLinkDialog.tsx` (client-side QR of the existing
`/players/:id?token=` share URL, plus a "Download QR" button that rasterizes the SVG
to a PNG via an off-screen canvas) and its new test file. Scope was narrowed to the
actual diff introduced in commit `a6d4b04` (the `2e7c58d` diff base only touched
`package.json`/`package-lock.json` for the `qrcode.react` dependency install).

The core success criteria hold up under inspection: the QR only renders in the
token-exists branch (verified by three dedicated tests), the rasterization path is
fully client-side with zero network egress of the token, and the object-URL lifecycle
for the *intermediate* SVG blob is correctly scoped (created and revoked within the
same `try/finally`, no double-revoke, deferred revoke of the final PNG URL to avoid
the known Firefox premature-revocation truncation bug). Lint and the full unit suite
for these two files pass (`npx eslint`, `npx vitest run` — 5/5 green).

Two real logic bugs were found in the async/state-management layer around the new
`qrDownloading`/`qrError` state — neither is a crash or security issue, but both
produce incorrect UI feedback to the user. Three lower-severity quality/test-depth
issues are also noted below.

## Warnings

### WR-01: Stale `qrError` (and abandoned `qrDownloading`) survive a successful Regenerate

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:57-64` (mutation success handler), cross-referenced with `:82,125` (error state) and `:44-55` (reset effect)

**Issue:** `qrError` is set to `null` in exactly two places: the top of `handleDownloadQr` (line 82, right before a new download attempt) and the dialog-close reset effect (line 49, only when `open` becomes `false`). It is **not** cleared in `generateMutation`'s `onSuccess` (lines 59-64), nor anywhere in the Regenerate flow.

Reproduction: user opens the dialog (token exists), clicks "Download QR", the rasterization/toBlob step fails for any reason → `qrError` is set ("Couldn't download — try again"). User then clicks "Regenerate" → "Yes, regenerate" → `generateMutation` succeeds, `generatedToken` updates, `confirmRegenerate` resets to `false`, and the view returns to the token-exists branch. The leftover `qrError` text is still `truthy` and re-renders unchanged, so the user sees a "Couldn't download" error message immediately after a *successful* regenerate, despite not having attempted a new download in this cycle. This misrepresents the outcome of the regenerate action and can make the user think the link itself failed to regenerate.

A related variant: the "Regenerate" button (line 235-241) is not `disabled` while `qrDownloading` is `true`, so a user can navigate away from the QR view mid-download. The abandoned download promise keeps running in the background against the same component instance (Radix keeps children mounted, so no unmount-after-error warning occurs) and will call `setQrDownloading(false)` / `setQrError(...)` later, invisibly mutating state for whatever view is on screen by the time it resolves/rejects — compounding the same stale-state problem.

**Fix:** Clear the QR-specific state whenever a new token is confirmed, not just on dialog close:
```tsx
const generateMutation = useMutation({
  mutationFn: () => playerViewApi.generateToken(player!.id),
  onSuccess: (data) => {
    setGeneratedToken(data.token);
    setConfirmRegenerate(false);
    setQrError(null);        // add
    setQrDownloading(false); // add — abandon any in-flight download's stale feedback
    queryClient.invalidateQueries({ queryKey: queryKeys.players.token(player?.id as number) });
  },
});
```
Consider also disabling the "Regenerate" button while `qrDownloading` is true, or guarding the async continuation with a ref/generation-counter check so a stale download can't write state after the user has moved on.

### WR-02: No timeout on the SVG→Image rasterization step — a stuck event leaves the button permanently disabled

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:89-94`

**Issue:**
```tsx
const img = new Image();
await new Promise<void>((resolve, reject) => {
  img.onload = () => resolve();
  img.onerror = () => reject(new Error('Failed to rasterize QR SVG'));
  img.src = svgUrl as string;
});
```
This awaits a DOM event with no fallback. `setQrDownloading(true)` is set at the top of the handler and only cleared in the `finally` block — if neither `onload` nor `onerror` ever fires (a real-world failure mode for `blob:` SVG image sources under certain browser/extension/CSP configurations, or a stalled decode), the promise never settles, the `finally` never runs, and the "Download QR" button stays disabled/spinning indefinitely with no way for the user to retry short of closing and reopening the dialog.

**Fix:** Add a timeout race so the handler always reaches its `finally`:
```tsx
await Promise.race([
  new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to rasterize QR SVG'));
    img.src = svgUrl as string;
  }),
  new Promise<void>((_, reject) =>
    setTimeout(() => reject(new Error('QR rasterization timed out')), 5000),
  ),
]);
```

## Info

### IN-01: `180` (QR pixel size) is a magic number duplicated between JSX and the download handler

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:97-100,208`

**Issue:** `<QRCodeSVG size={180} .../>` and `canvas.width = 180 * scale` (`canvas.height` likewise) both hardcode `180`. They happen to stay in sync today only because no one has changed one without the other; there's no compile-time or runtime link between them.

**Fix:** Extract a single constant:
```tsx
const QR_DISPLAY_SIZE = 180;
// ...
<QRCodeSVG size={QR_DISPLAY_SIZE} ... />
// ...
canvas.width = QR_DISPLAY_SIZE * scale;
canvas.height = QR_DISPLAY_SIZE * scale;
```

### IN-02: Test suite never exercises the `img.onerror` (rasterization-failure) branch

**File:** `frontend/src/features/roster/GetLinkDialog.test.tsx:53-59`

**Issue:**
```tsx
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_value: string) {
    setTimeout(() => this.onload?.(), 0);
  }
}
```
The `src` setter unconditionally schedules `onload` and never calls `onerror`. The only failure-path test (`shows an inline text-destructive error...`) exercises a *different* failure branch (`canvas.toBlob` yielding `null`), so the `img.onerror` → `reject(new Error('Failed to rasterize QR SVG'))` path added in this phase has zero coverage. This is a test-depth gap, not a production bug, but it means a regression in that specific error path (e.g. the wrong error message, or a swallowed exception) would not be caught.

**Fix:** Add a variant of `FakeImage` (or a per-test override of `onload`/`onerror` dispatch) that triggers `onerror`, and assert the same inline error/spinner-clear behavior as the existing `toBlob`-null test.

### IN-03: "Regenerate" button has no `disabled` guard tied to `qrDownloading`

**File:** `frontend/src/features/roster/GetLinkDialog.tsx:235-241`

**Issue:** Every other action in this dialog (`Generate`, `Yes, regenerate`, `Cancel`) is disabled while its corresponding mutation is pending, but the "Regenerate" button that transitions into the confirm step has no such guard against the QR download being in-flight. See WR-01 for the downstream effect.

**Fix:**
```tsx
<Button
  variant="outline"
  size="sm"
  disabled={qrDownloading}
  onClick={() => setConfirmRegenerate(true)}
>
  Regenerate
</Button>
```

---

_Reviewed: 2026-07-05_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
