---
phase: 16-csv-import-guest-skip-fix
verified: 2026-03-26T00:00:00Z
status: passed
score: 9/9 must-haves verified
re_verification: false
---

# Phase 16: CSV Import Guest/Skip Fix Verification Report

**Phase Goal:** Fix CSV import to correctly handle Skip and Guest player mappings — skip-mapped players' events are dropped from the confirm payload, and guest-mapped players' events carry the CSV name for display without corrupting roster stats.
**Verified:** 2026-03-26
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|----------|
| 1  | V11 migration adds guest_player_name, assist_guest_name, player_out_guest_name to match_events | VERIFIED | `V11__add_guest_player_name_columns.sql` adds all three VARCHAR(100) columns |
| 2  | ParsedGoalDto and ParsedSubDto accept optional guest name fields | VERIFIED | `CsvImportDto.java` records have `scorerGuestName`, `assisterGuestName`, `playerInGuestName`, `playerOutGuestName` |
| 3  | CsvImportService.confirm() writes guest names to MatchEvent when guest fields are non-null | VERIFIED | Goal loop: `.guestPlayerName(g.scorerGuestName())`, `.assistGuestName(g.assisterGuestName())`; Sub loop: `.guestPlayerName(s.playerInGuestName())`, `.playerOutGuestName(s.playerOutGuestName())` |
| 4  | MatchEventResponse includes guest name fields for frontend display | VERIFIED | `MatchDto.MatchEventResponse` record has `guestPlayerName`, `assistGuestName`, `playerOutGuestName`; `MatchService.toEventResponse()` passes all three via getters |
| 5  | Selecting Skip for an unmatched player removes all primary-actor events from the confirm payload | VERIFIED | `ImportDialog.tsx` filters goals where scorer is skipped and drops subs where either player is skipped |
| 6  | A Guest option appears in the player mapping dropdown for all player rows | VERIFIED | Both MATCHED (line 76) and AMBIGUOUS/UNRECOGNIZED (line 112) Select dropdowns contain `<SelectItem value="guest">` |
| 7  | Guest-mapped players are excluded from the players[] stats array | VERIFIED | `players[]` construction skips entries where `override === null || override === 'guest'` |
| 8  | Guest-mapped player events carry the CSV name as guest name fields in the confirm payload | VERIFIED | `isGuest()`/`getGuestName()` helpers populate `scorerGuestName`, `assisterGuestName`, `playerInGuestName`, `playerOutGuestName` in goals/subs arrays |
| 9  | MatchEventTable renders guest names as italic read-only labels instead of PlayerSelect dropdowns | VERIFIED | `GuestLabel` component renders `{name} (guest)` in italic muted style; all four guest-name slots (GOAL player, GOAL assist, SUB on, SUB off) check guest field before rendering PlayerSelect |

**Score:** 9/9 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/resources/db/migration/V11__add_guest_player_name_columns.sql` | Three new VARCHAR(100) columns on match_events | VERIFIED | All three ADD COLUMN statements present and correct |
| `backend/src/main/java/com/futbold/match/MatchEvent.java` | JPA entity fields for guest names | VERIFIED | `guestPlayerName`, `assistGuestName`, `playerOutGuestName` fields with `@Column` annotations; Lombok @Getter/@Setter via class-level `@Getter @Setter` |
| `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` | Guest name fields on ParsedGoalDto and ParsedSubDto | VERIFIED | Both records have the four guest name fields with comments explaining null semantics |
| `backend/src/main/java/com/futbold/match/MatchDto.java` | Guest name fields on MatchEventResponse | VERIFIED | 14-field record with all three guest name fields in correct positions |
| `frontend/src/types/import.ts` | Updated ParsedGoalDto and ParsedSubDto with guest name fields | VERIFIED | Both interfaces have optional `scorerGuestName`, `assisterGuestName`, `playerInGuestName`, `playerOutGuestName` |
| `frontend/src/types/match.ts` | MatchEvent interface with guest name fields | VERIFIED | `guestPlayerName`, `assistGuestName`, `playerOutGuestName` optional fields match backend JSON keys |
| `frontend/src/features/import/ImportDialog.tsx` | Skip event filtering + guest name resolution in handleConfirm | VERIFIED | `isSkipped`, `isGuest`, `getGuestName` helpers; filter/map logic for goals and subs; `resolvedOverrides` typed as `Record<string, number \| null \| 'guest'>` |
| `frontend/src/features/import/ImportPreviewTable.tsx` | Guest option in roster player Select dropdown | VERIFIED | Guest SelectItem in both MATCHED and AMBIGUOUS/UNRECOGNIZED branches |
| `frontend/src/features/match/MatchEventTable.tsx` | Guest name display as italic labels | VERIFIED | `GuestLabel` component; all four render slots check guest fields; `isOpponentGoal` updated to exclude guest scorers |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `CsvImportService.confirm()` | `MatchEvent` entity (goal events) | `.guestPlayerName(g.scorerGuestName())`, `.assistGuestName(g.assisterGuestName())` | WIRED | Lines 285-286 in CsvImportService.java |
| `CsvImportService.confirm()` | `MatchEvent` entity (sub events) | `.guestPlayerName(s.playerInGuestName())`, `.playerOutGuestName(s.playerOutGuestName())` | WIRED | Lines 321-322 in CsvImportService.java |
| `MatchService.toEventResponse()` | `MatchDto.MatchEventResponse` | `e.getGuestPlayerName()`, `e.getAssistGuestName()`, `e.getPlayerOutGuestName()` | WIRED | Lines 268, 272, 275 in MatchService.java |
| `ImportDialog.tsx handleConfirm` | `ConfirmRequest` goals/subs | `isSkipped` filter + `scorerGuestName`/`playerInGuestName` population | WIRED | Lines 160-198 in ImportDialog.tsx |
| `ImportPreviewTable.tsx` | `resolvedOverrides` | `onValueChange` with `'guest'` sentinel in both Select dropdowns | WIRED | Lines 67-68 and 103-104 in ImportPreviewTable.tsx |
| `MatchEventTable.tsx` | `MatchEvent.guestPlayerName` | Conditional rendering in Player column and Conditional column | WIRED | Lines 249-266 (Player), 325-344 (Conditional) in MatchEventTable.tsx |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|-------------------|--------|
| `MatchEventTable.tsx` | `guestPlayerName`, `assistGuestName`, `playerOutGuestName` | `existingEvents` mapped in useEffect from `MatchEvent` API response | Yes — values originate from DB columns populated by CsvImportService via Flyway V11 columns | FLOWING |
| `ImportDialog.tsx` | `resolvedOverrides` | User-driven state from `handleOverrideChange` callbacks in ImportPreviewTable | Yes — flows from user selection through `isGuest`/`isSkipped` helpers into confirm payload | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend compiles with guest name changes | `mvn compile -q` | No output (clean) | PASS |
| Frontend TypeScript compiles with guest name types | `npx tsc --noEmit` | No output (clean) | PASS |
| All 4 summary commits exist in git history | `git log --oneline` grep | 1369802, 4460528, eea94a1, 2ac958a all present | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| IMPT-09 | 16-01, 16-02 | When "Skip" is selected for an unmatched player, all events referencing that player are dropped | SATISFIED | `ImportDialog.tsx` filters goals (scorer skipped drops goal; assister skipped nulls assister) and subs (either player skipped drops sub) |
| IMPT-10 | 16-01, 16-02 | "Guest" option keeps events with CSV name displayed; no stats attributed to roster player; requires `guest_player_name` column | SATISFIED | V11 migration adds DB column; backend entity + DTO + service plumbed; frontend dropdown, skip-from-stats logic, and GuestLabel display all implemented |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| ImportDialog.tsx | 260, 281 | `placeholder=` on SelectValue | Info | UI placeholder text for dropdowns — not a stub; expected behavior |
| ImportPreviewTable.tsx | 108 | `placeholder=` on SelectValue | Info | UI placeholder text — not a stub |
| MatchEventTable.tsx | 56, 66, 88, 299, 333 | `placeholder=` on props/inputs | Info | Legitimate placeholder prop for PlayerSelect and minute input |

No blocker or warning anti-patterns found. All placeholder occurrences are legitimate `placeholder` HTML/prop attributes used for Select and input UI elements, not empty implementations.

### Human Verification Required

#### 1. Skip behavior — end-to-end import flow

**Test:** Import a CSV that has an unmatched player. In the preview table, select "Skip" for that player. Confirm the import. Open the match event table for the imported match.
**Expected:** No ghost "Select player" rows appear for that player. Goals where the skipped player was the scorer are absent; goals where the skipped player was only the assister are present with assister set to null.
**Why human:** Cannot verify filtering behavior without a real CSV file and running app.

#### 2. Guest behavior — end-to-end import flow

**Test:** Import a CSV with an unmatched player. Select "Guest" for that player. Confirm the import. Open the match event table.
**Expected:** Events involving the guest player appear with an italic "(guest)" label showing the CSV name. The player does not appear in match stats. No PlayerSelect dropdown is shown for the guest-named slots.
**Why human:** Cannot verify display without a running app and real import data.

#### 3. isOpponentGoal guard for guest scorer

**Test:** Import a CSV with a goal by an unmatched player mapped as Guest (playerId=null, guestPlayerName set). View the match event table.
**Expected:** The goal row shows the guest name as italic label, not as "Opponent Goal". The isOpponentGoal flag is false.
**Why human:** Requires visual inspection of the rendered event table with real imported data.

### Gaps Summary

No gaps found. All 9 observable truths are verified. Both requirements IMPT-09 and IMPT-10 are satisfied by the implementation. The backend and frontend compile cleanly. All four commits referenced in the summaries exist in git history.

---

_Verified: 2026-03-26_
_Verifier: Claude (gsd-verifier)_
