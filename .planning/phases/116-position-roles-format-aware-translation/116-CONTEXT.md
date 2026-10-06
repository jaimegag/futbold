# Phase 116: Position Roles & Format-Aware Translation - Context

**Gathered:** 2026-10-05
**Status:** Ready for planning (UI hint is `yes` — `/gsd-ui-phase 116` sits between this and planning)

<domain>
## Phase Boundary

What the app records and shows for where players played matches the roles the team actually uses:

- **POS-09:** LW and RW become forwards (fwd group colour/grouping everywhere) and the forward line
  reads **LW, ST, RW** wherever positions are ordered.
- **POS-10 / POS-11:** Flyway **V16** rewrites existing match history
  (`player_match_position_minutes`): LB/RB → LCB/RCB in 7v7 and 9v9; CM → CDM in 9v9 only.
- **IMPT-15 / IMPT-16:** SubTime imports apply the same format-aware translation, following the
  tournament the match finally lands in (create and attach mode alike).

Not in this phase: Preferred Positions (untouched), removing LB/RB/CM from the vocabulary, the
formation picker (Phase 117), and any change to the import preview's UI.

</domain>

<decisions>
## Implementation Decisions

### Where translation runs

- **D-116-01:** **Translate at confirm, not at parse.** `/api/import/parse` returns SubTime's labels
  **verbatim**; `confirm` translates each position label just before the write
  (`CsvImportService` ~`:246` loop), using the resolved match's `tournament.squadSize`. Create and
  attach mode run the identical code path because by confirm time the match's tournament is always
  known (create: `req.tournamentId()`; attach: `match.getTournament()`), so changing the tournament
  before confirming changes the result by construction (ROADMAP criterion 4). Phase 117's formation
  then becomes one more confirm-request input to the same function.
  — **Reversibility:** reversible — one call site moves; no schema or wire-shape change (the
  `positionMinutes` fields keep their shape, they just carry raw labels between parse and confirm).

  **SUPERSEDES D-96-03.** D-96-03 rejected write-time translation because the manager "would preview
  and confirm raw `LF`/`RF` while the DB stored `LCM`/`RCM`" — a divergence it itself noted is
  invisible because the preview renders no position labels. D-116-03 keeps it that way, so the
  objection does not apply. Re-parsing on tournament change (the way to keep D-96-03's site) was
  rejected because it would discard the manager's manual resolutions of AMBIGUOUS/UNRECOGNIZED
  rows; a frontend-side map was rejected as duplicating the translation in two languages.
  Append a one-line `SUPERSEDED by Phase 116 (D-116-01)` pointer to D-96-03 in
  `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-CONTEXT.md`,
  original text intact (the D-99-09 precedent).

- **D-116-02:** **One translation site, one function of `(label, squadSize)`.** D-96-04's
  `LF→LCM`/`RF→RCM` moves from parse to the same confirm-time function. Resulting rules:

  | Label | 7v7 (`squad_size` 7) | 9v9 (`squad_size` 9) | 11v11 (`squad_size` 11) |
  |---|---|---|---|
  | `LF` / `RF` | `LCM` / `RCM` | `LCM` / `RCM` | `LCM` / `RCM` (today's behaviour, unchanged) |
  | `LB` / `RB` | `LCB` / `RCB` | `LCB` / `RCB` | unchanged (D-116-06) |
  | `CM` | unchanged | `CDM` | unchanged |
  | anything else | verbatim (D-96-08) | verbatim | verbatim |

  The 9v9 column **is the 1-2-1-2-2-1 role map** (see D-116-08). Exact shape of the function/
  constant is the planner's call; D-96-04's "no speculative table" spirit holds — exactly the
  entries above.

- **D-116-03:** **The import preview stays without position labels.** No import-UI change in this
  phase; criterion 4's "whatever the preview shows for those positions is what gets saved" holds
  because the preview shows nothing positional that could diverge.

### Collisions on the `(stat_id, position)` primary key

`player_match_position_minutes` has `PRIMARY KEY (stat_id, position)` (`V1__create_schema.sql:64-69`),
so renaming a code onto one the same stat already holds is a PK violation.

- **D-116-04:** **V16 is gated on a read-only prod pre-check — do not write V16 before it runs.**
  The operator runs (read-only, against prod Cloud SQL) a count of collision pairs, plus the
  null-`squad_size` count. Planner should make this an explicit operator checkpoint before the V16
  task. Sketch (planner verifies column names):

  ```sql
  -- stats holding both a source code and its target code, in a format V16 rewrites
  SELECT count(*)
  FROM player_match_position_minutes a
  JOIN player_match_position_minutes b ON b.stat_id = a.stat_id
  JOIN player_match_stats s ON s.id = a.stat_id
  JOIN matches m ON m.id = s.match_id
  JOIN tournaments t ON t.id = m.tournament_id
  WHERE COALESCE(t.squad_size, 7) IN (7, 9)
    AND (   (a.position = 'LB' AND b.position = 'LCB')
         OR (a.position = 'RB' AND b.position = 'RCB')
         OR (COALESCE(t.squad_size, 7) = 9 AND a.position = 'CM' AND b.position = 'CDM'));
  SELECT count(*) FROM tournaments WHERE squad_size IS NULL;
  ```

  - **Zero collisions →** V16 uses the plain `UPDATE … SET position = X WHERE position = Y` shape
    of V7/V14, scoped by a join to tournament format. A collision appearing later fails the
    migration loudly — accepted.
  - **Non-zero →** stop and return to the operator; do not pick a merge strategy unilaterally.

  — **Reversibility:** one-way — V16 rewrites stored rows; the pre-rewrite labels are not
  recoverable once LB and LCB rows are indistinguishable.

- **D-116-05:** **Import collision → 400.** If, after translation, two labels in one player's row map
  to the same code (e.g. a CSV carrying both `LB` and `LCB` columns), confirm rejects with a 400
  naming both source labels. No silent summing. Per the project's fail-loud-on-operator-input norm.

### Format source and scope

- **D-116-06:** **Format comes from `tournaments.squad_size`** — not derived from the lineup.
  Operator-confirmed: no tournament mixes formats. Every match has a tournament
  (`matches.tournament_id NOT NULL`), and the service validates `squad_size ∈ {7, 9, 11}`.
  Lineup-counting was considered (operator raised it) and rejected: short-handed games and
  incomplete CSVs give counts that match no format.
- **D-116-07:** **11v11 is excluded** from both V16 and import translation of LB/RB and CM. In
  11v11, LB/RB are real full-backs — the reason they stay in the vocabulary. This narrows POS-10's
  literal "for every format" to 7v7 + 9v9; there is no 11v11 history, so the observable result is
  the same. **Null `squad_size` is treated as 7** in both V16 (`COALESCE(squad_size, 7)`) and
  confirm, mirroring `TournamentForm`'s `?? 7` fallback and V13's backfill value — defensive only,
  expected to match zero rows (D-116-04 measures it).
- **D-116-08:** **All existing 9v9 history was played in 1-2-1-2-2-1** (operator-confirmed), so V16
  rewrites 9v9 LB/RB and CM unconditionally.

  **Forward constraint for Phase 117 (record, do not build here):** the 1-3-2-3 formation **does**
  play LB/RB as genuine full-backs in 9v9. So Phase 117's translation must be keyed on formation,
  not squad size alone — under 1-3-2-3, LB/RB must stay LB/RB (in addition to LF/RF → LW/RW).
  Phase 116's 9v9 rule is the 1-2-1-2-2-1 map and becomes Phase 117's default.

### LW/RW as forwards

- **D-116-09:** `POSITION_GROUP` (`frontend/src/features/roster/PositionBadge.tsx:4`): `LW`, `RW` →
  `'fwd'`. Every coloured surface resolves group through this one map (the stats matrix imports it),
  so this is the single colour change.
- **D-116-10:** **Pitch: a slight arc.** `PITCH` (`PositionBreakdownTable.tsx`): `LW [16, 18]`,
  `RW [84, 18]`, `ST` stays `[50, 14]` — wingers slightly behind the striker, the usual front-three
  shape (operator choice over a flat line at y=14). Exact y≈18 is presentational; small adjustment
  at UI-spec/browser-check time is fine.
- **D-116-11:** **Canonical order becomes**
  `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, ST, RW` — identical in
  `Position.java` and `POSITIONS`, both drift guards' `EXPECTED` moved in lockstep (D-99-01 rule).
  Geometric justification: extends D-99-03's back-line banding to the forward line (LW/RW at 18 and
  ST at 14 banded into one row, then x ascending). Update the rationale comment in `player.ts` (and
  `Position.java` if it carries one) to say the forward line is banded too. Still no standing
  geometry test (D-99-08 holds). The matrix order follows automatically (D-99-06 derives
  `COLUMN_RANK` from `POSITIONS`).
  — **Reversibility:** costly — duplicated across two sources, two byte-identical guards and every
  ordered surface (D-99-01's rationale applies unchanged).

### Claude's Discretion

- Shape and home of the translation function/constant, and how confirm obtains `squadSize` in each
  mode.
- V16's exact SQL (join path to `tournaments`, statement order), given D-116-04's pre-check is zero.
- The migration IT's fixtures — follow the `V13BackfillMigrationIT` precedent (own Testcontainer +
  raw `Flyway`, migrate to V15, seed 7v7 + 9v9 (+ an 11v11 row proving exclusion) with LB/RB/CM and
  some Preferred Positions, migrate V16, assert).
- Real-browser verification data — follow D-99-10's `futbold_demo` precedent (one-shot
  `SPRING_DATASOURCE_URL` prefix, never write the real dev DB, don't re-seed blindly).
- Exact 400 message wording for D-116-05.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & roadmap
- `.planning/ROADMAP.md` §"Phase 116" — goal and the five success criteria (browser check for
  colour/order; V16 over seeded both-format DB; create-mode tournament-follows behaviour).
- `.planning/REQUIREMENTS.md` — POS-09, POS-10, POS-11, IMPT-15, IMPT-16, and the Out of Scope table.
- `.planning/ROADMAP.md` §"Phase 117" — consumer of D-116-01/02/08; must not be pre-empted.

### Prior position/import decisions
- `.planning/milestones/v5.1-phases/96-position-vocabulary-import-translation/96-CONTEXT.md` —
  D-96-03 (superseded by D-116-01; append pointer), D-96-04 (LF/RF map, kept), D-96-08 + R-96-01
  (permissive unknown codes), D-96-09/10 (fixtures; `Number` column is a SubTime-version axis).
- `.planning/milestones/v5.1-phases/99-position-vocabulary-reorder/99-CONTEXT.md` — D-99-01 (lockstep
  lists), D-99-03 (banding), D-99-06 (derived matrix rank), D-99-07 (Test E fixtures — **its
  `RW`/`ST` pair flips again under D-116-11**, so Test E needs re-fixturing), D-99-08 (no geometry
  test), D-99-10 (browser verification on `futbold_demo`).

### Project rules
- `CLAUDE.md` §Database — "V16 is next" moves to V17 (criterion 5).
- `CLAUDE.md` §Testing & Verification — frontend gate, `mvn -B verify` for ITs; its list of "the
  seven ITs" becomes eight if a V16 migration IT is added — update that list in the same plan.
- `CLAUDE.md` §UI Components — position badge red-scale, truncation traps (if any badge layout moves).

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/src/test/java/com/futbold/tournament/V13BackfillMigrationIT.java` — the migration-IT
  template (dedicated container, raw Flyway, migrate-to-N-1, seed, migrate, assert).
- V7/V14 migrations — the rename shape for `player_match_position_minutes`.

### Established Patterns
- Vocabulary: `frontend/src/types/player.ts:5` (`POSITIONS`) and
  `backend/src/main/java/com/futbold/player/Position.java:9`, guarded by
  `frontend/src/types/position.test.ts:6` and `backend/src/test/java/com/futbold/player/PositionTest.java:18`
  — four lists byte-identical.
- No ordinal is persisted (D-99-02) — reorder is presentation-only.

### Integration Points
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — `POSITION_CODE_TRANSLATION`
  (`:26-29`) and its parse-time use (`:161`) move to confirm (write loop ~`:240-250`); create mode
  resolves the tournament at `:200`, attach mode loads the match just after.
- `frontend/src/features/import/ImportDialog.tsx:130` passes `positionMinutes` through unchanged —
  no frontend change expected for translation.
- `frontend/src/features/roster/PositionBadge.tsx:4` — `POSITION_GROUP`.
- `frontend/src/features/stats/PositionBreakdownTable.tsx:12-29` — `PITCH`; `.test.tsx:162` asserts
  a `GK, RW, ST` column order that flips under D-116-11.
- Backend `CsvImportService` tests / `CsvParserTest` — any assertion expecting translated codes out
  of parse moves to confirm-level assertions.

</code_context>

<specifics>
## Specific Ideas

- Operator: "the only thing that's new in this milestone should be the squad formation, because now
  we have two 9v9 squad formation options" — format is already known from the tournament; formation
  is Phase 117's new input.
- Front three as a slight arc (wingers at y≈18 behind ST at 14), not a flat line.

</specifics>

<deferred>
## Deferred Ideas

- **Manual stats editor in 9v9** — `PlayerStatsTable` chips still offer `CM`/`LB`/`RB` in any
  format, so a manager can hand-enter a code the import would have translated. Not in this phase's
  criteria; candidate for a later phase if it matters.
- **Showing positions in the import preview** — declined here (D-116-03); revisit if Phase 117's
  formation picker wants a visible before/after.

### Reviewed Todos (not folded)
- `2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md` — tooling;
  `resolves_phase: 118`.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — tooling, monitor-only
  (`resolves_phase: null`).

</deferred>

---

*Phase: 116-position-roles-format-aware-translation*
*Context gathered: 2026-10-05*
