# Phase 111: Copy Link Feedback - Pattern Map

**Mapped:** 2026-09-28
**Files analyzed:** 2 (1 modified component + its test file)
**Analogs found:** 2 / 2 — both in-file (same component's existing QR-download feature)

This is a one-component phase. The closest, and only necessary, analogs live inside the same
file being modified (`GetLinkDialog.tsx`'s existing `handleDownloadQr`/`qrError`/Download-QR-button
pattern) and its existing test file. No search outside this file was needed or useful.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `frontend/src/features/roster/GetLinkDialog.tsx` (modified: `handleCopy`, Copy button) | component (event-driven UI state) | request-response (async browser API call, not server) | Same file's `handleDownloadQr` + `qrError` + Download QR button (lines 89-152, 239-259) | exact — same file, same "local async op with inline success/error feedback" shape |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` (extended) | test | event-driven (fireEvent + async assertions) | Same file's `FakeImage`/canvas-mock `beforeEach` + WR-01 "clears stale error after Regenerate" test (lines 60-99, 215-237) | exact — same file, same dialog/mocking harness |

## Pattern Assignments

### `frontend/src/features/roster/GetLinkDialog.tsx`

**Analog:** itself — `handleDownloadQr`, `qrError` state, and the Download QR button (lines 20-22, 38-39, 89-152, 239-259)

**Timer constant pattern** (line 22):
```typescript
const QR_RASTERIZE_TIMEOUT_MS = 10_000;
```
→ New file adds a sibling module-level const, per UI-SPEC: `const COPY_FEEDBACK_TIMEOUT_MS = 2000;`

**State + ref declarations pattern** (lines 37-39):
```typescript
const qrRef = React.useRef<SVGSVGElement>(null);
const [qrDownloading, setQrDownloading] = React.useState(false);
const [qrError, setQrError] = React.useState<string | null>(null);
```
→ New analogous state for Copy: a `React.useRef<HTMLInputElement>(null)` for the URL input
(D-04), a `copied` boolean/state for the label swap, a `copyError` string|null state, and a
`React.useRef<ReturnType<typeof setTimeout> | null>(null)` to hold the pending revert timer so it
can be cleared on repeat-click (D-08) and on unmount/reset (D-09).

**Reset effect pattern — `!open` branch** (lines 50-61):
```typescript
React.useEffect(() => {
  if (!open) {
    // Dialog closed — reset everything
    setGeneratedToken(null);
    setConfirmRegenerate(false);
    setQrError(null);
    setQrDownloading(false);
  } else if (existingTokenQuery.data?.token) {
    setGeneratedToken(existingTokenQuery.data.token);
  }
}, [open, player?.id, existingTokenQuery.data]);
```
→ Add `setCopied(false)` and `setCopyError(null)` beside the existing `qrError`/`qrDownloading`
resets in the `!open` branch (D-09), and clear the pending revert timeout ref there too.

**Mutation success-reset pattern** (lines 63-74):
```typescript
const generateMutation = useMutation({
  mutationFn: () => playerViewApi.generateToken(player!.id),
  onSuccess: (data) => {
    setGeneratedToken(data.token);
    setConfirmRegenerate(false);
    // A stale QR-download error/spinner from the previous token must not survive
    // into the freshly regenerated link's view.
    setQrError(null);
    setQrDownloading(false);
    queryClient.invalidateQueries({ queryKey: queryKeys.players.token(player?.id as number) });
  },
});
```
→ Add `setCopied(false)` and `setCopyError(null)` beside `setQrError(null)`/`setQrDownloading(false)`
here too (D-09) — this is the WR-01 precedent for clearing stale feedback on Regenerate,
directly named in CONTEXT.md.

**Async handler with try/catch/finally + inline error pattern** (lines 89-152, esp. 144-151):
```typescript
const handleDownloadQr = async () => {
  if (!qrRef.current || !player) return;
  setQrDownloading(true);
  setQrError(null);
  ...
  try {
    ...
  } catch (err) {
    console.error('QR download failed:', err);
    setQrError("Couldn't download — try again");
  } finally {
    if (svgUrl) URL.revokeObjectURL(svgUrl);
    setQrDownloading(false);
  }
};
```
→ New `handleCopy` becomes async, following the same try/catch shape but WITHOUT a `finally`
busy-flag (UC-3: no pending indicator for Copy). Sketch:
```typescript
const handleCopy = async () => {
  if (!shareUrl) return;
  if (timerRef.current) clearTimeout(timerRef.current); // D-08: clear prior revert timer
  try {
    if (!navigator.clipboard) throw new Error('Clipboard API unavailable'); // D-05
    await navigator.clipboard.writeText(shareUrl);
    setCopyError(null);
    setCopied(true);
    timerRef.current = setTimeout(() => setCopied(false), COPY_FEEDBACK_TIMEOUT_MS);
  } catch (err) {
    console.error('Copy failed:', err);
    setCopyError("Couldn't copy — select the link and copy it manually");
    setCopied(false);
    urlInputRef.current?.select(); // D-04
  }
};
```
Note the original `handleCopy` (line 80-82) was fire-and-forget with no error branch — this is
the one behavior actually being replaced, not extended.

**Inline error `<p>` pattern** (lines 255-259, the `qrError` render):
```tsx
{qrError && (
  <p role="alert" className="text-sm text-destructive">
    {qrError}
  </p>
)}
```
→ Copy exactly for `copyError`, positioned below the URL+Copy row per UI-SPEC (not below the
QR/Download row — different location, same shape):
```tsx
{copyError && (
  <p role="alert" className="text-sm text-destructive">
    {copyError}
  </p>
)}
```

**Button with dynamic icon/label + `aria-live` pattern** (Download QR button, lines 239-254):
```tsx
<Button
  type="button"
  variant="outline"
  size="sm"
  disabled={qrDownloading}
  aria-busy={qrDownloading}
  aria-live="polite"
  onClick={handleDownloadQr}
>
  {qrDownloading ? (
    <span className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
  ) : (
    <Download className="h-4 w-4" />
  )}
  {qrDownloading ? 'Preparing...' : 'Download QR'}
</Button>
```
→ Copy button (replacing lines 217-220) follows the same icon+label ternary shape but with
`Check`/`Copy` from `lucide-react` and no `disabled`/`aria-busy` (UC-3: never disabled/busy),
plus `min-w-24` per UI-SPEC:
```tsx
<Button
  variant="outline"
  size="sm"
  className="min-w-24"
  aria-live="polite"
  onClick={handleCopy}
  title="Copy link"
>
  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
  {copied ? 'Copied' : 'Copy'}
</Button>
```
Note: today's button has `<span className="sr-only">Copy</span>` — this is removed since the
label becomes visible text (D-01).

**Input ref addition** — the `<input readOnly ...>` at lines 212-216 gains
`ref={urlInputRef}` alongside its existing className (unchanged) so `handleCopy`'s catch branch
can call `.select()` (D-04).

**Unmount cleanup** — add one more `React.useEffect` (or fold into the existing reset effect)
that clears `timerRef.current` on unmount, mirroring how `handleDownloadQr` clears its own
rasterize-timeout timer inside the promise executor (lines 103-113) — same "always clear a
pending timer" instinct, different mechanism (cleanup return vs. explicit clearTimeout).

---

### `frontend/src/features/roster/GetLinkDialog.test.tsx`

**Analog:** itself — the file's existing mocking harness and the WR-01 regression test

**Test setup / mocking pattern** (lines 1-99): the file already establishes `renderDialog()`,
mocks `playerViewApi`, and stubs browser globals in `beforeEach`/`afterEach` via
`vi.stubGlobal`/`vi.spyOn`. New Copy tests should add clipboard mocking the same way:
```typescript
beforeEach(() => {
  ...
  vi.stubGlobal('navigator', {
    ...navigator,
    clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
});
```
For the "missing `navigator.clipboard`" test (D-05), stub `navigator` with `clipboard: undefined`
in that one test only (override the `beforeEach` stub locally), rather than a new global harness.

**Fake timers** — none of the existing tests in this file use `vi.useFakeTimers()` (the
`FakeImage`/`setTimeout(...,0)` pattern uses real timers with `waitFor`). The new "reverts to
Copy after ~2s" test is the first in this file needing fake timers. Use the standard
`vi.useFakeTimers()` / `vi.advanceTimersByTime(COPY_FEEDBACK_TIMEOUT_MS)` pair, and per CLAUDE.md's
"Red-check every regression test" memory (a bare `act()` around a resolved promise can leave
`isSuccess` false), prefer `await vi.advanceTimersByTimeAsync(...)` or wrap timer advances so
pending microtasks (the `writeText` promise) actually flush — do not trust a green run without
first reverting the fix and confirming the test fails against the unfixed component.

**WR-01-shaped regression test to mirror** (lines 215-237):
```typescript
it('clears a stale download error after a successful Regenerate (WR-01)', async () => {
  ...
  fireEvent.click(await screen.findByRole('button', { name: /download qr/i }));
  await screen.findByText(/couldn't download/i);

  fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
  fireEvent.click(await screen.findByRole('button', { name: /yes, regenerate/i }));

  await waitFor(() =>
    expect(screen.queryByText(/couldn't download/i)).toBeNull(),
  );
});
```
→ Directly mirror this shape for D-09's "reset on close/Regenerate" test, swapping the download
error trigger for a copy-rejection trigger and the download button for the Copy button.

**Error-assertion pattern** (lines 185-186, 204-205):
```typescript
const errorMsg = await screen.findByText(/couldn't download/i);
expect(errorMsg.className).toContain('text-destructive');
```
→ Same shape for `expect(errorMsg.className).toContain('text-destructive')` on the new
"Couldn't copy" message, plus a `role="alert"` query (`screen.findByRole('alert', ...)`) as an
alternative/additional assertion since D-03 specifies `role="alert"`.

**Test cases to add** (per CONTEXT.md's discretion list — red-check each against the unfixed
component first):
1. Success: click Copy → label swaps to "Copied" (Check icon) → fake-timer-advance 2000ms →
   reverts to "Copy".
2. Rejection: `writeText` rejects → error message renders, text-destructive, input `.select()`
   called (assert via a `select` spy on `HTMLInputElement.prototype` or checking
   `document.activeElement`/selection range).
3. Missing API: `navigator.clipboard` undefined → same error + select behavior as rejection.
4. Repeat click: click Copy, advance 1000ms, click Copy again, advance 1500ms (total simulated
   2500ms since first click) → still "Copied" (timer restarted, not yet reverted) — proves D-08.
5. Reset on close: trigger a copy error, then simulate `onOpenChange(false)` / re-render with
   `open={false}` → error and Copied state clear.
6. Reset on Regenerate: mirror the WR-01 test above exactly, substituting the copy-error trigger.

## Shared Patterns

### Inline error `role="alert"` + `text-destructive`
**Source:** `GetLinkDialog.tsx` lines 255-259 (`qrError` render)
**Apply to:** the new `copyError` render — identical shape, different message and location
(below the URL+Copy row, not below the QR/Download row).

### Module-level timing constant beside existing ones
**Source:** `GetLinkDialog.tsx` line 22 (`QR_RASTERIZE_TIMEOUT_MS`)
**Apply to:** `COPY_FEEDBACK_TIMEOUT_MS = 2000` — same file, same declaration style, placed
alongside the existing constant.

### Stale-feedback-cleared-on-Regenerate (WR-01 precedent)
**Source:** `GetLinkDialog.tsx` lines 68-71 (`generateMutation.onSuccess`) and lines 55-56
(`!open` reset branch)
**Apply to:** both the Copy state (`copied`) and the Copy error (`copyError`) must be added to
both of these existing reset sites per D-09 — not a new pattern, an extension of an existing one.

## No Analog Found

None — this phase's scope is fully covered by patterns already present in the same file.

## Metadata

**Analog search scope:** `frontend/src/features/roster/GetLinkDialog.tsx` and
`GetLinkDialog.test.tsx` only (per phase scope note — one-component phase, in-file analogs are
the correct and sufficient search space).
**Files scanned:** 2
**Pattern extraction date:** 2026-09-28
