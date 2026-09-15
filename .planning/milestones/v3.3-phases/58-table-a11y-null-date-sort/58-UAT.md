---
status: resolved
phase: 58-table-a11y-null-date-sort
source: [58-01-SUMMARY.md, 58-02-SUMMARY.md, 58-03-SUMMARY.md]
started: 2026-07-01T13:03:33Z
updated: 2026-07-15T00:00:00Z
closed_by: Phase 69 (DEBT-01) — see .planning/phases/69-uat-debt-closure/69-DEBT-CLOSURE.md
---

## Current Test

[session complete — all tests resolved]

## Tests

### 1. Keyboard-operable sort toggle
expected: On any list table, Tab focuses a sortable header label (visible focus ring), and Enter/Space toggles its sort direction (↑/↓ indicator updates). Fully operable without a mouse.
result: pass

### 2. Screen-reader sort state (aria-sort) — optional DevTools check
expected: With browser DevTools open, a currently-sorted column header's `<th>` carries `aria-sort="ascending"` or `"descending"` matching the ↑/↓ arrow; a sortable-but-unsorted column shows `aria-sort="none"`; non-sortable columns (player photo, actions) have no `aria-sort` attribute at all.
result: pass

### 3. /matches — null-date rows always sort last
expected: On the Matches table with at least one match that has no date, clicking/activating the Date column header to sort ascending AND descending both keep the no-date row(s) pinned at the bottom of the list (never floating to the top in either direction). Dated rows still order correctly among themselves.
result: pass (closed-test-covered)
reason: "Unreachable via manual UI (Date is mandatory; match_date NOT NULL). Formally closed as test-covered in Phase 69 (DEBT-01)."
note: "Null-last ordering is proven by the automated MatchTable.test.tsx synthetic null-date row (`sorts null matchDate rows last in ascending AND descending order`, :91). Authoritative closure: .planning/phases/69-uat-debt-closure/69-DEBT-CLOSURE.md."

### 4. /tournaments — null-date rows always sort last
expected: On the Tournaments table with at least one tournament missing a start date, toggling the start-date sort ascending and descending both keep the no-date row(s) last, while dated tournaments order correctly.
result: pass
note: "Confirmed: ascending AND descending both keep the null-date tournament last (criterion met). User observed that a third click clears the sort (aria-sort='none') and the table reverts to natural/insertion order, where the dateless row can appear at the top. Reviewed as a design decision — 'none' is not a sort direction, and sortUndefined only pins nulls while the column is actively sorted. User elected to ACCEPT the 3-state cycle as-is (no code change)."

### 5. Detail pages tolerate a missing date (no crash / blank)
expected: Opening a match with no date (match detail page), and viewing a tournament whose match list includes a dateless match, both render "—" where the date would be — the page loads normally rather than erroring or showing a blank screen.
result: pass (closed-test-covered)
reason: "Unreachable via manual UI (dateless match non-creatable). Formally closed as test-covered in Phase 69 (DEBT-01)."
note: "WR-01 null guards render '—' for a null matchDate — MatchDetailPage.tsx:213 and TournamentDetailPage.tsx:150 (+ null-last sort :52) — covered by type-check + build. Authoritative closure: .planning/phases/69-uat-debt-closure/69-DEBT-CLOSURE.md."

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0
blocked: 0
# Tests 3 & 5 closed as test-covered in Phase 69 (DEBT-01) — see 69-DEBT-CLOSURE.md

## Gaps

- truth: "CSV import handles a match with no date without crashing"
  status: resolved
  reason: "User attempted to import a SubTime CSV with the date/time removed (empty 'Time:' field) and hit a 500 — java.time.format.DateTimeParseException: Text ',Duration:' could not be parsed. CsvParser fed the first whitespace token after 'Time: ' straight into LocalDate.parse."
  severity: major
  test: 3
  resolution: "Fixed in e106692. Product decision (via UAT): matches keep requiring a date (matches.match_date stays NOT NULL). CsvParser now parses the 'Time:' field robustly and throws a descriptive IllegalArgumentException on a missing/blank/invalid date; CsvImportService translates parser IllegalArgumentExceptions into a 400 (also fixes pre-existing 500s on 'too short' / 'no stats header'). Added 2 CsvParser unit tests; full backend suite green (41)."
  artifacts:
    - backend/src/main/java/com/futbold/csvimport/CsvParser.java
    - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
    - backend/src/test/java/com/futbold/csvimport/CsvParserTest.java

- truth: "/matches null-date rows always sort last (ascending AND descending)"
  status: resolved
  reason: "Blocked in manual UAT — a dateless match is non-creatable via the manual UI (match_date NOT NULL, Date mandatory). Covered instead by an automated unit test."
  severity: minor
  test: 3
  resolution: "Formally closed as test-covered in Phase 69 (DEBT-01). Evidence: MatchTable.test.tsx `sorts null matchDate rows last in ascending AND descending order` (:91) — synthetic null-date row asserted last in both sort directions; passing in a fresh suite run (19 files / 146 tests green, 2026-07-15)."
  artifacts:
    - frontend/src/features/match/MatchTable.test.tsx
    - .planning/phases/69-uat-debt-closure/69-DEBT-CLOSURE.md

- truth: "Match/tournament detail pages render '—' for a missing date (no crash/blank)"
  status: resolved
  reason: "Blocked in manual UAT — same prerequisite as Test 3 (dateless match non-creatable via UI). Covered by compile-time null guards + build."
  severity: minor
  test: 5
  resolution: "Formally closed as test-covered in Phase 69 (DEBT-01). Evidence: WR-01 null guards MatchDetailPage.tsx:213 (`match.matchDate ? … : '—'`) and TournamentDetailPage.tsx:150 (`if (!match.matchDate) return '—'`) + null-last sort :52, covered by type-check + build (npm run build green, 2026-07-15). Forward-defense; scenario is UI-unreachable so no runtime render test was added (declined — would touch frontend/ code)."
  artifacts:
    - frontend/src/features/match/MatchDetailPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.tsx
    - .planning/phases/69-uat-debt-closure/69-DEBT-CLOSURE.md

## Notes

**Closed in Phase 69 (DEBT-01, 2026-07-15):** Tests 3 & 5 are now formally closed as
test-covered — see .planning/phases/69-uat-debt-closure/69-DEBT-CLOSURE.md. They were
blocked in manual UAT by design: per the UAT decision, matches always have a
date (NOT NULL), so a dateless match cannot exist and those UI scenarios are
unreachable. The importer now rejects a dateless CSV with a clear 400 rather than
crashing. The frontend's null-matchDate handling (Phase 58 + WR-01) stays as
harmless forward-defense. Tournament null-start-dates (Test 4) are the real,
supported null-date scenario and passed.
