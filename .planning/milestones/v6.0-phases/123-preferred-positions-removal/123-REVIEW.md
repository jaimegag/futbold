---
phase: 123-preferred-positions-removal
reviewed: 2026-10-18T04:05:07Z
depth: standard
files_reviewed: 37
files_reviewed_list:
  - backend/src/main/java/com/futbold/player/Player.java
  - backend/src/main/java/com/futbold/player/PlayerDto.java
  - backend/src/main/java/com/futbold/player/PlayerService.java
  - backend/src/main/java/com/futbold/player/Position.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewDto.java
  - backend/src/main/java/com/futbold/playerview/PlayerViewService.java
  - backend/src/main/resources/db/migration/V18__drop_player_positions.sql
  - backend/src/test/java/com/futbold/match/MatchControllerIT.java
  - backend/src/test/java/com/futbold/player/PlayerBuilderDefaultsTest.java
  - backend/src/test/java/com/futbold/player/PlayerControllerIT.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java
  - backend/src/test/java/com/futbold/playerview/PlayerViewDeactivatedResolutionIT.java
  - backend/src/test/java/com/futbold/stats/AggregateStatsControllerIT.java
  - CLAUDE.md
  - docs/DB-MIGRATION.md
  - README.md
  - frontend/src/api/playerView.ts
  - frontend/src/types/player.ts
  - frontend/src/features/roster/PlayerForm.tsx
  - frontend/src/features/roster/PlayerForm.test.tsx
  - frontend/src/features/roster/columns.tsx
  - frontend/src/features/roster/PlayerTable.tsx
  - frontend/src/features/roster/PlayerTable.test.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/player-view/StatsTab.tsx
  - frontend/src/features/player-view/StatsTab.test.tsx
  - frontend/src/features/player-view/MatchHistoryTab.test.tsx
  - frontend/src/features/player-detail/PlayerDetailPage.test.tsx
  - frontend/src/features/player-detail/PlayerPitchView.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/cards/CardsPage.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  - frontend/src/features/tournament/TournamentPage.test.tsx
  - scripts/__tests__/README.md
  - scripts/__tests__/db-migration-fixture.sql
  - scripts/__tests__/db-migration.integration.test.sh
  - scripts/seed-demo.sql
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
status: issues_found
---

# Phase 123: Code Review Report

**Reviewed:** 2026-10-18T04:05:07Z
**Depth:** standard
**Files Reviewed:** 37
**Status:** issues_found

## Summary

Scope: `git diff 138447bd HEAD` over the 37 listed files. The removal itself is clean. Nothing
reads `positions` / `getPositions` / `player_positions` any more in backend main, frontend `src`,
`scripts/` or live docs; the old SQL references left are V1/V7/V14/V16 history and
`V16PositionRewriteMigrationIT`, which pins `target 15`/`16` and so runs before V18. No unused
imports were left behind (`Collectors`/`List` are still used in `PlayerService`,
`PlayerViewService` and `PlayerViewDto`). Spring Boot's Jackson default ignores a stale
`positions` key in a request, and `updatePlayer_ignoresStalePositionsField` proves it. The CI
deploy job ships the backend before the frontend (`ci-cloudrun.yml:216` then `:233`). That order
matters, because the old backend's `@NotEmpty positions` would have rejected every create and
update from the new form. The `db-migration.integration.test.sh` assertion count is checked at
runtime by `verify_own_assertion_count`, so the `56 assertions` figure in the README cannot drift
unnoticed.

The one real problem is operational and sits outside the code. V18 is the repo's first
table-dropping migration, so every logical export taken before it no longer restores through
the import scripts. The scripts truncate the target before the load fails. See WR-01. The other
findings are stale prose and one deploy-window note that can't be fixed in place.

V18 itself is applied in prod and is not proposed for edit. Changing even its comment would
change the Flyway checksum and fail `validate` at the next boot.

## Warnings

### WR-01: Pre-V18 logical exports now fail mid-restore after the target was already truncated

**File:** `backend/src/main/resources/db/migration/V18__drop_player_positions.sql:11` (cause);
`scripts/db-import-local.sh:37-39`, `scripts/db-import-railway.sh:59-61`,
`scripts/db-import-cloudsql.sh:90-92` (where it bites); `docs/DB-MIGRATION.md` (missing warning)

**Issue:** All three importers run `TRUNCATE ... RESTART IDENTITY CASCADE` as one `psql -c`
call, then replay the data-only dump in a second `psql -f` call with `ON_ERROR_STOP=1` and no
`--single-transaction`. Each `COPY` commits as it goes. Every logical export taken before V18
contains a `COPY public.player_positions`. Verified against the newest one on disk,
`local/cloudsql-export-20261004.sql`:

- `COPY public.player_positions` sits at line 2569. Before it come tournaments, matches,
  players, match_events, match_squads, player_access_tokens, player_match_stats and
  player_match_position_minutes.
- `team_standings` (line 2649) and every `pg_catalog.setval(...)` (lines 2657-2713) come after it.

Restoring that file into a V18 schema therefore does the following:

1. Truncates everything.
2. Loads 9 of the 11 remaining tables (import_log, external_matches and the rest).
3. Fails on the missing relation, so `team_standings` stays empty.
4. Leaves every sequence at 1, because the `setval` lines never ran.

The next `INSERT` into players, matches or match_events then hits a primary-key collision, and
the app returns 500s on writes. With `db-import-cloudsql.sh` the target is prod. This is an
accident, not sabotage: the most likely moment to reach for an old logical export is a recovery,
and today every file in `local/` predates V18. Cloud SQL's automated physical backups are
unaffected, because they restore the whole instance including `flyway_schema_history`.
`docs/DB-MIGRATION.md` says nothing about dump/schema compatibility.

**Fix:** The minimum is a prose fix: add a short note to `docs/DB-MIGRATION.md`, under
"Shared" Troubleshooting or next to the TRUNCATE-and-reload description near line 24. Suggested
text:

```markdown
**Exports taken before V18 (Phase 123) contain `player_positions`, which no longer exists.**
Strip that block before importing, or the reload stops after the TRUNCATE has already run and
leaves `team_standings` empty and every sequence at 1:

    sed '/^COPY public\.player_positions /,/^\\\.$/d' old-export.sql > old-export-v18.sql
```

Optional and cheap, if you also want the partial-load window closed for any future schema skew:
pass `--single-transaction` to the `psql -f` call in each importer, so a failed reload rolls
back the load. The TRUNCATE is a separate call and stays committed. Moving the TRUNCATE into the
same transaction is the complete fix, but it touches the prompt-ordering code that the
integration suite pins. Weigh that against the calibration rules before doing it.

## Info

### IN-01: CLAUDE.md "Position badges" rule now describes a code path that no longer exists

**File:** `CLAUDE.md:687`
**Issue:** `- **Position badges:** Must pass selected={field.value.includes(pos)} to show the ring indicator.`
`field.value` was the removed "Main positions" form field. `PlayerForm.tsx` was the only caller
that passed `selected`, and `grep -rn "<PositionBadge" frontend/src` now finds no JSX caller at
all. The only live import from `PositionBadge.tsx` is `POSITION_GROUP`, used by
`PositionBreakdownTable.tsx` and `types/position.test.ts`. A future session would read this as a
standing rule for a component that renders nowhere. This is a cheap prose fix, exempt from the
one-round limit.
**Fix:** Delete the bullet, or reword it to say the file is kept for `POSITION_GROUP` and has no
current renderer, for example: `- **PositionBadge.tsx:** kept for POSITION_GROUP (PositionBreakdownTable); the badge component itself has no renderer since Phase 123.`

### IN-02: StatsTab JSDoc says `data.player` is read in placeholder mode, but StatsTab no longer reads it at all

**File:** `frontend/src/features/player-view/StatsTab.tsx:8-11`
**Issue:** "Only `data.player` is read in this mode" was true while the Preferred Positions block
read `data.player.positions`. Now that the block is gone, `StatsTab` never touches `data.player`.
The comment wrongly tells a reader that `player` matters to this component.
**Fix:** Change it to read: "In this mode none of `data`'s values are rendered —
`appearances`/`goals`/`assists`/`minutesPlayed`/`positionBreakdown` belong to the page's
unfiltered header query, not the selection this message describes."

### IN-03: ActualRoleBadge's design comment still argues against a "preferred" badge that no longer renders

**File:** `frontend/src/features/roster/ActualRoleBadge.tsx:3-5`. This file is not in the
diff, but this phase made the comment stale.
**Issue:** "the outline+color (preferred) vs solid+neutral (actual) opposition is the required
visual distinction". No preferred badge renders anywhere now, so the comment's reason for not
reusing PositionBadge no longer holds. That leaves the next reader unsure whether the separation
is still required.
**Fix:** This is a prose fix. Either drop the sentence, or state the current reason the badge
stays neutral, if one exists. If the separation no longer has a reason, say that it is
historical (D-08 / 70-UI-SPEC) and was kept as-is in Phase 123.

### IN-04: V18's D-05 comment ("dropping it at boot races nothing") was not true for the rollout window. Record the lesson elsewhere.

**File:** `backend/src/main/resources/db/migration/V18__drop_player_positions.sql:5` (do not
edit: applied in prod, checksum-pinned)
**Issue:** Flyway runs while the new Cloud Run revision starts up, before traffic shifts to it.
Until then, the old revision keeps serving with its `@ElementCollection(fetch = EAGER)` mapping
of `player_positions`, so any Player load in that window fails. Separately, any tab that kept the
old frontend bundle open across the deploy reads `row.original.positions.map(...)` (old roster
column) or `data.player.positions.map(...)` (old public StatsTab) from the new API. That throws
a TypeError when TanStack Query refetches on window focus. There is no ErrorBoundary under
`frontend/src`, so the page goes blank until the user reloads. Both effects are transient and
already in the past, since V18 is applied, and the app has one manager user. The comment's
reasoning is still wrong, though, and the next table or field removal will repeat it unless the
lesson lives somewhere editable.
**Fix:** No code change. Optionally extend the CLAUDE.md "Database" bullet that already
describes V18 with one sentence. Suggested wording: "A removal that a running client still
reads should ship as two deploys: stop reading the table or field, and keep emitting it empty,
in one deploy; drop it in the next."

---

_Reviewed: 2026-10-18T04:05:07Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
