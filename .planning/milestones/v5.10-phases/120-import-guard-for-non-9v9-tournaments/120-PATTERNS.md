# Phase 120: Import Guard for 7v7 Tournaments - Pattern Map

**Mapped:** 2026-10-14
**Files analyzed:** 2 (both modified, both git-tracked)
**Analogs found:** 2 / 2

## File Classification

| Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` | service (pre-write validation) | request-response | `rejectColumnsOfTheOtherFormation` (same file, L245-279) | exact |
| `backend/src/test/java/com/futbold/csvimport/CsvImportServiceTest.java` | test (Mockito unit) | request-response | D-117-14 tests (L813-915), `confirm_1323_cmAlongsideLmOrRm...` (L550-572) | exact |

## Pattern Assignments

### `CsvImportService.java` (new 7v7 check)

**Analog:** `rejectColumnsOfTheOtherFormation`, L262-279 (private, returns void, loops players x positionMinutes, skips zero minutes, throws 400 on first foreign label):

```java
private void rejectColumnsOfTheOtherFormation(
        List<CsvImportDto.MappedPlayerDto> players, int squadSize, String formation) {
    if (squadSize != 9) return;
    ...
    for (CsvImportDto.MappedPlayerDto p : players) {
        for (CsvImportDto.PositionMinute pm : p.positionMinutes()) {
            if (pm.minutes() > 0 && foreign.contains(pm.position())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This CSV has minutes in its " + pm.position() + " column, which only a " + other
                        + " SubTime export has, but the formation is " + formation
                        + " — set the Formation picker to " + other + " and import again.");
            }
        }
    }
}
```

Javadoc style: cite the decision id (`D-117-14`), state it runs before confirm's first write, zero-minute skip, scope line ("9v9 only; ..."). New one cites `D-120-01/03/06`, "7v7 only".

Shape for the new method: early `if (squadSize != 7) return;`, a `Set.of("LF", "RF")` constant (modelled on `COLUMNS_ONLY_THE_OTHER_EXPORT_HAS`, L250), same loop, and message
`"This CSV has minutes in its " + pm.position() + " column, which only a 9v9 SubTime export has, but the tournament is " + squadSize + "v" + squadSize + " — pick a 9v9 tournament and import again."`
(em dash, matching the existing literal).

**Call site** (`confirm`, L305-309). `squadSize` is already effective (NULL counts as 7), so add one line directly after L309, before `Match match;` at L311:

```java
int squadSize = PositionLabelTranslator.effectiveSquadSize(tournament.getSquadSize());
String formation = resolveFormation(req.formation(), squadSize,
    existing != null ? existing.getFormation() : null);
rejectColumnsOfTheOtherFormation(req.players(), squadSize, formation);
// <- new: reject9v9ColumnsInA7v7Tournament(req.players(), squadSize);
```

Imports: nothing new (`Set`, `List`, `HttpStatus`, `ResponseStatusException` already in use).

---

### `CsvImportServiceTest.java` (new tests)

**Analog:** L813-915 block, plus L550-561.

**Helpers to reuse (do not rewrite):**
- `stubCreateMode(tournamentId, squadSize)` L350: stubs the tournament lookup and `matchRepository.save`. Use for tests that import successfully.
- `tournamentOfSize(id, size)`: build a tournament directly.
- `stubAttachMode(matchId, squadSize)` L360 stubs both `findById` and `save`; for a refusal test stub only `findById` (strict stubs fail an unused stub). The existing attach refusal builds it inline (L881-882):
  `Match existing = Match.builder().id(55L).tournament(tournamentOfSize(955L, 7)).build(); when(matchRepository.findById(55L)).thenReturn(Optional.of(existing));`
- `createRequest(90L, player(payload), null)` L416 / `attachRequest(55L, player(payload), null)` L427 (formation arg null for 7v7).
- `player(List<PositionMinute>)` L434 (PLAYER_ID 5L, 90 min, starter) and `minutes("LF", 26, "GK", 1)` L842 varargs builder.
- `assertExactBadRequest(e, reason)` L391, `verifyNothingWritten()` L405 (never() on matchRepository.save, statRepository.save/deleteByMatchIdAndSource, matchEventRepository.deleteByMatchId).
- Success side: `stubPlayer(PLAYER_ID, "Test Player")` L346 and `savedPositionMinutesByPlayerId()` L277.

**Refusal test shape** (L869-892, parameterised over mode; copy this for create/attach):

```java
if ("create".equals(mode)) {
    // Only the tournament lookup is reached; strict stubs fail any stub the 400 never uses.
    when(tournamentRepository.findById(90L)).thenReturn(Optional.of(tournamentOfSize(90L, 9)));
    req = createRequest(90L, player(payload), sent);
} else {
    existing = Match.builder().id(55L).tournament(tournamentOfSize(955L, 9)).formation(stored).build();
    when(matchRepository.findById(55L)).thenReturn(Optional.of(existing));
    req = attachRequest(55L, player(payload), sent);
}
assertThatThrownBy(() -> newService().confirm(req, "test.csv"))
        .satisfies(e -> assertExactBadRequest(e, reason));
verifyNothingWritten();
```

**Reference message helper**: add `private static String sevenVsevenReason(String column)` beside `formationCheckReason` (L399) building the D-120-06 string; or pin the literal.

**Success/zero-minute shape** (L896-907):

```java
stubCreateMode(90L, 9);        // use 7 here
stubPlayer(PLAYER_ID, "Test Player");
newService().confirm(createRequest(90L, player(payload), null), "test.csv");
assertThat(savedPositionMinutesByPlayerId().get(PLAYER_ID)).isEqualTo(Map.of(...));
```

**Planned cases (D-120-07):**
1. Princeton columns `GK,LB,CB,RB,LM,RM,LF,CF,RF` (LF/RF non-zero) into 7v7: refused naming the first offender in column order, create and attach, `verifyNothingWritten()`.
2. 1-2-1-2-2-1 columns `GK,LB,RB,LM,CM,RM,LF,RF,ST` into 7v7: refused on LF.
3. IMPT-20: `GK,LB,RB,LM,CM,RM,ST` all non-zero into 7v7 via `stubCreateMode(90L, 7)`: not refused. Expected map is the 7v7 translation; check against `formatMatrix()` L438 (7 -> `LCB`, `RCB`, `LM`, `CM`, `RM`, `LCM`, `RCM`, `ST`) and the existing 7v7 tests near L712 for the exact LB/RB mapping rather than guessing.
4. `minutes("GK", 60, "LF", 0)` into 7v7: not refused (mirror `zeroMinuteColumnOfTheOtherExport` L909).

Nearby constants `ONE_ROW_OF_EVERY_LABEL` / `ONE_ROW_OF_EVERY_1323_LABEL` (around L330-342) hold 9v9 label sets with LF/RF; reusable for case 1/2 if their minutes are non-zero, else use inline `minutes(...)`.

## Shared Patterns

- **Refusal convention:** `ResponseStatusException(HttpStatus.BAD_REQUEST, ...)` thrown before the first `matchRepository.save`; message = evidence, mismatch, fix, joined by an em dash.
- **Strict-stub discipline:** a refusal test stubs only what the 400 path reaches.
- **Decision-id comments:** cite `D-120-xx` in Javadoc and test comments, as `D-117-14` is cited.

## No Analog Found

None.

## Metadata

**Analog search scope:** `backend/src/{main,test}/java/com/futbold/csvimport/`
**Both files verified git-tracked** (`git ls-files`). Extraction date 2026-10-14.
