---
phase: 87-frontend-fixes
reviewed: 2026-08-31T04:38:21Z
depth: standard
files_reviewed: 9
files_reviewed_list:
  - frontend/src/App.tsx
  - frontend/src/components/ScrollToTop.tsx
  - frontend/src/components/ScrollToTop.test.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
  - frontend/src/features/match/MatchDetailPage.test.tsx
  - frontend/src/features/import/ImportHistoryTable.tsx
  - frontend/src/features/import/ImportHistoryTable.test.tsx
  - frontend/src/features/import/ImportPreviewTable.tsx
  - frontend/src/features/import/ImportPreviewTable.test.tsx
findings:
  critical: 1
  warning: 0
  info: 0
  total: 1
status: resolved
resolved_by: c63af0c
---

# Phase 87: Code Review Report

**Reviewed:** 2026-08-31T04:38:21Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** resolved — CR-01 fixed in `c63af0c`

## Summary

Plan 01 (UX-11 badge truncation + UX-12 scroll reset) and Plan 02 (UX-13 import table
restyling) both match their PLAN.md/CONTEXT.md decisions closely — the diffs are as small
and surgical as claimed, `badge.tsx`/`brand-table.tsx`/`table.tsx`/`ImportDialog.tsx` are
untouched, the import tables' empty state and `max-h-72` cap are byte-identical, and all
four new/extended test files pass (37/37, re-run independently during this review). The
`ScrollToTop` component is a clean, well-reasoned implementation of D-01/D-02, and the
element-identity-before-class-presence D-08 test is exactly the pattern CLAUDE.md asks for.

**One finding, but it is load-bearing: the UX-11 fix does not actually truncate in a real
browser.** The tournament `<Badge>` is a flex container (`inline-flex` from `badgeVariants`),
and `text-overflow: ellipsis` does not apply to the anonymous flex item wrapping a raw text
child — the badge instead grows past `max-w-[12rem]` unbounded, reproducing the exact defect
UX-11 was filed to close. This is invisible to jsdom (no layout engine) and therefore to the
D-08 test, which is precisely the blind spot CLAUDE.md's G-82-B lesson describes — it just
recurs in a new form here (`display: flex` swallowing `text-overflow`, not a `<button>`'s
anonymous inner box). Verified empirically below, not asserted from memory.

## Critical Issues

### CR-01: Tournament badge does not truncate in a real browser — `text-ellipsis` is inert on an `inline-flex` container

**File:** `frontend/src/features/match/MatchDetailPage.tsx:254`
**Issue:**

```tsx
<Badge variant="secondary" className="max-w-[12rem] text-ellipsis" title={match.tournamentName}>
  {match.tournamentName}
</Badge>
```

`Badge`'s own `badgeVariants` base class list (`frontend/src/components/ui/badge.tsx:8`)
opens with `inline-flex items-center justify-center ... w-fit whitespace-nowrap shrink-0
... overflow-hidden`. The rendered `<span>` is therefore a flex container, and
`{match.tournamentName}` is a bare text child inside it — which becomes an **anonymous flex
item**. Flex items default to `min-width: auto` (≈ their min-content/intrinsic width) and do
not shrink below it just because the flex *container* has a `max-width`. The practical effect:
the badge's content overflows its own `max-w-[12rem]` bound with no ellipsis and, in this
case, no visible clipping at all — the badge simply renders at full content width, identical
to the pre-phase defect UX-11 was filed to close (`.planning/todos/pending/2026-08-18-match-detail-tournament-badge-clips-mid-word.md`).

I confirmed this empirically rather than from memory or jsdom (which cannot observe layout):
rendering the exact utility-class set (`inline-flex items-center justify-center rounded-full
border border-transparent px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0
overflow-hidden max-w-[12rem] text-ellipsis`) via the real Tailwind CDN build in headless
Chrome produces **no truncation and no ellipsis** — the text overflows the pill freely. The
identical text, same `overflow-hidden`/`text-overflow: ellipsis`/`max-width` triple, but with
`display: inline-block` instead of `inline-flex`, truncates correctly with a visible `…`. The
only variable is the flex container.

This is the exact class of defect CLAUDE.md's "UI Components" section warns about for
`<button>` (G-82-B: "a button lays its children out in an anonymous inner box that
`overflow`/`text-overflow` set on the button never clips") — except here it is the `Badge`'s
own `inline-flex` display, not a `<button>`'s UA box, that produces the anonymous
non-shrinking box. 87-CONTEXT.md's D-07 explicitly reasoned "Badge renders a `<span>`, so the
ordinary `truncate`/`text-ellipsis` route works directly here" (`87-CONTEXT.md:134-135`) —
true that `Comp` is a `<span>` and not a `<button>`, but that reasoning did not account for
`badgeVariants`' `inline-flex`, which reproduces the same failure mode by a different
mechanism. The D-08 test (`MatchDetailPage.test.tsx:339-359`) asserts `tagName === 'SPAN'`
and class presence — both true — but neither can observe that the ellipsis never paints,
because jsdom has no layout engine. The test is green; the fix does not work.

**Fix:** Move the truncation onto a non-flex inner element, the same shape the repo already
uses elsewhere for a truncated cell (e.g. `ImportHistoryTable.tsx`'s `<td className="max-w-[200px] truncate">`,
which works because `<td>` is not a flex container). For `Badge`, since the flex layout can't
be dropped without touching `badgeVariants` (out of scope per the D-07 prohibition), wrap the
text in an inner block-level element that owns the truncation and let it shrink within the
badge:

```tsx
<Badge variant="secondary" className="max-w-[12rem] min-w-0" title={match.tournamentName}>
  <span className="truncate block min-w-0">{match.tournamentName}</span>
</Badge>
```

`min-w-0` on the `Badge` itself is also required — without it, the flex item (now the inner
`<span>`) still won't shrink below its own min-content inside the *outer* flex row in
`MatchDetailPage.tsx:247` beside the Edit button, though that's a secondary concern once the
inner span has `truncate`+`block`. Verify the fix the same way this finding was produced: render
the actual class list in a browser (or headless Chrome) at a bounded width — jsdom cannot
confirm this, so the existing D-08 test, unchanged, is necessary but not sufficient; a
before/after screenshot at a narrow viewport is the only real proof.

---

_Reviewed: 2026-08-31T04:38:21Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_

---

## Resolution (orchestrator, /gsd-execute-phase 87)

**CR-01 — FIXED in `c63af0c`.** The finding was confirmed independently before acting, and the
browser measurement refines it in one respect worth recording:

| | Badge width | scrollWidth | Visible result |
|---|---|---|---|
| Before (shipped) | 192px (= the 12rem cap) | 220px | Clipped at **both ends**, no ellipsis |
| After (fix) | 192px | — | `Riverbend Autumn Invitation…` |

The badge did **not** grow past `max-w-[12rem]` as the finding states — `overflow-hidden` did
cap it at 192px. The real defect is worse in a different way: `justify-content: center` on the
flex container centres the non-shrinking anonymous flex item, so the tournament name lost its
**beginning as well as its end**, with no ellipsis anywhere. That matches the originating todo's
title ("clips mid-word") more exactly than "grows unbounded" does.

Applied fix is the one the finding recommends and CLAUDE.md prescribes:

```tsx
<Badge variant="secondary" className="max-w-[12rem] min-w-0" title={match.tournamentName}>
  <span className="truncate block min-w-0">{match.tournamentName}</span>
</Badge>
```

`frontend/src/components/ui/badge.tsx` remains byte-identical, so D-07's prohibition holds.

The D-08 test was updated to assert the property that actually matters — the truncating element
must NOT be the flex Badge (`data-slot !== "badge"`) but an inner block `<span>` within it. The
previous assertion (tagName `SPAN` + `data-slot="badge"` + class presence) was green throughout
the defect's life, which is the G-82-B lesson restated.

**Standing limitation, not an open item:** jsdom has no layout engine, so no vitest test in this
repo can observe the ellipsis painting. The test pins the *element identity*; the paint was
verified in headless Chrome against the real Tailwind build and must be re-verified in a browser
if this markup changes.

Full gate green after the fix: lint clean, 36 files / 330 tests, build succeeded.
