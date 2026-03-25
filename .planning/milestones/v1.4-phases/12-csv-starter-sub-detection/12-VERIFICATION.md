---
phase: 12-csv-starter-sub-detection
verified: 2026-03-25T00:30:00Z
status: passed
score: 9/9 must-haves verified
re_verification: false
---

# Phase 12: CSV Starter/Sub Detection Verification Report

**Phase Goal:** CSV import correctly identifies which players started the match vs came on as substitutes
**Verified:** 2026-03-25T00:30:00Z
**Status:** PASSED
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|----------|
| 1  | After importing a SubTime CSV, players listed under "Starting Lineup" have role STARTER in match_squads | VERIFIED | `CsvParser.java` lines 99-119 scan for "Starting Lineup"; line 146 `starterNames.contains(csvName)`; `CsvImportService.java` line 265 `p.isStarter() ? SquadRole.STARTER : SquadRole.SUB` |
| 2  | After importing a SubTime CSV, all other squad members (not in "Starting Lineup") have role SUB | VERIFIED | Same confirm() conditional — players not in starterNames get `isStarter=false`, which maps to `SquadRole.SUB` |
| 3  | Existing import behavior for stats, minutes, and opponent detection is unchanged | VERIFIED | Two-pass scan is additive (Step 4a before existing Step 4); fallback `starterNames == null` defaults all to `isStarter=true`; CsvParserTest existing 7 tests still pass |

**Score:** 3/3 success-criteria truths verified

### Plan 01 Must-Have Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|----------|
| 1  | CsvParser detects "Starting Lineup" section and marks matching PlayerRows with isStarter=true | VERIFIED | `CsvParser.java` lines 99-119: scans all lines for `startsWith("Starting Lineup")`, collects odd-indexed tokens into `Set<String> starterNames` |
| 2  | PlayerMapping includes isStarter boolean | VERIFIED | `CsvImportDto.java` line 31: `boolean isStarter` as 8th field on `PlayerMapping` record |
| 3  | MappedPlayerDto includes isStarter boolean | VERIFIED | `CsvImportDto.java` line 81: `boolean isStarter` as 4th field on `MappedPlayerDto` record |
| 4  | CsvImportService.confirm() writes SquadRole.STARTER for isStarter=true and SquadRole.SUB for isStarter=false | VERIFIED | `CsvImportService.java` line 265: `.role(p.isStarter() ? SquadRole.STARTER : SquadRole.SUB)` — hardcoded STARTER is gone |
| 5  | When no "Starting Lineup" section exists in CSV, all players default to isStarter=true | VERIFIED | `CsvParser.java` line 102: `Set<String> starterNames = null`; line 146: `(starterNames == null) \|\| starterNames.contains(csvName)` — null sentinel triggers full-starter fallback |

### Plan 02 Must-Have Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|----------|
| 1  | Import preview table shows a Role column with Starter or Sub badge per player row | VERIFIED | `ImportPreviewTable.tsx` lines 42-52: `columnHelper.accessor('isStarter', { header: 'Role', ... })` with Badge component |
| 2  | Starter badge has blue styling (bg-blue-100 text-blue-800) and Sub badge has slate styling (bg-slate-100 text-slate-600) | VERIFIED | `ImportPreviewTable.tsx` lines 27-30: `ROLE_BADGE` constant with exact class strings |
| 3  | Role column appears as the 3rd column (after Minutes, before Roster Player) | VERIFIED | Column order in `columns` array: csvName (1), minutesPlayed (2), isStarter/Role (3), rosterName display (4), status (5) |
| 4  | Frontend sends isStarter back to the backend in the confirm request | VERIFIED | `ImportDialog.tsx` line 128: `isStarter: m.isStarter` in `MappedPlayerDto` construction inside `handleConfirm()` |

**Score:** 9/9 must-have truths verified

---

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/csvimport/CsvParser.java` | PlayerRow with isStarter field, Starting Lineup parsing | VERIFIED | `PlayerRow` record has 4 fields including `boolean isStarter`; Step 4a scans for "Starting Lineup" |
| `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` | isStarter on PlayerMapping and MappedPlayerDto | VERIFIED | Both records contain `boolean isStarter` |
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | Role assignment using isStarter in confirm() | VERIFIED | `matchNames()` propagates `row.isStarter()`; `confirm()` uses `SquadRole.SUB` conditional |
| `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` | Test verifying starter detection | VERIFIED | `parseStartingLineup()` test present; `assertFalse(aidan.isStarter())` in `parsePlayerRows()`; all 9 tests pass |
| `frontend/src/types/import.ts` | isStarter field on PlayerMapping and MappedPlayerDto | VERIFIED | Both interfaces contain `isStarter: boolean` |
| `frontend/src/features/import/ImportPreviewTable.tsx` | Role column with Starter/Sub badge | VERIFIED | `ROLE_BADGE` constant + `isStarter` accessor column with `header: 'Role'` |
| `frontend/src/features/import/ImportDialog.tsx` | isStarter propagated in confirm request players array | VERIFIED | `isStarter: m.isStarter` included in `MappedPlayerDto` construction at line 128 |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `CsvParser.parse()` | `PlayerRow.isStarter` | "Starting Lineup" section parsing | WIRED | Lines 99-119 scan for section; line 146 assigns boolean from `starterNames.contains(csvName)` |
| `CsvImportService.matchNames()` | `PlayerMapping.isStarter` | propagation from PlayerRow | WIRED | Line 158: `row.isStarter()` passed as 8th argument to PlayerMapping constructor |
| `CsvImportService.confirm()` | `MatchSquad.role` | MappedPlayerDto.isStarter conditional | WIRED | Line 265: `.role(p.isStarter() ? SquadRole.STARTER : SquadRole.SUB)` |
| `ImportPreviewTable.tsx` | `PlayerMapping.isStarter` | column accessor | WIRED | `columnHelper.accessor('isStarter', ...)` directly reads the field |
| `ImportDialog.tsx handleConfirm()` | `MappedPlayerDto` | isStarter included in mapped players | WIRED | Line 128: `isStarter: m.isStarter` in return object with `satisfies MappedPlayerDto` |

---

### Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-08 | 12-01-PLAN.md, 12-02-PLAN.md | Import correctly assigns STARTER vs SUB role per player based on the "Starting Lineup" section of the SubTime CSV | SATISFIED | Full pipeline: CsvParser detects section → isStarter propagates through DTOs → confirm() writes correct SquadRole → frontend shows Role badge and sends isStarter in confirm request |

No orphaned requirements: REQUIREMENTS.md maps only IMPT-08 to Phase 12, and both plans claim it.

---

### Anti-Patterns Found

No anti-patterns detected in any modified file.

The three `placeholder=` matches found in `ImportPreviewTable.tsx` and `ImportDialog.tsx` are legitimate `SelectValue placeholder` props for dropdown UI — not stub code.

---

### Human Verification Required

#### 1. End-to-End CSV Import with Real CSV

**Test:** Upload `Game1769265579865.csv` (or any SubTime CSV with a "Starting Lineup" section) through the import dialog. Check the preview table to confirm the Role column displays "Starter" for players in the Starting Lineup and "Sub" for others. Confirm the import and verify `match_squads` rows in the database have the correct `role` values.

**Expected:** Archie, Caspian, Otto, Rowan, Silas show "Starter" badge (blue); Adrian, Nico show "Sub" badge (slate). After confirm, database confirms STARTER/SUB roles accordingly.

**Why human:** Visual badge appearance (correct colors rendered) and end-to-end import round-trip against the live database cannot be verified programmatically here.

#### 2. Import Preview Table Column Order

**Test:** Open the import preview after uploading a CSV. Visually confirm the column order is: CSV Name, Minutes, Role, Roster Player, Status.

**Expected:** Role column is the 3rd column, appearing between Minutes and Roster Player.

**Why human:** Column render order is confirmed in code but visual layout confirmation requires browser rendering.

---

### Gaps Summary

None. All 9 must-have truths are verified. All 7 artifacts exist and are substantive and wired. All 5 key links are verified. IMPT-08 is satisfied. Tests pass. TypeScript compiles clean. Five commits confirmed in git history (846d789, ebeabdc, 9c2196d, 3b4a3e3, 57df096).

---

_Verified: 2026-03-25T00:30:00Z_
_Verifier: Claude (gsd-verifier)_
