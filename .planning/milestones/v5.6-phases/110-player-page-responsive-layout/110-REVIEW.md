---
phase: 110-player-page-responsive-layout
reviewed: 2026-09-28T02:57:54Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.tsx
  - frontend/src/features/player-detail/PlayerPitchView.test.tsx
  - frontend/src/features/player-detail/PlayerPitchView.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
findings:
  critical: 0
  warning: 0
  info: 3
  total: 3
status: issues_found
---

# Phase 110: Code Review Report (incremental re-review)

**Reviewed:** 2026-09-28T02:57:54Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

This is an incremental re-review of `git diff 51606d64..HEAD` over the six files. It covers two changes:

- the WR-01/IN-02 fix (`de254f77`): `md:w-auto` dropped from the player-page filter row, and F1 now pins that the class is absent.
- plan 110-03 (`f8cc4d66`, VIEW-18): `PositionPitchCard` drops `useIsPhoneViewport`, `PHONE_MEDIA_QUERY`, the `sizing` prop and the desktop px formula, and renders `phonePitchSizing` cqw at every viewport.

**Prior findings:**
- **WR-01: resolved.** From `md` up the row is now `w-full max-w-[357px]`. With the Select at `md:w-40` and `gap-2`, the dropdown slot is `357 - 160 - 8 = 189px`, which clears the ~167px Select all / Clear bar measured last round.
- **IN-02: resolved.** F1 pins the absence of `md:w-auto`.
- **IN-01: dissolved, as the summary claims.** `useEffect` and `matchMedia` no longer appear in `PositionBreakdownTable.tsx`. No caller anywhere in `frontend/src` still passes `sizing=` or references the hook (grepped).

**VIEW-18 logic is correct:**
- The four outputs (dot, label, value, `showValue`) now come from a single `phonePitchSizing(entry.pct / denom)` call, so no mixed-unit branch is left.
- `denom` is still clamped to 1, so an all-zero row cannot produce NaN.
- The 142px floor claim holds at every viewport. The `/stats` grid is `repeat(auto-fill, minmax(168px, 1fr))` inside `max-w-4xl`. A track can never be under 168px (a sub-168px container overflows rather than shrinking the track), and 168 − `p-3` (24) − `border` (2) = 142. `auto-fill` makes every track equal width, so all cards in one grid render identical dot sizes. Proportions are scale-invariant in cqw on the fixed `aspect-[3/4]` box, so no new dot collisions become possible at wider cards.
- The one intended behavioural delta on desktop `/stats`: a dot at exactly share 0.5 no longer prints its value (22cqw < 22.1, where the old px formula printed at 34 ≥ 34). B-VIEW18 pins this.

**Checks run:** the three affected test files pass (50/50) and `eslint` is clean on all five touched source/test files.

**Rendering is not proven:** jsdom cannot resolve cqw, so none of these tests proves rendering. That claim rests on 110-03-SUMMARY's D7/D8 real-browser checks, which are still pending, `human_judgment: true`, with no verification recorded. VIEW-18 should not be treated as proven until that UAT runs.

No blocker or warning-level defects remain. The three Info items are one stale-rationale cleanup, one factually wrong source comment, and one unverified side effect of the WR-01 fix.

## Narrative Findings (AI reviewer)

## Info

### IN-01: Test commentary still justifies assertions by a "phone branch" / "desktop formula" that no longer exists

**File:** `frontend/src/features/player-detail/PlayerPitchView.test.tsx:162-163,187-190`; `frontend/src/features/stats/PositionBreakdownTable.test.tsx:260-263,274-279`
**Issue:** 110-03 deleted the branch these comments reason about, but four comment blocks still describe it in the present tense:
- C10 (`PlayerPitchView.test.tsx:162-163`) still says "so useIsPhoneViewport reports not-phone". That hook was deleted. The summary's D4 says C10's comment was updated, but only its second half was.
- `PlayerPitchView.test.tsx:187-190` says "The desktop formula prints them at exactly 34px".
- `PositionBreakdownTable.test.tsx:262-263` says the cqw unit is something "only the new phone branch produces".
- `PositionBreakdownTable.test.tsx:275-278` says "Today's desktop threshold (size >= 34px) ... forces the phone branch to have actually run".

The `mockMatchMedia(true)` calls in those two `/stats` tests and in C9 are now inert setup: the component never reads `matchMedia`. The assertions are still sound, as regression guards against a reintroduced viewport gate, but the written reason for each one is false. A maintainer reading them would conclude a desktop px path still exists.
**Fix:** Reword these to the past tense or to the VIEW-18 framing, e.g. C10: "matchMedia stays absent — the desktop default. PositionPitchCard no longer reads it (VIEW-18), so the cqw sizing here proves the single sizing applies at desktop." Drop the now-inert `mockMatchMedia(true)` calls in the two label/value tests, or keep them with a one-line note that they guard against a reintroduced viewport gate.

### IN-02: DOT_ALPHA comment claims pitch labels are "well under 18px", which is false for single-column and player-page cards

**File:** `frontend/src/features/stats/PositionBreakdownTable.tsx:77-78`
**Issue:** The comment was rewritten in 110-03 to say the pitch's label sizes are "well under 18px". Under the one cqw sizing, the largest label is `0.3 × 27 = 8.1cqw`:
- On the player page the pitch box is 357 − 26 = 331px, so the largest label is ~26.8px.
- A single-column `/stats` card on a phone (~317px box) gives ~25.7px.
- Only a 3–5-across desktop grid stays under 18px.

The conclusion is unaffected: holding every label to AA small text (4.5:1) is conservative, since bold text of 18.66px or more only needs 3:1. The stated premise is still wrong, and it anchors the contrast derivation.
**Fix:** "at the pitch's label sizes (7px at the narrowest card, up to ~27px at a 331px pitch box — held to the stricter AA small-text bar, 4.5:1, throughout)".

### IN-03: WR-01 fix left-aligns the lone Select on the All Time tab from `md` up (was centred); not browser-checked

**File:** `frontend/src/features/player-detail/PlayerDetailPage.tsx:196-197`
**Issue:** With `md:w-auto` gone, the row is always 357px wide from `md` up. On the All Time tab, and on By Season / By Tournament with zero options, the only child is the `md:w-40` Select. It now sits at the row's left edge (`flex-row`, default `justify-start`). Before, the row shrank to 160px and the parent's `items-center` centred it. This is a visible shape change on a user-reachable tab. The WR-01 disposition records a live desktop check only for the Season menu, and F1 checks All Time classes below `md` only. Aligning with the card's left edge may well be the preferred look. This is not a defect, but it is an unrecorded side effect of the fix.
**Fix:** Confirm the All Time look at ≥768px during the pending UAT. If centring is wanted, add `md:justify-center` to the row. With the dropdown present its `flex-1` slot absorbs the free space, so Season and Tournament are unaffected. If the left-aligned look is accepted, note it in the WR-01 disposition row.

---

_Reviewed: 2026-09-28T02:57:54Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
