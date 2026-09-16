---
phase: 96-position-vocabulary-import-translation
verified: 2026-09-16T16:00:00Z
status: human_needed
score: 2/4 roadmap truths programmatically verified (2 more statically wired, visual confirmation deferred to human)
covered_files: [".planning/REQUIREMENTS.md", ".planning/phases/96-position-vocabulary-import-translation/96-01-PLAN.md", ".planning/phases/96-position-vocabulary-import-translation/96-01-SUMMARY.md", ".planning/phases/96-position-vocabulary-import-translation/96-02-PLAN.md", ".planning/phases/96-position-vocabulary-import-translation/96-02-SUMMARY.md", "backend/src/main/java/com/futbold/csvimport/CsvImportService.java", "backend/src/main/java/com/futbold/player/Position.java", "backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java", "backend/src/test/java/com/futbold/csvimport/CsvParserTest.java", "backend/src/test/java/com/futbold/player/PositionTest.java", "backend/src/test/resources/csvimport/test-game-9v9.csv", "backend/src/test/resources/csvimport/test-game.csv", "frontend/src/features/roster/PositionBadge.tsx", "frontend/src/features/stats/PositionBreakdownTable.test.tsx", "frontend/src/features/stats/PositionBreakdownTable.tsx", "frontend/src/types/player.ts", "frontend/src/types/position.test.ts", "scripts/__tests__/csv-cleanup-dirty.csv", "scripts/__tests__/csv-cleanup.test.sh"]
covered_digest: "v1:sha256:f5a3a34f42316950ad2af7635dd00f4499d34a73a145c227cc8e8e98f399a8c1"
behavior_unverified: 0
overrides_applied: 0
behavior_unverified_items: []
human_verification:
  - test: "In the player add/edit form's position picker, do LCM and RCM appear as green badges visually identical in treatment to CAM, CM, LM and RM, and does toggling one show the selected ring the same way the existing codes do?"
    expected: "LCM and RCM render with the same bg-green-100/text-green-700/border-green-300 default and bg-green-500/text-white/border-green-600/font-semibold selected classes as CAM/CM/LM/RM, with the same ring/selected affordance."
    why_human: "jsdom has no layout or color-rendering engine; POSITION_GROUP and GROUP_CLASSES are statically verified to map LCM/RCM to the 'mid' group's exact class strings, but the visual result on screen is unprovable by a vitest assertion."
  - test: "At 360px, does the picker grid reflow by wrapping, in canonical vocabulary order, with the final row fully visible and no horizontal scrollbar? (UC-3)"
    expected: "16 toggle buttons wrap at gap-2 with no fixed column count clipping the final row, no horizontal scroll."
    why_human: "Reflow/wrapping at a specific viewport width is a layout property jsdom cannot observe."
  - test: "On the Stats page pitch diagram, for a player with minutes in those positions, do LCM, CAM and RCM sit as exactly three dots on one line with LCM left of CAM and RCM right of it, and do LM and RM stay wider and lower on their own line? (UC-1)"
    expected: "LCM [32,31], CAM [50,31], RCM [68,31] render as three dots on one line; LM [17,47] and RM [83,47] stay on their own, lower, wider line."
    why_human: "PITCH coordinates are statically confirmed correct in source, but actual dot placement/rendering on the pitch SVG/canvas is a jsdom-unobservable layout property."
  - test: "In the position-breakdown matrix, do the LCM and RCM columns appear between CM and RM in defense-to-offense order, with horizontal scrolling still the only accommodation and no column dropped, stacked or hidden? (UC-2)"
    expected: "16 columns render inside the existing overflow-x-auto wrapper, LCM/RCM between CM and RM, no column dropped/stacked/hidden."
    why_human: "COLUMN_RANK values are statically confirmed correct, but whether all 16 columns actually render without being dropped/stacked/hidden at phone width is a jsdom-unobservable layout property."
---

# Phase 96: Position Vocabulary & Import Translation Verification Report

**Phase Goal:** The position vocabulary includes `LCM`/`RCM` as advanced midfielders, and SubTime CSV
imports translate `LF`/`RF` rows into them, so the app's position data matches the team's actual 9v9
formation.

**Verified:** 2026-09-16
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Manager can select `LCM`/`RCM` in the picker; both render as green midfield badges matching CAM/CM/LM/RM treatment | ? UNCERTAIN (statically wired, visually unconfirmed) | `PositionBadge.tsx:7` adds `LCM: 'mid', RCM: 'mid'` to `POSITION_GROUP`; `GROUP_CLASSES.mid` is the identical class string CAM/CM/LM/RM already use (unchanged). `PlayerForm.tsx:148` renders `POSITIONS.map(pos => ...)` unmodified, so it inherits the two new codes with zero edits (`git status --porcelain` empty on that file). No test can observe the rendered color/ring — see human verification below. |
| 2 | `LCM`/`RCM` sit beside CAM in the pitch diagram and the matrix's static column order | ? UNCERTAIN (statically wired, visually unconfirmed) | `PositionBreakdownTable.tsx`: `PITCH.LCM = [32,31]`, `PITCH.RCM = [68,31]`, `PITCH.CAM = [50,31]` (unchanged) — literal values read directly from source, match D-96-06 exactly. `COLUMN_RANK` reads `LM 6, CDM 7, CM 8, LCM 9, CAM 10, RCM 11, RM 12, LW 13, ST 14, RW 15` — matches D-96-07 exactly. `PITCH`/`COLUMN_RANK` are typed `Record<Position, ...>`, so the frontend build (`npm run build`, confirmed green by orchestrator) is a compile-time proof both maps cover all 16 codes. Actual on-screen dot placement/column rendering is unprovable by vitest — see human verification below. |
| 3 | Importing a SubTime CSV with `LF`/`RF` rows records those minutes as `LCM`/`RCM`; `LM`/`RM` continue unchanged | ✓ VERIFIED | `CsvImportService.java:27-30` declares `POSITION_CODE_TRANSLATION = Map.of("LF","LCM","RF","RCM")`; applied at `matchNames:161` via `getOrDefault(pm.position(), pm.position())` — the single DTO-build site (D-96-03), confirmed by reading the code directly. `CsvParser.java` contains zero references to "LF"/"RF" (grep confirmed) — parser stays untouched as D-96-03 requires. Re-ran `mvn -B test -Dtest=PositionTest,CsvImportServiceTest`: **12/12 pass**, including `parse_9v9Fixture_translatesLfAndRfToLcmAndRcmWithExactMinutes`, `parse_9v9Fixture_leavesLmAndRmUnchanged`, `parse_9v9Fixture_noMappingCarriesTheSourceCodesLfOrRf` — all run against the real anonymized 9v9 fixture, not only an inline string. |
| 4 | Both position-vocabulary drift guards pass against the expanded code list | ✓ VERIFIED | Read both `EXPECTED` lists directly: `PositionTest.java:17-19` and `position.test.ts:6` both read `GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, LCM, CAM, RCM, LM, RM, ST` — byte-for-byte, element-for-element identical. `Position.java`'s enum body is textually identical to both `EXPECTED` lists. Re-ran `mvn -B test -Dtest=PositionTest` (3/3 pass) and `npx vitest run src/types/position.test.ts` (4/4 pass, includes the new byte-for-byte assertion). |

**Score:** 2/4 truths fully programmatically verified; 2/4 statically wired and provably correct in source but require human confirmation of the on-screen rendering jsdom cannot observe.

### Decisions & Prohibitions Compliance (D-96-01 through D-96-10)

| Decision/Prohibition | Status | Evidence |
|---|---|---|
| D-96-01: production holds zero LF/RF rows | Not independently verifiable | Operator-attested fact recorded in `96-CONTEXT.md`; no code artifact to check. Not a blocker — it only justifies D-96-02's forward-only choice. |
| D-96-02: no Flyway migration, V16 stays free | ✓ VERIFIED | `ls backend/src/main/resources/db/migration/` — highest file is `V15__add_is_active_to_tournaments.sql`. No V16 file exists. |
| D-96-03: translation lives only at the `matchNames` preview-DTO build | ✓ VERIFIED | Confirmed above; `CsvParser.java` has zero `LF`/`RF` references; write site (`:246` region) unmodified — only the `matchNames` loop (`:158-163`) changed per `git show` of the relevant commits. |
| D-96-04: two-entry named constant, extend don't widen | ✓ VERIFIED | `Map.of("LF","LCM","RF","RCM")` — exactly two entries, read directly from source. |
| D-96-05: LCM/RCM join `mid` group, green | ✓ VERIFIED | `POSITION_GROUP.LCM = 'mid'`, `POSITION_GROUP.RCM = 'mid'`; `GROUP_CLASSES.mid` unchanged. |
| D-96-06: pitch coordinates flank CAM at [32,31]/[68,31] | ✓ VERIFIED | Literal values confirmed in source, see truth #2 above. |
| D-96-07: 16-code canonical order + COLUMN_RANK band | ✓ VERIFIED | Confirmed in source for both `Position.java`/`POSITIONS` and `COLUMN_RANK`, see truths #2 and #4 above. |
| D-96-08: import path stays permissive, no validation added, StatsService untouched | ✓ VERIFIED | `git diff` of the phase's commit range against `backend/src/main/java/com/futbold/stats/StatsService.java` shows zero changes. No new validation logic found in `CsvImportService.java` beyond the translation lookup. |
| D-96-09: both fixtures anonymized, structural quirks preserved | ✓ VERIFIED | Read `test-game-9v9.csv` and `test-game.csv` directly: fabricated names (Alvaro, Bruno, Caleb... / Anders, Bram, Cato...), fictional opponents (Northgate SC / Silver Quarry), fictional dates. `grep -n "Jasper"` (the real player name cited in `96-CONTEXT.md`) against both fixtures and all phase test files returns zero matches. WR-01's stale "Jasper.S" comment was fixed in commit `275f062a` (verified via `git show`) — the comment now correctly names "Fabian.S", matching the assertion three lines below it that was always correct. |
| D-96-10: Number column lives only in the verbose block | ✓ VERIFIED | Canonical headers (`grep -n "^Name"` on both fixtures) carry no Number column: 9v9 reads `Name, Play Time (mins), GK,LB,RB,LM,CM,RM,LF,RF,ST, Bench`; 7v7 reads `Name, Play Time (mins), GK,LB,RB,LM,CM,RM,ST, Bench`. The whitespace-indented verbose block header (`     Name,  Number, Play Time (mins)`) is the only place `Number` appears. |
| Prohibition: no migration added | ✓ VERIFIED | See D-96-02 above. |
| Prohibition: parser untouched, error message unchanged | ✓ VERIFIED | Zero LF/RF references in `CsvParser.java`; no diff to that file across the phase's commit range (`git status --porcelain` empty, confirmed by 96-01's own acceptance-criteria self-check and independently re-confirmed here). |
| Prohibition: write site untouched | ✓ VERIFIED | Only the `matchNames` DTO-build loop changed in `CsvImportService.java` — confirmed by reading the full diff. |
| Prohibition: no shared/generated vocabulary source | ✓ VERIFIED | `Position.java` and `frontend/src/types/player.ts` each hardcode their own 16-code list independently; no shared codegen or import between them. |
| Prohibition: no import-side validation added | ✓ VERIFIED | See D-96-08. |
| Prohibition: LM/RM not remapped to LW/RW | ✓ VERIFIED | `POSITION_CODE_TRANSLATION` has exactly two entries (LF→LCM, RF→RCM); no LM/RM entries. |
| Prohibition: translation table not grown beyond two entries | ✓ VERIFIED | Confirmed, `Map.of` has exactly two pairs. |
| Prohibition: order-sensitive consumers (`PlayerForm.tsx`, `PlayerTradingCard.tsx`, `PlayerStatsTable.tsx`) not edited | ✓ VERIFIED | All three still read `POSITIONS`/`POSITION_GROUP` directly with no hardcoded list; `git status --porcelain` for all three is empty at HEAD. |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/java/com/futbold/player/Position.java` | 16-code enum | ✓ VERIFIED | Exact match to spec. |
| `backend/src/test/java/com/futbold/player/PositionTest.java` | drift guard, 16-code EXPECTED | ✓ VERIFIED | Passes, byte-for-byte match to frontend guard. |
| `frontend/src/types/player.ts` | POSITIONS array, 16 codes | ✓ VERIFIED | Exact match. |
| `frontend/src/types/position.test.ts` | drift guard | ✓ VERIFIED | Passes, byte-for-byte match to backend guard. |
| `frontend/src/features/roster/PositionBadge.tsx` | POSITION_GROUP with LCM/RCM=mid | ✓ VERIFIED | Confirmed in source. |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | PITCH + COLUMN_RANK entries | ✓ VERIFIED | Confirmed in source, literal values match D-96-06/07. |
| `frontend/src/features/stats/PositionBreakdownTable.test.tsx` | updated comment, 8 tests pass | ✓ VERIFIED | 8/8 pass. |
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | POSITION_CODE_TRANSLATION + matchNames loop edit | ✓ VERIFIED | Confirmed in source, tests pass. |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | translation test suite | ✓ VERIFIED | 9/9 pass (inline + fixture-backed cases). |
| `backend/src/test/resources/csvimport/test-game-9v9.csv` | anonymized 9v9 fixture | ✓ VERIFIED | Exists, anonymized, correct header shape. |
| `backend/src/test/resources/csvimport/test-game.csv` | refreshed anonymized 7v7 fixture | ✓ VERIFIED | Exists, anonymized, current-format header shape. |
| `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` | re-keyed assertions | ✓ VERIFIED | Re-keyed per Plan 02, orchestrator-confirmed green (90/90 including full `mvn -B verify`). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `PositionBadge.tsx` POSITION_GROUP | Position picker badges | `PlayerForm.tsx:148` renders `POSITIONS.map` → `PositionBadge` | WIRED | Confirmed: `PlayerForm.tsx` imports and renders via `PositionBadge`, unmodified, inheriting the new codes automatically. |
| `CsvImportService.POSITION_CODE_TRANSLATION` | `player_match_position_minutes` (eventual DB write) | preview-DTO build (`matchNames`) → browser round-trip → confirm/write (`:246` region, unmodified) | WIRED (proven at DTO-build boundary; DB-write leg is the pre-existing, unmodified confirm path) | `CsvImportServiceTest` proves translated codes appear in the `ParseResponse` returned from `matchNames`. The confirm/write path was deliberately left untouched by design (D-96-03) — by the time it runs it already receives translated codes from the browser round-trip, so this is correct architecture, not an unproven leg. |
| `Position.java` EXPECTED | `position.test.ts` EXPECTED | byte-for-byte identity assertion | WIRED/VERIFIED | Both read side-by-side, identical. |
| `PITCH`/`COLUMN_RANK` (`Record<Position,...>`) | compile-time coverage | `npm run build` | WIRED | Orchestrator-confirmed green; this is the compile-time drift guard for the two typed maps. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend drift guard + translation tests | `mvn -B test -Dtest=PositionTest,CsvImportServiceTest` | `Tests run: 12, Failures: 0, Errors: 0` | ✓ PASS |
| Frontend drift guard + matrix column-order tests | `npx vitest run src/types/position.test.ts src/features/stats/PositionBreakdownTable.test.tsx --no-file-parallelism` | `Test Files 2 passed (2); Tests 12 passed (12)` | ✓ PASS |
| No migration added | `ls backend/src/main/resources/db/migration/` | highest file `V15__add_is_active_to_tournaments.sql` | ✓ PASS |
| Order-sensitive consumers unmodified | `git status --porcelain` on the three files | empty | ✓ PASS |
| csv-cleanup self-count still holds after PII fix | `bash scripts/__tests__/csv-cleanup.test.sh` | `Results: 13 passed, 0 failed; self-count OK` | ✓ PASS |
| doc-links gate | `bash scripts/__tests__/doc-links.test.sh` | `Results: 6 passed, 0 failed` | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| POS-07 | 96-01 | LCM/RCM selectable, green badges, beside CAM in pitch/matrix | ✓ SATISFIED (programmatic wiring proven; visual rendering deferred to human — see human_verification) | REQUIREMENTS.md marked Complete; code-level evidence above. |
| IMPT-13 | 96-01, 96-02 | LF/RF import as LCM/RCM, LM/RM unchanged | ✓ SATISFIED | REQUIREMENTS.md marked Complete; 9/9 CsvImportServiceTest pass including fixture-backed cases. |
| TEST-21 | 96-02 (added mid-phase, Task 2 decision Option A) | Both fixtures anonymized, current-format coverage | ✓ SATISFIED | REQUIREMENTS.md marked Complete, traceability row present, no schema violation (Status cell holds parsed enum value `Complete`, nuance in footnote). |

No orphaned requirements found — `grep -n "Phase 96" .planning/REQUIREMENTS.md` returns exactly POS-07, IMPT-13, TEST-21, all present in plan frontmatter `requirements:` fields.

### Anti-Patterns Found

None. Scanned all 10 phase-modified production/test files plus the two scope-extension files (`csv-cleanup-dirty.csv`, `csv-cleanup.test.sh`) for `TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER` — zero matches. `WR-01` (stale "Jasper.S" comment referencing the real player name in a test comment) was found by code review and fixed in commit `275f062a`, verified above.

### Scope-Extension Traceability Note (not a gap, flagged per instructions)

Commit `88403bc6` anonymized `scripts/__tests__/csv-cleanup-dirty.csv` (a pre-existing PII leak of five real children's names, committed since Phase 43, found by this phase's repo-wide PII sweep during code review) and re-keyed its one name-dependent assertion in `csv-cleanup.test.sh`. This work is real, correctly executed (verified above: 13/13 self-count holds, byte-level structural preservation confirmed by reading the diff), and was done at explicit developer direction as a deliberate scope extension — but it is **not covered by TEST-21**, whose wording scopes explicitly to "both committed SubTime CSV fixtures" (i.e., the two `csvimport/` fixtures), not `csv-cleanup-dirty.csv`. No requirement or todo currently traces this fix. This is a traceability gap worth a decision (new requirement line, or a `.planning/todos/` entry recording it as already-resolved), not a code defect — the fix itself is sound and already shipped. Not treated as a blocking gap for phase goal achievement since the ROADMAP goal for Phase 96 does not concern `csv-cleanup-dirty.csv` at all.

### Human Verification Required

Harvested verbatim from `96-01-SUMMARY.md`'s "Task 1 Human-Check Verdicts (deferred to end-of-phase UAT)" section, per Task 1's `<verify><human-check>` block and this plan's `human_verify_mode_note` (`workflow.human_verify_mode = end-of-phase`). All four are layout/color properties jsdom structurally cannot observe (per CLAUDE.md's "UI Components" section and this project's two prior shipped-defect incidents — Phase 82 G-82-B, Phase 87 CR-01 — where a passing class-name assertion coexisted with a visually broken feature). None of the four is proven by a class-name-only vitest assertion; do not accept one as a substitute.

1. **Position picker badge color/selection treatment.** In the player add/edit form's position picker, do `LCM` and `RCM` appear as green badges visually identical in treatment to `CAM`, `CM`, `LM` and `RM`, and does toggling one show the selected ring the same way the existing codes do?
   - Expected: identical `bg-green-100/text-green-700/border-green-300` default and `bg-green-500/text-white/border-green-600/font-semibold` selected styling to the four existing mid-group codes.
   - Why human: jsdom cannot render or observe color/layout; only the class-map source (`POSITION_GROUP`, `GROUP_CLASSES`) is statically verifiable.

2. **Picker reflow at 360px (UC-3).** At 360px, does the picker grid reflow by wrapping, in canonical vocabulary order, with the final row fully visible and no horizontal scrollbar?
   - Expected: 16 buttons wrap at the existing `gap-2`, no fixed column count clips the final row, no horizontal scroll.
   - Why human: reflow/wrapping behavior at a specific viewport is a jsdom-unobservable layout property.

3. **Pitch diagram dot placement (UC-1).** On the Stats page pitch diagram, for a player with minutes in those positions, do `LCM`, `CAM` and `RCM` sit as exactly three dots on one line with `LCM` left of `CAM` and `RCM` right of it, and do `LM`/`RM` stay wider and lower on their own line?
   - Expected: three dots aligned at y=31, LCM at x=32 (left of CAM's x=50), RCM at x=68 (right); LM/RM remain at their existing y=47, x=17/83.
   - Why human: `PITCH` coordinates are statically confirmed correct in source, but rendered dot placement is unprovable by vitest.

4. **Matrix column order (UC-2).** In the position-breakdown matrix, do the `LCM` and `RCM` columns appear between `CM` and `RM` in defense-to-offense order, with horizontal scrolling still the only accommodation and no column dropped, stacked or hidden?
   - Expected: 16 columns render inside the existing `overflow-x-auto` wrapper, LCM/RCM between CM and RM.
   - Why human: `COLUMN_RANK` values are statically confirmed correct, but whether all columns actually render (vs. being dropped/stacked/hidden) at phone width is unprovable by vitest.

Real-browser confirmation of pitch circle *sizing and label legibility* at 360px/390px is deliberately out of scope for this phase — assigned to Phase 98's STAT-17.

### Gaps Summary

No gaps found. All must-have artifacts exist, are substantive, and are wired correctly. All backend and frontend tests pass (re-run and confirmed independently of the orchestrator's already-established gates). Both drift guards are byte-for-byte identical. The CSV translation is proven end-to-end against both an inline synthetic fixture and a real anonymized 9v9 export. No Flyway migration was added, preserving V16. No debt markers found. The one code-review warning (WR-01) and the one out-of-scope PII exposure found during this phase's review (`csv-cleanup-dirty.csv`) are both already fixed and verified.

The phase cannot be marked `passed` because ROADMAP criteria 1 and 2 assert visual/layout properties (badge color and selection ring, pitch dot placement, matrix column rendering) that jsdom structurally cannot observe. Per this project's own established pattern (two prior shipped defects passed exactly this kind of class-name-only test), these four questions must receive an explicit human verdict before the phase can close. This is the plan's own designed behavior — the plan deliberately deferred these to end-of-phase UAT rather than a mid-plan checkpoint — and this verification report harvests them as instructed rather than silently passing.

---

_Verified: 2026-09-16_
_Verifier: Claude (gsd-verifier)_
