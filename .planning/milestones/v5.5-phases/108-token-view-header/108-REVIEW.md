---
phase: 108-token-view-header
reviewed: 2026-09-26T14:35:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-view/PlayerViewHeader.test.tsx
  - frontend/src/features/player-view/PlayerViewHeader.tsx
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 108: Code Review Report

**Reviewed:** 2026-09-26T14:35:00Z
**Depth:** standard
**Files Reviewed:** 4
**Status:** issues_found

## Summary

I reviewed the phase diff (`git diff 46d29300 HEAD`) for the four files in scope, and checked the two tournament call sites (`TournamentPage.tsx:187`, `TournamentDetailPage.tsx:165`) and `PageShell.tsx` for the D-02 one-h1 contract.

The rework matches the locked decisions:
- D-01/D-03: there is one layout, and the nav slot sits last on the player row for both emphases.
- D-02: the name is an `h1` only on `/players/{id}?token=`. On the tournament pages it is a `<p>` with the same classes. Both tournament pages already render their own `h1`: PageShell's `title="Tournaments"`, and `TournamentDetailPage.tsx:181`.
- D-04/D-06: the heading weight and the muted `#N` match the manager layout.
- D-05: the name block is `min-w-0 flex-1` with `break-words`, and the nav is `shrink-0`.
- D-08: `truncate` is gone from the team name.
- The manager and session-viewer branches of `PlayerDetailPage` are unchanged. The only production edit there is the `asPageHeading` prop at line 248.

The tests follow D-11. They use negative class assertions, role-based h1 checks and row-containment checks, and the page-level test asserts exactly one h1. The affected suites pass: 9 files, 88 tests.

There are no blockers. I found one robustness gap: the team name got no overflow protection when it lost `truncate`. I also have two low-priority notes.

## Warnings

### WR-01: Team name has no protection against a long unbroken word, so it can overflow the header at 360px

**File:** `frontend/src/features/player-view/PlayerViewHeader.tsx:46`
**Issue:** The team name `<span className="font-semibold text-lg">` is a flex item (its parent row is `flex items-center gap-3`), so it gets `min-width: auto`. For text, that means the width of its longest unbreakable word. The row cannot shrink it below that width, and nothing lets the word break. The logo next to it is `shrink-0`. A team name that has a long token with no spaces (for example `HobokenUnited2016`, or a hyphen-free club name in some languages) will overflow the row. It spills past `px-4` and can cause horizontal page scroll at 360px. That breaks D-08's "displays in full, no clipping at any width".

The player name, a few lines below, was protected against exactly this: it sits in a `min-w-0 flex-1` block and carries `break-words`. The team name, which is the element this phase set out to un-clip, got neither. The old `truncate block min-w-0` also handled this case, by clipping. Removing it removed the clipping and the overflow guard together.

jsdom cannot see this, and the D-10 browser pass only covers space-separated names (`Riverbend FC` plus a 40+ character stress name that almost certainly has spaces).
**Fix:** Give the team name the same guard the player name has. `min-w-0` lets the flex item shrink, and `break-words` then wraps inside the word only when a line cannot fit:
```tsx
<span className="font-semibold text-lg min-w-0 break-words">{teamName}</span>
```
Confirm it in the browser once with a one-shot `VITE_TEAM_NAME='Supercalifragilisticexpialidocious FC' npm run dev` at 360px, per the CLAUDE.md "prove it in a real browser" rule.

## Info

### IN-01: D-11(b) "not an h1 on the tournament token pages" is pinned only at the component default

**File:** `frontend/src/features/player-view/PlayerViewHeader.test.tsx:115-128`
**Issue:** The "no h1 without `asPageHeading`" behaviour is tested only on the bare component (`renderHeader({...})`, no prop). No page-level test on `TournamentPage` or `TournamentDetailPage` in token mode asserts exactly one `h1`, unlike the one added for `PlayerDetailPage` (`PlayerDetailPage.test.tsx:186-190`). The only way to break this is to deliberately add `asPageHeading` at those call sites. Under CLAUDE.md calibration rule 1 that is a decision, not an accident, so this is only a note.
**Fix:** None required. If you want the symmetry, add one `getAllByRole('heading', { level: 1 })` length-1 assertion to an existing token-mode test in each tournament suite.

### IN-02: Screen readers hear the photo and logo alt text right before the same visible text

**File:** `frontend/src/features/player-view/PlayerViewHeader.tsx:39,50`
**Issue:** The logo uses `alt={teamName}` right before the visible team name. The photo uses `alt={playerName}` right before the name, which is now the page `h1` on the player view. A screen reader announces each name twice. Both images are decorative next to their text. This was already the case before the phase, but line 50 was edited here (`shrink-0` added).
**Fix:** Use `alt=""` on both images when the adjacent text carries the same name. Update the test that asserts `photo.getAttribute('alt')).toBe('Test Player')` (`PlayerViewHeader.test.tsx:86`) at the same time.

---

_Reviewed: 2026-09-26T14:35:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
