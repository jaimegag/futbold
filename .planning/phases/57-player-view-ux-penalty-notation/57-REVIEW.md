---
phase: 57-player-view-ux-penalty-notation
reviewed: 2026-06-29T00:00:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - frontend/src/features/player-view/MatchHistoryTab.tsx
  - frontend/src/features/player-view/MatchHistoryTab.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
status: issues_found
---

# Phase 57: Code Review Report

**Reviewed:** 2026-06-29T00:00:00Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

This phase adds penalty-score notation to `MatchHistoryTab` via the shared `formatMatchScore` helper, and reworks `PlayerDetailPage` navigation to a Card-first controlled shadcn Tabs toggle with a separate inline-collapsible Match History panel. The implementation is structurally sound: type compatibility between `MatchEntry` and `Pick<Match, ...>` is correct, the controlled Tabs pattern is idiomatic, and the penalty formatter logic is correct (verified against all three test cases).

Two warnings and two info items were found. No critical bugs or security vulnerabilities.

## Warnings

### WR-01: UTC date parsing causes off-by-one display for users in UTC- timezones

**File:** `frontend/src/features/player-view/MatchHistoryTab.tsx:26`

**Issue:** `new Date(match.matchDate).toLocaleDateString()` — ISO date-only strings like `"2024-06-01"` are parsed by the ECMAScript spec as **UTC midnight** (`2024-06-01T00:00:00.000Z`). When `.toLocaleDateString()` renders in a local timezone west of UTC (e.g., UTC-5 America/New_York, UTC-7 America/Los_Angeles), `2024-06-01T00:00:00Z` is still May 31 locally. Every match date will display as one day earlier than the stored value for all users in the Americas. For a football management app whose name strongly suggests a Latin American audience, this affects the majority of users.

**Fix:** Force UTC rendering by passing `{ timeZone: 'UTC' }` to `toLocaleDateString`, or construct the date from parsed parts to avoid timezone interpretation entirely:

```typescript
// Option A — explicit UTC timezone (preserves locale formatting)
new Date(match.matchDate).toLocaleDateString(undefined, { timeZone: 'UTC' })

// Option B — parse parts locally, no UTC ambiguity
const [y, m, d] = match.matchDate.split('-').map(Number);
new Date(y, m - 1, d).toLocaleDateString()
```

Option A is the one-line fix with no behavioral change in UTC+ timezones.

---

### WR-02: matchQuery error state is silently swallowed — blank UI when match history fails

**File:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:136-142`

**Issue:** The inline-collapsible `historySection` only renders a loading spinner (`matchQuery.isLoading`) or the data (`matchQuery.data`). When `matchQuery` errors — a 401, a 500, or a network failure — `isLoading` is false and `data` is undefined, so the expanded section renders a completely empty `<div>` with only padding and a top border. The user clicked "Match History", the panel opened, and there is no content and no error message. This is a silent failure with no recoverability path visible to the user. Compare with `statsQuery.error` at line 83, which gets a full-page message.

**Fix:** Add an error branch inside `historySection`:

```tsx
const historySection = isHistoryOpen && (
  <div className="mt-4 border-t pt-4">
    {matchQuery.isLoading && (
      <p className="text-sm text-muted-foreground">Loading...</p>
    )}
    {matchQuery.error && (
      <p className="text-sm text-muted-foreground">
        Could not load match history. Try refreshing the page.
      </p>
    )}
    {matchQuery.data && <MatchHistoryTab data={matchQuery.data} />}
  </div>
);
```

## Info

### IN-01: MatchHistoryTab tests assert against document.body.textContent

**File:** `frontend/src/features/player-view/MatchHistoryTab.test.tsx:51,70,87-88`

**Issue:** Three tests use `document.body.textContent` to check for score strings (`'2 (4) : 2 (3)'`, `'2 : 3'`, `'—'`, `'–'`). This is broader than necessary — it passes as long as the text appears anywhere in the rendered DOM. The match score span is the only place producing those strings in these isolated renders, so the tests are not wrong, but if a wrapping provider or portal ever leaks matching text they become false positives. Prefer scoping to the specific element:

```typescript
// Instead of:
expect(document.body.textContent).toContain('2 (4) : 2 (3)');

// Prefer:
expect(screen.getByText(/W/)).toHaveTextContent('2 (4) : 2 (3)');
// or query the score span directly
```

---

### IN-02: No test coverage for matchQuery error path in PlayerDetailPage

**File:** `frontend/src/features/player-detail/PlayerDetailPage.test.tsx`

**Issue:** `PlayerDetailPage.test.tsx` does not test the case where `getMatchHistory` rejects. The silent blank-section failure described in WR-02 is not caught by any current test. Once WR-02 is fixed, a test should assert the error message appears:

```typescript
it('shows error message when match history fails to load', async () => {
  mockApi.getMatchHistory.mockRejectedValue(new Error('network error'));
  renderPage();
  const historyBtn = await screen.findByRole('button', { name: /Match History/i });
  fireEvent.click(historyBtn);
  expect(await screen.findByText(/Could not load match history/)).toBeDefined();
});
```

---

_Reviewed: 2026-06-29T00:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
