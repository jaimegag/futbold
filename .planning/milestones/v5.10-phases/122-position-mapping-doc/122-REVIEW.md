---
phase: 122-position-mapping-doc
reviewed: 2026-10-16T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - docs/POSITION-MAPPING.md
  - README.md
findings:
  critical: 0
  warning: 3
  info: 4
  total: 7
status: issues_found
---

# Phase 122: Code Review Report

**Reviewed:** 2026-10-16
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

This is a docs-only phase, so a "bug" here is a statement that does not match the code. I checked the
doc against `PositionLabelTranslator.translate()`, `CsvImportService` (`translatePositionMinutes`,
`resolveFormation`, `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS`, `COLUMNS_ONLY_A_9V9_EXPORT_HAS`, both
`reject*` methods, the `@Transactional` `confirm`), `frontend/src/features/import/ImportDialog.tsx`
(L57-74, L232, L325-340), `frontend/src/types/match.ts` (L21-27) and the three fixtures.

**Checked and correct:**
- All 25 mapped rows and the 3 refused rows match `translate()` and the two refusal sets.
- Each table's column order matches its fixture header: `test-game.csv` L15,
  `test-game-9v9.csv` L19, `test-game-9v9-1323.csv` L3.
- The three quoted refusal messages match the code's string building character for character
  (CsvImportService L214-216, L282-285, L309-312).
- "Nothing is saved" holds for all three refusals. The two format refusals run before the first
  write. The duplicate-code refusal runs after writes, but `confirm` is `@Transactional` and
  `ResponseStatusException` is unchecked, so it rolls back. The import_log write (L497-503) is inside
  the same transaction.
- The zero-minute skip, the NULL squad size counting as 7, and the formation fallback
  (request, then stored, then 1-2-1-2-2-1) are all correct.
- The picker shows only when squadSize is exactly 9, starts on the attach match's saved formation or
  the default, and uses the label "1-2-1-2-2-1 (default)". All as described.
- No fixture player, team or opponent name appears in the doc. I intersected every capitalised word
  in the fixtures with the doc; the only overlap is "Sub"/"Time" from "SubTime".
- Every cited path exists. Both in-page anchors resolve. The README link resolves.
  `doc-links.test.sh` prints 6 passed, 0 failed (working tree clean).
- The deliberate omissions per D-122-02, D-122-04 and D-122-05 were not flagged.

There are no blockers. All three warnings are wrong or misleading sentences, and each fix is a small
wording change. Under CLAUDE.md calibration rule 2 these are "cheap prose fixes", which are exempt
from the one-round limit. None of them needs a test or guard.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: `<format>` is listed as two values, but the code produces four, and the doc's own 11v11 note contradicts it

**File:** `docs/POSITION-MAPPING.md:139` (and `:150`)
**Issue:** The doc says "Here `<format>` reads `7v7 match` or `9v9 match (formation 1-3-2-3)`."
The code (`CsvImportService.java:211-213`) builds
`squadSize == 9 ? "9v9 match (formation " + formation + ")" : squadSize + "v" + squadSize + " match"`.
That gives two more values:
- `9v9 match (formation 1-2-1-2-2-1)`. This is just as reachable as the 1-3-2-3 form. Under
  1-2-1-2-2-1, any non-standard column that lands on an existing code collides: an `LCM` column next
  to `LF`, a `CDM` column next to `CM`, or the same label twice. Under 1-3-2-3 the only collisions
  are of the same kind, because CM and ST are refused first, so 1-3-2-3 is not more special.
- `11v11 match`. Line 150 says "The two-columns-one-position refusal still does [apply]" for
  11v11, so the doc's own text implies a message the line 139 list excludes.

The mistake comes from the plan (122-01-PLAN.md L434). It looks like the plan confused the place
where the merge lives (1-3-2-3) with the places where a collision can happen (all formats).
**Fix:** Name the message shape rather than an incomplete list. This states no 11v11 mapping, so it
stays within D-122-04:
```markdown
Here `<format>` names the match's format, for example `7v7 match` or
`9v9 match (formation 1-2-1-2-2-1)`; a 9v9 match always names its formation.
```

### WR-02: The pass-through rule has no scope, and it is false for 11v11, which the doc otherwise leaves undocumented

**File:** `docs/POSITION-MAPPING.md:88-94`
**Issue:** The heading "Columns not in a table are stored as written" and the sentence "A column
missing from a scenario's table is stored exactly as SubTime wrote it" do not say which formats they
cover. 11v11 has no table, so a manager importing 11v11 will read every column as "not in a table"
and expect verbatim storage. The translator does otherwise for 11v11: `LF` becomes `LCM` and `RF`
becomes `RCM` (`PositionLabelTranslator.java:60-61`; `nineV1323` is false, so these fall to the
`LCM`/`RCM` arm). The doc states the CF exception with "always", but not this one. The plan asked
for this scoping explicitly (122-01-PLAN.md L392: "Scope this to the three documented scenarios.
Say nothing about 11v11's mapping."), and the doc does not do it.
**Fix:** Scope the rule without stating any 11v11 rule:
```markdown
### Columns not in a table are stored as written (7v7 and 9v9)

In the three scenarios above, a column missing from the table is stored exactly as SubTime wrote it.
For example, CB in a 7v7 match is stored as CB. This page says nothing yet about 11v11 (see
[11v11](#11v11)).
```

### WR-03: The same sentence under both 9v9 headings reads as a claim that each formation is what the picker shows

**File:** `docs/POSITION-MAPPING.md:37` and `:57`
**Issue:** Both 9v9 sections say "This is the formation shown on the import's Formation picker."
The natural reading is "this is what the picker displays", and both sections cannot be true at once.
The picker starts on 1-2-1-2-2-1 unless an attach match has a saved formation
(`ImportDialog.tsx:73-74`), and it labels that option "1-2-1-2-2-1 (default)" (`types/match.ts:25`),
not "1-2-1-2-2-1". A manager reading the 1-3-2-3 section could believe the picker already shows
1-3-2-3. That is exactly the forgotten-picker mistake the wrong-formation refusal exists to catch.
The intended meaning is presumably "pick this option on the picker".
**Fix:**
- Line 37: `Pick it on the import's Formation picker, where it is listed as "1-2-1-2-2-1 (default)".`
- Line 57: `Pick it on the import's Formation picker, where it is listed as "1-3-2-3".`

## Info

### IN-01: "A real export has these columns" is followed by a row the real export never has

**File:** `docs/POSITION-MAPPING.md:19`, `:36`, `:56`
**Issue:** Each lead-in says a real export "has these columns", and each table ends with a refused
row (`LF / RF`, `CB / CF`, `CM / ST`) whose whole point is that the real export does not have those
columns. Line 11 explains "refused (400)", so a careful reader works it out, but the lead-in is
literally wrong.
**Fix:** For example, at line 19: "A real 7v7 SubTime export has the columns below, in this order.
The last row lists columns it never has, which are refused."

### IN-02: "7v7 has no formation" leaves out 11v11

**File:** `docs/POSITION-MAPPING.md:98`
**Issue:** The picker is hidden for every size except 9 (`ImportDialog.tsx:65`,
`showFormation = formatSquadSize === 9`). The backend also returns 400 for a formation sent with a
non-9v9 match (`CsvImportService.java:230-234`). The first clause already says "only when the
tournament is 9v9", so the second clause is narrower than it needs to be.
**Fix:** "7v7 and 11v11 have no formation." This is a UI fact, not an 11v11 mapping, so D-122-04 is
not affected. Alternatively, drop the second sentence.

### IN-03: "or is empty" names a state the manager cannot see

**File:** `docs/POSITION-MAPPING.md:132-133`
**Issue:** A NULL squad size shows as 7 everywhere a manager looks. The edit form fills it with
`editingTournament.squadSize ?? 7` (`TournamentForm.tsx:73`), and the import dialog prints
`{squadSize ?? 7}v… tournament` (`ImportDialog.tsx:66-71`). The manager will never see an empty
Squad Size, so the parenthetical sends them looking for something that is not on screen.
**Fix:** "If the tournament really is 9v9 but its Squad Size shows 7, edit it to 9 first."

### IN-04: The "Source of truth" pointer says where a change is made, but not where a refused row changes

**File:** `docs/POSITION-MAPPING.md:156-160`
**Issue:** "That table is where a change is made" is true for mapped rows. Every refused row,
though, comes from `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS` / `COLUMNS_ONLY_A_9V9_EXPORT_HAS` in
`CsvImportService` (L250-252, L260). Also, "the Javadoc table above it" hangs off `translate()`, but
the table is in the class Javadoc (`PositionLabelTranslator.java:13-22`), not in the method's
Javadoc (L52-55).
**Fix:** "...the class Javadoc table define the mapping (D-117-04); a mapped row changes there, a
refused row changes in `CsvImportService`'s two refusal sets."

---

_Reviewed: 2026-10-16_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
