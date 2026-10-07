---
phase: 116-position-roles-format-aware-translation
verified: 2026-10-07T02:10:00Z
status: passed
score: 11/17 must-haves verified
covered_files:
  - .planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-CONTEXT.md
  - .planning/phases/116-position-roles-format-aware-translation/116-01-PLAN.md
  - .planning/phases/116-position-roles-format-aware-translation/116-01-SUMMARY.md
  - .planning/phases/116-position-roles-format-aware-translation/116-02-PLAN.md
  - .planning/phases/116-position-roles-format-aware-translation/116-02-SUMMARY.md
  - .planning/phases/116-position-roles-format-aware-translation/116-03-PLAN.md
  - .planning/phases/116-position-roles-format-aware-translation/116-03-SUMMARY.md
  - .planning/phases/116-position-roles-format-aware-translation/116-04-PLAN.md
  - .planning/phases/116-position-roles-format-aware-translation/116-04-SUMMARY.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
  - backend/src/main/java/com/futbold/player/Position.java
  - backend/src/main/resources/db/migration/V16__format_aware_position_rewrite.sql
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java
  - backend/src/test/java/com/futbold/player/PositionTest.java
  - backend/src/test/java/com/futbold/stats/V16PositionRewriteMigrationIT.java
  - frontend/src/features/roster/PositionBadge.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/types/player.ts
  - frontend/src/types/position.test.ts
  - scripts/seed-demo.sql

covered_digest: "v2:sha256:13650792d8d6000cb0edc93e76cbca4c56805238ea693406bd7dbe00cfa541b0"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md and STATE.md are deliberately excluded (CLAUDE.md 'Verification fingerprints'). CLAUDE.md is also excluded although this phase edited it: it is a live repo-wide doc that later phases (e.g. 118) edit, so listing it would stale this report with no change to phase 116's code. Its V17 / eight-IT edits are evidenced in the report body."
behavior_unverified: 2
overrides_applied: 1
overrides:
  - must_have: "UI-SPEC E3 (overflow): in a card that holds LW or RW together with LM/LCM (or RM/RCM), no LW/RW dot's bounding rectangle intersects an LCM/RCM/LM/RM dot's"
    reason: "Rectangles are a stricter proxy than the UI-SPEC's 'no dot overlaps'. The circles are clear on real data, no 1-2 point nudge can satisfy the rectangle wording, and D-116-10 improved LW/LCM separation over the pre-phase y=24. Worst-case edge contact at equal LW/LCM shares matches the existing midfield-line tolerance (D-98)"
    accepted_by: "operator (116-UAT.md test 3, reading (a))"
    accepted_at: "2026-10-07T03:10:00Z"
behavior_unverified_items:
  - truth: "D-116-04 adjacency: a stat holding both a source code and its target code (LB+LCB, RB+RCB, 9v9 CM+CDM) makes V16 abort with a PRIMARY KEY violation and Flyway rolls the whole migration back (no merge, no partial rewrite)"
    test: "Against a throwaway Postgres at V15, seed one stat holding LB and LCB in a 7v7 tournament, then run Flyway to 16"
    expected: "Migration fails with a unique_violation on (stat_id, position); flyway_schema_history has no successful V16 row; every LB/RB/CM row count is unchanged"
    why_human: "No test seeds a collision (V16PositionRewriteMigrationIT seeds none), and 116-04 took branch a (fresh futbold_demo), so the old-seed fail-loud boot never ran. The truth rests on Postgres PK semantics plus Flyway's transactional Postgres migrations, which is reasoning, not an observation"
  - truth: "D-116-05 transactionality: a collision 400 raised after create mode saved the new match (or after attach mode wiped CSV_IMPORT stats/events) rolls those writes back"
    test: "In the real app on futbold_demo, confirm a create-mode import whose row carries LB 10 and LCB 5 into a 7v7 tournament; count matches and import_log before and after"
    expected: "400 shown in the dialog; matches and import_log counts identical before and after; no match with the CSV's opponent exists"
    why_human: "Unit tests mock the repositories and cannot observe a rollback. The code is correct by inspection (confirm is @Transactional, called through the Spring proxy from CsvImportController, and ResponseStatusException is unchecked), but the only runtime observation is the 116-04 executor's own report, which this verifier could not re-run (Postgres and dev servers are stopped)"
human_verification:
  - test: "WHERE: http://localhost:5173/roster (desktop, window >= 1280px wide, Preferred column, row 'Nico Brandt'); then the same page in a 390px-wide window (phone card stack, card 'Nico Brandt'); then http://localhost:5173/players/9 (Stats tab, 'Preferred Positions' row); then Edit on Nico Brandt (Edit Player dialog, Preferred Positions picker). Prereq: brew services start postgresql@16; cd backend && SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5432/futbold_demo' mvn spring-boot:run; cd frontend && npm run dev"
    expected: "LM, RM, LCM, CAM, RCM are green, then LW, ST, RW are red, in that order, on all four surfaces. In the picker, selected LW/ST/RW are solid red (white text), selected LM/RM solid green"
    why_human: "ROADMAP criterion 1 requires real-browser confirmation; jsdom cannot observe colour. Unit tests prove POSITION_GROUP maps LW/RW to 'fwd' and the order is LW, ST, RW"
  - test: "WHERE: http://localhost:5173/stats (All Time; Matrix view, then Pitch view; desktop; cards 'Adrian Vale' and 'Theo Blackwood')"
    expected: "Matrix header ends 'LW, ST, RW'. In Pitch view the LW and RW dots are red, sit just below ST and above every midfield dot, mirrored left/right"
    why_human: "Colour and layout of the pitch cannot be observed in jsdom"
  - test: "DECISION (UI-SPEC E3 overflow wording). WHERE: http://localhost:5173/stats (All Time, Pitch view, desktop, card 'Adrian Vale' for LW vs LCM and card 'Theo Blackwood' for RW vs RCM); also http://localhost:5173/players/3 (Pitch tab, All Time, desktop)"
    expected: "Operator decides which reading of 'no LW/RW dot overlaps an LCM/RCM/LM/RM dot' holds: (a) visible circles do not collide on real data — passes on the demo data; or (b) the plan's literal bounding-rectangle test — fails, and no 1-2 point y nudge can satisfy it. If (a), record an override for the 116-04 rectangle truth. If a geometry change is wanted, that is new scope beyond the UI-SPEC's 1-2 point allowance"
    why_human: "A design-intent call, not a code defect. See 'E3 rectangle truth' in the report body for the geometry, including a worst case where even the circles overlap"
  - test: "WHERE: http://localhost:5173/import (desktop, create mode, tournament 'Seven-a-side Check', player 'Bartholomew Maximilian Featherstonehaugh-Worthington'); upload a SubTime CSV whose row carries LB 10 and LCB 5, Upload & Preview, then Confirm Import. Before and after: psql -d futbold_demo -tAc \"select (select count(*) from matches), (select count(*) from import_log)\""
    expected: "The red text-sm paragraph reads 'Position labels LB and LCB both map to LCB for Bartholomew ... in this 7v7 match — remove one column from the CSV and re-import.', wraps onto two lines with nothing cut off, the dialog does not scroll sideways, and both counts are identical before and after"
    why_human: "E4 wrapping is visual (jsdom has no layout), and the rollback (behavior_unverified item 2) can only be observed against a real database"
  - test: "WHERE: http://localhost:5173/matches/7 (match 'Format Check Nine', Northgate Spring League, desktop, player stats chips) and http://localhost:5173/matches/8 (match 'Format Check Seven', Seven-a-side Check)"
    expected: "Match 7 chips: LCB 8, RCB 7, CDM 10, LCM 6, ST 9. Match 8 chips: LCB 8, RCB 7, CM 10, LCM 6, ST 9. (These were saved by 116-04's real-app import; this is a read-back, no new import needed)"
    why_human: "End-to-end real-app evidence for IMPT-15/IMPT-16/criterion 4 exists only in the 116-04 executor's report; the verifier proved the same behaviour at service level with unit tests"
  - test: "WHERE: terminal at the repo root, Postgres running, BEFORE starting any backend against the dev database. Run: psql -d futbold -tAc \"select max(version::int) from flyway_schema_history where success\". Then confirm the judgment-tier prohibitions and the V16 collision item listed under 'Prohibitions' in the report body"
    expected: "The real dev DB reads 15 (V16 never ran there during 116-04). Operator accepts or rejects: the D-116-04 gate was honoured (prod pre-check returned collisions=0 before V16 was written); no prod write; no Phase 117 formation work; no PITCH geometry test and no local position list; no database other than futbold_demo created/seeded. Operator also decides whether behavior_unverified item 1 (V16 PK-collision abort) is accepted on Postgres semantics or wants a real run"
    why_human: "Judgment-tier prohibitions need explicit human resolution; the dev-DB version can only be read with Postgres running, which this verifier must not start"
---

# Phase 116: Position Roles & Format-Aware Translation Verification Report

**Phase Goal:** What the app records and shows for where players played matches the roles the team
actually uses in 7v7 and 9v9: LW and RW read as forwards, LB/RB history and imports read as LCB/RCB,
and 9v9 central midfield reads as CDM. 7v7 CM history and every player's Preferred Positions are left
alone.
**Verified:** 2026-10-07T02:10:00Z
**Status:** human_needed
**Re-verification:** No (initial verification)

## Bottom line

The code achieves the goal. Every automated gate passed when I ran it myself: `mvn -B verify` (131
unit tests, 94 IT tests across eight ITs including `V16PositionRewriteMigrationIT`),
`npm run lint`, `npm run test` (592/592) and `npm run build`. Nothing is FAILED. What remains is
the real-browser confirmation that ROADMAP criterion 1 requires, one design decision (the E3
rectangle wording), and two rollback behaviours that no test exercises. All of these go to UAT.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC1:** LW/RW in the forward group colour on every surface that colours by group; forward line reads LW, ST, RW everywhere positions are ordered; backend/frontend sources and drift guards agree; confirmed in a real browser | ? UNCERTAIN (human: real browser) | Code half verified. `POSITION_GROUP` (PositionBadge.tsx:8) maps `LW: 'fwd', ST: 'fwd', RW: 'fwd'`, and it is the only group map in `frontend/src` (grep). Every coloured surface (PlayerTable, columns, PlayerForm, player-view StatsTab, PositionBreakdownTable) goes through `PositionBadge` / `POSITION_GROUP`. `GROUP_CLASSES`/`GROUP_RGB`/`DOT_ALPHA` are untouched. The order is `…, LCM, CAM, RCM, LW, ST, RW` in `Position.java`, `POSITIONS`, `PositionTest.EXPECTED` and `position.test.ts EXPECTED`. Ordered surfaces derive from `POSITIONS` (PlayerForm, PlayerTradingCard:237, PlayerStatsTable:332, matrix rank) or from the enum ordinal (`.sorted()` in PlayerService:134 and PlayerViewService:90/140). Tests green: PositionTest (3), position.test.ts fwd test, F3 pitch-dot RGB test, Test E flip pair. **The real-browser check was not re-run by the verifier**, so it goes to UAT items 1-2 |
| 2 | **SC2:** after V16, LB/RB minutes read LCB/RCB; 9v9 CM reads CDM; 7v7 CM unchanged; Preferred Positions unchanged; LB/RB/CM stay in the vocabulary; proven over a seeded both-format DB | ✓ VERIFIED | I ran `V16PositionRewriteMigrationIT` (green, 1.2s): raw Flyway to V15, seeds 7v7/9v9/11v11/NULL, Flyway to target 16, one migration executed, and exact per-stat maps (7v7 `LCB/RCB/CM/ST`; 9v9 `LCB/RCB/CDM/ST/LCM`; 11v11 unchanged; NULL treated as 7). The row count is 17 before and after, and the six `player_positions` rows are unchanged. V16 SQL updates only `player_match_position_minutes`. The match view and stats read stored codes raw: no LB/RB/CM remap exists anywhere in `backend/src/main` outside the translator, and none in `frontend/src` outside `POSITIONS`. 11v11 is excluded per D-116-07; no 11v11 history exists, so the observable result is the same |
| 3 | **SC3:** a SubTime import into 7v7/9v9 records LB/RB as LCB/RCB; 9v9 CM becomes CDM; 7v7 keeps CM; LF/RF still go to LCM/RCM | ✓ VERIFIED | `PositionLabelTranslator.translate` matches the D-116-02 table. `confirm_createMode_savesTheFormatTranslatedRole` is parameterised over 7/9/11/null using a payload that holds every label, with exact maps (LF/RF give LCM/RCM in all formats). `PositionLabelTranslatorTest` has 43 cases. Both green in my run |
| 4 | **SC4:** create mode follows the tournament finally chosen; changing it before confirming changes the result; preview equals what is saved; attach mode behaves the same | ✓ VERIFIED | `confirm` reads `finalMatch.getTournament().getSquadSize()` (CsvImportService:251) after resolving `req.tournamentId()` (create) or `match.getTournament()` (attach), so both modes share one path. `confirm_createMode_sameParsedPayloadFollowsTheChosenTournament` confirms one payload under 7 then 9 and gets `CM` then `CDM`. `confirm_attachMode_translatesByTheAttachedMatchTournament` covers 7 and 9. Parse returns labels verbatim (`parse_*Verbatim`, `parse_9v9Fixture_noMappingCarriesATranslatedCode`). The preview shows no positions, and `git diff 015634a5^ HEAD` over `frontend/src/features/import`, `types/import.ts`, `api/imports.ts` and `CsvImportDto.java` is empty, so the preview cannot diverge |
| 5 | **SC5:** `mvn -B verify` and `npm run lint && npm run test && npm run build` all pass; CLAUDE.md says V17 is next | ✓ VERIFIED | Run by the verifier. `mvn -B verify`: unit `Tests run: 131, Failures: 0`, Failsafe `Tests run: 94, Failures: 0`, eight IT classes, BUILD SUCCESS. Lint exit 0. vitest `46 files, 592 passed`. Build OK. CLAUDE.md Database section: "…so V17 is the next migration"; its IT list names eight ITs |
| 6 | D-116-04 gate: the read-only prod pre-check returned collisions=0 before V16 was written | ✓ VERIFIED (process) | The operator's verbatim output (`collisions=0 null_squad_size=0` plus the per-format table) is committed in V16's header. V16 first appears in `9306da44`, after the plan commits. The verifier cannot re-query prod, by design |
| 7 | A source/target collision makes V16 abort loudly with a full rollback | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | The PK `(stat_id, position)` exists (V1) and V16 is a plain UPDATE with no ON CONFLICT, so the abort follows from Postgres semantics. No test seeds a collision, and 116-04 took branch a, so the real-DB fail-loud boot never ran. See behavior_unverified_items |
| 8 | Preferred Positions untouched (V16 and seed); LB, RB, CM remain in both vocabularies (16 codes) | ✓ VERIFIED | IT asserts the `player_positions` set. PositionTest/position.test.ts pin 16 codes including LB/RB/CM. The seed diff touches only the position-minutes block and comments; `player_positions`, TRUNCATE and setval lines are unchanged |
| 9 | Demo seed uses post-V16 codes: no LB/RB/CM minutes, no repeated (stat, position), and sums are preserved | ✓ VERIFIED | Verifier count over the 164 seeded rows: codes are CAM/CB/CDM/GK/LCB/LM/LW/RCB/RM/RW/ST only, with 0 duplicate pairs. `seed-demo.test.sh`: 55 passed, 0 failed (run by the verifier) |
| 10 | D-116-01/02: parse is verbatim; exactly one translation site, called only from confirm | ✓ VERIFIED | `POSITION_CODE_TRANSLATION` was removed. Grep shows the only `PositionLabelTranslator.translate(` call is CsvImportService:190, inside `translatePositionMinutes`, which is called only from `confirm` |
| 11 | D-116-05: two non-zero labels mapping to one code give a 400 with the exact message; no stat is saved; zero-minute and 11v11 cases don't collide; NULL treated as 7 | ✓ VERIFIED | `confirm_rejectsTwoLabelsMappingToOneCode` asserts the exact reason string and `never().save`. Also green: `confirm_9v9CmAndCdmCollide`, `confirm_zeroMinuteLabelNeverCollides`, `confirm_11v11LbAndLcbStaySeparate`, and the null cell of the format matrix |
| 12 | D-116-05 transactionality: a collision 400 rolls back the create-mode match save and the attach-mode wipes | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | `@Transactional` is on `confirm`, the call goes through the Spring proxy (CsvImportController:27), and the exception is unchecked, so this is correct by inspection. Unit tests mock the repositories. The real-DB observation exists only in the 116-04 report. UAT item 4 |
| 13 | D-116-09: LW/RW are 'fwd'; LM/RM stay 'mid'; no fifth group or new colour; unknown-code fallback stays 'mid' | ✓ VERIFIED | Diff and tests as in row 1. `?? 'mid'` is still at PositionBadge.tsx:20 |
| 14 | D-116-10: PITCH LW [16,18] and RW [84,18], ST [50,14], everything else unchanged; LW/RW above LCM/RCM (31) and LM/RM (47), below ST | ✓ VERIFIED (code) | PositionBreakdownTable.tsx diff changes only the LW/RW lines plus a comment. No geometry test was added (D-99-08) |
| 15 | UI-SPEC E3 overflow: no LW/RW dot's bounding rectangle intersects an LCM/RCM/LM/RM dot's at desktop and 168px | ? UNCERTAIN (human decision) | Fails **as worded**: in 116-04's measurements the LW/LCM and RW/RCM rectangles intersect at the corners, while the circles are clear on the demo data. The verifier confirmed the geometry independently (below). Routed to the operator per orchestrator instruction. UAT item 3 |
| 16 | UI-SPEC E4: the D-116-05 message wraps in ImportDialog's `text-sm text-destructive` paragraph with a 45+ character name; no horizontal scroll or truncation | ? UNCERTAIN (human: visual) | The message reaches the dialog through the existing paths (GlobalExceptionHandler → ApiError.message), and the paragraph is unchanged. Wrapping is layout, which jsdom cannot observe. UAT item 4 |
| 17 | D-99-10 datasource safety: V16 never ran on the real `futbold` dev DB during 116-04 | ? UNCERTAIN (human) | Only the executor's report shows it ("before 15, after 15"). Reading the dev DB needs Postgres running, which this verifier must not start. UAT item 6 |

**Score:** 11/17 truths verified (2 present but behavior-unverified, 4 needing a human check or decision)

### E3 rectangle truth — independent geometry check (for the operator's decision)

The pitch box is `aspect-[3/4]`, coordinates are % of the box, and dot diameter is
`17 + 10·share` cqw, where `share = pct / rowMaxPct`, giving 17 to 27 cqw. For LW (16,18) against
LCM (32,31):

- dx = 16 cqw and dy = 13% × 4/3 = 17.3 cqw, at any width. The test is width-invariant, which
  matches the SUMMARY's claim that 168px and desktop behave identically.
- **Rectangles:** they intersect whenever both half-sums exceed the offsets. The smallest
  horizontal half-sum is 17 cqw, which is already above dx = 16, so the rectangles always overlap
  horizontally. Vertically they overlap as soon as the dots are only slightly above minimum size.
  A 2-point nudge to y = 16 gives dy = 20 cqw, which is still below the 27 cqw maximum half-sum.
  The SUMMARY's "no permitted nudge satisfies it" holds.
- **Circles (new finding, beyond the SUMMARY):** the centre distance is √(16² + 17.3²) ≈ 23.6 cqw.
  A player whose LW and LCM minutes are both at the row maximum gets two 27 cqw dots (radius sum
  27 cqw), so even the circles overlap by about 3.4 cqw (about 5px at the 142px narrowest pitch).
  The demo data never shows this because Adrian Vale's LCM is small. So the "visible overlap"
  reading also depends on the data.
- **Context:** before this phase LW sat at y = 24, a centre distance of about 18.5 cqw, which was
  worse. The neighbouring midfield pair LCM/CAM (dx = 18 cqw, same y) already overlaps at maximum
  size, and the D-98 comment in the file accepts edge contact as the cost of the 27 cqw cap. The
  phase improved separation and did not introduce the overlap class.

If the operator accepts the visible-overlap reading, add to this file's frontmatter:

```yaml
overrides:
  - must_have: "UI-SPEC E3 (overflow): in a card that holds LW or RW together with LM/LCM (or RM/RCM), no LW/RW dot's bounding rectangle intersects an LCM/RCM/LM/RM dot's"
    reason: "Rectangles are a stricter proxy than the UI-SPEC's 'no dot overlaps'. The circles are clear on real data, no 1-2 point nudge can satisfy the rectangle wording, and D-116-10 improved LW/LCM separation over the pre-phase y=24. Worst-case edge contact at equal LW/LCM shares matches the existing midfield-line tolerance (D-98)"
    accepted_by: "{operator}"
    accepted_at: "{ISO timestamp}"
```

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `backend/src/main/resources/db/migration/V16__format_aware_position_rewrite.sql` | Format-aware rewrite | ✓ VERIFIED | Two UPDATEs on `player_match_position_minutes`, `COALESCE(t.squad_size, 7) IN (7, 9)` and `= 9`. Applied by the IT |
| `backend/src/test/java/com/futbold/stats/V16PositionRewriteMigrationIT.java` | V15 to V16 migration IT | ✓ VERIFIED | Own container, `fromVersion("15")` then `("16")`, exact maps. Ran green under Failsafe |
| `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java` | The one translation function | ✓ VERIFIED | `static String translate(String label, int squadSize)` and `effectiveSquadSize` |
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | Verbatim parse, confirm-time translation, collision 400 | ✓ VERIFIED | Wired at :190 and :251, and `@Transactional` is retained |
| `backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java` | Label × format matrix | ✓ VERIFIED | 43 cases, green |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | Parse/confirm/collision tests | ✓ VERIFIED | 22 cases, green |
| `backend/src/main/java/com/futbold/player/Position.java` | Enum in D-116-11 order | ✓ VERIFIED | `…, RCM, LW, ST, RW` |
| `frontend/src/types/player.ts` | POSITIONS in D-116-11 order | ✓ VERIFIED | `'LW', 'ST', 'RW'] as const` |
| `frontend/src/features/roster/PositionBadge.tsx` | LW/RW in 'fwd' | ✓ VERIFIED | |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | Front-three arc | ✓ VERIFIED | `LW: [16, 18]`, `RW: [84, 18]` |
| `CLAUDE.md` | V17 next, eight ITs | ✓ VERIFIED | Lines 73, 83-85, 723 |
| `scripts/seed-demo.sql` | Post-V16 codes | ✓ VERIFIED | Counts above |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| V16 SQL | `tournaments.squad_size` | UPDATE … FROM stats JOIN matches JOIN tournaments | ✓ WIRED | `COALESCE(t.squad_size, 7)` in both statements |
| V16 IT | V16 SQL | raw Flyway over `classpath:db/migration` | ✓ WIRED | Executed 1 migration to 16 |
| pom.xml Failsafe | V16 IT | `*IT.java` naming | ✓ WIRED | Appears in the `mvn -B verify` Failsafe output |
| `CsvImportService.confirm` | `Tournament.getSquadSize()` | `finalMatch.getTournament().getSquadSize()` | ✓ WIRED | :251, shared by both modes |
| confirm write loop | `PositionLabelTranslator.translate` | `translatePositionMinutes` | ✓ WIRED | The write loop iterates the translated list |
| `ResponseStatusException(BAD_REQUEST)` | ImportDialog error paragraph | GlobalExceptionHandler → ApiError.message | ✓ WIRED (unchanged path) | Visual check: UAT item 4 |
| matrix `columnRank` | `POSITIONS` | `POSITIONS.indexOf` | ✓ WIRED | Test E proves the header order |
| pitch `dotFill` | `POSITION_GROUP` | import | ✓ WIRED | F3 test proves LW/RW use the 220,38,38 fill |
| PlayerService/PlayerViewService `.sorted()` | `Position` enum ordinal | natural order | ✓ WIRED | |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Stats matrix / pitch, match view chips | position codes | `player_match_position_minutes` rows (rewritten by V16, written translated by confirm) | Yes, with no display-side remap | ✓ FLOWING |
| Badge colour | group | `POSITION_GROUP[position]` | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend unit + IT gate | `cd backend && mvn -B verify` | 131 unit + 94 IT, 8 IT classes, BUILD SUCCESS (37s) | ✓ PASS |
| Frontend lint | `npm run lint` | exit 0 | ✓ PASS |
| Frontend unit | `npm run test` | 46 files, 592 passed | ✓ PASS |
| Frontend type-check/build | `npm run build` | built | ✓ PASS |
| Demo seed suite | `bash scripts/__tests__/seed-demo.test.sh` | 55 passed, 0 failed | ✓ PASS |
| Doc links (CLAUDE.md edited) | `bash scripts/__tests__/doc-links.test.sh` | DOC-LINKS PASSED (working tree, not a clean checkout) | ✓ PASS |
| Real-browser colour/order/pitch/E4 | — | Servers stopped; must not start services | ? SKIP → UAT |

### Probe Execution

Step 7c: no `scripts/*/tests/probe-*.sh` is declared by any phase plan, so this step was SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| POS-09 | 116-03, 116-04 | LW/RW as forwards; order LW, ST, RW | ✓ SATISFIED (code) / ? NEEDS HUMAN (browser) | Truths 1, 13, 14; UAT items 1-3 |
| POS-10 | 116-01 | LB/RB history → LCB/RCB via V16; Preferred unchanged; V17 next | ✓ SATISFIED | Truths 2, 5, 8 |
| POS-11 | 116-01 | 9v9 CM history → CDM; 7v7 keeps CM | ✓ SATISFIED | Truth 2 |
| IMPT-15 | 116-02, 116-04 | 7v7/9v9 import LB/RB → LCB/RCB | ✓ SATISFIED | Truths 3, 4 |
| IMPT-16 | 116-02, 116-04 | 9v9 import CM → CDM; 7v7 keeps CM | ✓ SATISFIED | Truths 3, 4 |

Every one of the five IDs is claimed by at least one plan. REQUIREMENTS.md maps no other ID to
Phase 116, so there are no orphans. POS-09, IMPT-15 and IMPT-16 still read `Pending` in the
traceability table, which is expected until `phase.complete` runs. It is not a gap.

### Prohibitions

| Plan | Prohibition | Tier | Disposition |
|------|-------------|------|-------------|
| 01 | No V16 before collisions=0; no unilateral merge strategy | judgment | LLM verdict (non-authoritative): holds. Gate output committed in V16 header. **Flagged for operator (UAT item 6)** |
| 01 | No rewrite of `player_positions`; no vocabulary removal | test | Enforced: IT `player_positions` assertion and PositionTest 16-code guard. VERIFIED |
| 01 | No write against prod | judgment | LLM verdict: holds (pre-check was read-only and run by the operator). **Flagged (UAT item 6)** |
| 01 | No touch to LF/RF/LCM/RCM rows | test | Enforced: V16 names only LB/RB/CM, and the IT asserts LCM 24 unchanged. VERIFIED |
| 02 | No silent sum/drop on collision | test | Enforced: collision tests. VERIFIED |
| 02 | No preview/wire-shape/frontend import change | test | Enforced by verifier diff (empty). VERIFIED |
| 02 | No second translation site | test | Enforced by grep (single call). Note: no committed test pins this; flagged as grep-only enforcement |
| 02 | No Phase 117 formation work | judgment | LLM verdict: holds (the only "formation" hit is the translator's comment). **Flagged (UAT item 6)** |
| 03 | No fifth group / new colour / copied group map | test | Enforced: position.test.ts coverage test, and the diff leaves GROUP_CLASSES/RGB untouched. VERIFIED |
| 03 | No vocabulary removal (16 codes) | test | Enforced: both drift guards. VERIFIED |
| 03 | No PITCH geometry test; no local position list | judgment | LLM verdict: holds (the F3 test asserts colour, not coordinates; the only literal list is `POSITIONS`). **Flagged (UAT item 6)** |
| 04 | No write to real dev DB / no exported SPRING_DATASOURCE_URL | test | **UNVERIFIED (fail closed)**: enforcement was a runtime script check during 116-04, not a wired test. The verifier could not read the dev DB version. UAT item 6 |
| 04 | No drop/re-seed of any DB other than futbold_demo; no hand-SQL repair | judgment | LLM verdict: holds per 116-04 (branch a). **Flagged (UAT item 6)** |
| 04 | No scratch files in the repo | test | Verified: `git status --porcelain` is empty and there is no `scratchpad/` at the root |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all 14 modified source/test/seed files) | — | TBD/FIXME/XXX/TODO/HACK/placeholder | — | None found |
| `CLAUDE.md` | 139 | "under seven containers" (present tense; now eight) | ℹ️ Info | Doc drift (REVIEW IN-01). Not blocking |
| `frontend/src/features/stats/PositionBreakdownTable.tsx` | 8-12 | "copied verbatim" comment now self-contradicting | ℹ️ Info | REVIEW IN-03. Not blocking |

### Code-review WR-01 — assessment (orchestrator asked)

WR-01 says that stored codes are fixed at import time, that `squad_size` is editable, and that
new tournaments default to 9 (`TournamentForm.tsx:60/76`). That is accurate, and it is a real
accident path: a 7v7 tournament created with the default left at 9 would store CDM for every CM
minute, and a later correction to 7 would not re-translate those minutes.

**It does not undermine the phase goal.** The goal and every ROADMAP criterion are stated relative
to the tournament's format. D-116-06 deliberately made `tournaments.squad_size` the source of
truth for format, and criterion 4 requires translation to follow "the tournament finally chosen",
which it does. The import behaves correctly for the format it is given. The gap is in keeping
data entry consistent: nothing protects against a wrong format, or a format that changes after
data exists. No later phase covers it either (Phase 117 is formation, Phase 118 is tooling), so it
is not deferrable by Step 9b.

**Verdict:** outside this phase's scope, not a gap. It should not stay `open` silently. The
operator should triage it in 116-REVIEW-DISPOSITION.md: record it as a named residual or
`deferred` with a todo, or take the reviewer's smallest fix (a 409 on a squad-size change once
position-minute history exists, or show the format on the import confirm step). CLAUDE.md
calibration rule 1 supports a fix, since this can happen by accident, but it is a new decision,
not part of 116's contract.

### Human Verification Required

Each item is in the frontmatter `human_verification` list with full WHERE lines. In summary:

1. **Badge colour and order (SC1/E1/E2).** WHERE: http://localhost:5173/roster (desktop, Preferred column, row "Nico Brandt"; then 390px card stack), http://localhost:5173/players/9 (Stats tab), and the Edit Player picker. Expected: green LM…RCM, then red LW, ST, RW.
2. **Stats matrix and pitch (E3 populated).** WHERE: http://localhost:5173/stats (All Time, Matrix then Pitch, desktop, cards "Adrian Vale" / "Theo Blackwood"). Expected: header ends LW, ST, RW, and the LW/RW dots are red and sit between ST and the midfield.
3. **Decision on the E3 rectangle wording.** WHERE: the same /stats Pitch cards, plus http://localhost:5173/players/3 (Pitch tab, All Time). Choose between the visible-overlap reading (record the override above) and new geometry scope. Note the worst case: when LW and LCM shares are equal, even the circles overlap by about 3.4 cqw.
4. **E4 wrapping and collision rollback.** WHERE: http://localhost:5173/import (desktop, create mode, "Seven-a-side Check", long-named player). Expected: the message wraps, there is no sideways scroll, and the matches/import_log counts are unchanged.
5. **Import read-back.** WHERE: http://localhost:5173/matches/7 (CDM 10, LCB 8, RCB 7, LCM 6, ST 9) and http://localhost:5173/matches/8 (CM 10 instead of CDM).
6. **Terminal checks.** WHERE: terminal at the repo root. The dev DB Flyway version should be 15. Then confirm the judgment-tier prohibitions and decide on the V16 collision-abort item.

Prerequisite for 1-5: `brew services start postgresql@16`, then the backend with a one-shot
`SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5432/futbold_demo'` prefix (never exported),
then `npm run dev`. Run item 6's dev-DB read before starting any backend without that prefix.
Drop `futbold_demo` after UAT (CLAUDE.md).

### Gaps Summary

There are no blocking gaps. Every ROADMAP criterion that code and tests can prove (2, 3, 4, 5) is
verified by tests the verifier ran itself. Criterion 1's code half is verified, and its required
real-browser confirmation goes to UAT. The 116-04 bounding-rectangle truth fails as literally
worded, but that is a question of design intent, not a missing implementation. Per the
orchestrator it goes to the operator as a decision, with the geometry and an override block
supplied. Two rollback behaviours (V16 PK abort, confirm's transactional rollback) are correct by
inspection but no test exercises them, so they are behavior-unverified and routed to UAT.
Code-review WR-01 is real but outside the phase contract. It needs a disposition, not a gap
closure.

---

_Verified: 2026-10-07T02:10:00Z_
_Verifier: Claude (gsd-verifier)_
