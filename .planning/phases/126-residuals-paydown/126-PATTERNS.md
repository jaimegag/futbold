# Phase 126: Residuals Paydown - Pattern Map

**Mapped:** 2026-10-21
**Files analyzed:** 18 (all modifications; no new source files)
**Analogs found:** 17 / 18 (in-file analogs for most; see "No Analog Found")

All paths are git-tracked source. Line numbers are as read on 2026-10-21 and will drift after edits.

## File Classification

| Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` (:304, :347) | service | request-response (refusal) | itself, `confirm` branch on `"create".equals(req.mode())` | exact |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` (:409, :937-955, :978, :498) | test | request-response | itself, `assertExactBadRequest` | exact |
| `backend/.../tournament/TournamentService.java` (`update` :64, `toResponse` :446) | service | CRUD | `TournamentService.activate`/`delete` 409 blocks | exact |
| `backend/.../tournament/TournamentDto.java` (`TournamentResponse`) | model (DTO record) | CRUD | itself | exact |
| `backend/.../match/MatchRepository.java` | repository | CRUD | `PlayerMatchStatRepository.existsByMatchIdAndSource` (:132) | role-match |
| `backend/.../match/MatchService.java` (:312 comment) | service | comment only | n/a | n/a |
| `backend/src/test/.../tournament/TournamentControllerIT.java` | test (IT) | request-response | `updateTournament_updatesFields` (:106), BAD_REQUEST asserts (:87-232) | role-match |
| `frontend/src/types/tournament.ts` | model (type) | CRUD | itself | exact |
| `frontend/src/features/tournament/TournamentForm.tsx` (~:223) | component | CRUD form | itself; muted text from `GetLinkDialog.tsx:327` | exact |
| `frontend/src/features/tournament/TournamentForm.test.tsx` | test | CRUD | itself (:48-67 trigger-opening idiom) | exact |
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` (:232) | component | transform | itself | exact |
| `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` | test | transform | itself | exact |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | test | request-response | R6 (:1092-1140) | exact |
| `docs/POSITION-MAPPING.md` (:94, :154) | doc | n/a | itself | exact |
| `.planning/milestones/v5.9-phases/118-.../118-0{1,2,3}-SUMMARY.md`, `.../120-.../120-01-SUMMARY.md` | doc frontmatter | n/a | other SUMMARYs using `requirements:` | exact |

## Pattern Assignments

### CsvImportService.reject9v9ColumnsInA7v7Tournament (IMPT-21, D-126-01)

Current method (:304-318). Add a parameter (boolean `attach` or the mode string) and branch the tail of the message. Keep create text byte-identical.
```java
private void reject9v9ColumnsInA7v7Tournament(List<CsvImportDto.MappedPlayerDto> players, int squadSize) {
    if (squadSize != 7) return;
    for (CsvImportDto.MappedPlayerDto p : players) {
        for (CsvImportDto.PositionMinute pm : p.positionMinutes()) {
            if (pm.minutes() != 0 && COLUMNS_ONLY_A_9V9_EXPORT_HAS.contains(pm.position())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This CSV has minutes in its " + pm.position()
                        + " column, which only a 9v9 SubTime export has, but the tournament is "
                        + squadSize + "v" + squadSize + " — pick a 9v9 tournament and import again.");
```
Call site (:347): `reject9v9ColumnsInA7v7Tournament(req.players(), squadSize);`. In `confirm`, `existing != null` is true exactly in attach mode (set in the `else` of `"create".equals(req.mode())`), so `existing != null` can be passed. Attach text: `...but the match's tournament is ` + squadSize + `v` + squadSize + ` — import it into a 9v9 tournament's match instead.` Update the javadoc sentence "the message is D-120-06's".

### CsvImportServiceTest (IMPT-21 + TEST-27)

Exact-string helper to split (:405-410):
```java
private static String reasonFor9v9ColumnIn7v7(String column) {
    return "This CSV has minutes in its " + column + " column, which only a 9v9 SubTime export has, "
            + "but the tournament is 7v7 — pick a 9v9 tournament and import again.";
}
```
Add a mode argument (or second helper). Call sites: parameterized test at :937-955 already receives `String mode` (use `"create".equals(mode) ? ... : ...`); the fixture test at :978 is create mode.
Assertion helper (:391-396):
```java
private void assertExactBadRequest(Throwable e, String exactReason) {
    assertThat(e).isInstanceOf(ResponseStatusException.class);
    ... getStatusCode().value() == BAD_REQUEST ... assertThat(ex.getReason()).isEqualTo(exactReason);
```
Attach-mode source to extend (:498-512). Change `int` to `Integer`, add `@NullSource`, and keep the expectation so null falls on the 7 branch:
```java
@ParameterizedTest(name = "attached match squadSize {0}")
@ValueSource(ints = {7, 9})
void confirm_attachMode_translatesByTheAttachedMatchTournament(int squadSize) {
    stubAttachMode(55L, squadSize);
    ...
    Map<String, Integer> expected = squadSize == 9 ? Map.of("LCB", 2, "RCB", 3, "CDM", 5)
                                                   : Map.of("LCB", 2, "RCB", 3, "CM", 5);
```
Caveats: `@ValueSource(ints=...)` cannot feed `Integer` with `@NullSource` together cleanly. JUnit allows `@ValueSource(ints)` into `Integer` parameter (boxing works) plus `@NullSource`. Check that `stubAttachMode(long, int)` and `tournamentOfSize` accept a null (change their parameter to `Integer`), and change `squadSize == 9` to `Integer.valueOf(9).equals(squadSize)`. Needs imports `org.junit.jupiter.params.provider.NullSource`.

### TournamentService.update (MATCH-16, D-126-06)

409 analog (`activate`/`delete`, :107, :126):
```java
throw new ResponseStatusException(HttpStatus.CONFLICT,
        "Cannot delete tournament: it still has matches. Delete all matches first.");
```
Insert in `update` (:64-77) before `setSquadSize`, comparing the validated new value to the stored one:
```java
Integer newSize = validateSquadSize(req.squadSize());
if (!Objects.equals(newSize, tournament.getSquadSize()) && matchRepository.existsByTournamentId(id)) {
    throw new ResponseStatusException(HttpStatus.CONFLICT,
        "Squad size is fixed once matches exist — delete the matches to change it.");
}
```
Check that `TournamentService` already has a `MatchRepository` field (not confirmed; grep before inventing a constructor change). Note a NULL stored size versus a submitted value needs care: use `Objects.equals`, not `!=`. Reword the comment at :76-77 ("a mistaken 9 -> 7 -> 9 round trip restores them") per D-126-08.

`toResponse` (:446-458) gains a trailing component, mirroring existing style:
```java
t.getSquadSize(),
t.isActive()
// add: , matchRepository.existsByTournamentId(t.getId())
```
`toResponse` is also used on `create` (new tournament, so false) and in list mapping; the list call is an N+1 `exists` per tournament, which is acceptable at this scale (one manager).

### TournamentDto.TournamentResponse (:16-26)
```java
public record TournamentResponse(Long id, String name, String format, String season,
    LocalDate startDate, LocalDate endDate, Integer gameDuration, Integer squadSize, Boolean isActive) {}
```
Append `Boolean hasMatches` (boxed `Boolean` matches `isActive`'s style). Find all constructor callers (`grep "new TournamentDto.TournamentResponse"` in main and test) and update them.

### MatchRepository.existsByTournamentId
Derived-query analog: `PlayerMatchStatRepository.java:132` `boolean existsByMatchIdAndSource(Long matchId, String source);`. In `MatchRepository` (Spring Data, existing derived style `findByTournamentIdAndStatus`, line 21):
```java
boolean existsByTournamentId(Long tournamentId);
```

### MatchService.java ~:310-312 comment (D-126-08)
Comment text to reword: "Gated on read, not cleared on a squad-size edit, so a corrected edit restores it." No code change.

### TournamentControllerIT (409 test)
No existing 409 assertion in this IT (`grep CONFLICT` empty); use its BAD_REQUEST shape. Setup analog `updateTournament_updatesFields` (:106-123):
```java
var created = restTemplate.postForEntity(baseUrl(),
    new TournamentDto.CreateTournamentRequest("Copa Regional", "CUP", "2025", null, null, 90, 9),
    TournamentDto.TournamentResponse.class).getBody();
var updateReq = new TournamentDto.UpdateTournamentRequest(..., 90, 11);
var updated = restTemplate.exchange(baseUrl() + "/" + created.id(), HttpMethod.PUT,
    new HttpEntity<>(updateReq), TournamentDto.TournamentResponse.class);
```
For the new test: create a match under the tournament (look at :130-170 `updateTournament_squadSizeEdit_hidesFormationOnlyWhileNotNine` for how it seeds a match), PUT a different size, assert `HttpStatus.CONFLICT` (use `Map.class` body, as at :87), then PUT the same size and assert 200. Existing tests that change squad size on a tournament WITH matches (:130, :149 round trip) will now return 409 and must be rewritten or removed (they test a now-unreachable path). Same for `updateTournament_updatesFields` only if it has matches (it does not).

### TournamentForm.tsx (MATCH-16, D-126-05)
Select block (:221-243): add `disabled` on `SelectTrigger` and the helper below `</Select>`, above `<FormMessage />`:
```tsx
<SelectTrigger disabled={!!editingTournament?.hasMatches}>
```
Muted helper analog (`GetLinkDialog.tsx:327`): `<p className="text-sm text-muted-foreground">...</p>`. shadcn `FormDescription` is not imported here (import list :10-11 has Form, FormField, FormControl, FormItem, FormLabel, FormMessage); `<p className="text-sm text-muted-foreground">` is the zero-new-import choice. Reset effect (:64-78) already keys on `[open, editingTournament, form]`, and `hasMatches` rides in `editingTournament`; no effect change. A disabled Select does not mean the value is dropped: RHF still submits `field.value` (form value set by reset), so the PUT carries the stored size and passes the D-126-06 same-size rule. A 409 from a stale form goes through the existing submit error path (inspect `onSubmit` :80+ for `setError('root', ...)`).

### frontend/src/types/tournament.ts (:1-11)
Add `hasMatches: boolean;` after `isActive`. Update fixtures in tests that build `Tournament` objects (`npm run build` type-check will list them).

### TournamentForm.test.tsx
Trigger idiom (:48-51): `triggers[triggers.length - 1]` is the squad-size trigger; `fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false }); fireEvent.click(trigger);`. For the new case assert the trigger is disabled (`toBeDisabled()`) and the exact note text is present when `hasMatches: true`, and absent when false/Add.

### PlayerTradingCard.tsx (CARD-27, D-126-03)
Current (:232):
```ts
const byPct = [...badges].sort((a, b) => b.pct - a.pct).slice(0, 4);
```
Change to `.sort((a, b) => b.pct - a.pct || b.minutes - a.minutes)`. `Array.prototype.sort` is stable, so pitch order from `selectCardBadges` breaks any remaining tie. Test in `PlayerTradingCard.test.tsx` (existing file; `cardBadges.test.ts` exists for the selector): add a CB 331 / ST 334 of 1000 breakdown and assert ST is primary. Red-check by reverting the tie-break first (memory note on red-checking).

### GetLinkDialog.test.tsx (TEST-28, D-126-11)
Analog: R6 (:1092-1140). Reuse `vi.spyOn(console, 'error').mockImplementation(() => {})`, `renderWithProps()`, `mockPlayerViewApi.getExistingToken.mockImplementation(...)`, `deferGenerate()` with `generate.reject?.(new Error('regen-failed'))` inside `await act(async () => ...)`. New case, same session (no `setProps` close/reopen):
```tsx
await screen.findByRole('button', { name: /^copy$/i });
fireEvent.click(screen.getByRole('button', { name: /^regenerate$/i }));
fireEvent.click(await screen.findByRole('button', { name: /^yes, regenerate$/i }));
await act(async () => { generate.reject?.(new Error('regen-failed')); });
await screen.findByText(/regen-failed/i);
// assert: confirm step still shown with the button enabled
expect((await screen.findByRole('button', { name: /^yes, regenerate$/i }) as HTMLButtonElement).disabled).toBe(false);
```
Confirm the real post-failure UI against `GetLinkDialog.tsx` before asserting. Red-check against a deliberately broken gate (leave it disabled).

### docs/POSITION-MAPPING.md (DOC-29, D-126-09)
Sentence 1 (:94): "This page says nothing yet about 11v11 (see [11v11](#11v11))." Reword to say it has no 11v11 *mappings*.
Sentence 2 (:154-155): "An 11v11 import has no format check: neither the wrong-formation refusal nor the 7v7 refusal applies." Reword to say no 11v11 *refusals* beyond the two-columns-one-position one.
Add IMPT-15 carve-out: under 9v9 1-3-2-3 LB/RB are stored as LB/RB (the table already shows it), unlike 7v7 where LB is stored as LCB. Do not add an 11v11 mapping (D-122-04).

### DOC-30 frontmatter rename
Four lines, key only (keep values and trailing comments):
- `118-01-SUMMARY.md:22` `requirements-addressed: [TOOL-03, TOOL-04]  # ...`
- `118-02-SUMMARY.md:19` `requirements-addressed: [DOC-25]  # ...`
- `118-03-SUMMARY.md:18` `requirements-addressed: [DOC-25]  # ...`
- `120-01-SUMMARY.md:19` `requirements-addressed: [IMPT-19, IMPT-20]`
Target is the key `requirements:` (compare another phase SUMMARY, e.g. a v5.10 phase 121/122 SUMMARY, for the accepted shape). Verify afterwards with `node ~/.claude/gsd-core/bin/gsd-tools.cjs summary-extract <file>` (confirm the verb and flags by running it with `--help` first; not verified here). These paths live under `.planning/milestones/`, which is excluded from the doc-link gate by design.

## Shared Patterns

### Refusal and conflict through ResponseStatusException
**Source:** `CsvImportService.java:304-318` (400), `TournamentService.java:107,126` (409)
**Apply to:** the IMPT-21 message change and the MATCH-16 409. No custom exception types (CLAUDE.md canonical CRUD).

### Dialog reset keyed on `open`
**Source:** `TournamentForm.tsx:64-78`. Keep `open` in deps; do not add a second effect for `hasMatches`.

### Red-check new regression tests
**Apply to:** CARD-27, TEST-28, TEST-27 (revert the fix or break the gate, see the expected failure, then restore).

### Gates
Backend change: `cd backend && mvn -B test`, and `mvn -B verify` (Docker) because `TournamentControllerIT` changes. Frontend change: `cd frontend && npm run lint && npm run test && npm run build`. Vitest can be flaky in parallel (memory note): use `--no-file-parallelism` for a true result. Doc change: `bash scripts/__tests__/doc-links.test.sh` in a clean worktree. MATCH-16 also needs a browser check (D-126-07); a native `confirm()` is not involved in the Edit dialog.

## No Analog Found

| File | Reason |
|---|---|
| 409 assertion in `TournamentControllerIT` | No existing CONFLICT assertion in that IT; build from the BAD_REQUEST assertions (:87, :200) and the update test (:106). |

## Metadata

**Analog search scope:** backend csvimport, tournament, match, stats packages; frontend tournament, roster, player-detail features; docs; .planning milestones SUMMARYs
**Not verified:** whether `TournamentService` already injects `MatchRepository`; `summary-extract` CLI syntax; exact post-failure UI of GetLinkDialog's confirm step.
**Pattern extraction date:** 2026-10-21
