# Phase 117: Formation-Aware 9v9 Import - Pattern Map

**Mapped:** 2026-10-07
**Files analyzed:** 17
**Analogs found:** 16 / 17 (all paths verified with `git ls-files`, all tracked)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `backend/src/main/resources/db/migration/V17__add_match_formation.sql` (new) | migration | batch (backfill) | `V13__add_squad_size_to_tournaments.sql` + `V16__format_aware_position_rewrite.sql` | exact |
| `backend/src/main/java/com/futbold/match/Match.java` (mod) | model | CRUD | itself (`round` enum/string column, :52-54) | exact |
| `backend/src/main/java/com/futbold/match/MatchDto.java` (mod: `MatchResponse`) | DTO | request-response | itself (`round` field, :25) | exact |
| `backend/src/main/java/com/futbold/match/MatchService.java` (mod: `toMatchResponse` :297) | service | request-response | itself | exact |
| `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java` (mod) | utility | transform | itself (:40-50) | exact |
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` (mod: `translatePositionMinutes` :183, `confirm` :206) | service | CRUD / request-response | itself | exact |
| `backend/src/main/java/com/futbold/csvimport/CsvImportDto.java` (mod: `ConfirmRequest` :61) | DTO | request-response | itself | exact |
| `backend/src/test/java/com/futbold/csvimport/PositionLabelTranslatorTest.java` (mod) | test | transform | itself | exact |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` (mod) | test | request-response | itself (:262-390 helpers) | exact |
| `backend/src/test/java/com/futbold/stats/V17MatchFormationMigrationIT.java` (new, optional) | test | batch | `V16PositionRewriteMigrationIT.java` | exact |
| `backend/src/test/resources/csvimport/test-game-9v9-1323.csv` (new) | fixture | file-I/O | `test-game-9v9.csv` | exact |
| `frontend/src/features/import/ImportDialog.tsx` (mod) | component | request-response | itself (Select blocks :241-294) | exact |
| `frontend/src/features/import/ImportDialog.test.tsx` (new) | test | request-response | `features/tournament/TournamentForm.test.tsx` (Radix Select test shape) | role-match |
| `frontend/src/types/match.ts` (mod) | type | n/a | itself (`round`) | exact |
| `frontend/src/types/import.ts` (mod: `ConfirmRequest`) | type | n/a | itself | exact |
| `frontend/src/api/imports.ts` | api | request-response | no change needed: `confirm` JSON.stringifies the request | n/a |
| `frontend/src/types/tournament.ts` | type | n/a | no change: `squadSize: number \| null` already at :9 | n/a |

Note: CONTEXT lists "ImportDialog.tsx (+ its test)", but **no `ImportDialog.test.tsx` exists** in the repo. The only import tests are `ImportHistoryTable.test.tsx` and `ImportPreviewTable.test.tsx`. The dialog test is new, with no same-component analog, and uses the Radix Select harness from `TournamentForm.test.tsx`.

## Pattern Assignments

### V17 migration (migration, batch)

**Analogs:** `V13__add_squad_size_to_tournaments.sql` (add column, then backfill) and `V16__format_aware_position_rewrite.sql:30-37` (COALESCE join).

V13 (whole file):
```sql
ALTER TABLE tournaments ADD COLUMN squad_size INTEGER;
UPDATE tournaments SET squad_size = 7;
```
V16 join and format predicate to reuse for the backfill (`UPDATE ... FROM`):
```sql
UPDATE player_match_position_minutes pmp
SET position = ...
FROM player_match_stats s
JOIN matches m ON m.id = s.match_id
JOIN tournaments t ON t.id = m.tournament_id
WHERE s.id = pmp.stat_id
  AND COALESCE(t.squad_size, 7) = 9;
```
Shape for V17: `ALTER TABLE matches ADD COLUMN formation VARCHAR(16)` (plus a CHECK limiting values to `'1-2-1-2-2-1'` and `'1-3-2-3'`, planner's call). Then `UPDATE matches m SET formation = '1-2-1-2-2-1' FROM tournaments t WHERE t.id = m.tournament_id AND COALESCE(t.squad_size, 7) = 9;`. Other matches stay NULL. Follow V16's header-comment style (cite D-117-02 and D-116-08).

### `Match.java` (model)

**Analog:** same file, `round` column (`Match.java:52-54`):
```java
@Column(name = "round")
@Enumerated(EnumType.STRING)
private CupRound round;
```
Add a nullable `formation` field next to it. An enum is awkward because the values are `1-2-1-2-2-1` and `1-3-2-3`, which are not valid Java identifiers. So use a plain `String` column with Java constants in the csvimport package, or an enum with a `code` plus an `AttributeConverter`. Planner's call, and a `String` is the cheapest.

### `MatchDto.MatchResponse` and `MatchService.toMatchResponse` (needed for D-117-11 attach-mode initial value)

`MatchDto.java:12-26` is a positional record, and **`toMatchResponse` is the only constructor call site** (`MatchService.java:297-313`). Grep showed `new MatchDto.MatchResponse(` appears only there. Add `String formation` before the trailing `result` or after it, and mirror the call:
```java
m.getRound() != null ? m.getRound().name() : null,
deriveResult(m));
```
Check that tests constructing `MatchResponse` still compile (`grep -rn "MatchResponse(" backend/src/test`).

### `PositionLabelTranslator.java` (utility, transform)

Current signature and switch (`:40-50`):
```java
static String translate(String label, int squadSize) {
    boolean smallSided = squadSize == 7 || squadSize == 9;
    return switch (label) {
        case "LF" -> "LCM";
        case "RF" -> "RCM";
        case "LB" -> smallSided ? "LCB" : label;
        case "RB" -> smallSided ? "RCB" : label;
        case "CM" -> squadSize == 9 ? "CDM" : label;
        default -> label;
    };
}
```
Change it to `translate(label, squadSize, formation)`. Under 9v9 and 1-3-2-3: `LF->LW`, `RF->RW`, `LB`/`RB` verbatim, `CM` verbatim, `LM`/`RM->CM`. Add `CF->ST` in every format (D-117-07). The class Javadoc table (`:10-18`) and the D-116-08 forward note (`:23-25`) must be rewritten to the D-117-04 table. The `effectiveSquadSize` helper (`:35-37`) stays. A two-arg overload or a null-formation-means-default rule keeps the 7v7/11v11 call sites trivial.

### `CsvImportService.java` (service)

**Collision check to narrow (D-117-06)**, `:183-203`:
```java
Map<String, String> sourceLabelByCode = new LinkedHashMap<>();
for (CsvImportDto.PositionMinute pm : positionMinutes) {
    if (pm.minutes() == 0) continue;
    String code = PositionLabelTranslator.translate(pm.position(), squadSize);
    String earlierLabel = sourceLabelByCode.putIfAbsent(code, pm.position());
    if (earlierLabel != null) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "Position labels " + earlierLabel + " and " + pm.position() + " both map to " + code
                + " for " + playerName + " in this " + squadSize + "v" + squadSize
                + " match — remove one column from the CSV and re-import.");
    }
    result.add(new CsvImportDto.PositionMinute(code, pm.minutes()));
}
```
Carve-out: when formation is 1-3-2-3 and the colliding labels are exactly `{LM, RM}`, sum into the existing entry instead of throwing. Result entries are immutable records, so keep a `Map<String,Integer>` of minutes or replace the list entry. Every other collision still throws the 400.

**Confirm** (`:206-251`). Key points:
- Create mode builds the Match with `Match.builder()...` (`:221-229`); attach loads via `findById` (`:231`).
- Squad size is read after resolve at `:251`: `PositionLabelTranslator.effectiveSquadSize(finalMatch.getTournament().getSquadSize())`.
- Add formation resolution right after the match is resolved. Request value wins. Otherwise, for 9v9, keep the stored `match.getFormation()` or default to `1-2-1-2-2-1` (D-117-13). Reject with 400 if a formation is sent for a non-9v9 match or an unknown value (D-117-12). Set `match.setFormation(...)` and save for 9v9 in both modes. Failures use the file's existing idiom, `throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "...")`. Because confirm is `@Transactional`, a late throw rolls back writes. Validate before the writes where possible.
- Pass the resolved formation into `translatePositionMinutes(p.positionMinutes(), squadSize, formation, player.getName())` at `:259-260`.

### `CsvImportDto.ConfirmRequest` (DTO)

`CsvImportDto.java:61-75` is a positional record. Add `String formation` (nullable, a comment like the neighbours: `// 9v9 only; null = keep stored/default`). **Every `new CsvImportDto.ConfirmRequest(...)` call must gain the argument.** Known sites: `CsvImportServiceTest.java:315-318` (round trip), `:365-367` (`createRequest`), `:371-373` (`attachRequest`), plus any in `CsvImportController` or ITs. Run `grep -rn "ConfirmRequest(" backend/src`.

### `PositionLabelTranslatorTest.java` (test, transform)

**Analog:** same file. `@ParameterizedTest` + `@CsvSource` per cell (`:15-37`):
```java
@ParameterizedTest(name = "{0} at {1}v{1} -> {2}")
@CsvSource({ "LF, 7,  LCM", ... "CM, 9,  CDM", ... })
void translate_followsTheD11602Table(String label, int squadSize, String expected) {
    assertThat(PositionLabelTranslator.translate(label, squadSize)).isEqualTo(expected);
}
```
Add a formation column (or a second `@CsvSource` for 9v9 1-3-2-3) covering every D-117-04 cell. Move `LM`/`RM` out of the pass-through list for 1-3-2-3, since they translate to `CM` there. Add `CF->ST` for 7/9/11. Keep plain JUnit with no Spring and no Mockito.

### `CsvImportServiceTest.java` (test)

**Analog:** same file. Reuse `newService()`, `tournamentOfSize`, `stubCreateMode`, `stubAttachMode`, `createRequest`, `attachRequest`, `player(...)`, and `savedPositionMinutesByPlayerId()` (`:264-378`). Matrix pattern (`:380-390`) is `Stream<Arguments>` of `(squadSize, expectedMap)` over `ONE_ROW_OF_EVERY_LABEL`. New cases:
- 1-3-2-3 matrix row.
- LM+RM merge sums into a `CM` row.
- LM+RM+CM under 1-3-2-3 still returns a 400.
- 400 for a formation sent to a 7v7 or 11v11 match, and for an unknown value.
- Stored formation kept when none is sent (attach: `Match.builder().formation(...)`).
- NULL on 9v9 falls back to the default and is stored.
- Fixture round trip: copy `confirm_9v9FixtureRoundTrip_...` (`:289-327`), which uses `parseFixture9v9Csv()` (`:161-175`, classpath resource read) against the new fixture.

### `V17...MigrationIT.java` (new, optional per CONTEXT discretion)

**Analog:** `backend/src/test/java/com/futbold/stats/V16PositionRewriteMigrationIT.java`. Copy this skeleton:
```java
@Testcontainers
class V16PositionRewriteMigrationIT {
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16")
        .withDatabaseName("futbold_migration_test").withUsername("futbold").withPassword("futbold");

    Flyway toV15 = Flyway.configure()
        .dataSource(postgres.getJdbcUrl(), postgres.getUsername(), postgres.getPassword())
        .locations("classpath:db/migration")
        .target(MigrationVersion.fromVersion("15")).load();
    // seed: tournaments (7, 9, 11, NULL squad_size), players, matches, then migrate .target("16")
    // assert result.targetSchemaVersion, result.migrationsExecuted == 1
```
For V17: migrate to **V16**, seed one match per format including NULL squad size, migrate with `.target("17")` (pinned, not LATEST), then assert `SELECT id, formation FROM matches` equals the exact map (9v9 -> `1-2-1-2-2-1`, the rest NULL). It uses the file's `count(...)` and `minutesByPosition(...)` helpers (below line 130). Mind the CLAUDE.md IT list: this would be a ninth IT, still gated by `failIfNoTests`. The "eight ITs" prose in CLAUDE.md would then be stale, which is the planner's note and not a guard change.

### Fixture `test-game-9v9-1323.csv` (new)

**Analog:** `backend/src/test/resources/csvimport/test-game-9v9.csv`. Header lines are `Team, ...`, then `<Opp>, Time: ... , Duration:  60 min, Score: 10:0`, then `Name,  Number, Play Time (mins), <position columns>, Bench`. Same anonymised style. Position columns `GK, LB, CB, RB, LM, RM, LF, CF, RF`, with one player carrying both `LM` and `RM` minutes.

### `ImportDialog.tsx` (component)

**Existing structure to extend:**
- State (`:26-36`): add `const [formation, setFormation] = useState<'1-2-1-2-2-1' | '1-3-2-3'>('1-2-1-2-2-1')`.
- Tournaments are already loaded when open (`:42-46`). Matches load only `enabled: open && mode === 'attach'` (`:48-52`). The attach-mode squad size is derived by joining `matches.find(m => m.id === matchId)?.tournamentId` against `tournaments`. The match data also supplies the stored `formation`. If either query is loading or failed, squad size is unresolvable, so the picker is absent and nothing is sent (D-117-13 backend covers it).
- Reset effect (`:55-72`) resets on `!open` with `[open]` deps and the `eslint-disable-line react-hooks/exhaustive-deps` comment. Add `setFormation(default)` there. A second effect (or derived value) re-derives the initial value when the tournament or match changes (D-117-11). Compute visibility from one predicate and reuse it for the request.
- Select block to copy (`:254-273`, Tournament):
```tsx
<div>
  <Label>Tournament</Label>
  <Select value={tournamentId !== '' ? String(tournamentId) : ''} onValueChange={v => setTournamentId(Number(v))}>
    <SelectTrigger className="mt-1"><SelectValue placeholder="Select tournament..." /></SelectTrigger>
    <SelectContent>
      {tournaments.map(t => (<SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>))}
    </SelectContent>
  </Select>
</div>
```
Place the Formation block directly after the create/attach blocks (after `:294`), before the `parseMutation.isError` line. Gate it on `is9v9`. Items are `1-2-1-2-2-1 (default)` and `1-3-2-3`. Check `117-UI-SPEC.md` for the exact label (`getByLabelText('Formation')`) and for how the `Label` is bound, since the existing `Label`s are not wired to the triggers via `htmlFor`.
- Request build (`:203-217`): add `formation: is9v9 ? formation : undefined,` to the `ConfirmRequest` literal, with the other `mode === ... ? x : undefined` fields as precedent.

### `ImportDialog.test.tsx` (new, role-match)

**Analog:** `frontend/src/features/tournament/TournamentForm.test.tsx`. Reuse its Radix Select harness (`:26-34`, `:45-58`):
```tsx
vi.mock('@/api/tournaments', () => ({ tournamentsApi: { ... } }));
function renderForm() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>...</QueryClientProvider>);
}
beforeEach(() => {
  Element.prototype.hasPointerCapture = vi.fn();
  Element.prototype.releasePointerCapture = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});
fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false });
fireEvent.click(trigger);
await waitFor(() => expect(screen.getByRole('option', { name: '...' })).toBeDefined());
```
`ImportDialog` also needs a `MemoryRouter` (it calls `useNavigate`/`useLocation`) and mocks for `@/api/tournaments` (`getAll`), `@/api/matches` (`getAll`), and `@/api/imports`. Cases: hidden for 7v7/11v11, visible for 9v9, attach mode starts on the stored formation, and the confirm payload omits `formation` for non-9v9. Per the project memory, red-check each regression test by reverting the fix. Layout at 360-390px can only be verified in a real browser (CLAUDE.md).

### `types/match.ts` and `types/import.ts`

- `match.ts` `Match` interface (`:19-33`): add `formation: '1-2-1-2-2-1' | '1-3-2-3' | null;` next to `round: CupRound | null;` (the pattern is `as const` unions like `CupRound`). Check test fixtures building `Match` objects (`MatchTable.test.tsx`, `MatchesPage.test.tsx`, `MatchDetailPage.test.tsx`, `MatchScoreboard.test.tsx`), because a required field breaks type-check there. Make it optional (`formation?:`) if that churn is unwanted, which `npm run build` will show.
- `import.ts` `ConfirmRequest` (`:94-109`): add `formation?: '1-2-1-2-2-1' | '1-3-2-3';`, matching the optional style of `matchId?`, `tournamentId?`. Export a shared `Formation` type and the two values (single source, like `CUP_ROUNDS`), probably in `types/match.ts`.

## Shared Patterns

### Fail-loud 400 from the service
**Source:** `CsvImportService.java:195-198` (and `:211-212`, `:220`).
```java
throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "…message naming problem and fix…");
```
`GlobalExceptionHandler` turns it into JSON, and the dialog renders `confirmMutation.error?.message` verbatim (`ImportDialog.tsx:389-391`). **Apply to:** D-117-12 formation rejection and the narrowed D-117-06 collision.

### Dialog reset needs `open` in deps
**Source:** `ImportDialog.tsx:55-72`. **Apply to:** the new formation state reset.

### Format from squad size, NULL means 7
**Source:** `PositionLabelTranslator.effectiveSquadSize` (`:35-37`) and `COALESCE(t.squad_size, 7)` in V16. **Apply to:** V17 backfill, confirm validation, and the frontend predicate (`squadSize === 9`; the dialog treats NULL as non-9v9 per D-117-09).

### Positional-record churn
`ConfirmRequest` and `MatchResponse` are positional records, so adding a field breaks every constructor call. Grep all call sites before editing (see above).

## No Analog Found

| File | Role | Reason |
|---|---|---|
| `ImportDialog.test.tsx` | test | No test exists for this dialog. Use the `TournamentForm.test.tsx` harness plus router and API mocks. |

## Metadata

**Analog search scope:** `backend/src/{main,test}/java/com/futbold/{csvimport,match,stats}`, `db/migration`, `frontend/src/{features/import,features/tournament,types,api}`
**Pattern extraction date:** 2026-10-07
