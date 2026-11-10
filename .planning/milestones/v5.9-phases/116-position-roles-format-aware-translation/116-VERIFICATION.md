---
phase: 116-position-roles-format-aware-translation
verified: 2026-10-09T20:50:00Z
status: passed
score: 18/18 must-haves verified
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
  - .planning/phases/116-position-roles-format-aware-translation/116-UAT.md
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java
  - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
  - backend/src/main/java/com/futbold/player/Position.java
  - backend/src/main/resources/db/migration/V16__format_aware_position_rewrite.sql
  - backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java
  - backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java
  - backend/src/test/java/com/futbold/player/PositionTest.java
  - backend/src/test/java/com/futbold/stats/V16PositionRewriteMigrationIT.java
  - frontend/src/features/import/ImportDialog.test.tsx
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/features/roster/PositionBadge.tsx
  - frontend/src/features/stats/PositionBreakdownTable.test.tsx
  - frontend/src/features/stats/PositionBreakdownTable.tsx
  - frontend/src/types/player.ts
  - frontend/src/types/position.test.ts
  - scripts/seed-demo.sql
covered_digest: "v3:sha256:34fb5a03fdceda02744a3d17728f5e72c0bd5bbb763de496b078d3b673f9d96e"
covered_files_note: "REQUIREMENTS.md, ROADMAP.md, STATE.md and CLAUDE.md are deliberately excluded (CLAUDE.md 'Verification fingerprints'): all are milestone- or repo-wide and edited by later phases. ImportDialog.tsx and its test are newly covered because the WR-01 fix (884a672a) landed there under phase 116. 116-REVIEW-DISPOSITION.md is left out because the code-review gate rewrites it on every re-run; its open: 0 state is evidenced in the report body."
behavior_unverified: 0
overrides_applied: 2
overrides:
  - must_have: "UI-SPEC E3 (overflow): in a card that holds LW or RW together with LM/LCM (or RM/RCM), no LW/RW dot's bounding rectangle intersects an LCM/RCM/LM/RM dot's"
    reason: "Rectangles are a stricter proxy than the UI-SPEC's 'no dot overlaps'. The circles are clear on real data, no 1-2 point nudge can satisfy the rectangle wording, and D-116-10 improved LW/LCM separation over the pre-phase y=24. Worst-case edge contact at equal LW/LCM shares matches the existing midfield-line tolerance (D-98)"
    accepted_by: "operator (116-UAT.md test 3, reading (a))"
    accepted_at: "2026-10-07T03:10:00Z"
  - must_have: "D-116-04 adjacency: a stat holding both a source code and its target code (LB+LCB, RB+RCB, 9v9 CM+CDM) makes V16 abort with a PRIMARY KEY violation and Flyway rolls the whole migration back"
    reason: "Operator accepted the abort on Postgres PK (stat_id, position) plus Flyway transactional-migration semantics and declined a real collision run. The prod pre-check (collisions=0) and the dev-DB collision query (0) mean no real database can reach this path"
    accepted_by: "operator (116-UAT.md test 6 decision)"
    accepted_at: "2026-10-07T03:17:43Z"
re_verification:
  previous_status: passed
  previous_status_note: "The previous report was inconsistent: its frontmatter said passed while its body said human_needed. 116-UAT.md (status complete, 6/6 pass) has since resolved every human item, so passed is now correct on both counts"
  previous_score: 11/17
  previous_verified_at_commit: 619e24b0
  trigger: "verification.status read stale: Phase 117 (d3451fe6, f1144270, 67500c36, 7c1ac787, a78ecd79, 03c9e484, f6eed060) rewrote PositionLabelTranslator.java, CsvImportService.java and their tests (formation parameter, D-117-04 table, D-117-14 formation-signature 400); v5.9 audit cleanup commits 884a672a (WR-01 format note in ImportDialog) and 614a0f6b (IN-01/02/03 prose and import tidy) touched further covered files"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
---

# Phase 116: Position Roles & Format-Aware Translation Verification Report

**Phase Goal:** What the app records and shows for where players played matches the roles the team
actually uses in 7v7 and 9v9: LW and RW read as forwards, LB/RB history and imports read as LCB/RCB,
and 9v9 central midfield reads as CDM. 7v7 CM history and every player's Preferred Positions are left
alone.
**Verified:** 2026-10-09T20:50:00Z
**Status:** passed
**Re-verification:** Yes. The report went stale after Phase 117 and the v5.9 audit cleanup changed covered files.

## Bottom line

There are no regressions. Phase 116's role map still holds exactly for 7v7, for 9v9 with the
default formation (1-2-1-2-2-1 or NULL), for 11v11, and for a NULL squad size. Tests pin every cell,
and all of them pass on the current HEAD (`f121e0ba`). Phase 117 only diverges under the 9v9
1-3-2-3 formation, which is IMPT-18's scope and was not part of 116's contract (D-116-08 forecast it).
The previous report's open items have all been closed: UAT passed 6/6, both overrides were recorded
by the operator, and the review disposition reads `open: 0`.

## What changed since the last verification (619e24b0)

| File | Changed by | Effect on 116's truths |
|------|------------|------------------------|
| `PositionLabelTranslator.java` | 117 | `translate(label, squadSize, formation)`. The formation only matters when `squadSize == 9 && formation == "1-3-2-3"`. In every other case the 116 table comes out the same. One additive change: `CF -> ST` in every format (D-117-07), where 116 passed CF through verbatim. No 116 truth names CF |
| `CsvImportService.java` | 117 | `resolveFormation` defaults 9v9 to `1-2-1-2-2-1` (request value, then the stored formation, then the default) and returns null for non-9v9. `rejectColumnsOfTheOtherFormation` returns a 400 before any write when a 9v9 CSV carries non-zero CB/CF under the default formation. A real 1-2-1-2-2-1 SubTime export has neither column. The D-116-05 collision 400 still fires after the create-mode save and the attach-mode wipes, inside `@Transactional confirm`. The 7v7 message is byte-identical to before; the 9v9 message now adds the formation in parentheses |
| `CsvImportServiceTest.java`, `PositionLabelTranslatorTest.java` | 117, 614a0f6b | 116 tests kept. They now call `translate(..., null)`, and new cells for the explicit 1-2-1-2-2-1 formation were added |
| `ImportDialog.tsx` (+ test) | 884a672a (WR-01) | Adds a muted `{N}v{N} tournament` line under the Tournament and Match pickers, with NULL read as 7. It is display only and changes no request field |
| `PositionBreakdownTable.tsx` | 614a0f6b (IN-03) | Comment only. `git diff 619e24b0 HEAD` shows no code line changed, and PITCH LW `[16,18]` / RW `[84,18]` are untouched |
| V16, `Position.java`, `player.ts`, `PositionBadge.tsx`, `seed-demo.sql`, `V16PositionRewriteMigrationIT`, `PositionTest` | none | `git diff 619e24b0 HEAD` is empty for all of them |
| `V17__add_match_formation.sql` (new, 117) | 117 | Adds `matches.formation` and backfills every 9v9 match to `1-2-1-2-2-1`. It does not touch `player_match_position_minutes` or `player_positions` (its header says so, and the SQL is one ALTER plus one UPDATE on `matches`). So V16's history rewrite is unchanged, and old 9v9 matches resolve to the default formation on re-import |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **SC1:** LW/RW use the forward group colour on every surface; the forward line reads LW, ST, RW wherever positions are ordered; backend and frontend agree; confirmed in a real browser | ✓ VERIFIED | Code unchanged since 619e24b0. `POSITION_GROUP` (PositionBadge.tsx:8) maps `LW: 'fwd', ST: 'fwd', RW: 'fwd'`. `POSITIONS` order ends `LW, ST, RW`. position.test.ts (5) and PositionTest (3) pass. The real-browser check passed in 116-UAT tests 1-2 |
| 2 | **SC2:** after V16, LB/RB minutes read LCB/RCB; 9v9 CM reads CDM; 7v7 CM is unchanged; Preferred Positions are unchanged; LB/RB/CM stay in the vocabulary; proven over a seeded both-format DB | ✓ VERIFIED | `V16PositionRewriteMigrationIT` re-ran under Failsafe on HEAD: 1 test, 0 failures. V16 and the IT are unchanged. V17 does not touch position minutes or Preferred Positions |
| 3 | **SC3:** a SubTime import into 7v7/9v9 records LB/RB as LCB/RCB; 9v9 CM becomes CDM; 7v7 keeps CM; LF/RF still go to LCM/RCM | ✓ VERIFIED | `PositionLabelTranslatorTest.translate_followsTheD11602Table` covers 15 cells at formation null, and `translate_defaultFormationIsPhase116NineVNine` repeats the 9v9 cells at an explicit `1-2-1-2-2-1`. `confirm_createMode_savesTheFormatTranslatedRole` covers 7 / 9 / 11 / null with exact maps. `confirm_9v9FixtureRoundTrip_savesTheFormatTranslatedRoles` round-trips the real 9v9 fixture (LCB/RCB/CDM/LCM). All pass (73 + 60 tests) |
| 4 | **SC4:** create mode follows the tournament finally chosen; changing it before confirm changes the result; the preview equals what is saved; attach mode behaves the same | ✓ VERIFIED | `confirm` resolves the tournament (create) or `existing.getTournament()` (attach), then `effectiveSquadSize` (CsvImportService:306), shared by both modes. `confirm_createMode_sameParsedPayloadFollowsTheChosenTournament` gives CM, then CDM. `confirm_attachMode_translatesByTheAttachedMatchTournament` covers 7 and 9. Parse is still verbatim (`parse_*Verbatim`, `parse_9v9Fixture_noMappingCarriesATranslatedCode`). The WR-01 note now shows the format that confirm will use |
| 5 | **SC5:** `mvn -B verify` and `npm run lint && npm run test && npm run build` all pass; CLAUDE.md names the next migration | ✓ VERIFIED | Re-run by the verifier on HEAD: `mvn -B verify` reports 199 unit and 101 IT tests, 0 failures, nine IT classes, BUILD SUCCESS. Lint exit 0. Vitest: 47 files, 616 passed. Build exit 0. CLAUDE.md says "V18 is the next migration". That is correct after 117's V17, and 116's V16 → V17 edit was superseded legitimately |
| 6 | D-116-04 gate: the read-only prod pre-check returned collisions=0 before V16 was written | ✓ VERIFIED (process) | The verbatim operator output is still in V16's header (file unchanged). The operator confirmed it in 116-UAT test 6 |
| 7 | A source/target collision makes V16 abort loudly with a full rollback | ✓ PASSED (override) | Override: operator accepted it on Postgres PK + Flyway transactional semantics. Accepted by operator, 116-UAT.md test 6, on 2026-10-07T03:17:43Z |
| 8 | Preferred Positions are untouched (V16 and seed); LB, RB, CM remain in both vocabularies (16 codes) | ✓ VERIFIED | IT `player_positions` assertion passes. PositionTest and position.test.ts pin the 16 codes. V17 does not touch `player_positions` |
| 9 | The demo seed uses post-V16 codes: no LB/RB/CM minutes, no repeated (stat, position), sums preserved | ✓ VERIFIED | `seed-demo.sql` and `seed-demo.test.sh` are unchanged since 619e24b0, when the suite read 55/0. Not re-run |
| 10 | D-116-01/02: parse is verbatim; there is exactly one translation site, called only from confirm | ✓ VERIFIED | The only `PositionLabelTranslator.translate(` call in `backend/src/main` is CsvImportService:195, inside `translatePositionMinutes`, which only `confirm` calls (:351). There is no LB/RB/CDM literal anywhere in `backend/src/main` outside the translator, and in `frontend/src` the only one outside tests is `POSITIONS` |
| 11 | D-116-05: two non-zero labels mapping to one code give a 400 with the exact message; no stat is saved; zero-minute and 11v11 cases don't collide; NULL is treated as 7 | ✓ VERIFIED | `confirm_rejectsTwoLabelsMappingToOneCode` asserts the exact 7v7 string, which is unchanged. `confirm_9v9CmAndCdmCollide` (default formation), `confirm_zeroMinuteLabelNeverCollides`, `confirm_11v11LbAndLcbStaySeparate` and the null cell of `formatMatrix` all pass |
| 12 | D-116-05 transactionality: a collision 400 rolls back the create-mode match save and the attach-mode wipes | ✓ VERIFIED | Was ⚠️ before. 116-UAT test 4 passed: a real-app create-mode collision import left the `matches` and `import_log` counts identical. The code path is unchanged in substance: `@Transactional confirm` (:281), proxy call, unchecked `ResponseStatusException`, and the collision throws inside the write loop |
| 13 | D-116-09: LW/RW are 'fwd'; LM/RM stay 'mid'; no fifth group or new colour; unknown-code fallback stays 'mid' | ✓ VERIFIED | PositionBadge.tsx is unchanged since 619e24b0 |
| 14 | D-116-10: PITCH LW [16,18] and RW [84,18], ST [50,14], everything else unchanged | ✓ VERIFIED | The 614a0f6b diff touches only the comment block (lines 8-10) |
| 15 | UI-SPEC E3 overflow: no LW/RW dot's bounding rectangle intersects an LCM/RCM/LM/RM dot's | ✓ PASSED (override) | Override: rectangles are a stricter proxy than "no dot overlaps". Accepted by operator, 116-UAT.md test 3, reading (a), on 2026-10-07T03:10:00Z. Geometry is unchanged since the override |
| 16 | UI-SPEC E4: the D-116-05 message wraps in ImportDialog's error paragraph with a 45+ character name, with no horizontal scroll or truncation | ✓ VERIFIED | 116-UAT test 4 passed. The 7v7 message string is byte-identical, pinned by the exact-string test. 884a672a changed only the picker blocks, not the error paragraph |
| 17 | D-99-10 datasource safety: V16 never ran on the real `futbold` dev DB during 116-04 | ✓ VERIFIED | 116-UAT test 6 passed: `max(version::int)` read 15 at the time. The disposition notes the dev DB has since applied V16+V17 deliberately (2026-10-09), after this phase |
| 18 | **Re-verification:** Phase 117 did not regress 116's map. 7v7, 9v9 default/NULL formation, 11v11 and NULL squad size behave as 116 specified; only 9v9 1-3-2-3 diverges (IMPT-18) | ✓ VERIFIED | Translator source: `nineV1323` gates every divergence, and `smallSided && !nineV1323` / `squadSize == 9 && !nineV1323` reproduce 116's LB/RB/CM rules. `translate_ignoresTheFormationOutsideNineVNine` pins that a stray `1-3-2-3` passed for 7v7/11v11 changes nothing. `resolveFormation` returns null for non-9v9 and the default for 9v9 with nothing requested or stored (`confirm_create_9v9_noFormation_storesTheDefault`, `confirm_attach_noFormation_nothingStored_storesTheDefault`). V17 backfills existing 9v9 matches to the default |

**Score:** 18/18 truths verified (2 via operator override, 0 present but behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `V16__format_aware_position_rewrite.sql` | Format-aware rewrite | ✓ VERIFIED | Unchanged; applied by the IT on HEAD |
| `V16PositionRewriteMigrationIT.java` | V15 → V16 IT | ✓ VERIFIED | Unchanged; green under Failsafe |
| `PositionLabelTranslator.java` | The one translation function | ✓ VERIFIED | Now `translate(label, squadSize, formation)`; the 116 table is a strict subset |
| `CsvImportService.java` | Verbatim parse, confirm-time translation, collision 400 | ✓ VERIFIED | :195 translate, :306 squad size, :281 `@Transactional` |
| `PositionLabelTranslatorTest.java` | Label × format matrix | ✓ VERIFIED | 73 tests, green |
| `CsvImportServiceTest.java` | Parse/confirm/collision tests | ✓ VERIFIED | 60 tests, green; all 116 tests retained |
| `Position.java`, `player.ts`, `PositionBadge.tsx` | Order and groups | ✓ VERIFIED | Unchanged |
| `PositionBreakdownTable.tsx` | Front-three arc | ✓ VERIFIED | Comment-only change |
| `ImportDialog.tsx` | WR-01 format note (post-review fix) | ✓ VERIFIED | `formatNote` rendered under both pickers; 6 new tests (7/9/11/NULL create, attach, nothing-selected) green |
| `scripts/seed-demo.sql` | Post-V16 codes | ✓ VERIFIED | Unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| V16 SQL | `tournaments.squad_size` | `COALESCE(t.squad_size, 7)` | ✓ WIRED | Unchanged |
| `CsvImportService.confirm` | `Tournament.getSquadSize()` | `effectiveSquadSize(tournament.getSquadSize())` | ✓ WIRED | :306, before the first write, shared by both modes |
| `confirm` | `resolveFormation` | request → stored → default | ✓ WIRED | Non-9v9 gets null, so the formation is inert there |
| confirm write loop | `PositionLabelTranslator.translate` | `translatePositionMinutes` | ✓ WIRED | Loop iterates `translated` (:364) |
| `ResponseStatusException(BAD_REQUEST)` | ImportDialog error paragraph | GlobalExceptionHandler → ApiError.message | ✓ WIRED | Path unchanged; UAT test 4 observed it |
| ImportDialog `formatNote` | `tournaments[].squadSize` | `tournaments.find(t => t.id === formatTournamentId)` | ✓ WIRED | Same lookup that drives `showFormation` |
| pitch `dotFill` / matrix `columnRank` | `POSITION_GROUP` / `POSITIONS` | import | ✓ WIRED | Unchanged; tests green |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Stats matrix/pitch, match chips | position codes | `player_match_position_minutes` (V16-rewritten, confirm-translated) | Yes, with no display-side remap | ✓ FLOWING |
| ImportDialog format note | `formatTournament.squadSize` | `GET /api/tournaments` query (`mockTournaments` in tests) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Backend unit + IT gate | `cd backend && mvn -B verify` | Surefire 199 / 0 failures; Failsafe 101 / 0 failures; 9 IT classes incl. `V16PositionRewriteMigrationIT` and `V17MatchFormationMigrationIT`; BUILD SUCCESS | ✓ PASS |
| Frontend lint | `npm run lint` | exit 0 | ✓ PASS |
| Frontend unit | `npm run test` | 47 files, 616 passed | ✓ PASS |
| Frontend type-check/build | `npm run build` | built, exit 0 | ✓ PASS |
| Targeted 116 frontend tests | `npx vitest run ImportDialog.test.tsx PositionBreakdownTable.test.tsx position.test.ts` | 3 files, 41 passed | ✓ PASS |

### Probe Execution

Step 7c is SKIPPED: no phase plan declares a `scripts/*/tests/probe-*.sh`.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| POS-09 | 116-03, 116-04 | LW/RW as forwards; order LW, ST, RW | ✓ SATISFIED | Truths 1, 13, 14; UAT 1-2 |
| POS-10 | 116-01 | LB/RB history → LCB/RCB via V16; Preferred unchanged | ✓ SATISFIED | Truths 2, 8; V16 IT green on HEAD |
| POS-11 | 116-01 | 9v9 CM history → CDM; 7v7 keeps CM | ✓ SATISFIED | Truth 2 |
| IMPT-15 | 116-02, 116-04 | 7v7/9v9 import LB/RB → LCB/RCB | ✓ SATISFIED | Truths 3, 4, 18. Under 9v9 1-3-2-3, LB/RB stay LB/RB by D-117-04, which is IMPT-18's "label differences pinned down in discuss-phase" for the non-default formation. The default 9v9 import behaves as IMPT-15 says |
| IMPT-16 | 116-02, 116-04 | 9v9 import CM → CDM; 7v7 keeps CM | ✓ SATISFIED | Truths 3, 4, 18. The same IMPT-18 carve-out applies: a 1-3-2-3 export carries no CM column, and a stray one is refused with a 400 (D-117-14) |

All five IDs are claimed by plans and mapped to Phase 116 in REQUIREMENTS.md. There are no orphans:
IMPT-17 and IMPT-18 map to Phase 117.

### Review Disposition

`116-REVIEW-DISPOSITION.md` reads `open: 0`: WR-01, IN-01, IN-02 and IN-03 are fixed, and IN-04 is
skipped. I checked each fix against the code:

- **WR-01** (`884a672a`): the format note is present and tested. It makes a wrong tournament format visible before confirm. It does not change translation.
- **IN-02:** the `CsvImportServiceTest` imports are sorted.
- **IN-03:** the PITCH comment now says "originally derived … diverge from it since V14 … and D-116-10".

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (all changed source/test files since 619e24b0) | — | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | — | None found |

### Prohibitions

All judgment-tier prohibitions were resolved by the operator in 116-UAT test 6, and nothing that
change touched affects them. One test-tier item was carried as UNVERIFIED last time: "no write to
real dev DB during 116-04". The operator resolved it in the same UAT test, which read the dev DB
at version 15. The 117 changes add no second translation site (truth 10) and no change to the
preview or wire shape for 7v7/11v11. 117's `formation` field on the confirm request belongs to
IMPT-18, not to 116's prohibition, which covered 116's own plans.

### Human Verification Required

None. 116-UAT.md is `status: complete`, 6/6 pass, 0 issues. Since then, the only covered surface
UAT has not seen is the WR-01 format note (`text-xs text-muted-foreground`, "{N}v{N} tournament")
under the import pickers. Unit tests prove its content and placement for 7/9/11/NULL and attach mode.
It is a post-review addition, not a 116 must-have. The orchestrator relays that the operator
approved its wording in-session. This verifier cannot observe that approval itself, so it is noted
here, not routed to `human_needed`.

### Gaps Summary

There are none. Phase 117 changed the translator signature and the confirm path, but every 116 cell
(7v7, 9v9 default/NULL formation, 11v11, NULL size) is still pinned by passing tests. V16, the
vocabulary, the group map, the pitch geometry and the seed are byte-identical to the last
verification. The previous report's two behavior-unverified items are now closed: one by UAT
observation (truth 12) and one by recorded operator override (truth 7). The E3 override still
applies unchanged.

---

_Verified: 2026-10-09T20:50:00Z_
_Verifier: Claude (gsd-verifier)_
