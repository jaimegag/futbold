---
created: 2026-08-18T00:00:00.000Z
title: Match-detail tournament badge clips the name mid-word instead of ellipsising
area: frontend
resolves_phase: null
do_at: Any frontend phase touching MatchDetailPage. Small and self-contained; safe to fold into unrelated work on that page.
files:

  - frontend/src/features/match/MatchDetailPage.tsx
  - frontend/src/components/ui/badge.tsx

audit_acknowledged:
  milestone: v4.2
  at: 2026-08-22
---

## Problem

On `/matches/{id}`, a long tournament name rendered in the header `<Badge>` is clipped hard
mid-word with no ellipsis, rather than being truncated deliberately.

Found during Phase 82 UAT (2026-08-18) as `G-82-A` in
`.planning/milestones/v4.2-phases/82-frontend-ux-fixes/82-UAT.md`. **Pre-existing, not a Phase 82 regression** —
`git diff e52aed3..HEAD` shows Phase 82 never touched this markup. Filed rather than fixed in-phase
because UX-09 names the mobile *card-stacks* on `/matches` and `/tournaments`, not the match detail
page, and Phase 82's fence was "no new product surface".

## Cause

`MatchDetailPage.tsx:254-256` renders the name in a shadcn `<Badge>`. `badgeVariants`
(`components/ui/badge.tsx`) carries `whitespace-nowrap shrink-0 overflow-hidden` and `w-fit` but
**no `text-ellipsis`**. Once the badge exceeds the space its parent
(`<div className="flex items-center gap-2 shrink-0 mt-1">`) allows, the text is clipped with no
ellipsis affordance.

## Fix shape

Give the badge a `max-w-` bound plus `text-ellipsis` at the call site (do NOT change
`badgeVariants` globally — `overflow-hidden` there is load-bearing for every other badge in the
app, and every badge elsewhere is short bounded content).

## Caution

Do not "fix" this by copying Phase 82's `G-82-B` inner-span pattern blindly. That defect was
specific to `<button>` anonymous inner boxes; a `<span>`-based Badge does not have that problem,
so the ordinary `truncate`/`text-ellipsis` route works here.
