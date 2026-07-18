# Stack Research

**Domain:** UI redesign (roster + match view) and position-visualization additions to a mature Spring Boot 3 / React 19 soccer team-management app; plus one ephemeral-Postgres integration test for existing bash migration scripts.
**Researched:** 2026-07-18
**Confidence:** HIGH (existing-stack fit questions verified against the actual codebase); MEDIUM (formation-library survey — small, low-adoption ecosystem, verified via npm registry metadata)

## Headline Recommendation

**Zero new runtime dependencies for the UI work (#1–#3).** Every v4.0 UI requirement (roster redesign, preferred-vs-actual position visualization, a 7v7/9v9-flexible pitch view, match-view top redesign) is achievable with the stack already in `frontend/package.json` — Tailwind v4, shadcn/ui primitives, and hand-rolled SVG. **One new dev-only tool for #4** is not needed either — continue the existing manual-screenshot convention. **Zero new dependencies for #5** — the backend already ships the exact Testcontainers Postgres module needed; the new IT is a new test *class*, not a new dependency.

## Recommended Additions

### For the pitch/formation visualization (item #2 — the only item with a real "add a lib?" decision)

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| *(none — build with existing tools)* | — | Formation/pitch SVG | See rationale below. Use plain inline SVG (`<svg>` rect for pitch, `<circle>`/`<text>` for players) positioned by a hand-written `{x%, y%}` coordinate table per position-code, styled with Tailwind + the same `rgba(...)` opacity-gradient pattern already used in `PositionBreakdownTable.tsx` |

**No new dependency recommended for the pitch view.** Rationale, based on actually surveying the field:

| Library | Latest version | Last publish | Weekly reach | Verdict |
|---------|----------------|---------------|--------------|---------|
| `react-soccer-lineup` | `1.0.0-beta.12` | 2026-06-13 (active) | ~1,100 downloads/month | Closest fit of the bunch — TS-typed, React 18/19 peer deps, SVG-rendered — but still **pre-1.0 after years**, and its API is a fixed line-based layout (`gk`/`df`/`cdm`/`cm`/`cam`/`fw` arrays of *Player*), built for rendering a **matchday XI**, not for overlaying two independent datasets (manual "preferred" position vs. minutes-derived "actual" position) or for a variable 7-a-side/9-a-side player *count* per line. Would require fighting its layout model more than it saves. |
| `@withqwerty/campos-react` ("Campos") | `0.1.0-beta.4` | 2026-07-13 (very active) | new, unranked | A broader football-analytics chart suite (shot maps, radars, pitch views). Far more surface area than needed, `0.1.0-beta`, and pulls in an unfamiliar charting-provider abstraction for a single pitch diagram. Overkill. |
| `svg-football-pitch` (davidsmith2) | — | — | **Not published to npm** (404 on registry) | GitHub-only demo repo, 1 star. Dead end. |
| `react-football-formation` (arbab-io) | — | — | **Unpublished from npm** (2024-10-06) | Was briefly on npm, pulled. Do not use. |
| `react-native-football-formation` / `react-native-football-lineup` | — | — | — | React **Native** components (View/StyleSheet primitives) — do not run in a Vite/DOM web app. Wrong platform entirely. |

Why hand-rolled wins here, concretely:
1. **The visualization is bespoke, not a lineup renderer.** v4.0 needs to show a player's *manual* preferred position(s) (from `player_positions`) plotted against their *derived actual* role (aggregated from `player_match_position_minutes`) — e.g. two markers, or a preferred-marker plus an actual-weighted halo, on the same pitch. That is a custom two-dataset overlay; no formation library does this out of the box, so you'd still write the mapping/overlay logic yourself and merely borrow the pitch background from the lib.
2. **The app's own `Position` enum doesn't map cleanly onto any library's slot model.** Backend `Position` is `GK, CB, LB, RB, CDM, CM, CAM, LM, RM, ST` (`backend/src/main/java/com/futbold/player/Position.java`) — 10 codes, not the `gk/df/cdm/cm/cam/fw` grouping `react-soccer-lineup` expects, and expanding this enum for 9v9 (a v4.0 requirement) means *you* control the position→coordinate table regardless of any library's internals. Fighting a third-party slot model while also changing the enum it doesn't know about is net-negative.
3. **7v7 ⇄ 9v9 flexibility is trivial with your own coordinate table, awkward with a library built for fixed-XI display.** A `Record<TeamSize, Record<PositionCode, {x: number; y: number}>>` lookup (percent-based, one entry per formation) is ~30 lines of data, testable in isolation, and trivially extended to a hypothetical future team size. Bending a beta npm package's row-count assumptions to do the same is more code, not less.
4. **Precedent already exists in this codebase for hand-rolled data-driven SVG/CSS visualization.** `PositionBreakdownTable.tsx` (`frontend/src/features/stats/PositionBreakdownTable.tsx`) already computes a red-scale `rgba(239,68,68,opacity)` gradient per-cell from raw stats with zero charting library — the CLAUDE.md-documented convention for this exact class of "usage-weighted visual" is inline style computation, not a dependency. The new pitch view is the same pattern in SVG form (dot position/size/opacity by minutes-share) instead of table-cell form.
5. **Dependency cost isn't justified for what's essentially a rectangle + circles.** A soccer pitch is a fixed-aspect-ratio rectangle with a center circle, halfway line, and two penalty boxes — straightforward static SVG markup (or even a single reusable `<SoccerPitch>` background component), authored once. All three beta/immature candidates above would still need custom code layered on top for the actual preferred-vs-actual overlay, so the library would only ever supply the background — not worth taking on a pre-1.0, low-adoption dependency (and its future breaking-change risk) for that.

**If reconsidered later:** if the roster/match-view work grows into a full drag-and-drop tactics board (moving players between formation slots, saving formations), `react-soccer-lineup` is the best-positioned candidate to revisit — but that is explicitly out of scope for v4.0 ("visualize preferred vs. actual," not "edit a lineup").

### For items #1, #3 — roster redesign & match-view top redesign

No new library. Both are pure layout/visual restyles of components that already exist and already use the established stack:

| Existing tool (already installed) | Covers |
|---|---|
| Tailwind v4 grid/flex utilities | Card-grid roster layout (same pattern as the existing `/cards` responsive 1/2/3-col grid in `CardsPage`), centered-score / side-by-side-names match header (`flex justify-between items-center`, or CSS grid with 3 columns: home-name / score / away-name) |
| shadcn/ui primitives (`new-york`, slate) | Card, Badge, Table components already used across Roster/Stats/Cards pages |
| TanStack Table v8 | If the roster redesign keeps any tabular view (e.g. a compact list mode alongside a card-grid mode) — already the canonical list pattern per CLAUDE.md |
| `lucide-react` (already a dep) | Any new icons the redesign needs (status icon relocated out of the match-view top area, etc.) |

Nothing about "centered score, side-by-side names" or a card-grid roster requires a charting, layout, or animation library — these are compositions of utilities already used throughout the app (e.g. `AppNav`, `CardsPage`, `PlayerTradingCard`).

### For item #4 — README screenshot refresh

No new tooling. **Do it manually**, matching the existing convention exactly:

- The current README screenshots (`docs/images/roster.png`, `global-stats.png`, `player-card.png`, `match-view.png`) are static PNGs, manually captured and committed — there is no Playwright/Puppeteer/Percy anywhere in this repo (checked `frontend/package.json` and `backend/pom.xml` — absent), and no CI screenshot job.
- Continue that pattern: after the roster and match-view redesigns land, take fresh screenshots (browser DevTools device toolbar or OS screenshot tool), replace the same file names, and add one new anonymized player-card shot (dummy name/photo/jersey number — never a real player) for the "newest design" callout.
- **Do not add Playwright (or similar) for this.** It would be a new test-runner category, a new browser-binary download step in CI, and ongoing selector-maintenance cost — all to automate something that happens once per milestone at most. The team's own CLAUDE.md testing rule already scopes "frontend test gate" to lint/unit/build, not visual regression; introducing a screenshot pipeline is scope creep for a docs-only deliverable.
- If this need recurs milestone-over-milestone and becomes a real time sink, `@playwright/test`'s screenshot API would be the correct future add (it's the modern standard for this, superseding Puppeteer) — but that's a decision for a future milestone with a demonstrated recurring cost, not now.

### For item #5 — DB-migration integration test against an ephemeral Postgres

**No new dependency.** Use the Testcontainers Postgres module the backend already depends on (`org.testcontainers:postgresql`, via `testcontainers-bom:1.21.0` in `backend/pom.xml`) and the exact `@Testcontainers` + `PostgreSQLContainer<>("postgres:16")` pattern already used by existing ITs (e.g. `PlayerViewControllerIT.java`). This is a new JUnit test **class**, not a new library.

| Approach | Verdict | Why |
|---|---|---|
| **Testcontainers `PostgreSQLContainer` (Java, JUnit 5)** | **Recommended** | Same tool, same version, same lifecycle pattern the backend already uses for 37+ existing ITs. Zero new dependency, zero new CI setup beyond what already runs `mvn verify`. Naturally sits in `backend/src/test/java`, runs via the same `mvn -B test`/`verify` gate documented in CLAUDE.md. |
| A throwaway `docker-compose.yml` service | Not recommended | Duplicates lifecycle management (start/wait-healthy/teardown) that Testcontainers already automates, and introduces a second "spin up Postgres for tests" mechanism alongside the one already in use — inconsistent, more to maintain. |
| A shell-level ephemeral container (`docker run` + trap cleanup, e.g. via `bats-core`) | Not recommended | Introduces an entirely new test framework/tool (bats) the team has never used, for a script the team can test just as well from the JVM side that already owns Docker lifecycle management. |

**Concrete shape of the new test** (for the requirements/roadmap phase to size, not to lock in): a new IT class (e.g. `DbMigrationScriptsIT`) that (a) starts a `PostgreSQLContainer<>("postgres:16")` (matching the prod Postgres major version) standing in for the "local" target, (b) runs Flyway against it to establish schema (Flyway is already a `pom.xml` dependency), (c) seeds representative rows via JDBC, (d) invokes the existing bash scripts (`db-import-local.sh`, and ideally a paired export against a second container to also exercise `pg_dump`) via `ProcessBuilder`, piping the `y` confirmation the script's `read -r -p` prompt expects and setting `LOCAL_DATABASE_URL` to the container's mapped `postgresql://` connection string, then (e) asserts row counts / `RESTART IDENTITY CASCADE` behavior survive a TRUNCATE-and-reload round trip, including a second consecutive run to confirm idempotency.

**One real prerequisite to flag, not a library gap:** the scripts shell out to `psql`/`pg_dump` client binaries, which must be on the **host** `PATH` running the JVM (Testcontainers only manages the *server* container, not client tooling) — true locally today (Homebrew `postgresql@16`, per `docs/DB-MIGRATION.md` prerequisites) but unverified in CI. GitHub's `ubuntu-latest` runner ships PostgreSQL server + client packages preinstalled (the service is just not started by default), so `psql`/`pg_dump` are very likely already on `PATH` in `ci-railway.yml`'s `test-backend` job — but this should be confirmed with a cheap `which psql pg_dump` sanity step (or an explicit `apt-get install -y postgresql-client` fallback line) the first time this IT is wired into CI, rather than assumed.

## What NOT to Add

| Avoid | Why | Use Instead |
|-------|-----|--------------|
| Any React football-pitch/formation npm package (`react-soccer-lineup`, `@withqwerty/campos-react`, or similar) | All current candidates are pre-1.0/beta with low adoption (1,100 and effectively 0 weekly downloads respectively) and solve "render a fixed XI," not "overlay preferred vs. actual position data across flexible team sizes" — the actual v4.0 need. Adding one trades a small amount of markup-writing for a real dependency-maintenance and API-mismatch liability. | Hand-rolled inline SVG pitch + a small position→coordinate lookup table per team size, styled with existing Tailwind/shadcn conventions |
| Any charting/dataviz library (Recharts, Nivo, D3 as a direct dep, Chart.js, victory, etc.) | Nothing in v4.0 requires charts — only proportional bars/gradients and a positional dot-plot, both already solved with plain CSS/SVG elsewhere in this codebase (`PositionBreakdownTable`) | Continue the existing "compute `opacity`/position inline, render with Tailwind + raw `rgba()`" pattern |
| Playwright / Puppeteer / any headless-browser screenshot automation | No recurring screenshot-generation need yet — this is a one-time-per-redesign manual task; automating it now is solving a problem that doesn't exist | Manual browser screenshots, same as every prior README image |
| A new e2e/visual-regression test framework of any kind | Same as above — out of scope for v4.0, not requested, no existing infra to build on | N/A |
| A throwaway `docker-compose.yml` service or a new shell test framework (e.g. `bats-core`) for the DB-migration IT | Duplicates the Testcontainers lifecycle-management the backend already uses; introduces a second, inconsistent "ephemeral Postgres for tests" mechanism | `PostgreSQLContainer` + JUnit 5, matching every existing backend IT |
| Bumping `testcontainers-bom` (currently `1.21.0`; `2.0.5` exists upstream) as part of this milestone | Out of scope — the existing pin already supports `postgres:16` fine (proven by 37+ passing ITs); a major-version bump is an unrelated maintenance task with its own risk surface, not something v4.0's UI/test scope calls for | Leave pinned at `1.21.0` for this milestone; revisit as a separate tech-debt item if ever needed |
| Any new frontend state-management, animation, or drag-and-drop library for the pitch view | v4.0 is a *visualization* of preferred-vs-actual position, not an editable tactics board (drag-and-drop is explicitly out of this milestone's scope per PROJECT.md) | Static SVG rendering, no interactivity library needed |

## Version Compatibility

| Package | Compatible With | Notes |
|---------|-----------------|-------|
| Tailwind v4.2.1 / shadcn 3.8.5 / React 19.2.0 (all already pinned) | Each other, already proven in production | No version changes needed for any v4.0 UI work |
| `org.testcontainers:postgresql` via `testcontainers-bom:1.21.0` | `postgres:16` Docker image (matches prod Postgres 16 exactly) | Already proven by 37+ existing ITs; no bump needed for the new DB-migration IT |
| Host `psql`/`pg_dump` (Homebrew `postgresql@16` locally) | Must independently exist on any CI runner running the new IT | Testcontainers manages the *server* container only — client binaries are a host/runner concern, not a Testcontainers concern |

## Sources

- `backend/pom.xml`, `frontend/package.json`, `backend/src/main/java/com/futbold/player/Position.java`, `frontend/src/features/stats/PositionBreakdownTable.tsx`, `backend/src/test/java/com/futbold/playerview/PlayerViewControllerIT.java`, `scripts/db-import-local.sh`, `docs/DB-MIGRATION.md`, `.github/workflows/ci-railway.yml`, `README.md` — direct codebase inspection (HIGH confidence)
- `npm view react-soccer-lineup version time.modified peerDependencies` + `api.npmjs.org/downloads/point/last-month/react-soccer-lineup` — npm registry, live query 2026-07-18 (HIGH confidence for version/downloads facts)
- `npm view @withqwerty/campos-react` / `svg-football-pitch` / `react-football-formation` — npm registry, live query 2026-07-18, confirms non-existence/unpublished status (HIGH confidence)
- https://raw.githubusercontent.com/giustini/react-soccer-lineup/master/README.md — API shape (Squad/Team types, position keys, size props) (MEDIUM confidence — WebFetch summary of README, not hand-verified against source)
- https://github.com/davidsmith2/svg-football-pitch — confirmed low-adoption GitHub-only project (MEDIUM confidence)
- WebSearch: "Testcontainers postgres bash script pg_dump psql integration test" — confirms Testcontainers init-script/exec patterns for Postgres (MEDIUM confidence, cross-referenced with existing codebase pattern which is HIGH confidence)
- WebSearch: GitHub Actions `ubuntu-latest` runner image PostgreSQL preinstall status — https://github.com/actions/runner-images (MEDIUM confidence — general claim confirmed, exact client-binary PATH presence not independently verified against a live runner in this research pass; flagged as a to-verify item, not asserted as fact)
- Maven Central `testcontainers-bom` version check (confirms `1.21.0` pinned vs. `2.0.5` latest upstream) — informational only, no action recommended this milestone

---
*Stack research for: Futbold v4.0 (roster/position/match-view redesign + DB-migration ephemeral-Postgres test)*
*Researched: 2026-07-18*
