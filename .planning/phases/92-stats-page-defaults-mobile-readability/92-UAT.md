---
status: testing
phase: 92-stats-page-defaults-mobile-readability
source: [92-VERIFICATION.md]
started: 2026-09-10T17:11:33Z
updated: 2026-09-10T17:11:33Z
---

## Current Test

number: 1
name: STAT-15 live seeding — fresh load, fallback, and no re-seed of an open page
expected: |
  Fresh loads seed the By Tournament dropdown from the active flag (or fall back to the
  newest-created tournament when no flag is set); an already-open Stats page is never silently
  re-seeded by an activation performed elsewhere.
awaiting: user response

## Tests

### 1. STAT-15 live cross-tab / fresh-load seeding (D-06, D-08)
expected: Flag a tournament active from the tournaments list, then open the Stats page with a full page load (not a client-side nav) — the By Tournament dropdown opens on the flagged tournament. Clear the flag, reload, and it reverts to the newest-created tournament (the D-06 fallback). Then, with the Stats page already open, flag a DIFFERENT tournament from another tab: the open page's selection must NOT change (D-08).
result: [pending]

### 2. STAT-16 statless season renders ordinary, never greyed out (D-11)
expected: Open the Stats page's By Season dropdown. It opens on the newest season. Selecting a season whose tournament has no imported stats is possible, and renders the ordinary "No stats available for this filter." message — the option is never disabled, greyed, or annotated with a stat count.
result: [pending]

### 3. TOUR-06 Star / StarOff visual neutrality
expected: The Star and StarOff row-action icons both render neutral gray (text-muted-foreground, hover:text-foreground) — visually distinct from Delete's destructive red and from the Active badge's maroon accent. Source was confirmed identical across both branches; this is the visual confirmation.
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
