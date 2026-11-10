---
phase: 17-match-event-table-guest-save-fix
verified: 2026-03-26T00:00:00Z
status: passed
score: 3/3 must-haves verified
re_verification: false
---

# Phase 17: MatchEventTable Guest Save Fix — Verification Report

**Phase Goal:** Editing and saving events on a match with CSV-imported guest players works correctly — guest substitution rows pass validation and guest names are preserved through the manual save path
**Verified:** 2026-03-26
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Clicking Save events on a match with guest substitutions does not produce a validation error | VERIFIED | `validate()` in MatchEventTable.tsx lines 186-201: `const hasPlayerOn = !!row.playerId \|\| !!row.guestPlayerName` and `const hasPlayerOff = !!row.playerOutId \|\| !!row.playerOutGuestName` — guest names accepted as substitution alternatives |
| 2 | After saving events manually, guest player names remain visible as italic labels in the event table | VERIFIED | `rowToRequest()` (lines 38-50) serializes `guestPlayerName`, `assistGuestName`, `playerOutGuestName`; backend service builder (MatchService.java lines 221-223) persists all three; `toEventResponse()` (lines 273-280) returns them; component renders `<GuestLabel>` at lines 257, 271, 331, 349 when those fields are non-null |
| 3 | MatchEventRequest type (both TS and Java) includes guestPlayerName, assistGuestName, and playerOutGuestName optional fields | VERIFIED | TS: `frontend/src/types/match.ts` lines 92-94 have all three optional fields. Java: `MatchDto.java` lines 77-79 have all three `String` fields as the final three record components |

**Score:** 3/3 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/types/match.ts` | MatchEventRequest with guest name fields | VERIFIED | Lines 92-94: `guestPlayerName?: string \| null`, `assistGuestName?: string \| null`, `playerOutGuestName?: string \| null` present |
| `frontend/src/features/match/MatchEventTable.tsx` | Guest-aware validate() and rowToRequest() | VERIFIED | `rowToRequest()` at lines 38-50 maps all three guest fields; `validate()` at lines 186-201 uses guest name alternatives |
| `frontend/src/features/match/useMatchMutations.ts` | Mutation type includes guest name fields via shared import | VERIFIED | Lines 3-9 import `MatchEventRequest` from `@/types/match`; line 91 uses `Array<MatchEventRequest>` — no inline type drift vector |
| `backend/src/main/java/com/futbold/match/MatchDto.java` | MatchEventRequest record with guest name fields | VERIFIED | Lines 77-79: `String guestPlayerName`, `String assistGuestName`, `String playerOutGuestName` as trailing record components |
| `backend/src/main/java/com/futbold/match/MatchService.java` | Guest-aware substitution validation and entity builder | VERIFIED | Line 177: `evtReq.playerOutGuestName() == null \|\| evtReq.playerOutGuestName().isBlank()` in substitution check; lines 221-223: `.guestPlayerName(evtReq.guestPlayerName())`, `.assistGuestName(evtReq.assistGuestName())`, `.playerOutGuestName(evtReq.playerOutGuestName())` in builder |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `MatchEventTable.tsx` | `frontend/src/types/match.ts` | `import type { MatchEventRequest }` | WIRED | Line 14: `import type { MatchEventRequest } from '@/types/match'` — confirmed present |
| `MatchEventTable.tsx` | `POST /api/matches/{id}/events` | `useBulkReplaceEvents mutation` | WIRED | Line 139: `const bulkReplaceEvents = useBulkReplaceEvents()`; line 205-208: `bulkReplaceEvents.mutate({ matchId, events: rows.map(rowToRequest) }, ...)` |
| `MatchService.java` | `MatchDto.java` | `MatchDto.MatchEventRequest parameter` | WIRED | Line 177: `evtReq.playerOutGuestName()` confirms DTO accessor used in validation; lines 221-223 confirm guest name accessors used in entity builder |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|--------------|--------|-------------------|--------|
| `MatchEventTable.tsx` | `rows` (EventRow[]) | `useQuery(['events', matchId])` → `matchesApi.getEvents(matchId)` → `GET /api/matches/{id}/events` → DB query via `matchEventRepository.findByMatchIdOrderByMinute(matchId)` | Yes — JPA repository query; `guestPlayerName`, `assistGuestName`, `playerOutGuestName` mapped in `toEventResponse()` lines 273-280 and populated in `useEffect` at lines 153-155 | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend compiles with 9-argument MatchEventRequest record | `mvn compile -q` | Exit 0 (no output) | PASS |
| Frontend TypeScript compiles with shared MatchEventRequest type | `npx tsc --noEmit` | Exit 0 (no output) | PASS |
| Integration tests use 9-argument constructors | Grep MatchControllerIT.java for `MatchEventRequest(` | All 5 calls on lines 251, 274, 298, 299, 300 have 9 arguments including 3 trailing `null` | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| IMPT-10 | 17-01-PLAN.md | Guest option for unmatched CSV players — events kept with CSV name displayed, no stats attributed; requires `guest_player_name` column on `match_events` | SATISFIED | Guest name columns established in Phase 16 (V11 migration, MatchEvent entity). Phase 17 closes the remaining gap: manual save path now serializes and persists guest names. Both frontend validate()/rowToRequest() and backend DTO/service validation are guest-aware. REQUIREMENTS.md line 52 marks IMPT-10 as Complete at Phase 17. |

No orphaned requirements — REQUIREMENTS.md maps IMPT-10 exclusively to Phase 17, which is the only requirement ID declared in the plan frontmatter.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| None found | — | — | — | — |

Checked all 6 modified files for TODO/FIXME, empty returns, stub handlers, and hardcoded empty props. None detected. The `setIsDirty(false)` in `handleSave` onSuccess is correct behavior (not a stub). `return null` does not appear in any modified file.

### Human Verification Required

#### 1. Guest Substitution Round-Trip Smoke Test

**Test:** Import a CSV file containing a match with guest player substitutions. Open the match detail page. Confirm guest player names appear as italic "(guest)" labels in the event table. Click "Save events". Confirm no validation error appears. Reload the page and confirm guest names are still visible as italic labels.

**Expected:** No error on save; guest names persist through reload as italic labels.

**Why human:** Round-trip through browser rendering, React state hydration, actual Postgres write, and re-fetch requires a live app session. Cannot verify DOM rendering or post-save re-query behavior programmatically.

#### 2. Mixed-Mode Substitution (guest-on, regular-off)

**Test:** On a match with a guest player substitution where the player coming ON is a guest name (italic) and the player going OFF is a squad player (dropdown), click Save events.

**Expected:** Save succeeds; both sides of the substitution are preserved correctly after reload.

**Why human:** Validates the asymmetric case where `guestPlayerName` is set but `playerOutId` is a real FK — requires live UI interaction to confirm both fields survive serialization.

### Gaps Summary

No gaps found. All five bugs identified in the plan are fixed and verified:

1. Frontend `validate()` — now accepts `guestPlayerName` as alternative to `playerId` and `playerOutGuestName` as alternative to `playerOutId` for substitutions.
2. Frontend `rowToRequest()` — now serializes `guestPlayerName`, `assistGuestName`, `playerOutGuestName` to the request payload.
3. Frontend `MatchEventRequest` TS type — three optional guest name fields added.
4. Java `MatchDto.MatchEventRequest` record — three nullable `String` fields added as trailing components.
5. Java `MatchService.bulkReplaceEvents` — substitution validation relaxed and entity builder extended.

Both commits (1f2e01d, 0ad9fbb) verified present in git history. Backend and frontend compile clean. IMPT-10 satisfied.

---

_Verified: 2026-03-26_
_Verifier: Claude (gsd-verifier)_
