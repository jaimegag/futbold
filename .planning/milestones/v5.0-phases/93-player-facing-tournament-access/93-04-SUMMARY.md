---
phase: 93-player-facing-tournament-access
plan: 04
subject: Real-browser verification against a fabricated dataset
status: complete
completed: 2026-09-12
tasks-completed: 3
tasks-total: 3
requirements-completed: [VIEW-07, VIEW-08, VIEW-09]

key-files:
  created:
    - .planning/phases/93-player-facing-tournament-access/93-view07-scoped-360.png
    - .planning/phases/93-player-facing-tournament-access/93-view08-detail-360.png
    - .planning/phases/93-player-facing-tournament-access/93-view09-inert-360.png
  modified:
    - frontend/src/features/tournament/TournamentDetailPage.tsx
    - frontend/src/features/tournament/TournamentDetailPage.test.tsx

key-decisions:
  - "Executed INLINE by the orchestrator, not by a gsd-executor subagent: this plan requires driving a real browser, and gsd-executor's tool set (Read, Write, Edit, Bash, Grep, Glob, Skill, mcp__context7__*) carries no browser tools. The orchestrator session is the only context with mcp__claude-in-chrome__*."
  - "Captured through a 360px/390px iframe harness loading the REAL running dev server, because resize_window reported success but the viewport stayed pinned at 1728 (window maximized; (min-width: 768px) still matched, so no mobile breakpoint would ever fire). Media queries resolve against the frame's own viewport, so the below-md card stack and the flex-overflow behaviour evaluate genuinely. This is the real bundle and real CSS — NOT the scratch Tailwind-CDN page the plan rejects by name."
  - "DEVIATED from this plan's 'no source file is modified' contract to fix one defect the browser pass found (see Deviations). Recorded rather than deferred: it is a one-line violation of a prohibition this phase itself wrote, and shipping it knowingly was the worse option."

deviations:
  - id: D-93-04-01
    rule: 2
    what: "Gated the Cup Bracket subtitle in TournamentDetailPage.tsx on canWrite, and added a paired regression test."
    why: >
      The browser pass at 360px showed a read-only token viewer being told to
      'Add other teams' bracket results below' with no add control anywhere on the
      page. That violates 93-02's own prohibition — 'Manager-oriented copy inviting a
      write action must not render when canWrite is false' — and UI E6/empty's intent.
      It is the same defect class 93-02 fixed one element lower down, inside
      CupBracketSection, and missed one element up in the page that renders it.
      No existing assertion covered it; only the browser pass surfaced it.
    scope: "One JSX conditional + 2 vitest cases. Committed separately as ec04962."
---

# Plan 93-04: Real-Browser Verification — Summary

Closed the phase with a live pass against a fabricated dataset. Three requirements exercised
against a running stack rather than mocks, one real defect found and fixed, throwaway database
dropped, both gates green over all four plans at once.

## Task 1 — Demo database, staged scoping gap, API-level proof

**Database: `futbold_demo`** (never the real dev database). Created with
`createdb -O futbold futbold_demo` — the `futbold` role itself lacks CREATEDB, which
`scripts/seed-demo.sh` anticipates and names in its own error path. Flyway migrated it to 13
tables by booting the backend against it; then `bash scripts/seed-demo.sh` applied the fixture
(13 players, 2 tournaments, 5 matches, 60 stat rows, 5 events).

**Both overrides were one-shot command prefixes, never `export`** — CLAUDE.md records that an
exported override silently repoints or rebrands every later run in the same shell while the
config file still reads correctly, and that this already cost real debugging time on 2026-07-29.
Confirmed by inspecting the **live process environment**, not by reading a config file:

```
backend  (pid on :8080)  SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo
                         SPRING_PROFILES_ACTIVE=local
frontend (pid on :5173)  VITE_TEAM_NAME='Riverbend FC 2016 Boys'
```

**The staged gap (D-19).** On the seed as shipped, all twelve active players sit in every squad of
both tournaments, so every player's scoped list equals the global list and the page would prove
nothing. Deleted demo player 1's `match_squads` rows for matches 1 and 2 (tournament 1), leaving
**3** rows, all in tournament 2 — the count the plan specifies. Their `player_match_stats` rows for
those two matches were deliberately left in place (2 rows), which is what makes the check
meaningful: D-02 defines played-in as a squad row, not a stats row.

**API proof, taken before looking at any page.** Subjects recorded by demo player id; no token
value is reproduced here.

| Subject | Squad rows | Tournaments returned | Names |
|---|---|---|---|
| demo player 1 (gap staged) | 3 (all tournament 2) | **1** | Northgate Spring League |
| demo player 2 (untouched) | 5 | **2** | Northgate Spring League, Riverbend Autumn Cup |
| demo player 13 (seeded inactive, zero squad rows) | 0 | **0** | `[]` |

Player 1 is the load-bearing row: `Riverbend Autumn Cup` disappeared **while their stats rows for
its matches still existed**, so the endpoint is genuinely reading squad rows (D-02), not merely
returning a shorter list. Player 2 unchanged rules out over-filtering. Player 13 gives D-03's empty
case — a token minted and resolved fine for an inactive player, so the fallback subject the plan
allowed for was not needed. Ordering was createdAt-descending in both lists, as D-01 requires.

## Task 2 — Real-browser pass at 360px and 390px

### E1/E2 overflow — the property no test in this repo can observe

At a true 360px viewport (`md=false`):

- `Tournaments` entry control: left 232 → right 344, 112px wide, fully inside the viewport and
  tappable. Its `href` carries the token (D-12).
- Team name: a `SPAN` — not a button, not a Badge — with `truncate block min-w-0`, computed
  `display:block`, `text-overflow:ellipsis`, `overflow:hidden`, `min-width:0px`.

The shipped club name only overflows by 1px (scrollWidth 205 vs clientWidth 204), which is a
marginal demonstration, so the property was **stress-tested**: substituting a 65-character club
name drove the name to `scrollWidth 596` against `clientWidth 245` (heavily ellipsized) while the
nav control's rect stayed **byte-identical** — left 273, right 344, width 71. It did not move.
`documentElement.scrollWidth` stayed 360. The name yields, the control holds: CLAUDE.md's
flex-overflow trap is not firing. Per UI E2/overflow, one contract covers both nav shapes because
both occupy the same header row in the same component.

### VIEW-07 — scoped list on the page

`/tournaments?token=…` rendered **exactly one** tournament for demo player 1, with
`Riverbend Autumn Cup` absent — matching the API. `← My Card` back link present (E2/populated).
→ `93-view07-scoped-360.png`

### VIEW-08 — read-only detail

`/tournaments/2?token=…` rendered standings, all 3 matches, `← Tournaments` back link carrying the
token, **zero write controls**. → `93-view08-detail-360.png`

**D-08 and D-09 proved on the harder case.** Opened `/tournaments/1?token=…` — the Cup, which is
deliberately *not* in player 1's scoped list. It loaded (D-08: the detail read is unscoped by
design), and showed **both** of its matches even though player 1 has zero squad rows in that
tournament (D-09: the fixture list belongs to the team). This is a stronger D-09 case than
tournament 2, where the player is on every team sheet anyway.

### VIEW-09 — inert on every site

Across both tournaments, at 360px and 390px:

- `a[href*="/matches/"]` count: **0** on every token-reachable surface
- bracket "View" links: **0** (removed outright when inert, not styled inert)
- match card computed `cursor`: `auto` — no pointer affordance
- clicking a match card, and an inner element of one, left the URL at
  `/tournaments/{id}?token=…` — no navigation
- W/L/D tints intact and distinct: L `oklch(0.936 0.032 17.717)`, D `oklch(0.962 0.059 95.617)`,
  W `oklch(0.962 0.044 156.743)` — information preserved, affordance removed (D-16)

→ `93-view09-inert-360.png` (re-captured after the fix below, so the artifact matches shipped code)

### Auth edges

- `/tournaments` with neither session nor token → **landed on `/login`** (D-13), not a dead-end message.
- Invalid token on both `/tournaments` and `/tournaments/1` → *"This player link is invalid. Ask
  your manager for a new one."* — grepped and confirmed byte-identical to the string in
  `PlayerDetailPage.tsx:111`, so **E8's backstop is satisfied**: inherited verbatim, not a new
  treatment.

### 390px repeat

`md=false`; list correctly scoped to one tournament; back link fully visible (303 → 374 within
390); `documentElement.scrollWidth` 390 with no horizontal overflow; zero match-detail anchors,
zero View links, zero write controls.

**E6/long-text (backstop) — resolved, not silently passed.** Bracket cards measured
`scrollWidth == clientWidth` (356 = 356) at 390px, and at 360px the team names wrap *inside* the
card rather than overflowing it. Held for this pass because it had never been verified at phone
width for a read-only viewer; it now has been.

## Deviation — one defect found and fixed

The browser pass found `TournamentDetailPage.tsx:235-237` rendering an **ungated** subtitle:

> Your matches with a round label appear here. Add other teams' bracket results below.

to a read-only token viewer with no add control. This violates 93-02's prohibition —
*"Manager-oriented copy inviting a write action must not render when canWrite is false"* — and is
the same defect class 93-02 fixed one element lower down in `CupBracketSection`'s E6/empty message
while missing this one, one element up, in the page that renders it.

Gated on `canWrite` (not on token presence — the shipped session VIEWER role reaches this page
too, which is exactly why 93-02 chose `canWrite` for the sibling fix).

**The regression test was proven to fail against the unfixed source** before landing —
`AssertionError: expected <p …> to be null` — with a `canWrite` mirror that stays green, so the
negative cannot pass vacuously. This matters here more than usual: CLAUDE.md records that Phase 87
shipped a visibly broken render with a green positive assertion for an entire phase.

Committed separately as `ec04962`.

## Task 3 — Teardown and final gates

- Frontend dev server and demo backend stopped; ports confirmed free.
- **`futbold_demo` DROPPED** — `SELECT count(*) FROM pg_database WHERE datname='futbold_demo'`
  returns **0**. The real `futbold` dev database is intact and was never the target. CLAUDE.md is
  explicit that leaving it in place is one datasource override away from being mistaken for real
  data, and it matters more here than in any prior phase because this session's artifact was a
  working access token — which is now bound to a database that no longer exists.
- No screenshot contains a real player name or club name; all three show fabricated Riverbend demo
  data only. Because capture was framed rather than full-window, **no address bar and therefore no
  token value appears in any image**.
- No scratch path at the repository root; session scratch used throughout and cleaned up.

**Both gates, green over all four plans together:**

| Gate | Result |
|---|---|
| `cd frontend && npm run lint` | clean |
| `cd frontend && npm run test` | **388/388**, 41 files |
| `cd frontend && npm run build` | clean, no `error TS` |
| `cd backend && mvn -B verify` | **BUILD SUCCESS** — 85 IT tests, 7 IT classes, 0 failures, 0 `@Disabled` |

The two `duplicate key value violates unique constraint` lines in the Failsafe output are expected:
they are the 409-conflict tests deliberately triggering the constraint.

## Observations (not defects, not acted on)

- The demo standings table shows both `Riverbend FC 2016 Boys` and `Riverbend FC` as separate rows.
  That is an artifact of the one-shot `VITE_TEAM_NAME` override differing from the `team_standings`
  value the demo seed ships — cosmetic, demo-only, and nothing this phase changed.
- `93-UI-SPEC.md:318` names the operator's configured club name. It is a club name, not a player
  name, and it was committed by the UI design pass before this plan existed — so it is outside this
  plan's prohibition. Recorded rather than silently rewritten.

## Self-Check: PASSED

- [x] `futbold_demo` seeded, gap staged, and dropped afterwards — verified by query
- [x] Scoping proved through the API before any page was opened, with counts 1 / 2 / 0
- [x] Three screenshots in the phase directory, captured against the real running app
- [x] `/tournaments` with no token and no session lands on `/login`
- [x] No real player name and no token value in any artifact
- [x] `git status --porcelain` shows no scratch path at the repository root
- [x] Both gates green over the whole phase at once
