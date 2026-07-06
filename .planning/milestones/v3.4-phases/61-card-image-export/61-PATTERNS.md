# Phase 61: Card Image Export - Pattern Map

**Mapped:** 2026-07-02
**Files analyzed:** 3 (1 modified component, 1 modified test file, 1 new pure-function module — see discretion note)
**Analogs found:** 3 / 3

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|--------------------|------|-----------|-----------------|----------------|
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` (modified — add `cardRef`, export button, `handleExport`) | component | event-driven (client-side capture + browser Share/Download API, no HTTP) | `frontend/src/features/roster/GetLinkDialog.tsx` | role-match (client-only async action + inline spinner/error feedback; GetLinkDialog is a `useMutation`-driven analog for the *feedback shape*, not the async mechanism) |
| `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (modified — add export test cases) | test | request-response / event-driven (mocked async browser APIs) | same file (already exists, extend in place) | exact (same file, same `vi.mock` + `QueryClientProvider` render harness conventions) |
| `frontend/src/lib/slugify.ts` (new, optional — see Claude's Discretion below) | utility | transform (pure function) | `frontend/src/lib/utils.ts` (+ `frontend/src/lib/utils.test.ts`) | exact (same directory, same "small pure helper function" shape as `onFocusSelectAll`) |

**Note on scope:** RESEARCH.md's "Recommended Project Structure" explicitly says *"no new files required — logic is small enough to inline; extract a `useCardExport.ts` hook only if `handleExport` grows past ~40 lines."* Only `PlayerTradingCard.tsx` and its test file are guaranteed to change. `slugify.ts` is listed because CONTEXT.md leaves it to Claude's discretion and RESEARCH.md's "Don't Hand-Roll" table calls it "legitimately new" — the planner may choose to inline it in `PlayerTradingCard.tsx` instead of a separate module. If inlined, its test cases move into `PlayerTradingCard.test.tsx` and no `slugify.ts`/`slugify.test.ts` files exist at all.

## Pattern Assignments

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (component, event-driven)

**Analog:** `frontend/src/features/roster/GetLinkDialog.tsx` (inline non-toast feedback pattern) + `frontend/src/components/ui/button.tsx` (control primitive) + `frontend/src/features/player-detail/PlayerDetailPage.tsx` (spinner CSS convention)

**Imports pattern** — existing imports at the top of `PlayerTradingCard.tsx` lines 1-16 (unchanged, extend with):
```typescript
// Existing (frontend/src/features/player-detail/PlayerTradingCard.tsx:1-16)
import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { initials } from '@/features/roster/PlayerAvatar';
import { playerViewApi } from '@/api/playerView';
import { statsApi } from '@/api/stats';
import { tournamentsApi } from '@/api/tournaments';
import { queryKeys } from '@/lib/queryKeys';
import { POSITIONS } from '@/types/player';
import {
  Select, SelectTrigger, SelectContent, SelectItem, SelectValue,
} from '@/components/ui/select';
import { MultiSelectDropdown } from '@/components/ui/multi-select-dropdown';

// NEW additions for this phase (pattern: co-locate icon imports the way
// GetLinkDialog.tsx:3 does `import { Copy } from 'lucide-react';`)
import { Share2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button'; // GetLinkDialog.tsx:11
import { toBlob } from 'html-to-image';
```

**Ref + capture-target scoping pattern** (D-01) — from RESEARCH.md's direct read of the current structure, `PlayerTradingCard.tsx:170` (outer wrapper) vs `:208` (card shell to ref):
```typescript
// frontend/src/features/player-detail/PlayerTradingCard.tsx:169-217 (structure, unchanged except adding ref)
return (
  <div className="flex flex-col items-center">
    {!isControlled && ( /* filter Select row — stays OUTSIDE cardRef, unchanged, lines 172-205 */ )}

    {/* Card shell — fixed 357x476px, 3-layer absolute-position stack (D-04 comment already in file) */}
    <div
      ref={cardRef}                         {/* NEW: attach ref here, nowhere else */}
      className="relative overflow-hidden flex-shrink-0"
      style={{ width: '357px', height: '476px', borderRadius: '16px', border: '4px solid #b8b8c8', /* ...unchanged... */ }}
    >
      {/* ...existing 3-layer stack, completely unchanged... */}
    </div>

    {/* NEW: export button as a SIBLING after the card shell's closing </div>,
        so it is structurally excluded from the html-to-image capture with
        zero reliance on html-to-image's `filter` option (RESEARCH.md Pattern 2 /
        Anti-Patterns). */}
    <ExportCardButton
      cardRef={cardRef}
      playerName={player.name}
      disabled={isEmptySelection || isLoading}
    />
  </div>
);
```
Note: RESEARCH.md's Pattern 2 names a separate `ExportCardButton` component in its example, but the "Recommended Project Structure" section says to inline unless `handleExport` exceeds ~40 lines. Either an inline `<div>`+`<Button>` block or a small local `ExportCardButton` sub-component in the same file satisfies D-01 — the load-bearing constraint is *DOM sibling placement*, not componentization.

**Inline feedback pattern (D-07) — closest existing analog is `GetLinkDialog.tsx`'s error-and-pending-state shape, NOT a Dialog:**
```typescript
// Source: frontend/src/features/roster/GetLinkDialog.tsx:85-90 (pending-state button text swap)
<Button
  onClick={() => generateMutation.mutate()}
  disabled={generateMutation.isPending}
>
  {generateMutation.isPending ? 'Generating...' : 'Generate Link'}
</Button>

// Source: frontend/src/features/roster/GetLinkDialog.tsx:142-146 (inline error line, no toast)
{generateMutation.error && (
  <p className="text-sm text-destructive">
    {(generateMutation.error as Error).message}
  </p>
)}
```
Adapt this shape (button label/disabled swap + a `<p className="text-sm text-destructive">` sibling on error) for `handleExport`'s local `useState` (`exporting`, `exportError`) instead of a `useMutation` object, since there is no server call to wrap — `GetLinkDialog` is the feedback-*shape* analog, not the async-mechanism analog.

**Spinner visual convention** — reuse the exact spinner div already used twice in this feature's own page shell (self-consistency within `player-detail/`):
```typescript
// Source: frontend/src/features/player-detail/PlayerDetailPage.tsx:81 and :121
<div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
```
Scale down (e.g. `h-4 w-4`) for inline use inside/beside the button per D-07's "Claude's Discretion" on exact visual treatment.

**Core capture + share/download pattern (D-01, D-02, D-03, D-04, D-06)** — RESEARCH.md's Code Examples section already supplies the exact call shape (not re-derived from an existing codebase analog, since no prior file in this repo does DOM capture or Web Share — this is genuinely new browser-API glue):
```typescript
// Source: RESEARCH.md "Pattern 1: toBlob() as the single capture call" + "Code Examples"
async function handleExport() {
  if (!cardRef.current) return;
  setExporting(true);
  setExportError(null);
  try {
    const blob = await toBlob(cardRef.current, {
      pixelRatio: 2, // spike-tuned value — plan must confirm/adjust per Open Question #2
      cacheBust: true,
      backgroundColor: '#000000',
    });
    if (!blob) throw new Error('Export produced no image data');

    const filename = `${slugify(player.name)}-card.png`;
    const file = new File([blob], filename, { type: 'image/png' });

    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] }); // D-06: files only, no title/text/url
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return; // swallow (D-07)
        throw err;
      }
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  } catch {
    setExportError("Couldn't export — try again"); // D-07 inline error copy (discretion)
  } finally {
    setExporting(false);
  }
}
```

**Adaptive label pattern (D-02)** — feature-detect boolean drives label/icon swap, mirroring the pending-state text swap in GetLinkDialog above:
```typescript
// Source: RESEARCH.md "Feature-detecting Web Share for files"
const canShareFiles =
  typeof navigator !== 'undefined' &&
  typeof navigator.canShare === 'function' &&
  navigator.canShare({ files: [new File([], 'probe.png', { type: 'image/png' })] });

// D-02 label/icon:
{canShareFiles ? <><Share2 className="h-4 w-4" /> Share card</> : <><Download className="h-4 w-4" /> Save card</>}
```

**Disabled-state pattern (D-05)** — reuses the button's own `disabled` prop convention already used throughout the codebase (`Button` component's `disabled:pointer-events-none disabled:opacity-50` from `button.tsx:8`, and the `disabled={!playerQuery.data}` idiom at `PlayerDetailPage.tsx:200`):
```typescript
<Button disabled={isEmptySelection || isLoading || exporting} onClick={handleExport}>
```

---

### `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` (test, extends existing file)

**Analog:** the file itself — extend in place using its established conventions (module-level `vi.mock`, `renderCard()` helper, `beforeEach(() => vi.clearAllMocks())`).

**Module mock pattern** (lines 6-46 of the existing file) — add a sibling mock block for `html-to-image`:
```typescript
// Existing pattern (frontend/src/features/player-detail/PlayerTradingCard.test.tsx:7-18)
vi.mock('@/api/playerView', () => ({
  playerViewApi: { getManagerStats: vi.fn(), getStats: vi.fn(), /* ... */ },
}));

// NEW, same shape (RESEARCH.md Wave 0 Gaps — REQUIRED, jsdom has no real canvas rasterization):
vi.mock('html-to-image', () => ({
  toBlob: vi.fn(),
}));
import { toBlob } from 'html-to-image';
const mockToBlob = toBlob as ReturnType<typeof vi.fn>;
```

**`navigator` stubbing pattern** — no existing test in this codebase stubs `navigator` (confirmed via RESEARCH.md's grep); use the standard vitest global-stub idiom, restored the same way `beforeEach`/`vi.clearAllMocks()` already resets other mocks at line 100-107:
```typescript
// New pattern for this phase (RESEARCH.md Wave 0 Gaps)
afterEach(() => {
  vi.unstubAllGlobals();
});

it('shows "Share card" label and calls navigator.share with files only when canShare is available', async () => {
  const shareMock = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', {
    ...navigator,
    canShare: vi.fn(() => true),
    share: shareMock,
  });
  mockToBlob.mockResolvedValue(new Blob(['x'], { type: 'image/png' }));
  // ...render, click, assert shareMock called with { files: [expect.any(File)] } — no title/text/url (D-06)
});
```

**`renderCard()` helper reuse** (lines 76-97) — no change needed; export-button tests render through the same helper and QueryClient wrapper as all other describe blocks in this file.

**Existing disabled-state precedent** — `isEmptySelection` / `isLoading` are already exercised in `describe('BUG-05: stats section opacity during fetch states', ...)` (lines 236-311); new D-05 tests should follow the same `client.setQueryData(...)` / pending-promise setup already used there (e.g. lines 239-256 for `isLoading=true`, lines 258-284 for a resolved state) rather than inventing new query-seeding helpers.

---

### `frontend/src/lib/slugify.ts` (optional new utility, transform) — only if extracted as a separate module

**Analog:** `frontend/src/lib/utils.ts` (directory/shape convention) + `frontend/src/lib/utils.test.ts` (test convention for a small pure function)

**Module shape pattern** (`frontend/src/lib/utils.ts:1-10`, full file):
```typescript
import type React from 'react';
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const onFocusSelectAll = (e: React.FocusEvent<HTMLInputElement>) =>
  e.currentTarget.select();
```
`slugify.ts` should follow the same "small, named, pure, top-level `export function`" shape — no default export, no class, colocated in `frontend/src/lib/`.

**Test shape pattern** (`frontend/src/lib/utils.test.ts`, full file):
```typescript
import { describe, it, expect, vi } from 'vitest';
import { onFocusSelectAll } from './utils';

describe('onFocusSelectAll', () => {
  it('calls select() on the currentTarget', () => {
    const select = vi.fn();
    const event = { currentTarget: { select } } as unknown as React.FocusEvent<HTMLInputElement>;
    onFocusSelectAll(event);
    expect(select).toHaveBeenCalledOnce();
  });
});
```
`slugify.test.ts` (if extracted) should mirror this: a plain `describe`/`it` block per input case (spaces, diacritics, mixed case, trailing/leading whitespace), no rendering, no mocks beyond the function under test.

**Recommendation:** Given the function is ~10 lines used in exactly one call site (RESEARCH.md's "Don't Hand-Roll" table), inlining `slugify` as a local (non-exported) helper at the bottom of `PlayerTradingCard.tsx` and testing it indirectly through the filename-assertion test case in `PlayerTradingCard.test.tsx` is equally valid and reduces file count. Extract to `frontend/src/lib/slugify.ts` only if the planner wants it unit-testable in isolation from the component-render harness.

---

## Shared Patterns

### Inline (non-toast) async feedback
**Source:** `frontend/src/features/roster/GetLinkDialog.tsx:85-90` (pending-label swap), `:142-146` (inline error `<p>`)
**Apply to:** `PlayerTradingCard.tsx`'s export button — this is the ONLY feedback mechanism in the codebase to copy; there is no toast/sonner system (confirmed absent by RESEARCH.md grep), and D-07 explicitly mandates matching this pattern.

### shadcn Button component
**Source:** `frontend/src/components/ui/button.tsx:41-62` (component), `:8` (variant classes incl. `disabled:pointer-events-none disabled:opacity-50`)
**Apply to:** The export control itself. Use `variant="outline"` or `variant="secondary"` (matches `GetLinkDialog.tsx`'s secondary-action buttons at lines 109-115, 132-138) rather than `default` (which the codebase reserves for primary form-submit actions) — Claude's Discretion on exact variant, but avoid inventing new button styling.

### Spinner CSS
**Source:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:81` and `:121` (identical 2-line spinner div, same feature directory)
**Apply to:** The `exporting` loading state on the button (D-07). Reusing this exact class string keeps the spinner visually consistent within `player-detail/` without adding a new spinner component/dependency.

### lucide-react icon imports
**Source:** `frontend/src/features/roster/GetLinkDialog.tsx:3` (`import { Copy } from 'lucide-react';`), confirmed `lucide-react@^0.575.0` already in `frontend/package.json:20`
**Apply to:** `Share2` and `Download` icons for D-02's adaptive label — both icon files confirmed present in the installed package (RESEARCH.md Environment Availability table). No new dependency needed for icons.

### Test file module-mock + renderCard harness
**Source:** `frontend/src/features/player-detail/PlayerTradingCard.test.tsx:6-46` (mock blocks), `:76-97` (`renderCard()` helper)
**Apply to:** All new export-related test cases — mock `html-to-image` the same way `@/api/playerView` etc. are already mocked (top-of-file `vi.mock`, imported-and-cast mock reference, `vi.clearAllMocks()` in `beforeEach`).

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `navigator.share`/`navigator.canShare` stubbing in tests | test infrastructure | event-driven | No existing test in the codebase stubs `navigator` (confirmed by RESEARCH.md grep) — this is genuinely new test-infrastructure territory; use the standard vitest `vi.stubGlobal`/`vi.unstubAllGlobals` idiom shown above, not a codebase-internal precedent |
| `html-to-image` DOM capture call itself | browser API glue | event-driven | No prior file in this codebase performs DOM-to-canvas/image capture; RESEARCH.md's own Code Examples (sourced from the library's README + MDN) are the pattern source, not an internal analog |
| Cloudflare R2 CORS policy (JSON config deliverable) | infra config | n/a | Not a source file at all — a dashboard/API configuration deliverable per CONTEXT.md canonical refs ("No existing doc; planner should capture the CORS config as a deliverable"); the JSON policy shape is in RESEARCH.md's Pitfall 2, not the codebase |

## Metadata

**Analog search scope:** `frontend/src/features/player-detail/`, `frontend/src/features/roster/`, `frontend/src/components/ui/`, `frontend/src/lib/`
**Files read directly:** `PlayerTradingCard.tsx`, `PlayerTradingCard.test.tsx`, `PlayerDetailPage.tsx` (lines 60-135, 195-262), `GetLinkDialog.tsx`, `button.tsx`, `usePlayerMutations.ts`, `utils.ts`, `utils.test.ts`
**Files scanned via grep:** all `.tsx` under `frontend/src` for `animate-spin`/`Loader`; all `features/**/use*.ts` hook files; `package.json` for `lucide-react`/`html-to-image`
**Pattern extraction date:** 2026-07-02
