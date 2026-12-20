# Phase 97: CSV Import — OUT-only Substitution - Context

**Gathered:** 2026-09-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Make `CsvParser` accept a SubTime `Subs` line carrying only an outgoing player, and render the
resulting event as a player leaving the pitch alone.

**In scope:** the parser's ` IN `-separator rule; a nullable `playerIn` flowing through the existing
preview/confirm round-trip; the timeline's rendering of a substitution with no incoming player; the
frontend edit grid's substitution validation; test coverage across the 9v9 fixture and inline
synthetic cases.

**Out of scope:** minute accounting (minutes already come from the CSV stats rows, not from sub
events); the mirror-image IN-only shape (D-97-08); any new import-preview surface.

**Not required, and deliberately so:** no Flyway migration, no DTO shape change, no backend
validation change. See "Three facts that bound this phase" under Existing Code Insights — the
schema and the write API already permit this event; only two call sites reject it.

</domain>

<decisions>
## Implementation Decisions

### Timeline rendering — the player-off entry

- **D-97-01:** The primary line is **the outgoing player's name alone, with no arrow.** Today
  `SubstitutionLine` (`MatchEventTimeline.tsx`) emits the on-name followed by
  `{offName && ' ← ' offName}`; with a null on-name that renders a bare leading `← Archie`.
  For an OUT-only event render just the name, styled identically to any other event's primary line.
  Direction is carried by the glyph (D-97-02) and the screen-reader label (D-97-03), never by a
  half-empty arrow pair. — **Reversibility:** reversible — one component, one branch.
- **D-97-02:** The glyph is lucide **`ArrowDown`**, not the `ArrowLeftRight` used for a normal
  substitution — that icon asserts an exchange, which is exactly what did not happen here. It keeps
  the existing `EVENT_TINT.SUBSTITUTION` value `#0f172a`; no new tint entry. `ArrowDown` was verified
  present in the installed **lucide-react 0.575.0**, not assumed.
  — **Reversibility:** reversible.
- **D-97-03:** `srLabel()` returns **`'Player off'`** for a SUBSTITUTION with no incoming player;
  a normal substitution keeps `'Substitution'`. This honours the file's existing rule that event type
  is never conveyed by colour or glyph alone — in audio the name pair is the only other cue, and an
  OUT-only event has no pair. — **Reversibility:** reversible.
- **D-97-04:** **Full prominence — do NOT reuse the offset + dimmed (0.55 opacity) treatment.**
  That treatment currently means "no attributable player on our side" (own goals and opponent goals,
  a server-side invariant noted at `MatchEventTimeline.tsx`'s `EventRow` and
  `MatchService.java:205-207`). An OUT-only substitution very much has an attributable player, so
  reusing the treatment would blur a signal that currently carries one precise meaning.
  — **Reversibility:** reversible.

### The frontend edit grid — a regression found during discussion

**This was not in the ROADMAP's three success criteria.** It surfaced from the codebase scout and is
folded in deliberately; the planner should treat it as gated work, not optional polish.

- **D-97-05:** **Delete the `!hasPlayerOn` branch** in `MatchEventTable.validate()`
  (`frontend/src/features/match/MatchEventTable.tsx:435-437`) so the grid requires only a player-off
  — matching what `MatchService.java:216-221` has always enforced.

  *Why this is gated, not cosmetic:* `MatchEventTable` seeds its rows from existing events
  (`:382-399`). The rule fires on any substitution row missing a player-on **regardless of where the
  row came from**, and it is checked *before* the player-off rule. So without this change, an
  imported OUT-only event makes that match's entire event grid unsaveable — the manager cannot edit
  any event on the match until they invent a player coming on. Success criteria 1 and 2 would ship
  green over a half-broken match.

  *Accepted consequence:* a manager can now also record an OUT-only substitution by hand. This was
  chosen over a source-scoped exemption, which would have required plumbing a new `source` field
  through `MatchEvent`'s DTO and the frontend `MatchEvent` type (neither carries one today) purely
  to support the carve-out. — **Reversibility:** reversible as a diff (one branch), but note that
  re-adding the rule later would silently re-break every match holding an imported OUT-only event.
- **D-97-06:** Give the `On:` `PlayerSelect` a **`placeholder="None"`**, reusing the exact pattern
  the Assist select already uses in the same file (`:310`), so an intentionally empty value reads as
  a choice rather than a field the manager forgot. — **Reversibility:** reversible.

### Parser semantics

- **D-97-07:** Accept a no-`IN` Subs line **only when it ends with the ` OUT` suffix.** Such a line
  yields `playerIn = null` and `playerOut` = the remainder with the suffix stripped. A line with
  neither marker (e.g. `Sub: Archie`) **still throws** the existing `IllegalArgumentException`.

  Chosen over blanket permissiveness because that would convert every malformed Subs line into a
  silent half-event instead of a loud error, discarding the three error-path diagnostics
  `CsvParserTest` already guards. It also matches the one real captured line exactly. Note this is
  a decision about *line grammar*, and does not reopen D-96-08 (permissiveness about *position
  codes*), which stands. — **Reversibility:** reversible.
- **D-97-08:** The mirror-image **IN-only shape (`Sub: Archie IN`) is OUT OF SCOPE.** It also throws
  today. It is physically plausible — a late-arriving player joining a short-handed team — but has
  never been captured, and it would additionally require a backend rule change, since
  `MatchService.java:216` requires a player-off for *every* SUBSTITUTION. Recorded as a deferred
  idea rather than dismissed.

### Test strategy

- **D-97-09:** Coverage lives in **both** places. Add the line to the committed 9v9 fixture at its
  real slot, **and** add inline synthetic cases for the strict-parse boundary (the established
  error-path style, per `CsvParserTest:144+` and `CsvImportServiceTest:52`). The fixture proves the
  real-world shape end-to-end; the inline cases pin the error boundary without disturbing fixture
  data. — **Reversibility:** reversible.

  **Derived value the planner needs — verified, not guessed.** In the real export
  (`local/Home-Opponent-01-09132026.csv:85`) the line sits between two `53:49` Swap lines:

  ```
  53:49,  Swap: Caspian <-> Archie
  53:49,  Sub: Archie OUT
  53:49,  Swap: Caspian <-> Elias
  ```

  `test-game-9v9.csv` already carries that pair as `53:49,  Swap: Caleb <-> Bruno` and
  `53:49,  Swap: Caleb <-> Dario`, fixing the anonymization mapping Caspian→Caleb, Archie→**Bruno**,
  Elias→Dario. The line to insert between them is therefore:

  ```
  53:49,  Sub: Bruno OUT
  ```

  **Adding it is safe — checked, not assumed.** The 9v9 fixture has **no** `subEvents` count
  assertion; its only sub-side assertion is `CsvImportServiceTest:211-222` (PD-01), which uses
  `.extracting(...).contains("Fabian.S")` and is unaffected by an added entry. Sub events do not
  feed position minutes, so the `parse_9v9Fixture_*` translation tests are untouched. **Do not add
  it to the 7v7 `test-game.csv`** — that fixture is pinned to exactly 13 subs at
  `CsvParserTest:109`.

- **D-97-10:** **Repoint `missingInSeparatorThrowsIllegalArgument`** (`CsvParserTest:236-253`), which
  pins today's throw using the literal `"8:42,  Sub: Bob OUT"` — the exact shape that must now parse.
  Feed it a line that stays malformed under D-97-07 (no ` IN `, no ` OUT` suffix), and add a separate
  test asserting `Sub: Bob OUT` now parses with a null `playerIn`. Keeps the diagnostic guarded and
  makes the behaviour change explicit in the diff, rather than deleting the repo's only guard that a
  malformed Subs line fails loudly.
- **D-97-11:** Verify at **parser + service + jsdom component** level. Add a
  `MatchEventTimeline.test.tsx` case asserting the rendered primary line is the name alone with no
  arrow, and an sr-label of `'Player off'`. **No eighth `*IT.java`** — the import→persist→read-back
  path is already covered by two unit layers, and CLAUDE.md tracks the cold-CI cost of the existing
  seven ITs (the +78s / +180s threshold under D-01/D-02).

  *This is a legitimate jsdom assertion, not the trap CLAUDE.md warns about.* The rule there is that
  jsdom cannot observe **layout** (overflow, truncation). Rendered text content, element structure
  and `sr-only` labels are all observable, and this is how the existing substitution rendering is
  already tested (`MatchEventTimeline.test.tsx:240-262`).

### Claude's Discretion

- Exact new test method names, and the specific still-malformed literal used in the repointed test.
- Whether the OUT-only branch inside `SubstitutionLine` is an inline conditional or a small named
  component — an implementation detail, per CLAUDE.md's calibration rules.
- Import placement and ordering for the `ArrowDown` symbol.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` § Phase 97 — goal and the three success criteria. Note the edit-grid
  regression (D-97-05) is **not** among them and was added in discussion.
- `.planning/REQUIREMENTS.md` — IMPT-14, plus the scope note recording that minutes come from the
  stats rows so this is event-model and rendering only
- `.planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md` — the immediately prior
  phase in the same import path; D-96-03 (translate at the preview-DTO build), D-96-08 (import stays
  permissive about codes), D-96-09 (fixture anonymization rules), and residual R-96-01

### The parser and the blocking call site
- `backend/src/main/java/com/futbold/csvimport/CsvParser.java` — `:224-240` the Subs block;
  **`:236` is the throw this phase changes**; `:38` the `SubEvent(int minute, String playerIn,
  String playerOut)` record, whose shape does **not** change — `playerIn` simply becomes nullable;
  `:217-220` the `Swap:` skip, which must keep working around an inserted OUT-only line
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — `:101-103` the
  `SubEvent`→`ParsedSubEvent` map; `:322-342` the write, which **already** handles a null
  `playerInId` (`:324-326`) and needs no change
- `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` — `ParsedSubEvent` (`:53`) and
  `ParsedSubDto` (`:93`, whose `playerInId` is already documented "null if player not mapped")

### The event model — already permissive, verify before changing
- `backend/src/main/java/com/futbold/match/MatchEvent.java` — `player` and `playerOut` are both
  nullable `@ManyToOne`
- `backend/src/main/resources/db/migration/V2__event_model_and_squad_role.sql` — `:19-20` adds
  `player_out_id` as nullable with no CHECK tying it to `player_id`
- `backend/src/main/java/com/futbold/match/MatchService.java` — **`:216-221`** requires only
  player-off for a SUBSTITUTION. This is the contract D-97-05 aligns the frontend to; it is
  **not** modified by this phase

### Frontend surfaces
- `frontend/src/features/match/MatchEventTimeline.tsx` — `SubstitutionLine`, `EventIcon`,
  `EVENT_TINT`, `srLabel`, and `EventRow`'s offset/dimmed rule (D-97-01 … D-97-04)
- `frontend/src/features/match/MatchEventTable.tsx` — **`:429-444` `validate()`** (D-97-05);
  `:320-336` the `Off:` control; `:310` the Assist select's `placeholder="None"` pattern reused by
  D-97-06; `:382-399` the effect seeding rows from existing events, which is what makes D-97-05 gated
- `frontend/src/types/match.ts` — `MatchEvent` (`:50`) already types `playerId`/`playerName` as
  nullable; carries no `source` field
- `frontend/src/features/import/ImportDialog.tsx` — `:189-201` builds the confirm payload;
  `resolveNameToId` (`:458-470`), `isSkipped`/`isGuest`/`getGuestName` (`:136-156`) all short-circuit
  on a falsy name, so a null/empty `playerInCsvName` already flows through safely

### Tests and fixtures
- `backend/src/test/java/com/futbold/csvimport/CsvParserTest.java` — `:99-110` `parseSubs` (note the
  `13` count is against the **7v7** fixture); **`:236-253` the test that must be repointed** (D-97-10)
- `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` — `:141-165` the 9v9
  fixture loader; `:211-222` the PD-01 `.contains` assertion that survives an added sub line
- `backend/src/test/resources/csvimport/test-game-9v9.csv` — receives the new line (D-97-09)
- `backend/src/test/resources/csvimport/test-game.csv` — **do not modify**; pinned to 13 subs
- `frontend/src/features/match/MatchEventTimeline.test.tsx` — `:240-262` existing substitution cases,
  the pattern the new D-97-11 case follows

### Project rules
- `CLAUDE.md` § Testing & Verification — the frontend gate
  (`cd frontend && npm run lint && npm run test && npm run build`) is **mandatory**; this phase
  touches `frontend/`. Also § UI Components for the jsdom-cannot-observe-layout rule bounded in
  D-97-11, and the calibration rules bounding guard work.

</canonical_refs>

<code_context>
## Existing Code Insights

### Three facts that bound this phase

1. **The database already allows it.** `match_events.player_id` and `player_out_id` are both
   nullable, with no CHECK constraint relating them. No migration. **V16 stays free**, as D-96-02
   intended.
2. **The backend write API already allows it.** `MatchService.java:216` requires only
   `player_out_id` (or a guest name) for a SUBSTITUTION — it has never required a player coming on.
   `CsvImportService.java:324-326` already null-guards `playerInId`.
3. **Exactly two call sites reject it:** `CsvParser.java:236` (the import) and
   `MatchEventTable.validate():435` (the edit grid). A third, `SubstitutionLine`, does not reject it
   but renders it wrong.

### Reusable Assets
- **The Assist select's `placeholder="None"`** (`MatchEventTable.tsx:310`) is the exact pattern
  D-97-06 reuses for the `On:` select — no new convention.
- **`ParsedSubDto.playerInId` is already documented nullable**, and the confirm-payload helpers in
  `ImportDialog.tsx` already short-circuit on falsy names. The browser round-trip needs no change.
- **`EVENT_TINT`** already has a `SUBSTITUTION` entry; D-97-02 reuses its value rather than adding one.

### Established Patterns
- **`CsvParser` is deliberately a faithful record of the file** (D-96-03's rationale; signalled by
  the `PositionMinuteRaw` name). A null `playerIn` for a line that names no incoming player is
  faithful — this phase does not fabricate a value.
- **Error-path tests build inline synthetic CSV strings** rather than using fixtures
  (`CsvParserTest:144+`). D-97-09's inline half follows this.
- **The timeline is the single read rendering** of match events for every viewer, manager and token
  alike (D-14). There is exactly one place to fix the rendering.

### Integration Points
- `CsvParser.java:236` — the throw becomes a conditional branch
- `CsvImportService.java:101-103` — passes the nullable through unchanged (verify, don't edit)
- `MatchEventTimeline.tsx` — `SubstitutionLine`, `EventIcon`, `srLabel`
- `MatchEventTable.tsx:435-437` — the deleted branch; `:310`-style placeholder added to `On:`
- `test-game-9v9.csv` — one line inserted between the two `53:49` Swap lines

</code_context>

<specifics>
## Specific Ideas

- **The real line, verbatim, from the operator's own export** — `local/Home-Opponent-01-09132026.csv:85`:
  `53:49,  Sub: Archie OUT`. Note the two-space gap after the comma, matching every other Subs line.
- **It appears in exactly one of the two real captures.** The operator's re-export
  (`local/Home-Opponent-01-09132026_2.csv`) **dropped that line** — a `diff` of the two files' Subs
  blocks shows it as the single difference. Since Phase 96's fixture was derived from `_2.csv`, the
  committed fixture inherited the gap. This is why D-97-09 adds it back rather than assuming it is
  already covered.
- **Both real files are gitignored `local/` sources and must never be committed** — they carry
  children's real first names. Anonymize per D-96-09.
- **Its placement is meaningful:** the line sits between two Swap lines at the same `53:49`
  timestamp, i.e. SubTime emits it mid-reshuffle when a player leaves and nobody replaces them.
  Inserting it at that exact slot keeps the fixture a faithful copy of the real emission pattern.

</specifics>

<deferred>
## Deferred Ideas

- **IN-only substitution (`Sub: Archie IN`, nobody going off)** — throws today, same as OUT-only did.
  Physically plausible (a late-arriving player joins a short-handed team) but never captured in any
  real export. Would need more than a parser change: `MatchService.java:216` requires a player-off
  for every SUBSTITUTION, so the backend rule would have to change too. Its own phase if a real file
  ever shows one.
- **Show substitutions in the CSV import preview.** The preview currently renders no sub events at
  all (`ImportPreviewTable.tsx` only shows a Starter/Sub role label), so a manager confirms an import
  without ever seeing the OUT-only line that will be created. Adjacent to Phase 96's deferred
  "show position labels in the preview" idea — both are the same missing capability, and belong
  together in a preview-fidelity phase.

### Reviewed Todos (not folded)
- `2026-09-16-position-vocabulary-canonical-order-reorder.md` — matched 0.6, **not folded**: already
  scoped to **Phase 99** as POS-08.
- `2026-09-14-tradingcard-tournament-filter-auth-divergence.md` — matched 0.4, **not folded**:
  already scoped to **Phase 98** as CARD-20.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — matched 0.6, **not folded**:
  unrelated gsd-core tooling monitor, no application surface.

</deferred>

---

*Phase: 97-CSV Import — OUT-only Substitution*
*Context gathered: 2026-09-16*
