# Phase 92: Stats Page Defaults & Mobile Readability - Context

**Gathered:** 2026-09-09
**Status:** Ready for planning

<domain>
## Phase Boundary

A manager-set **active tournament** flag becomes the thing the Stats page opens on, replacing
creation order. The "By Season" dropdown's source is diagnosed and corrected so a season exists
because a *tournament* exists, not because stats were imported. The player match-breakdown overlay
stops overflowing at phone widths.

**Full stack, unlike Phase 90.** This phase adds a column and a Flyway migration (V15), two new
endpoints, and a DTO field — where Phase 90 was frontend-only. Surfaces touched:
`Tournament.java` / `TournamentDto` / `TournamentService` / `TournamentController`,
`PlayerMatchStatRepository` (or a tournament-sourced replacement for `findDistinctSeasons()`),
`types/tournament.ts`, `TournamentTable.tsx` / `TournamentRowActions.tsx`, `StatsPage.tsx`,
`PlayerMatchBreakdownDialog.tsx`.

**Not in this phase:** any change to what the Stats tables *show* (Phase 90 shipped that); the
`/matches` rework (Phase 94); player-facing token access (Phase 93); making `season` a required
field on tournaments; any change to `BrandTable`, `badgeVariants`, or the position vocabulary.

**Sequencing fence:** ROADMAP marks `**UI hint**: yes`, so `/gsd-ui-phase 92` runs BETWEEN this
discussion and `/gsd-plan-phase 92`. Two surfaces need a design contract before planning: the
active-tournament badge in the tournaments list (D-04) and the below-`sm` card stack in the
breakdown dialog (D-13).

</domain>

<decisions>
## Implementation Decisions

### Active tournament flag (TOUR-06)

- **D-01: The manager sets the active tournament from a ROW ACTION, not from the tournament form.
  This DIVERGES from ROADMAP criterion 1 and the divergence is deliberate.**
  `PATCH /api/tournaments/{id}/activate` and `PATCH /api/tournaments/{id}/deactivate`, following
  this project's established reversible-state verb shape (CLAUDE.md §"API Conventions":
  `PATCH /{id}/deactivate` / `PATCH /{id}/reactivate`, no `confirm()` needed because reversible).
  ROADMAP §"Phase 92" criterion 1 reads *"from the tournament form"*; the operator's ruling, verbatim:
  *"Simplicity and better fit trumps whatever was said before in the roadmap. Seems like #2 is a
  better fit than #1."*
  **Restate criterion 1 IN-PHASE**, on the Phase 90 D-08 / Phase 87 D-05 precedent — amend the
  ROADMAP text to *"Manager can mark any one tournament as the active tournament, and change which
  one is active, from the tournaments list"*, with this rationale inline. Do not leave the roadmap
  asserting an unbuilt mechanism.
  **Rejected:** the form checkbox (matches the criterion's literal wording and is one round-trip, but
  buries a state toggle inside a full `PUT` instead of the standalone reversible verb the codebase
  already has); both surfaces (two write paths into the same invariant).
  — **Reversibility:** reversible.

- **D-02: `/deactivate` exists — "no tournament is active" must stay reachable.**
  Mirrors the player convention exactly. Required for coherence with D-03: if the migration leaves
  everything inactive but the UI can only ever *activate*, the initial state becomes unreachable
  after the first click. "The season is over and nothing is current" is a real state.
  **Rejected:** activate-only (one fewer endpoint and test, at the cost of a one-way door).
  — **Reversibility:** reversible.

- **D-03: The V15 migration backfills NOTHING — every tournament starts inactive.**
  The flag means "the manager said so", never "the migration guessed". The Stats page falls back
  (D-06) until one is flagged, so nothing is broken in the interim; it costs one click after deploy.
  **Rejected:** backfilling the latest `start_date` — on the real dev data that is tournament id 8
  (2026-07-01, null season, 1 match, **zero stat rows**), i.e. it would reproduce the exact defect
  STAT-15 exists to fix; backfilling the newest tournament that has stats (id 7) — lands somewhere
  useful on day one but bakes a ranking heuristic into a migration whose whole purpose is to replace
  ranking heuristics with an explicit flag.
  — **Reversibility:** the migration itself is one-way in the ordinary Flyway sense (V15 is applied
  and versioned); the *choice not to backfill* is trivially reversible with a follow-up UPDATE.

- **D-04: The active tournament is visible in the tournaments list as a BADGE on the active row, in both `TournamentTable` and its below-`md` card stack.**
  Without it the flag is invisible state and the manager would have to open each row to find which
  one is active. The badge is a **status indicator only** — it is not the control.
  **Rejected:** form/menu state only (smallest diff, but no at-a-glance answer to "which one is
  active?").
  **Note for `/gsd-ui-phase 92`:** CLAUDE.md's flex-`<Badge>` trap applies if the badge carries any
  bounded text — `badgeVariants` opens with `inline-flex`, so `truncate` on the Badge itself is
  inert. Check computed `display`, not the tag.
  — **Reversibility:** reversible.

- **D-05: The at-most-one invariant is enforced BOTH by a transactional service and by a Postgres
  partial unique index.**
  The `@Transactional` activate method sets the target active and clears whichever row was active;
  V15 additionally creates `CREATE UNIQUE INDEX ... ON tournaments (is_active) WHERE is_active`, so a
  second active row is impossible even from `psql`, a bad import, or a future code path that forgets
  the clear step. ROADMAP criterion 2 requires enforcement "by the backend rather than only by the
  UI" — this satisfies it twice, with the index as the closed property rather than a procedure
  anyone must remember to call.
  **Rejected:** service logic alone (satisfies the criterion as literally worded, but nothing stops a
  second row going true outside that one method); index alone with a 409 on conflict (fewer moving
  parts, but forces a deactivate-then-activate two-step to switch tournaments).
  **Calibration note:** this is *not* a guard-against-sabotage case that CLAUDE.md's rule 1 forbids —
  a partial index is one line of DDL that closes an accident class (a second write path added later),
  not a checker built to defeat the repo owner.
  — **Reversibility:** reversible.

### Stats page seeding (STAT-15)

- **D-06: When NO tournament is active, "By Tournament" keeps today's `tournaments[0]` fallback.**
  `StatsPage.tsx:38-43` seeds from `tournamentsApi.getAll()`, which is
  `findAllByOrderByCreatedAtDesc()`. With an active tournament, seed that one; without, fall back
  unchanged. Nothing regresses on day one, the page is never blank, and flagging a tournament is a
  strict improvement over the status quo.
  **Known and accepted:** until the manager flags one, the page still lands on tournament id 8 — the
  seasonless, statless one. That is the STAT-15 symptom, reachable for exactly as long as it takes
  to click once.
  **Rejected:** seeding empty with a "No active tournament set" prompt (makes the missing flag
  visible, at the cost of a blank Stats page immediately after deploy); falling back to the newest
  tournament that *has* stats (a better guess, but a second ranking rule living beside the flag that
  replaces it).
  — **Reversibility:** reversible.

- **D-07: `isActive` rides on the existing `TournamentResponse` — no new GET endpoint.**
  Add the boolean to `TournamentDto.TournamentResponse` and to `frontend/src/types/tournament.ts`.
  `StatsPage.tsx:28-31` and `TournamentTable` both already hold these rows, so the seeding (D-06) and
  the badge (D-04) both come free with zero extra requests.
  **Rejected:** `GET /api/tournaments/active` (explicit and cheap for an id-only caller, but adds a
  second request on the Stats page while the table still needs the per-row flag anyway).
  — **Reversibility:** reversible.

- **D-08: Seeding stays SEED-ONCE-PER-MOUNT. Activating a tournament does NOT re-seed an open
  Stats page.**
  The `seededTournaments` / `seededSeasons` refs and the comment at `StatsPage.tsx:35-36` — *"Seed
  the default selection exactly once when options first load. After that, raw selection state is the
  source of truth — 'Clear' empties it"* — are deliberate and stay.
  **Rejected:** re-seeding when the tournaments query invalidates (feels more live, but stomps a
  selection the manager made by hand and fights the existing design).
  — **Reversibility:** reversible.

### Season list (STAT-16)

- **D-09: The diagnosis is proven by STAGING the gap first, because the current dev data cannot
  reproduce it.**
  Measured against the live dev DB on 2026-09-08 (aggregates only, no names read): three
  tournaments — id 8 (null season, 1 match, 0 stat rows), id 7 (`2025-26`, 3 matches), id 4
  (`2025-26`, 4 matches). `findDistinctSeasons()` returns `2025-26` only. **Note the trap:** id 8 is
  excluded by `WHERE t.season IS NOT NULL`, not by the `PlayerMatchStat` join — so the live data as
  it stands does *not* demonstrate the suspected cause. Create a tournament with a real season and no
  imported stats, confirm the season is absent from `GET /api/stats/seasons`, then fix and confirm it
  appears. This satisfies ROADMAP criterion 4's "confirmed against live data first".
  **Rejected:** querying and reasoning without a staged row (would have to argue from the query text,
  which is what the roadmap declined to accept); a failing Testcontainers IT as the primary evidence
  (strongest and it stays in CI — but it is a synthetic DB, not "live data" as the criterion words
  it; keep it as *additional* regression cover, not as the diagnosis).
  — **Reversibility:** reversible.

- **D-10: After diagnosis confirms it, the season list is sourced from `tournaments.season`, not
  from `PlayerMatchStat`.**
  `SELECT DISTINCT season FROM tournaments WHERE season IS NOT NULL ORDER BY season DESC`, replacing
  `PlayerMatchStatRepository.findDistinctSeasons()`'s
  `SELECT DISTINCT t.season FROM PlayerMatchStat pms JOIN pms.match m JOIN m.tournament t …`.
  A season exists because a tournament exists, not because a CSV was imported.
  **This is conditional on D-09.** ROADMAP criterion 4 scopes STAT-16 reproduce-then-fix; if the live
  diagnosis shows a different cause, that finding outranks this decision and the fix moves.
  **Rejected:** a UNION of both sources (stat rows always join back to a tournament, so the union is
  provably the tournament set — strictly more code for the same answer).
  — **Reversibility:** reversible.

- **D-11: A season with a tournament but no imported stats is selectable, and renders the ordinary
  empty state.** No greying out, no "(no stats)" annotation. "This season exists and has no stats
  yet" is true, actionable (go import a CSV), and is precisely the state a manager occupies at the
  start of every season.
  **Rejected:** disabling or annotating the option (needs a per-season stat count from the backend —
  a new query for a cosmetic gain).
  — **Reversibility:** reversible.

- **D-12: "By Season" stays independent of the active flag — it seeds the newest season, per
  STAT-16 as written.** The two tabs are seeded by two different rules on purpose: By Tournament
  follows the flag (D-06), By Season sorts descending and seeds `[0]` (`StatsPage.tsx:33,45-51`).
  **Rejected:** driving both tabs from the active tournament's season (arguably more coherent as
  "what I'm running now", but it reverses STAT-16's stated outcome, needs another restatement, and
  degrades when the active tournament has a null season — which id 8 does); active-season-if-set
  with a newest fallback (handles both, at the cost of two seeding rules to reason about and test in
  one dropdown).
  — **Reversibility:** reversible.

### Mobile breakdown overlay (UX-14)

- **D-13: Below `sm`, the breakdown table becomes a CARD STACK. This DIVERGES from ROADMAP
  criterion 5's wording and the divergence is deliberate.**
  Mirror the `PlayerTable.tsx:72+` shape (`md:hidden space-y-2`, `data-testid`, per-card
  `bg-white rounded-md border p-3`) — one card per match, date + opponent as the header, goals /
  assists / minutes and the position chips beneath. Criterion 5 says *"the player match-breakdown
  overlay's **stats table** stays fully inside the dialog"*; below the breakpoint there will be no
  table. **Restate criterion 5 IN-PHASE** to the property actually required: *nothing in the
  breakdown overlay escapes the dialog to the right at 360px or 390px, and the per-match data is
  readable without horizontal scrolling.*
  Phase 90's D-09 already rejected the alternative on this exact family of surface: side-scrolling a
  grid is "the canonical example of not usable".
  **Rejected:** clipped horizontal scroll (the smallest diff, and it satisfies UX-14's letter —
  nothing escapes right — but it leaves you side-scrolling a six-column grid on a phone); hiding
  columns below `sm` (middle ground, but invents a per-breakpoint column policy that exists nowhere
  else in this app).
  — **Reversibility:** reversible.

- **D-14: The `DialogContent` width override is DELETED, not repaired, and a wider cap is set at the `sm` breakpoint.**
  `PlayerMatchBreakdownDialog.tsx:53` currently reads
  `w-[50vw] max-w-[50vw] sm:w-[50vw] sm:max-w-[50vw]` — the `sm:` variants are byte-identical to the
  base, so there is no mobile behaviour at all and the dialog is ~195px wide at 390px. shadcn's own
  `DialogContent` base (`dialog.tsx:62`) is already `w-full max-w-[calc(100%-2rem)] … sm:max-w-lg`,
  which is correct at phone widths; the override is what breaks it. Drop the base classes entirely
  and set only the desktop width at `sm:` (`sm:max-w-3xl` or similar — exact value is the UI phase's
  call).
  **Rejected:** keeping an override with genuinely-differing variants
  (`w-[calc(100%-2rem)] sm:w-[50vw] …`) — minimal diff and closest to author intent, but it
  hand-rolls a width the component already gets right.
  — **Reversibility:** reversible.

- **D-15: `min-w-0` is added to the `overflow-x-auto` div REGARDLESS of the card stack.**
  `DialogContent` is `grid`, so `PlayerMatchBreakdownDialog.tsx:77`'s `overflow-x-auto` div is a grid
  item with `min-width: auto` and cannot clip. The card stack removes the table below `sm`, but the
  table still renders at `sm+` inside the same grid container — the bug is live there too, just at a
  width where it does not yet bite. REQUIREMENTS.md is explicit that fixing either cause alone leaves
  the defect.
  **Rejected:** treating the card stack as making it moot (smaller diff, leaves a known latent layout
  bug in the file).
  — **Reversibility:** reversible.

- **D-16: Proof is the LIVE `/stats` page driven in Chrome at 360px and 390px, with screenshots.**
  Phase 90 D-10 exactly: seed `futbold_demo` (`bash scripts/seed-demo.sh`), log in, open the
  breakdown dialog from an `AggregateStatsTable` row, capture at both widths. This exercises the real
  component tree with the real class list — the only thing that would have caught the Phase 87
  `<Badge>` defect, where a passing test and a plausible-looking computed style coexisted with a
  broken render. Screenshots live in the phase directory during the phase and are deleted at
  milestone close (Phase 90 D-11).
  **Rejected:** a scratch Tailwind-CDN page (CLAUDE.md's quickest route and needs no auth — but it
  tests a *copy* of the markup, so it can pass while the shipped page differs); adding a
  `scrollWidth` vs `clientWidth` assertion via `javascript_tool` (turns the verdict into a number
  rather than a judgement about an image — genuinely better evidence, but not required; the planner
  may add it, see Discretion).
  — **Reversibility:** reversible.

### Claude's Discretion

- The exact `sm:` width cap in D-14 (`sm:max-w-3xl` vs another value) — deferred to
  `/gsd-ui-phase 92`.
- Whether the D-16 browser session also captures a `scrollWidth` vs `clientWidth` measurement
  alongside the screenshots. Raised, judged better evidence, not made mandatory.
- Whether `is_active` is exposed on `Create`/`Update` request records at all, or strictly through the
  two PATCH verbs. D-01 chose the verbs as the *manager-facing* route; whether the write DTOs also
  carry the field is an implementation call.
- Whether the active tournament sorts first in `findAllByOrderByCreatedAtDesc()`, or the badge alone
  carries the signal.
- The vitest layer's shape for the new surfaces. CLAUDE.md's calibration rules bound this: Phase 90
  D-12's negative structural assertions are the precedent, and jsdom cannot observe the D-13/D-14/D-15
  layout facts at all.
- Whether the backend invariant (D-05) gets an `*IT.java` test. `TournamentControllerIT` already
  exists; the partial index only fails under a real Postgres, so a unit test cannot reach it.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### This phase's requirements and scope
- `.planning/ROADMAP.md` §"Phase 92: Stats Page Defaults & Mobile Readability" — the goal and five
  success criteria. **Criteria 1 and 5 are restated in-phase by D-01 and D-13** — read those
  decisions before treating either criterion as literal.
- `.planning/REQUIREMENTS.md` §"Stats Defaults" / §"Mobile & Layout" — TOUR-06, STAT-15, STAT-16,
  UX-14 in full, plus the §"Notes on scope" entries for STAT-16 (reproduce-then-fix) and UX-14 (its
  two independent causes, both required).

### Prior decisions this phase is bound by
- `.planning/milestones/v4.4-phases/90-stats-page-product-pass/90-CONTEXT.md` — **D-08** (the
  in-phase criterion-restatement pattern that D-01 and D-13 both follow); **D-09** ("side-scrolling
  a grid is the canonical example of not usable", the basis for D-13); **D-10** (live-page-in-Chrome
  proof, which D-16 repeats); **D-11** (screenshots deleted at milestone close); **D-12** (negative
  structural assertions only); **D-04** (sketch/capture runs against `futbold_demo`, never real data).
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-CONTEXT.md` — D-05, the original in-phase
  restatement precedent.
- `CLAUDE.md` §"API Conventions" — `PATCH /{id}/deactivate` + `/reactivate`, no `confirm()` because
  reversible; 409 with a JSON error body for conflicts. D-01 and D-02 follow this shape directly.
- `CLAUDE.md` §"UI Components" — the `truncate`-on-`<button>` and flex-`<Badge>` traps ("check
  computed `display`, not the tag"; "assert the negative, not the positive"). Relevant to D-04's badge
  and to any bounded text in D-13's cards.
- `CLAUDE.md` §"Testing & Verification" — the **mandatory** frontend gate
  (`cd frontend && npm run lint && npm run test`, plus `npm run build` for the type-check) this phase
  must run and stay green on; `mvn -B test` for backend units and `mvn -B verify` (Docker) for the
  ITs; and the calibration rules that bound how much test/guard work D-05 and the discretion items
  may generate.
- `CLAUDE.md` §"Canonical CRUD Pattern" — Entity → Repository → Service → Controller,
  `ResponseStatusException` from the service, `DataIntegrityViolationException` caught and re-thrown
  as 409. D-05's partial index can surface as exactly that.
- `CLAUDE.md` §"Database" — 12 application tables, V1–V14 exist so **the new migration is V15**; do
  not add tables without a migration; `futbold_demo` is throwaway, drop it after a capture session.
- `CLAUDE.md` §"Form Patterns" — `open` in the `useEffect` deps for Radix dialog resets (relevant if
  any form work lands), `z.number()` + `valueAsNumber`, never `z.coerce.number()`.

### Design precedent
- `.claude/skills/sketch-findings-futbold/SKILL.md` §"Surface 2 — Stats page product pass" — this is
  **app chrome, not card chrome**: light `PageShell` ground `#f8fafc`, `BrandTable` maroon `#8b1c1c`,
  white rows; use `sources/themes/app-light.css`, never `sources/themes/default.css`.

### Code the phase touches
- `backend/src/main/java/com/futbold/tournament/Tournament.java` — the entity gaining `is_active`
  (`squadSize` at `:37-38` is the most recent precedent for adding a nullable column).
- `backend/src/main/java/com/futbold/tournament/TournamentDto.java` `:14-23` — `TournamentResponse`,
  where D-07's `isActive` lands.
- `backend/src/main/java/com/futbold/tournament/TournamentService.java` — `findAll()` uses
  `findAllByOrderByCreatedAtDesc()`; `create`/`update`/`delete` show the established
  `@Transactional` + `ResponseStatusException` + `DataIntegrityViolationException` → 409 shape.
- `backend/src/main/java/com/futbold/tournament/TournamentController.java` — `@RequestMapping
  ("/api/tournaments")`; no `@PatchMapping` exists on this controller yet, so D-01's two verbs are
  the first.
- `backend/src/main/java/com/futbold/stats/PlayerMatchStatRepository.java` `:65-66` — the
  `findDistinctSeasons()` query D-10 replaces.
- `backend/src/main/java/com/futbold/stats/AggregateStatsController.java` `:21` —
  `GET /api/stats/seasons`, the endpoint D-09 checks before and after.
- `backend/src/main/resources/db/migration/` — V1 through **V14**; the next is V15.
  `V13__add_squad_size_to_tournaments.sql` is the closest precedent for a tournaments-table column add.
- `frontend/src/types/tournament.ts` — the `Tournament` interface gaining `isActive`.
- `frontend/src/features/tournament/TournamentTable.tsx` / `TournamentRowActions.tsx` — D-04's badge
  and D-01's menu items.
- `frontend/src/features/tournament/useTournamentMutations.ts` — the `useMutation` +
  `invalidateQueries` hook file the two new verbs extend.
- `frontend/src/features/stats/StatsPage.tsx` `:16` (default tab), `:28-31` (the tournaments query
  D-07 rides on), `:33` (season sort), `:35-51` (the two seed-once effects D-06/D-08/D-12 govern).
- `frontend/src/features/stats/PlayerMatchBreakdownDialog.tsx` `:53` (the D-14 width override),
  `:77` (the D-15 `overflow-x-auto` div), `:78-112` (the six-column table D-13 restructures below
  `sm`).
- `frontend/src/components/ui/dialog.tsx` `:62` — the `DialogContent` base
  (`grid w-full max-w-[calc(100%-2rem)] … sm:max-w-lg`), which is both why D-15's bug exists and why
  D-14 can simply delete the override.
- `frontend/src/features/roster/PlayerTable.tsx` `:72+` — the reference `md:hidden` card-stack shape
  D-13 mirrors.
- `frontend/src/features/match/MatchDetailPage.test.tsx` — the durable negative-assertion form, if
  the vitest layer needs one.
- `backend/src/test/java/.../TournamentControllerIT.java` — the existing IT that D-05's invariant
  would extend.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`PATCH /{id}/deactivate` + `/reactivate` on players** — the exact verb shape, mutation-hook
  shape, and no-confirm UX policy D-01/D-02 copy. Nothing new is being invented here.
- **`PlayerTable.tsx:72+`** — the `md:hidden space-y-2` card stack with `data-testid` and per-card
  `bg-white rounded-md border p-3`. D-13's stack is this shape at `sm` instead of `md`.
- **shadcn `DialogContent`'s own base classes** — already `w-full max-w-[calc(100%-2rem)]` with an
  `sm:` cap, i.e. already correct at 390px. D-14 is a deletion, not an addition.
- **`useTournamentMutations.ts`** — the established `useMutation` + `invalidateQueries` file the two
  new verbs slot into; no new hook file needed.
- **`V13__add_squad_size_to_tournaments.sql`** — the precedent for a nullable column added to
  `tournaments`, including how the backfill decision was recorded (V13 backfilled 7; D-03 backfills
  nothing, deliberately).

### Established Patterns
- `DialogContent` is `display: grid`. Every direct child is a grid item with `min-width: auto`, so
  any `overflow-*` child inside a dialog needs `min-w-0` to clip. This is the same family of defect as
  CLAUDE.md's `<button>` and flex-`<Badge>` traps — the container's *computed display* is the
  variable, never the tag.
- jsdom has no layout engine: **no vitest test in this repo can observe the UX-14 defect.** Assert
  structure negatively; verify layout in a real browser.
- Seed-once-per-mount with a `useRef` guard is the deliberate `StatsPage` idiom (D-08), not an
  oversight — the comment at `:35-36` says so.
- Two write paths into one invariant is the failure mode D-01 and D-05 are both shaped to avoid:
  one manager-facing verb, one database-level closed property.

### Integration Points
- `tournamentsApi.getAll()` is consumed by BOTH `StatsPage` (for the dropdown) and the tournaments
  list, which is why D-07's single DTO field serves D-04 and D-06 at once with no extra request.
- `AggregateStatsTable`'s row click is what opens `PlayerMatchBreakdownDialog` — the entry point
  D-16's browser session drives to reach the overlay.
- `GET /api/stats/seasons` (`AggregateStatsController:21`) is the single consumer of
  `findDistinctSeasons()`, so D-10's source swap has exactly one caller.
- Activating/deactivating must invalidate `queryKeys.tournaments.all` — the same key `StatsPage`
  reads. D-08 means an already-mounted Stats page will not re-seed from that invalidation, which is
  intended, not a bug to fix later.

</code_context>

<specifics>
## Specific Ideas

- The operator's ruling on D-01, verbatim: *"Simplicity and better fit trumps whatever was said
  before in the roadmap. Seems like #2 is a better fit than #1."* This is a standing signal for this
  phase — where a roadmap sentence and the codebase's own established shape disagree, the codebase
  shape wins and the roadmap gets restated. Planning must not reopen D-01 on the grounds that the
  ROADMAP says "form".
- **Live dev-DB measurement taken 2026-09-08** (aggregates only, no player names read), the factual
  basis for D-03, D-06 and D-09:

  | Tournament | Season | Matches | Stat rows | Created |
  |---|---|---|---|---|
  | id 8 | *null* | 1 | 0 | 2026-07-01 |
  | id 7 | `2025-26` | 3 | — | 2026-03-21 |
  | id 4 | `2025-26` | 4 | — | 2026-03-15 |

  Season totals: `null` → 1 tournament / 0 stat rows; `2025-26` → 2 tournaments / 60 stat rows.
  `findAllByOrderByCreatedAtDesc()[0]` is therefore **id 8**, a seasonless tournament with one match
  and no stats — which is exactly what STAT-15 describes landing on. Re-measure before relying on
  these figures; the dev DB changes.

</specifics>

<deferred>
## Deferred Ideas

- **Making `season` required on tournaments.** Tournament id 8 has a null season and is invisible to
  the By Season tab as a direct consequence. Correct today (season is optional in both the schema and
  `TournamentForm`'s Zod schema), but it means a seasonless tournament silently cannot be reached
  through that tab. Out of scope for D-10; would need its own backfill.
- **Driving other surfaces off the active flag** — a default filter on `/matches`, or sorting the
  tournaments list active-first. Raised while discussing D-06; `/matches` is Phase 94's subject and
  the sort is listed under Discretion rather than promised.
- **Per-season stat counts in the season dropdown** — rejected as D-11 for this phase. Cheap to
  revisit if the empty-state proves confusing in daily use.

### Reviewed Todos (not folded)
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core
  defect 2 (`milestone_name` read path). Tooling, not application code; standing monitor-only under
  the 2026-08-22 operator decision, re-reproduced on 1.13.0 on 2026-09-07. Matched at 0.6 on generic
  keywords only ("defect, one, only, phase, against"), the same non-match Phase 90 recorded.

</deferred>

---

*Phase: 92-stats-page-defaults-mobile-readability*
*Context gathered: 2026-09-09*
