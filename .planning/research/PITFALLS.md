# Pitfalls Research

**Domain:** v4.0 Product Redesign — Roster, Positions & Match View (roster + match-view redesigns, preferred/actual position labels, 7v7→9v9, README screenshot refresh, DB-migration ephemeral-Postgres integration test) added to an existing Spring Boot 3 + React 19 + Postgres 16 app (69 phases shipped, v0.1–v3.6)
**Researched:** 2026-07-18
**Confidence:** HIGH — every pitfall below is grounded in the actual current codebase (file/line citations), not generic domain knowledge

## Critical Pitfalls

### Pitfall 1: The position set is hardcoded in four independent places — extending it for 9v9 in only some of them

**What goes wrong:**
"Add 9v9 positions" sounds like a one-line enum change, but the position vocabulary is currently duplicated across **four unsynchronized locations**:
1. Backend `Position` enum — `backend/src/main/java/com/futbold/player/Position.java`: `GK, CB, LB, RB, CDM, CM, CAM, LM, RM, ST`
2. Frontend type — `frontend/src/types/player.ts:1`: `export const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'ST'] as const;`
3. A **second, independent copy** of the same literal array inside `frontend/src/features/roster/PlayerForm.tsx:18` (not imported from `types/player.ts` — copy-pasted)
4. `frontend/src/features/roster/PositionBadge.tsx:3-8` — a `POSITION_GROUP` map from position code → visual group (`gk`/`def`/`mid`/`fwd`), with `const group = POSITION_GROUP[position] ?? 'mid'` (line 19)

Add a 9v9-only code (e.g. `LWB`, `RWB`, `SW`, `CF`) to the backend enum and the Zod-validated create/edit form without updating all four, and you get: the manager can save a position the frontend dropdown never offers (via CSV import, see Pitfall 2 below); or the frontend offers a position the backend `@Enumerated(EnumType.STRING)` field rejects with a raw 500 (`IllegalArgumentException: No enum constant Position.LWB`); or the badge silently renders a new position as `mid` (green) — a visually wrong classification nobody notices because it doesn't error.

**Why it happens:** The position list was small (10 values) and stable for 65 phases, so nobody built a single source of truth — every consumer needing "the list" just wrote it inline. There's also no CHECK constraint on `player_positions.position` or `player_match_position_minutes.position` (both plain `VARCHAR(10)`, see `V1__create_schema.sql:11-15,64-69`) — the enum is the *only* validation, and only on the `players.positions` write path, not on match-derived position minutes (which store free strings already, see Pitfall 2).

**How to avoid:**
- Before writing any 9v9 code, grep for the existing literal `['GK', 'CB', 'LB', ...]` array and the `Position.java` enum, and collapse `PlayerForm.tsx`'s duplicate into an import from `types/player.ts`.
- Add new position codes to `Position.java` **and** `types/player.ts` **and** `POSITION_GROUP` in the same commit; write a test that asserts the three lists are set-equal (a cheap unit test catches drift permanently, mirroring the DX-01 `queryKeys` factory precedent from Phase 60 that killed the same drift class for cache keys).
- Change `PositionBadge`'s fallback from silent `?? 'mid'` to an explicit "unmapped position" visual (or fail a test) so a forgotten mapping is loud, not a quiet miscoloring.

**Warning signs:** A position code appears in the DB (`player_positions` or `player_match_position_minutes`) that isn't in `Position.java`; `PositionBadge` renders green (`mid`) for a position nobody categorized as midfield; the add/edit player form's checkbox list is missing a code the roster grid or trading card displays.

**Phase to address:** The position-system-rework phase (first phase of the milestone) — before roster redesign or match-view work touches position rendering.

---

### Pitfall 2: `Player.positions` is a strict Java enum (`@Enumerated(EnumType.STRING)`) but CSV-imported/derived position minutes are free strings — a 9v9 SubTime export can silently desync the two

**What goes wrong:**
`Player.java:24-28` maps *preferred* positions through `Set<Position>` with `@Enumerated(EnumType.STRING)` — any string not in the enum throws at the JPA layer. But `PlayerMatchPositionMinute.java:19` (`player_match_position_minutes.position`) and `CsvParser.java`'s `PositionMinuteRaw(String position, int minutes)` (line 36) both store **raw strings pulled straight from the SubTime CSV header row** (`CsvParser.java:128-135`, "Extract positions from canonical header"), with zero validation against the `Position` enum. This is actually a *feature* today (CSV headers can say anything, e.g. `LW`/`RW` before the V7 rename), but it means: once the team plays 9v9, SubTime will likely start exporting position codes for the *actual* on-pitch role (e.g. `LWB`, `SW`, `CF`) that never need to touch the strict enum — while the *preferred*-position picker (which does use the enum) needs those same codes added deliberately. If the two lists drift, "actual role" derived from `player_match_position_minutes` can show a position code that the "preferred positions" UI has no badge/color mapping for at all (falls into Pitfall 1's `?? 'mid'` trap) or that a manager can never select as a preferred position.

**Why it happens:** The two tables were designed around different constraints (preferred = curated small set on a controlled form; actual = whatever SubTime's CSV says) and nobody has needed them to share a vocabulary contract until this milestone's "preferred vs actual" comparison feature.

**How to avoid:** Decide and document a **single canonical position vocabulary** that both preferred-position selection and CSV-derived actual-position values map into (this is exactly what V7's `LW→LM`/`RW→RM` migration did for the old set — the same normalization pattern applies to any new 9v9 codes SubTime exports under a different spelling than the app's enum). Add a V13 migration seam for renames if the manager's SubTime export uses different position names than the app's chosen 9v9 codes.

**Warning signs:** A player's "actual position" chip on the redesigned roster/card shows a position code with no color/group mapping; a CSV import log shows position minutes recorded for a position no player has as a preferred position.

**Phase to address:** Position-system-rework phase — specifically the "expand position set for 9v9" task, in the same pass as Pitfall 1.

---

### Pitfall 3: Deriving "actual position" from `player_match_position_minutes` without guarding zero-minute players and independent-rounding drift

**What goes wrong:**
Two existing components already compute "% of minutes at position X" from this exact table and already had to solve division-by-zero:
- `frontend/src/features/player-view/PositionBars.tsx:19-20`: `const pct = totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0;` and `const opacity = maxMinutes > 0 ? 0.10 + (minutes / maxMinutes) * 0.80 : 0.10;`
- `frontend/src/features/stats/PositionBreakdownTable.tsx:43,46`: `pctByPos[pm.position] = totalMins > 0 ? (pm.minutes / totalMins) * 100 : 0;` and `const maxPct = Math.max(0, ...Object.values(pctByPos));`

Any new "derive a single actual-position label" logic for the roster/card redesign that doesn't copy this `totalMins > 0 ? ... : 0` guard will divide by zero (`NaN%`) for a player with zero recorded minutes (a brand-new player, or one who has appeared in matches with no position-minute breakdown recorded — e.g. manually-entered `player_match_stats` rows never got a `player_match_position_minutes` row). Separately, `PositionBreakdownTable.tsx:64` independently rounds each position's percentage with `.toFixed(0)` per cell — the existing code already has percentages that don't sum to 100 across a row (e.g. 33% + 31% + 23% + 7% + 5% + 0% = 99%, visible in the current `player-card.png` screenshot: GK 0%, LB 5%, RB 23%, CM 33%, LM 0%, RM 31%, ST 7% = 99%). A new "actual position" feature that picks "the position with the highest %" is safe from this (argmax is rounding-independent), but any UI that *displays* the full breakdown will inherit the same non-100 sum unless it's explicitly documented as expected/cosmetic.

**Why it happens:** Percentages are computed per-position independently rather than via largest-remainder allocation; this is a known, already-accepted tradeoff in the shipped code (not a bug to fix retroactively) but a new consumer of the same data needs to either reuse the same tolerance or explicitly avoid summing rounded values.

**How to avoid:** For "derive single actual role," pick the position with `Math.max(minutes)` (or `Math.max(pct)`) — ties should default to a deterministic tiebreak (e.g. first by minutes then alphabetical by position code) so re-renders are stable. For zero-minute players (no `player_match_position_minutes` rows at all, or all zero), render an explicit "No match data yet" state — do not default to showing a preferred position mislabeled as "actual," and do not show `0%`/`NaN` as if it were a real derived value (mirrors the existing `/cards` convention: "zero-data players render as a distinct empty-state card," Phase 52, CARD-01).
- Reuse the existing StatsService/`PlayerPositionBreakdown` aggregation (already backing `/stats` and the player detail page) rather than writing a third position-aggregation query — one source of truth for "minutes per position" avoids yet another drift vector.

**Warning signs:** A player card shows `NaN%` or a `–` for actual position; two renders of the same player show a different "actual" position due to non-deterministic ties; QA sees percentages that visibly don't sum to 100 in a place where the design implies they should.

**Phase to address:** Position-system-rework phase (derivation logic), verified again during the roster redesign phase (display).

---

### Pitfall 4: Roster grid redesign drops `row.index`-based avatar coloring and loses the sort the current `PlayerTable` already has

**What goes wrong:**
`PlayerAvatar` (`frontend/src/features/roster/PlayerAvatar.tsx:21,25`) takes a generic `index` prop and colors via `PALETTE[index % PALETTE.length]`; today's only caller, `columns.tsx:22`, passes `index={row.index}` — a TanStack Table row index. **A card-grid redesign has no `row.index`.** If the redesign copies the existing `PlayerAvatar` call without changing the prop source, `row.index` won't exist in scope and either won't compile, or (worse) someone improvises with `array.indexOf(player)` / re-derives an index from array position that reshuffles on filter/sort — reintroducing exactly the instability CLAUDE.md's "index-based, not name-hash" rule exists to prevent. The correct fix already has precedent in this codebase: `PlayerTradingCard` (used on `/cards`, which *is* a card grid) uses `player.id % PALETTE.length` specifically because it has no table row (documented in CLAUDE.md's "Avatar colors (non-table contexts)" rule and the Key Decision log at v1.6: `"player.id % PALETTE.length" for photo fallback color on trading card`).

Separately, today's `PlayerTable.tsx:27-29,50` ships a default sort (`jerseyNumber` ascending) plus clickable, keyboard-operable `SortableHeader`s (Phase 58, A11Y-01) across every column, and dims inactive players inline (`opacity-60 bg-muted/30`, `PlayerTable.tsx:60`) rather than filtering them out. A "redesign as a card grid" that doesn't consciously re-implement sort/filter and the active/inactive visual distinction is a **silent regression**: roster management still works, but a manager sorting by position or jersey number, or telling active from deactivated players at a glance, loses a capability without any error or failing test to catch it (RTL tests exercise the table structure that no longer exists — see Pitfall 5).

**How to avoid:** In the roster redesign plan, explicitly carry over: (1) `player.id % PALETTE.length` for grid-card avatars (not `row.index`, not name-hash, not `array.indexOf`); (2) an equivalent sort/filter control (even a simple dropdown) so jersey-number/position sorting isn't lost; (3) a distinct "deactivated" visual treatment on grid cards, following the same pattern `/cards` already uses for its own "Deactivated" badge (Phase 52, CARD-01) rather than inventing a new convention.

**Warning signs:** New roster cards all render the same avatar color (index collapsed to a constant), or colors visibly shuffle when the list re-sorts/filters; there's no way to sort the new roster view by jersey number or position; a deactivated player is indistinguishable from an active one on the grid.

**Phase to address:** Roster redesign phase (sketch-first design-exploration) — call out avatar-index source and sort/filter parity explicitly in the plan's success criteria.

---

### Pitfall 5: Roster redesign breaks `PlayerTable.test.tsx` / `columns.tsx` tests silently — and the CLAUDE.md frontend gate is manual, not CI-enforced on this repo

**What goes wrong:**
This is the codebase's own documented failure mode (CLAUDE.md, "Testing & Verification"): GSD's automatic post-merge test gate **does not run on this monorepo** (no root `package.json`/`Makefile` to sniff, and the gate's `timeout`-wrapped command fails on this macOS box). The only enforcement is the manual CLAUDE.md rule requiring `npm run lint && npm run test && npm run build` for any phase touching `frontend/`. A roster-grid rewrite will obsolete or need rewriting of `PlayerTable.test.tsx` and `PlayerTable.tsx`/`columns.tsx` themselves; a match-view rewrite will do the same to structural assertions inside `MatchTable.test.tsx` / any `MatchDetailPage` tests. If an executor or reviewer skips the explicit `npm run test` step (easy to do when "the phase felt done" after a visual check in the browser), a stale test asserting on removed DOM structure (a `<table>` that no longer exists) will sit red in the working tree and only surface in CI on push — the exact failure class CLAUDE.md calls out as having happened once already (Phase 44 queryKey/`PlayerTradingCard.test.tsx`).

**Why it happens:** Visual/structural redesigns are the highest-risk category for this exact gap because they change component shape (table → grid, stacked header → centered-score header) in ways unit/RTL tests assert on directly (`getByRole('table')`, column header text, etc.) — more so than a typical CRUD or copy-only change.

**How to avoid:** Every plan/phase in this milestone that touches `frontend/` (roster redesign, match-view redesign, and any position-badge changes) must run `cd frontend && npm run lint && npm run test && npm run build` as an explicit verification step before being marked complete — not "the dev server looked right." Update or replace the specific tests whose DOM assertions are structurally invalidated by the redesign (e.g. `PlayerTable.test.tsx` if the table becomes a grid) in the same commit as the redesign, not as follow-up cleanup.

**Warning signs:** `npm run test` wasn't run and reported in the phase's verification artifact; a test file references a component/selector that no longer exists in the redesigned tree; CI is the first place a frontend regression is caught (per the CLAUDE.md incident history, this already happened once).

**Phase to address:** Both the roster redesign and match-view redesign phases — bake the full `lint && test && build` run into each phase's explicit verification gate, not just the milestone-level audit.

---

### Pitfall 6: Match-view redesign relocates "status" out of the top area but the field still needs to drive `MatchForm`/`useUpdateStatus` — moving markup without moving the wiring

**What goes wrong:**
The current `MatchDetailPage.tsx` keeps score and status logically merged in one "Result" section (a deliberate Phase 21 decision: *"Score and Status sections merged into single inline Result section — no duplicate fields,"* MATCH-03) with `flex-wrap` explicitly chosen so the inline layout survives narrow screens (*"Score + Status shown inline (side by side) in Result section... flex-wrap handles narrow screens,"* v2.1 Key Decision). The v4.0 goal is to relocate status **out of the prominent top area** while explicitly keeping the underlying data/feature (`PROJECT.md`: "relocate the rarely-used status out of the top area (keep the data/feature)"). The risk is a redesign that moves the `<Select>` + "Update status" button markup to a new location in the JSX tree without re-verifying: (a) the `selectedStatus` state / `useUpdateStatus` mutation / query invalidation (`MatchDetailPage.tsx:173-183`) still wires correctly from the new location; (b) the score form's `showPenalty` gating (`isCupKnockout && watchedGoalsFor === watchedGoalsAgainst`, line 134-137) doesn't implicitly depend on visual proximity to status that the relocation breaks; (c) a manager who previously glanced at "Status: COMPLETED" at the top to confirm a match was finalized now has no equivalent glance-affordance and doesn't realize a match is still `SCHEDULED`.

**Why it happens:** "Relocate a field" reads as a pure layout change, but this field has business logic (penalty-reveal gating, squad-lock gating — `MatchDetailPage`'s "Squad is locked for this completed match" banner keys off match status too, visible in `match-view.png`) coupled to it elsewhere on the same page. Moving the *display* without checking every other place on the page that reads or reacts to status risks a silent functional gap, not just a cosmetic one.

**How to avoid:** Grep the page for every read of `match.status` / `selectedStatus` before moving markup (squad-lock banner, penalty-reveal gate, any badge elsewhere) and confirm each still functions post-relocation. Since status is "rarely used" per the milestone's own framing, consider a compact always-visible indicator (e.g. a small badge near the score, not just buried in a collapsed section) so a `SCHEDULED`/`CANCELLED` match is still recognizable without opening an extra affordance.

**Warning signs:** A completed match's squad-lock banner or penalty entry stops appearing/disappearing correctly after the redesign; UAT reveals a manager can no longer tell an unplayed match from a completed one without extra clicks.

**Phase to address:** Match-view redesign phase — call out "status" as a cross-cutting field, not a self-contained UI element, in the plan.

---

### Pitfall 7: Centered-score header with side-by-side team names has no responsive precedent in this codebase yet — don't assume `flex-wrap` alone solves it

**What goes wrong:**
Every prior mobile-responsiveness decision in this app (Phase 23, MOB-01–08) was solved with `overflow-x-auto` on *tables*, full-width Selects, and a hamburger nav — none of which apply to a **centered score + two team names side-by-side** layout, which is a new visual pattern for this app. A naive `flex` row of `[Team A] [6 – 1] [Team B]` will overflow or wrap awkwardly on a narrow phone screen once team/opponent names are long (the real opponent name in the existing `match-view.png` screenshot, "Philadelphia Surf Azzuri Rosso," is already 27 characters — a realistic worst case, not a hypothetical one). `home_away`/opponent text has no length cap in the schema (`matches.opponent VARCHAR(200)`), so the layout must handle long names by design, not by hoping test data stays short.

**How to avoid:** Design and test the centered-score header against the actual longest real opponent name already in the data (or a synthetic long-name fixture) at the smallest supported viewport (the app's existing mobile breakpoint is `md:` i.e. <768px, per CLAUDE.md/Key Decisions — "Only md: breakpoint in AppNav and page containers"). Prefer truncation/ellipsis or a stacked-on-mobile fallback (team names above/below the score on narrow screens, side-by-side only at `md:`+) over relying on `flex-wrap` to gracefully degrade a 3-column centered layout, since `flex-wrap` reflows into a new row order that reads badly for "Team A — Score — Team B" semantics (score would end up isolated or between fragments of team names).

**Warning signs:** UAT on an actual phone (not just browser dev-tools resize) shows opponent name text overlapping or pushing the score off-center; a long opponent/team name breaks the centered layout in a way short test fixtures never revealed.

**Phase to address:** Match-view redesign phase — include a long-name fixture and a real mobile-device (or accurate device-emulation) check in its verification, not just desktop-width review.

---

### Pitfall 8: README screenshot refresh recreates the existing real-name/real-team exposure instead of fixing it

**What goes wrong:**
The current `docs/images/roster.png` and `docs/images/match-view.png` (verified by direct inspection) show the **actual production team name** ("Riverbend FC" — a real youth team, implying real minors) alongside a full roster of real-looking full names and jersey numbers (Silas Orwin, Dorian Wells, Adrian Vale, Felix Amory, Quentin Sterling, Nico Brandt, Rowan Pike, Ambrose Fairley, Jasper Quinn, Otto Lindqvist, Caspian Reeve, Owen Marsh) and a real-looking opponent/tournament name ("Philadelphia Surf Azzuri Rosso," "EDP Spring Classic 2026"). By contrast, `docs/images/player-card.png` **already uses a placeholder** ("Johnny Smith," #31, initials-only avatar, no photo) — proving the team already has a working anonymization convention for at least one screenshot, just not applied consistently. A screenshot refresh that simply re-captures the *redesigned* roster/match-view pages against the same live/seed data will **repeat the existing PII exposure** in a public GitHub README, now with sharper, more detailed visuals (higher information density from the redesign could expose more per-child data, e.g. more visible position/stat data per row).

**Why it happens:** Screenshots are typically captured by taking whatever's on screen during manual testing, which is naturally the manager's live/demo roster — the anonymization step is easy to forget unless it's an explicit checklist item, and the milestone's own framing ("including an anonymous player card in the newest design") already signals awareness for the *card* but doesn't explicitly extend the same requirement to the roster grid or match-view screenshots.

**How to avoid:** Treat "anonymize before screenshotting" as a checklist item for **every** screenshot in the refresh, not just the player card — either seed a throwaway demo roster with clearly fake names (following the existing `player-card.png` "Johnny Smith" pattern) before capturing, or blur/redact names and the real team name in post-processing. Do not reuse the current live roster/match data as the visual source for any refreshed screenshot.

**Warning signs:** A refreshed screenshot still shows a real full name, a real jersey number tied to a real name, or the actual configured `VITE_TEAM_NAME`; review of the diff shows the *same* data appearing in the new screenshots as the old ones (a sign the capture source wasn't changed, only the UI).

**Phase to address:** README screenshot refresh phase — add an explicit "anonymized/synthetic data only" gate to the phase's verification, covering all screenshots, not only the card.

---

### Pitfall 9: Oversized, unoptimized screenshot PNGs bloat the repo on every refresh

**What goes wrong:**
The four existing product screenshots already total **~1.46 MB** (`roster.png` 500 KB, `global-stats.png` 353 KB, `match-view.png` 346 KB, `player-card.png` 265 KB — measured directly), and `docs/images/` as a whole is 2.2 MB including the three architecture diagrams. A refresh that captures new full-resolution PNGs (the existing ones are captured at ~2700×1700+ px, i.e. Retina/2x screenshots, not compressed for web) at the same fidelity, on top of the old files remaining in git history, keeps compounding repo size on every future redesign — and this milestone alone touches at least two of the four screenshots (roster, match-view), so it's the second time these particular images churn.

**How to avoid:** Capture at a reasonable web resolution (not raw Retina 2x) or run new screenshots through a PNG optimizer (`pngquant`/`oxipng`) before committing — aim to keep each screenshot in the same rough size band as the existing ones (250–500 KB) rather than growing it. Since old screenshot blobs stay in git history regardless (rewriting history isn't warranted for this), at minimum don't make the *new* files larger than the ones they replace.

**Warning signs:** A newly captured screenshot is noticeably larger (in KB) than the one it replaces without a corresponding increase in visual complexity; `git diff --stat` on the phase shows a large binary delta for `docs/images/`.

**Phase to address:** README screenshot refresh phase — add a file-size sanity check to its verification (compare new vs. old file sizes).

---

### Pitfall 10: The DB-migration integration test points a destructive `TRUNCATE ... CASCADE` at a real database because an env var wasn't overridden

**What goes wrong:**
`scripts/db-import-local.sh` defaults `LOCAL_DATABASE_URL` to `postgresql://futbold:futbold@localhost:5432/futbold` when unset (`db-import-local.sh:6`) — which is **the same connection string a developer's real local dev Postgres uses** (per CLAUDE.md: "Local dev credentials match `docker-compose.yml`"). An integration test that spins up an ephemeral Postgres container but forgets to export a distinct `LOCAL_DATABASE_URL` pointing at *that* container's port (not 5432, or a different host) will silently run the test against the developer's real local `futbold` database — and both `db-import-local.sh:37` and the prod scripts (`db-import-cloudsql.sh:69`, `db-import-railway.sh`) run `TRUNCATE ${TABLES} RESTART IDENTITY CASCADE` unconditionally once past the confirmation gate. This is precisely the scenario the whole feature exists to test safely, so getting the test harness's own target wrong defeats the purpose and destroys real local data.

**Why it happens:** The scripts are deliberately designed to "just work" with zero config for the common case (local dev on port 5432) — exactly the convenience that makes it easy to forget to override the URL/port when standing up a second, ephemeral instance for testing.

**How to avoid:** Run the ephemeral test Postgres on a **non-default port** (e.g. 55432) so the default URL literal can never accidentally resolve to it or to a real dev DB — never reuse port 5432 for the ephemeral container even transiently. Always explicitly export `LOCAL_DATABASE_URL` (and never rely on the script's built-in default) inside the test harness, and assert the container is a fresh, never-migrated Postgres before running any import against it (e.g. check `flyway_schema_history` is absent/empty pre-test) as a guard against accidentally targeting an already-populated instance. Never point the *production* scripts (`db-import-cloudsql.sh`, `db-import-railway.sh`) at anything in this test — start with `db-import-local.sh` only, exactly as the existing deferred-todo sketch (`.planning/todos/pending/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md`) recommends, since it has no proxy/ADC/prod-credential path to accidentally trigger.

**Warning signs:** The test harness doesn't print/log the resolved `DISPLAY_TARGET` (the script already does this at `db-import-local.sh:24,28` — the test should capture and assert on it) before running; a developer's local roster/match data unexpectedly disappears after running the test suite.

**Phase to address:** DB-migration integration test phase — first task should be "provision the ephemeral container on a non-default port and assert the target before any TRUNCATE runs."

---

### Pitfall 11: The type-to-confirm / y-N interactive prompts block automated test execution — and CI Docker availability isn't verified

**What goes wrong:**
Both `read -r -p "Continue? [y/N]: "` (present in all three import scripts) and the prod-only second prompt `read -r -p "Database name: "` (`db-import-cloudsql.sh:61`, `db-import-railway.sh`, added in Phase 67 as the "type-to-confirm" guard, OPS-09) block on interactive stdin. An automated test invoking these scripts directly will hang (or, in a non-TTY CI context, `read` may return empty/EOF immediately, which is `!= "y"`/`!= "Y"` — the script **aborts**, not fails loudly, so a naive test might misread "the script exited 1" as "the guard is working" when it actually never got the chance to try). The confirm-name step doesn't even exist in `db-import-local.sh` (only plain y/N) — good, since that's the script the test should target — but the y/N prompt still needs to be fed. Separately, Docker availability in CI is not free: the repo's Testcontainers backend ITs already require Docker (and pinned `docker-java.properties` API version 1.40 to work around a Docker Engine/API negotiation failure encountered previously) — an ephemeral-Postgres bash test needs the same Docker-availability assumption verified for whichever CI job runs it, and should be **skippable when Docker is absent**, mirroring the pattern the deferred todo explicitly calls out ("mirror the Testcontainers `disabledWithoutDocker` pattern").

**How to avoid:** Feed the confirmation deterministically rather than trying to bypass it — pipe the expected answers via stdin (`printf 'y\n' | bash db-import-local.sh fixture.sql`) so the *actual* guard code path executes and is exercised, not skipped. Treat "the wrong answer aborts before TRUNCATE" as a test case in its own right (pipe an empty string or `n` and assert the target DB is untouched — e.g. assert the row count is unchanged), not just a happy-path test. Add an explicit Docker-availability check at the top of the new test (or the CI job invoking it) that skips (not fails) when Docker is unavailable, consistent with how the backend Testcontainers ITs behave, and confirm the CI runner (`ubuntu-latest` on GitHub Actions, per `ci-railway.yml`/`ci-cloudrun.yml`) actually has Docker preinstalled and running before assuming it "just works" there.

**Warning signs:** The test hangs in CI with no output (blocked on `read`); the test reports "pass" but the underlying TRUNCATE/import never actually ran (false positive from an aborted script); the test fails only in CI, never locally, because Docker wasn't available/started on the runner.

**Phase to address:** DB-migration integration test phase — the harness's very first working test should be "feed y/N via stdin and confirm the guard actually executes the destructive path against the *test* target," proven by a before/after row-count assertion, before any idempotency or cross-target export/import testing is layered on top.

---

### Pitfall 12: Testing plumbing (exit codes, file-exists guards) instead of the actual migration outcome

**What goes wrong:**
The existing DB-free test, `scripts/__tests__/db-import-local.test.sh`, already only exercises pre-DB guard paths — missing-arg exit code, nonexistent-file exit code, and a `grep`-based assertion that the default URL literal is present in the script text (`db-import-local.test.sh:46-78`). This is good, cheap coverage, but by construction it **never connects to a database or checks a single row**. The Phase 67 UAT note that spawned this milestone's DB-migration item makes the same point explicitly: a "DB-free guard test" for the prod scripts was *considered and declined* because "it would test plumbing, not the migration, so it adds little value" (`.planning/todos/pending/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md:25-26`). The risk for this milestone's new integration test is building something that *looks* like real coverage (spins up Docker, runs the script) but still only asserts exit codes and doesn't verify the exported data actually round-tripped correctly — e.g. asserting `pg_dump`/`psql` returned 0, without querying the target DB afterward for expected row counts/content.

**How to avoid:** Follow the todo's own sketch precisely: seed a small, known fixture across a couple of app tables in the source ephemeral DB, export, import into a second (or truncated-and-reloaded same) target, then **query the target and assert specific row counts and specific field values** — not just "the import command exited 0." Additionally test idempotency (run the import a second time, assert the end state is identical, not doubled) and the guard-abort case (wrong typed name aborts *before* any TRUNCATE — assert via an unchanged row count, not just an exit code).

**Warning signs:** The new integration test's assertions are all about process exit codes / stdout text, with no query against the actual database state after the script runs; the test would still pass if the importer silently imported zero rows.

**Phase to address:** DB-migration integration test phase — make "assert actual restored row/field data" a named acceptance criterion in the plan, not an implementation detail left to the executor's judgment.

---

### Pitfall 13: The confirm-guard duplication across two prod scripts drifts if only one is fixed/tested

**What goes wrong:**
The type-to-confirm guard (parse `TARGET_DB` from the connection URL, prompt, compare) is **independently duplicated** in `db-import-cloudsql.sh` and `db-import-railway.sh` (same `sed` pattern, same prompt text, written separately in Phase 67). If the integration test (or a future bugfix) only exercises/patches the guard in one script, the other can silently diverge (e.g. a URL-parsing edge case fixed in one, not the other) — the exact drift class this codebase has hit before with duplicated position lists (Pitfall 1) and duplicated cache keys (pre-DX-01).

**How to avoid:** The deferred todo already flags this ("consider extracting it into a sourced helper, `scripts/lib/confirm-target.sh`, so the guard is defined and tested once") — if the integration-test phase has any bandwidth beyond the local-import test, extracting the shared guard into one sourced function and unit-testing *that* once (independent of which script calls it) is higher leverage than testing each call site separately, and removes the drift risk permanently rather than just observing it.

**Warning signs:** A guard-related fix lands in `db-import-cloudsql.sh` but the corresponding line in `db-import-railway.sh` is untouched in the same diff.

**Phase to address:** DB-migration integration test phase, as a stretch/nice-to-have — not required for the milestone's core acceptance criteria, but flag it in the plan so it's a conscious deferral rather than an oversight.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|-----------------|------------------|
| Adding 9v9 position codes only to `Position.java` without collapsing the 4 duplicated lists (Pitfall 1) | Faster to ship this milestone | Next position change (5th duplication point) repeats the same drift risk | Never — collapse to one source of truth as part of this milestone's work, not deferred again |
| Testing the DB-migration scripts only against `db-import-local.sh`, deferring `db-import-cloudsql.sh`/`db-import-railway.sh` integration coverage | Avoids needing Cloud SQL proxy/ADC or Railway creds in CI | Prod-target scripts (the actually destructive ones against real data) remain integration-untested indefinitely | Acceptable for this milestone (matches the deferred todo's own recommendation) — track prod-script integration coverage as a future todo, don't silently drop it |
| Capturing README screenshots against a "clean enough" anonymized dataset without a repeatable seed script | Faster one-off capture | Every future screenshot refresh re-does manual anonymization from scratch, risking a repeat of Pitfall 8 | Acceptable if the manual process is at least documented (which data to fake) so the next refresh doesn't start from zero |
| Leaving `PositionBreakdownTable`'s per-cell independent rounding (percentages not summing to 100) as-is rather than switching to largest-remainder allocation | No behavior change, zero risk | A new "actual position" feature built on the same table needs to consciously avoid summing rounded values, or inherits the same cosmetic drift | Acceptable — it's cosmetic and already shipped; just don't build new logic that assumes the sum is 100 |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|-----------------|-------------------|
| SubTime CSV import → `Position` enum | Assuming SubTime's 9v9 export uses the exact same codes the app's `Position` enum will use | Confirm SubTime's actual 9v9 header text before finalizing the app's 9v9 code names; add a V13-style rename migration (mirrors V7's `LW→LM`) if they differ |
| Ephemeral Postgres (test) vs. local dev Postgres (both via `LOCAL_DATABASE_URL`) | Reusing the default port/URL for the test container | Run the ephemeral container on a distinct, non-5432 port; always export an explicit `LOCAL_DATABASE_URL` in the test, never rely on the script default |
| GitHub Actions runners (`ubuntu-latest`) vs. local Docker Desktop | Assuming Docker "just works" identically in CI without checking | Verify Docker daemon availability explicitly at the start of the CI job that runs the new integration test; skip (not fail) if absent, matching the Testcontainers precedent |
| `pg_dump`/`psql` client version vs. target Postgres 16 | Assuming the CI runner's preinstalled `psql` matches the app's Postgres 16 | Pin/verify client tool version compatibility the same way `docker-java.properties` pins the Docker API version (a precedent this repo already hit once) |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|-----------------|
| Roster-as-card-grid re-rendering all `PlayerAvatar`/`PositionBadge` cells on every filter keystroke (no memoization) | Grid feels laggy typing in a search box | Debounce filter input or memoize card rows keyed by `player.id`; the existing 12-player fixture won't reveal this — test with a larger synthetic roster | Only noticeable once roster size grows well past the current ~12 active players; low risk at this team's actual scale, but worth a sanity check if the redesign adds always-on client-side filtering |
| Re-deriving "actual position" client-side from raw `player_match_position_minutes` on every render across a full roster grid (12+ players × N matches) | Roster page becomes slow to load/filter once every card computes its own position aggregation independently | Compute actual-position aggregation server-side (reuse `StatsService`'s existing aggregation) or memoize per-player once per data fetch, not per render | Scale is small for this app (single team), but redundant per-render aggregation across a full grid is wasteful even at 12 players if done naively (e.g. inside `.map()` without `useMemo`) |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| README screenshots exposing real full names of minors alongside the real team name (Pitfall 8 — already present in `roster.png`/`match-view.png` today) | Public GitHub repo permanently exposes children's names/jersey numbers tied to a real, identifiable youth team | Anonymize/synthesize data for every screenshot before capture, not just the player card; treat this as a privacy issue, not a cosmetic one |
| Integration test accidentally targeting a real database via a default connection string (Pitfall 10) | Irreversible data loss (`TRUNCATE ... CASCADE`) against real local/dev/prod data | Non-default port for the ephemeral test container; explicit URL override; pre-flight assertion the target is unmigrated/empty before any destructive statement |
| Type-to-confirm guard fed programmatically in a way that bypasses the *intent* of the guard (e.g. hardcoding the expected DB name into the test rather than deriving it from the URL, same as production does) | A future guard regression (e.g. the `sed` parse breaking on a new URL shape) goes undetected because the test always supplies a value that "happens" to match | Derive the expected `TARGET_DB` in the test the same way the script does (parse from the URL), don't hardcode a matching literal in the test |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-------------------|
| Relocating match status out of the top fold with no compact indicator anywhere near the score (Pitfall 6) | Manager can't tell a `SCHEDULED` match from a `COMPLETED` one without extra clicks | Keep a small always-visible status cue near the redesigned score header even if the full status control moves elsewhere |
| Centered-score header wrapping badly on mobile with a long opponent name (Pitfall 7) | Score/team names overlap or reflow unreadably on a phone, the primary sideline-use device per this app's own constraints | Design and test against the longest real opponent name already in the data, at the actual mobile breakpoint, not just desktop |
| Card-grid roster losing the jersey-number/position sort `PlayerTable` already provides (Pitfall 4) | Manager who relied on sorting to find a player quickly loses that ability with no warning | Carry over an equivalent sort/filter control in the redesign; don't treat sort as "table-only, not needed in a grid" |
| "Actual position" derivation showing `NaN%`/blank for a zero-minute player instead of a clear empty state (Pitfall 3) | Confusing, broken-looking UI for any new player before their first tracked match | Explicit "No match data yet" state, consistent with the existing `/cards` empty-state convention |

## "Looks Done But Isn't" Checklist

- [ ] **9v9 position support:** Often missing an update to `PlayerForm.tsx`'s duplicated position array or `PositionBadge`'s `POSITION_GROUP` map — verify all four locations (`Position.java`, `types/player.ts`, `PlayerForm.tsx`, `PositionBadge.tsx`) list the same codes.
- [ ] **"Actual position" derivation:** Often missing a zero-minute-player guard — verify a brand-new player (no `player_match_position_minutes` rows) renders an explicit empty state, not `NaN%`.
- [ ] **Roster card grid:** Often missing sort/filter parity with the table it replaces — verify jersey-number and position sorting (or an equivalent) still exist.
- [ ] **Roster card grid avatars:** Often copy-pastes `row.index` from the old table code — verify grid cards use `player.id % PALETTE.length`, not a table row index that no longer exists.
- [ ] **Match-view status relocation:** Often moves the status control's markup without re-verifying every other place on the page that reads match status — verify squad-lock banner and penalty-reveal gating still function correctly post-move.
- [ ] **README screenshots:** Often re-captured against the live/real roster — verify every new screenshot (not just the player card) uses anonymized/synthetic names and the real team name doesn't leak.
- [ ] **DB-migration integration test:** Often only asserts exit codes — verify it queries the target DB afterward for actual row counts/field values, and tests both the confirm-guard's success and abort paths.
- [ ] **DB-migration integration test target:** Often reuses the default `LOCAL_DATABASE_URL`/port — verify the ephemeral container runs on a distinct port and the test explicitly overrides the URL.
- [ ] **Frontend test gate:** Often "looked right in the browser" without the mandatory `npm run lint && npm run test && npm run build` run — verify this is explicitly recorded in each phase's verification, per CLAUDE.md.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|----------------|------------------|
| Duplicated position lists drift after 9v9 ships (Pitfall 1) | LOW | Grep all four locations, reconcile to one canonical list, add a parity test (mirrors the DX-01 `queryKeys` precedent) so it can't drift again |
| Roster grid ships with `row.index`-based (or broken) avatar coloring (Pitfall 4) | LOW | One-line prop-source fix (`player.id % PALETTE.length`), no data migration needed |
| README screenshot with real PII merges to main (Pitfall 8) | MEDIUM | Replace the image file with an anonymized recapture in a follow-up commit; note the old blob remains in git history (acceptable — not a secret-rotation-level incident, but flag to the user before deciding whether history rewrite is warranted) |
| Integration test accidentally truncates a real local dev DB (Pitfall 10) | MEDIUM–HIGH | Restore from the most recent `pg_dump` export (if one exists) or re-seed manually; going forward, the port-isolation fix removes recurrence risk |
| DB-migration integration test ships testing only plumbing, not outcomes (Pitfall 12) | LOW | Add the missing post-import query assertions in a follow-up phase/plan; no rework of the harness's structure needed, just additional assertions |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|-------------------|----------------|
| 1. Duplicated position lists across 4 locations | Position-system-rework phase | A test asserting `Position.java` enum values, `types/player.ts` `POSITIONS`, and `PositionBadge`'s `POSITION_GROUP` keys are set-equal |
| 2. Preferred (enum) vs. actual (free-string) position vocabulary drift | Position-system-rework phase | Manual check: every position code SubTime's real 9v9 export can produce has a corresponding enum value and badge mapping |
| 3. Division-by-zero / non-deterministic ties deriving actual position | Position-system-rework phase | Unit test: zero-minute player renders explicit empty state; tied-minutes player renders a deterministic pick across repeated calls |
| 4. Roster grid avatar-index / sort-parity regression | Roster redesign phase | RTL test asserting grid cards use `player.id`-derived color and that a sort/filter control exists |
| 5. Frontend test gate skipped during visual redesigns | Roster + match-view redesign phases | Phase verification artifact explicitly records `npm run lint && npm run test && npm run build` output, not just a screenshot |
| 6. Status relocation breaks coupled squad-lock/penalty logic | Match-view redesign phase | Manual UAT: completed match still shows locked squad; tied cup-knockout match still reveals penalty entry, post-relocation |
| 7. Centered-score header mobile breakage on long names | Match-view redesign phase | UAT against the longest real opponent name in the data, on an actual small viewport |
| 8. README screenshots leak real player/team PII | README screenshot refresh phase | Explicit checklist item: every screenshot reviewed for real names/team identity before commit |
| 9. Oversized screenshot PNGs | README screenshot refresh phase | File-size comparison against the images being replaced |
| 10. Integration test targets a real DB | DB-migration integration test phase | Test harness logs and asserts the resolved target URL/port before any TRUNCATE |
| 11. Interactive confirm prompts block/silently-pass the automated test | DB-migration integration test phase | Explicit test cases for both the fed-correct-answer (destructive path executes) and fed-wrong-answer (aborts, unchanged row count) scenarios |
| 12. Testing plumbing instead of actual migration outcome | DB-migration integration test phase | Acceptance criteria require post-import row-count/field assertions and an idempotency check, not just exit codes |
| 13. Duplicated confirm-guard logic across prod scripts | DB-migration integration test phase (stretch) | Noted as a conscious deferral in the plan if not addressed; tracked as a follow-up todo if deferred |

## Sources

- Direct codebase inspection (HIGH confidence — all citations are exact file/line references verified 2026-07-18):
  - `backend/src/main/java/com/futbold/player/Position.java`, `Player.java`
  - `backend/src/main/java/com/futbold/stats/PlayerMatchPositionMinute.java`
  - `backend/src/main/java/com/futbold/csvimport/CsvParser.java`
  - `backend/src/main/resources/db/migration/V1__create_schema.sql`, `V7__rename_lw_rw_positions.sql`
  - `frontend/src/types/player.ts`, `frontend/src/features/roster/PlayerForm.tsx`, `PositionBadge.tsx`, `PlayerAvatar.tsx`, `PlayerTable.tsx`, `RosterPage.tsx`, `columns.tsx`
  - `frontend/src/features/player-view/PositionBars.tsx`, `frontend/src/features/stats/PositionBreakdownTable.tsx`
  - `frontend/src/features/match/MatchDetailPage.tsx`
  - `scripts/db-import-local.sh`, `db-import-cloudsql.sh`, `scripts/__tests__/db-import-local.test.sh`
  - `.planning/todos/pending/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md` (the deferred todo this milestone's DB-migration item carries forward)
  - `.github/workflows/ci-railway.yml`
  - `docs/images/roster.png`, `match-view.png`, `player-card.png` (visually inspected)
  - `CLAUDE.md` (Testing & Verification, Avatar colors, Database, UI Components sections), `.planning/PROJECT.md` (v4.0 milestone definition, Key Decisions log)

---
*Pitfalls research for: Futbold v4.0 — Roster, Positions & Match View redesign*
*Researched: 2026-07-18*
