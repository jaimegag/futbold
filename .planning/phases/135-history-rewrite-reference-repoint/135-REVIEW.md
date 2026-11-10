---
phase: 135-history-rewrite-reference-repoint
reviewed: 2026-11-10T04:16:10Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - CLAUDE.md
  - docs/DB-MIGRATION.md
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
  - scripts/__tests__/doc-links.test.sh
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
  necessity: 1
status: issues_found
---

# Phase 135: Code Review Report

**Reviewed:** 2026-11-10T04:16:10Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Scope: `git diff a720573c HEAD` over the five listed files. Four files changed only by SHA-token
swaps; `doc-links.test.sh` gained one `ALLOW_ABSENT` entry plus its reason.

**SHA repoint, checked token by token.** Every hex token of 7 or more characters in the five files
was extracted and resolved with `git cat-file -t`:

- All ten repointed commit ids resolve to a `commit` with an unambiguous short prefix: `272d458`,
  `baf0bb7`, `db61c3fd`, `727fe9f8`, `6464c09`, `455f2d2`, `939efc3` (CLAUDE.md), `31cb32a` (×2,
  DB-MIGRATION.md), `097e8fe` (MatchTable.test.tsx) and `2b71045` (LeagueStandingsTable.test.tsx).
- All ten pre-rewrite ids no longer resolve, as expected after filter-repo, so no stale citation
  remains in these files.
- The two hex tokens left alone (`74cd5c80` and `9a78f6aa` in CLAUDE.md) are manifest file hashes,
  not commits, so leaving them was correct.

**Prose check.** Each new commit was checked against the sentence that cites it:

- `939efc3`: its STATE.md diff inserts the `After` column.
- `6464c09`: adds `.planning/milestones/v4.2-MILESTONE-AUDIT.md`.
- `455f2d2`: is `chore: remove REQUIREMENTS.md for v4.3 milestone`.
- `727fe9f8`: creates the first `.planning/debug/` session (Phase 111).
- `db61c3fd`: archives SEED-002.
- `baf0bb7`: holds the round-3 `84-REVIEW.md` with CR-02 `-DskipITs`.
- `272d458`: is the commit the archived 84-04-SUMMARY dispatched the 108s cold run against.
- `31cb32a`: is the `db-import-cloudsql.sh` completion-target fix.
- `097e8fe` and `2b71045`: are the Phase 75 MatchTable Delete-row fix and the standings
  horizontal-scroll fix that the test titles name.

All sentences still read correctly. The citations will not resolve on the remote until the rewrite
is pushed. Phase 136 owns the push (135-CONTEXT: "Nothing is pushed"), so this is not a defect here.

**`.planning/seeds/` ALLOW_ABSENT entry.** I ran the suite in a fresh `git clone` of HEAD in the
scratchpad: `Results: 6 passed, 0 failed`. I then removed only the new entry: `FAIL: dead path:
.planning/seeds/`, `Results: 5 passed, 1 failed`.

- The entry is needed and minimal. It is an exact-string match, the same as every other entry. It
  cannot hide anything under the directory, and it goes inert once a dormant seed recreates the
  directory.
- It is consistent with CLAUDE.md's two seeds rows: dormant stays live, resolved is archived. Both
  seeds are now tracked under `.planning/milestones/seeds/`, and `.planning/seeds/` has no tracked
  files.

No blockers. The findings below are prose in the reviewed files and one lapsed allow-list entry.
They predate this phase, but the phase edited the same comment block and the same document.
CLAUDE.md rule 2(b) and "a known-wrong sentence is never left in place" call for fixing them now.
No new guard is proposed.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: Phantom requirement — `.planning/research/SUMMARY.md` ALLOW_ABSENT entry has lapsed, and its stated reason is false

**File:** `scripts/__tests__/doc-links.test.sh:103-110, 116`
**Category:** necessity
**Issue:** The comment justifies the entry by saying `.planning/STATE.md`'s "Known reds" section
names this exact citation. It also says to remove the entry once the citation stops needing it. The
citation is gone:

- Commit `948d4c4b` (2026-09-15, `docs: create milestone v5.1 roadmap`) removed the STATE.md line
  that cited it.
- `.planning/STATE.md` has no "Known reds" section today.
- `grep -rlF '.planning/research/SUMMARY.md'` over the whole scan set (`CLAUDE.md`, `README.md`,
  `docs/`, `ROADMAP.md`, `STATE.md`, `todos/pending/`) finds nothing.
- In the clean-clone run, 6 of the 7 entries matched a candidate. This is the one that matched none.

The entry exempts nothing, and the comment gives a reader a false reason to keep it. It is also the
only entry in this "deliberately tiny" list whose reason no longer holds, and that erodes the list's
rule that every entry carries a written reason. It predates Phase 135 (not introduced by this diff).
**Fix:** Delete the `".planning/research/SUMMARY.md"` line from `ALLOW_ABSENT` and the
`.planning/research/SUMMARY.md (added Phase 95)` paragraph, lines 103-110. Then confirm in a clean
clone that the suite prints `Results: 6 passed, 0 failed` and `5 allow-listed`. The verdict cannot
change, because no candidate equals that string.

## Info

### IN-01: ALLOW_ABSENT comment says "The first five entries", which does not match the array, and the new seeds paragraph has the same rationale as that group

**File:** `scripts/__tests__/doc-links.test.sh:92-102`
**Issue:** The paragraph opens "The first five entries" and then describes `phases/`,
`REQUIREMENTS.md`, `quick/`, `research/` and `sketches/`. In array order, the fifth entry is
`research/SUMMARY.md` and `sketches/` is seventh. This was already wrong before the phase, and the
insertion of `.planning/seeds/` moved `sketches/` one place further down. The new seeds paragraph
gives the same reason as that group: the citation is correct, and the path is absent only until the
next event recreates it. Kept as a separate paragraph between the group and the
`research/SUMMARY.md` paragraph, it leaves the "first five" count wrong instead of extending it.
**Fix:** Name the group's members rather than counting array positions, and fold seeds in. For
example: "`.planning/phases/`, `.planning/REQUIREMENTS.md`, `.planning/quick/`,
`.planning/research/`, `.planning/seeds/` and `.planning/sketches/`: the citation is correct ...;
`.planning/seeds/` is emptied when its last seed is archived (Phase 135, SEC-05) and recreated by
the next seed." Then drop the separate seeds paragraph.

### IN-02: DB-MIGRATION.md says the fix made "line 73" read `${TARGET_DB}`, but the fixed line was 75 at the fix commit and is 95 today

**File:** `docs/DB-MIGRATION.md:426`
**Issue:** `git show 31cb32a:scripts/db-import-cloudsql.sh` puts the corrected
`echo "Import complete: ... into ${TARGET_DB}."` at line 75, because the same commit added two
comment lines above it. In today's script it is at line 95. "Line 73" is correct only for the
pre-fix file, which line 421 already cites. A reader following "line 73 now reads" lands on the
wrong line. This predates the phase, but the phase edited this sentence.
**Fix:** Reword to cite the statement, not a line number. For example: "Fixed in commit `31cb32a`:
the `Import complete` echo (line 73 before the fix) now reads `${TARGET_DB}`, ...".

---

_Reviewed: 2026-11-10T04:16:10Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
