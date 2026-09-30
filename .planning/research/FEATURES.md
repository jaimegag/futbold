# Feature Landscape

**Domain:** Existing app (Futbold) - v5.7 roster avatar link + README/CLAUDE.md docs refresh
**Researched:** 2026-09-30
**Scope:** Only the three v5.7 targets. No backend/schema change (V16 stays free).

Confidence: HIGH for repo-derived findings (read from source, PROJECT.md, images). MEDIUM-HIGH for the a11y pattern (well-established "redundant link" practice, from training knowledge, not re-fetched).

---

## 1. Roster avatar link (`/roster` -> `/players/{id}`)

### Current state (read from source)
- `columns.tsx` `photo` column renders a bare `<PlayerAvatar>`; `PlayerTable.tsx` mobile card renders a bare `<PlayerAvatar size="sm">`. Neither is interactive.
- The Name cell in both renderers is `<Link to={/players/${id}}>` with `hover:underline`, a `focus-visible` ring, and, for deactivated players, `opacity-50 line-through pointer-events-none`.
- `PlayerAvatar` has no link awareness and is also used outside the roster (`TopPerformersTable` tie rows), so linking must NOT become its default.
- `PlayerTable.test.tsx` `namesInOrder()` reads row order via `getAllByRole('link')` + `textContent`, and its comment states the Name link is "the only `<a>` in either renderer". An unhidden avatar link (empty text) would silently break 4+ ordering tests.

### Table stakes

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Whole avatar (full circle, photo or initials fallback) is the click/tap target, in both desktop table and phone card stack | Photo beside a name that links is universally expected to link; it is the ask | Low | Wrap `PlayerAvatar` in `<Link to={/players/${id}} className="inline-flex shrink-0 rounded-full">`. `shrink-0` matters in the phone flex row. Do not make the whole `<td>` or card clickable (would swallow the action buttons) |
| Single tab stop per player: avatar link is `tabIndex={-1}` + `aria-hidden="true"` | Two adjacent links to the same URL is the WCAG-flagged "redundant link" anti-pattern; the name link already gives keyboard/AT users the destination | Low | Standard pattern for image-next-to-title links. The name link stays the one focusable, named link. Mouse/touch users still get the avatar target |
| Accessible name comes from the name link only | `PlayerAvatar` sets `alt={name}` on the image; if the avatar link were exposed, AT would announce the name twice | Low | Hiding the avatar link from AT avoids duplicate announcement; no new `aria-label` needed |
| Hover cue on the avatar | Name gets `hover:underline`; an avatar with no cue does not read as clickable | Low | Anchor gives `cursor: pointer` for free. Add a subtle cue only: e.g. `transition` + `hover:ring-[#8b1c1c]`-style ring-colour shift or `hover:opacity-90` on the wrapper. Keep the existing platinum ring default. No underline equivalent exists; do not invent a tooltip |
| Deactivated rows: avatar mirrors the name exactly (`pointer-events-none`, same dimming via the existing row `opacity-60`) | Name is already mouse-inert for inactive players. A live avatar would silently become the only clickable route to an inactive player, a behaviour change nobody asked for | Low | Decision to record in CONTEXT: mirror, don't improve. Note `pointer-events-none` only blocks pointer input; keyboard can still reach the name link, unchanged by this work |
| Existing tests keep passing unedited | `namesInOrder` depends on the avatar link being excluded from the `link` role | Low | `aria-hidden` removes it from `getAllByRole('link')` by default in Testing Library, so no existing assertion changes. Verify by running the suite, not by assuming |
| New tests: avatar anchor present with `href="/players/{id}"` in BOTH renderers; absent/inert for inactive | Regression guard for the actual ask | Low | Query by `container.querySelector('a[href="/players/1"][aria-hidden="true"]')`, not by role. Red-check per memory note: revert the wrap and confirm the test fails |

### Differentiators
None warranted. This is a small consistency fix; adding more would exceed the ask.

### Anti-features (do NOT build)

| Anti-Feature | Why Avoid | Instead |
|--------------|-----------|---------|
| Avatar link that is also keyboard-focusable with its own `aria-label` | Two tab stops to one URL per row (24+ extra stops on a roster); duplicate AT announcements | `tabIndex={-1}` + `aria-hidden` |
| Linking player names app-wide (Stats, Matches, Cards, timelines) | Operator explicitly declined | Only `/roster` links, as today |
| Making `PlayerAvatar` itself link by default, or adding an `href` prop used everywhere | Changes `TopPerformersTable` and other consumers | New small wrapper used at the two roster call sites (or a local helper in `features/roster/`) |
| Whole-row / whole-card click target | Collides with Edit / Deactivate / Get Link / Delete buttons | Avatar + name only |
| Tooltip ("View player") on the avatar | Redundant with the adjacent name; extra hover-only UI that phones cannot show | None |
| Browser-only verification gating truncation-style checks | Not relevant here, but per CLAUDE.md jsdom cannot see layout | A quick real-browser look at 390px that the avatar does not squash (`shrink-0`) and at 1280px that hover cue shows is enough; no new automated layout test |

### Dependencies on existing code
- `PlayerAvatar.tsx` (unchanged), `columns.tsx` photo cell, `PlayerTable.tsx` card-stack row, `PlayerTable.test.tsx` (`namesInOrder` contract).
- Route `/players/:id` already dual-auth; manager session lands on the full view. No router change.
- Native `confirm()` is irrelevant (no new confirm).

**Complexity: Low (about 2 small file edits + 1-2 tests).** One phase, no research needed.

---

## 2. README refresh

### 2a. Inventory: Features list vs what actually shipped

Current README "Features" has 7 bullets, essentially frozen at v1.x/v2.x. Checked against PROJECT.md Validated + `App.tsx` routes (`/login`, `/players/:id`, `/tournaments`, `/tournaments/:id`, `/roster`, `/matches`, `/matches/:id`, `/stats`, `/cards`, `/import`).

**Stale or incomplete existing bullets**

| README bullet | What is wrong / missing |
|---------------|-------------------------|
| Roster management | Omits preferred vs actual positions (actual derived from match minutes), 16-code pitch-ordered position vocabulary, deactivated players pinned below active, phone card stack |
| Tournaments | Omits penalty shootouts on tied cup matches, manager-flagged **active tournament** (drives default filters), squad size 7/9/11, game duration (powers % Min) |
| Match tracking | Omits the chronological **match event timeline** (read-first, goals/cards/subs, Show-substitutions toggle), centered-score scoreboard, penalty notation, `/matches` filters (Season + Tournament multi-select) |
| Player stats | Says only "goals, assists, minutes per position". Missing: Min/Game and % Min, multi-select combined totals, **position heat matrix or pitch diagram**, Top Performers podium (top three ranks, ties shown, "+N more") |
| SubTime CSV import | Missing: import history log, LF/RF to LCM/RCM mapping, OUT-only substitution lines, Google Sheets CSV cleanup script (`scripts/csv-cleanup.sh`) |
| Player cards | Fine core, but omits download-as-image / native share, the `/cards` full-roster grid with the shared By Tournament / By Season / All Time filter |
| Manager auth | Omits optional **read-only viewer** role (only mentioned later under First Login) |

**Shipped but entirely absent from Features**

| Missing feature | Source |
|-----------------|--------|
| Private player link: `/players/{id}?token=` read-only page with Stats / Card / **Pitch** toggle, one shared filter, match history, tournaments list scoped to tournaments they played | v1.1, v3.3, v5.0, v5.5 |
| Get Link dialog: copy with feedback + downloadable QR code | v3.4, v5.6 |
| Mobile-first manager UI: hamburger drawer, card stacks below `md`, verified at 360/390px | v2.3, v4.x, v5.x |
| Player photos in Cloudflare R2 (local-volume fallback) | v2.2 |
| Data migration scripts Railway / Cloud SQL / local with type-to-confirm guard | v2.7, v3.6 |

**Recommendation:** rewrite Features as 8-10 bullets grouped by audience (Manager / Players), one line each, no REQ-IDs. Do not list internal/ops-only items (guard suites, archive policy). Drop counts and version-specific claims.

### 2b. Other stale README facts (found while inventorying)

| Item | Finding | Fix |
|------|---------|-----|
| Node prerequisite | README says `Node.js 18+`; Vite is `^7.3.1` (needs 20.19+); CI uses Node 24 | `Node.js 20.19+` (operator-specified) |
| GSD link | `github.com/jameshounshell/get-shit-done` (stale); project moved to GSD Core | `https://github.com/open-gsd/gsd-core` (npm `@opengsd/gsd-core`). Confidence HIGH (repo search result) |
| Runbook links | README never links `docs/DB-MIGRATION.md`, `docs/CLOUDFLARE-R2-SETUP.md` (nor `docs/CLOUD-RUN-COST.md`) | Add a short "More docs" / Operations list. Only the first two are in scope |
| Badges | Spring Boot 3.4 (pom 3.4.3), Java 21, React 19, Postgres 16 | Still correct; leave |
| `frontend/README.md` / `backend/README.md` | Not in scope; only touch if a link breaks | Leave |
| Screenshots section | Four images, all from 2026-07-25 (Phase 73, v4.0) | See 2c |
| Testing section | Absent entirely | See 2d |

### 2c. Screenshot audit (all four captured 2026-07-25 in commit `docs(73)`)

| Image | Verdict | Evidence |
|-------|---------|----------|
| `roster.png` | **Stale - retake (mandatory)** | Shows `LWB` / `RWB` badges: those codes no longer exist (V14 renamed to `LW`/`RW`; vocab is now 16 codes). Actions header visibly offset from row buttons (ROST-10 fixed in v5.1). Also crops before showing the inactive player group |
| `global-stats.png` | **Stale - retake (mandatory)** | Top Performers is the old bare two-row list; v4.4/v5.3 replaced it with weighted cards and a three-rank podium. "Actual Positions" area is pre-v4.4; now a heat matrix / pitch toggle |
| `player-card.png` | **Probably still valid - verify, retake only if differing** | Maroon + platinum palette, GLS/AST/GP stat boxes match the shipped design; card redesign was done in v2.6/v4.0. Cheap to retake in the same session since the demo DB is up anyway |
| `match-view.png` | **Stale/low-value - retake** | Shows the pre-timeline layout and is cropped at the squad list, so it never shows the match timeline (the v4.1 headline). Shows raw `SEMI_FINAL` enum text |
| `arch-*.png` (3) | Out of scope | Diagrams, unaffected |

**Worth adding (recommend exactly two, cap total at 6):**

| New screenshot | Why |
|----------------|-----|
| Match events timeline (crop of `/matches/{id}` events section) | Most distinctive match feature; absent from current images |
| Player page **Pitch** view (`/players/{id}` with Pitch toggle) | Newest player-facing surface (v5.5/5.6) and what a shared-link player actually sees; also shows the pitch graphic |

Do not add: phone-width shots (extra capture + repo weight for no README value), a Get Link/QR shot (see PII below), a /cards grid shot, import-flow shots.

**Hard constraints for capture (PII - the reason v4.0 recaptured):**
- Use `scripts/seed-demo.sh` -> `futbold_demo`. It is already current: seeds `LW`/`RW` (no `LWB`/`RWB`), fabricated "Riverbend FC" names, includes `match_events` and `player_match_position_minutes` (so timeline and pitch have data).
- Seed intentionally leaves `player_access_tokens` empty, so no real share link can appear. Do NOT screenshot the Get Link dialog with a generated token against the real DB.
- Branding env vars: launch with one-shot prefixes (`VITE_TEAM_NAME='Riverbend FC' npm run dev`, `SPRING_DATASOURCE_URL` override); never `export`. Check live process env, not `.env.local` (CLAUDE.md).
- Drop `futbold_demo` afterwards (CLAUDE.md requirement).
- Images are 150-350 KB each; PNG is fine, do not add a pipeline.
- Dynamic content trap: seed dates and "12 active / 1 inactive" counts must match what the image shows; retake rather than edit.

### 2d. README "Testing" section - what a good one contains (self-hosted app)

Keep it short (under ~30 lines). Table stakes:

| Content | Futbold-specific value |
|---------|------------------------|
| Fast path, no Docker | `cd backend && mvn -B test` (unit `*Test.java` only) |
| Full backend incl. integration tests | `cd backend && mvn -B verify` (Docker required; runs the 7 `*IT.java` Testcontainers classes; this is what CI runs) |
| Frontend | `cd frontend && npm run lint && npm test && npm run build` (`build` is the type-check; CI order is type-check -> lint -> unit) |
| Script/guard suites | `bash scripts/__tests__/<name>.test.sh`; prerequisites: `yq` (mikefarah) for the pom/workflow guard, Docker + `psql`/`pg_dump` for the DB-migration integration suite (skips with a banner locally when Docker is absent, hard-fails in CI). Point to `scripts/__tests__/README.md` for the full list rather than enumerating |
| What CI gates | Both deploy workflows run backend + frontend + scripts jobs and gate `deploy` on all three; deploys are manual `workflow_dispatch` |
| Prerequisite summary | Reuse the Prerequisites list; do not repeat it |

Differentiator (optional, one sentence): note that a hung or absent Docker prints SKIPPED for Docker-dependent suites locally, so run `docker info` before trusting a local green.

**Anti-features for the Testing section:** quoting test counts (frontend "44 files / 528 tests" rotates every milestone), coverage percentages, describing the TEST-08 guard internals (belongs in CLAUDE.md), a per-suite table (duplicates `scripts/__tests__/README.md` and will drift), CI badge churn.

### 2e. CLAUDE.md drift (verified against the repo)

| CLAUDE.md claim | Reality | Fix |
|-----------------|---------|-----|
| "Public routes: `/p/:token` player view and `/login`" (line ~757) | No `/p/:token` route exists. `/players/:id` (dual-auth: session for managers, `?token=` for external) plus `/tournaments` and `/tournaments/:id` are also outside `ProtectedRoute`; `/matches/:id` is inside it on purpose | Replace with `/players/:id?token=`, `/tournaments`, `/tournaments/:id`, `/login` outside; note `/matches/:id` inside (token users bounced) |
| "12 application tables across V1-V9 migrations" | **12 tables is still correct** (verified: 12 `CREATE TABLE`, last at V9). What is stale is the migration range: **15 migrations, V1-V15, next is V16** (V11-V15 add columns / a partial unique index only) | Keep "12 tables"; change the range/number framing. Do not "fix" 12 to a different number |
| Memory note: `/p/:token` also called out as stale | Same root cause as above | One edit covers both |

### Table stakes vs differentiators (docs work)

| Feature | Tier | Complexity | Notes |
|---------|------|------------|-------|
| Node 20.19+ prerequisite | Table stakes | Low | One line; a wrong Node version is the first thing a new self-hoster hits |
| Features list reflecting shipped product | Table stakes | Low | Text only |
| Retake roster + stats + match-view shots on synthetic data | Table stakes | Medium | Needs demo DB + dev servers + browser capture; roster shot otherwise shows nonexistent codes |
| Testing section | Table stakes | Low | Commands above |
| Runbook links (DB-MIGRATION, R2) and GSD link | Table stakes | Low | Verify with `doc-links.test.sh` |
| CLAUDE.md `/p/:token` and migration-range fix | Table stakes | Low | Text only; `doc-links.test.sh` covers CLAUDE.md links |
| Two new screenshots (timeline, Pitch) | Differentiator | Medium | Same capture session; marginal cost is small |
| Player-card re-verification | Differentiator | Low | Retake only if visibly different |

### Anti-features (docs)

| Anti-Feature | Why Avoid | Instead |
|--------------|-----------|---------|
| Rewriting Architecture/Deploy sections, re-exporting diagrams | Out of scope; diagrams are current (v3.6) | Leave untouched |
| Duplicating env-var tables or the test-suite list in the README | Drifts (this is how the README got stale) | Link to `frontend/README.md`, `backend/README.md`, `scripts/__tests__/README.md` |
| Marketing-style feature prose, per-milestone history | Changelog belongs in `.planning/MILESTONES.md` | One line per feature |
| Adding real team data/logos to screenshots | PII of minors (the v4.0 incident) | Synthetic Riverbend FC only |
| Building a doc-freshness guard/test for README content | Violates CLAUDE.md calibration rules 1 and 5; `doc-links.test.sh` already covers links | Run existing gate once |

---

## Feature Dependencies

```
Demo DB seed (scripts/seed-demo.sh, already current)
  -> dev servers with one-shot VITE_TEAM_NAME / SPRING_DATASOURCE_URL
  -> screenshots (roster, stats, match timeline, player Pitch, card)
  -> README Screenshots section
  -> drop futbold_demo

Avatar link (frontend change)  -- independent of docs; BUT roster.png should be captured after it lands
  (no visual change expected, so ordering is convenience, not a hard dependency)

README Testing/runbook links -> doc-links.test.sh (run in clean worktree per CLAUDE.md)
CLAUDE.md edits -> doc-links.test.sh + archive-policy.test.sh (table rows untouched, so no enumeration change)
```

## MVP Recommendation

Two phases, no more:

1. **Avatar link** (Low). Shared-wrapper or two inline edits; `aria-hidden` + `tabIndex={-1}`; mirror inactive inertness; 2-3 tests; run `npm run lint && npm test && npm run build`; real-browser glance at 390px and 1280px.
2. **Docs refresh** (Medium, dominated by screenshot capture). Text fixes (Node, GSD link, runbook links, Features, Testing) + CLAUDE.md two fixes + screenshots (retake roster, stats, match; verify card; add timeline + Pitch). Finish with `doc-links.test.sh` in a clean worktree and dropping `futbold_demo`.

Defer/decline: app-wide name linking, large-file refactors (operator), new CI/guard checks for docs, phone screenshots.

## Sources

- Repo (HIGH): `.planning/PROJECT.md` Validated list, `README.md`, `frontend/src/App.tsx`, `frontend/src/features/roster/{columns.tsx,PlayerTable.tsx,PlayerAvatar.tsx,PlayerRowActions.tsx,PlayerTable.test.tsx}`, `frontend/package.json` (vite ^7.3.1), `.github/workflows/ci-cloudrun.yml` (Node 24, `mvn verify`), `backend/pom.xml` (Spring Boot 3.4.3, Java 21), `scripts/seed-demo.sql`, `scripts/__tests__/README.md`, `backend/src/main/resources/db/migration` (V1-V15, 12 tables), the four screenshots (viewed).
- Web (HIGH, repo location): https://github.com/open-gsd/gsd-core (GSD Core, successor to gsd-build/get-shit-done).
- A11y pattern (MEDIUM-HIGH, training knowledge, not re-fetched): redundant adjacent links to the same destination should be collapsed to one tab stop, with the duplicate hidden from AT and removed from tab order (`aria-hidden="true"` + `tabindex="-1"`).
