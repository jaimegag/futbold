# Phase 117: Formation-Aware 9v9 Import - Context

**Gathered:** 2026-10-07
**Status:** Ready for planning

<domain>
## Phase Boundary

A manager importing a 9v9 SubTime CSV picks the formation the team played (1-2-1-2-2-1 default,
or 1-3-2-3) in the import dialog, and the position minutes are stored under that formation's roles
with no hand-editing of the CSV. The chosen formation is stored on the match. 7v7 and 11v11 imports
are unchanged apart from the format-independent CF→ST row (D-117-07), which no existing CSV
exercises.

Requirements: IMPT-17 (assessment + operator pick, satisfied by D-117-01 below), IMPT-18 (build).

</domain>

<decisions>
## Implementation Decisions

### Options assessment and operator pick (IMPT-17, ROADMAP criterion 1)

- **D-117-01:** **Option B is chosen: the formation is picked in the import flow and stored on the
  match.** Assessment the operator chose from:

  | Option | Schema | Re-import of a 1-3-2-3 match | Import-flow choice (criterion 2) |
  |---|---|---|---|
  | A. Picker at import, not stored | none | the picker falls back to 1-2-1-2-2-1, so a forgotten switch silently stores the wrong roles | yes |
  | **B. Picker at import, stored on the match (chosen)** | `matches.formation`, V17 | the picker starts on the stored formation | yes |
  | C. Formation set on the tournament | V17 on `tournaments` | correct only if the formation never changes in a tournament | no |
  | D. Tournament default plus an import override | V17 + both UIs | correct | yes, most code |

  C (and the tournament half of D) is ruled out by fact: **the formation can vary from match to
  match within one 9v9 tournament** (operator-confirmed). A was rejected because a re-import that
  silently defaults to the wrong formation is silent corruption (fail-loud norm).

  **Where translation applies** (the second half of criterion 1) is already settled by D-116-01:
  translation runs at confirm, so it doesn't matter that create mode parses the CSV before the
  match exists. The formation is one more confirm-request input. Note: in the current
  `ImportDialog.tsx`, the tournament (create mode) or match (attach mode) is already chosen on the
  upload step, before parse is called.

### Storage (V17)

- **D-117-02:** **Flyway V17 adds a nullable `matches.formation` column** and backfills it:
  matches in 9v9 tournaments (`COALESCE(squad_size, 7) = 9`) get `1-2-1-2-2-1`, and every other
  match stays NULL. The backfill follows D-116-08 (all existing 9v9 history was played in
  1-2-1-2-2-1). A 9v9 match with NULL, created later outside import, is read as 1-2-1-2-2-1.
  Column type, constraint, and stored spelling (e.g. `'1-2-1-2-2-1'` vs an enum name) are the
  planner's call; the two values are `1-2-1-2-2-1` and `1-3-2-3`.
  — **Reversibility:** one-way. This adds a migration and a column to `matches`; undoing it takes
  another migration.
- **D-117-03:** **The formation is set only by import.** It can't be edited from the match form.
  Changing it means re-importing the CSV, which rewrites the stored position rows consistently.
  The confirm write sets `matches.formation` (create and attach modes alike) for a 9v9 match.

### Role maps (IMPT-18, criteria 2 and 3)

- **D-117-04:** **Translation becomes a function of `(label, squadSize, formation)`**, still a
  single site (`PositionLabelTranslator`, D-116-02). Full table:

  | SubTime label | 7v7 | 9v9 · 1-2-1-2-2-1 (default) | 9v9 · 1-3-2-3 | 11v11 |
  |---|---|---|---|---|
  | `LF` / `RF` | `LCM` / `RCM` | `LCM` / `RCM` | **`LW` / `RW`** | `LCM` / `RCM` |
  | `LB` / `RB` | `LCB` / `RCB` | `LCB` / `RCB` | **`LB` / `RB`** (full-backs, D-116-08) | `LB` / `RB` |
  | `CM` | `CM` | `CDM` | `CM` (SubTime doesn't use it here) | `CM` |
  | `LM` / `RM` | verbatim | verbatim | **`CM`** (both) | verbatim |
  | `CF` | **`ST`** | **`ST`** | **`ST`** | **`ST`** |
  | anything else (`GK`, `CB`, …) | verbatim | verbatim | verbatim | verbatim |

  The 1-2-1-2-2-1 column is exactly Phase 116's 9v9 column. The only change outside 1-3-2-3 is the
  CF row (D-117-07).
- **D-117-05:** **1-3-2-3 LM/RM → CM.** SubTime labels the two side-by-side central midfielders
  `LM`/`RM`, but our `LM`/`RM` draw on the touchlines (`PITCH` `[17,47]`/`[83,47]`). `CM`
  `[50,47]` is at the right height. `LCM`/`RCM` were rejected: they sit at y=31 beside CAM and
  are grouped as advanced midfielders. A new code was rejected as too much churn (two vocab
  sources, two drift guards, every ordered surface). Both mids drawing at one point is accepted,
  because every pitch diagram is per-player.
- **D-117-06:** **Deliberate merge sums; every other collision stays a 400.** Under 1-3-2-3, if
  one player's row carries both `LM` and `RM`, their minutes are **summed** into one `CM` row.
  The mids switch sides at subs, and the two labels are one role in this formation. This is a
  narrow carve-out from D-116-05: any other case where two labels translate to the same code
  (including an unexpected `CM` column alongside `LM`/`RM` under 1-3-2-3, and every collision under
  1-2-1-2-2-1/7v7) still rejects with a 400 naming both source labels.
- **D-117-07:** **CF → ST in every format and formation.** CF is not one of our 16 codes and has
  never appeared outside 1-3-2-3, so no existing import changes. Mapping it everywhere stops a
  stray CF from being stored as an off-vocabulary code, which the verbatim fallback (D-96-08)
  would otherwise do. Criterion 2 ("the default's result is exactly Phase 116's") holds for every
  real CSV.

### Import dialog (criterion 4)

- **D-117-08:** **The picker is on the upload step**, directly under the Tournament select
  (create mode) or Match select (attach mode).
- **D-117-09:** **It is visible only when the format is 9v9**: in create mode, the selected
  tournament's `squadSize === 9`; in attach mode, the selected match's tournament's. 7v7 and
  11v11 imports look exactly as they do today, and the dialog sends no formation for them.
- **D-117-10:** **The control is a shadcn `Select`**, the same pattern as Match Mode and
  Tournament. Items read `1-2-1-2-2-1 (default)` and `1-3-2-3`. It must stay usable at 360–390px,
  confirmed in a real browser (jsdom can't observe layout).
- **D-117-11:** **Initial value:** attach mode starts on the match's stored formation. Create
  mode, and a match with none stored, start on `1-2-1-2-2-1`. Changing tournament or match
  re-derives visibility and the initial value. The dialog-reset effect keeps `open` in its deps
  (CLAUDE.md dialog rule).

### Backend edge rules

- **D-117-12:** **Confirm rejects with 400** if a formation is sent for a match whose tournament
  is not 9v9, or the value is not one of the two known formations. Fail loud on operator input;
  the dialog never sends either, so only a bug trips it.
- **D-117-13:** **A 9v9 confirm with no formation** keeps the match's stored formation when one
  exists, and otherwise falls back to `1-2-1-2-2-1` and stores it. *(Amended 2026-10-07 during
  `/gsd-ui-phase 117`. The original rule was "always fall back to `1-2-1-2-2-1`". In attach mode, if
  the tournaments query fails or is still loading, the dialog cannot resolve squad size, so the
  picker is absent and nothing is sent. The original rule would then silently overwrite a stored
  `1-3-2-3` on re-import. Operator chose the backend rule over a frontend block.)*
- **D-117-14:** **A 9v9 confirm rejects with 400 when the CSV's own columns contradict the chosen
  formation.** Columns with non-zero minutes that only the other formation's export carries are
  the signature: `CB`/`CF` under `1-2-1-2-2-1`, `CM`/`ST` under `1-3-2-3`. The 400 names the column
  and points at the Formation picker, not at editing the CSV. The check runs before the first write
  (like D-117-12), so nothing is stored. *(Added 2026-10-07 after code review WR-01. A first import in
  create mode starts on the default, so a forgotten switch on a 1-3-2-3 export stored the wrong
  roles silently, the same accident D-117-01 rejected Option A for. The operator chose the phase's
  one gap-closure round (`/gsd-plan-phase 117 --gaps`) over a named residual. ROADMAP criterion 3
  and `confirm_1323FixtureRoundTrip_storesDifferentRolesPerFormation` are amended with it: the
  mismatched half of that round trip becomes a 400. Review IN-02, whose collision message steers
  the operator to edit the CSV, is fixed by this check: its only realistic cause, a CM column next to
  LM/RM under 1-3-2-3, is now refused first. Review IN-01, a stale formation after a tournament's squad
  size is edited away from 9, is fixed in the same round: changing `squadSize` away from 9 clears
  `formation` on that tournament's matches, so D-117-02's "non-9v9 match holds NULL" stays true.
  Operator decision, 2026-10-07, folding IN-01 into 117-05 rather than leaving it a residual.)*
  *(Superseded 2026-10-07 by the re-review's IN-01, operator decision: the clear was lossy, since a
  mistaken 9 -> 7 -> 9 edit erased every stored formation. The column is now left alone on a
  squad-size edit, and `MatchService` reports `formation` as null while the tournament is not 9v9.
  D-117-02's "non-9v9 match holds NULL" now holds at the API, not in the column; a correcting edit
  back to 9 restores the stored value.)*

### Claude's Discretion

- Wire name and type of the new `ConfirmRequest` field, and the Java representation (enum vs
  string constants) of the two formations.
- V17's exact SQL, column type, and CHECK constraint. Follow the `V16PositionRewriteMigrationIT` /
  `V13BackfillMigrationIT` precedent for a migration IT (own Testcontainer + raw Flyway, migrate to
  V16, seed 7v7 + 9v9 + 11v11 matches, migrate V17, assert backfill), if one is warranted.
- Whether `formation` is exposed on the match DTO/`Match` type (needed by D-117-11 in attach
  mode) or fetched another way. Showing it on the match detail page is deferred.
- How attach mode resolves the selected match's `squadSize` (e.g. join `match.tournamentId`
  against the already-loaded tournaments list).
- Exact 400 message wording.
- Real-browser verification data: follow D-99-10 / Phase 116's `futbold_demo` precedent.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Prior decisions this phase builds on
- `.planning/phases/116-position-roles-format-aware-translation/116-CONTEXT.md`: D-116-01
  (translate at confirm), D-116-02 (single translation site), D-116-05 (collision → 400, narrowed
  by D-117-06), D-116-06/07 (format from `squad_size`, NULL → 7), D-116-08 (1-2-1-2-2-1 is the
  9v9 default; under 1-3-2-3 LB/RB stay LB/RB).
- `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-CONTEXT.md`:
  D-96-04 (LF/RF → LCM/RCM), D-96-08 (unknown labels verbatim).
- `.planning/REQUIREMENTS.md`: IMPT-17, IMPT-18; Out of Scope table.
- `.planning/ROADMAP.md` § Phase 117: success criteria 1–5.

### Project rules
- `CLAUDE.md` § Form Patterns (dialog reset needs `open` in deps), § Database (V17 is next),
  § Testing & Verification (frontend gate; `mvn -B verify` for ITs), § UI Components (verify
  layout in a real browser, not jsdom).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java`: the single
  translation site. Its `translate(label, squadSize)` gains a formation input, and its header
  comment already forward-references this phase.
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java`:
  `translatePositionMinutes` (~:183) holds the D-116-05 collision check that D-117-06 narrows;
  `confirm` (~:206) resolves `squadSize` from `finalMatch.getTournament()` (~:251).
- `backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java`: extend it for
  the formation dimension.
- `backend/src/test/java/com/futbold/stats/V16PositionRewriteMigrationIT.java`: the closest
  precedent for a V17 migration IT.
- `backend/src/test/resources/csvimport/test-game-9v9.csv`: the existing 9v9 fixture. A 1-3-2-3
  fixture (LM/RM, LF/RF, CF, and one player with both LM and RM) is needed.

### Established Patterns
- `CsvImportDto.ConfirmRequest` (`CsvImportDto.java:61`): a mode-dependent record. Add the
  formation field alongside `tournamentId`/`matchId`.
- `frontend/src/features/import/ImportDialog.tsx`: the upload step already holds the Match Mode,
  Tournament, and Match `Select`s; tournaments (`squadSize: number | null`,
  `types/tournament.ts`) are loaded when the dialog opens. `Match` (`types/match.ts`) has
  `tournamentId` but no `squadSize` and no `formation`.

### Integration Points
- Flyway: `backend/src/main/resources/db/migration/`, tip is
  `V16__format_aware_position_rewrite.sql`. V17 is next.
- `Match` entity / match DTO: new `formation` field.

</code_context>

<specifics>
## Specific Ideas

- SubTime's 1-3-2-3 export uses: `GK`; `LB CB RB`; `LM RM` (two central mids side by side);
  `LF CF RF`. This was observed by the operator, and it is the basis for D-117-04.

</specifics>

<deferred>
## Deferred Ideas

- **Show the formation on the match detail page:** a new display capability. The data exists
  after this phase.
- **Edit the formation from the match form (re-translating stored rows):** rejected for this
  phase (D-117-03). Re-import is the only path.
- **A dedicated code for flat central midfielders (instead of CM):** rejected as too much
  vocabulary churn (D-117-05). Revisit only if per-side midfield data turns out to matter.
- **11v11 forward line:** already in REQUIREMENTS.md Future Requirements.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: gsd-core defect 2, matched
  by keywords only. Belongs to Phase 118 (TOOL-04).
- `2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md`: matched by keywords
  only. Belongs to Phase 118 (TOOL-03, DOC-25).

</deferred>

---

*Phase: 117-formation-aware-9v9-import*
*Context gathered: 2026-10-07*
