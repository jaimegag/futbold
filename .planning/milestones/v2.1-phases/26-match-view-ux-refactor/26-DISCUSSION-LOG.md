# Phase 26: Match View UX Refactor — Discussion Log

**Date:** 2026-04-14
**Participants:** User (manager), Claude (builder)

---

## Gray Areas Discussed

All four areas selected by user.

---

## Editing Model

**Q:** Where should a manager edit basic match fields (opponent, date, venue, home/away, round)?

**Options presented:**
- Edit button on detail page *(selected)*
- Inline editing on detail page
- Unified dialog from list only

**Answer:** "Edit button on detail page" — MatchDetailPage gets an "Edit match ✎" button that opens the existing MatchForm dialog. Single entry point for basic fields, reuses existing dialog pattern.

---

## Score & Status Location

**Q:** Score and status are currently inline on MatchDetailPage with separate Save buttons each. Should they stay inline or move into the Edit dialog?

**Options presented:**
- Stay inline *(selected)*
- Move into Edit dialog
- Score inline, status in dialog

**Answer:** Stay inline — score and status are operational fields updated after games; quick inline access makes sense. Dialog handles metadata only.

---

## MatchDetailPage Post-Refactor

**Q:** With 'Edit match' button added and score/status staying inline, what else changes on MatchDetailPage?

**Options presented:**
- Minimal change (add button only)
- Remove Edit from list page
- Consolidate score + status sections

**Answer:** "Do all of the above" (free text) — all three changes:
1. Add "Edit match ✎" button to detail page header
2. Remove Edit button from MatchesPage list row actions
3. Consolidate Score + Status sections into one "Result" section

---

## Tournament Field on Edit

**Q:** Tournament is currently disabled when editing a match. Should that stay locked?

**Options presented:**
- Keep locked *(selected)*
- Make it editable

**Answer:** Keep locked — moving a match between tournaments would affect squad, stats, and bracket. Better to delete and recreate.

---

*Generated: 2026-04-14*
