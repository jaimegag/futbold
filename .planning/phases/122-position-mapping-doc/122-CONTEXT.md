# Phase 122: Position Mapping Doc - Context

**Gathered:** 2026-10-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Write `docs/POSITION-MAPPING.md`: one table per **real, observed** scenario (7v7, 9v9 1-2-1-2-2-1,
9v9 1-3-2-3) mapping each SubTime column to the position the app stores. It also covers the
1-3-2-3 LM+RM→CM merge, verbatim pass-through and the refusals. Link it from the README's
"SubTime CSV import" Features bullet. The phase is docs only, with no code, test or schema change.

**Scope narrowed in discussion:** there is **no 11v11 table** (D-122-04). ROADMAP success criterion 1
and DOC-27 name four scenarios. Both were amended in the same commit as this file to read three
scenarios plus an 11v11 note.

</domain>

<decisions>
## Implementation Decisions

### Table rows
- **D-122-01:** Each scenario's table lists **exactly the position columns a real SubTime export of
  that format carries**, in the export's column order, plus one row per label the code **refuses**
  for that scenario. That row reads "refused (400)" where the stored position would go. No table
  shows a mapping that no confirm can produce. Expected content (re-derive from code per D-122-06; do
  not copy blindly):
  - **7v7** (real export `GK,LB,RB,LM,CM,RM,ST`): GK→GK, LB→LCB, RB→RCB, LM→LM, CM→CM, RM→RM,
    ST→ST. Refused row: LF / RF (only a 9v9 export has them; D-120-01).
  - **9v9 1-2-1-2-2-1** (real export `GK,LB,RB,LM,CM,RM,LF,RF,ST`): GK→GK, LB→LCB, RB→RCB, LM→LM,
    CM→CDM, RM→RM, LF→LCM, RF→RCM, ST→ST. Refused row: CB / CF (only a 1-3-2-3 export has them;
    D-117-14).
  - **9v9 1-3-2-3** (real export `GK,LB,CB,RB,LM,RM,LF,CF,RF`): GK→GK, LB→LB, CB→CB, RB→RB, LM→CM,
    RM→CM, LF→LW, CF→ST, RF→RW. Refused row: CM / ST (only a 1-2-1-2-2-1 export has them; D-117-14).
- **D-122-02:** The translator also has rules that no confirm can reach: 7v7 LF/RF→LCM/RCM,
  1-2-1-2-2-1 CF→ST, and 1-3-2-3 CM→CM / ST→ST. Their tables show them as refused, not mapped.
  The doc does not list them as mappings.
- **D-122-03:** Below the tables, in prose:
  - **The LM+RM→CM merge (1-3-2-3).** A player with minutes in both LM and RM gets one CM row with
    the minutes summed. This happens once per player. Any other pair of columns that map to the same
    position is refused with a 400, and the message names both columns.
  - **Verbatim pass-through.** A label not listed in a scenario's table is stored exactly as written
    (for example, CB in a 7v7 match).
  - **The formation default.** For a 9v9 match with no formation chosen, the app uses the stored
    formation, or 1-2-1-2-2-1 if none is stored.
  - **Each refusal.** For each one: what it means, why it exists, and how to fix it. The refusals are
    the formation-signature refusal (9v9 only: "set the Formation picker to …") and the 9v9-columns
    refusal, which is **7v7-only**: "pick a 9v9 tournament" (D-120-03; Phase 120 CONTEXT's deferred
    note asks for exactly this wording). Also state that 11v11 imports have no format guard.

### 11v11
- **D-122-04:** **No 11v11 table until a real 11v11 tournament and export exist.** The operator chose
  this over the recommended "translator rules + caveat" table, so the doc does not present unverified
  mappings as fact. The doc carries a one-line note that 11v11 is not documented yet and will be
  added once a real 11v11 export exists. It does **not** list the translator's 11v11 rules.
  This narrows DOC-27 and ROADMAP SC1 from four scenarios to three. Both texts are amended to match.

### Verification
- **D-122-05:** Prove success criterion 3 with a **one-time manual check**. Add no new test and no
  doc-vs-code guard (CLAUDE.md calibration rule 5).
- **D-122-06:** The executor checks every table row against `PositionLabelTranslator.translate()` and
  every refused row against `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS` / `COLUMNS_ONLY_A_9V9_EXPORT_HAS` in
  `CsvImportService`. Each row's result is recorded in the SUMMARY so the verifier can re-check it.
  Real-export column lists come from the tracked anonymised fixtures (see canonical refs), never from
  memory.
- **D-122-07:** No Javadoc "keep in sync" pointer from the translator to the doc. The translator's
  own Javadoc table is where a future change gets made.

### Audience and README
- **D-122-08:** The doc is **manager-facing**: plain tables, then the refusal messages a manager may
  see and how to fix each one. Class names, D-ids and file paths go only in one short closing
  "Source of truth" section.
- **D-122-09:** The README link goes **on the existing "SubTime CSV import" bullet under Features**.
  No new README section.

### Claude's Discretion
- Doc headings, intro wording, and whether refusal messages are quoted verbatim or paraphrased (verbatim
  preferred if short).
- Whether to show a stored position's full name (e.g. "LCB — left centre-back") or the code alone.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Mapping logic (the truth the doc must match)
- `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java` — `translate()` and the
  Javadoc table (D-117-04), CF→ST, NULL squad size → 7, NULL 9v9 formation → 1-2-1-2-2-1
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — `translatePositionMinutes`
  (LM+RM merge, duplicate-code 400), `resolveFormation`, `rejectColumnsOfTheOtherFormation`
  (`COLUMNS_ONLY_THE_OTHER_EXPORT_HAS`), `reject9v9ColumnsInA7v7Tournament`
  (`COLUMNS_ONLY_A_9V9_EXPORT_HAS`), and the exact refusal message strings

### Real export column lists
- `backend/src/test/resources/csvimport/test-game.csv` — 7v7 (anonymised GreenAsphalt)
- `backend/src/test/resources/csvimport/test-game-9v9.csv` — 9v9 1-2-1-2-2-1
- `backend/src/test/resources/csvimport/test-game-9v9-1323.csv` — 9v9 1-3-2-3

### Prior decisions
- `.planning/phases/120-import-guard-for-non-9v9-tournaments/120-CONTEXT.md` — D-120-01 (signature
  evidence per format), D-120-03 (7v7-only guard, 11v11 unguarded), deferred note on the wording for
  this doc

### Docs and gates
- `README.md` — "SubTime CSV import" bullet under `## Features` (line ~19)
- `docs/DB-MIGRATION.md` — house style for a `docs/` page
- `scripts/__tests__/doc-links.test.sh` — `docs/*.md` is in `SCAN_FILES`, so every repo path the new
  doc cites must resolve. Run it in a clean worktree, as CLAUDE.md requires.
- `.planning/REQUIREMENTS.md` — DOC-27, DOC-28 (DOC-27 amended per D-122-04)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- The translator's Javadoc `<pre>` table is already a complete 4-column map. Use it as the starting
  point, then filter by D-122-01/02.

### Established Patterns
- `docs/` pages are runbook-style markdown with tables and relative links (`docs/DB-MIGRATION.md`).
- Tournament squad size is 7, 9 or 11 only (`frontend/src/features/tournament/TournamentForm.tsx`).
  A 5v5 export exists (`GK,CB,LM,RM,ST`), but there is no 5v5 format, so the doc does not cover it.

### Integration Points
- README Features bullet → `docs/POSITION-MAPPING.md`.
- `docs/POSITION-MAPPING.md` joins the doc-links gate's scan set automatically.

</code_context>

<specifics>
## Specific Ideas

- The operator approved the 7v7 table shape from the preview: a `| SubTime | Stored |` table whose
  last row is `| LF / RF | refused (400) |`.

</specifics>

<deferred>
## Deferred Ideas

- **11v11 table.** Add it once the first 11v11 tournament has a real SubTime export, verified against
  the translator. Do this together with the deferred 11v11 import guard from Phase 120.

### Reviewed Todos (not folded)
- **gsd-core defect 2 (milestone_name read path)**
  (`.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`): a tooling
  monitor that matched on keywords only and is unrelated to this doc.

</deferred>

---

*Phase: 122-position-mapping-doc*
*Context gathered: 2026-10-15*
