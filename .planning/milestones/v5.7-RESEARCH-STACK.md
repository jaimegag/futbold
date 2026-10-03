# Technology Stack

**Project:** Futbold v5.7 "Roster Photo Link & Docs Refresh"
**Researched:** 2026-09-30
**Verdict:** No stack additions. No new dependencies, no version bumps. Everything needed is already installed; the work is one component wrap plus doc corrections.

## Recommended Stack (additions/changes: none)

### Core Framework
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| react-router-dom | 7.13.1 (installed, `^7.13.1`) | `<Link to={`/players/${id}`}>` around `PlayerAvatar` | Already imported in `columns.tsx` and `PlayerTable.tsx` for the name link; the avatar link is the same component, same route. HIGH confidence (read from `node_modules` and source). |
| React / Vite / Vitest / Testing Library | unchanged | Implementation + tests | Existing `PlayerTable.test.tsx` harness covers the change. |

### Database
No change. Migration count and table count verified below (docs only).

### Infrastructure
No change.

### Supporting Libraries
None. Do NOT add a screenshot tool (Playwright, Puppeteer), a markdown linter, or an image optimizer.

## Verified Facts for the Docs Work (use these exact values)

| Fact | Verified value | Source | Confidence |
|------|----------------|--------|------------|
| Vite minimum Node | **20.19+ or 22.12+** (installed vite 7.3.1 `engines.node` = `^20.19.0 \|\| >=22.12.0`) | https://vite.dev/guide/ ("Vite requires Node.js version 20.19+, 22.12+") and `frontend/node_modules/vite/package.json` | HIGH |
| CI Node | `'24'` (`ci-cloudrun.yml:62`, `ci-railway.yml:62,126`) | workflow files | HIGH |
| README Node line to write | "**Node.js 20.19+ or 22.12+** (CI runs Node 24)" replaces "Node.js 18+" (18 is EOL and cannot run Vite 7) | above | HIGH |
| Flyway migrations | **15**: `V1`–`V15` (V10 third-place constraint, V11 guest names, V12 penalty cols, V13 `squad_size`, V14 wing-back→winger rename, V15 `tournaments.is_active`) | `ls backend/src/main/resources/db/migration` | HIGH |
| Application tables | **12, unchanged**. `CREATE TABLE` counts: V1=9, V3=2 (`team_standings` + one more per CLAUDE.md), V9=1 = 12; V2, V4–V8, V10–V15 create none and no `DROP TABLE` exists | grep of migration SQL | HIGH |
| CLAUDE.md line 723 fix | Change "12 application tables across V1–V9 migrations" to "12 application tables across V1–V15 migrations". The table list and "12" are still correct; only the migration range is stale. (V10–V15 are all column/constraint changes.) | above | HIGH |
| CLAUDE.md line 757 fix | `/p/:token` is stale. Real route: `/players/:id` (`App.tsx:43`), public via `?token=` query param, dual-auth (session for managers, token for external), outside `ProtectedRoute`. Also matches user memory note "Player view route format". `/login` remains public. | `frontend/src/App.tsx` | HIGH |
| GSD toolchain | Package `@opengsd/gsd-core`, installed **1.15.0** (`~/.claude/gsd-core/VERSION`; npm latest also 1.15.0). Repo/homepage: **https://github.com/open-gsd/gsd-core** (issues: `/issues`). Install: `npx -y @opengsd/gsd-core@latest --claude --local`. | `npm view @opengsd/gsd-core` (repository.url, homepage) and `update.md` changelog link | HIGH |
| README "Built with GSD" fix | Replace `https://github.com/jameshounshell/get-shit-done` (archived predecessor) with `https://github.com/open-gsd/gsd-core`. | above | HIGH |
| Docs to link from README | `docs/DB-MIGRATION.md` (Railway/Cloud SQL/local export+import runbook) and `docs/CLOUDFLARE-R2-SETUP.md` (R2 photo storage runbook) both exist. The other three docs (`CLOUD-RUN-SETUP`, `RAILWAY-SETUP`, `CLOUD-RUN-COST`) are already or could be linked. | `ls docs/` | HIGH |

## Screenshot Capture: Existing Tooling Only

No new tooling. The Phase 73 (v4.0) method is the standing procedure (`.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/73-CONTEXT.md` D-07..D-09):

1. `bash scripts/seed-demo.sh` creates/seeds local `futbold_demo` (fabricated "Riverbend FC" data; it has a live-connection guard and refuses any non-local or non-`futbold_demo` target). It requires the backend to have been started once against `futbold_demo` so Flyway creates the schema (the script prints the exact command).
2. Start the backend against the demo DB with a one-shot env prefix: `SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo mvn -f backend/pom.xml spring-boot:run`.
3. Start the frontend with a one-shot prefix, never `export`: `VITE_TEAM_NAME='Riverbend FC' npm run dev` (shell env beats `.env.local`; CLAUDE.md "Shell env BEATS .env.local" section). Verify the live process, not the file: `ps eww -p $(lsof -ti :5173) | tr ' ' '\n' | grep VITE_`.
4. Drive with claude-in-chrome at a fixed desktop viewport; the four targets (retina 2x) are `roster.png`, `global-stats.png`, `player-card.png` (card-only crop), `match-view.png`. Note: a native `confirm()` freezes browser automation; none of the four screenshots needs deactivate/delete.
5. Afterwards drop the throwaway DB (CLAUDE.md Database section: `futbold_demo` must not linger) and use a throwaway terminal so no exported `VITE_*` leaks into later sessions.

The avatar-link change is visible in the roster screenshot only as a hover/underline nuance, so capture screenshots AFTER the avatar change lands only if the roster shot should reflect it; otherwise order is irrelevant. `arch-*.png` diagrams are not app screenshots and stay as-is.

## Avatar Link: Integration Notes (no dependency; these decide correctness)

- **Files:** `frontend/src/features/roster/columns.tsx` (photo cell, ~line 35) and `PlayerTable.tsx` (card stack, ~line 128). Wrap `<PlayerAvatar/>` in `<Link to={`/players/${id}`}>` at the call sites. Do NOT change `PlayerAvatar.tsx` itself: it is also used by `PlayerTradingCard`, `AggregateStatsTable` and `TopPerformersTable`, where an unwanted link would be a regression.
- **Mirror the name link's inactive behavior:** name link uses `pointer-events-none` (+ `opacity-50 line-through`) when `!player.active`; give the avatar link `pointer-events-none` for inactive players too, so both links are consistently dead.
- **Duplicate-link accessibility/test hazard:** two adjacent links to the same URL create a duplicate tab stop and an unnamed link (the `<img alt>` or initials fallback is the only text). Make the avatar link a pointer-only affordance: `aria-hidden="true"` and `tabIndex={-1}` (the name link remains the accessible/keyboard target). This also keeps existing tests valid: `PlayerTable.test.tsx` (~lines 282, 508) reads row order via `getAllByRole('link')` and its comment says the name link is "the only `<a>` in either renderer"; `aria-hidden` elements are excluded by Testing Library's default role query, so those assertions still pass. Update that comment, and add new tests that query the avatar link with `{ hidden: true }` or via `container.querySelector`, asserting `href="/players/<id>"` in both the table and card-stack renderers.
- **Focus ring/hover:** reuse the name link's `focus-visible` classes only if the link stays focusable; with `tabIndex=-1` it is unnecessary.
- **Red-check the new tests** (revert the wrap and confirm they fail), per project memory.
- **Gate:** `cd frontend && npm run lint && npm run test && npm run build` must be green (CLAUDE.md frontend gate; full parallel vitest is flaky on this box, use `--no-file-parallelism` for the true result).
- **Doc-link gate:** README and CLAUDE.md are in the `doc-links.test.sh` scan set; any new `docs/...` path cited must resolve. Run `bash scripts/__tests__/doc-links.test.sh` after the README edit. README edits also affect `ci-wiring`/other script suites only if they cite workflow names, so run `test-scripts`-equivalent suites locally if in doubt.

## README Content Sync Notes (from reading README.md)

- **Features list** is missing: player-card/`/players/:id?token=` private link flow and R2-hosted photos, tournament `is_active`, penalty shootouts (V12), guest players (V11), viewer account, Stats page, `/cards` page. Add only what the code already ships; the PROJECT.md "Validated" section is the source of truth.
- **Testing section (new):** `cd backend && mvn -B test` (unit, no Docker) vs `mvn -B verify` (adds the seven `*IT.java` Testcontainers tests, Docker required); `cd frontend && npm run lint && npm run test && npm run build`; `bash scripts/__tests__/*.test.sh` for script suites (needs `yq`; DB-migration integration suite needs Docker + `psql`/`pg_dump`). Note: no Maven wrapper, use `mvn`.
- **Prerequisites:** add `yq` (mikefarah) only under the Testing section, not as a core prerequisite.
- Tech badges ("Spring Boot 3.4", "Java 21", "React 19", "PostgreSQL 16") are already correct; do not touch.

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Avatar link | Wrap at roster call sites with router `<Link>` | Add `href`/`linkTo` prop to `PlayerAvatar` | Shared component is reused in 4 places; a prop adds API surface for one caller |
| Avatar link a11y | `aria-hidden` + `tabIndex=-1` | Independent labelled link (`aria-label`) | Duplicate tab stop and double announcement; breaks the positional `getAllByRole('link')` test helpers |
| Screenshots | claude-in-chrome + `seed-demo.sh` (existing) | Playwright script | New dependency and CI surface for a manually refreshed asset; CLAUDE.md calibration says don't build machinery for a one-developer project |
| Node prerequisite | Document `20.19+ or 22.12+` | Add `engines` to `frontend/package.json` or `.nvmrc` | Out of scope for a docs fix; Vite already enforces its own `engines` on install |

## Installation

```bash
# Nothing to install. No package.json or pom.xml changes in this milestone.
```

## What NOT to Add

- No new npm/Maven dependencies, no version bumps (Vite 7.3.1, react-router-dom 7.13.1, Spring Boot 3.4.3 stay).
- No Flyway migration (no schema change; table count stays 12).
- No screenshot automation script, no new guard or test for README/CLAUDE.md wording (per CLAUDE.md calibration rules 1 and 5; the existing doc-links gate is sufficient).

## Sources

- https://vite.dev/guide/ (Vite Node requirement; HIGH)
- `/Users/jaime/workspace/futbold/frontend/node_modules/vite/package.json` (`engines.node`; HIGH)
- `npm view @opengsd/gsd-core` (repository, homepage, version 1.15.0; HIGH) and `~/.claude/gsd-core/VERSION`
- `/Users/jaime/workspace/futbold/backend/src/main/resources/db/migration/` (15 files; 12 `CREATE TABLE`; HIGH)
- `/Users/jaime/workspace/futbold/frontend/src/App.tsx`, `features/roster/{columns.tsx,PlayerTable.tsx,PlayerAvatar.tsx,PlayerTable.test.tsx}` (HIGH)
- `/Users/jaime/workspace/futbold/.planning/milestones/v4.0-phases/73-readme-screenshot-refresh/73-CONTEXT.md` (capture method; HIGH)
