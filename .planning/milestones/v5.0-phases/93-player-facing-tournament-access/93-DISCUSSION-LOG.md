# Phase 93: Player-Facing Tournament Access - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-12
**Phase:** 93-player-facing-tournament-access
**Areas discussed:** Tournament list scope, Backend token surface, Routing & token propagation, Killing the match-detail link

---

## Folded Todos

| Option | Description | Selected |
|--------|-------------|----------|
| Player-view season IT | `2026-09-10-player-view-season-list-untested-after-source-swap.md` — Phase 92 re-sourced the season list; `PlayerViewController.getSeasons()` was an unidentified second consumer. Todo's `do_at` reads "v5.0 … land it alongside any other player-view work." | ✓ |
| gsd-core defect 2 | `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — tooling, standing monitor-only, matched at 0.6 on generic keywords. | |

---

## Tournament list scope

The roadmap's mandated open decision. Measured the live dev DB before asking, because the choice
turns on what the data looks like: 4 tournaments, 12 players, squad rows only on COMPLETED matches.

### Q1 — Which tournaments does a token holder see?

| Option | Description | Selected |
|--------|-------------|----------|
| Player-scoped (reverse D-02) | Only tournaments the player has a squad/stat row in. On today's data every player sees 2 of 4; tournaments 8 and 10 invisible to everyone. | ✓ |
| Global list (keep D-02) | Every tournament, read-only — what ships today. Zero backend change; the upcoming 2026-27 tournament stays visible. | |
| Player-scoped + upcoming | Played-in tournaments plus any with a future/scheduled match. | |

**User's choice:** Player-scoped — reverses shipped D-02.
**Notes:** Accepted cost — a newly created tournament is invisible to all players until its first
squad is recorded.

### Q2 — Empty case

| Option | Description | Selected |
|--------|-------------|----------|
| Empty state message | "No tournaments yet — check back after your first match." | ✓ |
| Fall back to the global list | Never a blank page, but the scoping rule becomes conditional. | |
| N/A — global list chosen | | |

### Q3 — Existing endpoint or a new one?

**First asked as part of a batch the user rejected**, asking instead why
`/api/player/{token}/tournaments` exists at all and whether manager/viewer users pass tokens. Answer
given: no — two separate auth worlds; the endpoint's only consumer is `PlayerTradingCard`'s filter
dropdown in token mode. The user pushed back a second time — if token users see no tournament
information today, why does the endpoint exist? Answer: they *do*, in the card's "By Tournament"
filter. That exchange surfaced the `tournaments[0]` seeding defect, which added a third option.

| Option | Description | Selected |
|--------|-------------|----------|
| Scope the existing endpoint | D-02 reversed once. Card's filter becomes player-scoped; its seed lands on a tournament the player played in. | ✓ |
| New scoped endpoint, keep the global one | Nothing shipped changes, at the cost of two endpoints answering one token differently. | |
| Scope it, and fix the seed too | As option 1, plus making the card's default filter a deliberate decision. | |

### Q4 — Scope `/api/player/{token}/seasons` too?

| Option | Description | Selected |
|--------|-------------|----------|
| Leave seasons global | Phase 92 sourcing untouched; the folded todo's IT lands exactly as written. | ✓ |
| Scope it too | Consistent, but inverts the folded todo's assertion. | |

### Q5 — What counts as "played in"?

| Option | Description | Selected |
|--------|-------------|----------|
| Squad membership | A `match_squads` row — "was on the team sheet". | ✓ |
| Has imported stats | A `player_match_stats` row. Same result today. | |
| You decide | | |

### Q6 — Decide the card's seeding rule in this phase?

| Option | Description | Selected |
|--------|-------------|----------|
| Defer it | Record as a deferred idea; scoping already removes most of the symptom. | ✓ |
| Pull it into scope | Mirror Phase 92's D-06 (seed the active tournament). | |

**Mid-area check:** the user asked whether every question skipped during the rejected batch had been
re-asked. Confirmed — all three were, and answered.

---

## Backend token surface

### Q1 — How do the four reads become token-reachable?

| Option | Description | Selected |
|--------|-------------|----------|
| Mirror each under `/api/player/{token}/` | Four thin GETs on the already-proven prefix. | ✓ |
| One aggregate detail endpoint | One request, but needs a composite DTO and converts two self-querying components to props. | |
| Loosen `/api/tournaments/**` GETs to permitAll | Near-zero code; publishes team data to the open internet and drops the expiry check. Advised against. | |

**Notes:** `GET /api/player/{token}/matches` already exists (the player's own match history), so
nesting the tournament's matches under the tournament is forced, not chosen.

### Q2 — Direct-id access to an out-of-scope tournament

| Option | Description | Selected |
|--------|-------------|----------|
| Allow it | Scoping the list is relevance, not secrecy. | ✓ |
| 404 it | Consistent with the list; costs a membership check per read and breaks link-sharing between players. | |

### Q3 — Which matches on a tournament's detail page?

| Option | Description | Selected |
|--------|-------------|----------|
| All of that tournament's matches | The fixture list is the team's, not the player's. | ✓ |
| Only matches the player was in | Would contradict the standings rendered beside it. | |

### Q4 — DTOs

| Option | Description | Selected |
|--------|-------------|----------|
| Reuse the existing DTOs | `MatchResponse` verified to carry nothing manager-only. | ✓ |
| Trimmed player-facing DTOs | Four new records plus mapping, for fields already public to the same token holder. | |

### Q5 — Proof

| Option | Description | Selected |
|--------|-------------|----------|
| Extend `PlayerViewControllerIT` | Real Postgres, gates both deploys, 11 existing tests as the fixture pattern. | ✓ |
| ITs plus a security-shaped guard | Flagged as likely red under CLAUDE.md's calibration rule 1. | |
| You decide | | |

---

## Routing & token propagation

### Q1 — Same URLs or separate player routes?

| Option | Description | Selected |
|--------|-------------|----------|
| Same URLs, dual-auth | `PlayerDetailPage`'s shape; pages render their own layout after leaving `ManagerLayout`. | ✓ |
| Separate `/p/` routes | `ProtectedRoute` untouched, at the cost of two routes per surface. | |

### Q2 — Token propagation

| Option | Description | Selected |
|--------|-------------|----------|
| Keep it in the URL, thread it through links | URLs stay shareable, bookmarkable, refresh-safe. | ✓ |
| Read once, hold in context | Refresh on a clean URL loses the token. | |
| sessionStorage | Stale tokens outlive their link; shared browsers collide. | |

### Q3 — Chrome for a token user

| Option | Description | Selected |
|--------|-------------|----------|
| Player chrome with a way back | `PlayerViewHeader` family plus a route home; design to `/gsd-ui-phase 93`. | ✓ |
| Minimal — team name only | Browser back button is the only way home. | |
| You decide | | |

### Q4 — Entry point

| Option | Description | Selected |
|--------|-------------|----------|
| A link from their player view | Every existing token holder gets it free. | ✓ |
| No entry point — shared separately | Requires `GetLinkDialog` to produce a second link. | |
| Both | The second link is arguably a new capability. | |

### Q5 — No session and no token on `/tournaments`

Raised because moving the route out of `ProtectedRoute` is a manager-facing regression, not a
player-facing feature.

| Option | Description | Selected |
|--------|-------------|----------|
| Redirect to `/login` | Preserves today's manager behaviour; diverges from `PlayerDetailPage`'s dead-end deliberately. | ✓ |
| Dead-end message, `PlayerDetailPage`-style | Consistent, but strands a manager whose session expired. | |
| Redirect if no token, dead-end if the token is invalid | | |

---

## Killing the match-detail link

### Q1 — Mechanism

| Option | Description | Selected |
|--------|-------------|----------|
| An explicit prop, threaded from the page | Follows `hideTournamentColumn` / `hideActions`; table stays presentational. | ✓ |
| A token-awareness hook inside the components | Impossible to forget at a new call site, but couples presentational components to auth. | |
| You decide | | |

**Notes:** `canWrite` was ruled out up front — already `false` for the session `VIEWER` role, who can
legitimately open match detail today.

### Q2 — Affordance

| Option | Description | Selected |
|--------|-------------|----------|
| Inert row — no cursor, no hover | W/L/D colour coding stays; it is information, not an affordance. | ✓ |
| Keep the visual treatment, just don't navigate | Row still invites a dead click. | |
| You decide — send it to the UI phase | | |

### Q3 — Proof

| Option | Description | Selected |
|--------|-------------|----------|
| Negative vitest assertions + a browser pass | jsdom can observe navigation and anchors; three sites are easy to half-fix. | ✓ |
| Browser pass only | Nothing stops the next change reintroducing a link. | |
| Vitest assertions only | Phase 87 is the cautionary tale. | |

### Q4 — Verification dataset

| Option | Description | Selected |
|--------|-------------|----------|
| `futbold_demo` | Phase 73 PII finding + Phase 90 D-04 / Phase 92 D-16 precedent. This phase's verification artifact is a working access token. | ✓ |
| The real dev database | Exercises real tournament shapes, but any capture carries a minor's name plus a live token. | |
| Demo data, but check the real DB shapes first | | |

**Post-answer finding:** `scripts/seed-demo.sql` covers the CUP bracket, LEAGUE standings and match
rows, but **all 12 active players are in every squad of both tournaments**, so demo data cannot
demonstrate the player-scoping. Recorded as D-19 — stage the gap first, per Phase 92's D-09.

---

## Claude's Discretion

- Prop naming and shape for D-15 across `MatchTable` / `CupBracketSection`.
- The form of D-12's link helper (hook, function, or wrapper component).
- Whether D-06's four endpoints live on `PlayerViewController` or a sibling controller.
- Which repository hosts D-01's scoped query, and its exact JPQL.
- Empty-state copy (D-03) and the entry-link label (D-14) — both subject to `/gsd-ui-phase 93`.
- The vitest layer beyond D-17's negative assertions.

## Deferred Ideas

- `PlayerTradingCard`'s filter seeding rule (`tournaments[0]`) — explicitly considered and deferred.
- A separately shareable tournaments URL from `GetLinkDialog`.
- Scoping `/api/player/{token}/seasons` — rejected for a concrete reason (the folded todo), not on
  principle.
- VIEW-F1 — players seeing the full team schedule including matches they did not play in.
