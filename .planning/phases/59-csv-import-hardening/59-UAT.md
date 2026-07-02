---
status: complete
phase: 59-csv-import-hardening
source: [59-01-SUMMARY.md]
started: 2026-07-01
updated: 2026-07-01
---

## Current Test

[testing complete]

## Tests

### 1. Garbled / missing Score field → 400
expected: A CSV with a missing/garbled `Score:` metadata field returns HTTP 400 with a friendly `{"error": ...}` message mentioning the score field, not a 500.
result: pass
observed: |
  POST /api/import/parse with `Score: 7` (no colon) → HTTP 400
  {"error":"Score field on metadata line is garbled: 'Score: 7'"}

### 2. Subs line missing ' IN ' separator → 400
expected: A `Subs` row like `8:42,  Sub: Bob OUT` (no ` IN ` separator) returns HTTP 400 with a friendly message, not a 500.
result: pass
observed: |
  `8:42,  Sub: Nico OUT` → HTTP 400
  {"error":"Substitution at 8:42 missing ' IN ': 'Nico OUT'"}

### 3. Subs line missing comma → 400 (CR-01 regression)
expected: A `Subs` row containing `Sub:` but no comma returns HTTP 400 flagging the missing separator, not a raw ArrayIndexOutOfBoundsException / 500.
result: pass
observed: |
  `8:42  Sub: Nico IN Otto OUT` (space instead of comma) → HTTP 400
  {"error":"Substitution line missing ',' separator: '8:42  Sub: Nico IN Otto OUT'"}
  (Pre-fix this threw a raw ArrayIndexOutOfBoundsException → 500.)

### 4. Non-numeric numeric cell → friendly 400 (no raw Java text)
expected: A non-numeric value in a numeric cell returns HTTP 400 with a friendly message identifying the field/value; body does NOT contain raw `For input string: "x"`.
result: pass
observed: |
  Canonical row `Adrian, abc,0,5,4,6,0,24` → HTTP 400
  {"error":"Minutes value 'abc' for player 'Adrian' is not a number"}
  No "For input string" text in the response body.

### 5. Well-formed CSV still imports (no regression)
expected: A normal, well-formed SubTime CSV parses and previews exactly as before.
result: pass
observed: |
  test-game.csv → HTTP 200 parse preview: csvOpponent "Northern Eagles",
  csvMatchDate 2026-01-24, score 7:11, playerMappings + goalEvents + subEvents
  all populated. Happy-path parse/confirm flow intact.

## Summary

total: 5
passed: 5
issues: 0
pending: 0
skipped: 0

## Gaps

[none]

## Method

Live end-to-end UAT against a locally-run backend (Spring Boot, `local` profile,
Postgres on :5432). Authenticated as MANAGER (`admin`), then POSTed each CSV to
`POST /api/import/parse` (multipart). Fixtures were derived by mutating
`backend/src/test/resources/csvimport/test-game.csv`. Confirms the full
CsvParser → CsvImportService → GlobalExceptionHandler path returns a real
`400 {"error": "<friendly message>"}` for malformed input and `200` for
well-formed input.
