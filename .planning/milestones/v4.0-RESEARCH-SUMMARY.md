# Project Research Summary

**Project:** Futbold v4.0 — Product Redesign: Roster, Positions & Match View
**Domain:** UI/UX redesign + position-data visualization for an existing, mature Spring Boot 3 / React 19 amateur soccer team-management app (69 phases shipped, v0.1–v3.6), plus one carried-forward infra test (ephemeral-Postgres DB-migration integration test)
**Researched:** 2026-07-18
**Confidence:** HIGH

## Executive Summary

This is not greenfield work — it's a redesign of three existing, working surfaces (roster, position display, match-view header) in a codebase that already has all the data and most of the components it needs, plus one independent infra test. All four research passes converge on the same headline conclusion: **zero new runtime dependencies are required.** The roster grid, the preferred-vs-actual position display, and the match-view scoreboard are all achievable with Tailwind v4 + shadcn/ui + hand-rolled SVG/CSS, reusing existing components (`PositionBars`, `PositionBreakdownTable`, `PlayerAvatar`, `formatMatchScore`) rather than introducing a formation-diagram library, a charting library, or screenshot-automation tooling — all of which were evaluated and explicitly rejected as either too immature (pre-1.0 npm packages), the wrong shape for the actual data (no x/y tracking data exists, so a pitch heatmap would fabricate precision the app doesn't have), or solving a problem that doesn't recur often enough to justify the dependency (screenshots are a once-per-milestone manual task).

The recommended approach: confirm (not rebuild) that the existing 10-code `Position` enum already covers every 7v7 and 9v9 formation slot — verified directly against `Position.java` and every major youth-soccer formation guide — so "expand the position set for 9v9" is very likely a non-issue at the vocabulary level. The real, if any, schema work is a *format/squad-size* tag at the tournament level (a candidate V13, mirroring the V6 `game_duration` precedent), which is an open product decision, not a given requirement. "Actual position" already has a derivation path (`StatsService.getPositionBreakdown`); the new work is presentation, not new data pipelines. The roster and match-view redesigns are pure layout/visual work sequenced through the project's own established sketch-first-then-port discipline (Phase 40/41 precedent).

The main risks are not technical unknowns but **process/discipline risks**: the position vocabulary is duplicated across four unsynced files and any 9v9 addition must touch all four atomically; a roster-grid rewrite can silently regress avatar-color stability (`row.index` has no meaning outside a table) and sort/filter parity; the match-view status relocation is coupled to squad-lock and penalty-reveal logic elsewhere on the page, not a pure layout move; and the README screenshot refresh must fix an existing, real privacy problem (today's committed screenshots show real minors' full names against a real, identifiable team), not just re-capture the same PII in a shinier UI. The DB-migration test's biggest risk is pointed destructiveness — the scripts' safe-by-default local URL is also a real developer's real dev DB, so the ephemeral test must run on a non-default port with an explicitly overridden connection string.

## Key Findings

### Recommended Stack

No new dependencies for any of the five v4.0 workstreams. The pitch/formation-visualization decision was the only genuine "add a library?" question and was resolved against adding one: all surveyed candidates (`react-soccer-lineup`, `@withqwerty/campos-react`, others) are pre-1.0/low-adoption and built for rendering a fixed matchday XI, not for overlaying two independent datasets (manual preferred position vs. minutes-derived actual position) across a variable 7v7/9v9 player count. Hand-rolled inline SVG (a small `{x%, y%}` coordinate table per position/team-size, styled with the same `rgba()` opacity-gradient convention `PositionBreakdownTable` already uses) is cheaper and more correct. For the DB-migration test, the backend already ships the exact Testcontainers Postgres module needed (`org.testcontainers:postgresql`, `postgres:16` image) — this is a new test class, not a new dependency, though Architecture's research flags a genuine divergence on *where that test should live* (see Architecture Approach below).

**Core technologies (all pre-existing, zero version changes):**
- Tailwind v4 + shadcn/ui (new-york, slate) — roster card-grid layout, match-view scoreboard layout
- Hand-rolled inline SVG + Tailwind — position/pitch visualization (no formation library)
- TanStack Table v8 — retained for `/players` if any tabular mode survives the redesign
- Testcontainers `PostgreSQLContainer<>("postgres:16")` (already pinned via `testcontainers-bom:1.21.0`) — DB-migration integration test, same pattern as 37+ existing backend ITs

### Expected Features

**Must have (table stakes):**
- Preferred-position badges (existing) shown alongside actual %-minutes breakdown bars (existing) on the player detail view, with a visual agreement/mismatch flag — pure composition of already-shipped components, no new backend query.
- A derived "actual primary position" chip (highest-minutes position) surfaced compactly on the roster table/grid.
- Confirmation that the existing 10-code Position vocabulary already supports every 7v7/9v9 formation slot — gap-fill with a plain enum addition only if a genuine hole is found (no migration risk; columns are unconstrained `VARCHAR(10)`).
- Match-view header redesign: centered score, side-by-side team identity (flanking, using `VITE_TEAM_NAME` / opponent), status/date/venue relocated to a secondary row — layout-only, preserving the single-page "all info included" quality.
- README screenshot refresh, sequenced last, including one anonymized player-card shot in the shipped design — **and, per Pitfalls, extended to every screenshot, not just the card** (see Critical Pitfalls).
- DB-migration integration test against an ephemeral Postgres — independent track, carried-forward ops debt.

**Should have (competitive/differentiator, defer if scope-tight):**
- W/D/L result-color accent on the new match header (cheap, derived from existing `goals_for`/`goals_against`).
- Preferred-vs-actual mismatch indicator surfaced directly as a roster-table column, not just on player detail.

**Defer (v2+/v5+):**
- Season-long position-drift trend view (genuinely new time-series query, not just UI — defer until the simpler preferred-vs-actual display is validated).
- Format/squad-size tag on `tournaments` — only needed if a *formation-slot-aware lineup diagram* is later pursued; not required for the vocabulary question.
- Formation-slot-aware pitch/lineup diagram, live-match scoring UI — explicitly out of scope; this app enters match data after the fact, not live.

**Anti-features (rejected across all four research passes):**
- Pitch heatmap / dot-density visualization — no (x,y) tracking data exists; would fabricate false spatial precision.
- FM-style numeric position-fit star rating — no attribute model to compute suitability from; would just be a re-skin of the %-minutes bar with invented precision.
- Merging `/players` (admin table) and `/cards` (visual grid) into one hybrid toggle view — the two serve different jobs; keep both, cross-link instead.
- Tabbed match-view — the single-page "all info included" quality is a deliberate, already-validated UX decision.

### Architecture Approach

The five workstreams map cleanly onto existing code with minimal new surface. Position work is presentation-layer only (no migration needed for vocabulary — `VARCHAR(10)` columns, no CHECK constraint, Java enum is the only validation); a V13 migration is *only* justified if the milestone wants system-level format awareness (e.g. `tournaments.squad_size`), which is an open product decision to confirm during roadmap/requirements, not a given. Roster and match-view redesigns follow the established sketch-first-then-port discipline (Phase 40/41 `PlayerTradingCard` precedent): throwaway HTML/CSS mockups approved via the `sketch-findings-futbold` skill before any React is written.

**Major components:**
1. **Position vocabulary + derivation** — `Position.java` / `types/player.ts` / `PlayerForm.tsx`'s duplicate array / `PositionBadge.tsx`'s `POSITION_GROUP` map (4 unsynced locations, must move together); "actual position" derivation extends `StatsService.getPositionBreakdown()` client-side first, promoting to a new backend endpoint only if needed.
2. **Roster redesign** — new `RosterGrid.tsx`/`RosterCard.tsx` components replacing/supplementing `PlayerTable.tsx`/`columns.tsx`; `usePlayerMutations.ts`, `useCanWrite()`, and the `/api/players` contract are reused unchanged.
3. **Match-view scoreboard** — new `MatchScoreboard.tsx` presentational component extracted from `MatchDetailPage.tsx`, reusing `resultBadge()`/`RESULT_CLASS`; the status `<Select>` + `useUpdateStatus` relocate in the DOM only — Squad/Events/Stats sections stay structurally untouched.
4. **README refresh** — documentation-only, gated on the other two redesigns shipping; no new component (no permanent "anonymize" prop on `PlayerTradingCard`).
5. **DB-migration integration test** — reuses the real, unmodified bash scripts against ephemeral `postgres:16` container(s) via env-var redirection, applying real Flyway migrations for schema fidelity.

**Divergence to flag for planning:** Architecture recommends the DB-migration test live as a *bash* test in `scripts/__tests__/` (extending the existing DB-free `db-import-local.test.sh` convention, since the subject under test is Bash, not JPA/Spring). Stack notes a JUnit + Testcontainers class is also fully viable (same `postgres:16` pattern already used by 37+ backend ITs) and would sit inside the existing `mvn -B test` CI gate for free. Both are technically sound; **this is a planning-time decision**, not a resolved research conclusion — whichever is chosen, the CI-wiring question (today neither `.test.sh` file runs in CI) should be decided explicitly, not left implicit.

### Critical Pitfalls

1. **Position vocabulary drift across 4 unsynced files** — `Position.java`, `types/player.ts`, a copy-pasted literal array in `PlayerForm.tsx`, and `PositionBadge.tsx`'s `POSITION_GROUP` map must all change together for any new position code, or you get a 500 on save, a form that can't offer a code the badge/card already displays, or a silent miscoloring (`?? 'mid'` fallback). Add a parity test asserting the lists are set-equal.
2. **Roster-grid redesign breaking avatar-color stability and sort/filter parity** — `PlayerAvatar`'s `PALETTE[index % PALETTE.length]` today gets `row.index` from a TanStack Table row; a card-grid redesign has no row index and must use `player.id % PALETTE.length` (the existing `/cards`/`PlayerTradingCard` convention), not `array.indexOf` or a re-derived index. Separately, the existing table's default sort and active/inactive dimming must be consciously re-implemented, not silently dropped.
3. **Match-view status relocation is coupled logic, not pure layout** — the squad-lock banner and cup-knockout penalty-reveal gating both key off `match.status` elsewhere on the same page; moving the status control's markup without re-verifying every other read of `match.status` risks a silent functional regression, not just a cosmetic one.
4. **README screenshots currently leak real PII of minors** — `roster.png` and `match-view.png` today show a real, identifiable youth team name and a full roster of real-looking child names/jersey numbers; `player-card.png` already has a working anonymization convention ("Johnny Smith") that simply wasn't applied to the other three. The refresh must anonymize **every** screenshot, not just add one new anonymized card — this is a privacy requirement, not a cosmetic nice-to-have. No screenshot-automation tooling is being introduced; this stays a manual, checklist-gated step.
5. **DB-migration test pointed at a real database** — `db-import-local.sh`'s zero-config default (`postgresql://futbold:futbold@localhost:5432/futbold`) is the exact same connection string a developer's real local dev Postgres uses. The ephemeral test container must run on a distinct, non-5432 port with an explicitly overridden `LOCAL_DATABASE_URL`, and the harness must assert actual restored row/field data afterward (not just exit codes) — plus feed the `y/N` confirmation prompt deterministically via stdin, since a non-TTY `read` returns empty and aborts silently rather than failing loudly.

## Implications for Roadmap

Based on combined research, the recommended structure is **one independent track (DB-migration test) plus one sequential track (product redesign, 4 phases)**:

### Track A — Product Redesign (sequential)

### Phase 1: Position Model
**Rationale:** Position labels are a dependency of both downstream redesigns' visual content (badges, breakdown bars) — must be finalized before the roster and match-view UIs are built against them.
**Delivers:** Confirmed/gap-filled Position vocabulary (single source of truth across all 4 currently-unsynced locations); preferred-vs-actual comparison logic (a shared pure function/hook) built once and consumed by both the player detail view and the roster table; a resolved decision on whether a `tournaments.squad_size` column (candidate V13) is needed for this milestone or deferred.
**Addresses:** Preferred-vs-actual position display (FEATURES P1), derived "actual primary position" (FEATURES P1), 9v9 vocabulary confirmation (FEATURES P1).
**Avoids:** Pitfall 1 (4-location vocabulary drift), Pitfall 2 (enum vs. free-string CSV desync), Pitfall 3 (division-by-zero / non-deterministic ties in derivation).

### Phase 2: Roster Redesign
**Rationale:** Depends on Phase 1's final position vocabulary and derivation logic; sequenced before match-view so the two visual-redesign passes don't collide on shared primitives (`PositionBadge`, `Badge` variants).
**Delivers:** Sketch-approved (via `sketch-findings-futbold` skill) roster layout, ported into new components (e.g. `RosterGrid.tsx`/`RosterCard.tsx`) wired to the existing, unchanged `usePlayerMutations.ts`/`/api/players` contract.
**Uses:** Tailwind v4, shadcn/ui, existing `PlayerAvatar`/`PositionBadge` conventions.
**Implements:** Roster component (Architecture §2) — table (`/players`) and card-grid (`/cards`) stay separate; no hybrid merge.
**Avoids:** Pitfall 4 (avatar-index/sort-parity regression), Pitfall 5 (frontend test gate skipped during structural redesign).

### Phase 3: Match-View Redesign
**Rationale:** Independent of Phase 1/2's specific outputs but sequenced after roster to avoid two simultaneous in-flight visual-language changes.
**Delivers:** Sketch-approved scoreboard mockup ported into a new `MatchScoreboard.tsx` (centered score, side-by-side team names, W/D/L accent); status control relocated with all coupled logic (squad-lock, penalty-reveal) re-verified; Squad/Events/Stats sections untouched.
**Uses:** Existing `formatMatchScore`, `resultBadge()`/`RESULT_CLASS`, `VITE_TEAM_NAME`.
**Implements:** Match-view scoreboard component (Architecture §3).
**Avoids:** Pitfall 6 (status relocation breaking coupled logic), Pitfall 7 (long-opponent-name mobile breakage).

### Phase 4: README Screenshot Refresh
**Rationale:** Hard sequencing dependency — must be captured only after Phases 2 and 3 ship, or the README re-stales immediately (the exact failure the v3.6 diagram rework fixed).
**Delivers:** All 4 README screenshots recaptured against anonymized/synthetic data (not just the player card); file-size sanity-checked against the images they replace.
**Addresses:** README screenshot refresh (FEATURES P1, sequenced last).
**Avoids:** Pitfall 8 (real-PII exposure — the actual, pre-existing problem this phase must fix), Pitfall 9 (oversized PNGs).

### Track B — DB-Migration Integration Test (independent)

### Phase 5: DB-Migration Ephemeral-Postgres Test
**Rationale:** Fully independent of Track A — touches ops scripts, not app code or schema. Can run first, last, or in parallel; recommend not blocking it behind Track A's human-approval sketch gates.
**Delivers:** A real-database integration test exercising the unmodified `db-import-local.sh` (starting point, per the existing deferred todo) against ephemeral `postgres:16` container(s) on a non-default port, with real Flyway-applied schema, asserting actual row/field data round-trips and the confirm-guard's abort path leaves data unchanged.
**Uses:** Existing Testcontainers/Flyway/`postgres:16` pattern — no new dependency.
**Avoids:** Pitfall 10 (test targets a real DB), Pitfall 11 (interactive prompts hang/false-pass in CI), Pitfall 12 (testing plumbing/exit-codes instead of actual outcomes).

### Phase Ordering Rationale

- Position labels gate both redesigns' visual content — doing position work first avoids building either redesign against a placeholder vocabulary that changes underneath it.
- Roster before match-view avoids two parallel in-flight changes to shared primitives (`PositionBadge`, `Badge`, result-color conventions).
- Screenshots are documentation of a *shipped* state and are actively harmful to capture early — this is an explicit dependency, not a stylistic preference.
- Track B is genuinely order-independent (no product-surface dependency) and should not be scheduled behind Track A's slowest, least-parallelizable gates (sketch-approval rounds).
- If Track A does add a V13 (`squad_size`), Track B's "apply real migrations via Flyway" step picks it up automatically — no explicit coordination needed.

### Research Flags

Needs research/decision during planning:
- **Phase 1:** Whether `tournaments.squad_size` (candidate V13) is actually needed — this is a product decision (does the app need to *reason about* format, or is 9v9 purely a labeling/display change?), not resolved by any research pass. Flag explicitly in requirements.
- **Phase 5:** Where the test lives (bash in `scripts/__tests__/` vs. JUnit+Testcontainers in `backend/src/test/java`) and whether it gets wired into CI — Architecture and Stack recommend different homes; both are technically sound, this needs an explicit planning-time choice.

Phases with standard, well-documented patterns (skip deep research-phase):
- **Phase 1 (derivation/vocabulary mechanics):** Existing `StatsService.getPositionBreakdown`, `PositionBars`, `PositionBreakdownTable` patterns are already proven in production.
- **Phase 2 (roster redesign mechanics):** Sketch-first-then-port is an established, already-executed pattern (Phase 40/41 precedent) — no new process to invent.
- **Phase 3 (match-view mechanics):** Pure layout/CSS composition of existing data (`formatMatchScore`, existing fields) — no new backend work.
- **Phase 4 (screenshots):** Manual convention already established; no tooling decision needed.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Verified directly against `frontend/package.json`, `backend/pom.xml`, and live npm-registry queries; MEDIUM only on the small formation-library ecosystem survey itself (low adoption, sparse docs) |
| Features | MEDIUM-HIGH | Position/9v9 findings HIGH (verified against `Position.java` + multiple coaching-guide sources cross-agreeing); UI-pattern recommendations (scoreboard convention, roster table-vs-grid) MEDIUM — synthesized from general product knowledge of comparable apps, not a single cited spec |
| Architecture | HIGH | Every schema/code claim verified by direct codebase inspection (file/line citations); no training-data speculation used |
| Pitfalls | HIGH | Every pitfall grounded in exact file/line citations against the current codebase, not generic domain pitfalls |

**Overall confidence:** HIGH

### Gaps to Address

- **Squad-size/format schema decision (V13):** Genuinely unresolved — needs a product decision from the user during requirements, not just an engineering call. Flag explicitly in REQUIREMENTS/roadmap.
- **DB-migration test location (bash vs. JUnit) and CI wiring:** Both viable; needs an explicit choice during planning rather than defaulting to whichever an executor picks first.
- **SubTime's actual 9v9 CSV export codes:** Not verified against a real 9v9 export yet — if SubTime's header text differs from whatever position codes the app settles on, a V7-style rename migration will be needed. Confirm before finalizing any new position codes.
- **"Anonymous" scope for the README card (cosmetic-only vs. also-fake-stats):** Flagged by Architecture as a product decision, not an engineering one — confirm with the user whether anonymization means just name/photo, or also fabricated stats.

## Sources

### Primary (HIGH confidence)
- Direct codebase inspection across all 4 research files: `Position.java`, `Player.java`, `PlayerMatchPositionMinute.java`, `CsvParser.java`, `V1__create_schema.sql`, `V6__add_game_duration_to_tournaments.sql`, `V7__rename_lw_rw_positions.sql`, `types/player.ts`, `PlayerForm.tsx`, `PositionBadge.tsx`, `PlayerAvatar.tsx`, `PlayerTable.tsx`, `columns.tsx`, `PositionBars.tsx`, `PositionBreakdownTable.tsx`, `MatchDetailPage.tsx`, `StatsService.java`, `scripts/db-import-local.sh`, `scripts/__tests__/db-import-local.test.sh`, `.github/workflows/ci-railway.yml`, `README.md`, `CLAUDE.md`, `.planning/PROJECT.md`, `docs/images/*.png` (visually inspected)
- `.planning/todos/pending/2026-07-16-integration-test-db-migration-scripts-ephemeral-postgres.md` — the carried-forward todo this milestone's DB-migration item implements
- npm registry live queries (2026-07-18) for `react-soccer-lineup`, `@withqwerty/campos-react`, `svg-football-pitch`, `react-football-formation` version/downloads/status

### Secondary (MEDIUM confidence)
- Youth-soccer formation guides (SoccerCoachLab, Rondocoach, Soccerblade, Soccer.com, Brant Wojack) — 7v7/9v9 standard position sets, multiple sources cross-agree
- General knowledge of comparable products' match-header/roster conventions (FotMob, ESPN, Flashscore, Sofascore, TeamSnap) — no single cited spec, pattern is consistent but undocumented as a formal standard
- GitHub Docs / DEV Community README best-practice sources — screenshot placement/cropping conventions

### Tertiary (LOW confidence)
- Anonymization-for-screenshots convention — no authoritative spec found; treated as a product-specific judgment call in all four research passes

---
*Research completed: 2026-07-18*
*Ready for roadmap: yes*
