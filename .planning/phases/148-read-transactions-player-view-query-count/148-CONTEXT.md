# Phase 148: Read Transactions & Player-View Query Count - Context

**Gathered:** 2026-12-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Read paths declare their read-only transaction in the service that owns them, and the statement count
of the player-view match history is measured and fixed only if it grows with match count. Covers BE-01,
BE-02 and PERF-01 (ROADMAP.md § Phase 148), which are parts 3 and 4 of the backend-hygiene todo. No new
features, no frontend change.

</domain>

<decisions>
## Implementation Decisions

### BE-01 — `StatsService.getStats(matchId)` is not a pure read
Found during discussion: `getStats` (`StatsService.java:37-51`) has a lazy-init branch. When a COMPLETED
match has zero stat rows, it calls `syncStatRowsToSquad` and `recomputeGoalsAssistsFromEvents`, and both
write. Postgres refuses an INSERT inside a read-only transaction, so adding `readOnly = true` on its own
breaks that branch. The todo's claim that the method "only reads" is wrong.

- **D-01:** Measure first, then delete the lazy-init branch. Count the COMPLETED matches that have zero
  `player_match_stats` rows. If the count is zero, delete the branch and annotate `getStats` with
  `@Transactional(readOnly = true)`. Rows are already created on the write paths: squad save calls
  `syncStatRowsToSquad` (`MatchService.java:188`) and event changes call `recomputeGoalsAssistsFromEvents`
  (`MatchService.java:270`). A COMPLETED match with an empty squad returns an empty list before and
  after the change, because the sync would create no rows for it anyway.
- **D-02:** Take the count on prod Cloud SQL with one read-only SELECT, through the access route
  `docs/DB-MIGRATION.md` already documents. Prod is the data that matters. Show the user the exact query
  and get approval before running it. Record the result (count and date) in the SUMMARY.
- **D-03:** If the prod count is non-zero, stop at a `checkpoint:decision` before deleting anything. The
  rows need a one-time backfill first, and the user chooses the method then. A Flyway data migration is
  one-way: it is checksum-pinned and runs on every environment. A one-off script is the alternative.
  — **Reversibility:** one-way — a Flyway backfill migration cannot be removed once applied in prod.
- **D-04:** Add one new regression IT case for `GET /api/matches/{matchId}/stats`. No test calls that
  endpoint today: `AggregateStatsControllerIT` hits `/api/stats`, a different method, so on its own it
  proves nothing about BE-01. The case uses a COMPLETED match with a squad and events and asserts the
  returned rows. This is the single regression test rule 2(b) allows, not a new guard round.
  `AggregateStatsControllerIT` must still pass without edits (success criterion 1). Put the case
  wherever the planner finds it fits best, in an existing IT class or a new `*IT.java`. A new IT class
  changes the "eleven ITs" count in CLAUDE.md, which must then be updated in the same plan.
- **D-05:** The internal callers `saveStats` (line 112) and `resetStatToEventDerived` (line 211) call
  `getStats` by self-invocation, so they stay inside their own writable transactions. No change there.

### BE-02 — `ImportLogService`
- **D-06:** The new `ImportLogService` (in `com.futbold.csvimport`) owns both the query and the DTO
  mapping. It returns `List<ImportLogDto.ImportLogEntry>`, the "vs {opponent} — MMM d" label formatting
  included, under `@Transactional(readOnly = true)`. `ImportLogController.list()` becomes a one-line
  delegate with no `@Transactional`. This is required, not a style choice: `spring.jpa.open-in-view` is
  `false` (`application.yml:11`), so mapping in the controller would touch the lazy `log.getMatch()`
  outside any session.
- **D-07:** One new Mockito unit test, `ImportLogServiceTest`. It covers an entry with a match (label
  text exact, including the em dash) and an entry without one (null label), and checks that every DTO
  field maps through. The row ordering still comes from the repository's derived
  `findAllByOrderByImportedAtDesc`, unchanged. No IT is added for `/api/import-log`.
- **D-08:** Prove "no controller class in `backend/src/main` carries `@Transactional`" with a grep at
  verification time. It is not a committed guard (rule 5).

### PERF-01 — player-view statement count
Read from the code: `findByPlayerIdWithMatch` already join-fetches the match and position minutes, so each
match adds exactly one `findByMatchIdOrderByMinute` call (`PlayerViewService.java:114`). Expect about
2 + N statements.

- **D-09:** Measure with Hibernate statistics in a local run against the dev DB. Turn on
  `generate_statistics` with a one-shot env or command-line override that is never committed. Call
  `GET /api/players/{id}/view/matches` for two real players, one with few matches and one with many, and
  read the statement count from the log. Record both counts, with each player's match count, in the
  SUMMARY. Use player ids only in the record, never names (v6.2 privacy rewrite).
- **D-10:** Any per-match growth counts as material. If the many-match player issues roughly one more
  statement per extra match, apply the fix. Expected outcome: the fix ships.
- **D-11:** The fix is one repository query on `e.match.id IN :matchIds`. Keep the same
  `LEFT JOIN FETCH`es and the ordering `minute ASC NULLS LAST, id ASC`, group the events by match id in
  memory, and leave `isPlayerInvolved` filtering unchanged. A player with no matches must not run an
  empty `IN ()`: skip the query. `PlayerViewControllerIT` passes unchanged. Re-measure after the fix
  with the same two players and record the before and after counts.
- **D-12:** No statement-count assertion stays in the suite. The numbers are recorded only. A permanent
  count check would be a new guard (rules 1 and 5), and a regression here is a performance wobble for
  one user, not a defect.

### Claude's Discretion
- The plan split: for example one plan for BE-01 and BE-02 and one for PERF-01, or a single plan.
- The IT placement for D-04, and the fixture shape.
- The name of the new `MatchEventRepository` method.

### Folded Todos
- **`.planning/todos/pending/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md`**
  (backend hygiene, parts 1–4). Parts 1 and 2 shipped in Phases 146 and 147. This phase delivers part 3
  (transaction placement) and part 4 (player-view N+1). The todo is tagged `resolves_phase: 148` and
  moves to `completed/` when this phase closes. Note: that phase goes through `/gsd-verify-work`, so
  close it by hand per CLAUDE.md § "Phase completion". Correction to the todo's part 3: it says
  `getStats` "only reads". It does not (see D-01).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` § "Phase 148" — goal and the four success criteria
- `.planning/REQUIREMENTS.md` — BE-01, BE-02, PERF-01, plus Out of Scope (bulk write paths' per-row
  queries are excluded)
- `.planning/todos/pending/2026-12-09-bind-backend-config-to-configurationproperties-and-add-the-m.md` —
  parts 3 and 4 (origin, suggested fix shape)

### Code
- `backend/src/main/java/com/futbold/stats/StatsService.java` — `getStats` lazy-init branch (37-51),
  `recomputeGoalsAssistsFromEvents` (117), `syncStatRowsToSquad` (158)
- `backend/src/main/java/com/futbold/stats/StatsController.java` — `GET /api/matches/{matchId}/stats`
- `backend/src/main/java/com/futbold/match/MatchService.java` — write-path sync calls (188, 270)
- `backend/src/main/java/com/futbold/csvimport/ImportLogController.java` — the controller-level transaction to remove
- `backend/src/main/java/com/futbold/playerview/PlayerViewService.java` — `getMatchHistory` loop (114)
- `backend/src/main/java/com/futbold/match/MatchEventRepository.java` — existing per-match query to mirror
- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` — `findByPlayerIdWithMatch` (join-fetches)

### Tests (regression nets)
- `backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java` — must pass unedited
- `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java` — must pass unedited

### Ops
- `docs/DB-MIGRATION.md` — the Cloud SQL access route for the D-02 prod read
- `CLAUDE.md` § "Testing & Verification" — `./mvnw -B test` / `./mvnw -B verify`, the calibration rules,
  and the IT list to update if a new IT class is added

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `MatchEventRepository.findByMatchIdOrderByMinute`: its JPQL (fetch joins and ordering) is the
  template for the IN-list variant.
- Lombok `@RequiredArgsConstructor` services and constructor injection: the shape `ImportLogService`
  follows.

### Established Patterns
- The canonical CRUD pattern is Entity → Repository → Service → Controller. Controllers hold no
  transactions; `ImportLogController` is the only exception today.
- Every other read in `StatsService` is already `@Transactional(readOnly = true)`.
- `spring.jpa.open-in-view: false`, so lazy associations must be touched inside the service transaction.

### Integration Points
- `ImportLogController` → new `ImportLogService` → `ImportLogRepository`.
- `PlayerViewService.getMatchHistory` serves both `/api/player/{token}/matches` and
  `/api/players/{playerId}/view/matches`. One fix covers both.

</code_context>

<specifics>
## Specific Ideas

- Before any prod contact, show the exact read-only SQL for D-02 and wait for approval (memory: probe
  read-only, confirm prod commands).
- Never commit the Hibernate statistics switch. Use a one-shot override only.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — a keyword-only match; a gsd-core
  monitor, unrelated.
- `2026-11-05-make-repo-public-with-license.md` — a keyword-only match; blocked on the GitHub Support purge.
- `2026-11-20-revisit-postgres-18-upgrade.md` — a keyword-only match; no trigger has fired.

</deferred>

---

*Phase: 148-read-transactions-player-view-query-count*
*Context gathered: 2026-12-14*
