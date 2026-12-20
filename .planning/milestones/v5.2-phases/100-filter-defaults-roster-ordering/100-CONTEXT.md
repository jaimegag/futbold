# Phase 100: Filter Defaults & Roster Ordering - Context

**Gathered:** 2026-09-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Correct the option order and default selection of the two duplicated stats-filter controls, and
make deactivated players sort below active ones on `/roster` under every sort state.

**In scope:** the `/cards` tab bar (`CardsPage.tsx`); the trading card's own `Select`
(`PlayerTradingCard.tsx`, uncontrolled mode only); the row ordering in `PlayerTable.tsx` (desktop
`BrandTable` and the `md:hidden` card stack, which share one row model); a shared constant for the
option order; in-phase amendment of the CARD-21/CARD-22 and ROADMAP text this discussion overrode.

**Out of scope:** `StatsPage.tsx` — it **already ships** the chosen order (`:104-108`) and the
chosen default tab (`:31`), so this phase changes it not at all; CARD-F1 (collapsing the two filter
implementations onto one shared component); any backend, schema or Flyway change (**V16 stays
free**); the deactivated-row *styling*, which stays as-is per the REQUIREMENTS scope note.

**This is a frontend-only phase.** CLAUDE.md's frontend gate
(`cd frontend && npm run lint && npm run test && npm run build`) is mandatory.

</domain>

<decisions>
## Implementation Decisions

### Filter option order and default (CARD-21, CARD-22)

- **D-100-01: The order is `By Tournament, By Season, All Time`** on both the `/cards` tab bar
  (`CardsPage.tsx:13-17`) and the card's uncontrolled `Select` (`PlayerTradingCard.tsx:270-272`).
  This **overrides CARD-21/CARD-22's written order** (`By Season, By Tournament, All Time`). Chosen
  because `StatsPage.tsx:104-108` already ships exactly this order, so aligning to it makes all
  three surfaces agree while leaving `/stats` untouched. The operator's stated complaint — All Time
  reading first when it should read last — is satisfied either way; All Time goes rightmost.
  — **Reversibility:** reversible — a literal array order at two call sites plus one shared const.

- **D-100-02: The default tab is `by-tournament`** on both surfaces. `CardsPage.tsx:20` and
  `PlayerTradingCard.tsx:52` both read `useState<Tab>('all-time')` today. This **overrides
  CARD-21/CARD-22's "opens on By Season"**. `StatsPage.tsx:31` already defaults to `by-tournament`,
  so after this phase all three surfaces share one order *and* one default.
  **Consequence to record:** nothing in this phase will make "opens on By Season" true — By Season
  becomes the middle option and is never the default. That inversion is why D-100-10 amends the text
  rather than leaving it.

- **D-100-03: The preselected tournament is the active-flagged one, else the most recently
  created** — i.e. reuse `/stats`' `defaultTournamentSelection` (Phase 92 D-06) rather than the bare
  `tournaments[0]` both card surfaces seed today.
  **Measured, not assumed — this decision is inert today and the operator chose it knowingly:**
  all four tournaments in the dev database read `is_active = f`, and the flag is written by
  *nothing* except `TournamentService.activate()`/`.deactivate()` (`:95`, `:112`) — not by tournament
  creation, not by the CSV import, not by the first match. So `defaultTournamentSelection` has always
  fallen through to `tournaments[0]`, and both options produce the identical result until the
  operator first uses the star control on `/tournaments`. At most one tournament can be active
  (V15's `tournaments_is_active_unique` partial index).
  — **Reversibility:** reversible — one helper call at two seeding sites.

- **D-100-04: On the card, the active tournament is used only when it appears in that player's
  played-in list; otherwise that player's most recently played-in tournament wins.** The card's
  list is player-scoped (D-98-02, `findByPlayerSquadMembership`), so the globally-active tournament
  may legitimately be absent for a given player. The fallback is exactly today's D-98-05 behaviour
  (`ORDER BY t.createdAt DESC`, take `[0]`), so no player loses a meaningful default.
  Rejected: falling back to All Time (two cards on one screen would open on different tabs);
  ignoring the flag on the card entirely (the card would disagree with the page embedding it).

- **D-100-05: When the tournament list resolves empty, fall back to All Time.** Reaches a brand-new
  team with no tournaments, and on the card a squad player with no appearances yet. Without this,
  By Tournament as the default turns D-98-04's accepted empty state (no dropdown, stats `—`,
  disabled export) from a place you navigate to into the landing state.
  **CONSEQUENCE the planner must implement deliberately:** both existing seed-once effects are
  guarded on `length > 0` (`CardsPage.tsx:49`, `PlayerTradingCard.tsx:169`), so they never fire in
  the empty case — the fallback needs its own path. It must also not fight
  `PlayerTradingCard.tsx:187-190` (WR-01), which resets both seed guards when `token`/`playerId`
  changes so the card re-seeds for a second player.

### Shared definition — and the CARD-F1 boundary

- **D-100-06: Extract the ordered option list ONLY.** One shared const of the three options in
  order, imported by both call sites; the two components stay entirely separate. This makes the
  order — the thing that drifted — impossible to diverge again, without partly doing CARD-F1.
  CARD-F1 (collapsing both filter implementations and the three copy-pasted season-seeding blocks
  onto one definition) **remains deferred out of v5.2** and is not started here.
  Note for the planner: `defaultTournamentSelection` is currently `export`ed from
  `StatsPage.tsx:23` and D-100-03 gives it two more consumers. Relocating it to a shared module is
  Claude's discretion; leaving it in place and importing across features is acceptable but worth a
  deliberate choice rather than an accident.

### Roster ordering (ROST-11)

- **D-100-07: Silent reorder — no new UI.** Deactivated rows already carry `opacity-60`,
  `bg-muted/30` and a struck-through `pointer-events-none` name link in both the desktop table
  (`PlayerTable.tsx:58-62`) and the card stack (`:84-88`); once contiguous they read as a group
  without a separator or label. Rejected: a visible boundary — new UI on a surface shipped from
  Phase 71's approved sketch, needing a correct form in both the table and the stack.

- **D-100-08: The grouping lives in the sort, never in the data array.** REQUIREMENTS' scope note
  is explicit: a fix applied to the row array before the table is defeated by the first header
  click. Both renderers iterate the same `table.getRowModel().rows` (`PlayerTable.tsx:78`), so one
  correct fix covers desktop and mobile.
  **Constraint the planner must solve:** `columns.tsx` has **no `active`/status column** — the
  columns are `photo`, `jerseyNumber`, `name`, `positions`, `actualRole`, `actions`. A TanStack
  `SortingState` entry references a column id, so pinning "deactivated last" as a leading sort
  requires either a hidden column or a wrapped `onSortingChange`. Mechanism is Claude's discretion;
  the *property* — grouping holds under every sort state and every direction — is not.

- **D-100-09: The default view changes too, and that is intended.** Under the current default sort
  (`jerseyNumber` ascending, `PlayerTable.tsx:29-31`) the one deactivated player, **#6 Dorian
  Wells**, renders second from the top. After this phase he renders last. ROST-11 says
  "regardless of which column is sorted", which includes the initial state.

### Requirements amendment

- **D-100-10: Amend `.planning/REQUIREMENTS.md` (CARD-21, CARD-22) and `.planning/ROADMAP.md`
  (Phase 100 success criteria 1 and 2) in-phase** to the order and default actually being built,
  noting the override. Precedent: 85-06 and 87-02 both restated criteria in-phase. Without this,
  `/gsd-verify-work` reads criteria that the shipped code deliberately contradicts.
  **Hard constraint:** the REQUIREMENTS traceability `Status` column is a parsed enum — only
  `Pending`, `In Progress`, `Gaps Found`, `Complete`. Put the override nuance in a footnote beneath
  the table, never in a Status cell, and never add a column (CLAUDE.md, twice).

### Verification

- **D-100-11: Verify against the real dev `futbold` database, augmented through the app — never by
  SQL.** The two states the dev data cannot currently reach are created via the UI: click the star
  on `/tournaments` to exercise D-100-03's active-flag branch, and add a player with no squad
  membership to exercise D-100-05. Reversible, and it exercises the real validation path — the
  D-99-10 precedent. `futbold_demo` still exists but was not chosen; **do not run
  `scripts/seed-demo.sh`**, which `TRUNCATE`s and would destroy rows hand-seeded in Phases 98/99
  (CLAUDE.md actively recommends re-running it — that advice is wrong here).
  **Undo the augmentation when the check is done.**

- **D-100-12: Strengthen the ROST-11 fixture with a second deactivation, high in the sort range.**
  Measured: the sole inactive player is **#6 Dorian Wells**, who is already *low* — 2nd under
  jersey-ascending and 4th under name-ascending, so he discriminates well under ascending sorts but
  barely moves under descending ones, where a low number already sits near the bottom. Deactivating
  a **high** player as the second (e.g. **#50 Owen Marsh**, first under both jersey-descending and
  name-descending) brackets the range: every sort direction then has an inactive row the old
  behaviour would place near the top. The operator chose "a second, low-jersey player"; this is that
  intent corrected against the measured data, not a substitution of it.
  **Why this matters:** Phase 99's D-99-07 found all four of Test E's fixtures ranked *identically*
  before and after the change — the test stayed green while proving nothing. A non-discriminating
  fixture is the recorded failure mode on this project.

- **D-100-13: Pin all four filter behaviours in vitest**, plus a `PlayerTable` ordering test using a
  fixture that genuinely flips: option order, the `by-tournament` default, active-flag-wins
  selection, and the All-Time fallback on an empty list. jsdom cannot observe *layout*, but it can
  assert selection state, option sequence in the DOM, and row order off the row model — so these are
  legitimate unit assertions, not layout claims.

- **D-100-14: CARD-22 is confirmed under BOTH a token URL and a manager session.** The token URL
  shape is **`/players/:id?token=…`**, built by `buildTokenHref` and minted from `/roster` →
  Get Link. **CLAUDE.md's `/p/:token` is stale** — do not follow it.

- **D-100-15: Start dev servers with one-shot env prefixes, never `export`.** Both `:5173` and
  `:8080` are down as of this discussion. An exported `VITE_*`/`SPRING_DATASOURCE_URL` silently
  rebrands or re-points every later run in that shell while `.env.local` still reads correctly —
  a documented, previously costly failure (CLAUDE.md § UI Components).

### Claude's Discretion

- The mechanism for pinning deactivated-last in TanStack sorting state (hidden column vs wrapped
  `onSortingChange`), provided the property holds under every sort state and direction.
- Where the shared option-order const lives, and whether `defaultTournamentSelection` relocates out
  of `StatsPage.tsx` to a shared module.
- Query-key naming, test names, and the exact shape of the empty-list fallback path.
- Which specific high-sorting player is deactivated for the D-100-12 fixture, provided it sorts near
  the top under descending sorts.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` § Phase 100 — goal, five success criteria, `**UI hint**: yes`.
  Criteria 1 and 2 are amended by D-100-10.
- `.planning/REQUIREMENTS.md` — CARD-21, CARD-22, ROST-11, plus the § Scope Notes entries for the
  filter duplication and for ROST-11 being a sort-precedence change. CARD-21/CARD-22 are amended by
  D-100-10; CARD-F1 under § Future Requirements stays deferred.

### The two filter call sites (CARD-21, CARD-22)
- `frontend/src/features/cards/CardsPage.tsx` — `:11-17` the `Tab` type and tabs array (order);
  `:20` the `'all-time'` default; `:43` season sort; `:45-61` the two seed-once effects;
  `:63-65` `isEmptySelection`; `:167-173` the controlled mount that makes D-98-03 true
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — `:21` the `Tab` type; `:52` the
  `'all-time'` default; `:144-145` the `isControlled` branch; `:155-161` the player-scoped
  tournaments query; `:167-181` the two seed-once effects; `:187-190` the **WR-01 reset** D-100-05
  must not fight; `:265-274` the uncontrolled `Select` and its option order; `:287` the
  `tournaments.length > 0` guard behind D-98-04's empty state
- `frontend/src/features/stats/StatsPage.tsx` — `:23-29` **`defaultTournamentSelection`, the helper
  D-100-03 reuses**; `:31` the `by-tournament` default; `:104-108` **the tab order D-100-01 adopts**.
  This file is the reference implementation and **is not modified by this phase**.
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — `:211` manager mount, `:252` token
  mount, both uncontrolled; this is CARD-22's actual surface

### Roster ordering (ROST-11)
- `frontend/src/features/roster/PlayerTable.tsx` — `:29-31` the default `SortingState`;
  `:35-42` the table instance and `getSortedRowModel`; `:54-63` the desktop `BrandTable`;
  `:72-151` the `md:hidden` card stack, iterating **the same** `table.getRowModel().rows`
- `frontend/src/features/roster/columns.tsx` — the six column defs; **note there is no `active`
  column**, which is the constraint in D-100-08
- `frontend/src/features/roster/RosterPage.tsx` — `:22-25` fetches all players and `:121` passes
  them unfiltered, so deactivated rows are genuinely present in the table

### Tournament ordering and the active flag (D-100-03)
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` — `:29-34` `findAll()`;
  `:79-108` `activate()` and its `saveAndFlush` ordering rationale; `:110-113` `deactivate()`.
  **These two methods are the only writers of the flag in the whole backend.**
- `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` —
  `findAllByOrderByCreatedAtDesc()`, `findByActiveTrue()`, and `findByPlayerSquadMembership`
  (`ORDER BY t.createdAt DESC`, the card's player-scoped list)
- `backend/src/main/resources/db/migration/V15__add_is_active_to_tournaments.sql` — the partial
  unique index guaranteeing at most one active tournament
- `frontend/src/features/tournament/TournamentRowActions.tsx:45-69` — the `Star`/`StarOff` control
  that is the *only* way to set the flag; needed to exercise D-100-03 during verification

### Existing tests that change
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` — `:520-528` the `switchToTab`
  helper and `:537`/`:555` its callers, which assume the `all-time` default; `:125-156` the
  per-auth-mode option assertions
- `frontend/src/features/cards/CardsPage.test.tsx` — `:112`, `:128`, `:136`, `:153` the By
  Season / By Tournament trigger tests
- `frontend/src/features/roster/PlayerTable.test.tsx` — `:58-77` the default `aria-sort` test;
  currently holds **no row-order assertion**, so ROST-11's coverage is additive

### Prior decisions still binding
- `.planning/milestones/v5.1-phases/98-player-card-mobile-polish/98-CONTEXT.md` — D-98-02
  ("played in" = a `match_squads` row), D-98-03 (`/cards` mounts the card controlled), D-98-04 (the
  accepted empty state), D-98-05 (`createdAt DESC` seeding, the D-100-04 fallback)
- `.planning/milestones/v5.0-phases/92-stats-page-defaults-mobile-readability/92-CONTEXT.md` —
  D-06 (`defaultTournamentSelection`), D-12 (By Season seeds the newest season independently of the
  active flag)
- `.planning/milestones/v5.1-phases/99-position-vocabulary-reorder/99-CONTEXT.md` — D-99-07 (the
  non-discriminating-fixture failure this phase's D-100-12 guards against) and D-99-10 (the
  `seed-demo.sh` destructiveness warning)

### Project rules
- `CLAUDE.md` § Testing & Verification — the mandatory frontend gate; this phase touches `frontend/`
- `CLAUDE.md` § UI Components — jsdom cannot observe layout or rendered order; shell env beats
  `.env.local` invisibly
- `CLAUDE.md` § GSD parses these planning tables / § REQUIREMENTS.md Status enum — both constrain
  D-100-10's edit
- `CLAUDE.md` § Database — **its `futbold_demo` "recreate with seed-demo.sh" advice is dangerous
  here** (D-100-11); § Authentication's `/p/:token` route is **stale** (D-100-14)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`defaultTournamentSelection` already exists and is tested** (`StatsPage.tsx:23-29`) — D-100-03
  is a reuse, not new logic.
- **`/stats` is a complete working reference** for the target order *and* default; it needs no
  change, so it doubles as the oracle the two card surfaces are being brought into line with.
- **The seed-once ref pattern is established and identical** at all three sites, including the
  WR-01 reset that handles card re-use across players.
- **Both renderers already share one row model**, so a correct sort fix reaches the desktop table
  and the mobile card stack with no second implementation (`PlayerTable.tsx:78`).

### Established Patterns
- **The three-way filter is deliberately duplicated, not shared** — only the low-level
  `MultiSelectDropdown` is common. D-100-06 extracts the *order* without disturbing that shape.
- **Presentation order and ranking order are distinct intents here** (D-99-05): the roster's
  Preferred column is pitch-ordered while Actual is minutes-ordered. ROST-11 is about *row* order
  and touches neither.
- **Empty states on the card are silent, not annotated** (D-98-04) — stats read `—`, the dropdown
  is simply absent, export is disabled. D-100-05 changes which tab you land on, not that treatment.

### Integration Points
- `CardsPage.tsx` — tabs array, default tab, tournament seeding, empty-list fallback
- `PlayerTradingCard.tsx` — `Select` option order, default tab, player-scoped seeding with the
  D-100-04 fallback, empty-list fallback
- A new shared const module for the ordered options (D-100-06)
- `PlayerTable.tsx` (+ possibly `columns.tsx`) — the sort pin
- `.planning/REQUIREMENTS.md` and `.planning/ROADMAP.md` — the D-100-10 amendment
- **No backend change, no Flyway migration — V16 stays free.**

</code_context>

<specifics>
## Specific Ideas

- The operator's own framing for the default: *"by tournament goes first so it defaults to the
  latest tournament."* D-100-03 and D-100-04 are that sentence made precise — "latest" resolved to
  active-flag-first-else-newest, and "the player's latest" where the card's list is player-scoped.
- **The operator did not know the active-tournament flag existed**, and asked whether it is set
  automatically after the first game is created or imported. It is not: it is manual-only, via an
  unlabeled ghost `Star` icon sitting between Edit and Delete in the `/tournaments` row actions.
  Nothing has ever been flagged active in the dev data. D-100-03 was chosen with that known.
- **Measured dev-data states, for whoever verifies:** 4 tournaments (none active, newest is id 10
  `Tournament-04` / 2026-27), 2 seasons (`2026-27`, `2025-26`), 11 active + 1 inactive player (#6 Dorian
  Wells), and **zero** players without a `match_squads` row — which is why D-100-05's empty-list
  case has to be created before it can be seen.

</specifics>

<deferred>
## Deferred Ideas

- **The active-tournament control is undiscoverable.** It is an unlabeled ghost star among the
  Edit/Delete icons, with no legend, and the concept is invisible while nothing is flagged — the
  `Active` badge only appears *after* you have already found the control. The operator did not know
  the feature existed. Worth its own phase (a label, a hint, or surfacing "no active tournament"
  somewhere); explicitly **not** started here, since it is a new capability rather than a
  clarification of CARD-21/CARD-22.
- **CARD-F1** — collapse the two filter implementations and the three copy-pasted season-seeding
  blocks onto one definition. Already recorded under REQUIREMENTS § Future Requirements; D-100-06
  deliberately stops short of it.
- **CLAUDE.md § Authentication cites `/p/:token`**, but the live route is `/players/:id?token=`
  (`App.tsx:43`, `buildTokenHref`). A one-line documentation correction, unrelated to this phase's
  requirements — noted so it is not lost.

### Reviewed Todos (not folded)
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — matched
  at 0.6 on generic keywords only. **Not folded:** a gsd-core tooling monitor with no application
  surface, and already named in REQUIREMENTS § Out of Scope for v5.2. Same disposition Phases 96, 98
  and 99 each recorded.
- `.planning/todos/pending/2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md` — matched at 0.6
  on generic keywords only. **Not folded:** a documentation-staleness note scheduled for the v5.2
  close or the next `/gsd-update`, with no application surface.

</deferred>

---

*Phase: 100-Filter Defaults & Roster Ordering*
*Context gathered: 2026-09-20*
