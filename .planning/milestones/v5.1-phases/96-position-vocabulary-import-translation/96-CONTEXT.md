# Phase 96: Position Vocabulary & Import Translation - Context

**Gathered:** 2026-09-15
**Status:** Ready for planning — prerequisite discharged 2026-09-15

<domain>
## Phase Boundary

Add `LCM`/`RCM` to the position vocabulary as advanced midfielders across both
independently-maintained vocabulary sources and the three derived frontend maps, and translate
SubTime CSV `LF`/`RF` position-minute rows into them on import.

**In scope:** the 14-code vocabulary becomes 16; `POSITION_GROUP`, `PITCH`, `COLUMN_RANK`; both
drift guards; the import-side translation; test coverage including a 9v9 CSV fixture.

**Out of scope (already locked upstream, do not reopen):** remapping `LM`/`RM` to `LW`/`RW`
(operator call 2026-09-15 — `LM`/`RM` stay, they also serve the 7v7 formation); any new Stats or
import UI surface.

</domain>

<decisions>
## Implementation Decisions

### Historical `LF`/`RF` rows

- **D-96-01:** Production holds **zero** `LF`/`RF` rows — operator-confirmed, all imports to date
  are 7v7. Local dev agrees (`player_match_position_minutes` holds only `GK`, `LB`, `RB`, `CM`,
  `LM`, `RM`, `ST`).
- **D-96-02:** **No backfill migration.** Translation is forward-only, applying to new imports.
  The next Flyway number therefore **stays V16** for a future phase — do not renumber, and do not
  add a migration to this phase. If a stray `LF` row ever appears it is fixable by a one-off
  `UPDATE`. — **Reversibility:** reversible — a V16 in the V7/V14 shape can be added at any later
  time; nothing depends on its absence.

  *Why this diverges from the V7/V14 precedent:* those migrations renamed codes that **had been
  valid vocabulary** (`LWB`/`RWB` were in the enum). `LF`/`RF` were never valid here — they can only
  ever arrive through the unvalidated import path, so there is no legacy population to rename.

### Where the translation lives

- **D-96-03:** Translate at the **preview-DTO build, `CsvImportService.java:154`** — the loop that
  turns `CsvParser.PositionMinuteRaw` into `CsvImportDto.PositionMinute`. `CsvParser` stays
  verbatim and the write at `:246` is **untouched**. — **Reversibility:** reversible — one call
  site, no schema or wire-contract change.

  *Why this site and not the two obvious ones.* Position labels round-trip through the browser:
  `/api/import/parse` → `PlayerMapping.positionMinutes` (built at `:154`) → browser → manager
  confirms → `ConfirmRequest.MappedPlayerDto.positionMinutes` → written at `:246`. So `:154` is the
  single point that carries translated codes all the way to the DB.
  - Rejected **parse time** (`CsvParser.java:135`): it would make the non-numeric error at
    `CsvParser.java:183-185` name a code **absent from the manager's own file** (`…for player 'X'
    (LCM) is not a number`), and it makes the `PositionMinuteRaw` record name a lie.
  - Rejected **write time** (`CsvImportService.java:246`): the manager would preview and confirm
    raw `LF`/`RF` while the DB stored `LCM`/`RCM` — a preview-vs-stored divergence that is
    invisible today only because the preview renders no position labels.

  **SUPERSEDED by Phase 116 (D-116-01).**

- **D-96-04:** The mapping is a **named two-entry constant** (`LF`→`LCM`, `RF`→`RCM`), extensible by
  adding entries. Exactly two entries — no speculative table.

### `LCM`/`RCM` placement

- **D-96-05:** Group is `mid` (**green**) in `POSITION_GROUP` — locked upstream by REQUIREMENTS.md
  POS-07, not re-litigated here.
- **D-96-06:** **Pitch coordinates flank CAM on one line:** `LCM [32, 31]`, `RCM [68, 31]`.
  Mirrors the existing back three's `34 / 50 / 66` spacing at `y=78`. — **Reversibility:**
  reversible — presentation constants in one file.
- **D-96-07:** **Both ordered lists flank CAM**, matching the pitch:
  - `COLUMN_RANK` midfield band becomes `LM, CDM, CM, LCM, CAM, RCM, RM`, i.e. the full order is
    `GK 0 | LB 1, LCB 2, CB 3, RCB 4, RB 5 | LM 6, CDM 7, CM 8, LCM 9, CAM 10, RCM 11, RM 12 |
    LW 13, ST 14, RW 15`.
  - Canonical vocabulary order (**identical in `Position.java` and `POSITIONS`**) becomes:
    `GK, CB, LCB, RCB, LB, RB, LW, RW, CDM, CM, LCM, CAM, RCM, LM, RM, ST` — **16 codes**.
  — **Reversibility:** costly — the list is duplicated across two independently-maintained sources
  plus two drift guards that hardcode it byte-for-byte, and once rows carry `LCM`/`RCM` in
  `player_match_position_minutes`, withdrawing a code needs a rename migration in the V7/V14 shape.

  **SUPERSEDED by Phase 99 (D-99-01).**

### Unknown position codes

- **D-96-08:** **Stay permissive.** Translate the two known codes and change nothing else — no
  import-side validation is added, and `StatsService.java:64` is **untouched**. Chosen over
  rejecting with a descriptive 400 because we have never captured a real 9v9 SubTime file, so a
  strict check risks blocking an import over a code we failed to anticipate. — **Reversibility:**
  reversible — adding validation later is additive.

  **NAMED RESIDUAL (R-96-01), accepted not closed:** a stored position code outside the vocabulary
  still makes the manual stats editor fail. `StatsService.java:64` validates `saveStats` requests
  against `Position.values()` and throws `400 Invalid position: X`, while the import path has **no**
  validation at all (`CsvParser.java:135` copies header cells verbatim; `:246` persists whatever the
  confirm payload carries). So a match imported with an unrecognized code 400s if the manager later
  edits that match's stats. Not closed in this phase by explicit decision.

### CSV test fixtures

- **D-96-09:** **Anonymize both fixtures.** The IMPT-13 fixture is derived from the operator's real
  9v9 export, and the existing `test-game.csv` is **refreshed** from the operator's real
  current-format 7v7 export. Both get fabricated names, a fictional opponent and date, and scrubbed
  jersey numbers, while preserving every structural quirk (the `Number` column, the `LF`/`RF`
  header, trailing spaces, block shapes, the empty-`Number` cell). — **Reversibility:** costly —
  refreshing `test-game.csv` moves every fixture-keyed assertion in `CsvParserTest`.

  *Rationale, two independent reasons.* **Privacy:** both real exports carry children's first
  names, jersey numbers, a real opponent club and a real match date, and `test-game.csv` already
  carries real first names today. CLAUDE.md records that this project has already paid for one PII
  leak involving minors (v4.0 Phase 73, README screenshots, fixed by recapturing against fabricated
  data). **Coverage:** `test-game.csv` is an *older* SubTime format — it has no `Number` column — so
  the repo currently has **zero** test coverage of the format SubTime actually emits today.

- **D-96-10:** The `Number` column is a **SubTime version** axis, not a squad-size one —
  operator-corrected during discussion and verified against both real exports (the 7v7
  `local/<export-file>` has it; the committed 7v7 `test-game.csv` does not). Do not treat its presence
  as a 9v9 signal.

**SCOPE NOTE — this widens Phase 96 beyond its ROADMAP wording.** Refreshing `test-game.csv` is not
in the ROADMAP entry or REQUIREMENTS.md; the operator accepted it during discussion, choosing it
over anonymizing the 9v9 file alone. Neither ROADMAP.md nor REQUIREMENTS.md has been edited to
match — the planner should confirm whether a requirement line is wanted before treating the
`test-game.csv` refresh as gated work.

**Blast radius (measured, not estimated):** `test-game.csv` is consumed by exactly one file,
`CsvParserTest.java` (337 lines), loaded once in `@BeforeAll` (`:20-21`) into a static `result`.
Only the fixture-keyed half (tests at `:27-140` — opponent, date, score, positions list, per-player
minutes, row count, sub/goal/assist/oppGoal specifics; 15 lines reference player names by value)
moves with the data. Everything from `:144` onward builds **inline synthetic CSV strings** for the
error paths and is unaffected. No IT and no service test consumes a CSV fixture.

**Two coverage facts the planner must preserve:**
1. The 9v9 export has **no opponent goals** (score 10:0), so `parseOppGoal` coverage must come from
   the refreshed 7v7 fixture — the real 7v7 export has nine Opp Goal events, so it survives the swap.
2. The real 7v7 export is *better* fixture material than what is committed: it has two players
   sharing a first name (`Jasper. M` / `Jasper. S`), exercising name disambiguation, and an empty
   `Number` cell.

**Open question for the planner, do not silently resolve:** the real 9v9 export spells one player
`Jasper.S` (no space) on a `Subs` line while the stats rows say `Jasper. S`. Decide deliberately
whether the anonymized fixture **preserves** that inconsistency (realistic, and may expose a genuine
name-matching defect in production imports) or **normalizes** it (avoids encoding a bug into a
fixture). Either is defensible; choosing by accident is not.

### Claude's Discretion

- Exact home of the two-entry mapping constant (inline constant vs. a small named unit) — an
  implementation detail for the planner, per CLAUDE.md calibration rules.
- Updating the stale `14-code` wording at the four sites listed under Integration Points.
- The specific fabricated names, opponent and date used in both anonymized fixtures.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` § Phase 96 — goal, four success criteria, and the now-resolved open
  decision on backfill (resolved here as D-96-02: no migration)
- `.planning/REQUIREMENTS.md` — POS-07, IMPT-13, plus the Out of Scope row locking `LM`/`RM`

### Position vocabulary — the two sources and their guards
- `backend/src/main/java/com/futbold/player/Position.java` — the enum; currently 14 codes
- `backend/src/test/java/com/futbold/player/PositionTest.java` — backend drift guard; hardcodes
  `EXPECTED` independently, and its method name embeds "FourteenCode"
- `frontend/src/types/player.ts` — `POSITIONS` array and the `Position` type
- `frontend/src/types/position.test.ts` — frontend drift guard; its `EXPECTED` must stay
  **byte-for-byte identical** to `PositionTest.java`'s

### Derived maps keyed on the vocabulary
- `frontend/src/features/roster/PositionBadge.tsx` — `POSITION_GROUP` (badge colour group)
- `frontend/src/features/stats/PositionBreakdownTable.tsx` — `PITCH` coordinates and `COLUMN_RANK`;
  both typed `Record<Position, …>`, so they fail the type-check until the new codes are filled in
- `frontend/src/features/stats/PositionBreakdownTable.test.tsx` — carries a stale "fourteen codes"
  comment

### Order-sensitive consumers of `POSITIONS`
- `frontend/src/features/roster/PlayerForm.tsx:148` — position picker render order
- `frontend/src/features/player-detail/PlayerTradingCard.tsx:248` — `indexOf` badge sort
- `frontend/src/features/match/PlayerStatsTable.tsx:332` — which position columns the manual stats
  editor offers

### CSV import path
- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — `:135` header extraction,
  `:186` `PositionMinuteRaw` construction, `:183-185` the error message that must keep naming the
  file's own code
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — **`:154` is the translation
  site (D-96-03)**; `:246` is the write and stays untouched
- `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` — `PlayerMapping`,
  `MappedPlayerDto`, `PositionMinute`; shows the browser round-trip
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` — `:37` and `:52-56` assert
  header/row position labels (all 7v7 codes, so unaffected by D-96-03)
- `backend/src/test/resources/csvimport/test-game.csv` — the **only** SubTime fixture; 7v7 header
  `GK,CB,LM,RM,ST`

### Precedent and adjacent behaviour
- `backend/src/main/resources/db/migration/V14__rename_wing_back_to_winger_positions.sql` — the
  `LWB`/`RWB`→`LW`/`RW` precedent D-96-02 deliberately does **not** follow
- `backend/src/main/java/com/futbold/stats/StatsService.java:64` — the `saveStats` validation behind
  residual R-96-01; `getPositionBreakdown` (`:262`) by contrast does **not** filter
- `CLAUDE.md` § Testing & Verification — the frontend gate (`npm run lint && npm run test &&
  npm run build`) is mandatory; this phase touches `frontend/`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Two typed `Record<Position, …>` maps act as compile-time drift guards.** `PITCH` and
  `COLUMN_RANK` will fail `tsc` until `LCM`/`RCM` entries are added — free enforcement, no new
  guard needed.
- **The existing two drift-guard tests** already pin the vocabulary from both sides; they need
  their `EXPECTED` lists and "14-code"/"Fourteen" wording updated, not replacing.

### Established Patterns
- **The vocabulary is deliberately duplicated**, one source per side, each pinned by a guard that
  hardcodes the list independently — so either side diverging breaks its own test. Preserve that
  shape; do not introduce a shared generated source.
- **Import stores position labels verbatim and validates nothing**; the manual stats editor
  validates strictly. That asymmetry is pre-existing and, per D-96-08, stays.
- **`CsvParser` is intentionally a faithful record of the file** — signalled by the
  `PositionMinuteRaw` record name. D-96-03 preserves this.

### Integration Points
- `Position.java` + `PositionTest.java` (backend pair)
- `types/player.ts` + `types/position.test.ts` (frontend pair)
- `PositionBadge.tsx` (`POSITION_GROUP`) — add both codes to the `mid` group
- `PositionBreakdownTable.tsx` (`PITCH`, `COLUMN_RANK`) — add coordinates and ranks per D-96-06/07
- `CsvImportService.java:154` — the single translation edit
- **Stale "14-code" wording at four sites:** `position.test.ts:15`,
  `PositionBreakdownTable.tsx:7`, `PositionBreakdownTable.test.tsx:132`, and `PositionTest.java`
  (`:13` comment and the `positionValues_matchCanonicalFourteenCodeVocabulary` method name)
- **`backend/src/test/resources/csvimport/`** — add the anonymized 9v9 fixture here and refresh
  `test-game.csv` in place (D-96-09)
- **`CsvParserTest.java`** — `@BeforeAll` loader at `:20-21`; fixture-keyed assertions at `:27-140`
  move with the refreshed data, inline-synthetic error-path tests from `:144` do not

</code_context>

<specifics>
## Specific Ideas

- **`LM`/`RM` must stay wider on the pitch than `LCM`/`RCM`** — explicit operator constraint.
  Satisfied by D-96-06: `LM`/`RM` are at x=17/83, `LCM`/`RCM` at x=32/68.
- The advanced-mid trio should **mirror the back three's existing `34 / 50 / 66` spacing**, which is
  why `32 / 50 / 68` was chosen over wider alternatives.
- The matrix column order should **read left-to-right exactly like the pitch** — `LCM` left of
  `CAM`, `RCM` right of it.

## Prerequisite — DISCHARGED 2026-09-15

The operator supplied two real SubTime exports (both in gitignored `local/`, **never to be
committed** — they are the anonymization source, not the fixtures):

- `local/Home-Opponent-01-09132026_2.csv` — **9v9**, current format
- `local/<export-file>` — **7v7**, current format

**Outcome: D-96-04's two-entry mapping is confirmed sufficient; IMPT-13 needs no rewording.** The
9v9 canonical stats header reads `Name, Play Time (mins), GK,LB,RB,LM,CM,RM,LF,RF,ST, Bench` —
nine codes, of which **every one is already in the vocabulary except exactly `LF` and `RF`**. No
codes beyond the two anticipated.

**Also verified, not assumed — the `Number` column is harmless to parsing.** `CsvParser`'s
canonical-header detection (`:108-118`) requires a line that does *not* start with whitespace, whose
first column is `Name` **and whose last column is `Bench`**. The `Number`-bearing detail-block header
fails on two independent counts (it is whitespace-indented, and its last column is
`Play Time (mins)`), and the trailing summary header `Name,GS,MPG,G,AS,+/-` fails on the last-column
rule. Position extraction therefore reads the correct line in both real files.

</specifics>

<deferred>
## Deferred Ideas

- **Show position labels in the CSV import preview**, so the manager can see `LF` become `LCM`
  before confirming. The preview renders no position labels at all today, so this is a new
  capability rather than a clarification — its own phase.

### Reviewed Todos (not folded)
- `2026-09-14-tradingcard-tournament-filter-auth-divergence.md` — matched at 0.9, **not folded**:
  already scoped to **Phase 98** as CARD-20 per `.planning/REQUIREMENTS.md`.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — matched at 0.6, **not folded**:
  unrelated gsd-core tooling monitor, no application surface.

</deferred>

---

*Phase: 96-Position Vocabulary & Import Translation*
*Context gathered: 2026-09-15*
