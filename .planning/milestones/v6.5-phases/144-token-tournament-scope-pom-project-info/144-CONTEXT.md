# Phase 144: Token Tournament Scope & POM Project Info - Context

**Gathered:** 2026-11-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Two backend-only changes, no new capability:

- **VIEW-21:** the five token tournament reads (`/api/player/{token}/tournaments/{id}`, `/standings`,
  `/bracket`, `/matches`, `/top-performers`) answer only for tournaments the token's player has a
  `match_squads` row in, and 404 otherwise. Closes AR-142-01 and reverses 93-02 D-08 and 142 D-10.
  For the player's own tournaments every endpoint answers as before. `/matches` still returns the
  tournament's full fixture list, including matches the player did not play (93-02 D-09 kept).
  Manager endpoints are unchanged.
- **LIC-4:** `backend/pom.xml` declares its own `<url>`, `<scm>` and `<developers>`, so
  `mvn -B help:effective-pom` no longer shows the values inherited from `spring-boot-starter-parent`
  (today it shows `https://spring.io/projects/spring-boot/futbold`, developer
  `Spring <ask@spring.io>` / `VMware, Inc.`, and scm url
  `https://github.com/spring-projects/spring-boot/futbold`). Make-public todo step 6 is marked done,
  and steps 3 to 5 stay open.

No migration (V19 stays free). No frontend change is expected (UI hint: no).

</domain>

<decisions>
## Implementation Decisions

### Out-of-scope response (VIEW-21)
- **D-01:** A tournament the player has no squad row in gets **exactly the same 404 as a tournament
  id that does not exist**: the same status, and the same `ResponseStatusException` message
  `"Tournament not found"` through `GlobalExceptionHandler`. Callers cannot tell "exists but not
  yours" from "doesn't exist", so a token cannot be used to probe which ids exist. This holds on all
  five endpoints.
- **D-02:** "Has a squad row" means the same membership rule as the token tournament *list*
  (`TournamentRepository.findByPlayerSquadMembership`, 93-01 D-01/D-02/D-04): a `match_squads` row
  for this player in any match of the tournament. A `player_match_stats` row does not count. The
  list and the detail reads must never disagree about which tournaments a player can open.
- **D-03:** The frontend already handles the 404. `TournamentDetailPage`'s not-found branch shows
  "Tournament not found or failed to load." with a back link that keeps the token, and Top
  Performers hides on error (142 D-05). No UI change. A tournament the player is not in was never
  linked from their list, so this case is only reachable through a shared or stale URL.

### POM project info (LIC-4)
- **D-04:** `<url>` = `https://github.com/jaimegag/futbold` (the repo goes public under the same
  owner and name, per REQUIREMENTS.md Out of Scope).
- **D-05:** Exactly one `<developer>`, with `<id>jaimegag</id>` and
  `<name>Jaime Gonzalez Aguilar</name>`. **No `<email>`**: the POM becomes public with the repo. No
  organization or url fields on the developer. — **Reversibility:** one-way once public — whatever
  the POM carries at the visibility flip is in public history and in forks.
- **D-06:** `<scm>` carries `<url>https://github.com/jaimegag/futbold</url>`,
  `<connection>scm:git:https://github.com/jaimegag/futbold.git</connection>` and
  `<developerConnection>scm:git:git@github.com:jaimegag/futbold.git</developerConnection>`. No
  `<tag>`.
- **D-07:** Done when the effective POM shows these values verbatim, with no Spring entry left in the
  three blocks. Watch Maven's inherited-URL path appending (the `/futbold` suffix in today's output);
  explicitly declared child values must come out exactly as written. `failsafe-binding.test.sh` stays
  green.

### Claude's Discretion
- Where the membership check lives: a repository `exists…` query plus one service/controller helper
  shared by all five handlers, or something equivalent. One shared check is preferred over five
  copies. The check order (existence first or membership first) is free, since D-01 makes both 404s
  identical.
- How `PlayerViewController`'s 93-02 D-08 comment block and the top-performers handler's 142 D-10
  comment are rewritten to state the new rule (VIEW-21, reverses D-08/D-10). Archived 93/142
  CONTEXT files are history and are not edited.
- `PlayerViewControllerIT.getTournamentDetailAndMatches_playerHasNoSquadRow_stillReturns200WithAllMatches`
  (line ~784) pins the old behavior. Invert it to 404 on all five endpoints, and keep or add the
  in-scope case that proves 200 plus the full fixture list, including a match the player was not
  in. Manager-side coverage for criterion 3 can reuse the existing manager ITs if they already
  read a tournament with no squad row for some player.
- How `142-SECURITY.md`'s AR-142-01 row is marked closed (the secure-phase step decides the format).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and roadmap
- `.planning/REQUIREMENTS.md` — VIEW-21, LIC-4
- `.planning/ROADMAP.md` § "Phase 144: Token Tournament Scope & POM Project Info" — success
  criteria 1–5, and the note that `cd backend && mvn -B verify` (Docker) is the proof

### Decisions being reversed or kept
- `.planning/milestones/v6.4-phases/142-tournament-top-performers/142-SECURITY.md` — AR-142-01
  (closed by this phase); AR-142-02..04 stay accepted
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — the 93-02 D-06/D-08/D-09
  comment block and the five handlers

### LIC-4
- `.planning/todos/pending/2026-11-05-make-repo-public-with-license.md` — step 6 (mark done) and
  steps 3–5 (leave open)
- `backend/pom.xml` — the project-info block (`<name>`, `<description>`, `<licenses>` from Phase 139)
- `scripts/__tests__/failsafe-binding.test.sh` — must stay green on the edited POM
- `CLAUDE.md` § "Testing & Verification" — calibration rules (no new guard suites)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `TournamentRepository.findByPlayerSquadMembership(playerId)` — the existing membership JPQL
  (Tournament → Match → MatchSquad). Its join shape is the template for an `exists` check.
- `TournamentService.findOrThrow(id)` — throws `ResponseStatusException(NOT_FOUND, "Tournament not found")`.
  Reuse that exact message for the out-of-scope case (D-01).
- `PlayerViewInterceptor` sets the `resolvedPlayer` request attribute. Every handler already reads it.

### Established Patterns
- Each token handler repeats the `resolvedPlayer == null → 404` defense-in-depth check (WR-02). Keep it.
- `PlayerViewControllerIT` already has per-endpoint URL helpers (lines ~113–129) and a
  `MISSING_TOURNAMENT_ID` not-found group covering all five endpoints. The new out-of-scope tests
  can mirror that group.

### Integration Points
- Manager mirror routes (`/api/players/{playerId}/view/...`, `/api/tournaments/...`) are
  session-gated and must not pick up the new check.
- `frontend/src/features/tournament/TournamentDetailPage.tsx` is the token-side consumer. It already
  has a not-found branch, so no change.

</code_context>

<specifics>
## Specific Ideas

- The effective POM must show `https://github.com/jaimegag/futbold` exactly, not
  `.../futbold/futbold` (inherited path appending).

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within the phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: keyword match only. It is a
  standing gsd-core monitor and out of scope for v6.5.
- `2026-11-05-make-repo-public-with-license.md`: only step 6 belongs to this phase (LIC-4). Steps 3–5
  stay blocked on the GitHub Support purge.
- `2026-11-20-revisit-postgres-18-upgrade.md`: keyword match only. It has its own revisit trigger.

</deferred>

---

*Phase: 144-token-tournament-scope-pom-project-info*
*Context gathered: 2026-11-28*
