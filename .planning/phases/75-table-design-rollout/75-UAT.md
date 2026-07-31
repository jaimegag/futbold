---
status: complete
phase: 75-table-design-rollout
source: [75-01-SUMMARY.md, 75-02-SUMMARY.md, 75-03-SUMMARY.md, 75-04-SUMMARY.md, 75-05-SUMMARY.md]
started: 2026-07-30T22:28:29Z
updated: 2026-07-31T01:22:24Z
---

## Current Test

[testing complete]

## Tests

### 1. Roster page unchanged after shared-component refactor
expected: /roster looks byte-identical to before — maroon header, radius-clipped shell, neutral rows, #f8fafc background, maroon-underlined "Roster" title. No shifted spacing, no double borders. The PageShell/BrandTable refactor should be invisible.
result: pass

### 2. Matches table restyle + retuned W/L/D row tints
expected: /matches shows the maroon header and radius-clipped shell at max-w-6xl on the #f8fafc background with a maroon-underlined "Matches" title. Won/Lost/Drawn rows carry a *faint* green/red/amber tint that does not fight the maroon header; SCHEDULED rows are plain white. The Result badge column keeps its solid green/red/amber colors. Clicking a row navigates to the match; Date sorts newest-first by default with undated matches last.
result: pass

### 3. Matches mobile card-stack
expected: Below ~768px, /matches replaces the table entirely with a card stack — no horizontal scrollbar anywhere. Each card leads with opponent + score + W/L/D badge; date, H/A and tournament tuck underneath as muted metadata. Status never appears. The Delete icon button is present and tappable at a comfortable touch size.
result: pass

### 4. Tournaments table restyle + icon row actions
expected: /tournaments shows the maroon header and radius-clipped shell at max-w-5xl with a maroon-underlined "Tournaments" title. Rows are neutral white — no semantic tint. The old text Edit/Delete buttons are now pencil and trash icon buttons (trash in destructive red, divider between them). Clicking the tournament *name* navigates; clicking elsewhere in the row does not. Start date sorts newest-first with undated last, and the LEAGUE/CUP badge is unchanged.
result: pass

### 5. Tournaments mobile card-stack
expected: Below ~768px, /tournaments replaces the table with a card stack — no horizontal scrollbar. Each card's top row is the tournament name (tappable, navigates) with the Edit and Delete icons right-aligned; underneath sits one muted metadata line with the LEAGUE/CUP badge, season, and start date.
result: pass

### 6. LEAGUE tournament detail — standings treatment
expected: Open a LEAGUE tournament. The standings table appears *before* the matches section and now wears the maroon header and radius-clipped shell. Your team's row is both subtly tinted AND bold — with no left-border marker and no "Our Team" badge chip anywhere. Inline editing of standings values, add-team, and remove-team (with its confirm prompt) all still work exactly as before.
result: pass

### 7. Tournament detail — matches table reuse
expected: On any tournament detail page, the Matches section now renders the same styled table as /matches (maroon header, W/L/D row tints) — but with NO Tournament column and NO Actions column / Delete button. Match deletion is /matches-only. The page title sits beside the format badge with the maroon underline; page is max-w-5xl on the #f8fafc background. Below md the matches show as cards. For a CUP tournament, the bracket still renders after the matches section.
result: pass

### 8. Shell-only pages — Stats, Cards, Import
expected: /stats, /cards and /import all sit on the #f8fafc background with a maroon-underlined page title ("Stats", "Squad Cards", "CSV Import"). Their tables and content are deliberately UNCHANGED — the stats tables, the card grid with its sticky filter bar, and the import preview/history tables should look exactly as before, just re-framed. Import's content width now matches the other pages rather than the old full-container width.
result: pass

## Summary

total: 8
passed: 8
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

[none yet]
