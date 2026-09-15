# Phase 93: Player-Facing Tournament Access - Context

**Gathered:** 2026-09-12
**Status:** Ready for planning

<domain>
## Phase Boundary

A token-holding player — someone with a `/players/{id}?token={uuid}` share link and **no account** —
can browse tournaments read-only: a list scoped to tournaments they played in, and a tournament's
detail view with standings, matches and bracket. No surface a token user reaches links through to
match detail.

**Full stack.** Backend: four new GETs under the existing `/api/player/{token}/**` prefix, plus a
player-scoping change to one shipped endpoint. Frontend: two routes move out of `ProtectedRoute`
into the dual-auth shape `PlayerDetailPage` already uses, token threading through three link sites,
and match-detail links suppressed at three render sites.

**Two authentication worlds, and this phase only touches the second.** `MANAGER` and `VIEWER` log in
at `/login` and hold a `JSESSIONID`; they call `/api/tournaments`, `/api/matches`, `/api/stats/**`
and **never pass a token**. A player holds only a UUID in a URL; every call they make goes to
`/api/player/{uuid}/...` and is resolved by `PlayerViewInterceptor`. Nothing in this phase changes
the session world's behaviour except where explicitly noted (D-13's `/login` redirect).

**Not in this phase:** the `/matches` rework (Phase 94); the `failsafe-binding` corpus paydown
(Phase 95); any write access for token users; any change to what the trading card shows or how its
filters seed (deferred, see below); `VIEW-F1` (players seeing matches they did not play in — the
list is the scoped surface, the tournament detail is not).

**Sequencing fence:** ROADMAP marks `**UI hint**: yes`, so `/gsd-ui-phase 93` runs BETWEEN this
discussion and `/gsd-plan-phase 93`. Two surfaces need a design contract: the player chrome on the
tournament pages (D-12) and the inert match row (D-16).

</domain>

<decisions>
## Implementation Decisions

### Tournament list scope (VIEW-07) — the roadmap's mandated open decision

- **D-01: The token tournaments list is PLAYER-SCOPED. This REVERSES the shipped D-02
  ("Return global tournament list — no player filtering", `PlayerViewController.java:109`).**
  A token holder sees only tournaments they were part of. The operator's stated ideal, chosen over
  the shipped fallback with the following rationale — which is what `.planning/ROADMAP.md` and
  `.planning/REQUIREMENTS.md` both required be written down rather than flipped silently.

  **Rationale, grounded in live dev data measured 2026-09-11** (aggregates and one `created_at`
  column only; no player names read):

  | Tournament | Season | Format | Matches | Squad rows |
  |---|---|---|---|---|
  | id 10 `UATourney` | 2026-27 | LEAGUE | **0** | — |
  | id 8 | *null* | LEAGUE | 1 | 1 SCHEDULED → **0** |
  | id 7 `EDP Spring Classic` | 2025-26 | CUP | 3 | 9 / 8 / 8 |
  | id 4 `EDP Futures Spring 2026` | 2025-26 | LEAGUE | 4 | 12 / 12 / 11, 1 SCHEDULED → **0** |

  12 players, every one with squad rows; 9 cover two tournaments, 3 cover one. **Squad rows exist
  only for COMPLETED matches** — both SCHEDULED matches have zero. So scoping shows every player
  2 of 4 tournaments, and hides ids 8 and 10 from everyone.

  The cost is real and accepted: a newly created tournament is invisible to all players until its
  first squad is recorded. That is the correct trade — a player's list answers "what have I been
  part of", and a fixture list for an event nobody has played is the manager's concern, not theirs.

  **Rejected:** keeping D-02's global list (zero backend change, and the upcoming 2026-27 tournament
  stays visible — but it shows a player every tournament the team has ever run, which is what the
  operator asked to move away from); player-scoped *plus* any tournament with a future or scheduled
  match (keeps "what's next" visible, at the cost of a second rule inside one query and a list whose
  membership changes meaning row to row).
  — **Reversibility:** reversible — one query swap behind one endpoint, no schema change, no
  published contract beyond this app's own frontend.

- **D-02: "Played in" means a `match_squads` row — was on the team sheet.**
  Not a `player_match_stats` row. True even for a match where the player logged zero minutes.
  Identical to the stats definition on today's data — all 8 matches have squad count equal to stat
  count, both landing from the same SubTime CSV import — so this picks the semantically right source
  rather than a different answer.
  **Rejected:** `player_match_stats` (same result today, same join shape as
  `TournamentRepository.findDistinctSeasons()`; diverges only if a squad is ever recorded without
  stats, in which case squad membership is the truer answer anyway).
  — **Reversibility:** reversible.

- **D-03: When a player has NO qualifying tournaments, the list renders an empty state, not a
  fallback.** Wording along the lines of *"No tournaments yet — check back after your first match."*
  The state is real and reachable: a player who joins mid-season has zero squad rows until a CSV
  lands.
  **Rejected:** falling back to the global list when the scoped one is empty (never a blank page, but
  it makes the scoping rule conditional — two behaviours to reason about, test, and explain, and it
  shows the most-new player the most data).
  — **Reversibility:** reversible.

- **D-04: The scoping changes the EXISTING `/api/player/{token}/tournaments` endpoint. D-02 is
  reversed once, in one place — no second endpoint.**
  That endpoint has exactly one consumer today: `PlayerTradingCard.tsx:158`, the card's "By
  Tournament" filter dropdown in token mode. Scoping it makes that dropdown player-scoped too, which
  is a strict improvement — filtering your own stats by a tournament you never played in returns zero
  by construction.
  **Side benefit, not a scoped fix (see Deferred):** the card seeds its filter to `tournaments[0]`
  (`PlayerTradingCard.tsx:169`) off `findAllByOrderByCreatedAtDesc()`. On today's data `[0]` is
  `UATourney` — zero matches — so a player opening their link lands on a card reading all zeros.
  Scoping the list makes `[0]` a tournament they actually played in.
  **Rejected:** a new scoped endpoint beside the global one (nothing shipped changes behaviour, at
  the cost of two endpoints answering the same token differently and a D-02 that is only half
  reversed).
  — **Reversibility:** reversible.

- **D-05: `/api/player/{token}/seasons` stays GLOBAL. D-02 remains in force on the sibling endpoint,
  deliberately.**
  It feeds the card's season dropdown and carries the same D-02 comment, so leaving it is a choice,
  not an oversight. Two reasons: only VIEW-07's requirement moves, and Phase 92's D-10 sourcing
  (`tournaments.season`, "a season exists because a tournament exists") stays untouched. It also
  keeps the folded todo landable exactly as written — a player-scoped seasons query would *exclude*
  the very row that todo's IT asserts is present.
  **Rejected:** scoping it too (both token endpoints would then answer "what this player was part
  of", which is more consistent — but it collides head-on with the folded todo, whose IT asserts a
  season whose tournament has **no** imported stats still appears; that IT would need rewriting
  rather than adding).
  — **Reversibility:** reversible.

### Backend token surface (VIEW-08)

- **D-06: Four thin GETs mirrored under `/api/player/{token}/`, following the pattern the two
  existing token list endpoints already prove.**
  `tournaments/{id}`, `tournaments/{id}/standings`, `tournaments/{id}/bracket`,
  `tournaments/{id}/matches`. The prefix is already `permitAll` in `SecurityConfig` and already
  interceptor-guarded; each handler repeats the established defense-in-depth `resolvedPlayer == null`
  → 404 check (the WR-02 comment at `PlayerViewController.java:94-96` is the reference).
  **Note the path collision this avoids:** `GET /api/player/{token}/matches` **already exists** and
  returns the player's own `MatchHistoryResponse`. Nesting the tournament's matches under the
  tournament is forced by that, not chosen — and it also removes the client-side filter at
  `TournamentDetailPage.tsx:31`, which currently fetches every match ever recorded to render one
  tournament.
  **Rejected:** one aggregate `GET /api/player/{token}/tournaments/{id}` returning tournament +
  standings + bracket + matches (one request, one endpoint — but it needs a new composite DTO, and
  `LeagueStandingsTable` / `CupBracketSection` each own their own `useQuery` today, so both would
  have to be converted to accept data as props); loosening `/api/tournaments/**` GETs to `permitAll`
  (near-zero code, but it publishes standings, fixtures and results to anyone on the internet with no
  token at all and drops the interceptor's expiry check).
  — **Reversibility:** reversible.

- **D-07: The four endpoints reuse the EXISTING DTOs — no trimmed player-facing records.**
  `TournamentDto.TournamentResponse`, `MatchDto.MatchResponse`, `TournamentDto.StandingsResponse`,
  `TournamentDto.BracketResponse`, unchanged. `MatchResponse` was checked field by field and carries
  nothing manager-only — id, tournament, date, opponent, venue, home/away, status, scores, round,
  result — all of which already reaches the same token holder through the card's match history. The
  frontend components consume exactly these shapes, so no type changes anywhere.
  **Rejected:** trimmed DTOs (tighter surface, but four new records plus mapping, and the shared
  components would need to accept two shapes — for fields already public to the same token holder
  elsewhere).
  — **Reversibility:** reversible.

- **D-08: A token user MAY open a tournament they did not play in, by id. The detail is not scoped.**
  Scoping the list is a relevance choice, not a secrecy boundary — the same data is one shared link
  away for any token holder, and two teammates swapping a URL should not hit a confusing failure.
  The list simply does not advertise it.
  **Rejected:** 404 on a tournament outside the player's scope (consistent with the list, and closes
  URL-guessing — at the cost of a squad-membership check on every detail read, and a shared link
  between two players failing for no reason the player can understand).
  — **Reversibility:** reversible.

- **D-09: On a tournament's detail page a token user sees ALL of that tournament's matches.**
  The fixture list belongs to the team, not the player. Scoping it to the player's own squad rows
  would make the tournament look smaller than it was and would contradict the standings rendered
  beside it.
  **Rejected:** scoping matches to the player (consistent with D-01, but a player who missed two
  games would see a three-match tournament as a one-match tournament).
  — **Reversibility:** reversible.

- **D-10: The new surface is proven by extending `PlayerViewControllerIT`.**
  Real Postgres via Testcontainers, gating both deploys. Coverage: each new endpoint with a valid
  token; each with an invalid and an expired token; the player-scoped list returning only the
  player's tournaments (D-01) and an empty list for a player with no squad rows (D-03). The 11
  existing tests are the fixture pattern.
  **Rejected:** ITs plus a static guard asserting no `/api/player/**` handler can ship without a
  `resolvedPlayer` null check — raised and declined against CLAUDE.md's calibration rule 1: the only
  way to trip it is a future author deliberately omitting a check in a file whose four neighbours all
  have one. That is a decision, not an accident class.
  — **Reversibility:** reversible.

### Routing, token propagation and entry (VIEW-07/VIEW-08 frontend)

- **D-11: Same URLs for both worlds — `/tournaments` and `/tournaments/:id` move OUT of
  `ProtectedRoute`, each rendering its own layout dual-auth.**
  Exactly `PlayerDetailPage`'s shape (`App.tsx:43`): one route per surface, session users get
  `AppNav`, token users get player chrome. Consequence to plan for: both pages leave
  `ManagerLayout`'s `<Outlet />`, so each must render `<AppNav />` itself in the manager branch —
  `PlayerDetailPage.tsx:168` is the worked example.
  **Rejected:** separate `/p/tournaments?token=` routes rendering the same components
  (`ProtectedRoute` untouched and the two worlds can never be confused — but two routes per surface,
  and every shared component would need to know which URL family to link into).
  — **Reversibility:** costly — undoing it means re-parenting two routes and unwinding the dual-auth
  branch inside two page components plus every link site D-14 touches.

- **D-12: The token survives navigation IN THE URL. Every link a token user follows carries
  `?token=`.**
  URLs stay self-describing: shareable, bookmarkable, and a refresh works. This is the one thing
  `PlayerDetailPage` never had to solve — it has no outbound links. A small helper should build the
  href so the three link sites (D-14) do not each hand-roll it.
  **Rejected:** reading the token once into a React context with clean links (less plumbing per link
  site, but a refresh on a clean URL loses the token and a player cannot bookmark a tournament);
  `sessionStorage` (links clean and survives refresh, but the URL stops describing the page, a stale
  token can outlive the link it came from, and two players sharing one browser collide).
  — **Reversibility:** reversible.

- **D-13: With NO session and NO token, `/tournaments` redirects to `/login` — it does NOT
  dead-end. This DIVERGES from `PlayerDetailPage`'s precedent, deliberately.**
  `PlayerDetailPage.tsx:86-95` shows *"You need a valid player link to view this page."*, which is
  right for `/players/:id` and wrong here: a manager whose session expired on `/tournaments` would be
  shown a message aimed at players with no route to the login page. Redirecting preserves exactly
  today's `ProtectedRoute` behaviour for the session world, and a tokenless stranger reaching
  `/login` is honest — there is a login for this app.
  An **invalid or expired** token is a different case and keeps the explanatory message;
  `PlayerDetailPage.tsx:99-113` already separates `EXPIRED` from `INVALID_TOKEN` and that shape is
  the reference.
  **Rejected:** the dead-end message (consistent with the only other dual-auth page in the app, at
  the cost of stranding a manager).
  — **Reversibility:** reversible.

- **D-14: Player chrome on the tournament pages includes a way back to the player's own card, and a
  token user's entry point is a link ON their player view.**
  The share link every token holder already has (`/players/{id}?token=`) gains a "Tournaments" link —
  no second link to distribute, and every existing token holder gets the entry for free. On the
  tournament pages, chrome in the `PlayerViewHeader` family plus a route home; a token user who lands
  on a tournament with no way back is stranded. **Exact design goes to `/gsd-ui-phase 93`.**
  **Rejected:** minimal chrome, team name only (smallest surface, but the browser back button is the
  only way home); a second shareable tournaments URL from `GetLinkDialog` in addition (more surface,
  and a separately distributable link is arguably a new capability rather than VIEW-07's reachability
  fix).
  — **Reversibility:** reversible.

### Killing the match-detail link (VIEW-09)

- **D-15: An explicit prop threaded from the page controls whether a match row links through.
  `useCanWrite()` is NOT the lever.**
  `MatchTable` already takes `hideTournamentColumn` and `hideActions` from `TournamentDetailPage`
  (`MatchTable.tsx:17-24`); a third boolean follows the established convention and keeps the table
  presentational. **The trap this avoids:** `canWrite` is already `false` for the session `VIEWER`
  role, who can legitimately open match detail today — gating the link on it would silently regress
  that role.
  Three render sites: `MatchTable.tsx:161` (desktop `onRowClick`), `MatchTable.tsx:182-185` (mobile card `onClick` + `cursor-pointer`), `CupBracketSection.tsx:121` (the bracket's "View" `<Link>`). A fourth line of defence
  needs no work: `/matches/:id` stays inside `ProtectedRoute`, so a token user typing the URL is
  bounced to `/login`.
  **Rejected:** a token-awareness hook read inside `MatchTable` and `CupBracketSection` themselves
  (no threading, and impossible to forget at a new call site — but it couples two presentational
  components to auth and makes their behaviour invisible at the call site).
  — **Reversibility:** reversible.

- **D-16: For a token user the match row is INERT — no `cursor-pointer`, no hover tint. The W/L/D
  colour coding stays.**
  Drop `cursor-pointer` from the mobile card (`MatchTable.tsx:182`) and the `hover:` variants from
  `resultClass()` (`MatchTable.tsx:33-38`) on this surface. A row that highlights on hover and then
  does nothing reads as broken. The result tinting itself is information, not an affordance, and
  stays. Visual treatment is `/gsd-ui-phase 93`'s to finalise; "does not navigate" is locked here.
  **Rejected:** keeping the visual treatment and only removing the navigation (smallest diff, but the
  row still invites a click that does nothing).
  — **Reversibility:** reversible.

- **D-17: VIEW-09 is proven by NEGATIVE vitest assertions plus one real-browser pass.**
  jsdom can observe this one — it is navigation and anchors, not layout. Per CLAUDE.md's "assert the
  negative, not the positive": assert no anchor to `/matches/` exists in the rendered tree and that a
  row click does not navigate, rather than asserting the positive elsewhere. The browser pass matters
  because three separate sites are easy to half-fix, and Phase 87 is the standing cautionary tale — a
  green assertion coexisting with a visibly broken render for a whole phase.
  **Rejected:** browser-only (real proof, but nothing stops the next change reintroducing a link);
  vitest-only (cheapest and it gates CI, but see Phase 87).
  — **Reversibility:** reversible.

### Verification data

- **D-18: All browser verification runs against `futbold_demo`, never the real dev database.**
  `bash scripts/seed-demo.sh`, generate a token against a fabricated player, drive the token session
  there; drop the database afterwards per CLAUDE.md §"Database". This follows Phase 73's PII finding
  (the real roster is minors) and the Phase 90 D-04 / Phase 92 D-16 precedent. It matters more here
  than in either of those phases, because this phase's verification artifact **is a working player
  access token** — the single thing most likely to end up pasted into a phase doc or a screenshot.
  **Rejected:** the real dev DB (no seeding step, and it exercises the actual tournament shapes — but
  any screenshot or pasted URL then carries a real minor's name alongside a live token).
  — **Reversibility:** reversible.

- **D-19: The demo seed exercises three of the four surfaces but CANNOT demonstrate D-01's scoping.
  Stage the gap first, as Phase 92's D-09 did.**
  Read from `scripts/seed-demo.sql` on 2026-09-12:

  | Surface | Demo coverage |
  |---|---|
  | CUP bracket + its "View" link | ✓ tournament 1 `Riverbend Autumn Cup`; matches 1–2 carry `QUARTER_FINAL` / `SEMI_FINAL` (`:50-51`) |
  | LEAGUE standings | ✓ tournament 2 `Northgate Spring League` has `team_standings` rows (`:209-217`) |
  | Match rows | ✓ 5 matches, all `COMPLETED` (`:49-54`) |
  | **Player-scoped list** | ✗ **all 12 active players are in every squad of both tournaments** (`:57`+) |

  So every demo player's scoped list equals the global list, and a passing look at the page would
  prove nothing about D-01. Verification must first stage a gap — drop a squad row, or add a third
  tournament the player is not in — then confirm the list shrinks. Note there are **no
  `external_matches` rows** in the seed, so the bracket renders `OUR_MATCH` cards only; that is
  sufficient for D-15, since `CupBracketSection.tsx:121`'s "View" link is on exactly those cards.
  — **Reversibility:** reversible.

### Claude's Discretion

- The exact shape and name of D-15's prop on `MatchTable` / `CupBracketSection`, and whether the two
  components take the same prop name. The convention (`hideTournamentColumn`, `hideActions`) is the
  constraint; the spelling is not.
- The shape of D-12's link helper — a hook, a plain function, or a wrapper component.
- Whether the four D-06 endpoints live on `PlayerViewController` or a new controller in the same
  package. The existing file already mixes three endpoint families with section comments.
- Whether D-01's scoped query lives on `TournamentRepository` or `MatchSquadRepository`, and its exact
  JPQL. `TournamentRepository.findDistinctSeasons()` is the nearest precedent for a `@Query` on that
  repository.
- The empty-state copy for D-03 and the "Tournaments" entry-link label for D-14 — both subject to
  `/gsd-ui-phase 93`.
- The vitest layer's exact shape beyond D-17's negative assertions, bounded by CLAUDE.md's
  calibration rules.

### Folded Todos

- **`.planning/todos/pending/2026-09-10-player-view-season-list-untested-after-source-swap.md`** —
  *"The player view's season list changed sourcing in Phase 92 with no test."* Phase 92's plan 92-02
  asserted `StatsService.getDistinctSeasons()` was a single-consumer chain; it has two, and
  `PlayerViewController.getSeasons()` (`:92-102`) — the public token surface — was the one not
  identified. The todo's own front matter reads `do_at: v5.0. One IT in PlayerViewControllerIT; land
  it alongside any other player-view work rather than as a phase of its own.` Phase 93 **is** that
  work, and D-10 already extends that exact IT class.
  **What closing it looks like:** one IT creating a tournament with a season string and zero imported
  stats, asserting `GET /api/player/{token}/seasons` includes that season. **D-05 is what keeps this
  landable** — a player-scoped seasons endpoint would exclude that row and invert the assertion.
  Deliberately scoped to one test per the todo's own calibration note: not a second-consumer audit,
  not a call-graph guard.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### This phase's requirements and scope
- `.planning/ROADMAP.md` §"Phase 93: Player-Facing Tournament Access" — the goal and three success
  criteria. **Criterion 1's open decision is CLOSED by D-01 above** (player-scoped, reversing D-02);
  the roadmap explicitly deferred that choice to this discussion, so read D-01 before treating
  criterion 1 as unresolved.
- `.planning/ROADMAP.md` §"Milestone-level note" (the `⚠ Open decision, not yet made` block) — the
  requirement that VIEW-07's scope be settled here **with a written rationale**. D-01 discharges it.
- `.planning/REQUIREMENTS.md` §"Player-Facing Access" — VIEW-07, VIEW-08, VIEW-09 in full, plus
  §"Notes on scope" entries: *"VIEW-07/08 do not need new read-only UI"* and the `⚠ VIEW-07 carries
  an open decision` paragraph naming `PlayerViewController.java:99,110`.
- `.planning/REQUIREMENTS.md` §"Future Requirements" — **VIEW-F1** (players seeing the full team
  schedule including matches they did not play in) was considered and NOT chosen. D-09 is not VIEW-F1:
  it scopes the *list*, not a tournament's own fixture list.
- `.planning/REQUIREMENTS.md` §"Out of Scope" — *"Token users clicking through to match detail"* is an
  explicit exclusion, and *"Token users gaining any write access"* bounds every decision here.

### Prior decisions this phase is bound by
- `.planning/milestones/v4.4-phases/90-stats-page-product-pass/90-CONTEXT.md` — **D-04** (captures run
  against `futbold_demo`, never real data — the basis for D-18); **D-08** (the in-phase
  criterion-restatement pattern); **D-10** (live-page-in-Chrome proof); **D-11** (screenshots deleted
  at milestone close); **D-12** (negative structural assertions only — the basis for D-17).
- `.planning/phases/92-stats-page-defaults-mobile-readability/92-CONTEXT.md` — **D-09** (stage the gap
  first when live data cannot reproduce the condition — the basis for D-19); **D-10** (a season exists
  because a tournament exists, the sourcing D-05 leaves untouched); **D-16** (the `futbold_demo`
  browser-verification recipe D-18 repeats).
- `.planning/milestones/v4.3-phases/87-frontend-fixes/87-CONTEXT.md` — D-05, the original in-phase
  restatement precedent; and CR-01, the shipped-broken fix that grounds D-17's browser pass.
- `CLAUDE.md` §"Authentication" — session-based auth, `AuthContext`/`ProtectedRoute` patterns, and the
  public-routes rule. **Note the stale path:** it says the player view is `/p/:token`; the live route
  is `/players/:id?token=` (`App.tsx:43`). Trust `App.tsx`.
- `CLAUDE.md` §"API Conventions" — 409 with a JSON error body; the reversible-verb shape.
- `CLAUDE.md` §"UI Components" — the `truncate`-on-`<button>` and flex-`<Badge>` traps ("check
  computed `display`, not the tag"; "assert the negative, not the positive"). D-17 applies the second
  directly; the first is live if D-14's chrome carries bounded text.
- `CLAUDE.md` §"Testing & Verification" — the **mandatory** frontend gate
  (`cd frontend && npm run lint && npm run test`, plus `npm run build`); `mvn -B test` for units and
  `mvn -B verify` (Docker) for the ITs D-10 extends; and the calibration rules that bound D-10's
  rejected guard and the D-17 test layer.
- `CLAUDE.md` §"Canonical CRUD Pattern" — Entity → Repository → Service → Controller;
  `ResponseStatusException` thrown from the service.
- `CLAUDE.md` §"Database" — `futbold_demo` is throwaway; drop it after a capture session (D-18).

### Design precedent
- `.claude/skills/sketch-findings-futbold/SKILL.md` §"Surface 2 — Stats page product pass" — this is
  **app chrome, not card chrome**: light `PageShell` ground, `BrandTable` maroon, white rows. Relevant
  to D-14's chrome and D-16's row treatment. Load via `Skill("sketch-findings-futbold")`.

### Code the phase touches — backend
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — `:92-102` the seasons
  endpoint (D-05 leaves it alone; its WR-02 defense-in-depth comment is D-06's reference),
  `:104-112` the tournaments endpoint whose `:109` D-02 comment that D-01/D-04 reverse. The four new
  GETs land here or in a sibling controller.
- `backend/src/main/java/com/futbold/playerview/PlayerViewInterceptor.java` — validates the UUID, sets
  `resolvedPlayer`, distinguishes `INVALID_TOKEN` from `EXPIRED`; passes numeric segments through
  untouched so the manager token endpoints still work.
- `backend/src/main/java/com/futbold/config/SecurityConfig.java` `:61-64` — the `/api/player/**`
  `permitAll` matcher that MUST stay ahead of the write-method rules (D-03/T-50-03). D-06 adds no new
  matcher.
- `backend/src/main/java/com/futbold/config/WebConfig.java` — registers the interceptor on
  `/api/player/**`; the new paths are covered automatically.
- `backend/src/main/java/com/futbold/tournament/TournamentController.java` — `:23` `getById`,
  `:59` `getStandings`, `:88` `getBracket`: the three handlers D-06 mirrors.
- `backend/src/main/java/com/futbold/match/MatchController.java` `:18` — `getAll`, whose token analog
  becomes per-tournament under D-06.
- `backend/src/main/java/com/futbold/tournament/TournamentRepository.java` — `findAllByOrderByCreatedAtDesc()`
  (what `findAll()` serves today) and the `findDistinctSeasons()` `@Query`, the nearest precedent for
  D-01's scoped query.
- `backend/src/main/java/com/futbold/match/MatchSquadRepository.java` — the other candidate home for
  D-02's join.
- `backend/src/main/java/com/futbold/match/MatchDto.java` `:12-25` — `MatchResponse`, verified to carry
  no manager-only field (D-07).
- `backend/src/test/java/.../PlayerViewControllerIT.java` — 11 green tests; the fixture pattern D-10
  extends and where the folded todo's IT lands.

### Code the phase touches — frontend
- `frontend/src/App.tsx` `:43` (the `PlayerDetailPage` dual-auth precedent), `:45` (the
  `ProtectedRoute`/`ManagerLayout` wrapper D-11 moves two routes out of), `:48-49` (the two tournament
  routes), `:51` (`/matches/:id`, which stays protected).
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — `:27-28` token/session branching,
  `:86-95` the no-auth dead end D-13 deliberately diverges from, `:99-113` the `EXPIRED` vs
  `INVALID_TOKEN` split D-13 keeps, `:168` the manager branch rendering its own `AppNav`, `:238-261`
  the token layout with `PlayerViewHeader` — the shape D-11 and D-14 follow.
- `frontend/src/features/player-view/PlayerViewHeader.tsx` — the header family D-14's chrome joins.
- `frontend/src/features/tournament/TournamentPage.tsx` — the list page; `:19-22` the
  `tournamentsApi.getAll()` query that needs a token branch.
- `frontend/src/features/tournament/TournamentDetailPage.tsx` — `:20-29` the three queries needing
  token branches, `:31` the client-side match filter D-06 removes, `:46` and `:57` the two back `<Link>`s that drop
  the token under D-12 (error branch and main branch — both need it), `:97`/`:111`/`:126` the `canWrite` threading that already works.
- `frontend/src/features/tournament/TournamentTable.tsx` `:48`, `:158` — the two
  `navigate('/tournaments/{id}')` sites needing D-12's token, and `:173`'s comment on the
  truncation-element convention.
- `frontend/src/features/match/MatchTable.tsx` — `:17-24` the existing `hideTournamentColumn` /
  `hideActions` props D-15 extends, `:33-38` `resultClass()`'s hover variants (D-16), `:161` desktop
  `onRowClick`, `:182-185` the mobile card's `cursor-pointer` + `onClick`.
- `frontend/src/features/tournament/CupBracketSection.tsx` `:121` — the bracket's "View" `<Link>`,
  the third D-15 site.
- `frontend/src/features/tournament/LeagueStandingsTable.tsx` — its own `useQuery`; needs a token
  branch under D-06.
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` `:150-159` — the two token-vs-session
  query branches, the canonical example of the dual-auth data pattern and D-04's one affected
  consumer; `:166-179` the seed-once refs behind the deferred seeding defect.
- `frontend/src/api/playerView.ts` — where the four new token calls land, beside `getTournaments` /
  `getSeasons`.
- `frontend/src/api/tournaments.ts`, `frontend/src/api/matches.ts` — the session-side calls the token
  branches sit beside.
- `frontend/src/hooks/useCanWrite.ts` — fails safe on `role === 'MANAGER'`; **D-15 explicitly does not
  use it.**
- `frontend/src/features/match/MatchDetailPage.test.tsx` — the durable negative-assertion form D-17
  follows.
- `frontend/src/features/roster/GetLinkDialog.tsx` `:77` — builds `/players/{id}?token={uuid}`; the
  link shape D-12 threads and D-14 extends from.

### Verification tooling
- `scripts/seed-demo.sh` / `scripts/seed-demo.sql` — the fabricated dataset D-18 requires;
  `:45-46` the two tournaments, `:50-54` the matches and their cup rounds, `:57` the squad rows
  D-19 flags as the blocker to demonstrating D-01, `:209` the standings.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **The `/api/player/{token}/**` prefix, end to end.** `permitAll` in `SecurityConfig`, interceptor
  registered in `WebConfig`, UUID-vs-numeric disambiguation and `INVALID_TOKEN`/`EXPIRED` handling all
  already built and IT-covered. D-06 adds handlers to a working surface; it invents nothing.
- **`PlayerDetailPage`'s dual-auth shape** — standalone route, `?token=` from `useSearchParams`,
  `isManager = !!user`, per-branch layout, per-branch query keys. D-11 and D-14 copy it wholesale.
- **`PlayerTradingCard.tsx:150-159`** — the exact `token ? playerViewApi.x(token) : sessionApi.x()`
  branch that `TournamentPage`, `TournamentDetailPage`, `LeagueStandingsTable` and
  `CupBracketSection` each need.
- **`MatchTable`'s existing `hideTournamentColumn` / `hideActions` props** — the established
  convention D-15's third boolean joins, already threaded from `TournamentDetailPage`.
- **`useCanWrite()` threading through all three detail sections** — already done and correct; VIEW-08
  needs no new read-only UI, as REQUIREMENTS.md states.
- **`PlayerViewControllerIT`'s 11 tests** — the fixture pattern for D-10 and for the folded todo.

### Established Patterns
- **Two auth worlds, never mixed.** Session users hold a cookie and call `/api/**`; token users hold a
  UUID and call `/api/player/{uuid}/**`. A manager never passes a token. Every dual-auth component
  branches on the presence of a token, never on a role.
- **Defense in depth at every token handler.** Even though `PlayerViewInterceptor` has already
  validated and resolved, each handler re-checks `resolvedPlayer == null` → 404. The WR-02 comment
  explains why: a future interceptor mapping change must not be able to serve the handler
  unauthenticated. D-06's four handlers repeat it.
- **Negative assertions are the durable form.** Phase 87's positive assertion stayed green through an
  entire shipped defect. D-17 asserts the absence of a `/matches/` anchor, not the presence of
  something else.
- **`canWrite` is a write gate, not a navigation gate.** `VIEWER` is a read-only *session* role that
  still browses freely. Any read-surface restriction needs its own lever (D-15).

### Integration Points
- `tournamentsApi.getAll()` is consumed by `TournamentPage`, `StatsPage` and `PlayerTradingCard` —
  but only the token-mode card reads the **token** endpoint, which is why D-04's scoping has exactly
  one existing blast radius.
- `TournamentDetailPage.tsx:31` filters `matchesApi.getAll()` client-side. D-06's per-tournament
  endpoint replaces that for token users; the session path can keep the existing query or adopt the
  same shape — planner's call, but the two paths must agree on sort order, since `MatchTable` owns
  sorting internally (date-desc, nulls-last, D-09 of its own phase).
- `/matches/:id` staying inside `ProtectedRoute` is the backstop for VIEW-09. If a later phase moves
  it out, D-15's three prop sites stop being sufficient — worth a comment at the route.
- The folded todo's IT and D-05 are coupled in the opposite direction from most decisions: the todo is
  landable *because* seasons stayed global. If D-05 is ever revisited, that IT's assertion inverts.

</code_context>

<specifics>
## Specific Ideas

- **The operator's framing that drove D-01, from the roadmap's own open-decision note:** the ideal is
  *"only tournaments they have played in"*, with the full list as an explicit fallback. This
  discussion chose the ideal, and the fallback is now closed — planning must not reopen D-01 on the
  grounds that the global list is already shipped and cheaper.
- **Live dev-DB measurement taken 2026-09-11** (aggregates plus one `created_at` column; no player
  names read). Full table in D-01. Two figures matter beyond it: `findAllByOrderByCreatedAtDesc()[0]`
  is currently `UATourney` (2026-27, **zero matches**, created 2026-09-10 — itself an artifact of
  Phase 92's UAT), and squad rows exist only for `COMPLETED` matches, so both SCHEDULED matches
  contribute nothing to any player's scope. **Re-measure before relying on these; the dev DB changes.**
- **The confusion worth pre-empting for any downstream agent:** `/api/player/{token}/tournaments`
  looks like dead code until you find its one consumer. It is not a browsing endpoint — it fills the
  trading card's filter dropdown for a viewer with no session. VIEW-07/08 are what turn tournament
  data into something a player can actually browse.

</specifics>

<deferred>
## Deferred Ideas

- **`PlayerTradingCard`'s filter seeding rule.** The card seeds to `tournaments[0]`
  (`PlayerTradingCard.tsx:169`) regardless of whether the player played in it — structurally the same
  defect as STAT-15, which Phase 92 fixed for the manager's Stats page via the active-tournament flag
  while the player-facing card stayed out of scope. D-04's scoping makes the symptom largely go away
  by accident. Making the rule deliberate — e.g. mirroring Phase 92's D-06 and seeding the active
  tournament — is its own decision with its own surface. **Explicitly considered and deferred in this
  discussion; not in Phase 93's scope.**
- **A separately shareable tournaments URL from `GetLinkDialog`.** Raised while deciding D-14. A
  second distributable link is a new capability, not VIEW-07's reachability fix.
- **Scoping `/api/player/{token}/seasons`.** Rejected as D-05 for a concrete reason (the folded
  todo's IT), not on principle. Revisit only together with that IT.
- **VIEW-F1** — players seeing the full team schedule including matches they did not play in. Already
  recorded in `.planning/REQUIREMENTS.md` §"Future Requirements" as considered-and-not-chosen for
  v5.0; D-01 is the decision that keeps it deferred.

### Reviewed Todos (not folded)
- `.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — gsd-core
  defect 2 (the `milestone_name` read path). Tooling, not application code; standing monitor-only
  under the 2026-08-22 operator decision, re-reproduced on 1.13.0 on 2026-09-07. Matched at 0.6 on
  generic keywords only ("gsd, milestone, read, path, open") — the same non-match Phases 90 and 92
  both recorded.

</deferred>

---

*Phase: 93-player-facing-tournament-access*
*Context gathered: 2026-09-12*
