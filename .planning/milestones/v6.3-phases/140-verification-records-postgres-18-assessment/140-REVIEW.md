---
phase: 140-verification-records-postgres-18-assessment
reviewed: 2026-11-20T09:52:26Z
depth: standard
files_reviewed: 3
files_reviewed_list:
  - frontend/src/types/import.ts
  - frontend/src/features/roster/PlayerAvatarLink.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
  necessity: 0
status: issues_found
---

# Phase 140: Code Review Report

**Reviewed:** 2026-11-20T09:52:26Z
**Depth:** standard
**Files Reviewed:** 3
**Status:** issues_found

## Summary

Phase 140 has one source commit, `dfc04c64`. It changes three files: it widens a type, corrects a comment and adds a comment to a test. I checked each change against the code it describes. All three are correct. The only finding is one Info item.

**`ParsedSubEvent.playerInCsvName: string | null` (`frontend/src/types/import.ts:40`).**
- The new type matches the backend. `CsvParser.java:249` builds `new SubEvent(minute, null, playerOut)` for an OUT-only line. `CsvImportService.java:92` passes it through unchanged to `CsvImportDto.ParsedSubEvent`, and `CsvImportServiceTest.java:261` asserts that `playerInCsvName()` is null.
- `playerOutCsvName` correctly stays `string`. Both parser branches only ever give it a non-null value: the `!playerOut.isEmpty()` guard at `CsvParser.java:248` on the OUT-only branch, and `inOut[1]...trim()` at `CsvParser.java:259` on the IN/OUT branch.
- The cited requirement is correct: IMPT-14 is the Phase 97 OUT-only substitution requirement in `.planning/milestones/v5.1-REQUIREMENTS.md`.

**Consumers of the widened type.** `ImportDialog.tsx` (lines 212-224) is the only one. No other file in `frontend/src` reads `subEvents` or `playerInCsvName`; `ImportPreviewTable` does not touch sub-events.
- All four helpers it calls already accept null and return early on a falsy name:
  - `isSkipped` (line 159) returns `false`.
  - `isGuest` (line 166) returns `false`.
  - `getGuestName` (line 173) returns `null`, so `?? undefined` gives `undefined`.
  - `resolveNameToId` (line 527) returns `null`.
- So an OUT-only sub is not dropped by the skip filter, and it reaches the confirm request as `playerInId: null, playerInGuestName: undefined`.
- The backend accepts that shape: `CsvImportService.java:479-491` sets `player(null)` and `guestPlayerName(null)`.
- The change is type-only. Runtime behavior is the same, and nothing that consumes the type breaks.

**PlayerAvatarLink comment (`PlayerAvatarLink.tsx:13`).** The corrected `gap-3` matches the card-stack row in `PlayerTable.tsx:151` (`flex items-center gap-3`), which holds the only `PlayerAvatarLink` call in that file (line 154). The rest of the comment also holds:
- The `before:size-11` box is 44px. The `sm` avatar is `size-9`, 36px, so it overhangs by 4px. The `md` avatar is `size-10`, 40px, so it overhangs by 2px. "Up to 4px" is right.
- `gap-3` gives 12px of horizontal clearance, and the card's `p-3` gives 12px vertically.
- No other `gap-2.5` reference to PlayerTable is left in `frontend/src`. The remaining `gap-2.5` hits belong to MatchTable, TournamentTable and AggregateStatsTable and are unrelated.

**A4/A5 comment (`PlayerTable.test.tsx:1084-1087`).** Every claim checks out:
- `PlayerAvatar.tsx:51` renders `<AvatarImage>` only when `photoUrl` is set. Radix's `AvatarImage` renders nothing until its image reports `loaded`.
- jsdom fires no image load event by default, and `vite.config.ts` sets no jsdom resources option.
- `AvatarFallback` has no `delayMs`, so the initials show.
- A4 asserts through `avatarLinks()` (lines 1031-1035) and A5 through `querySelectorAll('[data-slot="avatar"]')`. Both key on the `Avatar` root, which carries `data-slot="avatar"` (`components/ui/avatar.tsx:17`) whether or not the photo loads.
- The comment names both tests, so its position above A4 alone is not misleading.

## Narrative Findings (AI reviewer)

## Info

### IN-01: No frontend test sends an OUT-only substitution through ImportDialog's confirm payload

**File:** `frontend/src/features/import/ImportDialog.tsx:212-224` (fixture at `frontend/src/features/import/ImportDialog.test.tsx:105`)
**Issue:** Before this commit, a test fixture with `playerInCsvName: null` would have failed the type-check. That is probably why `ImportDialog.test.tsx` only uses `subEvents: []`, and why no frontend test anywhere passes a null `playerInCsvName`. The null path described above is correct when traced by hand. However, the only proof that it maps to `playerInId: null` / `playerInGuestName: undefined` (and is not dropped by the skip filter) is that the four helpers accept `string | null | undefined` in their signatures. The type widening makes such a test possible for the first time. This is Info, not Warning, because nothing is broken: the commit fixes a type declaration, not runtime behavior. Under CLAUDE.md rule 2(b), a regression test is required only "where the defect is in behavior a test can observe", and `npm run build`'s type-check is where this defect shows up. A new test would therefore be optional hardening under rule 2(a).
**Fix (optional):** In `ImportDialog.test.tsx`, add one case whose parse response carries `subEvents: [{ minute: 53, playerInCsvName: null, playerOutCsvName: '<a mapped csvName>' }]`. Drive it to confirm, and assert that the request's `subs[0]` equals `{ minute: 53, playerInId: null, playerInGuestName: undefined, playerOutId: <id>, playerOutGuestName: undefined }`. Revert the null-guard in `isSkipped`/`resolveNameToId` once and confirm the test goes red before trusting it (see the memory note on red-checking regression tests).

---

_Reviewed: 2026-11-20T09:52:26Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
