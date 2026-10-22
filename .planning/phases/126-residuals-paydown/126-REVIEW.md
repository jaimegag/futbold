---
phase: 126-residuals-paydown
reviewed: 2026-10-21T21:40:00Z
depth: standard
files_reviewed: 23
files_reviewed_list:
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/match/MatchRepository.java
  - backend/src/main/java/com/futbold/match/MatchService.java
  - backend/src/main/java/com/futbold/tournament/TournamentDto.java
  - backend/src/main/java/com/futbold/tournament/TournamentService.java
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/tournament/TournamentControllerIT.java
  - docs/POSITION-MAPPING.md
  - frontend/src/features/cards/CardsPage.test.tsx
  - frontend/src/features/import/ImportDialog.test.tsx
  - frontend/src/features/match/MatchesPage.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  - frontend/src/features/tournament/TournamentForm.test.tsx
  - frontend/src/features/tournament/TournamentForm.tsx
  - frontend/src/features/tournament/TournamentPage.test.tsx
  - frontend/src/features/tournament/TournamentTable.test.tsx
  - frontend/src/lib/statsFilterOptions.test.ts
  - frontend/src/types/tournament.ts
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: issues_found
---

# Phase 126: Code Review Report

**Reviewed:** 2026-10-21T21:40:00Z
**Depth:** standard
**Files Reviewed:** 23
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

Reviewed the changes since `8db7dce3`: the MATCH-16 squad-size lock (backend 409, `hasMatches` on the
tournament response, a disabled Select in the Edit form), the attach-mode wording of the 7v7 refusal in
the CSV import, the CARD-27 tier tie-break on the trading card, a GetLinkDialog regression test, and
the POSITION-MAPPING.md wording fixes.

The backend logic holds up when traced:
- `validateSquadSize` rejects null before `rejectSquadSizeChangeOnceMatchesExist` unboxes the value, so no NPE.
- The 409 is thrown before any setter runs.
- NULL-as-7 matches what the form shows (`squadSize ?? 7`).
- `existing != null` is a correct stand-in for attach mode, because every non-`create` mode resolves `existing` or 404s.
- No match endpoint can move a match to another tournament, so the lock can't be sidestepped that way.

The tie-break tests fail on the old comparator and pass on the new one. `TournamentForm.test.tsx` and
`PlayerTradingCard.test.tsx` pass locally (38/38) and `tsc -b` is clean.

The one real defect is on the frontend. `hasMatches` is a new field in the tournaments cache, but the
mutations that change it (create, delete and import a match) never invalidate that cache. The lock
can therefore show the wrong state for up to the 60s `staleTime`.

## Warnings

### WR-01: `hasMatches` goes stale after a match is created, deleted or imported, because no match mutation invalidates `tournaments.all`

**File:** `frontend/src/features/match/useMatchMutations.ts:12-23,68-73`, `frontend/src/features/import/useImportMutations.ts:25-35` (consumer: `frontend/src/features/tournament/TournamentForm.tsx:56`)
**Issue:** `squadSizeLocked` reads `editingTournament.hasMatches`, which comes from the
`queryKeys.tournaments.all` list cached by `TournamentPage`. The value depends on the matches table,
but none of the mutations that change match existence invalidate that key:
- `useCreateMatch` invalidates only `matches.all` and `tournaments.bracket(id)`.
- `useDeleteMatch` invalidates only `matches.all`.
- The CSV import's create mode invalidates only match, stats and import keys.

With the global `staleTime: 60 * 1000` (`lib/queryClient.ts:59`), returning to `/tournaments` within
60s shows the cached value.

The bad direction is the one the UI asks the user to take. The lock note says "delete the matches to
change it". A manager who deletes the last match and comes straight back finds the Squad Size select
still disabled, with no way to unlock it short of waiting or reloading. The other direction (a match
just created, select still enabled) fails safe: the backend returns 409 and the form shows it, which
the last `TournamentForm.test.tsx` case already covers. The canonical CRUD rule in CLAUDE.md
(`useMutation` + `invalidateQueries` on success) is broken here by the new cross-feature dependency.
**Fix:** invalidate the tournaments list wherever match existence changes:
```ts
// useMatchMutations.ts — useCreateMatch onSuccess, useDeleteMatch onSuccess
queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });

// useImportMutations.ts — confirm onSuccess (create mode adds a match)
queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.all });
```
One unit test is enough: a delete-match success invalidates `['tournaments']`, asserted with a spy on
`queryClient.invalidateQueries`.

## Info

### IN-01: The comments say the read-time formation gate "matters only for a hand-written SQL change", but data written before MATCH-16 also relies on it

**File:** `backend/src/main/java/com/futbold/match/MatchService.java:313-314`, `backend/src/main/java/com/futbold/tournament/TournamentService.java:81-85`
**Issue:** Until this phase, a squad-size edit on a tournament with matches was allowed. A
production tournament edited 9 -> 7 before this deploy can still hold matches with a stored formation,
and only the read gate hides those. "Only for a hand-written SQL change" is incomplete, and the same
claim appears in the IT comment at `TournamentControllerIT.java:219-221`.
**Fix:** a prose fix, no code change (exempt under the calibration rules). For example: "...matters
only for data written before MATCH-16 or by a hand-written SQL change."

### IN-02: The tier comparator's minutes tie-break makes the pct key redundant

**File:** `frontend/src/features/player-detail/PlayerTradingCard.tsx:233`
**Issue:** `pct` is `Math.round(minutes / total * 100)` with one shared `total`
(`cardBadges.ts:40`), so it never decreases as minutes rise. That makes
`b.pct - a.pct || b.minutes - a.minutes` the same ordering as `b.minutes - a.minutes`. The behavior is
correct, but the comment reads as though rounded pct were an independent key, which may mislead
the next person who touches the tiers.
**Fix:** optional. Either sort by `b.minutes - a.minutes` and say pct follows from it, or keep the code
and add to the comment that pct is a function of minutes.

### IN-03: The lock message exists in two hand-copied versions

**File:** `backend/src/main/java/com/futbold/tournament/TournamentService.java:29-30`, `frontend/src/features/tournament/TournamentForm.tsx:243`
**Issue:** The two strings differ only by the trailing period, and nothing ties them together. An
edit to one leaves the inline note and the 409 root error worded differently. Low cost for one
manager, so recorded for awareness only.
**Fix:** none required. If either is reworded, update both in the same commit.

---

_Reviewed: 2026-10-21T21:40:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
