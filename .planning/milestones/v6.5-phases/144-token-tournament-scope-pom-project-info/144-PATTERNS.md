# Phase 144: Token Tournament Scope & POM Project Info - Pattern Map

**Mapped:** 2026-11-28
**Files analyzed:** 7 (all modifications, no new files)
**Analogs found:** 7 / 7 (all in-file or sibling templates)

## File Classification

| Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` | repository | CRUD (read) | same file, `findByPlayerSquadMembership` (L22-29) | exact |
| `backend/src/main/java/com/futbold/tournament/TournamentService.java` | service | request-response | same file, `findOrThrow` (L440-443) + `findByPlayerId` | exact |
| `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` | controller | request-response | same file, five handlers L136-190 | exact |
| `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` | test (IT) | request-response | same file, `MISSING_TOURNAMENT_ID` group L831-870 | exact |
| `backend/pom.xml` | config | n/a | same file's `<licenses>` block (L22-27) for placement and style | role-match |
| `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` | doc | n/a | same file, step 6 (L45-52) | exact |
| `scripts/__tests__/failsafe-binding.test.sh` | test (guard) | n/a | NOT modified; read-only constraint | n/a |

`PlayerViewInterceptor` needs no edit (sets `resolvedPlayer`; handlers already read it).
All paths above are git-tracked (verified `git ls-files` for pom.xml and the .sh; the rest are standard tracked sources).

## Pattern Assignments

### `TournamentRepository.java` (add exists query)

**Analog:** `findByPlayerSquadMembership`, lines 18-29. Reuse the identical join so the list and detail never disagree (D-02):
```java
@Query("""
        SELECT DISTINCT t FROM Tournament t
        JOIN Match m ON m.tournament = t
        JOIN MatchSquad ms ON ms.match = m
        WHERE ms.player.id = :playerId
        ORDER BY t.createdAt DESC
        """)
List<Tournament> findByPlayerSquadMembership(@Param("playerId") Long playerId);
```
Suggested shape (JPQL has no `SELECT EXISTS`; use count or a derived query):
```java
@Query("""
        SELECT COUNT(ms) > 0 FROM MatchSquad ms
        WHERE ms.player.id = :playerId AND ms.match.tournament.id = :tournamentId
        """)
boolean existsPlayerSquadMembership(@Param("playerId") Long playerId, @Param("tournamentId") Long tournamentId);
```
Keep `match_squads` the only membership source (not `player_match_stats`). Add a comment in the style of L18-21.

### `TournamentService.java` (shared check)

**Analog:** L440-443. `findOrThrow` is `private`, and the controller cannot call it. Add a public method that throws the identical exception:
```java
private Tournament findOrThrow(Long id) {
    return tournamentRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found"));
}
```
New public method (e.g. `requirePlayerInTournament(Long playerId, Long tournamentId)`) should throw `new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournament not found")` when `!existsPlayerSquadMembership(...)`. The message must match exactly (D-01). Because "no squad row" and "no such tournament" both yield false, a single exists check already gives identical 404s; no `findOrThrow` call is needed first. The existing missing-id tests still pass for all five endpoints. Read-only `@Transactional(readOnly = true)` is optional; follow whatever neighbours do (`findByPlayerId` at the top of the file).

### `PlayerViewController.java` (five token handlers L136-190)

**Per-handler pattern to keep (WR-02), then add one line:**
```java
Player player = (Player) request.getAttribute("resolvedPlayer");
if (player == null) {
    throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Player token not found");
}
tournamentService.requirePlayerInTournament(player.getId(), tournamentId);   // NEW, all five
return tournamentService.findById(tournamentId);   // existing call unchanged
```
Apply to `getTournamentDetail` (L137), `getTournamentStandings` (L147), `getTournamentBracket` (L157), `getTournamentMatches` (L170), `getTournamentTopPerformers` (L183). Do NOT touch the manager mirrors (L30-53), which are session-gated.

**Comments to rewrite:**
- L129-134 (93-02 D-08 block: "deliberately NOT scoped ... any token holder may open any tournament"). Replace with VIEW-21: scoped to tournaments the player has a match_squads row in, 404 identical to a missing id, reverses 93-02 D-08. Keep the D-09 sentence (matches = full fixture list, not the player's own squad rows).
- L179-181 (142 D-08/D-10: "any token holder may read any existing tournament (93-02 D-08)"). Reword to the new rule; keep the four-card-fields sentence.
- L166-168 nesting comment (D-06) stays as is.

### `PlayerViewControllerIT.java`

**Helpers already present:** URL helpers L112-130 (`tournamentDetailUrl`, `...StandingsUrl`, `...BracketUrl`, `...MatchesUrl`, `...TopPerformersUrl`); `freshToken()` L833-837; `seedSquadRow(Tournament, Long playerId)` L~157-171 (creates a Match plus a MatchSquad row); `@BeforeEach` L132 cleans squads, matches, players.

**Not-found group to mirror (L831-870, L956-960):**
```java
@Test
void getTournamentDetail_validTokenUnknownTournament_returns404() {
    var response = restTemplate.getForEntity(
            tournamentDetailUrl(freshToken(), MISSING_TOURNAMENT_ID), Map.class);
    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
}
```
New tests: same shape with a real tournament saved with no squad row for `playerId`, one test per endpoint (five). Also assert D-01 body parity if cheap: compare the `message` of the out-of-scope body to the missing-id body (uses `Map.class`).

**Test to invert (L783-818)** `getTournamentDetailAndMatches_playerHasNoSquadRow_stillReturns200WithAllMatches`: it saves "Not My Tournament" plus two matches without squad rows and asserts 200 and `hasSize(2)`. Rename to something like `..._playerHasNoSquadRow_returns404`, assert 404 on all five endpoints. Add the in-scope case: seed a tournament with 2 matches, call `seedSquadRow(tournament, playerId)` on only one of them (note: `seedSquadRow` creates its own extra match, so total matches = 3 with one carrying the squad row; or save matches manually and a MatchSquad as at L166-171), assert 200 and the full fixture list including a match the player was not in (preserves 93-02 D-09).

**Existing tests that WILL BREAK and must get `seedSquadRow(tournament, playerId)` added** (they save a tournament with no squad row for the token's player, then expect 200). Found by grep: `getTournamentDetail_validToken_returns200` (L573), `getTournamentStandings_validToken_returns200` (L619), `getTournamentBracket_validToken_returns200` (L665), `getTournamentMatches_validToken_returns200` (L711), `getTournamentMatches_validTokenRealTournamentWithNoMatches_returns200AndEmptyList` (L870), `getTournamentTopPerformers_validToken_returnsOnlyScorersAndAssistersWithFourFields` (L~895; `testPlayer` needs a squad row in `t`, check whether it already has one), the deactivated-scorer top-performers test (~L930-950), and `getTournamentTopPerformers_validTokenRealTournamentWithNoMatches_returns200AndEmptyList` (L963; the tournament has no matches, so a squad row needs a match: `seedSquadRow` adds one, which changes "empty" expectations for `/matches` but not for top-performers; for L870 the "no matches" premise conflicts with the membership rule, since membership requires a match, so that test must be reworked, e.g. assert 404 or drop the premise). Also check any other test between L590-780 and L905-960. Run `mvn -B test -Dtest=...` is not enough: use `cd backend && mvn -B verify` (Docker) per CLAUDE.md.

**Manager-side coverage (success criterion 3):** the only IT with `tournaments/` URLs is `PlayerViewControllerIT` (grep over `backend/src/test/java/com/futbold/*/*IT.java`). `TournamentControllerIT` reads manager tournaments by other routes; a manager read of a tournament with no squad row may already exist there. Planner should confirm with a grep and, if absent, add one small assertion to `PlayerViewControllerIT` (e.g. the manager `GET /api/tournaments/{id}` for the same no-squad tournament, which needs a session, so mirror how that IT authenticates) rather than a new suite (CLAUDE.md calibration rule 3 and 5).

### `backend/pom.xml` (project-info block)

**Placement analog:** `<name>`/`<description>`/`<licenses>` at L19-27, directly after `<version>`:
```xml
  <name>futbold</name>
  <description>Soccer team management application</description>

  <licenses>
    <license>
      <name>MIT</name>
      <url>https://opensource.org/licenses/MIT</url>
    </license>
  </licenses>
```
Insert `<url>` after `<description>` (Maven's canonical order: name, description, url, ..., licenses, developers, scm), then `<developers>` after `<licenses>`, then `<scm>`:
```xml
  <url>https://github.com/jaimegag/futbold</url>
  ...
  <developers>
    <developer>
      <id>jaimegag</id>
      <name>Jaime Gonzalez Aguilar</name>
    </developer>
  </developers>

  <scm>
    <url>https://github.com/jaimegag/futbold</url>
    <connection>scm:git:https://github.com/jaimegag/futbold.git</connection>
    <developerConnection>scm:git:git@github.com:jaimegag/futbold.git</developerConnection>
  </scm>
```
No `<email>`, no `<tag>`, no organization (D-05/D-06). Currently the pom has NO `<url>`, `<scm>` or `<developers>` (grep confirms only the license `<url>` at L25), so everything is inherited today. Verify with `cd backend && mvn -B help:effective-pom` and check these three blocks plus the absence of `spring` in them. Child values should print verbatim since they are explicit; the `/futbold` suffix only appears for inherited values. Note `<scm>` child elements declared explicitly do not get path-appended, but if `<developerConnection>` or `<connection>` were omitted they would be inherited and suffixed, so declare all three.

**What `failsafe-binding.test.sh` pins in pom.xml (do not break):** it parses `backend/pom.xml` with yq (`-p=xml -o=json`, helpers ~L205-300) and reads only `.project.artifactId` (must equal `futbold`, `POM_EXPECTED_ARTIFACT_ID` L182), `.project.build.plugins.plugin[]` (exactly one `spring-boot-maven-plugin`, exactly one `maven-failsafe-plugin`, closed key sets for its configuration and executions), and the corpus mutates copies via text-matching helpers (`line_containing`, `pom_failsafe_bounds`) keyed on the Failsafe `<plugin>` block. Adding top-level `<url>`, `<developers>`, `<scm>` outside `<build>` touches none of that. Do not add a plugin, move `<build>`, or alter the Failsafe comment/lines. After the edit run `bash scripts/__tests__/failsafe-binding.test.sh` (needs mikefarah `yq`, `perl`). Do not add a new guard for the project-info block (CLAUDE.md rules 1, 3 and 5; the `help:effective-pom` check is a manual verification step).

### `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` (step 6, L45-52)

Step 6 is a numbered bold-lead list item. Mark done in whatever style steps 1-2 use (inspect the L1-44 of the file: if earlier done steps carry a "done" marker or checkbox, copy it exactly; steps 3-5 stay open). Do not add table columns or change structure. The todo stays in `pending/` (steps 3-5 remain). Note the step text "who that is stays an operator call" is resolved by D-05; append a short "Done in Phase 144 (LIC-4)" note with the verified values.

## Shared Patterns

### 404 contract
**Source:** `TournamentService.java` L440-443 plus `GlobalExceptionHandler` (maps `ResponseStatusException` to the JSON error). **Apply to:** the new membership check; message must be exactly `"Tournament not found"`.

### resolvedPlayer defense-in-depth (WR-02)
**Source:** `PlayerViewController.java` L139-142. **Apply to:** all five handlers; keep, and place the membership check after it.

### Membership rule single source
**Source:** `TournamentRepository.findByPlayerSquadMembership` join (Tournament, Match, MatchSquad). **Apply to:** the new exists query; no `player_match_stats` involvement.

### Verification
`cd backend && mvn -B verify` (Docker; ITs gate CI). `mvn -B test` alone proves nothing for the IT-backed behaviour. No frontend change expected; if `frontend/` is touched, run the frontend gate.

## No Analog Found

None. (No JPQL `exists` precedent was checked beyond the membership query; use the count-based form above, or a Spring Data derived `existsBy...` if the planner prefers: `existsByIdAndMatches...` is awkward across the Match join, so the `@Query` form is recommended.)

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/{playerview,tournament}`, `backend/src/test/java/com/futbold/playerview`, `backend/pom.xml`, `scripts/__tests__/failsafe-binding.test.sh`, the make-public todo.
**Files scanned:** ~8
**Pattern extraction date:** 2026-11-28
