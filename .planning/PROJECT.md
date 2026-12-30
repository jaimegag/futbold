# Futbold

## What This Is

A web application for a soccer team manager/coach to organize their team — managing the roster, planning tournaments and matches, tracking results, player stats, and season standings — with stats flowing in automatically from SubTime CSV exports. Players can view their own stats and results via a private read-only link.

**Current state (v7.1 shipped 2026-12-29):** 156 phases complete across milestones v0.1–v7.1. **v7.1 hardened the live app and repository after the source went public, with no new features.** **Repeated failed logins are refused**: after 5 failures an address gets a 429 for 15 minutes, while the manager can still log in from elsewhere, and a login that arrives with a session gets a new session id. The `backend/.mvn/` check also catches the split, `--define` and failure-hiding flags (closes R-151-01 and R-151-02). Actions logs expire after 7 days, and secret scanning and push protection are on. **The first deploy since the flip is live** from `f5abb712` with a clean public log; both live passwords were rotated, and player-link revocation, the session cookie, CORS and the login lock were confirmed on the live site. Uploaded player photos now also show in the full Docker Compose stack. No migration, so the next Flyway migration is still **V19**; Postgres stays on 16.

**Prior state (v7.0 shipped 2026-12-25):** 153 phases complete across milestones v0.1–v7.0. **v7.0 made the repository public, safely, with no new features.** A full sweep read **0 of 3,600** rewritten pre-v6.2 commit ids fetchable on GitHub; the tracked planning tree, CLAUDE.md and `mockup/` were scanned and dispositioned by the operator (fixes applied to 254 files at HEAD), with every record kept to counts only. The four branding values moved from repository variables to secrets, and CI masks the Cloud Run hosts. **`scripts/ci-check-maven-config.sh` fails `test-backend` in both workflows** on a skip-shaped flag in `backend/.mvn/` (closes IN-03). **A root `SECURITY.md`** routes reporters to GitHub private vulnerability reporting, and **the README reads right for a stranger**, with a `## Try It` path on synthetic data. **The repository went public on 2026-12-24** at an operator-approved step, with fork-PR approval for all outside contributors, a `main` ruleset that blocks force-push and deletion with no bypass, issues on and discussions off, and description and topics set. No migration, so the next Flyway migration is still **V19**; Postgres stays on 16.

**Earlier state (v6.6 shipped 2026-12-16):** 149 phases complete across milestones v0.1–v6.6. **v6.6 paid down backend defaults with no new features.** **One Maven, everywhere**: a committed `./mvnw` pins Maven 3.9.16 by URL and sha256 for local runs, both deploy workflows and the backend image, which now builds on `eclipse-temurin:21-jdk-alpine`. **Backend config is bound through `@ConfigurationProperties` records** (R2, manager/viewer credentials with the allowed origin, the upload dir); a missing required value fails startup by key name, no `@Value` is left, and every yml key is read by code. **Reads run in read-only service transactions** (`StatsService.getStats`, a new `ImportLogService`), and the player-view match history loads its events in one query instead of one per match. UAT on Phase 147 also closed a stale-cache defect class: a save no longer leaves a page stale for up to 60s. The Top Performers "+N more" toggle has a 24px tap box. No migration, so the next Flyway migration is still **V19**. The repo stayed private until GitHub Support confirmed the purge (2026-12-17) and went public on 2026-12-24 (Phase 153); Postgres stays on 16.

**Older state (v6.5 shipped 2026-11-29):** 145 phases complete across milestones v0.1–v6.5. **v6.5 closed the carried-forward residuals with no new features.** The `/stats` sort survives clearing and reselecting every tournament or season, and the "+N more" toggle is named by its visible text, so Voice Control can click it. **A token holder reads a tournament's detail, standings, bracket, matches and top performers only where their player has a squad row**; anything else is the same 404 as an unknown id. `backend/pom.xml` credits this project and its maintainer. **The three import scripts refuse a too-new, header-less or pre-V18 dump before any database contact**, and CI and the migration test fail on a `psql`/`pg_dump` that is not major 16, all reading `PG_EXPECTED_MAJOR` from `scripts/lib/pg-major.sh`. No migration, so the next Flyway migration is still **V19**. The repo stays private until the GitHub Support purge completes, and Postgres stays on 16.

**Older state (v6.4 shipped 2026-11-24):** 142 phases complete across milestones v0.1–v6.4. **The `/stats` player cards sort on a phone**: below `md` a "Sort by" select and a direction button drive the same sort as the desktop column headers, so the order survives crossing `md`. **Each tournament page ends with its own Top Scorers and Top Assisters**, for managers from `/api/stats` scoped to the tournament and for token holders from a new token endpoint that returns only id, name, goals and assists. Deactivated scorers stay ranked. No migration, so the next Flyway migration is still **V19**. The repo stays private until the GitHub Support purge completes, and Postgres stays on 16.

**Older state (v6.3 shipped 2026-11-21):** 140 phases complete across milestones v0.1–v6.3. **The Top Scorers and Top Assisters cards on `/stats` list five places**, tie-sharing kept. **The CSV import dialog fits a phone**: the name-matching step is a card per row below `md`, and the `/import` history table scrolls in its own box. **The repo carries an MIT license** and a recorded asset-rights check, but stays private until the GitHub Support purge completes. v6.2 removed the real player and team names and 10 GCP identity values from all of git history; v6.1 put a trivy `security-scan` job in front of every deploy. Postgres stays on 16 (v6.3 NO-GO, with a dated revisit trigger). Next Flyway migration is still **V19**.

**Older state (v6.0 shipped 2026-10-23):** 128 phases complete across milestones v0.1–v6.0. **Preferred positions are gone.** Players carry name, jersey and photo only, and Flyway V18 dropped `player_positions` after an export. **`/roster` is built around actual positions**: group-coloured badges scored on each player's own last season played, labeled action pills under a centred header, sortable Last appeared and Joined columns, and a deactivated name with no keyboard route. **Railway is off**: torn down by runbook and documented as paused, so Cloud Run is the only live deploy. **Squad size is locked once a tournament has matches.** The v5.9, v5.10 and v6.0 review residuals are closed. Frontend suite: **673 tests**. Next Flyway migration is **V19**. (Earlier: v5.9 made recorded positions match the roles the team plays (V16) and stored a 9v9 import's formation (V17).)

<details>
<summary>Prior state (v5.4 shipped 2026-09-26)</summary>

**Prior state (v5.4 shipped 2026-09-26):** 107 phases complete across milestones v0.1–v5.4. **The v5.3 residuals are paid down with no visible change.** Every podium "+N more"/"Show less" toggle on `/stats` now has an accessible name that includes its card and rank value, plus `aria-expanded`. The unused `PerformerRank.place` field is gone, and the name-sort test title says what it proves. **The match timeline's "Show substitutions" toggle now speaks.** When it is unchecked, a polite visually hidden live region announces "N substitutions hidden". The region stays empty while substitutions are shown. The empty and hidden-only messages now come from one `TimelineMessage` sub-component on a single render path. The substitutions-only, toggle-off state was confirmed in a real browser at 1280px and 390px. **CLAUDE.md's gsd-core notes were re-probed against the installed 1.14.0 source.** No "not re-checked" markers remain, and two claims that had been stated wrongly were corrected: where `status: planning` comes from, and the `phase complete` under-select warning. Frontend suite: **44 files / 528 tests**. No schema change, so **V16 is still free**.

</details>

<details>
<summary>Prior state (v5.3 shipped 2026-09-24)</summary>

**Prior state (v5.3 shipped 2026-09-24):** 104 phases complete across milestones v0.1–v5.3. **The Top Scorer and Top Assister cards on `/stats` are a three-place leaderboard.** Ranks go by distinct value (8, 5, 5, 3 → 8, 5, 3), players on 0 are never ranked, and a rank tied more than three ways shows three names plus a "+N more"/"Show less" control, with no overflow at 360px. **The match events timeline has a "Show substitutions" toggle.** It is on by default, lives only for the page view, hides every substitution including OUT-only lines, and never touches goals or cards. **The stats-filter seeding now lives in one `useStatsFilterDefaults` hook**, which replaced three copy-pasted blocks across `/cards`, the trading card and `/stats`. That removal also fixed a real defect: switching to an already-cached player kept the previous player's filter defaults. The PlayerForm dialog "still mounted after close" observation was diagnosed in a real browser and closed as expected Radix exit-animation behaviour, with no code change. No schema change, so **V16 is still free**.

</details>

<details>
<summary>Prior state (v5.2 shipped 2026-09-22)</summary>

**Prior state (v5.2 shipped 2026-09-22):** 101 phases complete across milestones v0.1–v5.2. **The three-way stats filter now reads and defaults the same way on every surface that has one.** `/cards`, the trading card's own control (token *and* manager-session), and `/stats` all render **By Tournament, By Season, All Time** in that order and open on **By Tournament** with the manager-flagged active tournament preselected — order sourced from one shared `STATS_FILTER_OPTIONS` module and the selection from the existing `defaultTournamentSelection()` helper, falling back to All Time when a player's tournament list resolves empty. **Deactivated players sit below every active player on `/roster` under every sort state**, desktop table and `md:hidden` card stack alike, via a hidden `active` grouping column carrying an explicit `sortingFn` — a *real* column, because TanStack v8's sorted row model silently drops a `SortingState` entry whose id matches no column def. **The Nyquist traceability ledger carried since v4.2 is closed:** all ten phases lacking a `VALIDATION.md` (79, 81–85, 87, 92, 94, 95) were triaged, the single flagged requirement deep-audited and judged a named residual rather than a closeable gap, and MILESTONES.md's stale six-phase set corrected. No schema change — **V16 is still free**.

</details>

<details>
<summary>Prior state (v5.1 shipped 2026-09-19)</summary>

**Prior state (v5.1 shipped 2026-09-19):** 99 phases complete across milestones v0.1–v5.1. **The position vocabulary is 16 codes in one pitch-faithful order** — `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` — declared once per stack (`Position.java`, `types/player.ts`), byte-identical across both drift guards, with the stats matrix's column rank now *derived* from that list (`POSITIONS.indexOf`) instead of a hand-maintained parallel map, so the picker and the matrix cannot disagree by construction. `LCM`/`RCM` are advanced midfielders flanking CAM, and SubTime CSV imports translate `LF`/`RF` rows into them **forward-only** — no backfill, no Flyway migration, V16 still free. The importer also accepts an OUT-only substitution line (`Sub: Archie OUT`) and renders it as a player-off event in the timeline instead of erroring. The trading card's By Tournament filter is player-scoped for **both** manager and token viewers through one shared query. Both committed SubTime CSV fixtures carry fabricated names, a fictional opponent and scrubbed jersey numbers, closing a real PII exposure of minors while adding the first coverage of the format SubTime emits today. Phone pitch dots size in container-relative `cqw` units, with the smallest reachable label measured at 7.23px in a real browser at the 142px structural minimum — desktop rendering provably byte-unchanged.

</details>

<details>
<summary>Prior state (v4.4 shipped 2026-09-07)</summary>

91 phases complete across milestones v0.1–v4.4. **The Stats page is a designed product surface.** Per-player position minutes are read as a heat matrix or a pitch diagram behind a view toggle — percentage of that player's *own* minutes, coloured against that player's *own* maximum, with a `%` / `% + min` value toggle and a static defense→offense column order that never reshuffles between tabs. Top Performers is a row of weighted stat cards with ties stacked as avatar rows, not comma-joined; all three stats tables carry the app-wide roster treatment, and every surface was verified in a real browser at 390px and 360px rather than by a jsdom assertion. The position vocabulary swapped the wing-back codes for `LW`/`RW` (V14). **The guard suite is right-sized and portable.** `require_parser()` decides `yq` usability by capability probe instead of a version-banner substring, so a `brew upgrade` can no longer red both deploys before a single assertion runs; the bypass corpus asserts the *exact* offender set each id must produce (never `offenders >= 1`), which is what let 48 ids reduce to 26 — one per distinct rule signature — as a measurement rather than an argument; and `scripts/__tests__/` is bounded per-suite against what each file guards instead of by one global line number that coupled unrelated suites. `.planning/` now has a written archive policy with a closed classification table, executed against the backlog with every link repointed in the same commit.

</details>

<details>
<summary>Prior state (v4.3 shipped 2026-08-31)</summary>

87 phases complete across milestones v0.1–v4.3. **The deploy gates now gate.** The seven `*IT.java` Testcontainers classes run under `mvn --batch-mode verify` and fail both deploy workflows when one fails, and a `verify` matching zero ITs fails loudly instead of reporting a silent green; every `*.test.sh` on disk is invoked by both workflows, carries the exec bit, and self-checks its **runtime** assertion count; and the guard that pins all of this **parses** `backend/pom.xml` and the workflow files with `yq` rather than matching their text, backed by a 48-id bypass corpus run through the same shipped verdict functions the live check calls. The two deploy paths cannot silently drift on backend origin or Cloud Run min-instances, and the destructive importers reject libpq connection-overriding query parameters **before opening a connection**. The v4.0 roster table treatment remains the app-wide table language — owned by `BrandTable` + `PageShell`, now extended in place to the import tables — with card-stacks below `md`. Match events are read-first via a chronological `MatchEventTimeline`. Every write surface is role-gated. Route changes scroll to top.

</details>

<details>
<summary>Prior state (v4.2 shipped 2026-08-22)</summary>

83 phases complete across milestones v0.1–v4.2. The v4.0 roster table treatment is the app-wide table language, owned by `BrandTable` + `PageShell` and consumed by all seven manager pages, with card-stacks below `md`. **Match events are read-first** via a chronological `MatchEventTimeline`; managers reach the edit grid behind a dirty-discard confirm. The destructive **DB-import guard lives in exactly one place** (`scripts/lib/confirm-target.sh`) and now enforces at **runtime** — a `CONFIRM_TARGET_DB_OK` sentinel checked before `TRUNCATE`, not a regex over source — with all four degenerate-URL shapes closed by one shared fail-closed decomposition. **GCP identity is parameterized** out of the deployment path and pinned by a regression gate; every `*.test.sh` suite is CI-gated in both workflows, including a backend-origin check that catches a stale `VITE_API_URL` before it reaches the browser. Every write surface is role-gated.

</details>

<details>
<summary>Prior state (v4.0 shipped 2026-07-26)</summary>

74 phases complete across milestones v0.1–v4.0. The **roster (`/roster`) and match view are redesigned** (sketch-first, human-approved mockups gating each React build): the roster is a maroon-headed table with platinum-ringed id-seeded avatars, icon-button row actions, separate "Preferred Positions" / "Actual Positions" columns, and a mobile card-stack; the match page leads with a centered-score `MatchScoreboard` (side-by-side names, home/away flip, W/L/D badge) with match status relocated to a low-prominence header pill. The **position vocabulary is now 14 codes** (GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST) centralized to one source per side with byte-identical drift guards on both, and a player's **actual** on-pitch role is derived at read time from `player_match_position_minutes` alongside their manually declared **preferred** positions. Tournaments record a **squad size** (7/9/11, V13, existing rows backfilled to 7) for the 7v7 → 9v9 transition. All README screenshots were **recaptured against fully synthetic data**, fixing a real PII leak involving minors. The **DB-migration scripts are integration-tested** end-to-end against an ephemeral `postgres:16` container (67 assertions), and **both deploy workflows now gate on the full test suite** — closing a drift where the primary Cloud Run path shipped to production with no app-level tests.

</details>

<details>
<summary>Prior state (v3.6 shipped 2026-07-16)</summary>

69 phases complete across milestones v0.1–v3.6. App deployed to both Google Cloud Run (now the **primary** target) and Railway (maintained **secondary**) with custom domains and GCP-managed TLS; both platforms deploy **manually only** (`workflow_dispatch`) via GitHub Actions. The README leads with Cloud Run and carries a three-diagram architecture set (platform-agnostic logical + Google Cloud + Railway, Excalidraw sources + rendered PNGs). Data can be copied in both directions between Cloud SQL and Railway (and into local Postgres), with a type-to-confirm guard on both prod-target imports. Access now includes an optional read-only **viewer** role (writes blocked at UI + API). Cup knockout ties can be decided by **penalty shootouts** (entry, winner derivation, notation across match/table/history/bracket). `/cards` shows the full active roster (zero-data players render as a distinct empty-state card) and any player's card is reachable by id even after deactivation, via both manager session and external token link. Stats/cards support multi-select filtering with combined totals (per-player weighted %Min). The player view now defaults to a Card-first labeled Stats/Card toggle with Match History on its own control; token viewers can use the card's season/tournament filters without a login bounce (token-scoped filter endpoints); sortable table headers are keyboard-operable with `aria-sort` and null-date rows sort deterministically last. Ops docs are complete and portable. PlayerTradingCard uses dark maroon + platinum palette with VITE_CARD_TEMPLATE_URL background. Players can download a trading-card image and a scannable QR of their share link (v3.4, client-side). LEAGUE tournament pages lead with the standings table (v3.5). The backend now runs always-warm on Cloud Run (`min-instances=1`, Scenario D — measured cost negligible); the frontend stays scale-to-zero (v3.5).

</details>

## Core Value

A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## Last Milestone: v7.1 Post-Public Safety — ✅ SHIPPED 2026-12-29

**Goal (delivered):** Harden the live app and repository now that the source is public, and close the
v7.0 debt. No new features.

**Delivered:** 3 phases (154–156), 8 plans, 20 tasks, 11/11 requirements (started 2026-12-25, shipped
2026-12-29). Outside `.planning/`: 18 files +613/−103. No migration, so **V19** is still next. The audit
returned **passed** (11/11 requirements, 3/3 phases, 10/10 integration, 3/3 flows, all three phases
Nyquist-compliant) after its three items were closed the same day. The closeout was **verified**: nothing
newly acknowledged, 3 todos acknowledged at earlier closes still suppressed.

- **Login hardening (SEC-07, SEC-08).** `LoginThrottle` refuses an address after 5 failures for 15
  minutes, in memory and before the password check; a login renews an existing session id; the login page
  names the wait. Phase 154
- **Carried debt closure (TEST-32, DOC-39, DOC-40).** One approved extra round on the `backend/.mvn/`
  check closed R-151-01 and R-151-02, and any later spelling is accepted; both Dockerfiles' CVE comments
  are current; the Maven Central download is accepted for good. Phase 155
- **Settings, first public deploy and live checks (SEC-09..11, OPS-36..38).** 7-day log retention,
  secret scanning and push protection read back; both live passwords rotated; one approved push and two
  approved runs, both logs audited by counts; player links, cookie, CORS and the login lock confirmed on
  the live site. Phase 156
- **Audit follow-ups.** The runbook says every secret must exist before a deploy (261229-sv3), and
  uploaded player photos show in the full Docker Compose stack (261229-u0q).

**What this milestone paid for.** *Settings before the dispatch.* Retention, scanning and the log audit
helper were ready before the first public run, so nothing had to be deleted afterwards. *Some answers
exist only live.* Which client address the app sees behind Cloud Run could not be shown by a local test,
so the lock was checked there, forged address included. *The audit reads what nobody runs.* It found a
runbook step that called required secrets optional and photos missing in the Compose stack.

## Previous Milestone: v7.0 Go Public — ✅ SHIPPED 2026-12-25

**Goal (delivered):** Make the repository public safely, and make it presentable to a stranger.

**Delivered:** 4 phases (150–153), 14 plans, 38 tasks, 12/12 requirements (started 2026-12-17,
shipped 2026-12-25). Outside `.planning/`: 23 files +576/−107. No migration, so **V19** is still
next. The audit returned **tech_debt** (12/12 requirements, 4/4 phases, 10/10 integration, 3/3 flows,
all four phases Nyquist-compliant after Phase 150's records were reconstructed at the audit). The
closeout was an **override**: 3 pending todos newly acknowledged, 2 carried forward.

- **Pre-flip sweep and exposure review (PUB-01, PUB-02, PUB-03).** 0 of 3,600 rewritten commit ids
  fetchable; the tracked tree scanned for four categories and fixed by operator disposition; branding
  moved to secrets and Cloud Run hosts masked in CI; SEED-001 precondition 7 recorded. All by counts
  only, with values kept in untracked `local/`. Phase 150
- **Skip-flag CI check (TEST-31).** A fail-closed script step in `test-backend` of both workflows
  names the file and the flag; one red-checked suite proves it; IN-03 closed. R-151-01 and R-151-02
  were carried at the v7.0 close and closed in v7.1 Phase 155 (TEST-32). Phase 151
- **Public-facing docs (SEC-06, DOC-37).** A 31-line `SECURITY.md`; a README that opens for an
  outsider and a `## Try It` path run verbatim in a throwaway clone. Phase 152
- **Visibility flip and public settings (PUB-04, OPS-32..35, DOC-38).** All pre-flip runs deleted,
  the flip run by the operator at a one-screen checklist, then the public-only settings set and each
  read back; logged-out UAT 1/1. Phase 153

**What this milestone paid for.** *Counts, not values.* Every exposure record (sweep, scan, log
check, scrub measurement) carries counts and labels only, so the evidence itself could go public.
*Reconstructed records still find things.* Writing Phase 150's VALIDATION.md at the audit re-ran its
disposition check and caught a scratch path written after the fix. *The scan moves under you.* The
close scan went FOUND on two Spring CVEs published that day, both triaged not-affected with code
evidence (quick task 261224-jo5).

### v6.6 Backend Hygiene — ✅ SHIPPED 2026-12-16

**Goal (delivered):** Pay down the backend defaults nobody revisited, and close R-143-01. No new
features.

**Delivered:** 4 phases (146–149), 12 plans, 29 tasks, 12/12 requirements (started 2026-12-09,
shipped 2026-12-16). Outside `.planning/`: 54 files +1700/−215. No migration, so **V19** is still
next. The audit returned **passed** (12/12 requirements, 4/4 phases, 12/12 integration, 6/6 flows,
all four phases Nyquist-compliant). The closeout was **verified**: nothing newly acknowledged, 3 todos
acknowledged at earlier closes still suppressed.

- **Maven wrapper (BLD-01, BLD-02, BLD-03, DOC-36).** A script-only wrapper pins Maven 3.9.16 by URL
  and `distributionSha256Sum`; both deploy workflows run `./mvnw --batch-mode verify`, the backend
  image builds through the wrapper on `eclipse-temurin:21-jdk-alpine`, and docs, scripts and CLAUDE.md
  say `./mvnw`. IN-03 (a skip flag in `backend/.mvn/maven.config`) was a named residual until v7.0 Phase 151 closed it with a CI check (TEST-31). Phase 146
- **Config binding (CONF-04..07).** R2, manager/viewer credentials with the allowed origin, and the
  upload dir bind through records next to their consumers; required values fail startup by key name,
  the all-five-or-none R2 check lives in `R2Properties`, and the dead `app.r2` prod block and
  `app.team.*` keys are gone. UAT found the player page stale after saves; gap plans 147-03..05 closed
  the whole class with nine documented query-key prefix roots and 37 invalidations. Phase 147
- **Read transactions and query count (BE-01, BE-02, PERF-01).** `getStats` is read-only (its
  lazy-init branch deleted after a prod count of `0|0`), the import-log list runs through
  `ImportLogService`, no controller is `@Transactional`, and the player-view match history went from
  2 + M statements to 3 (9 → 3 for a 7-match player). Phase 148
- **Toggle tap area (A11Y-02).** `py-1 -my-1` gives the "+N more" / "Show less" toggle a 24px tap box
  with no layout change, measured in a browser at 390 and 360. Closes R-143-01. Phase 149

**What this milestone paid for.** *Measure before fixing.* The lazy-init branch and the N+1 were
both counted first; the count decided the change, and no permanent count assertion was added.
*UAT finds classes, not instances.* One stale player page led to a write-to-reader matrix of every
mutation, which closed the class in one gap round instead of one bug at a time. *A changed covered
file means re-verify.* Phase 146 was re-verified three times as later edits touched its covered
files, twice during the close itself.

### v6.5 Residuals & Publish Prep — ✅ SHIPPED 2026-11-29

**Goal (delivered):** Close every carried-forward item that does not wait on something outside the
repo. No new features.

**Delivered:** 3 phases (143–145), 7 plans, 25 tasks, 9/9 requirements, 82 commits before the close
(started 2026-11-25, shipped 2026-11-29). Outside `.planning/`: 27 files +1154/−203. No migration,
so **V19** is still next. The audit returned **passed** on its first run (9/9 requirements, 3/3
phases, 3/3 integration, 3/3 flows, all three phases Nyquist-compliant). The closeout was
**verified**: nothing newly acknowledged, 3 todos acknowledged at earlier closes still suppressed.

- **`/stats` residuals (STAT-28, STAT-29).** The one `SortingState` moved up into `StatsPage`, which
  stays mounted while "No filter selected" replaces the table, so clearing every tournament or season
  and reselecting keeps the sort; a column the new tab lacks still resets to Goals descending. The
  "+N more" / "Show less" toggle's accessible name is exactly its visible text, with the card and rank
  context as its `aria-describedby` description (UAT gap G-143-2, fixed by 143-03). Phase 143
- **Token tournament scope (VIEW-21).** One exists check over the list query's `match_squads` join
  runs first in all five token tournament reads; a tournament the player has no squad row in gets the
  identical `404 {"error":"Tournament not found"}`. Closes AR-142-01; manager reads unchanged.
  Phase 144
- **POM project info (LIC-4).** `backend/pom.xml` declares its own `<url>`, `<scm>` and one
  `<developer>` (id and name only), so the effective POM no longer credits Spring Boot. Make-public
  step 6 is done; steps 3–5 stay blocked on the purge. Phase 144
- **Import refusals and client-major checks (OPS-30, OPS-31, DOC-35, TEST-29, TEST-30).** All three
  importers refuse a dump newer than major 16, a header-less dump and a pre-V18 `player_positions`
  export before any database contact; both workflows' `test-scripts` version step and the integration
  test's preflight fail on a client that is not major 16. One value, `PG_EXPECTED_MAJOR=16` in
  `scripts/lib/pg-major.sh`, feeds all of them, so the Postgres 18 revisit changes one line. Phase 145

**What this milestone paid for.** *State that must outlive a child belongs to the parent that stays
mounted.* Lifting the sort fixed the reset without any sync code. *A voice-control name must equal
the visible text*; a name that only starts with it (143-02) still failed a real Voice Control check,
which is why UAT on a real assistive tool was worth running. *Refuse before the destructive step.*
Every refusal reads only the dump file, so a bad dump can no longer empty the target.

### v6.4 Mobile Stats Sort & Tournament Top Performers — ✅ SHIPPED 2026-11-24

**Goal (delivered):** Let the `/stats` player cards on a phone be sorted, and show each tournament's
top scorers and assisters on its page to managers and token holders alike.

**Delivered:** 2 phases (141–142), 5 plans, 10 tasks, 8/8 requirements, 70 commits before the close
(started 2026-11-23, shipped 2026-11-24). Backend and `frontend/src`: 22 files +1373/−128. No
migration, so **V19** is still next. The audit returned **passed** on its first run (8/8
requirements, 2/2 phases, 9/9 integration, 4/4 flows). The closeout was **verified**: nothing newly
acknowledged, 3 todos acknowledged at earlier closes still suppressed.

- **Mobile sort on `/stats` (STAT-25..27).** Below `md`, a "Sort by" select listing every column the
  table shows and a direction button sit above the cards. Both drive the one TanStack `SortingState`
  the desktop headers use, so the sort is never empty and survives crossing `md` both ways. Default
  is Goals, descending; nulls sort last; a sorted column that disappears resets in the same render.
  Measured at 390 and 360px on synthetic data. Phase 141
- **Tournament top performers (TOUR-07..09).** `/tournaments/:id` ends with Top Scorers and Top
  Assisters for that tournament, ranked by the `/stats` rules, with "No goals or assists recorded
  yet." when empty and deactivated scorers still ranked. The section sits last on the page, after the
  matches list or bracket (D-01 amended the planned placement). Phase 142
- **Token access (VIEW-19, VIEW-20).** `GET /api/player/{token}/tournaments/{id}/top-performers`
  returns only `{playerId, playerName, goals, assists}` for players with a goal or assist, refusing
  tokens like its siblings. Both modes feed one narrow `TopPerformerRow` type into the same cards;
  `/stats` is unchanged. Phase 142

**What this milestone paid for.** *Share state, don't sync it.* The phone control and the desktop
headers read and write one `SortingState`, so there is no second copy that could drift. *Narrow the
token response to what the cards render.* The token endpoint reuses the manager's aggregate query
and drops every field the cards don't use, so no ranking logic is duplicated on the server.

### v6.3 Top 5 Performers, Import Fit & Housekeeping — ✅ SHIPPED 2026-11-21

**Goal (delivered):** Extend the Top Scorers and Top Assisters cards from 3 places to 5, make the
CSV import dialog fit a phone, and prepare the repo for going public (a license, clean archived
verification records) while assessing a Postgres 18 upgrade. Visibility stayed private.

**Delivered:** 4 phases (137–140), 9 plans, 10/10 requirements, 101 commits before the close
(started 2026-11-15, shipped 2026-11-21). No migration, so **V19** is still next. The audit returned
**passed** (10/10 requirements, 4/4 phases, 5/5 integration, 3/3 flows); its tech-debt items were
paid down by quick task 261120-om4 before the close. The closeout was **override**, only from
acknowledging the Postgres 18 revisit-trigger todo.

- **Top 5 performers (STAT-22..24).** Both cards list 1st–5th with tie-sharing kept, by extending
  `RANK_ORDINALS`; measured in Chrome at 1280, 390 and 360px on synthetic data. Phase 137
- **Import dialog fits a phone (IMPT-22, IMPT-23).** The name-matching step restacks into one card
  per CSV row below `md`, the dialog scrolls as one area capped to the viewport, and the `/import`
  history table scrolls in its own box; three defects found by the browser check were fixed in the
  phase. Phase 138
- **License (LIC-01..03).** MIT in a root `LICENSE`, `package.json`, `pom.xml` and the README; every
  committed image, font and fixture checked and operator-confirmed; the unused `react.svg` removed.
  Phase 139
- **Verification records and Postgres 18 (VER-01, OPS-29).** The stale archived reports of phases
  97, 100, 112, 124 and 136 re-verified against today's code and re-fingerprinted (`v4:sha256:`);
  a six-place Postgres 16 → 18 assessment ending in **NO-GO**, with a dated revisit trigger. Phase 140

**What this milestone paid for.** *Measure layout in a real browser.* Every phone-width claim was
checked in Chrome at 390 and 360px, and that check found the three Phase 138 defects that jsdom
could not. *Re-verify, don't re-fingerprint.* A stale report was checked against today's code before
its digest was regenerated. *Assess before upgrading.* Writing the Postgres move down as one
coordinated six-place change made the no-go cheap and the revisit trigger concrete.

### v6.2 Minors' Data & Identity History Scrub — ✅ SHIPPED 2026-11-15

**Goal (delivered):** Take every real player's name (they are minors), the real team name and the 10
project-specific GCP identity values out of HEAD and out of every reachable git object and commit
message, so the repo is safe to make public. Visibility stayed private.

**Delivered:** 3 phases (134–136), 17 plans, 11/11 requirements, 103 commits before the close
(started 2026-11-04, shipped 2026-11-15). Outside `.planning/`, 15 files +141/−57. No migration, so
**V19** is still next. The first audit returned **tech_debt**; option B closed every item the same
day and the re-audit returned **passed** (11/11 requirements, 3/3 phases, 7/7 integration, 3/3
flows). The closeout was **override**, only from acknowledging 4 later-milestone todos.

- **Measure and scrub HEAD (PRIV-01, PRIV-02).** A counts-only engine and a pre-commit value gate in
  untracked `local/`; 3 frontend tests, 84 planning docs and CLAUDE.md moved to the synthetic
  Riverbend FC set as ordinary green commits, every test count equal to the baseline. Phase 134
- **Rewrite history (PRIV-03, SEC-05, DOC-33).** `git filter-repo` from a verified mirror backup:
  names, team forms and 10 GCP values replaced in every blob and message, old screenshots and CSV
  fixtures swapped for their HEAD blobs, SHA citations repointed through the commit-map. SEED-001
  resolved. Phase 135
- **Publish and clean up (DOC-34, OPS-24..28).** One approved force-push of `main` and 43 tags, a
  green Cloud Run deploy from the rewritten `main`, every local old copy removed (26,771 objects
  measured at 0), and the GitHub-side exposure recorded: 105 of 107 sampled old commits still served,
  Support purge pending. Phase 136

**What this milestone paid for.** *Measure in counts, never values.* Every gate, measurement and
record names a label and a number, so the scrub itself never re-leaked what it removed. *Scrub HEAD
first, as ordinary commits.* The rewrite then only had to make history match a HEAD that was
already green. *A force-push does not delete what the host already served.* The exposure is written
down as a make-public precondition rather than assumed gone.

### v6.1 Security Posture & Dependency Upgrades — ✅ SHIPPED 2026-11-01

**Goal (delivered):** Know and fix the app's vulnerability exposure, keep it checked before every
prod deploy, and get the facts needed to decide whether the repo can go public.

**Delivered:** 5 phases (129–133), 20 plans, 27 tasks, 10/10 requirements, 183 commits before the
close (started 2026-10-24, shipped 2026-11-01). Outside `.planning/`, 17 files +3,173/−2,098
(16 files +537/−91 without the npm lockfile). No migration, so **V19** is still next. The first
audit returned **tech_debt**; every item was fixed or re-verified the same day and the re-audit
returned **passed** (10/10 requirements, 5/5 phases, 5/5 integration, 2/2 flows). The closeout was
**verified**, with nothing newly acknowledged.

- **Baseline and policy (SEC-01, SEC-04, DOC-32).** Trivy over backend deps (125 findings), the
  frontend lockfile (163) and both runtime images, every finding triaged; SEED-001's 13 GCP identity
  values inventoried by label with a written NO-GO on a history scrub; CLAUDE.md rule 2 split so
  found defects are fixed by default. Phase 129
- **Backend upgrade (DEP-01, DEP-02).** Spring Boot 3.4.3 → 3.5.16, AWS SDK 2.57.3 with the unused
  netty engine excluded, Cloud SQL connector 1.30.2, BOM overrides and an Alpine brotli fix:
  findings 125 → 2, both not-affected. Live on Cloud Run. Phase 130
- **Frontend upgrade (DEP-03, DOC-31).** All 36 direct deps at the latest within-major release:
  lockfile 158 → 2 (dev-only), image 1 → 0, no visual regression; README leads with Node.js 24.
  Live on Cloud Run. Phase 131
- **Scan gate (SEC-02, SEC-03).** `scripts/security-scan.sh` (sha256-pinned trivy 0.76.1, four
  targets, red on fixable HIGH/CRITICAL) runs as a `security-scan` job that `deploy` needs in both
  workflows; the close procedure opens with a step 0 posture scan recorded in MILESTONES.md.
  Phase 132
- **Residuals (DEBT-01).** All 8 carried-forward residuals closed with re-checked reasons, one by a
  `vi.resetAllMocks()` test fix; gsd-core defect 2 reclassified as a standing monitor. Phase 133

**What this milestone paid for.** *Measure, fix, then gate.* Adding the deploy gate only after both
stacks were clean meant its first real run was green instead of blocking a deploy. *Fix found
defects by default.* The rule 2 split landed first, so every later review finding was fixed in its
phase rather than carried, and the carried-forward list ended empty.

### v6.0 Roster Rework, Residuals & Railway Off — ✅ SHIPPED 2026-10-23

**Goal (delivered):** Rebuild the roster around positions actually played, take Railway to zero
cost, and pay down the carried residuals.

**Delivered:** 6 phases (123–128), 20 plans, 51 tasks, 20/20 requirements, 210 commits before the
close (started 2026-10-17, shipped 2026-10-23). Outside `.planning/`, 79 files +2,585/−630.
Flyway **V18** dropped `player_positions`, so **V19** is next. The first audit returned
**tech_debt**, which inserted Phase 128. The re-audit returned **passed** (20/20 requirements, 6/6
phases, 5/5 integration, 5/5 flows). The closeout was **override**, caused only by acknowledging
the dated 2026-10-28 Railway billing check.

- **Preferred positions removed (POS-12, POS-13, POS-14).** Name and jersey only in the form, no
  `positions` on the API, `/roster` and the Stats tab; prod rows exported to an untracked CSV, then
  V18 dropped the table in one Cloud Run deploy. Phase 123
- **Roster rework (ROST-19 to ROST-25).** Group-coloured Actual Positions badges scored on each
  player's own last season, labeled action pills under a centred header, sortable Last appeared and
  Joined columns, and a deactivated name with no keyboard route. Phases 124, 127, 128
- **Railway off (OPS-21, OPS-22, OPS-23).** `docs/RAILWAY-TEARDOWN.md`; the project, secret and DNS
  deleted by the operator; every doc and `ci-railway.yml` say paused; Cloud Run is the only live
  deploy. Phase 125
- **Residuals (IMPT-21, TEST-27, CARD-27, MATCH-16, TEST-28, DOC-29, DOC-30).** Squad size locked
  once matches exist, the 7v7 attach-mode wording, the card tie-break on raw minutes, two tests and
  two doc fixes; then Phase 128 cleared the v6.0 review residuals (list-cache invalidation after
  match, squad, stats, import and season writes). Phases 126, 128

**What this milestone paid for.** *A removal that a running client still reads ships as two
deploys.* V18 dropped the table in the same deploy that stopped reading it, so the old revision
raced the drop (harmless here, recorded in CLAUDE.md). *Ask the UAT what the data means.* ROST-25
came from a Phase 124 UAT observation that all-time badges misdescribe a player who has moved
position.

### v5.10 Import Guard, Card Badges & Position Map — ✅ SHIPPED 2026-10-16

**Goal (delivered):** Stop a 9v9 SubTime file being imported into a tournament of another format,
keep the trading card's position badges on one row, and write down how SubTime position labels
translate into stored app positions.

**Delivered:** 3 phases (120–122), 3 plans, 11 tasks, 6/6 requirements, 71 commits before the close
(started 2026-10-14, shipped 2026-10-16). Outside `.planning/`, 8 files in `backend/`, `frontend/`,
`docs/` and README +605/−34. No schema change, so V18 is still free. The milestone audit returned
**tech_debt** with 0 blockers (6/6 requirements, 3/3 phases, 5/5 integration, 4/4 flows); the
Phase 121 items it found were resolved the same day, and what remains is deferred or record-only.
The closeout was **verified**.

- **Import guard (IMPT-19, IMPT-20).** `CsvImportService.confirm` refuses a CSV with non-zero LF or
  RF minutes confirmed into a 7v7 tournament (NULL size counts as 7) with a 400 before any write,
  naming the tournament's format; a real 7v7 export still imports with the unchanged translation,
  pinned by a unit test. 11v11 is deliberately unguarded (D-120-03). Phase 120
- **Card badge cap (CARD-25, CARD-26).** A pure `selectCardBadges` helper keeps the 6 positions
  with the most minutes, shown in GK→ST order with a pitch-order tie-break and no "+N"; tiers are
  computed after the cap, and a real-browser check showed six badges fit one row with the original
  spacing. Phase 121
- **Position mapping doc (DOC-27, DOC-28).** `docs/POSITION-MAPPING.md` has one table each for 7v7,
  9v9 1-2-1-2-2-1 and 9v9 1-3-2-3 (25 mapped rows checked against the translator), the LM+RM merge,
  pass-through with the CF→ST exception and the three refusals verbatim; 11v11 is a note until a
  real export exists. Linked from README. Phase 122

**What this milestone paid for.** *A signature must be chosen against the real data it must not
match.* The 9v9 guard keys on LF/RF minutes only because a real 7v7 export was read first and
carries neither. *A browser-only claim needs a browser.* The card's one-row layout was proven by a
real measurement and a UAT, not by a jsdom test.

### v5.9 Position Roles, Formation Import & gsd-core 1.16 — ✅ SHIPPED 2026-10-09

**Goal (delivered):** Make recorded positions reflect the roles players actually played in 7v7 and
9v9, let the SubTime import handle more than one 9v9 formation, bring the GSD toolchain and the
CLAUDE.md notes that describe it up to gsd-core 1.16.0, and close four named residuals from
v5.6–v5.8.

**Delivered:** 4 phases (116–119), 19 plans, 69 tasks, 14/14 requirements, 166 commits over 5 days
(2026-10-05 → 2026-10-09). Outside `.planning/`, 33 files in `backend/`, `frontend/` and `scripts/`
+2,520/−114. Two migrations (V16, V17), so V18 is next. The milestone audit first returned
**tech_debt**; a same-day cleanup fixed 116 WR-01 and IN-01..03 and re-verified 116–118, and the
audit was re-issued as **passed** (14/14 requirements, 4/4 phases, 5/5 integration, 2/2 flows). The
closeout was **verified**.

- **Position roles (POS-09..11, IMPT-15, IMPT-16).** V16 rewrites `player_match_position_minutes`
  per tournament format, gated on a read-only prod collision pre-check. SubTime labels now parse
  verbatim and are translated once at confirm by the tournament's squad size, with a 400 when two
  labels would collapse into one code. LW/RW move to the forward group. Phase 116
- **Formation-aware 9v9 import (IMPT-17, IMPT-18).** Option B from a written assessment: a Formation
  picker on the upload step, shown only for 9v9, stored on `matches.formation` (V17, backfilled
  `1-2-1-2-2-1`) and set only by import. Under 1-3-2-3, LB/RB and LW/RW stay as-is and one LM+RM pair
  merges into CM. A forgotten switch or attach-mode mismatch is refused with D-117-14's message.
  Phase 117
- **gsd-core 1.16.0 (TOOL-03, TOOL-04, DOC-25).** Installed with the standing probes re-run (sweep
  10/10, `init.phase-op 87`, 33/33 hooks). Defect 2 is still open on its eighth version. Every
  touched CLAUDE.md section was re-verified, and `gates.confirm_transition: false` removes the
  phase-completion prompt. Phase 118
- **Residuals (OPS-20, DOC-26, ROST-17, ROST-18).** The first throwaway-project bootstrap failed
  at the WIF pool create (IAM propagation lag); a bounded wait fixed it, and the second project came
  up with Cloud SQL backups on before it was deleted. README now says what CI's `test-frontend`
  runs. The avatar gains a layout-neutral 44px tap target. Get Link holds create and Regenerate
  across a close and reopen, so a second token cannot be minted. Phase 119

**What this milestone paid for.** *A live run can fail where the source read passed.* v5.8 closed
OPS-19 on an SDK source read; the first real bootstrap on a fresh project failed for a reason no
read would show. *A stored format is a snapshot.* Positions freeze to `squad_size` at import, so
the audit's WR-01 was fixed by showing the format at import rather than re-deriving history.
*Toolchain upgrades change validation, not just behaviour.* 1.16.0's `audit-open` rejected two
archived reports using an older status synonym, found only at the close.

### v5.8 Backups & Test Types — ✅ SHIPPED 2026-10-04

**Goal (delivered):** Make a rebuilt GCP project come up with Cloud SQL backups on, get the frontend
test files type-checked, and prove CI's type-check on a real runner.

**Delivered:** 2 phases (114–115), 3 plans, 6 tasks, 5/5 requirements, 47 commits over 2 days
(2026-10-03 → 2026-10-04). Outside `.planning/`: `bootstrap-gcp.sh` +4 lines, `CLOUD-RUN-SETUP.md`
+35/−3, and 11 frontend files +32/−16 (one new `tsconfig.test.json`, the rest test fixtures). No
backend or schema change, so V16 is still free. The milestone audit returned **tech_debt** with 0
blockers (5/5 requirements, 2/2 phases, 5/5 integration, 2/2 flows). Both of its pre-close items
were resolved before the close. The closeout was **verified**.

- **Backups survive a rebuild (OPS-19, DOC-24).** `bootstrap-gcp.sh` creates `futbold-db` with
  `--backup-start-time=10:00` (daily, default 7 retained). `CLOUD-RUN-SETUP.md` says so, gives a
  `describe`/`backups list` verify step, carries the flag in its manual `create` fallback, and has a
  `patch` row for an existing instance with backups off. Phase 114
- **Test files are type-checked (TEST-24, TEST-25).** A third `tsc -b` reference,
  `frontend/tsconfig.test.json`, covers all 46 test files. The 17 latent errors it exposed in 7 files
  were fixed with intent-matching fixtures. Quick task 261004-5ta then removed a same-basename
  `.ts`/`.tsx` test pair that let the wildcard include silently skip one file. Phase 115
- **CI type-check proven on a cold runner (TEST-26).** Cloud Run run 37254892608 (at `a5c3d33a`)
  and, after the quick task, run 37257715183 (at `79929403`) both went green through
  `test-frontend`'s `Type-check` step and on to deploy. Phase 115

**What this milestone paid for.** *A wildcard include can silently skip a file.* TypeScript resolves
`Foo.ts` and `Foo.tsx` in one directory to the same module, so a `.ts`/`.tsx` test pair left one
file unchecked. Code review found it, not the compiler. *Prove the final tree, not an earlier one.*
The first CI proof predated the quick task's tsconfig change. The close waited for a second dispatch
rather than calling the first one good enough.

### v5.7 Roster Photo Link & Docs Refresh — ✅ SHIPPED 2026-10-02

**Goal (delivered):** Make the roster photo open the player page like the name does, and bring the
README and CLAUDE.md back in line with the product after 14 milestones of drift.

**Delivered:** 2 phases (112–113), 4 plans, 5 tasks, 9/9 requirements, 53 commits over 3 days
(2026-09-30 → 2026-10-02). 4 product files changed, all frontend, +173/−8; README, CLAUDE.md and six
screenshots on the docs side. No backend or schema change, so V16 is still free. The milestone audit
returned **tech_debt** with 0 blockers (9/9 requirements, 2/2 phases, 5/5 integration, 4/4 flows).
Quick task 261002-0rt paid the debt down before the close. The closeout was **override**, only
because of one acknowledged todo filed after the audit (test files are never type-checked).

- **Roster photo → player page (ROST-13 to ROST-16).** An active player's avatar (photo or
  initials) on `/roster` opens `/players/{id}` in the desktop table and the phone card stack. It is
  aria-hidden and skipped by Tab, so there is still one tab stop per player. A deactivated player's
  avatar is not a link. Phase 112
- **README refresh (DOC-19 to DOC-22).** Six screenshots retaken or added on the synthetic Riverbend
  FC dataset (incl. Match Timeline and Pitch View), with `futbold_demo` dropped afterwards. The README
  also has a current Features list, Node.js 20.19+/22.13+, a Testing section, both runbook links and
  the gsd-core link. Phase 113
- **CLAUDE.md drift (DOC-23).** The public route is `/players/:id?token=`, and the note says
  V10–V15 only alter tables, so V16 is next. Phase 113
- **CI type-check fixed (audit WR-01).** CI's `npx tsc --noEmit` against the solution-style
  tsconfig checked zero files. It is now `npx tsc -b` (102 files), proven by a red-check. Quick task
  261002-0rt

**What this milestone paid for.** *A docs phase can find a CI defect.* Asking whether README's
"these are the suites CI runs" was true exposed a type-check step that had silently checked nothing.
The follow-up probe found test files are excluded entirely (27 latent errors), now a todo. *A
re-fingerprint is not a re-verification.* The quick task's README edits made 113 go stale for a real
reason, so the close re-verified it against the edited files rather than recomputing the digest.

### v5.6 Player Page Responsive Polish — ✅ SHIPPED 2026-09-30

**Goal (delivered):** Fix three rough edges on the player pages: the tournament dropdown cropped on
narrow screens, pitch bubbles too small at 640px and wider, and a copy-link button that gave no
feedback.

**Delivered:** 2 phases (110–111), 5 plans, 11 tasks, 4/4 requirements, 86 commits over 4 days
(2026-09-27 → 2026-09-30). 8 product files changed, all frontend, +920/−99. No backend or schema
change, so V16 is still free. The first milestone audit returned **tech_debt** (Phase 111 was
missing VALIDATION/SECURITY/UI-REVIEW and had 7 open review notes). All of it was closed before the
close, and the re-audit returned **passed**: 4/4 requirements, 2/2 phases, 5/5 integration, 4/4
flows. The closeout was **verified**.

- **Dropdown fits at 360px (VIEW-16).** The `/players/{id}` filter row stacks below `md`, the way
  `/matches` does, so the Tournament and Season menus open fully in every layout. The shared
  `MultiSelectDropdown` is untouched. Phase 110
- **Pitch scales with its card at every width (VIEW-17, VIEW-18).** The position pitch card has one
  card-relative (cqw) sizing, on the player page and on `/stats`. VIEW-18 was added at UAT, when the
  operator reversed "/stats unchanged"; the viewport gate and desktop px formula were deleted. Phase 110
- **Copy feedback (SHARE-03).** Copy shows a checkmark and "Copied" for 2 seconds, or an inline
  error with the link selected when the clipboard write fails. No toast library. The dialog fits at
  360px in both label states, including for a long unbroken name. Phase 111

**What this milestone paid for.** *A UAT reversal is cheaper than defending the original criterion.*
The fixed-px desktop labels on `/stats` looked worse next to the phone ones, and amending SC-4 into
VIEW-18 at UAT cost one plan (110-03) that deleted code rather than added it. *"Suggested, not
strict" applies to the one-fix-round rule too.* Five of seven info review notes turned out to be
a few lines each, and one (IN-05, a long unbroken name) reopened the very overflow 111-02 had fixed.
It was proven in a real browser before it was fixed.

### v5.5 Player View Polish & Pitch — ✅ SHIPPED 2026-09-27

**Goal (delivered):** Give the shared player link (`/players/{id}?token=`) a clear identity header
and a mobile-safe nav, and add a filterable Pitch view to every player page.

**Delivered:** 2 phases (108–109), 3 plans, 7 tasks, 6/6 requirements, 45 commits over 2 days
(2026-09-26 → 2026-09-27). 10 product files changed, all frontend, +1,424/−134. No backend or
schema change, so V16 is still free. The milestone audit returned **tech_debt**: 6/6 requirements,
2/2 phases, 7/7 integration, 4/4 flows, 0 blockers. The closeout was **override**, only because of
one acknowledged pre-existing todo (the dropdown crop below 360px).

- **Token view header (VIEW-10, VIEW-11).** The player name is the page `<h1>` at the manager
  layout's weight, with a muted `#N` beneath it. The Tournaments / ← My Card control moved onto the
  player row, so the team name gets the full width and wraps instead of truncating at 360/390px.
  The tournament pages keep the same look without a second `<h1>`. Phase 108
- **Pitch view and one shared filter (VIEW-12 to VIEW-15).** Every player page (manager, viewer,
  token) has a Stats / Card / Pitch toggle. One By Tournament / By Season / All Time filter row at
  page level drives all three views, including Stats (VIEW-15, added at discussion). Pitch reuses
  the `/stats` pitch card at trading-card width, with separate empty and nothing-selected states.
  Phase 109

**What this milestone paid for.** *A scope addition at discussion is cheaper than a follow-up
milestone.* Filtering Stats too (D-04) came up only once one shared filter row was on the table,
and it cost one more plan rather than a later inconsistency between views. *Browser checks catch
what jsdom cannot, including defects outside the phase.* The 360px UAT pass found the dropdown crop,
which predates v5.5. It was filed as a todo rather than fixed in scope.

### v5.4 v5.3 Residuals & GSD Notes Refresh — ✅ SHIPPED 2026-09-26

**Goal (delivered):** Clear every item carried forward from v5.3 except SEED-001: the six
info-level audit residuals, and the half of D-101-14 that was never re-checked against gsd-core
1.14.0.

**Delivered:** 3 phases (105–107), 5 plans, 9 tasks, 7/7 requirements, 68 commits over 3 days
(2026-09-24 → 2026-09-26). Only 4 product files changed, all frontend, +307/−61. The milestone
audit returned **passed**: 7/7 requirements, 3/3 phases, 4/4 integration surfaces, 2/2 flows,
0 blockers. The closeout was **verified**. Its two residual todos were fixed before the close rather
than acknowledged.

- **Podium toggle accessible names (STAT-20, STAT-21, TEST-23).** Each toggle's `aria-label`
  includes its card and rank value, plus `aria-expanded`. The unused `place` field is dropped, and
  the test title was renamed to what the test proves. WCAG 2.5.3 label-in-name is knowingly
  declined (D-04). Phase 105
- **Substitution toggle announces itself (MATCH-13, MATCH-14, MATCH-15).** A polite `sr-only`
  status region announces the hidden count. The two early returns were replaced by one
  `TimelineMessage` sub-component, with existing test assertions unedited. The substitutions-only
  state was checked in a real browser at 1280px and 390px on a throwaway match, which was then
  removed. Phase 106
- **gsd-core notes refresh (DOC-18).** All six D-101-14 markers were re-probed against the
  installed tree and located by content. Three inaccurate mechanism claims were corrected after one
  gap-closure round. The last over-scoped clause was fixed at UAT. Phase 107

**What this milestone paid for.** *A mechanism stamp is only as good as the clause it sits on.*
Phase 107 fixed three wrong claims, and in doing so introduced a new over-scoped clause
("only…on the interactive path") under a fresh "re-checked by source read" stamp. The wording was
partly copied from the prior verification's own gap prescription. The one-round rule
(calibration rule 2) held: the clause was fixed at UAT instead of by opening a second round.
*Residuals get cheaper the closer to the source they are fixed.* The close-time choice to resolve
the two todos rather than acknowledge them cost two small commits plus a re-verification, not a
future phase.

### v5.3 Stats Podium, Timeline Filter & Card Cleanup — ✅ SHIPPED 2026-09-24

**Goal (delivered):** Make the stats and match views more informative, and pay down the
trading-card filter debt together with its known defects.

**Delivered:** 3 phases (102–104), 4 plans, 11 tasks, 6/6 requirements, 65 commits over 3 days
(2026-09-22 → 2026-09-24). 16 non-planning files changed, +1,743/−293. The milestone audit returned
**tech_debt**: 6/6 requirements, 3/3 phases, 6/6 integration, 3/3 flows, Nyquist compliant on
every phase, no blockers. Six info-level residuals are carried as pending todos.

- **Top Performers podium (STAT-18, STAT-19).** A pure `rankPlayers` helper ranks by distinct
  value and drives both cards. Each rank caps at three names with a per-rank "+N more"/"Show less"
  control that resets when the data changes. There is no medal or podium styling, by design.
  Phase 102
- **One stats-filter seeding path (CARD-23, CARD-24).** `useStatsFilterDefaults` uses keyed
  one-shot refs and a `resetKey` render-phase reset. It replaced three duplicated seeding blocks
  and fixed the cached-player-switch defect (WR-02). `/stats` also gained an All Time fallback for
  an empty tournament list (D-04). Phase 103
- **Show substitutions toggle (MATCH-12).** A single `isSubstitution` predicate runs before the
  timed/untimed partition. `MatchEventsSection` owns the state, and it is never written to the
  events cache. Phase 104
- **PlayerForm dialog closed by diagnosis (ROST-12).** Six real-browser close-path readings all show
  `data-state=closed` after commit and a full unmount ≥1.2s later. That is Radix Presence behaving
  as documented, so no source changed. Phase 104

**What this milestone paid for.** *Verification staleness had a single, fixable cause.* The v5.1,
v5.2 and (at first) v5.3 closes all read `stale` on phases with untouched code. The root cause was
verifiers listing the milestone-wide `REQUIREMENTS.md` in `covered_files`, and every later plan
close edits that file. The v5.3 close proved it with `git diff` and re-fingerprinted without the
file. CLAUDE.md now keeps the verifier from listing it.

<details>
<summary>Historical: v5.2 Filter Defaults, Roster Ordering & Validation Backfill — shipped 2026-09-22</summary>

### v5.2 Filter Defaults, Roster Ordering & Validation Backfill — ✅ SHIPPED 2026-09-22

**Goal (delivered):** Fix two filter/ordering defaults that read wrong, and close the
validation-traceability ledger carried forward since v4.2.

**Delivered:** 2 phases (100–101), 7 plans, 5/5 requirements, 60 commits over 3 days
(2026-09-20 → 2026-09-22). Nine non-planning files changed, +866/−58 in code; 44 files and
+7,556/−142 counting planning. Git range `1c510023..16b3e11c`. Milestone audit found **three
blocker-severity coverage gaps, all on Phase 100, all closed in place** before this close — no
closure phase, no new requirement. Requirements coverage 5/5, phases 2/2, integration 3/3,
flows 4/4.

- **Filter order and default converged across all three surfaces (CARD-21, CARD-22)** — the
  `/cards` tab bar and the trading card's uncontrolled `Select` now read **By Tournament / By
  Season / All Time** and open on By Tournament with the active tournament preselected, matching
  `/stats`'s unmodified reference implementation exactly. Order comes from one shared
  `STATS_FILTER_OPTIONS` module; selection reuses `defaultTournamentSelection()`; an empty
  tournament list falls back to All Time. CARD-22 was verified in **both** auth paths, since the
  token-viewer control is a separate implementation — Phase 100
- **Deactivated players pinned below active ones in every sort state (ROST-11)** — a hidden
  `active` column (`columnVisibility: false`) carries the grouping comparator, composed ahead of
  the user's own `SortingState` on every render, with an `onSortingChange` wrapper stripping the
  pinned key back out so persisted user intent stays clean. Covered across every reachable sorting
  state plus adjacency, stability, empty/single-row and hidden-column-negative assertions —
  Phase 100
- **The ten-phase Nyquist ledger closed (TEST-22)** — all of {79, 81, 82, 83, 84, 85, 87, 92, 94,
  95} mechanically triaged, producing exactly one flag (Phase 83 / TOOL-02). That one was
  deep-audited and judged a **named residual**, not a closeable gap, and the ledger finalized. The
  stale six-phase traceability set was corrected in its last live copy in MILESTONES.md — Phase 101
- **Seeds classification split, SEED-002 archived (DOC-17)** — CLAUDE.md's archive-policy table
  now carries two `.planning/seeds/` rows that deliberately disagree (dormant → *stays live*,
  resolved → *archive*), and `SEED-002` moved to `.planning/milestones/seeds/` in the same commit
  as the table edit. Both `archive-policy.test.sh` and `doc-links.test.sh` proven green inside a
  throwaway worktree created after the commit — Phase 101
- **CLAUDE.md's gsd-core notes re-verified against the installed 1.14.0** — four claims re-probed
  against the installed tree rather than a changelog. The REQUIREMENTS Status allowlist was
  corrected from one combined three-value list to a real **asymmetry**: `milestone.cjs` accepts two
  values, `phase.cjs` accepts three, so a row at `In Progress` flips through one path and not the
  other. The 1.14.0 `--files-removed` flag is now documented, and five unchecked residuals carry an
  explicit not-re-checked stamp — Phase 101

**Two things this milestone paid for.** *A requirement's stated order can itself be the thing that
is wrong.* CARD-21/CARD-22 were scoped as "By Season / By Tournament / All Time, opening on By
Season". What shipped is By Tournament first, opening on By Tournament — the operator's real
preference, surfaced mid-phase. It was corrected **in writing** as D-100-10 with a REQUIREMENTS
footnote, not reinterpreted quietly at verification time. *A milestone audit catches what no phase
verification can.* Phase 100 closed carrying no `SECURITY.md`, no `VALIDATION.md`, and a
`VERIFICATION.md` measured against a tree commit `cf2c6623` had already replaced — while STATE.md's
"two open items before close" named two items that were **both about Phase 101**. Phase 100's
identical pair was tracked nowhere: not in STATE.md, not in ROADMAP.md, not in its own
VERIFICATION.md. All three were closable retroactively in place.

</details>

<details>
<summary>Historical: v5.1 Positions, Import Fixes & Mobile Polish — shipped 2026-09-19</summary>

### v5.1 Positions, Import Fixes & Mobile Polish — ✅ SHIPPED 2026-09-19

**Goal (delivered):** Fit the position vocabulary and CSV import to the team's 9v9 reality, and
clear a handful of player- and manager-facing rough edges.

**Delivered:** 4 phases (96–99), 11 plans, 25 tasks, 8/8 requirements, 115 commits over 4 days
(2026-09-16 → 2026-09-19; 34 non-planning files, +1,335/−208). Git range `39e1ea9e..08c13d30`.
Milestone audit **tech_debt, 0 blockers** — 8/8 requirements satisfied, 4/4 phases passed, 8/8
integration paths wired, 4/4 E2E flows.

- **Position vocabulary — 16 codes, then reordered (POS-07, POS-08)** — `LCM`/`RCM` added as
  advanced midfielders flanking CAM at `[32,31]`/`[68,31]`, then the whole vocabulary permuted to
  one pitch-faithful defense→offense, left→right order across both stacks and both drift guards in
  a single mirrored edit. The order was **derived from geometry, not taste**: sorting the live
  `PITCH` coordinates by y descending then x ascending reproduces it exactly, with the back line
  treated as one band. `columnRank()` now derives from `POSITIONS.indexOf()` and the hand-maintained
  `COLUMN_RANK` map is deleted, so the matrix and the picker cannot disagree by construction —
  Phases 96, 99
- **Import: `LF`/`RF` → `LCM`/`RCM`, forward-only (IMPT-13)** — a two-entry
  `POSITION_CODE_TRANSLATION` map applied at the single preview-DTO build site; `CsvParser` stays
  untouched. D-96-02 resolved **no backfill and no Flyway migration**, so V16 remains free —
  Phase 96
- **Import: OUT-only substitution (IMPT-14)** — a `Sub: X OUT` line with no incoming player parses
  as a null-`playerIn` event and renders as a downward-arrow "Player off" timeline row instead of
  erroring on `missing ' IN '`. Both grammar boundaries (neither-marker, IN-only) are pinned, and
  the edit grid's client validator was aligned with the backend's player-off-only contract —
  Phase 97
- **Trading card filter convergence (CARD-20)** — a session-gated
  `GET /api/players/{playerId}/view/tournaments` mirrors the existing token route through the
  identical `findByPlayerSquadMembership` query, with **zero** new service or repository code, so
  both auth modes resolve one player-scoped list. Closes the v5.0 audit's WARNING-2 — Phase 98
- **Phone layout (STAT-17, ROST-10)** — pitch dots scale in `cqw` below 640px (desktop byte-unchanged,
  D-98-08), and the roster Actions header right-aligns over its row buttons via a `div.text-right`
  *inside* the `th`. Both required a gap-closure round and an amended criterion; see below —
  Phase 98
- **Fixture PII closed (TEST-21)** — both committed SubTime CSVs now carry fabricated names, a
  fictional opponent and scrubbed jersey numbers, and `test-game.csv` was refreshed onto the format
  SubTime emits today, adding the repo's first current-format parser coverage — Phase 96

**Two things this milestone paid for.** *A relative fix can regress the absolute goal.* 98-02's
container-relative rewrite achieved its stated aim — dots hold 11.8–26.8% of pitch width at both
360px and 390px — while **regressing** legibility: at 390px the grid takes two columns, the pitch
card collapses to its structural 142px minimum, and the smallest label floored at 5.11px, below the
7px pre-phase bar. The plan's own backstop had assumed 360px was the worse case; the narrower card
at 390px was. Closed by 98-03 (dot base 12→17cqw), re-measured at **7.23px** against a predicted
7.238px. *A criterion can be unsatisfiable as written.* ROST-10 said "on a phone", but the roster
table is `hidden md:block` — at 360/390px no table renders at all, so the header is unobservable
there. Amended to ≥768px and verified at 900px (header edge 861px vs button edge 861px, delta 0px)
rather than quietly reinterpreted.

</details>

<details>
<summary>Historical: v5.0 Player-Facing Views, Stats Defaults & Matches Rework — shipped 2026-09-14</summary>

### v5.0 Player-Facing Views, Stats Defaults & Matches Rework — ✅ SHIPPED 2026-09-14

**Goal (delivered):** Opened the tournament views to players read-only, made the Stats page open on
the right data by default, and reworked the global `/matches` view — the first milestone that puts
a manager-built surface in front of players.

**Delivered:** 4 phases (92–95), 16 plans, 9/9 requirements, 140 commits over 7 days
(51 code files, +4,476/−779). Milestone audit **passed** — 9/9 requirements, 4/4 phases, 9/9
integration seams, 4/4 E2E flows, 0 blockers.

</details>

<details>
<summary>Historical: v4.4 Stats Product Pass & Guard Right-Sizing — shipped 2026-09-07</summary>

### v4.4 Stats Product Pass & Guard Right-Sizing — ✅ SHIPPED 2026-09-07

**Goal (delivered):** Gave the Stats page a real product treatment — starting with rethinking how position minutes are shown — and right-sized the guard suite so a `brew upgrade` cannot take down both deploys.

**Delivered:** 4 phases, 15 plans, 40 tasks, 12/12 requirements, 137 commits over 7 days (123 files, +21,556/−1,960).

- **Guard portability — the `yq` v5 escape hatch (TEST-15)** — `require_parser()` hard-pinned `version v4.`, so a `brew upgrade` or a runner-image refresh would have turned `failsafe-binding.test.sh` into `exit 1` in **every** environment, blocking both deploy workflows before a single assertion ran. It now decides usability by **capability probe** — exercising the exact `yq` constructs whose failure mode is a silent wrong answer — rather than by a version-banner substring. Proven with three captured `mktemp` PATH-shim runs: all 33 assertions pass under a `v5.0.0` banner, and the check still fails closed on an absent parser and on a wrong-flavour (kislyuk) one, naming what it got. Sequenced first on purpose — it protects the guard suite the next phase edits — Phase 88
- **The bypass corpus proves what it claims (TEST-16/17)** — the driver asserted `offenders >= 1`, under which an id could pass by tripping the *wrong* rule while the rule it targets has a hole. `expected_offenders()` now declares the exact offender set per id and the driver asserts exact-set equality. That assertion is what reduced **48 ids to 26** — one per distinct rule signature, zero coverage lost — as a *measurement* rather than an argument. Ordering was structurally enforced (`depends_on`), because retiring ids first to buy line-count headroom is the failure mode — Phase 89
- **Guard size is judged per-suite, not by one global number (TEST-18/19)** — the single `scripts/__tests__/` line ceiling coupled suites that guard nothing in common: closing a real safety residual in `confirm-target.test.sh` once had "delete rules from `failsafe-binding.test.sh`" as its only funding alternative. Calibration rule 3 is now per-file — name what a suite guards, justify its size against that subject — with **no number**, since any ratio loose enough for one suite exempts the one most needing discipline. `failsafe-binding.test.sh` is named as the one plainly disproportionate suite, with the corpus machinery (not the verdict functions) recorded as the paydown direction. NR-87-01 closed: `ImportHistoryTable.test.tsx` is 53 lines against a 54-line component — Phase 89
- **Stats page product pass (STAT-11/12/13/14)** — sketch-gated, four throwaway sketches judged before a line of production code. Position minutes became a heat matrix plus a pitch diagram behind a view toggle, with a `%` / `% + min` value toggle; the encoded quantity is percentage of the player's own minutes coloured to that player's own row max (the original report's "compare across players" reading was **corrected** after sketching it against real data). Column order is static defense→offense and never derives from magnitude. Top Performers became a row of weighted stat cards with per-tie avatar rows. `AggregateStatsTable` adopted `BrandTable` + an `md:hidden` stack; the other two took the app-light chrome tokens directly, because a dynamic-column matrix cannot card-stack meaningfully. Vocabulary swapped `LWB`/`RWB` → `LW`/`RW` (V14). Verified in a live browser at 390px and 360px — Phase 90 (8 plans: 4 planned, 4 gap-closure from phone-width UAT)
- **Planning-directory archive policy, written then executed (DOC-14/15/16)** — CLAUDE.md now carries a **closed classification table**: every top-level `.planning/` entry has a verdict (archive / stays live / delete) and a reason, including the "don't touch this" rows, so the next close is a decision already made rather than one re-litigated. Executed against the backlog: five quick tasks archived, the stale `research/` duplicate and the `ui-reviews/` screenshots deleted, `seeds/` left untouched (a dormant seed is *unstarted*, not finished). STATE.md's links were repointed **in the archiving commit**.
- **The one that cost the most to learn: a working-tree run is not evidence.** Phase 91 shipped a `doc-links.test.sh` citation that read **6 passed / 0 failed** locally and **5 passed / 1 failed** in a clean checkout — past both the executor's verify step and a code review — because `git rm` leaves the emptied directory on local disk where a fresh `git clone` has nothing. That suite gates `test-scripts`, which gates `deploy` in both workflows, so the local-only green would have blocked both deploys on push. The close procedure now mandates a throwaway `git worktree add --detach` run — Phase 91


<details>
<summary>Last Milestone: v4.3 Test Gate Integrity & Debt Paydown — ✅ SHIPPED 2026-08-31</summary>

**Goal (delivered):** Made the deploy gates actually gate what they claim, and cleared the accumulated todo backlog. Over half the scope was a single defect shape — *gates that do not gate* — which v4.2 kept finding one instance at a time; v4.3 named it and closed the known set. No new product surface, by design.

**Delivered:** 4 phases, 28 plans, 12/12 requirements, 208 commits over 9 days (35 non-planning files, +4,347/−210).

- **Failsafe binding & IT quarantine (TEST-07/08/09)** — the seven `*IT.java` Testcontainers classes had **not run in CI since 2026-08-17**. Failsafe is now bound to `integration-test`+`verify` in `backend/pom.xml` with `failIfNoTests=true`, so all seven execute under `mvn --batch-mode verify` and gate **both** deploy workflows, and a `verify` matching zero ITs fails the build instead of reporting a silent green. All seven green, zero quarantined. Proven on a real cold runner: `test-backend` 30s → 108s, a **+78s delta**, well under the agreed +180s bar for a shared-container refactor. Ryuk is disabled in CI only (D-05), and a red `test-backend` now prints an INFRASTRUCTURE / TEST FAILURE / MIXED / UNKNOWN classification banner with a sanitised evidence excerpt (D-06) — deliberately with **no retry**, because masking a real regression behind an auto re-run was rejected in favour of correct diagnosis — Phase 84 (17 plans, 4 adversarial rounds)
- **The guard parses, it does not grep (D-08)** — `failsafe-binding.test.sh` decides every `pom.xml` and workflow verdict by parsing with mikefarah `yq` v4, never by matching their text: the deploy job's `needs:` array must equal the set of all other jobs and carry no `if:`; the maven step's `run:` body, its env and the two cascading env nodes are pinned whole; the Failsafe plugin/configuration/execution nodes are closed key sets. A **48-id bypass / 16-id healthy corpus** mutates copies of the live files into `mktemp` fixtures and runs them through the *same shipped verdict functions* the live check calls — every bypass must produce an offender, every healthy id none, and an inert mutation is its own named failure. That corpus, not any single assertion, is the durable guarantee and the designated extension point — Phase 84
- **CI wiring integrity (TEST-10/11/12)** — every `*.test.sh` on disk is invoked by the `test-scripts` job of **both** workflows, carries the exec bit, and self-checks its **runtime** assertion count against its README figure via `verify_own_assertion_count` — replacing a static count-vs-count check that could not detect drift from reality and had already drifted three times (24 vs 26, 26 vs 39, 48 vs 49). The central `[D-14]` loop was deleted in favour of that composed per-suite property. **Proven adversarially, not observationally:** a present-but-unwired probe suite drove `[D-07(1)]`/`[D-11]` to FAIL by name, and a stripped exec bit drove `[D-07(2)]` to FAIL — both mutations reverted clean — Phase 85
- **Deploy path consistency (OPS-17, OPS-18, RUN-06)** — the backend origin reaching both deploy paths is now guarded by a fail-closed cross-path check that aborts **before the frontend image is built** when the configured origin disagrees with what `gcloud` resolves (each path compares itself against `gcloud`, so the two are transitively consistent; `BACKEND_URL`/`VITE_API_URL` deliberately keep their names). The importers' type-to-confirm guard now rejects the five libpq connection-overriding query parameters — `host`, `hostaddr`, `port`, `dbname`, `service` — case-insensitively and **before any connection is opened**, while still permitting `?sslmode=require`. Backend and frontend Cloud Run `min-instances` are enforced to agree across both deploy files, so always-warm and scale-to-zero cannot silently drift apart — Phase 86
- **Frontend fixes (UX-11, UX-12, UX-13)** — a long tournament name on `/matches/{id}` is bounded deliberately rather than hard-clipped mid-word; navigating to a new route now lands at the top of the page (`<ScrollToTop />` mounted inside `<BrowserRouter>`) instead of inheriting the previous scroll offset; and the import tables were restyled **in place** to the roster treatment per the `LeagueStandingsTable` precedent rather than adopting `BrandTable`, which is `hidden md:block` and would have removed both tables on phones and dropped the preview's `max-h-72` cap — Phase 87

**Quality gates:** all 4 phases goal-verified (`status: passed`, `behavior_unverified: 0`) and threat-secured (`threats_open: 0`). Milestone audit **passed** — 12/12 requirements via 3-source cross-reference, 6/6 integration seams WIRED, 3/3 E2E flows, 0 orphans. Integration was verified by **running** the suites, not reading the docs: all 12 `*.test.sh` green (`failsafe-binding` 33, `ci-wiring` 41, `confirm-target` 143, `db-migration.integration` 57, and 8 more), frontend `lint` clean, `build` green at 2,375 modules, `vitest --no-file-parallelism` 36 files / 329 tests.

**Two lessons this milestone paid for.**

*Reasoning is not measurement.* Phase 87 shipped a **broken** UX-11 fix (CR-01). `truncate` set directly on shadcn's `<Badge>` is inert — `badgeVariants` opens with `inline-flex`, so a bare text child becomes an anonymous flex item that `text-overflow` never clips and `min-width: auto` never shrinks; with the base `justify-content: center` the text is hard-clipped at *both* ends, which reads worse than no bounding at all. The plan had **explicitly prohibited** the inner-span fix, reasoning "Badge renders a `<span>`, not a `<button>`, so the ordinary route works" — true about the tag, wrong about the `display`. The durable form asserts the **negative** (the truncating element is *not* the flex container), because the original test asserted the positive and stayed green through the entire defect.

*Adversarial review is unbounded by construction.* Phase 84 needed 17 plans and four rounds, and every bypass closed after round 2 required deliberately editing `backend/pom.xml` or a workflow file to defeat your own deploy gate — treating the repo owner as the attacker. That produced explicit **test/guard calibration rules** in CLAUDE.md that now bound meta-work: guard against accidents and regressions, never owner sabotage; one gap-closure round per phase, then named residuals; a guard may not outgrow what it guards; threat registers scale to the app; don't build a checker for the checker.

**Closeout note:** `override_closeout` — 3 items acknowledged rather than resolved (2 pending todos, both `do_at: v4.4`, plus dormant `SEED-002`), and 2 carried forward from the v4.2 close. See STATE.md → *Deferred Items — Acknowledged at Milestone Close*. **NR-87-01 was CLOSED 2026-08-31, operator-approved** (`ImportHistoryTable.test.tsx` had outgrown its 54-line component to 70 lines at close — merging two class-constant cases with no assertion dropped brought it to 53, reconciled here in Phase 89 per TEST-19). The Phase 84 residual set stays open by design, all independently confirmed fail-closed or out-of-repo-reach. Documentation drift is recorded, not silently fixed: `87-01-PLAN.md` and ROADMAP.md's Wave-1 line still describe the superseded pre-CR-01 badge mechanism.

<details>
<summary>Previous: v4.2 Debt Paydown, Ops Hardening & UX Fixes — ✅ SHIPPED 2026-08-22</summary>

**Goal (delivered):** Cleared the pending-todo backlog that had accumulated since v3.x, hardened the destructive-import guard and the repo's cloud identity, and fixed three carried UX defects. No new product surface, by design.

**Delivered:** 6 phases, 18 plans, 49 tasks, 14/14 requirements. Import guard moved from regex-only enforcement to a runtime `CONFIRM_TARGET_DB_OK` sentinel checked before `TRUNCATE`; all four degenerate-URL shapes fixed via one shared `_parse_db_url` decomposition; GCP identity parameterized out of the deployment path and pinned by a regression gate; every `*.test.sh` suite wired into both CI workflows with a new backend-origin verification gate; `@MockBean` → `@MockitoBean` (unblocks Spring Boot 4); `LeagueStandingsTable` gated on `useCanWrite()` — the last ungated write surface; match-detail back-navigation now returns where you came from. Milestone audit **passed** — 14/14 requirements, 14/14 integration seams wired, 4/4 E2E flows, 0 blockers.

**Closeout note:** 10 items acknowledged rather than resolved (9 backlog todos + 1 dormant seed) — see STATE.md. Separately, 13 *inherited* open artifacts from v0.1–v2.7 were resolved during this close rather than deferred, including live browser verification of four items dating to v1.0.

<details>
<summary>Previous: v4.1 Design Consistency, Match Events UX & Guard Extraction — ✅ SHIPPED 2026-08-03</summary>

**Goal (delivered):** Rolled the approved v4.0 roster table design out across the remaining table views, made match events readable instead of a raw edit grid, and safely de-duplicated the destructive DB-import guard. Three fully independent tracks, run in parallel.

**Delivered:**
- **Table design rollout (TBL-01–05)** — sketch-gated, with the open row-tint question resolved to **Retuned Pass A** (`rgba(34,197,94,0.05)` / `rgba(239,68,68,0.05)` / `rgba(245,158,11,0.05)` on W/L/D rows, badges untouched) and the standings our-team row to **tinted + bold** — a human-directed combination of two separately-rendered sketch variants. Two shared components now own the treatment's single definition: `BrandTable` (`components/ui/brand-table.tsx`) and `PageShell` (`components/layout/PageShell.tsx`), consumed by all seven manager pages. `/roster` was refactored onto both with byte-identical output. Below `md`, `/matches` and `/tournaments` render card-stacks with every desktop action reachable via `aria-label`led icon buttons; `LeagueStandingsTable` deliberately stays a horizontally-scrolling table (D-16). The app's last duplicate matches table was deleted — tournament detail now mounts `<MatchTable hideTournamentColumn hideActions>`, the first cross-feature table reuse in the codebase — Phase 75
- **Match events read-first (MATCH-07–11)** — sketch-gated. `MatchEventTimeline` renders a single-column, earliest-first chronological timeline for **every** viewer, showing the full detail the old read-only viewer table dropped: goal assists (muted sub-line, never inline), the player substituted off (one entry with an inline arrow pair, wrapping rather than truncating long guest names), and own/opponent goals (24px-indented, 0.55 opacity, deliberately playerless). No new endpoint, field, join, or query key — the data was already on the wire and merely dropped client-side. The GOAL glyph is a **custom hand-drawn football SVG**, a human-directed amendment after both lucide candidates were rejected as unreadable at 18px. Managers toggle to the existing grid via "Edit events" behind a dirty-discard `window.confirm`; `MatchEventTable`'s read-only branch is deleted (D-14), leaving exactly one read rendering and one edit surface. Below `md` the grid becomes a card-stack of full-width controls sharing one definition with the desktop table, plus the codebase's first bottom-anchored sticky action bar — Phase 76
- **Confirm-target guard extraction (TEST-04, OPS-10–12)** — done in the order the source todo prefers: **coverage asymmetry closed first**. A new DB-free `confirm-target.test.sh` (77 assertions: 9 sanitize, 10 derive, 7 typed-name golden cases, `db-import-cloudsql.sh`'s four pre-proxy rejection branches, and a 20-assertion `[D-09]` structural anti-re-inlining block) was written *before* the library existed. Only then was `scripts/lib/confirm-target.sh` extracted and both importers pointed at it via `BASH_SOURCE`-relative sourcing. Proven behavior-identical: the Phase 74 integration suite passed **unmodified** at 67/0. Both suites wired into `test-scripts` in both CI workflows, gating deploy — Phase 77

**Quality gates:** all 3 phases goal-verified (`passed`), UAT'd (8/8, 12/12, 6/6), and threat-secured (`threats_open: 0`). Milestone audit **passed** — 14/14 requirements (3-source cross-reference), 6/6 integration seams WIRED, 5/5 E2E flows, 0 orphans. Frontend gate green at 32 files / 271 tests.

**Two defects the process caught that a green suite would not have.** The manual OPS-12 Cloud SQL run found the post-import completion line naming *production* instead of the actual target — the same defect class the phase was extracting (`31cb32a`). And the phase's own code review found the anti-re-inlining assertion trivially bypassable by whitespace/backtick variants (CR-01, fixed in `6a02a8f`); a follow-up security re-audit then found a *further* bypass in the fix, closed as documented accepted risk **AR-01** after runtime subshell detection was rejected on cost (this box runs bash 3.2.57, where `BASHPID` is unset).

**Post-close note:** Phase 76 shipped without a goal-backward verification pass — UAT, security, and UI review all ran, but `76-VERIFICATION.md` was never written. The milestone audit caught it, and the verifier returned 5/5 with no defect. Those four artifacts are independent; a phase can pass three and miss the fourth silently.

<details>
<summary>v4.0 Product Redesign — Roster, Positions & Match View — ✅ SHIPPED 2026-07-26</summary>

**Goal (delivered):** Returned to product/UI work after three ops milestones — redesigned the roster and match-view experiences, reworked position labels to reflect real on-pitch data, and supported the team's 7v7 → 9v9 transition. Also cleared the last carried-forward v3.6 debt item.

**Delivered:**
- **Position model (POS-01–06)** — vocabulary expanded to **14 codes** (added LWB/RWB for 9v9 wing-backs, LCB/RCB for an 11v11 back four, all in the `def`/blue group) and **centralized**: four previously unsynced definitions collapsed to one source per side (`Position.java`, `types/player.ts`) with drift guards on both that hardcode the canonical list independently, so either side diverging breaks its own test. `tournaments.squad_size` added (V13, existing rows backfilled to 7, new default 9). A player's **actual** on-pitch role is derived at read time from `player_match_position_minutes` by reusing `StatsService.getPositionBreakdown` — no new endpoint, no heatmap (the data has no x/y). Labels unified to "Preferred Positions" / "Actual Positions" across roster, player detail, and the manager Stats page — Phase 70
- **Roster redesign (ROST-07–09)** — sketch-first, with a human-approved throwaway HTML mockup as the binding contract before any React was written. `/roster` stays table-first and distinct from `/cards`: maroon-inverted table header (radius-clipped via `overflow-hidden`), roomier neutral rows with inactive dimming, larger platinum-ringed `player.id`-seeded avatars, icon-button row actions with a divider-separated destructive Delete, two distinct position badge columns, and a mobile card-stack below `md` — Phase 71
- **Match-view redesign (MATCH-04–06)** — new presentational `MatchScoreboard` (centered score, side-by-side names, home/away orientation flip, in-scoreboard W/L/D badge, single maroon top-stripe, neutral `–` no-score placeholder) replaces the old in-body Result section; match status **relocated, not removed**, to a low-prominence read-only header pill visible to all viewers, with the manager Select reduced to Scheduled/Completed and graceful legacy-CANCELLED rendering; Squad/Events/Stats and the single-page layout preserved — Phase 72
- **README screenshots (DOC-10–12)** — all four images recaptured against the shipped redesigns using a committed, guarded synthetic seed (`scripts/seed-demo.sql` + `seed-demo.sh`, a fabricated 13-player "Riverbend FC"), **fixing a real PII leak of minors** in the prior `roster.png`/`match-view.png`; the sweep also caught and redacted a pre-existing leak across 7 planning docs. Includes an anonymous trading card in the newest design — Phase 73
- **DB-migration integration test (TEST-02, TEST-03)** — the carried-forward v3.6 debt item, closed. `scripts/__tests__/db-migration.integration.test.sh` drives the **real, unmodified** `db-export-railway.sh` / `db-import-railway.sh` / `db-import-local.sh` end-to-end against a throwaway `postgres:16` on port 55432, Flyway-migrated via the `flyway/flyway` image, guarded by a live-connection `assert_ephemeral_target()` marker check. Asserts real row and field data — not exit codes — across data fidelity, idempotency, abort-before-`TRUNCATE` proven by surviving rows, and cross-database portability. Wired into CI as a `test-scripts` job in **both** workflows — Phase 74

**Quality gates:** all 5 phases goal-verified (`status: passed`), UAT'd, threat-secured (`threats_open: 0` on every phase), and Nyquist-compliant. Milestone audit **passed** on re-run — 17/17 requirements (3-source cross-reference), 8/8 cross-phase integration seams WIRED, 4/4 E2E flows COMPLETE, 0 orphans.

**Post-audit debt cleanup (same day):** the two retroactive Nyquist audits (Phases 70, 73) each found real gaps rather than rubber-stamping — Phase 70's POS-05 was entirely untested and its V13 backfill unasserted; Phase 73 turned out to have shipped a **destructive `TRUNCATE` script with ~12 rejection branches and zero tests**, hidden behind a docs-phase label. Six new test artifacts landed (+57 assertions). Separately, `ci-cloudrun.yml` gained the `test-backend`/`test-frontend` jobs it had lacked since Phase 38, so the primary deploy path is no longer ungated.

</details>

<details>
<summary>v3.6 Cloud-Primary Transition & Architecture Docs — ✅ SHIPPED 2026-07-16</summary>


**Goal (delivered):** Repositioned the project so Google Cloud Run reads as the primary deploy target and Railway a maintained, manual-only secondary; added a reverse Cloud SQL → Railway data-copy path; redesigned the architecture documentation into a three-diagram set; and cleared the last carried-forward UAT debt. Docs / ops / CI only — zero backend or frontend application code changed.

**Delivered:**
- **Deploy repositioning (CD-01/02/03)** — renamed the Railway workflow (`ci.yml` → `ci-railway.yml`, `name: Railway CI/CD`) and dropped its `on.push` trigger so it deploys `workflow_dispatch`-only (both platforms now manual); repositioned the README badge row + Deploy sections Cloud-Run-first, destaling every stale `ci.yml`/auto-deploy reference — Phase 66
- **Reverse data migration (OPS-09)** — added the Cloud SQL → Railway direction (`db-export-cloudsql.sh` via proxy + `db-import-railway.sh` via direct psql), `git-mv`'d `db-export.sh` → `db-export-railway.sh`, and hardened both prod-target imports with a type-to-confirm guard (operator types the live target DB name, derived from the connection URL, before a destructive `TRUNCATE`); `DB-MIGRATION.md` bidirectionally restructured — Phase 67
- **Architecture diagram set (DIAG-01/02/03)** — replaced the single stale `futbold-arch` diagram with three editable Excalidraw sources + rendered PNGs (platform-agnostic logical, Google Cloud, Railway) embedded in the correct README sections — Phase 68
- **UAT debt closure (DEBT-01)** — formally closed the two carried-forward Phase 58 null-date UAT items (Test 3 — `/matches` null rows sort last; Test 5 — detail pages tolerate a missing date) as test-covered, backed by a fresh green frontend suite run; documentation/verification only, no product surface added — Phase 69

**Quality gates:** all 4 phases goal-backward verified (`status: passed`); Phases 66 & 67 additionally UAT'd (3/3 each) and threat-secured (`threats_open: 0`). Milestone audit **passed** — 8/8 requirements satisfied (3-source cross-reference), 4/4 cross-artifact integration links WIRED, 0 orphans; Nyquist N/A (no application code). One deferred idea at close: integration-test the DB-migration scripts against an ephemeral Postgres (v3.6 verification was static-only by design) — **delivered in v4.0 Phase 74**.

</details>

<details>
<summary>v3.5 Cloud Cost Finalize & Tournament Polish — ✅ SHIPPED 2026-07-12</summary>

**Goal (delivered):** Closed the two parked cloud/docs items (runbook indirection + always-warm cost measurement) and reordered league tournament pages to lead with standings. The cost measurement turned into a live ops decision.

**Delivered:**
- **League standings-first (UX-08)** — LEAGUE tournament detail pages render the League Standings table above Matches (CUP order unchanged) + empty-state copy cleanup + RTL section-order regression test — Phase 63
- **Runbook indirection collapse (DOC-09)** — the root README links directly to `docs/CLOUD-RUN-SETUP.md` in a single hop (backend/README now cited only for env vars) — Phase 64
- **Always-warm cost measured + applied (RUN-04)** — a deploy-free `min-instances=1` window (both services, 2026-07-07→07-11) measured **~$0/mo (free-tier-absorbed; ~$2–3/mo steady-state floor)**; the cost doc records the figure and explains the prior botched attempts (every CI deploy silently reset `min-instances` to 0). **Scope deviation:** because the cost was negligible, the **backend was kept warm** (`min-instances=1`, Scenario D) instead of reverting — reversing the Phase 45 scale-to-zero decision for the backend only, with `--min-instances=1` pinned in both deploy files; frontend stays scale-to-zero — Phase 65

**Quality gates:** Phases 63 & 64 goal-backward verified; Phase 65 UAT'd (3/3), threat-secured (`threats_open: 0`), live-confirmed via `gcloud`. Milestone audit **tech_debt** (ship-ready) — 3/3 requirements; the accepted scope deviation was the headline finding.

</details>

<details>
<summary>v3.4 Tech Debt & Sharing Explorations — ✅ SHIPPED 2026-07-05</summary>

**Goal (delivered):** Paid down the CSV/query-key tech debt from the v3.3 review and shipped two client-side player-sharing features — a downloadable trading-card image and a scannable QR of the player share link. (The exploratory short-URL idea was researched and **declined** — shortening solves a non-problem; the QR serves the real share/print need with zero backend.)

**Delivered:**
- **CSV import hardening (IMPT-11, IMPT-12)** — every malformed/edited CSV path that once threw a raw 500 (missing/garbled `Score:`, a `Sub:` line without ` IN `, non-numeric numeric cells) now returns a descriptive HTTP 400 via guard-then-parse + `parseIntOrThrow` — Phase 59
- **Centralized query keys (DX-01)** — a hierarchical `queryKeys` factory is the single source for all 22 cache-key paths, with 28 parity tests and an ESLint guardrail banning raw array-literal keys — killing the drift class that once broke CI — Phase 60
- **Card image export (SHARE-01)** — client-side `html-to-image` capture of the card only (`pixelRatio: 3`, `cacheBust: true`), shared `slugify`, adaptive mobile-share/desktop-download; scoped prod R2 CORS verified. Post-ship fix: transparent corners (drop opaque bg + strip shadow on export) — Phase 61
- **Shareable QR code (SHARE-02)** — the Get Link dialog renders a fully client-side QR (`qrcode.react`, 180px, ECC-M, 4-module quiet zone) of the exact `/players/:id?token=` URL + a Download-QR PNG; token never leaves the browser — Phase 62

**Quality gates:** all 4 phases goal-backward verified; Phase 62 also UAT'd (4/4, incl. physical scan), threat-secured (`threats_open: 0`), and UI-audited (21/24). Milestone audit **passed** — 5/5 requirements, 5/5 integration seams, 3/3 E2E flows. Frontend `lint + 144 tests + build` and backend `mvn -B test` green.

</details>

<details>
<summary>v3.3 Player View Fixes & Polish — ✅ SHIPPED 2026-07-01</summary>

**Goal (delivered):** Fixed the token-viewer card-view login bounce, made the player view's Stats⇄Card switch an explicit Card-first toggle with Match History on its own control, and cleared the tracked a11y/sort/penalty-notation backlog.

**Delivered:**
- **Token card-view auth fix (AUTH-06, AUTH-07)** — token (non-authenticated) viewers can open the trading card and use its season/tournament filters without bouncing to `/login`: new token-scoped `/api/player/{token}/seasons` + `/tournaments` endpoints route through the existing `PlayerViewInterceptor` and delegate to the manager `StatsService`/`TournamentService` (no duplicated business logic); the frontend 401-redirect exemption was generalized to `/api/player/{token}/*`. Invalid tokens show a distinct message via a three-way EXPIRED / INVALID_TOKEN / fallback error branch — Phase 56
- **Player view UX & penalty notation (UX-07, CUP-07)** — the player detail page defaults to the Card view with an explicit labeled Stats/Card toggle and Match History on its own separate collapsible control; `MatchHistoryTab` renders penalty scores via the shared `formatMatchScore` helper (`2 (4) : 2 (3)`) — Phase 57
- **Table a11y & null-date sort (A11Y-01, SORT-01)** — a shared `SortableHeader` (button-in-`th` + `aria-sort`) makes sortable headers Tab-focusable and Enter/Space-operable across the Match, Tournament, Player, and Aggregate-stats tables; null/missing-date rows sort deterministically last on /matches and /tournaments regardless of direction — Phase 58

**Quality gates:** all 3 phases goal-backward verified and UAT'd; milestone audit passed (6/6 requirements) after closing the A11Y-01 stats-table gap (commit e8cdb73). Frontend lint+test+build (93 tests) and backend `mvn -B test` green throughout. Two Phase 58 UAT scenarios deferred (blocked — a dateless match isn't creatable via the manual UI; covered by automated tests).

</details>

<details>
<summary>v3.2 Frontend Fixes — Auth Redirect & Penalty Display — ✅ SHIPPED 2026-06-27</summary>

**Delivered:** Global 401 → `/login` auto-redirect — backend returns 401 (not 403) for unauthenticated requests via `HttpStatusEntryPoint`; `ApiError` carries the request URL; an exemption-aware `shouldRedirectOn401` is wired into both `QueryCache.onError` and `MutationCache.onError` (public token VIEW verbs, login path, and already-on-`/login` exempt; manager paths still redirect) — Phase 55 (AUTH-05). Shared `formatMatchScore` helper gives `MatchTable` and `TournamentDetailPage` a single source of truth for `2 (4) : 2 (3)` penalty notation — Phase 55 (CUP-06). Verified 4/4, human UAT 2/2, security 7/7; milestone audit passed.

</details>

<details>
<summary>v3.1 Deployment Doc Fixes — ✅ SHIPPED 2026-06-25</summary>

**Delivered:** Opt-in `VIEWER_USERNAME`/`VIEWER_PASSWORD` documented across 7 surfaces and wired into the Cloud Run deploy pipeline (Phase 53, VDOC-01–04 + PIPE-01); `docs/CLOUD-RUN-COST.md` scenarios reordered A → B → C → D with GCP Console steps corrected to the real "Startup CPU boost" checkbox (Phase 54, COST-01/COST-02). Both phases verified, UAT-passed, security-audited (`threats_open: 0`); milestone audit passed.

</details>

</details>
</details>

</details>

</details>

## Requirements

### Validated

- ✓ Manager can add a player to the roster with name, jersey number, position(s), and optional photo — v0.1
- ✓ Manager can edit a player's profile details — v0.1
- ✓ Manager can deactivate a player (removed from active roster without deleting history) — v0.1
- ✓ Manager can reactivate a deactivated player — v0.1
- ✓ Manager can permanently delete a player from the roster (with confirmation) — v0.1
- ✓ Manager can create and manage tournaments in league and cup formats — v1.0 (TOUR-01)
- ✓ Manager can create matches within a tournament and enter results — v1.0 (MTCH-01, MTCH-02)
- ✓ Manager can select per-match squads from the season roster — v1.0 (MTCH-03)
- ✓ Manager can record match events (goals, cards, substitutions) with minute — v1.0 (MTCH-04)
- ✓ App tracks player performance stats (goals, assists, minutes played per position) — v1.0 (STAT-01, STAT-02, STAT-03)
- ✓ Manager can manually edit any player stat after a match — v1.0 (STAT-04)
- ✓ App displays live league standings and cup knockout brackets — v1.0 (TOUR-02, TOUR-03)
- ✓ Manager can import a SubTime CSV file to populate match stats with preview and conflict handling — v1.0 (IMPT-01, IMPT-02, IMPT-03)
- ✓ Players can view their own stats and match history via read-only private link — v1.1 (PLAY-01, PLAY-02, PLAY-03)
- ✓ Manager sees team name and logo in the navigation bar — v1.2 (NAV-01)
- ✓ Stats table shows Min/Game and % Min columns; position breakdown table with per-player gradient — v1.2 (STAT-05, STAT-06, STAT-07)
- ✓ "Apps" renamed to "Games" across Stats and Player views; match breakdown modal widened — v1.2 (STAT-08, UX-01)
- ✓ Manager can set game duration on tournaments (powers % Min) — v1.2 (TOUR-04)
- ✓ Cup match creation uses structured round dropdown; hidden for LEAGUE — v1.2 (TOUR-05)
- ✓ Read-only import history log shows every CSV import with date, filename, match, and row count — v1.2 (IMPT-04)
- ✓ App connection pool tuned to eliminate HikariPool thread starvation warnings — v1.3 (BACK-01)
- ✓ Positions field labelled "Main positions" in player add/edit form — v1.3 (ROST-06)
- ✓ Cup bracket rows display correct team names from env var and match data — v1.3 (CUP-01)
- ✓ League standings table shows team name from `VITE_TEAM_NAME` env var — v1.3 (STND-01)
- ✓ Stats page tabs ordered Tournament → Season → All Time — v1.3 (STAT-09)
- ✓ CSV import auto-detects opponent from first comma-delimited token; zero-minute players and position stats excluded — v1.3 (IMPT-05, IMPT-06, IMPT-07)
- ✓ Import correctly assigns STARTER vs SUB role per player based on "Starting Lineup" section of SubTime CSV — v1.4 (IMPT-08)
- ✓ Manager can set a cup match round to "3rd Place"; bracket enforces per-round capacity limits; at-capacity rounds disabled in match form and bracket new-round Select — v1.4 (CUP-02, CUP-03, CUP-04)
- ✓ Cup bracket winner/loser visually distinguished (bold + foreground vs muted); all numeric inputs select-all on focus; header logo navigates home — v1.5 (CUP-05, UX-02, UX-03)
- ✓ CSV import Skip correctly drops events for skipped players; Guest option keeps events with CSV name without writing stats — v1.5 (IMPT-09, IMPT-10)
- ✓ EXTERNAL cup bracket matches support inline score editing (pencil icon → H/A inputs → Save/Cancel) and score entry in new-round form — v1.5 (Validated in Phase 999.1)
- ✓ Manager routes protected by username + password session auth (Spring Security, JSESSIONID, 7-day timeout, BCrypt credentials from env vars) — v1.6 (AUTH-01, AUTH-02, AUTH-03, AUTH-04)
- ✓ Unified player detail page at `/players/:id` — managers via session (full view + Edit + Get Link), external users via `?token=uuid` (read-only) — v1.6 (CARD-01, CARD-02, CARD-03)
- ✓ Top performers mini-table on Stats page (top scorer + top assister, reactive to tournament filter, client-side derivation from existing query data) — v1.6 (STAT-10)
- ✓ Trading card view — portrait card with photo, red-scale position badges normalized to player's % range, team logo overlay, jersey number, stats selector (All Time / By Season / By Tournament), available to both manager and external token users — v1.6 (CARD-04, CARD-05, CARD-06, CARD-07)
- ✓ Backend prod profile reads all secrets from env vars (DATABASE_JDBC_URL, ALLOWED_ORIGIN, MANAGER_USERNAME, MANAGER_PASSWORD) — no committed secrets, fail-fast on missing vars — v2.0 (CONF-01, CONF-02, CONF-03)
- ✓ Testcontainers integration tests run without skipping when Docker is available; TestSecurityConfig @Profile("it") pattern; 37 ITs pass against Docker Engine 29.3.1 — v2.0 (TEST-01)
- ✓ Backend and frontend built and run as production Docker containers (multi-stage Dockerfiles: Maven → JRE, Node → Nginx); docker-compose orchestrates full stack locally — v2.0 (CONT-01, CONT-02, CONT-03)
- ✓ GitHub Actions three-job CI/CD pipeline (test-backend ‖ test-frontend → deploy) runs on every push to main; deploy gated by both test jobs — v2.0 (PIPE-01, PIPE-02, PIPE-03)
- ✓ App deployed to Railway with custom frontend domain and api.* backend domain; test-gating verified end-to-end in production — v2.0
- ✓ GitHub Actions CI actions bumped to v5 — no Node.js deprecation warnings in CI output — v2.1 (CI-01)
- ✓ Bracket query invalidated on match create/edit — bracket auto-refreshes without manual reload — v2.1 (BUG-01)
- ✓ Top performers table shows all tied players comma-separated, pluralizes labels, hides zero-value rows — v2.1 (PERF-01)
- ✓ Match editing consolidated to MatchDetailPage — single "Edit match ✎" entry point for metadata; list is view-only — v2.1 (MATCH-01, MATCH-02)
- ✓ Score and Status sections merged into single inline Result section — no duplicate fields — v2.1 (MATCH-03)

- ✓ Player photos stored in Cloudflare R2; prod photos survive container redeploys; URL stored as full R2 public URL — v2.2 (PHOTO-01)
- ✓ Partial R2 config (some but not all 5 env vars) causes fail-fast at startup with clear error — v2.2 (PHOTO-02)
- ✓ Edit and Get Link buttons visible on /players/{id} in prod; JSESSIONID cookie carries SameSite=None; Secure; cross-origin session auth works on Railway — v2.2 (BUG-02)
- ✓ Position breakdown on player detail page redesigned as horizontal progress bars with red-scale opacity gradient proportional to usage % — v2.2 (UX-04)
- ✓ Trading card redesigned with textured red gradient, tier-based position badges (primary/secondary/tertiary), SVG wave divider, and gold-bordered stat boxes with icons — v2.2 (CARD-08)
- ✓ Manager can open a hamburger menu on mobile; top nav bar collapses on small screens, slide-in drawer with 5 nav links + Logout; drawer closes on nav link tap, overlay tap, or X; desktop nav unchanged at ≥768px — v2.3 (MOB-01, MOB-02, MOB-03, MOB-04)
- ✓ Roster, Tournament detail, Stats, and Match detail pages readable and actionable on phone screens — overflow-x-auto on tables, responsive padding, full-width selectors on mobile — v2.3 (MOB-05, MOB-06, MOB-07, MOB-08)
- ✓ Manager can view all active players' trading cards on a dedicated /cards page; responsive 1/2/3-column grid; single sticky filter bar (All Time / By Season / By Tournament) drives all cards simultaneously; Cards nav entry between Stats and Import — v2.3 (GRID-01, GRID-02, GRID-03)

- ✓ Manager scrolling /cards sees filter bar dock flush below AppNav — AppNav is globally sticky (z-20), filter bar anchors at top-16; no card content bleeds above filter at any breakpoint — v2.4 (CARDS-01)
- ✓ Trading card displays a larger player photo — photo area 144px → 176px square; aspect-[3/4] and card frame unchanged — v2.4 (CARD-09)
- ✓ Trading card stats section uses larger icons (20px), numbers (`text-2xl`), and labels (`text-sm`) with more padding (`py-3`) — visually balanced with badge fonts tuned to match — v2.4 (CARD-10)
- ✓ Trading card query key includes token prop — manager and public token routes never share cached stats — v2.5 Phase 35 (BUG-03)
- ✓ Seasons/tournaments queries skip network calls when PlayerTradingCard is in controlled mode — v2.5 Phase 35 (BUG-04)
- ✓ Card stats re-fetch shows loading indicator via isFetching dim — no stale data silently displayed on tab switch — v2.5 Phase 35 (BUG-05)
- ✓ GCP project bootstrapped — Cloud Run, Artifact Registry, Cloud SQL, Secret Manager APIs enabled; service accounts + WIF configured for GitHub Actions; Cloud SQL instance RUNNABLE with futbold DB + user; Artifact Registry push/pull confirmed — v2.5 Phase 36 (GCR-01)
- ✓ Spring Boot backend deployed to Cloud Run connected to Cloud SQL via Cloud SQL JDBC connector; Flyway V1–V11 applied; 9 secrets in Secret Manager mounted via --set-secrets — v2.5 Phase 37 (GCR-02, GCR-04)
- ✓ React/Nginx frontend deployed to Cloud Run with envsubst PORT injection; SPA serves at *.run.app URL — v2.5 Phase 37 (GCR-03)
- ✓ Custom domains mapped to Cloud Run services with GCP-managed TLS; CORS updated to frontend custom domain — v2.5 Phase 38 (GCR-05)
- ✓ GitHub Actions `workflow_dispatch` workflow builds both images, pushes to Artifact Registry, deploys both Cloud Run services via WIF — independent of Railway `ci.yml` — v2.5 Phase 38 (GCR-06)
- ✓ Developer documentation — root README covers local dev (with/without Docker), env var table; `frontend/README.md` covers Railway + GCR env vars; `backend/README.md` covers all backend env vars + GCP Cloud Run runbook — v2.6 Phase 39 (DOC-01–08)
- ✓ `frontend/.env.example` created as single canonical onboarding template; root `.env.example` deleted; `VITE_CARD_TEMPLATE_URL` documented across all build/deploy paths — v2.6 Phase 39
- ✓ PlayerTradingCard redesigned — dark maroon `#450a0a` + platinum silver `#b8b8c8` palette; `VITE_CARD_TEMPLATE_URL` full-bleed background with maroon radial fallback; SVG wave replaced by frosted-glass stats panel; text-shadow on name and jersey number; human-approved mockup gate (Phase 40) before React port (Phase 41) — v2.6 (CARD-11–15)
- ✓ Manager can export Railway Postgres data (data-only pg_dump) and import into Cloud SQL via Cloud SQL Proxy with safe re-run behavior — v2.7 Phase 42 (OPS-01, OPS-02)
- ✓ Manager can clean a Google Sheets CSV export (strips trailing empty fields, emits blank separator rows) so the existing SubTime importer processes it without parser changes — v2.7 Phase 43 (OPS-03)
- ✓ Manager can select multiple tournaments/seasons in Stats (By Tournament/By Season), the Cards filter bar, and the Player detail card, and see combined totals (additive, no double-counting; per-player weighted %Min across mixed game durations) — v2.8 Phase 44 (FILT-01–06)
- ✓ Documented Cloud Run cost re-estimate (`docs/CLOUD-RUN-COST.md`) comparing backend scale-to-zero (~$0/mo) vs always-warm `min-instances=1` (~$44.71/mo); decision recorded to KEEP `min-instances=0` for both services since the warm premium far exceeds the ~$10/mo bar — deploy files left unchanged — v2.8 Phase 45 (RUN-01–03)
- ✓ Standalone `docs/CLOUD-RUN-SETUP.md` GCP runbook (auth/config order, bootstrap, Cloud SQL DB/user via real `gcloud sql` commands, `configure-docker`, both Cloud SQL + manager password rotations, cost cross-link); `backend/README.md` now links to it instead of embedding the runbook — v2.8 Phase 46 (DOCS-01–05, OPS-06)
- ✓ `docs/CLOUD-RUN-COST.md` documents Scenario D (`min-instances=1` + `--cpu-throttling`, warm-but-throttled middle option) with a best-effort estimate, idle-rate caveat, ~$2–3/mo memory floor, and a "Measured — TBD" placeholder; §Decision revisit condition now points at Scenario D before B; plus a runnable "Temporary always-warm experiment" appendix (Console + gcloud, billing read, redeploy-reverts caveat, revert) — v2.9 Phase 47 (RUN-04, RUN-05)
- ✓ Manager can import a Railway export into a **local** Postgres DB via `scripts/db-import-local.sh` (no Cloud SQL proxy/ADC; `LOCAL_DATABASE_URL` with localhost default; same TRUNCATE-and-reload safety); `db-import.sh` renamed to `db-import-cloudsql.sh`; `docs/DB-MIGRATION.md` rewritten to cover both Cloud SQL and local targets — v2.9 Phase 48 (OPS-07, OPS-08)
- ✓ `/matches` and `/tournaments` tables default to date-descending sort on first load (most recent first) with clickable sort headers (mirroring AggregateStatsTable) — v2.9 Phase 49 (UX-05, UX-06)
- ✓ Read-only viewer role: optional second env-var account (`VIEWER_USERNAME`/`VIEWER_PASSWORD`, `ROLE_VIEWER`) that browses all manager data screens but cannot modify anything — writes blocked at the API (Spring Security method/role matchers → 403) and hidden in the UI (single `useCanWrite()` gate); Import hidden + `/import` route-guarded; "Read-only" nav badge; role exposed on `/api/auth/me` — v3.0 Phase 50 (VIEW-01–05)
- ✓ Cup penalty shootouts: penalty-score entry on tied cup knockout matches (live-on-tie reveal, Zod both-or-neither/must-differ validation), penalty-aware winner derivation (no "Draw" on a decided knockout), and "2 (4) – 2 (3)" notation across match detail, match table, player history, and the cup bracket with winner highlighting; V12 penalty columns on matches + external_matches — v3.0 Phase 51 (CUP-01–04)
- ✓ Full-roster `/cards` + direct card route: grid shows every active player (no-data players render as a distinct dimmed "No stats for this selection" empty-state card, distinguished from a real 0), deactivated players excluded from the grid, manager-only "Deactivated" badge, and direct `/players/:id` access for deactivated players via both manager session and external token link (backend by-id/token paths carry no active filter; locked by a regression IT) — v3.0 Phase 52 (CARD-01–05)
- ✓ Read-only viewer env vars (`VIEWER_USERNAME`/`VIEWER_PASSWORD`) documented as opt-in across all deployment surfaces (backend README, Railway + Cloud Run runbooks, root README, docker-compose) — v3.1 Phase 53 (VDOC-01–04)
- ✓ Viewer secrets wired into the Cloud Run deploy pipeline (`scripts/deploy-cloudrun.sh` + `ci-cloudrun.yml` `--set-secrets`) with documented "create the secret first" prerequisite (a `:latest` reference to an absent secret fails the deploy) — v3.1 Phase 53 (PIPE-01)
- ✓ `docs/CLOUD-RUN-COST.md` scenarios reordered to A → B → C → D (block swap, scenario letters unchanged), the GCP Console "Enable warm" steps corrected (no nonexistent "CPU allocation and pricing" group; "Startup CPU boost" noted as a cold-start accelerator, not a billing switch), and the §8 flag block + Scenario B variant note aligned to Scenario D semantics (`min-instances=1` with default `--cpu-throttling`) — v3.1 Phase 54 (COST-01, COST-02)

- ✓ Any API call returning 401 auto-clears the session and redirects to `/login` without a manual browser refresh; public token routes stay exempt — v3.2 Phase 55 (AUTH-05)
- ✓ Tournament matches table shows penalty scores in `2 (4) : 2 (3)` notation, consistent with `MatchTable`, via a shared `formatMatchScore` helper — v3.2 Phase 55 (CUP-06)

- ✓ Token (non-authenticated) viewers can use the trading card's season/tournament filters without being redirected to `/login` — token-scoped `/api/player/{token}/seasons` + `/tournaments` endpoints route through `PlayerViewInterceptor` and delegate to the manager services (no duplicated logic); 401-redirect exemption generalized to `/api/player/{token}/*` — v3.3 Phase 56 (AUTH-06)
- ✓ An invalid (non-expired) player link shows a clear "invalid link" message distinct from an expired link and a missing player (three-way EXPIRED / INVALID_TOKEN / fallback error branch) — v3.3 Phase 56 (AUTH-07)
- ✓ Player view has an explicit labeled Stats ⇄ Card toggle that defaults to Card view, with Match History on its own separate collapsible control (manager + token layouts) — v3.3 Phase 57 (UX-07)
- ✓ `MatchHistoryTab` renders penalty scores in the shared `formatMatchScore` notation (`2 (4) : 2 (3)`); non-penalty matches unchanged — v3.3 Phase 57 (CUP-07)
- ✓ Sortable table headers are keyboard-operable (Tab-focusable, Enter/Space toggles sort) and expose `aria-sort`, via a shared `SortableHeader` (button-in-th) across Match/Tournament/Player/Aggregate-stats tables — v3.3 Phase 58 (A11Y-01)
- ✓ `/matches` and `/tournaments` tables order rows with missing dates deterministically (nulls last in both sort directions) — v3.3 Phase 58 (SORT-01)
- ✓ A malformed/edited CSV that breaks the score parse or the sub ` IN ` parse returns a descriptive HTTP 400, never a raw 500 — v3.4 Phase 59 (IMPT-11)
- ✓ A non-numeric value in a numeric CSV cell yields a friendly, user-facing error message, not the raw Java parse string — v3.4 Phase 59 (IMPT-12)
- ✓ All TanStack Query cache keys derive from a single `queryKeys` factory; an ESLint guardrail bans raw array-literal keys, so a key change can't silently desync invalidations — v3.4 Phase 60 (DX-01)
- ✓ A user can download a player's trading card as a card-only image (client-side `html-to-image`); mobile native share where supported, desktop download fallback — v3.4 Phase 61 (SHARE-01)
- ✓ The Get Link surface shows a fully client-side QR of the existing `/players/:id?token=` URL with a Download-QR PNG; token never leaves the app — v3.4 Phase 62 (SHARE-02)
- ✓ On a LEAGUE-format tournament detail page, the League Standings table renders above the Matches section (standings-first at a glance); CUP order unchanged (Matches → Cup Bracket); Matches empty-state copy simplified to `No matches in this tournament yet.`; RTL test locks section order for both formats — v3.5 Phase 63 (UX-08)
- ✓ The Cloud Run runbook is reachable from the root README in a single hop — README §"Deploy to GCP Cloud Run" links directly to `docs/CLOUD-RUN-SETUP.md` (no required detour through `backend/README`, which is now cited only for backend env vars); mirrors the Railway section — v3.5 Phase 64 (DOC-09)
- ✓ The `Measured — TBD` always-warm row in `docs/CLOUD-RUN-COST.md` §7 is filled from a real deploy-free `min-instances=1` measurement (~$0/mo free-tier-absorbed; ~$2–3/mo steady-state floor), prior botched attempts explained (CI deploys silently reset `min-instances` to 0), §Decision reconciled. **Shipped with an approved scope deviation:** backend kept warm (`min-instances=1`, Scenario D) instead of reverting — reverses the Phase 45 scale-to-zero decision for the backend only; `--min-instances=1` pinned in both deploy files; frontend stays scale-to-zero — v3.5 Phase 65 (RUN-04)
- ✓ The Railway deploy workflow is renamed `.github/workflows/ci-railway.yml` with `name: Railway CI/CD` (parallel to `Cloud Run CI/CD`); no doc/README reference points at the old `ci.yml` path or bare `CI/CD` name — v3.6 Phase 66 (CD-01)
- ✓ The Railway workflow deploys manually only (`workflow_dispatch`; `on.push` removed) — a merge to `main` no longer auto-deploys Railway; both platforms are now manual-trigger — v3.6 Phase 66 (CD-02)
- ✓ The README repositions Google Cloud Run as the primary deploy target and Railway as a maintained secondary — Cloud Run badge before the retained Railway badge, and the "Deploy to GCP Cloud Run" section above "Deploy to Railway" with a "which platform / why" note; no factual deploy detail lost — v3.6 Phase 66 (CD-03)
- ✓ A manager can copy data Cloud SQL → Railway (reverse of the existing Railway → Cloud SQL path): `db-export-cloudsql.sh` (proxy + `pg_dump --data-only`) + `db-import-railway.sh` (direct psql) with the same TRUNCATE-and-reload safety; both prod imports gated by a `TARGET_DB` type-to-confirm guard; `db-export.sh` renamed `db-export-railway.sh`; `DB-MIGRATION.md` bidirectionally restructured — v3.6 Phase 67 (OPS-09)
- ✓ The README embeds a redesigned platform-agnostic logical architecture diagram (`docs/diagrams/arch-logical.excalidraw` + `docs/images/arch-logical.png`) under `## Architecture` — frontend → backend → Postgres, SubTime CSV, Cloudflare R2 photo storage, session/token auth; stale auto-deploy labels dropped, no platform specifics — v3.6 Phase 68 (DIAG-01)
- ✓ The README embeds a Google Cloud deployment diagram in the Cloud Run section — Cloud Run frontend (scale-to-zero) + backend (always-warm `min-instances=1`), Cloud SQL, Cloudflare R2, Artifact Registry, Secret Manager, WIF, manual `workflow_dispatch` deploy — v3.6 Phase 68 (DIAG-02)
- ✓ The README embeds a Railway deployment diagram in the Railway section — Railway frontend + backend services, Railway Postgres, Cloudflare R2, manual `Railway CI/CD` deploy; the superseded single `futbold-arch` diagram removed with no dangling reference — v3.6 Phase 68 (DIAG-03)
- ✓ The two carried-forward Phase 58 null-date UAT items (Test 3 — `/matches` null rows sort last; Test 5 — detail pages tolerate a missing date) are formally closed as test-covered — authoritative `69-DEBT-CLOSURE.md` cites `MatchTable.test.tsx:91` (Test 3 runtime unit test) + the WR-01 guards `MatchDetailPage.tsx:213`/`TournamentDetailPage.tsx:150` (Test 5, compile-time + build), backed by a fresh green suite run; 58-UAT.md/STATE/REQUIREMENTS updated; no product-code change — v3.6 Phase 69 (DEBT-01)
- ✓ `/roster` roster redesigned sketch-first (stays table-first, distinct from `/cards`): maroon-inverted table header (radius-clipped via `overflow-hidden`), roomier neutral rows with inactive dimming, larger platinum-ringed id-seeded avatars, icon-button row actions (edit/deactivate/get-link/delete with uniform hover feedback, a non-sortable "Actions" header, and a divider-separated destructive Delete), two distinct "Preferred Positions" / "Actual Positions" badge columns, and a mobile Compact-A card-stack below the `md` breakpoint — all existing sort/dimming/avatar-color conventions preserved — v4.0 Phase 71 (ROST-07, ROST-08, ROST-09)
- ✓ Match view has a redesigned centered-score `MatchScoreboard` component (side-by-side team names, home/away orientation flip, in-scoreboard W/L/D badge, single maroon top-stripe accent, neutral `–` no-score placeholder) replacing the old in-body Result section; the rarely-used match status is relocated to a low-prominence read-only header pill (visible to all viewers) with the manager Select reduced to Scheduled/Completed (graceful legacy-CANCELLED rendering); Squad/Events/Stats sections and the single-page layout preserved and mobile-responsive; redundant `vs {opponent}` page heading removed — v4.0 Phase 72 (MATCH-04, MATCH-05, MATCH-06)
- ✓ Each tournament records its squad size via a new `tournaments.squad_size` field (V13 Flyway migration, existing rows backfilled to 7, new tournaments default 9) — v4.0 Phase 70 (POS-01)
- ✓ The position vocabulary expanded to **14 codes** for 9v9/11v11 — wing-backs `LWB`/`RWB` and centre-backs `LCB`/`RCB` added (GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST), all new codes in the `def`/blue group; 7v7 keeps working — v4.0 Phase 70 (POS-02)
- ✓ The position vocabulary is centralized in a single source per side (`frontend/src/types/player.ts`, backend `Position.java`) with a drift guard asserting the two lists stay byte-identical — replacing four unsynced duplicate definitions — v4.0 Phase 70 (POS-06)
- ✓ A player's **actual** on-pitch role is derived from `player_match_position_minutes` at read time, reusing `StatsService.getPositionBreakdown` (no new endpoint, no x/y heatmap data) — v4.0 Phase 70 (POS-03)
- ✓ The roster shows each player's **preferred** positions alongside a compact **actual**-position indicator; labels unified to "Preferred Positions" / "Actual Positions" across roster, player detail, and the manager Stats page — v4.0 Phase 70 (POS-04, POS-05)
- ✓ All README screenshots refreshed against the v4.0 redesigns (roster + match view) using **fully synthetic** data — invented team name, player names, and fabricated stats — replacing images that leaked real PII of minors; includes an anonymous player trading card in the newest card design — v4.0 Phase 73 (DOC-10, DOC-11, DOC-12)
- ✓ The DB-migration bash scripts are integration-tested end-to-end against an ephemeral `postgres:16` container on a distinct port (55432): `scripts/__tests__/db-migration.integration.test.sh` drives the **real, unmodified** `db-export-railway.sh` / `db-import-railway.sh` / `db-import-local.sh`, Flyway-migrated via the `flyway/flyway` image, guarded by a live-connection `assert_ephemeral_target()` marker check so a destructive `TRUNCATE` can never reach a real database — v4.0 Phase 74 (TEST-02)
- ✓ The test drives every confirmation prompt non-interactively via stdin (proven never to hang on non-TTY CI) and asserts on **actual restored row and field data** — not exit codes — covering data fidelity, idempotency, guard-abort-with-surviving-row-evidence, and cross-database portability; wired into CI as a `test-scripts` job gating deploy in **both** `ci-railway.yml` and `ci-cloudrun.yml` (the primary Cloud Run workflow's first-ever test gate), with a `psql`/`pg_dump` PATH check — v4.0 Phase 74 (TEST-03)
- ✓ Both deploy workflows carry an identical `test-backend` / `test-frontend` / `test-scripts` job set and gate `deploy` on all three. Closes a long-standing drift: `ci-cloudrun.yml` was created deploy-only in Phase 38 and, when Cloud Run became the primary target in v2.5, the app-level test gates stayed on the demoted manual-only Railway workflow — so the primary production path could ship backend and frontend code having run neither suite — v4.0 post-audit debt cleanup 2026-07-26
- ✓ The approved roster table treatment (maroon `#8b1c1c` header, radius-clipped shell, neutral rows, `#f8fafc` page background, 3px maroon title underline) is rolled out to `/matches`, `/tournaments`, and the tournament detail tables, sketch-gated. The open row-tint question resolved to **Retuned Pass A** — `rgba(34,197,94,0.05)` / `rgba(239,68,68,0.05)` / `rgba(245,158,11,0.05)` on W/L/D rows, badge colors untouched, SCHEDULED rows plain — and the standings our-team row to **tinted + bold**, a human-directed combination of two separately-rendered sketch variants — v4.1 Phase 75 (TBL-01, TBL-02, TBL-03, TBL-04)
- ✓ Below `md`, `/matches` and `/tournaments` render card-stacks with every desktop row action reachable via `aria-label`led icon buttons; `LeagueStandingsTable` deliberately stays a horizontally-scrolling table instead (D-16) — v4.1 Phase 75 (TBL-05)
- ✓ Two shared components now own the treatment's single definition — `BrandTable` (`components/ui/brand-table.tsx`) and `PageShell` (`components/layout/PageShell.tsx`) — consumed by all seven manager pages. The app's last duplicate matches table was deleted: tournament detail mounts `<MatchTable hideTournamentColumn hideActions>`, the first cross-feature table reuse in the codebase — v4.1 Phase 75
- ✓ Match events are read-first for every viewer: `MatchEventTimeline` renders a single-column, earliest-first chronological timeline (minute rail, per-type glyph, player line) in place of the always-on edit grid, sketch-gated. The GOAL glyph is a **custom hand-drawn football SVG**, a human-directed amendment after both lucide candidates (`Goal`, `CircleDot`) were rejected as unreadable at 18px — v4.1 Phase 76 (MATCH-07, MATCH-11)
- ✓ The timeline shows the full event detail the old read-only viewer table dropped — goal assists (muted sub-line, never inline), the player substituted off (one entry with an inline arrow pair, wrapping rather than truncating long guest names), and own/opponent goals (24px-indented, 0.55-opacity, deliberately playerless) — so a read-only viewer sees the same facts a manager does. No new endpoint, field, join, or query key was added; the data was already on the wire and merely dropped client-side — v4.1 Phase 76 (MATCH-08)
- ✓ A manager toggles the events section between timeline and edit grid via `MatchEventsSection`'s "Edit events" control, with a dirty-discard `window.confirm` guard protecting unsaved rows. `MatchEventTable`'s read-only branch is deleted (D-14), leaving exactly one read rendering and one edit surface. Viewer gating is defence-in-depth — the effective mode collapses via `canWrite && mode === 'edit'` and the grid additionally returns `null` when `canWrite` is false — over a server-side `POST /api/**` → `hasRole("MANAGER")` gate — v4.1 Phase 76 (MATCH-09)
- ✓ The events section is phone-usable in both modes: below `md` the edit grid renders a card-stack of full-width controls (sharing one definition with the desktop table, so the two renderings cannot drift) plus the codebase's first bottom-anchored sticky action bar keeping "Save events" reachable on a long list; no `min-width` was added anywhere, resolving a pre-existing `overflow-x-auto`-with-no-`min-width` squeeze defect — v4.1 Phase 76 (MATCH-10)
- ✓ `scripts/db-import-cloudsql.sh` has DB-free automated coverage of everything it does before `cloud-sql-proxy` starts — argument validation, connection-URL parsing, and the typed-name comparison — closing the coverage asymmetry that made the guard unsafe to refactor. Written **before** the shared library existed (D-08 wave boundary), so it froze the shipped behavior rather than the refactored behavior — v4.1 Phase 77 (TEST-04)
- ✓ The type-to-confirm guard protecting both prod-target importers exists in exactly one place — `scripts/lib/confirm-target.sh` (two pure derivations + one interactive prompt/compare/abort), sourced by both `db-import-railway.sh` and `db-import-cloudsql.sh` via `BASH_SOURCE`-relative sourcing, with no copy of the guard body left in either. A 20-assertion `[D-09]` structural block in CI blocks re-inlining, proven to have teeth by a temporary re-inline — v4.1 Phase 77 (OPS-10)
- ✓ The extraction is proven behavior-identical: `scripts/__tests__/db-migration.integration.test.sh` passes **unmodified** (67 assertions, 0 failures, verified byte-identical to its pre-phase state) against the refactored scripts. Railway is byte-for-byte unchanged; Cloud SQL gained exactly one sanctioned display-line fix (D-02) — v4.1 Phase 77 (OPS-11)
- ✓ `docs/DB-MIGRATION.md` reflects the extracted structure and states plainly what is directly exercised, what is covered indirectly, and what remains manually verified only — including a dated transcript of a real three-pass `db-import-cloudsql.sh` run against a throwaway Cloud SQL database, which itself surfaced a defect (the completion line named production, not the actual target) — v4.1 Phase 77 (OPS-12)
- ✓ All four degenerate-URL shapes in the import guard fixed via one shared fail-closed decomposition — v4.2 (OPS-13)
- ✓ AR-01 closed — anti-re-inlining enforcement is a runtime sentinel, not regex shape-matching — v4.2 (OPS-14)
- ✓ Cloud SQL instance and database name resolved from configuration, not hardcoded — v4.2 (OPS-15)
- ✓ No real GCP identity values in the deployment-facing scripts, workflows, or runbooks — v4.2 (OPS-16, scoped to 9 files; see SEED-001 for the historical-docs residue)
- ✓ Every `*.test.sh` suite on disk wired into both CI workflows — v4.2 (TEST-05)
- ✓ Script test suites share `_helpers.sh` instead of copy-pasted assert helpers — v4.2 (TEST-06)
- ✓ `scripts/__tests__/README.md` documents every suite, its coverage and prerequisites — v4.2 (DOC-13)
- ✓ No deprecated `@MockBean`/`@SpyBean` in the backend — Spring Boot 4 unblocked — v4.2 (BACK-02)
- ✓ `Player.builder()` produces correct defaults, guarded by tests — v4.2 (BACK-03)
- ✓ `ROLE_VIEWER` sees no write controls on `LeagueStandingsTable` — last ungated write surface closed — v4.2 (VIEW-06)
- ✓ Long names no longer distort mobile card-stack row heights on `/matches` and `/tournaments` — v4.2 (UX-09)
- ✓ Match-detail back-navigation returns to the originating page, not the global list — v4.2 (UX-10)
- ✓ Every gsd-core defect triaged upstream before any local patch, outcome recorded per defect — v4.2 (TOOL-02)
- ✓ The one blocking gsd-core defect patched locally and verified by direct reproduction — v4.2 (TOOL-01)
- ✓ `mvn verify` executes the seven `*IT.java` Testcontainers classes and CI fails when any of them fails — the integration layer gates a deploy instead of silently not running — v4.3 (TEST-07)
- ✓ A `verify` run that executes **zero** ITs fails loudly rather than reporting success (`failIfNoTests=true`) — the non-vacuity guard, so this defect cannot silently return — v4.3 (TEST-08)
- ✓ Every one of the seven ITs is green in CI, zero quarantined; the quarantine policy (D-03) is enforced by `ledger_offenders()` matching `@Disabled` by annotation shape for any future regression — v4.3 (TEST-09)
- ✓ Every `*.test.sh` on disk is invoked by **both** workflows, with no orphans — adversarially proven in 85-05, where a present-but-unwired probe suite drove `[D-07(1)]`/`[D-11]` to FAIL by name — v4.3 (TEST-10)
- ✓ Every test suite that must be executable carries the exec bit, enforced rather than asserted once — adversarially proven in 85-05 by a stripped exec bit driving `[D-07(2)]` to FAIL — v4.3 (TEST-11)
- ✓ `ci-wiring.test.sh`'s assertion count is checked against its **real runtime count**, not two static values compared to each other — closing V-80-R1, whose static check had already drifted three times — v4.3 (TEST-12)
- ✓ The backend origin reaching both deploy paths is guarded by a fail-closed cross-path check that aborts **before the frontend image is built** when the configured origin disagrees with what `gcloud` resolves — v4.3 (OPS-17)
- ✓ The importers' type-to-confirm guard rejects the five libpq connection-overriding query parameters (`host`, `hostaddr`, `port`, `dbname`, `service`), case-insensitively and before any connection is opened, while permitting `?sslmode=require` — v4.3 (OPS-18)
- ✓ Backend and frontend Cloud Run `min-instances` values are enforced to agree across both deploy files, so always-warm and scale-to-zero cannot silently drift apart — v4.3 (RUN-06)
- ✓ A long tournament name on `/matches/{id}` is bounded deliberately rather than hard-clipped mid-word, with the test asserting *which element* truncates (the negative — not the flex container) since jsdom cannot observe overflow — v4.3 (UX-11)
- ✓ Navigating to a new route lands the user at the top of that page instead of inheriting the previous page's scroll offset — v4.3 (UX-12)
- ✓ The import tables read as the roster treatment, restyled **in place** per the `LeagueStandingsTable` precedent rather than adopting `BrandTable` (which is `hidden md:block` and would remove both tables on phones) — v4.3 (UX-13)
- ✓ No deprecated `@MockBean`/`@SpyBean` in `backend/src`, guarded by `NoDeprecatedMockAnnotationsTest` — v4.3 (TEST-13, satisfied before milestone start by v4.2's BACK-02)
- ✓ `Player.java` carries both `@Builder.Default` annotations, guarded by `PlayerBuilderDefaultsTest` — v4.3 (TEST-14, satisfied before milestone start by v4.2's BACK-03)
- ✓ `require_parser()` accepts any `yq` that passes a **capability probe** instead of a pinned `version v4.` banner substring, so a `brew upgrade` or runner-image refresh can no longer red both deploy workflows before a single assertion runs — while still failing closed on an absent or wrong-flavour parser — v4.4 (TEST-15)
- ✓ Each bypass-corpus id declares the exact offender set it must produce and the driver asserts exact-set equality, replacing `offenders >= 1` — under which an id could pass by tripping the wrong rule while the rule it targets has a hole — v4.4 (TEST-16)
- ✓ The bypass corpus is one id per distinct rule signature — 48 → 26, zero rule-signature coverage lost — with the reduction justified by TEST-16's assertion rather than argued, and never by retiring ids first to buy line-count headroom — v4.4 (TEST-17)
- ✓ `scripts/__tests__/` is bounded per-suite against what each file guards, not by one global line ceiling that coupled unrelated suites; deliberately with **no number**, since any ratio loose enough for the smallest suite exempts the one most needing discipline — v4.4 (TEST-18)
- ✓ `ImportHistoryTable.test.tsx` (53 lines) is smaller than the `ImportHistoryTable` component it guards (54 lines), closing NR-87-01 — v4.4 (TEST-19)
- ✓ A manager can see at a glance where each player actually plays — a heat matrix or pitch diagram behind a view toggle, encoding percentage of that player's own minutes coloured to that player's own row max, with a `%` / `% + min` value toggle and the value printed so players stay numerically comparable — v4.4 (STAT-11)
- ✓ Top Performers renders as a row of weighted stat cards with ties stacked as per-player avatar rows (never comma-joined) and a rendered empty state, replacing a bare unstyled three-column `<table>` — v4.4 (STAT-12)
- ✓ The three stats tables read as the roster treatment — `AggregateStatsTable` via `BrandTable` + an `md:hidden` card stack, `PositionBreakdownTable` and `TopPerformersTable` via the app-light chrome tokens directly, because a dynamic-column matrix cannot card-stack meaningfully — v4.4 (STAT-13)
- ✓ A manager can read and use the Stats page at real phone widths, verified in an actual browser at 390px and 360px rather than by a jsdom assertion that cannot observe overflow — v4.4 (STAT-14)
- ✓ A written policy states which `.planning/` entries archive at milestone close, which stay live, and which are deleted — as a **closed classification table** where every top-level entry has a row, including the "don't touch this" verdicts — v4.4 (DOC-14)
- ✓ That policy is executed against the backlog: five quick tasks archived, the stale `research/` duplicate and the `ui-reviews/` screenshots deleted, `seeds/` left untouched — v4.4 (DOC-15)
- ✓ `doc-links.test.sh` passes in the same commit that moves the files, with STATE.md's links repointed rather than left dangling for a follow-up — and verified in a throwaway clean checkout, since a working-tree run scores a `git rm`'d directory as still present — v4.4 (DOC-16)

- ✓ A manager marks exactly one tournament active from a tournaments-list row action, enforced at-most-one by a Postgres partial unique index (V15) — v5.0 (TOUR-06)
- ✓ The Stats page's "By Tournament" dropdown opens on the manager-flagged active tournament, via one exported pure `defaultTournamentSelection()` with a first-tournament fallback — v5.0 (STAT-15)
- ✓ `GET /api/stats/seasons` reads `tournaments.season` through `TournamentRepository.findDistinctSeasons()` — a season exists because a tournament exists, not because a CSV was imported — v5.0 (STAT-16)
- ✓ The player match-breakdown overlay is fully readable at 360px and 390px, fixing both independent causes (the unconditional `w-[50vw]` and the unclippable `min-width:auto` grid child) and verified in a real browser, since jsdom cannot observe overflow — v5.0 (UX-14)
- ✓ A token-holding player browses a tournaments list scoped to tournaments they actually played in — a deliberate reversal of the global list the endpoint originally shipped — reached from their own player view — v5.0 (VIEW-07)
- ✓ A token holder opens a tournament's detail view — standings, matches and bracket — fully read-only at the same URL a manager uses — v5.0 (VIEW-08)
- ✓ A token holder has no path to match detail from any surface they can reach, guarded at four independent layers and re-proven intact after Phase 94 reworked the same components — v5.0 (VIEW-09)
- ✓ The global `/matches` view stays usable as seasons and tournaments accumulate — Season and Tournament multi-selects AND'd together, the tournament options constrained to the season slice, with a filtered-to-zero empty state — v5.0 (UX-15)
- ✓ `failsafe-binding.test.sh`'s corpus machinery is reduced (2136 → 2051 lines, all 42 ids onto one delimited-record table behind a single dispatcher) with every verdict function byte-identical, proven by diff rather than asserted — v5.0 (TEST-20)
- ✓ Manager can select `LCM`/`RCM` as preferred positions; both render as green midfield badges beside CAM in the pitch diagram and the matrix's column order — v5.1 (POS-07)
- ✓ Positions read in one pitch-faithful order (`GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST`) across the picker, matrix, trading card, match stats table and player-view badges, with both drift guards byte-identical — v5.1 (POS-08)
- ✓ SubTime CSV import records `LF`/`RF` position minutes as `LCM`/`RCM`, forward-only with no backfill; `LM`/`RM` import unchanged — v5.1 (IMPT-13)
- ✓ Manager can import a CSV containing an OUT-only substitution line without an error; the timeline shows that player going off with no one coming on — v5.1 (IMPT-14)
- ✓ The trading card's By Tournament filter offers only tournaments the player played in, for both manager and token viewers — v5.1 (CARD-20)
- ✓ Pitch diagram position circles are large relative to the pitch and their text readable at 360px and 390px, verified in a real browser — v5.1 (STAT-17)
- ✓ The roster table's "Actions" header is aligned over the row action buttons, verified in a real browser at ≥768px — v5.1 (ROST-10)
- ✓ Both committed SubTime CSV fixtures carry fabricated names, a fictional opponent and scrubbed jersey numbers, and `test-game.csv` matches the format SubTime emits today — v5.1 (TEST-21)

- ✓ `/cards` filter tabs read **By Tournament / By Season / All Time** (All Time rightmost) and the page opens on By Tournament with the active tournament preselected — v5.2 (CARD-21; order corrected from the scoped By-Season-first by D-100-10)
- ✓ The trading card's own filter control offers the same three options in the same order and opens on By Tournament, verified in **both** the token and manager-session paths — v5.2 (CARD-22)
- ✓ Deactivated players appear below every active player on `/roster` regardless of sorted column or direction, with the user's chosen ordering still applying within each group, on desktop table and `md:hidden` card stack alike — v5.2 (ROST-11)
- ✓ Every phase in {79, 81, 82, 83, 84, 85, 87, 92, 94, 95} audited for genuine automated-coverage gaps; the one flag (Phase 83 / TOOL-02) deep-audited and recorded as a named residual, the rest recorded — v5.2 (TEST-22)
- ✓ `SEED-002` archived out of `.planning/seeds/`, with CLAUDE.md's classification table distinguishing a dormant seed (stays live) from a resolved one (archives), and every citation repointed in the same commit as the move — v5.2 (DOC-17)
- ✓ Top Scorer and Top Assister cards on `/stats` list up to three ranks by distinct value; players on 0 are never ranked — v5.3 (STAT-18)
- ✓ A rank tied more than three ways shows three names plus "+N more", with no horizontal overflow at 360px — v5.3 (STAT-19)
- ✓ The `/cards` tab bar and the trading card's `Select` source their options and season seeding from one shared definition, with no user-visible change — v5.3 (CARD-23)
- ✓ Switching to an already-cached player re-seeds the filter dropdowns to that player's defaults — v5.3 (CARD-24)
- ✓ Viewers can hide and re-show substitution events (OUT-only included) on the match events timeline. It is on by default, not persisted, and goals and cards are unaffected — v5.3 (MATCH-12)
- ✓ The PlayerForm dialog's still-mounted-after-close observation was diagnosed and closed with evidence as documented Radix behaviour — v5.3 (ROST-12)
- ✓ Each podium "+N more"/"Show less" toggle has an accessible name giving its card and rank value, and reports `aria-expanded` — v5.4 (STAT-20; WCAG 2.5.3 label-in-name knowingly declined, D-04)
- ✓ `PerformerRank` carries no `place` field, and the tests assert on rendered output instead, with no visible change — v5.4 (STAT-21)
- ✓ The `TopPerformersTable` name-sort test title describes what it proves, and the comparator is unchanged — v5.4 (TEST-23)
- ✓ Unchecking "Show substitutions" announces "N substitutions hidden" through a polite visually hidden live region, which stays silent while they are shown — v5.4 (MATCH-13)
- ✓ The substitutions-only, toggle-off timeline state is confirmed in a real browser at 1280px and 390px, with the throwaway data removed — v5.4 (MATCH-14)
- ✓ `MatchEventTimeline`'s empty and hidden-only messages come from one sub-component on one render path, with existing tests unedited — v5.4 (MATCH-15)
- ✓ CLAUDE.md's gsd-core claims are re-checked against the installed 1.14.0 tree, and no "not re-checked" marker remains — v5.4 (DOC-18)
- ✓ The token view shows the player name as the page heading at the manager layout's weight, with the jersey number beneath it — v5.5 (VIEW-10)
- ✓ The token header's Tournaments / ← My Card control sits on the player row, so a long team name wraps instead of being clipped at 360/390px — v5.5 (VIEW-11)
- ✓ Every player page (manager, viewer, token) offers a Stats / Card / Pitch toggle, with Pitch showing the player's position minutes on the `/stats` pitch graphic — v5.5 (VIEW-12)
- ✓ The Pitch view has a By Tournament / By Season / All Time filter that opens on the Card's default and works for token viewers without a login bounce — v5.5 (VIEW-13)
- ✓ With no position minutes for the selected filter, Pitch shows an explicit empty state rather than a blank pitch — v5.5 (VIEW-14)
- ✓ Stats, Card and Pitch share one filter selection that survives every view switch — v5.5 (VIEW-15)
- ✓ The `/players/{id}` filter row stacks below 768px, so the Tournament and Season menus open fully inside a 360px viewport in every layout — v5.6 (VIEW-16)
- ✓ The player-page pitch sizes its bubbles and labels relative to the pitch at every width, keeping phone proportions at 640px and wider — v5.6 (VIEW-17)
- ✓ The `/stats` pitch cards use the same card-relative sizing at every width; the viewport-gated desktop px formula is gone — v5.6 (VIEW-18)
- ✓ Copy in the Get Link dialog shows a checkmark and "Copied" for about 2 seconds, or an inline error when the clipboard write fails, with no toast library; the button stays inside the dialog at 360px — v5.6 (SHARE-03)
- ✓ On `/roster` an active player's avatar (photo or initials) opens `/players/{id}` like the name does, in the desktop table and the phone card stack; it is hidden from assistive tech and skipped by Tab, a deactivated player's avatar is not a link, and hover shifts the ring to maroon with no layout change at 1280/390/360px (browser UAT) — v5.7 (ROST-13, ROST-14, ROST-15, ROST-16)
- ✓ README describes the product through v5.6: six screenshots retaken or added on the synthetic Riverbend FC dataset (incl. match timeline and Pitch view), current Features list, Node.js 20.19+, a Testing section, both runbook links and the gsd-core link; `futbold_demo` dropped afterwards — v5.7 (DOC-19, DOC-20, DOC-21, DOC-22)
- ✓ CLAUDE.md names `/players/:id?token=` as the public player route and states V10–V15 only alter tables, so V16 is next — v5.7 (DOC-23)
- ✓ A GCP project rebuilt from `scripts/bootstrap-gcp.sh` comes up with Cloud SQL daily automated backups on (`--backup-start-time=10:00`, default 7 retained); `docs/CLOUD-RUN-SETUP.md` says so, gives a `describe`/`backups list` verify step, carries the same flag in its manual `create` fallback, and has a `patch` row for an existing instance with backups off — v5.8 (OPS-19, DOC-24)
- ✓ `tsc -b` type-checks every frontend test file through a third project reference, `frontend/tsconfig.test.json`; the 17 latent errors it exposed are fixed and a deliberate type error in a test file fails the build — v5.8 (TEST-24, TEST-25)
- ✓ CI's `test-frontend` `Type-check` step (`npx tsc -b`) ran green on a cold GitHub runner over the final tree (Cloud Run run 37257715183 at `79929403`), proving v5.7's `tsc -b` fix and the newly checked test files — v5.8 (TEST-26)
- ✓ LW and RW display as forwards, and the forward line reads LW, ST, RW wherever positions are ordered — v5.9 (POS-09)
- ✓ Match history reads LCB/RCB where it read LB/RB in 7v7 and 9v9, and CDM where it read CM in 9v9 only, via Flyway V16; Preferred Positions unchanged — v5.9 (POS-10, POS-11)
- ✓ A SubTime import into a 7v7 or 9v9 match records LB/RB as LCB/RCB, and a 9v9 import records CM as CDM; translation runs once at confirm by squad size, with a 400 on a collision — v5.9 (IMPT-15, IMPT-16)
- ✓ A 9v9 import offers a Formation picker (1-2-1-2-2-1 default, 1-3-2-3) chosen from a written options assessment; the formation is stored on `matches.formation` (V17), labels translate per its role map with no CSV hand-editing, and a contradicting CSV is refused before any write — v5.9 (IMPT-17, IMPT-18)
- ✓ gsd-core is 1.16.0 with the standing probes re-run, defect 2 re-probed (still open), and every CLAUDE.md section and memory note the changelog touches re-verified; `gates.confirm_transition: false` removes the phase-completion prompt — v5.9 (TOOL-03, TOOL-04, DOC-25)
- ✓ A fresh `bootstrap-gcp.sh` run on a throwaway GCP project brought Cloud SQL up with automated backups enabled (after a bounded WIF-permission wait was added), and the project was deleted — v5.9 (OPS-20)
- ✓ README's frontend verification paragraph says what CI's `test-frontend` runs and where the Vite bundle is built — v5.9 (DOC-26)
- ✓ The roster avatar link has a 44×44px tap target at phone width with no layout change, and a Get Link dialog closed and reopened mid-request cannot fire a second token POST (create or Regenerate) — v5.9 (ROST-17, ROST-18)
- ✓ A 9v9 SubTime CSV (non-zero LF/RF minutes) confirmed into a 7v7 tournament is refused with a 400 before any write, naming the tournament's format; a real 7v7 export imports exactly as before; 11v11 deliberately unguarded (D-120-03) — v5.10 Phase 120 (IMPT-19, IMPT-20)
- ✓ The trading card shows at most 6 position badges — top 6 by raw minutes, GK→ST pitch order, a 6th-place tie broken by pitch order, no "+N"; % stays the share of all minutes; top-4 tiers and ≤6-position cards unchanged — v5.10 Phase 121 (CARD-25, CARD-26)
- ✓ `docs/POSITION-MAPPING.md`, linked from the README's SubTime CSV import bullet, gives one SubTime column → stored position table each for 7v7, 9v9 1-2-1-2-2-1 and 9v9 1-3-2-3 (25 mapped rows checked against `PositionLabelTranslator`, one refused row each), explains the LM+RM merge, pass-through (with the CF→ST exception), the formation default and all three refusals; 11v11 is a note only until a real export exists (D-122-04) — v5.10 Phase 122 (DOC-27, DOC-28)
- ✓ Preferred positions removed end to end: the Add/Edit dialogs save only name, jersey number and photo, `/roster` and the player Stats tab show Actual Positions only, the player API carries no `positions` field, and Flyway V18 dropped `player_positions` after its rows were exported to a local CSV — v6.0 Phase 123 (POS-12, POS-13, POS-14)
- ✓ `/roster` is built around actual positions. The Actual Positions badges carry the GK/DEF/MID/FWD group colours. Row actions are labeled text pills (Edit, Deactivate/Reactivate, Get Link, Delete) under a centred Actions header and fit one card row at 360px. A sortable "Last appeared" column shows the latest match with minutes, and a "Joined" season comes from the earliest squad, both blank when there is no data; the player-view API does not carry them. A deactivated player's name is plain text with no keyboard route, and Deactivate/Delete stay behind confirm() — v6.0 Phase 124 (ROST-19, ROST-20, ROST-21, ROST-22, ROST-23, ROST-24)
- ✓ The v5.10 and v5.9 named residuals are closed with the smallest change and no new guard: attaching a 9v9 CSV to a 7v7 tournament's match is refused with a match-mode message, and a confirm-level row proves a NULL squad size translates as 7; the trading card breaks a rounded-pct tie on raw minutes; squad size is read-only in the Edit form once a tournament has matches (`hasMatches` on every tournament response) and the backend refuses a changed size with 409; a committed test covers a same-session failed Regenerate; the position-mapping doc's 11v11 wording and 1-3-2-3 LB/RB carve-out are fixed, and four archived SUMMARYs use `requirements-completed` so `summary-extract` reads them — v6.0 Phase 126 (IMPT-21, TEST-27, CARD-27, MATCH-16, TEST-28, DOC-29, DOC-30)
- ✓ `/roster`'s Actual Positions badges are scored on each player's own last season played (the latest season with recorded minutes), not all time: `GET /api/players` carries `lastSeasonPositionMinutes` from one aggregate query, the roster makes no all-time breakdown request, badges look as before, and the player-view API does not carry the field — v6.0 Phase 127 (ROST-25)
- ✓ Railway is off: `docs/RAILWAY-TEARDOWN.md` covers teardown and restart with no script (dashboard delete plus one `gh secret delete`), the operator deleted the project, `RAILWAY_TOKEN` and the DNS records, and `ci-railway.yml`, the setup doc, README and CLAUDE.md describe Railway as paused with Cloud Run the only live deploy; the cancelled plan bills until 2026-10-28 — v6.0 Phase 125 (OPS-21, OPS-22, OPS-23)
- ✓ Trivy baseline of backend and frontend dependencies and both runtime images is recorded in `129-SCAN-BASELINE.md`, every finding triaged fix (with its DEP-01/02/03 carrier), not-affected (with a reachability sketch) or no-fix-upstream — v6.1 Phase 129 (SEC-01)
- ✓ SEED-001 assessed: GCP identity exposure inventoried by label in HEAD and history, scrub options compared on cost, breakage and reversibility, go/no-go written in `129-SEED-001-ASSESSMENT.md`; no history rewritten, no real value committed — v6.1 Phase 129 (SEC-04)
- ✓ CLAUDE.md calibration rule 2 split: (a) new guards and hardening keep the one-round limit; (b) found defects in anything the repo ships or runs are fixed by default, app-control gaps always count as defects, and a post-close fix routes to `/gsd-quick` — v6.1 Phase 129 (DOC-32)
- ✓ Backend on Spring Boot 3.5.16 (parent; explicit deps at latest within major, four BOM CVE overrides, netty-nio-client and apache5-client excluded from the S3 client, runtime image `apk upgrade`s brotli-libs) with all ten ITs green and live on Cloud Run at Flyway V18; `130-RESCAN.md` shows only the two D-01 spring-webmvc CRITICALs, not-affected (fix is Spring 7 / Enterprise-only) — v6.1 Phase 130 (DEP-01, DEP-02)
- ✓ Frontend dependencies current within their majors (zod and react-router-dom past their CVEs, every other direct dep at Wanted, no major taken), runtime image `apk upgrade`s brotli-libs, curl and libcurl, and the gate is green at 675 tests; `131-RESCAN.md` shows only the dev-only nested `shadcn` zod 3.25.76 HIGH, not-affected, and a clean image; live on Cloud Run, with the `/matches/:id` phone-width overflow fixed in-phase — v6.1 Phase 131 (DEP-03)
- ✓ README's Node.js prerequisite leads with **Node.js 24** (what CI and the image use), then 20.19+ and 22.13+ supported and 21/23 excluded, with ranges derived from the upgraded lockfile's `engines.node` — v6.1 Phase 131 (DOC-31)
- ✓ Every Cloud Run deploy is gated by a `security-scan` job (`scripts/security-scan.sh`: pinned, sha256-checked trivy 0.76.1, fresh DBs, Maven warm-up) over `backend/pom.xml`, `frontend/package-lock.json` and both built images, red on a fixable HIGH/CRITICAL outside `.trivyignore.yaml`, with `deploy` needing it in both workflows; the milestone Close procedure's step 0 runs `--posture` and each MILESTONES.md entry from v6.1 on records the `**Security posture:**` line; proven on a real runner (runs 40947481551, 40950956351) — v6.1 Phase 132 (SEC-02, SEC-03)

- ✓ Every residual PROJECT.md carried forward was re-checked against current code and closed with a reason or reclassified (8 struck bullets, each marked `in Phase 133`); the carried-forward list ends empty, and gsd-core defect 2 is now a standing monitor, not a residual — v6.1 Phase 133 (DEBT-01)
- ✓ HEAD holds no real player name or team name: 18 players and the team forms (full name, first two words, custom-domain slug) are swapped for the synthetic Riverbend FC set across 3 live test files, 84 planning docs and CLAUDE.md, with the frontend gate, `mvn -B verify` and all 13 script suites equal to the pre-edit baseline; one accepted deviation, the team abbreviation's coincidental byte matches in a lockfile `integrity` value and 12 binary files (`134-SECURITY.md` AR-134-01) — v6.2 Phase 134 (PRIV-01)
- ✓ A counts-only measurement in untracked `local/` reports hits by category across HEAD, every blob of every ref and every commit message without printing a value, fails loud on missing or empty lists, and reads nonzero before the scrub and 0 for names after it — v6.2 Phase 134 (PRIV-02)
- ✓ No blob in any ref and no commit message holds a real player name, the real team name or a derived form, including the pre-Phase-73 screenshots and pre-Phase-96 CSV fixtures, whose older versions became their HEAD blobs — v6.2 Phase 135 (PRIV-03)
- ✓ The 10 project-specific GCP identity values are gone from every blob and message; `SQL_INSTANCE`, `WIF_POOL` and `WIF_PROVIDER` stay by design as generic, repo-derived names (Phase 135 D-01); SEED-001 resolved and archived to `.planning/milestones/seeds/` — v6.2 Phase 135 (SEC-05)
- ✓ Tracked SHA citations resolve against the rewritten history, repointed through filter-repo's commit-map (kept untracked at `local/136-commit-map`), with `doc-links.test.sh` green in a clean checkout — v6.2 Phase 135 (DOC-33)
- ✓ CLAUDE.md ("Git history: rewritten in v6.2"), the SEED-001 assessment and the source todo describe the scrub as done, including that pre-rewrite SHAs no longer resolve and the remaining GitHub-side exposure — v6.2 Phase 136 (DOC-34)
- ✓ A pre-rewrite mirror backup existed outside the repo until the publish was verified, then was deleted; local branches, reflog and unreachable objects are gone, and all 26,771 local objects measure 0 — v6.2 Phases 135–136 (OPS-24, OPS-26)
- ✓ Rewritten `main` and all 43 tags force-pushed once with operator approval, no remote ref at pre-rewrite history; Cloud Run run 43317352331 deployed the rewritten `main` green — v6.2 Phase 136 (OPS-25, OPS-27)
- ✓ GitHub still serves 105 of 107 sampled pre-rewrite commits by SHA; a Support purge was requested 2026-11-13 (pending), and the purge plus a full commit-map sweep are written as make-public preconditions — v6.2 Phase 136 (OPS-28)
- ✓ Top Scorers and Top Assisters cards on `/stats` each list five places (1st–5th) with today's tie rules: tied players share a place, up to 3 names then "+N more" — v6.3 Phase 137 (STAT-22, STAT-23)
- ✓ Both five-place cards read cleanly at 1280, 390 and 360px, collapsed and expanded, measured in a real browser on synthetic `futbold_demo` data (`137-BROWSER-CHECK.md`) — v6.3 Phase 137 (STAT-24)
- ✓ On a phone (390px and 360px) the CSV import's name-matching step restacks into one card per row (CSV name, status, player dropdown) with no horizontal scroll and nothing cut off — v6.3 Phase 138 (IMPT-22)
- ✓ The rest of the import dialog (opponent and date fields, re-import warning, Confirm/Cancel) and the `/import` history table fit 390px and 360px, measured in a real browser on synthetic `futbold_demo` data (`138-BROWSER-CHECK.md`) — v6.3 Phase 138 (IMPT-23)
- ✓ One license, MIT, declared the same way in a root `LICENSE`, `frontend/package.json` (and the lockfile root), `backend/pom.xml` and a README line; the effective POM lists MIT only — v6.3 Phase 139 (LIC-01, LIC-02)
- ✓ Every committed image, font and fixture checked against MIT (`139-ASSET-RIGHTS.md`, operator-confirmed 2026-11-19); the unused Vite `react.svg` removed; repo stays private — v6.3 Phase 139 (LIC-03)
- ✓ The archived verification reports of phases 97, 100, 112, 124 and 136 re-verified by gsd-verifier against today's code and re-fingerprinted (`v4:sha256:`); all five read `passed` from a clean checkout — v6.3 Phase 140 (VER-01)
- ✓ Postgres 16 → 18 assessed across all six places as one coordinated move (`140-PG18-ASSESSMENT.md`); decision NO-GO, nothing upgraded, revisit trigger in `2026-11-20-revisit-postgres-18-upgrade.md` — v6.3 Phase 140 (OPS-29)
- ✓ Below `md` on `/stats`, a "Sort by" select (every column the table shows) and a direction button sort the player cards, sharing one sort state with the desktop headers (default Goals, descending), so the order survives crossing `md`; measured at 390 and 360px on synthetic `futbold_demo` data (`141-BROWSER-CHECK.md`) and touch- and rotation-checked in UAT — v6.4 Phase 141 (STAT-25, STAT-26, STAT-27)
- ✓ `/tournaments/:id` ends with Top Scorers and Top Assisters cards scoped to that tournament, ranked by the `/stats` rules (5 places, ties share a place, players on 0 never ranked), with "No goals or assists recorded yet." when empty, and deactivated players still ranked; a token holder sees the same cards through a new token-scoped `/top-performers` endpoint returning only id, name, goals and assists — v6.4 Phase 142 (TOUR-07, TOUR-08, TOUR-09, VIEW-19, VIEW-20)
- ✓ On `/stats`, clearing every tournament or season and reselecting keeps the sort column and direction, on the phone cards and the desktop table; a column the new tab lacks still resets to Goals descending — v6.5 Phase 143 (STAT-28)
- ✓ The Top Scorers / Top Assisters "+N more" toggle's accessible name is exactly its visible text ("+N more" / "Show less"), with the card and rank context as its `aria-describedby` description, so macOS Voice Control's "click plus N more" / "click show less" work on `/stats` and `/tournaments/:id` (UAT gap G-143-2) — v6.5 Phase 143 (STAT-29)
- ✓ The five token tournament reads (detail, standings, bracket, matches, top performers) answer only for a tournament the token's player has a `match_squads` row in; any other id, existing or not, gets the same `404 {"error":"Tournament not found"}`, checked before the LEAGUE/CUP format 400s; the player's own tournaments still list every match, and manager reads are unchanged (closes AR-142-01) — v6.5 Phase 144 (VIEW-21)
- ✓ `backend/pom.xml` declares its own `<url>`, one `<developer>` (id `jaimegag` and name only) and a three-child `<scm>`, so the effective POM no longer credits Spring Boot; `failsafe-binding.test.sh` green; make-public step 6 marked done — v6.5 Phase 144 (LIC-4)
- ✓ `db-import-cloudsql.sh`, `db-import-railway.sh` and `db-import-local.sh` refuse, before any database contact and so before the TRUNCATE, a dump written by a `pg_dump` newer than major 16 (naming both versions), a header-less dump, and a pre-V18 dump holding a `COPY public.player_positions` block (pointing to the `sed` strip in `docs/DB-MIGRATION.md`); all read `PG_EXPECTED_MAJOR=16` from `scripts/lib/pg-major.sh` — v6.5 Phase 145 (OPS-30, OPS-31)
- ✓ The `test-scripts` version step in both deploy workflows and the `db-migration.integration.test.sh` preflight fail, naming the binary, the found major and the expected major, on a `psql` or `pg_dump` that is not major 16 (live-green on Cloud Run CI/CD run 46276714197); `docs/DB-MIGRATION.md` says the imports refuse such dumps up front — v6.5 Phase 145 (TEST-29, TEST-30, DOC-35)
- ✓ A committed script-only Maven wrapper (`backend/mvnw`, mode 100755, `mvnw.cmd`, `.mvn/wrapper/maven-wrapper.properties`) pins Maven 3.9.16 by URL and `distributionSha256Sum`; both deploy workflows run `./mvnw --batch-mode verify` with `failsafe-binding.test.sh`'s pinned text changed in the same commit; the backend image builds through the wrapper on `eclipse-temurin:21-jdk-alpine`; docs, scripts, `security-scan.sh` and CLAUDE.md say `./mvnw` (green Cloud Run CI/CD run on `ecd1c794`) — v6.6 Phase 146 (BLD-01, BLD-02, BLD-03, DOC-36)
- ✓ R2 storage, manager/viewer credentials with the allowed origin, and `app.upload.dir` are bound through `@ConfigurationProperties` records (env var names unchanged, the all-five-or-none R2 fail-fast keeps its message, no `@Value` left in any config class, `WebConfig` uses constructor injection), and every key in `application.yml`/`application-prod.yml` is read by code (`app.team.*` deleted); manager login and an R2 photo upload checked on Cloud Run. UAT also closed the stale-cache defect class (a save leaving a page stale for up to 60s) in gap plans 147-03..05 — v6.6 Phase 147 (CONF-04, CONF-05, CONF-06, CONF-07)
- ✓ `StatsService.getStats` and the import-log list (through a new `ImportLogService`) run in read-only transactions owned by services, with no controller carrying `@Transactional`; the lazy-init branch in `getStats` was deleted after a read-only prod count of `0|0`; the player-view match history's statement count was measured (player 4, 7 matches: 9 → 3) and events now load in one query per request, `PlayerViewControllerIT` unchanged — v6.6 Phase 148 (BE-01, BE-02, PERF-01)
- ✓ The Top Performers "+N more" / "Show less" toggle has a 24px tap box from `py-1 -my-1` alone (cancelled in layout, as wide as its text, accessible name and description unchanged), pinned by one red-checked regression test over both variants and measured in a browser at 390 and 360 on `/stats` and `/tournaments/2` against synthetic `futbold_demo`; closes R-143-01 — v6.6 Phase 149 (A11Y-02)
- ✓ A full sweep of the 3,600 rewritten pre-v6.2 commit ids reads 0 fetchable on GitHub (both controls passed); the tracked `.planning/`, `CLAUDE.md` and `mockup/` were scanned for four categories and the operator's dispositions applied at HEAD with every `fix` category at 0 residual; the four VITE branding values are repository secrets and CI masks the Cloud Run hosts (proof run log 0 scrubbed values); SEED-001 precondition 7 recorded with 5 PASS lines; all evidence counts-only — v7.0 Phase 150 (PUB-01, PUB-02, PUB-03)
- ✓ CI's `test-backend` job in both workflows fails, naming the file and the flag, when a `maven.config` or `jvm.config` file in `backend/.mvn/` carries a skip-shaped flag (`scripts/ci-check-maven-config.sh`, its first step after checkout), proved by one red-checked suite (`scripts/__tests__/ci-check-maven-config.test.sh`); CLAUDE.md's cannot-cover item 4 retired and IN-03 closed (green Cloud Run CI/CD run on `f1033704`) — v7.0 Phase 151 (TEST-31)
- ✓ A root `SECURITY.md` (31 lines) sends reporters to GitHub private vulnerability reporting (absolute advisories link plus the click path), publishes no email and names `main` as the supported version; the README opens for an outsider (self-hosted, one team, run by its manager, SubTime import optional, one maintenance line) and gains a `## Try It` path that seeds Compose Postgres with the synthetic Riverbend FC data, its commands run exactly in a throwaway clone with a browser check of the roster; scrub 0, doc-links green in a clean checkout — v7.0 Phase 152 (SEC-06, DOC-37)
- ✓ The repository is public (flipped 2026-12-24 at an operator-approved step; a logged-out request returns 200), fork-PR workflows need approval for all outside contributors with both workflows `workflow_dispatch` only, a `main` ruleset with an empty bypass list blocks force-push and deletion while ordinary pushes still land, issues and private vulnerability reporting are on with discussions off, description and 15 topics are set with the homepage blank, and no live doc calls the purge pending; logged-out UAT 1/1 passed — v7.0 Phase 153 (PUB-04, OPS-32, OPS-33, OPS-34, OPS-35, DOC-38)
- ✓ After 5 failed logins an address (an IPv6 address by its /64) is refused with a 429 for 15 minutes, even with the correct password, while other addresses still log in; the count is per address only, in memory, taken before the password check, and cleared by a manager login but not by a viewer login; the login page says "Too many failed attempts. Try again in 15 minutes."; a login that arrives with a session gets a new session id and the old one answers 401. No new table, dependency or endpoint; the live check behind Cloud Run is Phase 156's — v7.1 Phase 154 (SEC-07, SEC-08)
- ✓ The check on `backend/.mvn/` also reds on `test=` and `it.test=` after `-D` or `--define` in every join (directly, by `=`, a space or a line break), `--fail-never`, `-fn` and `maven.test.failure.ignore`, while `-Dfoo.latest=1` passes; R-151-01 and R-151-02 are closed and any later spelling is accepted; the CVE comments in both Dockerfiles match the amd64 bases, with `brotli-libs`, `libxslt` and `libxml2` off the upgrade lines and the local security scan passed; the Maven Central download is accepted for good. The first CI run is Phase 156's — v7.1 Phase 155 (TEST-32, DOC-39, DOC-40)
- ✓ The code of Phases 154 and 155 is live from `f5abb712`: one approved push and two approved `Cloud Run CI/CD` runs (the first stopped in `security-scan` with COULD NOT RUN and deployed nothing), both public logs audited by counts with 0 private values, `test-backend` green on a commit containing `bab25d2a`; Actions logs expire after 7 days, secret scanning and push protection are on with 0 alerts; both live passwords were rotated by the operator and the runbook enters secrets through a hidden prompt; confirmed live: a replaced player link is refused at once and refused tokens all answer alike, the session cookie is Secure, HttpOnly and SameSite=None, CORS allows only the frontend, and the login lock refuses the sixth attempt despite a forged address while the manager logs in from another network — v7.1 Phase 156 (OPS-36, OPS-37, OPS-38, SEC-09, SEC-10, SEC-11)

### Active

No active milestone. v7.1 shipped 2026-12-29 with every Active outcome moved to Validated above, and it
carries no tech debt; the next milestone starts at Phase 157 with `/gsd-new-milestone`. Candidates are the
three pending todos: the Spring Boot 4 upgrade (the operator runs it outside this setup and brings it
back; it would retire the five Spring entries in `.trivyignore.yaml`), the Postgres 18 revisit (no
trigger has fired) and the gsd-core monitor.

Excluded from v7.1 by operator call (2026-12-25): the Spring Boot 4 upgrade, which the operator will
run after this milestone from another location with a commercial tool and then bring back here; the
Postgres 18 revisit (no trigger has fired) and the gsd-core monitor. All three todos stay in
`todos/pending/`.

Excluded from v7.0 by operator call (2026-12-17): CONTRIBUTING.md and issue/PR templates; the
Postgres 18 revisit (no trigger has fired) and the gsd-core monitor todo, both staying in
`todos/pending/`. A sweep that finds any served old commit stops the flip and goes back to Support;
the content of a served commit is not judged.

Excluded from v6.6 by operator call (2026-12-09): make-public steps 3–5 (still blocked on the GitHub
Support purge; add a phase if it lands mid-milestone), the Postgres 18 revisit (no trigger has
fired) and the gsd-core monitor todo. All three stay in `todos/pending/`.

Excluded from v6.5 by operator call (2026-11-25): the owner/name scrub of 32 tracked planning files
(the repo goes public under the same owner/name, so its own URL already carries the handle); the
visibility flip, make-public steps 3–5 (blocked on the GitHub Support purge); the Postgres 18
revisit (no trigger has fired); the gsd-core monitor todo. All three todos stay in `todos/pending/`.

Excluded from v6.4 by operator call (2026-11-23): making the repo public (the GitHub Support purge
has not happened), the Postgres 18 revisit (no trigger has fired) and the gsd-core monitor todo
(1.22.0 is still installed, so there is nothing new to probe). All three stay in `todos/pending/`.

Excluded from v6.2 by operator call: making the repo public (above), and the gsd-core monitor todo,
which stays a standing monitor in `todos/pending/`.

Excluded from v6.1 by operator call: the Railway billing check below (closed during the v6.1
audit) and the gsd-core monitor todo, which stays a standing monitor in `todos/pending/`.

- ~~**Dated operator check** — on or after 2026-10-28, confirm Railway billing shows no plan (pending
  todo `2026-10-28-confirm-railway-billing-shows-no-plan.md`, acknowledged at the v6.0 close).~~
  Closed 2026-11-01 during the v6.1 audit: the operator reported the 2026-10-28 billing as $0.00;
  the todo is in `todos/completed/`.

**Carried forward, not yet scoped:**

- ~~**v5.10 named residuals**~~ (**promoted into v6.0 scope** 2026-10-17 and **shipped in Phase 126**) (deferred or record-only at the close) — 121 IN-02, the pre-existing tier ranking by rounded pct, frozen by D-03/CARD-26; 120 IN-01 and IN-02, deferred by operator decision (D-120-06 wording lock, D-120-04 NULL size is a non-case); `120-01-SUMMARY.md` uses the `requirements-addressed` key, so `summary-extract` reads empty for IMPT-19/20 (the verification report is authoritative); an optional wording tweak to the position-mapping doc's two 11v11 sentences; Phase 121's one-row layout headroom is 5px on macOS system-ui (A-04).

- ~~**v5.9 named residuals**~~ (**promoted into v6.0 scope** 2026-10-17 and **shipped in Phase 126**) (info-level, accepted at the close) — a 60s `matches.all` cache window after a 9→7→9 squad-size edit (a mismatch is still refused loudly by D-117-14); `matches.formation` stays non-NULL in the column after 9→7 with no re-import (hidden at the API by design); no committed test covers a same-session failed Regenerate (a verifier scratch proved it; rules 1 and 5); IMPT-15's wording omits the 1-3-2-3 LB/RB carve-out (D-117-04); SUMMARY requirement frontmatter keys vary (`requirements-addressed` vs `requirements`), so `summary-extract` reads empty for four requirements; 116 IN-04 (V16 collision pre-check measured on prod only), skipped as designed fail-loud.

- ~~**v5.8 named residuals**~~ — **closed 2026-10-30 in Phase 133**: the fresh rebuild shipped in v5.9 Phase 119 as OPS-20; backup atomicity with instance creation is server-side Cloud SQL behaviour, upstream and not a repo defect; the no-same-basename test-pair rule stays held by the comment in `frontend/tsconfig.test.json`, accepted under calibration rules 1 and 5 because a checker would only guard against a deliberate owner edit; IN-02's forward-compat `src/**/*.d.ts` glob stays, by the earlier operator decision (D-02). — the live fresh rebuild on a throwaway GCP project was never run (**promoted into v5.9 scope** 2026-10-05) (optional; evidence is the SDK source read plus the operator's live `patch` with the same flag); backup atomicity with instance creation is server-side behaviour, unverified; the no-same-basename test-pair rule is held by a comment in `tsconfig.test.json` only, deliberately not a checker (calibration rules 1 and 5); IN-02's forward-compat `src/**/*.d.ts` glob was kept by operator decision.
- ~~**Cloud SQL backups off on `futbold-db`**~~ — **promoted into v5.8 scope** 2026-10-04. Live
  instance fixed by the operator on 2026-10-04; **shipped in Phase 114** (2026-10-04) as OPS-19/DOC-24. Todo
  `2026-10-03-enable-cloud-sql-automated-backups-in-bootstrap-and-setup-do.md` closed with it.
- ~~**Frontend test files are never type-checked**~~ — **promoted into v5.8 scope** 2026-10-04 and **shipped as TEST-24/TEST-25**. — `tsconfig.app.json` excludes `*.test.ts(x)` and vitest strips types, so neither `npm run build` nor CI's `tsc -b` checks them. A probe found 27 latent errors in 8 files (mostly stale fixtures). Pending todo `2026-10-02-frontend-test-files-never-type-checked.md`, filed after the v5.7 audit and acknowledged at the v5.7 close; candidate for the next milestone.
- ~~**v5.7 named residuals**~~ — **closed 2026-10-30 in Phase 133**: "V16 is next" is already current: CLAUDE.md § Database reads "V19 is the next migration" and V18 is the newest file in `backend/src/main/resources/db/migration/`, and keeping that figure current is part of each migration's own change (D-03); the other items shipped, README's `vite build` wording as DOC-26 and the 36px avatar hit area as ROST-17 in v5.9 Phase 119, and the focusable deactivated name as ROST-24 in v6.0 Phase 124. — ~~the `tsc -b` workflow change is unproven on a real runner until the next push and dispatch~~ (**promoted into v5.8 scope** 2026-10-04 and **shipped as TEST-26**); "V16 is next" in CLAUDE.md goes stale with the next migration (DOC-23 requires the figure); README's frontend command also runs `vite build`, which CI runs only in the deploy image (**promoted into v5.9 scope** 2026-10-05); Phase 112 by design: 36px phone avatar hit area (**promoted into v5.9 scope** 2026-10-05) and the deactivated name link is still focusable (**promoted into v6.0 scope** 2026-10-17).
- ~~**`MultiSelectDropdown` popover cropped on the right below 360px**~~ — **promoted into v5.6 scope** 2026-09-27 and **shipped as VIEW-16**. The operator verified `/cards`, `/stats` and `/matches` do not crop, so scope is `/players/{id}` only. — pending todo `2026-09-27-tournament-dropdown-cropped-below-360px.md`, found in Phase 109 UAT, pre-existing. Acknowledged at the v5.5 close. The component is shared with `/cards`, `/stats` and `/matches`, so check all four surfaces in a real browser.
- ~~**v5.6 Phase 111 named residuals**~~ — **closed 2026-10-30 in Phase 133**: IN-07 shipped as ROST-18 in v5.9 Phase 119; IN-03 is closed as accepted, because the Copy button's `aria-live` also announcing the 2s revert matches the Download QR pattern the UI-SPEC chose on purpose, and changing one button would make the pair inconsistent (D-05); the step-4 measurement is closed with evidence: both views were re-measured separately in Chrome at 360px, confirm-regenerate `contentOver` 0 and no-token Generate `contentOver` 0, both `dialogOverflowX` 0 (`133-BROWSER-CHECK.md`, D-06); C8's once-queue order dependence is fixed in `4343ef64`, whose top-level `beforeEach` now calls `vi.resetAllMocks()`, so a queued once-value cannot leak into the next test (D-07). — IN-07 (**promoted into v5.9 scope** 2026-10-05) (closing and reopening the Get Link dialog mid-request re-enables Generate, so a second POST can fire; transient error only), IN-03 (screen readers also announce the revert to "Copy", a UI-SPEC choice), the combined step-4 360px measurement, and C8's mock-queue order dependence. Deliberately not filed as todos at the v5.6 close (operator call): none is worth acting on alone.
- ~~**`SEED-001` — GCP identity history scrub**~~ — **closed 2026-10-30 in Phase 133**: against Phase 129's written go/no-go, not re-decided: NO-GO, "going public is fine as-is for these 13 identifiers, subject to the preconditions below" (`129-SEED-001-ASSESSMENT.md` § Go/no-go; its Preconditions must be done and recorded before any visibility flip). The seed file stays `dormant` (D-01). — (dormant). Excluded at v4.3, v4.4, v5.0 and v5.1 scoping. Fires only if the repo leaves private.
- ~~**REVIEW.md frontmatter goes stale after `--fix`.**~~ — **closed 2026-10-30 in Phase 133**: upstream gsd-core behaviour, not a repo defect: a single `--fix` pass does not reconcile the REVIEW.md it acted on (Phases 129 and 132 still read `status: issues_found`; only `--fix --auto` re-reviews and can leave it `clean`), and hand-fixed findings leave it unchanged too (Phases 130 and 131); CLAUDE.md now says REVIEW-DISPOSITION.md is the per-finding record and wins over REVIEW-FIX.md, not REVIEW.md's `status:`, and no REVIEW.md is hand-edited (D-09). — A gsd-core behaviour, not a repo defect — monitor, not yet filed.
- ~~**Nyquist traceability** — several pre-v4.4 phases have real automated coverage but no `VALIDATION.md`. Revisit only if a Nyquist audit demands it.~~ — **promoted into v5.2 scope** 2026-09-20 as TEST-22. The gap set was re-derived from disk at scoping and is **10** phases (79, 81, 82, 83, 84, 85, 87, 92, 94, 95), not the six this bullet and STATE.md recorded: 83 was omitted, and v5.0 shipped 1/4 while the note claimed the habit had held for two milestones running.
- ~~**Documentation drift from Phase 87's CR-01**~~ — **closed 2026-10-30 in Phase 133**: the archived `87-01-PLAN.md` and the archived ROADMAP line are historical records and stay unrewritten; the shipped code and `MatchDetailPage.test.tsx` carry the correct polarity (the truncating element must not be the Badge), and CLAUDE.md § UI Components documents the mechanism (D-04). — `87-01-PLAN.md` still describes the superseded pre-CR-01 badge mechanism. Recorded rather than silently rewritten: a shipped plan is a historical record.
- ~~**gsd-core defect 2**~~ — **reclassified 2026-10-30 in Phase 133**: not a residual but a standing upstream monitor, tracked by the pending todo `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` and CLAUDE.md's "Still broken … `milestone_name` read path" paragraph, and re-probed at every gsd-core upgrade until upstream fixes it; re-probed on 1.18.0 at tag `v6.0` in Phase 133, still `milestone_name: null` (D-10, D-11). — (`milestone_name` read-path mis-binding) — still open on **1.16.0, the eighth** consecutive version (re-probed 2026-10-07 in Phase 118; previously 1.15.0 on 2026-09-27), deliberately **not filed upstream** (operator decision 2026-08-22). Standing monitor only. Re-checked at v5.5 scoping (2026-09-26): 1.14.0 is still the latest npm release and `query progress` still returns `milestone_name: null`; operator re-affirmed monitor-only rather than a local patch or an upstream issue.
- ~~**CARD-F1**~~ — **promoted into v5.3 scope** 2026-09-22 and **shipped as CARD-23/CARD-24** (WR-02 fixed alongside). Collapse the two duplicate three-way filter implementations (`CardsPage` tab bar, `PlayerTradingCard`'s `Select`) and the three copy-pasted season-seeding blocks onto one shared definition. Deferred out of v5.2 deliberately: the ask was a behaviour fix, and CARD-21/CARD-22 make the duplication *visible* without depending on removing it. Confirmed non-divergent at close — dormant debt, not an active defect.
- ~~**TEST-F1**~~ — **closed 2026-10-30 in Phase 133**: an observed, held habit, not a gap: Phases 129, 130, 131 and 132 each have a VALIDATION.md, and Phase 133 seeds its own `133-VALIDATION.md` (a draft that `/gsd-validate-phase 133` validates after execution, as Phase 132's was); no CLAUDE.md rule, guard or check is added (calibration rule 5, D-08). — keep writing a `VALIDATION.md` per phase going forward. A habit enforced at phase close, not a gate: TEST-22 cleared the backlog, it did not install an enforcement mechanism.
- ~~**D-101-14**~~ — **promoted into v5.4 scope** 2026-09-24 and **shipped as DOC-18**. Five CLAUDE.md gsd-core claims carry an explicit *not re-checked against 1.14.0* stamp (the `quick-tasks-migrate` paragraph, the `revert-phase` exact-`Complete` gate, the phase-completion line numbers, and the "five consecutive upgrades" count). Named residual, not open work.
- ~~**v5.3 audit residuals**~~ — **all six promoted into v5.4 scope** 2026-09-24 and **shipped as STAT-20/21, TEST-23, MATCH-13/14/15** (`place` dropped, test title renamed, by operator call). (6 pending todos, acknowledged at the v5.3 close, all info-level). Podium "+N more" button accessible name. `PerformerRank.place` unused by rendered output. A test title that says "case-insensitive". No aria-live count on the substitutions toggle. The hidden-only substitutions branch has vitest coverage only, no browser check. `MatchEventTimeline` is growing to five return paths.
- ~~**`PlayerForm` dialog observed still mounted after create and after Cancel**~~ — **promoted into v5.3 scope** 2026-09-22 and **shipped as ROST-12** (closed by diagnosis: documented Radix behaviour) together with WR-02 (`PlayerTradingCard` reset-effect order). — filed as a pending todo at the v5.2 close so it survives its SUMMARY's archival. Unknown severity: a `[role="dialog"]` node surviving close may simply be Radix behaving as documented.

<details>
<summary>Historical: deferred candidates and their dispositions through v4.3</summary>

**v4.4 Stats Product Pass & Guard Right-Sizing** — 12 items, all shipped. Scope was the
operator's "everything except the SEEDs": the held-back stats-table work widened into a product
pass, the `yq` v5 escape hatch promoted out of the line-cap todo's Caution, the line cap itself
replaced rather than raised, and the archive-everything-under-`milestones/` todo executed.

**v4.3 Test Gate Integrity & Debt Paydown** — 12 items, tracked with REQ-IDs in
`.planning/REQUIREMENTS.md`. Eight are pending todos promoted into scope (all of
`.planning/todos/pending/` except the gsd-core tooling monitor); three are deferred candidates
promoted from the list below; one (V-80-R1) is a residual promoted from Phase 80.

The two items promoted into v4.2 scope on 2026-08-04 — the AR-01 regex-only enforcement question
and the `LeagueStandingsTable` `useCanWrite()` gate — both shipped (OPS-14, VIEW-06).

**Deferred / candidate for a future milestone:**
- ~~Roster table treatment for the **import** tables (`ImportHistoryTable`, `ImportPreviewTable`)~~ — **promoted into v4.3 scope** 2026-08-23.
- Roster table treatment for the **stats** tables (`AggregateStatsTable` — a raw `<table>`, not shadcn, so more work — plus `TopPerformersTable`, `PositionBreakdownTable`) — **deliberately held back from v4.3 at wider scope**: the operator wants this done as *product* work alongside improving the visualization of the highlighted boxes, not as a table-treatment rollout. Target a later product-focused milestone, not a paydown one.
- ~~Adopt `seed-demo.sh`'s `guard_url()` query-string rejection … (OPS-F1)~~ — **promoted into v4.3 scope** 2026-08-23.
- ~~A general *enforced/parameterized* CI min-instances mechanism (backend is hardcoded `min-instances=1`). (RUN-F1)~~ — **promoted into v4.3 scope** 2026-08-23.
- ~~Global `/matches` view rework (removal considered and declined in v3.5). (UX-F1)~~ — **converted to `SEED-002`** 2026-08-23. Punted at v4.3 scoping with an explicit trigger rather than left as a standing candidate: neither adding filters nor removing the route is wanted *yet*. It resurfaces when the flat list actually becomes unusable — a seed gets scanned at every `/gsd-new-milestone`, a deferred bullet does not.
- ~~**Move the guard off regex-only enforcement** (AR-01)~~ — **promoted into v4.2 scope** 2026-08-04, folded into the `confirm-target.sh` degenerate-URL hardening.
- ~~**Add a D-04 regression guard**~~ — **CLOSED 2026-08-03** by Phase 76's retroactive Nyquist validation, which added the no-maroon-header assertion along with the D-15 sticky-action-bar and D-13 no-`min-width` guards.
- ~~**`LeagueStandingsTable` inline mutations have no `useCanWrite()` gate**~~ — **promoted into v4.2 scope** 2026-08-04. Pre-existing since Phase 3; confirmed low severity (writes blocked server-side by `SecurityConfig.java:69-72`), so this is a UX-consistency fix, not a security fix.

</details>

### Out of Scope

- Short player share URLs (in-app shortener or external service) — researched and declined in v3.4: shortening solves a non-problem (links are tapped, not typed) and adds a stateful redirect subsystem; the QR code (SHARE-02) serves the real share/print need with zero backend
- Player availability / RSVP — adds write-access complexity; not needed for v1
- In-app communication — view-only sharing is sufficient
- Deep analytics (passing accuracy, heatmaps) — SubTime doesn't export this; basic stats cover the need
- Mobile native app — responsive web is sufficient for sideline use
- Multi-team support — single-team model simplifies all data relationships
- Financial tracking — different product category
- OAuth / social login — username+password via env vars sufficient for single manager

## Context

**Codebase state (v2.5 shipped 2026-06-01):**
- Spring Boot 3 + React 19 + Postgres 16 + Vite + TanStack Query + shadcn/ui
- Deployable to Railway (push-trigger CI/CD) and Google Cloud Run (workflow_dispatch CI/CD)
- 86 files changed in v2.5; +8,939 / -823 lines across 91 commits
- AppNav.tsx: globally sticky (`sticky top-0 z-20`); handles desktop (≥768px pills) and mobile (<768px hamburger + Sheet drawer)
- PlayerTradingCard: photo 176px square, stats icons 20px, numbers text-2xl, labels text-sm, box py-3; badge fonts primary 18px / secondary+tertiary 15px; token discriminant in queryKey; `enabled: !isControlled` on secondary queries; `isFetching` opacity-50 dim
- CardsPage at /cards — responsive 1/2/3-col grid, sticky filter bar top-16 z-10 docked below AppNav, max-w-[357px] card cap
- PlayerTradingCard supports controlled mode (pass controlledTab/controlledSeason/controlledTournamentId) and self-managed mode (legacy behavior)
- Radix Select full-width mobile pattern: wrapper div carries responsive width, SelectTrigger uses plain w-full
- Player photos stored in Cloudflare R2 (prod) or local filesystem (dev); `StorageService` interface wires correct backend at startup
- `application-prod.yml`: SameSite=None; Secure on JSESSIONID cookie for cross-origin session auth
- Multi-stage Dockerfiles for backend (Maven → JRE) and frontend (Node → Nginx with envsubst PORT injection)
- `application-prod.yml` reads all secrets from env vars; `app.allowed-origin` comma-separated for multi-origin CORS
- Railway: 3-job GitHub Actions workflow (test-backend ‖ test-frontend → deploy); auto-deploy disabled
- Cloud Run: `workflow_dispatch` workflow (ci-cloudrun.yml) builds + pushes both images, deploys both services via WIF
- GCP: Cloud SQL `example-project-000000:us-central1:futbold-db` (db-f1-micro, Postgres 16); 9 secrets in Secret Manager; Artifact Registry `us-central1-docker.pkg.dev/example-project-000000/futbold`
- 37 Testcontainers integration tests pass; docker-java API version pinned to 1.40
- TestSecurityConfig @Profile("it") permits all requests in IT context; production SecurityConfig excluded via @Profile("!it")

**Since v2.5 (through v3.3):**
- Auth: session-based (JSESSIONID) via Spring Security; optional read-only `ROLE_VIEWER` account; `PlayerViewInterceptor` handles UUID-token auth for `/api/player/{token}/**` routes (stats, matches, seasons, tournaments), all exempt from the global 401 redirect
- Sortable tables share a `SortableHeader` (button-in-th + `aria-sort`); no sortable table remains mouse-only. `formatMatchScore` is the single source of truth for penalty notation across MatchTable, TournamentDetailPage, and MatchHistoryTab
- Player detail view is Card-first with a labeled Stats/Card toggle and a separate Match History control
- 12 Flyway migrations applied (V1–V12); next migration is V13 *(superseded — V13 shipped in v4.0; **13 applied, next is V14** as of v4.1)*

**Test & CI state (v4.3 shipped 2026-08-31):**
- **Backend:** `mvn -B test` is the fast unit-only path (`*Test.java`, no Docker). `mvn -B verify` additionally runs the **seven** `*IT.java` Testcontainers classes — all green, zero quarantined — and is what both CI workflows run. `failIfNoTests=true` means a `verify` matching zero ITs fails the build. Cold-runner cost: 108s (was 30s with no ITs).
- **Scripts:** 12 `*.test.sh` suites in `scripts/__tests__/`, every one invoked by the `test-scripts` job of **both** workflows, executable, and self-checking its runtime assertion count against `README.md`. Totals at close: ci-classify-backend-failure 23, ci-verify-backend-origin 29, ci-wiring 41, confirm-target 143, csv-cleanup 13, db-import-local 4, deploy-cloudrun-resolution 41, doc-links 6, failsafe-binding 33, identity-scrub 45, seed-demo 48, db-migration.integration 57.
- **Frontend:** 36 test files / 329 tests (`vitest run --no-file-parallelism` — the full run is flaky under default parallelism on this box); `npm run build` (`tsc -b && vite build`) is the deterministic type-check signal at 2,375 modules.
- **Directory size at v4.3 close (point-in-time only):** `scripts/__tests__/` was **6,027 lines** against a 4,451-line backend, of which `failsafe-binding.test.sh` alone was 2,266. That figure was never re-asserted as a bound after Phase 89 replaced the global ceiling with CLAUDE.md's per-suite proportionality rule (D-89-11) — see calibration rule 3, which names `failsafe-binding.test.sh` directly.
- **Known fragility:** `require_parser()` in `failsafe-binding.test.sh` hard-pins `yq` `version v4.` with no escape hatch. A `brew upgrade` to v5 or a runner-image refresh turns the suite into `exit 1` in every environment, blocking both deploy workflows before any assertion runs. Known, unfixed, and the cheapest high-value item carried into v4.4.

**Public repo state (v7.0 shipped 2026-12-25):**
- The repository is public (since 2026-12-24). Both workflows stay `workflow_dispatch` only, fork-PR workflows need approval for all outside contributors, the default token is `read`, and a `main` ruleset (deletion, non-fast-forward, empty bypass list) binds the owner too.
- Run logs are public: the four VITE branding values are secrets and `ci-cloudrun.yml` masks the Cloud Run hosts before any step prints them. The first two runs since the flip were audited by counts with 0 private values (v7.1 Phase 156), and logs expire after 7 days.
- `.trivyignore.yaml` holds six not-affected entries; five are Spring Framework 6.2.19 findings whose only OSS fix is Spring Framework 7 / Boot 4.

**Auth & live state (v7.1 shipped 2026-12-29):**
- `LoginThrottle` counts failures per client address in memory, so a backend restart or deploy clears a lock. It relies on `server.forward-headers-strategy: native` and on the single backend instance (`--max-instances=1`).
- The live site runs `f5abb712`. Secret scanning and push protection are on for the repository.
- Frontend suite: 54 files / 734 tests.

**Build & config state (v6.6 shipped 2026-12-16):**
- Maven runs only through the committed wrapper (`backend/mvnw`, 3.9.16, sha256-pinned): `./mvnw -B test` is the unit-only path, `./mvnw -B verify` adds the eleven ITs. Older `mvn` lines above are history.
- Backend config is bound through `@ConfigurationProperties` records (`R2Properties`, `UploadProperties`, `ManagerProperties`, `ViewerProperties`, `CorsProperties`); no `@Value` remains in main code.
- Frontend suite: 53 files / 732 tests.

**Primary stats source:** SubTime (third-party app) — each CSV export is one match, contains full event log + player stats including minutes per position.

**Known operational notes:**
- Docker Desktop is available on dev machine — Testcontainers integration tests can run locally
- Local dev DB via Homebrew postgresql@16 with credentials matching docker-compose.yml
- Team identity configured via Vite env vars (`VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`) in `frontend/.env.local`
- Railway auto-deploy disabled on both services — GitHub Actions is the sole deploy trigger

## Constraints

- **Data entry:** SubTime CSV import is the primary stats path — manual entry is secondary
- **Access model:** Single manager role (full control) + player role (read-only, token-based)
- **Format:** Web application (responsive)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| SubTime CSV as primary stats input | Manager already uses SubTime; import avoids double entry | ✓ Good — schema designed for it; Phase 4 delivered |
| Read-only player access for v1 | Keeps app simple; no auth complexity for players yet | ✓ Good — token-based UUID approach shipped in Phase 5 |
| Support both league and cup formats | Manager runs both types of tournaments | ✓ Good — tournament.format enum in schema; standings + bracket shipped |
| Full 9-table schema in V1 Flyway migration | Avoid expensive FK retrofitting later | ✓ Good — paid off immediately in Phase 2–4 |
| Spring Data JPA over jOOQ | Standard Spring approach; simpler for team | ✓ Good — adequate for CRUD-heavy phases |
| `z.number()` + `valueAsNumber` over `z.coerce.number()` | Zod v4 coerce breaks RHF v5 FieldValues | ✓ Good — documented in CLAUDE.md |
| DataTable + Dialog + TanStack Query as canonical CRUD pattern | Consistent; discoverable | ✓ Good — used in all phases |
| Index-based avatar colors (PALETTE[index % len]) | Name-hash causes birthday-paradox collisions at 7+ players | ✓ Good — position-based guarantees distinct colors |
| W/D/L and standings computed at read time (never cached) | Avoids data inconsistency when match results change | ✓ Good — simpler model, no sync issues |
| EVENT_DERIVED source alongside CSV_IMPORT and MANUAL | Stats derived from events need distinct source for audit trail | ✓ Good — clean separation for selective re-import wipe |
| CsvParser as pure static class (no Spring) | Unit testable without application context | ✓ Good — 8 TDD tests pass; no container overhead |
| Two-phase CSV import (parse → confirm) | Preview before commit protects against bad imports | ✓ Good — matches user expectation; no accidental writes |
| ConfirmRequest uses pre-resolved player IDs | Frontend resolves CSV names to IDs before submitting | ✓ Good — cleaner contract; backend doesn't do name re-matching |
| OPP_GOAL not in EventType enum | Opponent goals tracked via isOwnGoal flag on GOAL events | ✓ Good — simpler enum; correct semantic |
| round column nullable on matches | Existing matches predate cup bracket; nullable avoids V2 migration issues | ✓ Good — clean backward compat |
| `disabledWithoutDocker=true` removed from Testcontainers | Docker Desktop available on dev machine; CI uses Docker via GitHub Actions | ✓ Good — 37 ITs run locally and in CI; v2.0 |
| Spring Security auth (JWT vs session) | Not needed for v1 token-based player access | ✓ Session-based chosen — InMemoryUserDetailsManager + BCrypt + JSESSIONID; Phase 18 |
| Custom `HandlerInterceptor` for player token auth (not Spring Security) | Minimal scope; no auth framework overhead for UUID token check | ✓ Good — ships in Phase 5; Spring Security still unconsidered |
| `FetchType.EAGER` on `PlayerAccessToken.player` | Interceptor runs outside transaction; lazy proxy causes `LazyInitializationException` | ✓ Good — fixed post-execution; token loads always need the player |
| Vite env vars for team identity | Configurable without DB changes; keeps model simple | ✓ Good — `VITE_TEAM_NAME` + `VITE_TEAM_LOGO_URL` in `.env.local`; extended to bracket + standings in v1.3 |
| `@Transactional(readOnly=true)` on `ImportLogController.list()` | `@ManyToOne(LAZY)` on ImportLog.match causes `LazyInitializationException` outside session | ✓ Good — pattern to reuse for any lazy-loaded read endpoint |
| Plain HTML `<table>` (not TanStack Table) for import log | Read-only, no sorting/filtering needed | ✓ Good — simpler code; use TanStack only when interactivity is needed |
| Sentinel `'none'` for nullable Select fields | Radix Select requires a non-null value; sentinel avoids value/null impedance | ✓ Good — consistent with homeAway pattern; used for CupRound Select |
| Cup round dynamic unlocking descoped | CONTEXT.md locked decisions simplified to static 4-option dropdown | — Deferred — revisit if bracket management becomes a priority |
| HikariCP configured explicitly (not defaults) | Default pool size caused thread starvation under load | ✓ Good — `spring.datasource.hikari.*` set in application.yml; v1.3 |
| CSV opponent parsing via `split(",")[0]` not `split(" , Time:")` | First-comma rule is more robust to CSV format variations | ✓ Good — opponent auto-detect works reliably; v1.3 |
| Zero-minute players filtered in service (not parser) | CsvParser stays a pure parser; filtering at service boundary is cleaner | ✓ Good — consistent rule: 0 minutes = never relevant; v1.3 |
| `HikariCP minimum-idle: 0` to eliminate idle housekeeper warnings | Drains pool completely on idle — no ghost connections for housekeeper to monitor | ✓ Good — cleaner than logback suppression; root-cause fix; v1.5 |
| Guest player names stored as raw string on `match_events` (denormalized) | Guest-mapped players have no Player record; FK would be wrong; denormalized string is semantically correct | ✓ Good — CSV import + manual save both work; v1.5 |
| `MatchEventRequest` shared type (not inline in hook) | Inline type in `useMatchMutations` drifted from backend DTO causing guest name fields to be dropped on manual save | ✓ Good — single source of truth eliminates drift vector; v1.5 |
| `onFocus` handler placed after RHF spread on numeric inputs | RHF spread includes `onFocus` for `isTouched` tracking; placing custom handler after spread ensures select-all wins | ✓ Good — 8 inputs app-wide; v1.5 |
| `GET /api/auth/me` as `permitAll` + self-reports 401 via `SecurityContextHolder` | Simpler than filter-level protection; frontend AuthContext treats any non-OK as unauthenticated | — Pending — functional but unconventional; revisit if endpoint is extended |
| `ProtectedRoute` returns `null` during session check (blank screen, no spinner) | Avoids flash of protected content before session resolves | ✓ Good — clean UX; no content flicker; v1.6 |
| `AuthProvider` placed inside `BrowserRouter` | `useNavigate()` inside `useLogin`/`useLogout` mutations requires Router context | ✓ Good — auth mutations need navigation; fixed ordering; v1.6 |
| `'card-stats'` queryKey prefix for trading card stats query | Avoids TanStack Query cache collision with table view's `['player-detail', 'stats', playerId]` query | ✓ Good — cache isolation; v1.6 |
| `player.id % PALETTE.length` for photo fallback color on trading card | Trading card has no TanStack Table row; use entity ID instead of row index — consistent with CLAUDE.md index-based rule | ✓ Good — consistent pattern; v1.6 |
| JPQL `(:param IS NULL OR ...)` pattern for optional filter params | Mirrors existing `findAggregateStats` filter pattern; reuses unfiltered query when both params null | ✓ Good — consistent with existing codebase; v1.6 |
| Multi-stage Docker builds (Maven → JRE, Node → Nginx) | Minimal runtime images; build tooling not shipped to prod | ✓ Good — standard pattern; backend ~200MB JRE image; v2.0 |
| `DATABASE_JDBC_URL` via Railway variable interpolation (`${{Postgres.PGHOST}}` etc.) | Direct `jdbc:${{Postgres.DATABASE_URL}}` produces malformed URL; individual vars avoid parsing issues | ✓ Good — reliable env var wiring; v2.0 |
| Railway auto-deploy disabled; GHA is sole deploy trigger | Prevents untested pushes from reaching production | ✓ Good — test-gating verified in production; v2.0 |
| docker-java `api.version=1.40` pinned in `docker-java.properties` | Docker Engine 29.3.1 / API 1.48 causes version negotiation failure without explicit pin | ✓ Good — Testcontainers ITs stable in CI; v2.0 |
| `X-Forwarded-Proto` trusted via `server.forward-headers-strategy=native` | Railway reverse proxy sends https but Spring sees http; trust headers so redirects use correct scheme | ✓ Good — fixes HTTPS redirect loop behind Railway edge; v2.0 |
| `app.allowed-origin` accepts comma-separated values | Local dev needs both `localhost:5173` (Vite) and `localhost` (Docker); split in `SecurityConfig` at startup | ✓ Good — single property, no code duplication; v2.1 |
| Match edit entry point consolidated to MatchDetailPage | Dual entry (list Edit + detail Edit) created confusion; single entry point is predictable | ✓ Good — list is now view-only; MatchForm reused without modification; v2.1 |
| Score + Status shown inline (side by side) in Result section | Stacked layout felt disconnected; inline groups operational fields logically | ✓ Good — `flex-wrap` handles narrow screens; v2.1 |
| `StorageService` interface + `LocalStorageService` / `R2StorageService` factory pattern | Credential-driven backend selection at startup without profile switching; partial config fails fast via `SmartInitializingSingleton` | ✓ Good — clean abstraction; zero change to upload UX; v2.2 |
| `RequestBody.fromBytes()` over `RequestBody.fromInputStream()` in R2StorageService | Spring `MultipartFile.getInputStream()` doesn't support mark/reset; AWS SDK v2 requires it for retries — discovered during UAT | ✓ Good — buffers bytes upfront; eliminates stream re-read error; v2.2 |
| `SameSite=None; Secure` on JSESSIONID via `application-prod.yml` (not SecurityConfig) | Railway proxy terminates TLS — session cookie must be cross-origin safe; prod-only setting keeps dev unaffected | ✓ Good — Edit/Get Link buttons functional in prod; `credentials: include` on playerApi calls; v2.2 |
| Tier-based position badges (primary/secondary/tertiary) over continuous red-scale gradient | Categorical visual hierarchy is more intuitive than subtle color gradient alone; sizes + colors both signal rank | ✓ Good — primary=larger+dark-red, secondary=cream, tertiary=muted; v2.2 |
| SVG wave divider placed outside stats div (paints on gradient bg) | Wave fill matches stats row color — visible against gradient above; invisible when inside same-color parent | ✓ Good — wave effect works without extra wrapper; v2.2 |
| Drawer JSX inline in AppNav.tsx (no MobileNav sibling component) | Only one consumer; extracting a sibling adds indirection without benefit | ✓ Good — single-file approach; v2.3 |
| Only md: breakpoint in AppNav and page containers | Matches existing AppNav convention; no need for sm:/lg: breakpoints for this layout | ✓ Good — consistent breakpoint vocabulary; v2.3 |
| Radix Select full-width fix via block-container wrapper | Radix Select root renders inline — w-full on SelectTrigger alone cannot expand beyond inline parent; wrapper div carries the responsive width | ✓ Good — pattern documented in CLAUDE.md; v2.3 |
| PlayerTradingCard controlled mode via optional prop presence (undefined = self-managed) | Backwards-compatible extension; PlayerDetailPage unchanged; isControlled = controlledTab !== undefined follows TypeScript optional prop semantics | ✓ Good — clean dual-mode component; v2.3 |
| max-w-[357px] as card width cap | Matches natural 3-col column width at 1300px viewport; ensures visual consistency when cards appear in 1-col or 2-col breakpoints | ✓ Good — settled after UAT iteration; v2.3 |
| controlledSeason/controlledTournamentId passed as null (not undefined) when inactive tab | null correctly bypasses the default-first-item fallback inside PlayerTradingCard; undefined would be treated as "not provided" | ✓ Good — matches filterParams shape; v2.3 |
| `sticky top-0 z-20` prepended to AppNav root `<nav>` (no wrapper, no reorder) | Single-class prepend is least disruptive; no reorder prevents downstream specificity issues | ✓ Good — one-line fix; filter bar docks correctly at all breakpoints; v2.4 |
| Stat numbers shipped as `text-2xl` (24px) not planned `text-3xl` (30px) | `text-3xl` created visual imbalance with badge fonts; pulled back during user-gated Task 3 checkpoint; success criterion met (24px > original 20px) | ✓ Good — human-approved deviation; visually balanced; v2.4 |
| Badge font sizes tuned iteratively (14→18px primary, 11→15px secondary/tertiary) | Stat number pullback exposed badge/stat gap; iterative human tuning during verify checkpoint converged on balanced values | ✓ Good — neither stat numbers nor badges dominate; v2.4 |

| `['card-stats', playerId, token]` queryKey shape for trading card stats | Token prop must be part of the cache key — without it, manager and public token views share the same entry and one sees the other's stale data | ✓ Good — BUG-03 fixed; Phase 35 |
| `enabled: !isControlled` guard on secondary queries (seasons, tournaments) in PlayerTradingCard | Controlled mode (grid) passes all filter values as props — firing network requests for dropdowns that are never shown wastes bandwidth and pollutes query cache | ✓ Good — BUG-04 fixed; Phase 35 |
| `opacity-50` on `isFetching` to dim stale stats during tab switch refetch | Unmounting on refetch causes layout shift; opacity dim communicates "loading" without removing content | ✓ Good — BUG-05 fixed; Phase 35 |
| `postgres-socket-factory:1.25.1` as Cloud SQL JDBC connector | Cloud Run → Cloud SQL connectivity via Unix domain socket (no public IP, no manual SSL certs); connector handles IAM auth automatically | ✓ Good — added to pom.xml Phase 36-01; version verified at Maven Central |
| Workload Identity Federation (keyless auth) for GitHub Actions → GCP | No stored service account key in GitHub secrets; short-lived OIDC token exchanged for GCP access token; attribute condition pins exact repo | ✓ Good — WIF pool + provider ACTIVE; Phase 36 |
| `--edition=ENTERPRISE` required for db-f1-micro + Postgres 16 in GCP | GCP enforced ENTERPRISE edition for all new Postgres 16 instances on shared-core tiers (late 2024); bootstrap script fails without it | ✓ Good — bootstrap script updated; Cloud SQL instance RUNNABLE; Phase 36-02 |
| Cloud SQL database + user created manually, not in bootstrap script | Avoids storing database credentials in committed script; matches D-14 constraint — no secrets in source control | ✓ Good — password recorded out-of-band for Phase 37 Secret Manager; Phase 36-02 |
| `envsubst '$PORT'` template pattern for nginx on Cloud Run (D-07) | Cloud Run injects PORT env var at runtime — static listen 80 fails; single-quoted allowlist prevents clobbering nginx's own $uri/$request_uri variables | ✓ Good — nginx.conf.template + Dockerfile CMD with envsubst; Phase 37-01 |
| `--platform linux/amd64` on Docker builds | Apple Silicon (ARM) builds push ARM images; Cloud Run requires amd64 — without this flag, containers fail to start on Cloud Run | ✓ Good — added to deploy-cloudrun.sh; Phase 37-03 |
| `DATABASE_JDBC_URL:1` secret version pinned | Avoids rotation-induced auth failures; pin to :1 until explicit rotation intent | ✓ Good — encoded in deploy-cloudrun.sh and ci-cloudrun.yml; Phase 37-02 |
| `gcloud beta run domain-mappings` (not `gcloud run`) | Non-beta `gcloud run domain-mappings` fails with "unrecognized arguments: --region"; beta track required for domain mapping commands (D-06) | ✓ Good — domain mappings working; Phase 38-01 |
| `--service-account` flag on frontend Cloud Run deploy | Deployer SA only has `actAs` on `futbold-runtime`, not on the default Compute Engine SA; omitting flag causes deploy to fail | ✓ Good — added to deploy-cloudrun.sh and ci-cloudrun.yml; Phase 38-02 |
| `workflow_dispatch` only for ci-cloudrun.yml (no `push` trigger) | Cloud Run is the alternative deployment target, not the primary; push-trigger would race with Railway ci.yml | ✓ Good — independent of Railway workflow; Phase 38-02 |
| Backend kept always-warm (`min-instances=1`, Scenario D) — **reverses** the Phase 45 scale-to-zero decision (backend only) | v3.5 measured Scenario D warm cost as negligible (~$0/mo over the window; ~$2–3/mo steady-state floor, well under the ~$10/mo bar), so keeping the backend warm to kill the 5–15s JVM cold start is worth it. `--min-instances=1` pinned in both deploy files so CI doesn't revert it; frontend stays scale-to-zero (sub-second nginx cold start). Shipped as an approved scope deviation | ✓ Good — v3.5 Phase 65 (RUN-04); see `65-SECURITY.md` T-65-03 |
| `frontend/.env.example` replaces root `.env.example` as canonical onboarding template | Single onboarding template in the directory it belongs to; root `.env.example` deleted | ✓ Good — cp command simpler (`cp frontend/.env.example frontend/.env.local`); v2.6 Phase 39 |
| `docker-compose.yml` uses `--env-file frontend/.env.local` CLI flag (not top-level `env_file` key) | Docker Compose v5.1.1 rejected top-level `env_file` with "additional properties not allowed"; user-approved CLI flag workaround | ✓ Good — documented in README; functionally equivalent; v2.6 Phase 39 |
| Mockup-first gate for card redesign (Phase 40 before Phase 41) | Visual components benefit from human design approval before code; throwaway HTML cheaper to iterate than React | ✓ Good — approved design locked all CSS values; Phase 41 porting was mechanical; v2.6 Phase 40 |
| `VITE_CARD_TEMPLATE_URL` as module-level const in PlayerTradingCard.tsx | Baked at Vite build time; not a prop (avoids 3 call-site changes); not context (overkill for single component) | ✓ Good — clean; optional by nature (undefined = fallback gradient); v2.6 Phase 41 |
| Card dimensions fixed 357×476px inline (not aspect-ratio responsive) | Locks pixel-perfect grid layout in CardsPage; 357px column width already established | ✓ Good — no CardsPage changes needed; consistent with existing max-w-[357px] cap; v2.6 Phase 41 |
| All badge positions rendered; only top-4 by % drive tier assignment (not hard-capped at 4) | Plan wording implied hard-cap; implementation shows all for completeness; tier is visual rank signal | ✓ Good — developer-approved; more informative; v2.6 Phase 41 |
| `scripts/db-export.sh` + `scripts/db-import.sh` as standalone Bash scripts (no Python/Node) | Keeps all ops scripts in the same language; `pg_dump --data-only` avoids schema drift on import; `--inserts` for portability | ✓ Good — pg_dump data-only is idiomatic; v2.7 Phase 42 (db-import.sh renamed to db-import-cloudsql.sh in v2.9 Phase 48) |
| Standalone `db-import-local.sh` (not a `--local` flag on the Cloud SQL script) + rename `db-import.sh`→`db-import-cloudsql.sh` | Local import needs none of the proxy/ADC/instance-conn machinery; symmetric names make the two paths obvious; `LOCAL_DATABASE_URL` defaults to the fixed local creds for zero-config | ✓ Good — clean separation, no flag-branching; v2.9 Phase 48 |
| `csv-cleanup.sh` uses bare `awk -F','` split (no CSV quoting layer) | Must match `CsvParser.java`'s own `line.split(",")` — a quoting layer would diverge and break parser compat | ✓ Good — consistent with parser assumptions; v2.7 Phase 43 |
| All-comma rows emit blank line (not omitted) in csv-cleanup.sh | CsvParser's `isBlank()` terminator requires a blank line; silently dropping the row would break section detection | ✓ Good — correct semantic; v2.7 Phase 43 |
| Single `useCanWrite()` gate threads viewer read-only state through the frontend | One source of truth for write-control visibility; avoids scattering role checks per component | ✓ Good — every add/edit/delete/import control + Import route gated from one hook; v3.0 Phase 50 |
| Viewer writes blocked at the API (Spring Security method/role matchers → 403), not just the UI | UI hiding is cosmetic; real enforcement must be server-side and independent of the client | ✓ Good — MockMvc 403/200 authz test proves it; v3.0 Phase 50 |
| Penalty-aware result derivation in `deriveResult`/`computeResult` (penalties break a tie) | A decided knockout must never display "Draw"; winner is a function of regulation + shootout | ✓ Good — V12 columns; equal-penalty rejected at the service; v3.0 Phase 51 |
| Penalty entry reveals live on a tied score, gated to cup knockouts (`round != null`) | Penalties are meaningless for league/group or non-tied matches; reveal-on-tie keeps the form clean | ✓ Good — Zod both-or-neither + must-differ; v3.0 Phase 51 |
| Deactivated badge gated on `playerQuery.data.active`, NOT `statsQuery.data.player.active` | The `PlayerViewDto.PlayerInfo` record carries no `active` field — the stats DTO can't drive the badge | ✓ Good — caught by pattern-mapper; the manager `Player` DTO is the correct source; v3.0 Phase 52 |
| Token resolving for a deactivated player is accepted (by-design), not a vuln | Least-surprise for the link holder; deactivation is not a token-revocation mechanism this milestone; status never leaks to the public view (D-04) | — Accepted risk — documented in 52-SECURITY.md; v3.0 Phase 52 |
| Token-scoped `/seasons` + `/tournaments` return GLOBAL lists by delegating to `statsService.getDistinctSeasons()` / `tournamentService.findAll()` | Card filter options must match the manager filter options exactly; no player filtering or `resolvedPlayer` access needed, and reuse avoids a duplicated codepath (the out-of-scope anti-pattern) | ✓ Good — thin token-auth entry points under the existing `/api/player/{token}/**` Ant pattern, no interceptor change; v3.3 Phase 56 |
| Read `ApiError.message` (not `.code`) for the three-way stats error branch | `handleResponse` stores the backend JSON `error` field in the `Error` message arg; `ApiError` has no `.code` property | ✓ Good — EXPIRED / INVALID_TOKEN / fallback branch; v3.3 Phase 56 |
| Non-penalty separator in `MatchHistoryTab` changed from en-dash to colon-space (`2 : 3`) | Reusing the shared `formatMatchScore` helper is worth the cosmetic separator change for a single source of truth across all match-score displays | ✓ Good — accepted (D-08/D-09), not a regression; v3.3 Phase 57 |
| `sortDescFirst: true` set explicitly on accessorFn date columns | TanStack Table v8 auto-infers sort direction only for `accessorKey`, not `accessorFn` with an explicit id — without it, desc→asc needs 2 clicks (via none) | ✓ Good — MatchTable + TournamentTable date columns; v3.3 Phase 58 |
| `SortableHeader` renders button-in-th + `aria-sort`; AggregateStatsTable mirrors it inline | Shared component wraps shadcn's `TableHead`; AggregateStatsTable uses a raw `<table>`/`<th>`, so the same contract is applied inline rather than forcing a table-structure refactor | ✓ Good — no sortable table remains on the mouse-only pattern; v3.3 Phase 58 |
| PlayerTable interactive sort headers are intentionally first-time (D-05) | Phase 49 never touched PlayerTable's headers; Phase 58 is an a11y fix, so the `positions` column gets a pre-existing-quality array sort left as-is (not a sort-UX improvement) | ✓ Good — scoped a11y fix; v3.3 Phase 58 |
| Railway workflow made `workflow_dispatch`-only — both platforms now manual-deploy | Removing the `on.push` trigger de-risks accidental prod deploys and matches Cloud Run's posture; the README + docs reposition Cloud Run as primary. Kept the workflow (renamed, not deleted) so Railway stays a fully maintained secondary | ✓ Good — v3.6 Phase 66 (CD-01/02/03) |
| Type-to-confirm guard on both prod-target DB imports; `TARGET_DB` derived from the connection URL (not hardcoded) | A destructive `TRUNCATE … CASCADE` against a prod DB warrants more than a y/N — forcing the operator to type the live DB name (parsed from `${URL}` at runtime) catches wrong-target mistakes; local importer stays plain y/N (no prod-data-loss risk) | ✓ Good — v3.6 Phase 67 (OPS-09) |
| Verify v3.6 migration scripts static-only (`bash -n` + grep + git), not by live run | A live run performs a real destructive `TRUNCATE` against prod Cloud SQL / Railway — out of scope for phase verification. Deliberate scope boundary; the ephemeral-Postgres integration test is captured as a deferred todo | — Accepted — static-only by design; v3.6 Phase 67 |
| Three-diagram architecture set (logical + GCP + Railway) replaces the single `futbold-arch` diagram | One diagram couldn't honestly cover a platform-agnostic model plus two distinct deploy topologies; splitting keeps each accurate and lets the deploy diagrams sit in their README sections | ✓ Good — v3.6 Phase 68 (DIAG-01/02/03) |
| Excalidraw sources authored via a deterministic Node generator; PNGs exported manually from excalidraw.com | Browser automation of the app proved unreliable for rendering; a Node generator produces valid hand-drawn-style Excalidraw v2 JSON, and manual export is the documented fallback | ✓ Good — editable sources + non-trivial PNGs committed; v3.6 Phase 68 |
| DEBT-01 closed by accepting existing test coverage — no dateless-match creation surface added | The two Phase 58 null-date items are already exercised by `MatchTable.test.tsx` synthetic rows + WR-01 null guards; building a UI/API path to create a dateless match just to "reproduce" them was explicitly declined | ✓ Good — documentation/verification only; v3.6 Phase 69 (DEBT-01) |
| Centralize the position vocabulary to one source per side, guarded by two independent drift tests | It was duplicated across four unsynced places; a shared *generated* file was rejected as over-engineering for 14 string constants. Each guard hardcodes the canonical list independently, so either side diverging breaks its own test | ✓ Good — verified non-vacuous at milestone audit; v4.0 Phase 70 (POS-06) |
| Derive actual on-pitch role at read time by reusing `getPositionBreakdown` — no new endpoint, no heatmap | The existing breakdown endpoint already aggregates `player_match_position_minutes`; a heatmap was impossible anyway since the data carries no x/y coordinates | ✓ Good — zero backend surface added; v4.0 Phase 70 (POS-03/04) |
| Sketch-first gate: a human-approved throwaway HTML mockup as a binding contract before any React | Both redesign phases were open-ended visual work where "describe it in a plan" would have produced churn; the approved sketch became the spec the implementation plan was checked against | ✓ Good — used twice (roster, scoreboard) with no rework; v4.0 Phases 71–72 |
| Relocate match status rather than remove it | The data is rarely used but not useless; deleting the column would have been a one-way door. A read-only header pill keeps it visible at low prominence | ✓ Good — v4.0 Phase 72 (MATCH-05) |
| Purpose-built synthetic seed for screenshots, decoupled from the test fixture | `seed-demo.sql` is owned by the screenshot workflow; coupling the migration test's exact-value assertions to it would mean every screenshot retune silently breaks the test | ✓ Good — v4.0 Phases 73–74 (D-05) |
| Test the DB-migration scripts **unmodified** — no `confirm-target.sh` extraction in the same phase | Refactoring destructive guard code in the phase that first tests it means the test never validates the version that shipped. Proven by an empty `git log` over all five scripts across the phase | ✓ Good — extraction now safely deferred with a regression net; v4.0 Phase 74 (D-13) |
| Document the Cloud SQL coverage gap honestly instead of stubbing `cloud-sql-proxy` | A stubbed proxy produces a test that passes without testing anything. The runbook now distinguishes directly-exercised / covered-indirectly / manually-verified-only | ✓ Good — v4.0 Phase 74 (D-02) |
| A destructive-script guard must query the **live connection**, never parse the URL string | libpq honours `?host=`/`?dbname=` as real connection parameters, so a URL string is not authoritative about what it will connect to. `assert_ephemeral_target` checks a `COMMENT ON DATABASE` marker that `pg_dump --data-only` cannot carry and no real database would hold | ✓ Good — pattern reused by `seed-demo.sh`'s `guard_url`; v4.0 Phase 74 |
| Nyquist-audit every phase at closure, not at milestone close | Two of five phases reached the milestone audit un-audited, and **both** contained real gaps — including an untested destructive `TRUNCATE` script hidden behind a docs-phase label. A passing security review does not imply regression protection | ⚠️ **Revisit — did not stick.** v4.1 shipped with 2 of 3 phases (76, 77) still lacking `*-VALIDATION.md`. Stating the intent in PROJECT.md was not enough to change behavior; v4.0 retrospective, unmet in v4.1 |
| Extract shared UI components *from* shipped code, not ahead of it | `BrandTable`/`PageShell` were lifted out of the roster after it shipped and was human-approved, then the roster was refactored onto them with byte-identical output — so the abstraction was validated against a real second and third consumer instead of guessed at | ✓ Good — 7 pages on one definition, `PlayerTable.test.tsx` passed unmodified; v4.1 Phase 75 (D-01/D-02) |
| Let a shared component be adopted *partially* where full adoption would be wrong | `LeagueStandingsTable` imports `BRAND_TABLE_HEADER_CLASS` but not `BrandTable` itself — it is a raw `<table>` with a structure the component doesn't fit. Forcing full adoption would have meant a structural rewrite for a restyle | ✓ Good — documented asymmetry (D-11) beat a false-consistency rewrite; v4.1 Phase 75 |
| Write the characterization test **before** the refactor, against the unmodified scripts | Same reasoning as v4.0 D-13, now applied: the 77-assertion suite froze the shipped guard's behavior first, so the extraction had a real net. The Phase 74 suite then passing *unmodified* was the falsifiable proof — a relaxed assertion would have been evidence of behavior change, not a test to fix | ✓ Good — 67/0 unmodified; v4.1 Phase 77 (D-08) |
| Accept a documented residual risk rather than iterate a regex a fourth time | Three successive tightenings of the anti-re-inlining assertion each passed a review that believed it complete, and each was then bypassed. The structural alternatives (runtime `BASHPID`, `shfmt`) were rejected on real cost — bash 3.2.57 on this box, or a new CI binary dep | ✓ Good — AR-01 records what is and isn't caught, with a concrete revisit trigger; v4.1 Phase 77 |
| Delete the read-only rendering rather than keep two read paths | `MatchEventTable`'s read-only branch and the new timeline would have been two renderings of the same events, free to drift on which events count as "the opponent's". The grid now imports `isOpponentGoal` from the timeline | ✓ Good — one read rendering, one edit surface; v4.1 Phase 76 (D-14) |
| Four phase-closure artifacts are independent — passing three proves nothing about the fourth | Phase 76 had UAT, security, and UI review all green and still shipped with no `VERIFICATION.md`. Nothing in the workflow surfaced the absence; the milestone audit found it | ⚠️ Revisit — check `ls .planning/phases/*/[0-9]*-VERIFICATION.md` at phase close, not milestone close; v4.1 |
| Guard against accidents and regressions, never against sabotage by the repo owner | Phase 84 ran 17 plans and four adversarial rounds; every bypass closed after round 2 required deliberately editing `backend/pom.xml` or a workflow file to defeat your own deploy gate. Adversarial review is unbounded by construction — "the last review found something" is never a stopping condition. Written into CLAUDE.md as five calibration rules that OVERRIDE generic exhaustiveness. | ✓ Good — v4.3 |
| Decide `pom.xml`/workflow verdicts by **parsing** with `yq`, never by matching text (D-08) | A grep-based guard closes one spelling at a time and can always be respelled around. Closed key sets and whole-program equality subsume every spelling *by construction*. | ✓ Good — v4.3, though the enumeration the parsing replaced was never retired (see the 2026-08-31 todo) |
| The bypass corpus, not any single assertion, is the durable guarantee | 48 bypass ids and 16 healthy ids mutate copies of the live files and run through the **same shipped verdict functions** the live check calls. The `[self] D-08` assertion looks like proof the technique class is closed but is not — five of eight tested reintroduction spellings pass it unnoticed. | ✓ Good — v4.3, **resolved v4.4**: the driver now asserts the exact declared offender set per id (TEST-16), the corpus is 26 ids (one per rule signature, TEST-17), and the name-shaped `[self]` assertion was deleted |
| No auto-retry on a red `test-backend`; print a classification banner instead (D-06) | Container startup under seven containers is genuinely flaky (two of three pre-phase local runs failed on infrastructure, not assertions), so a red build is not automatically a defect — but masking a real regression behind an auto re-run is worse than a slow diagnosis. | ✓ Good — v4.3 |
| Disable Ryuk in CI only, never locally (D-05) | Runners discard the VM after the job, and a wedged Docker daemon reading as seven broken ITs was a measured failure mode. Local runs keep the reaper. The one documented local/CI Testcontainers difference. | ✓ Good — v4.3 |
| Set the container-refactor threshold from a **cold CI runner**, not a local run | `test-backend` went 30s → 108s adding all seven ITs: a +78s delta against an agreed +180s bar, so the shared/singleton-container refactor is **not** justified today. Provenance caveat recorded: that measurement predates every hardening round. | ✓ Good — v4.3; re-check only if a future IT pushes the delta near 180s |
| Check a suite's assertion count against its **runtime** count, not another static number | The static check compared two literals to each other and had already drifted three times (24 vs 26, 26 vs 39, 48 vs 49) without noticing. A count that cannot observe reality is not a gate. | ✓ Good — v4.3 (TEST-12) |
| Prove a guard adversarially — mutate, don't observe | A green run proves nothing about whether a check *would* fail. 85-05 unwired a probe suite and stripped an exec bit, driving `[D-07(1)]`/`[D-11]` and `[D-07(2)]` to FAIL **by name**, then reverted clean. | ✓ Good — v4.3; the counter-example is Phase 87's CR-01, where reasoning replaced measurement and shipped a broken fix |
| Reject connection-overriding query parameters **before** opening a connection, not after | libpq honours `host`/`hostaddr`/`port`/`dbname`/`service` as real connection parameters, so a URL that reads as a throwaway can resolve to production. Validating after connecting is validating the wrong thing. `?sslmode=require` and other non-overriding params stay permitted. | ✓ Good — v4.3 (OPS-18), extending v4.2's live-connection decision |
| Restyle the import tables **in place** rather than adopt `BrandTable` | `BrandTable` is `hidden md:block` — adopting it would have removed both tables on phones and dropped the preview's `max-h-72` cap. Followed the `LeagueStandingsTable` precedent (partial adoption of the shared constants) instead. | ✓ Good — v4.3 (UX-13) |
| Check computed `display` before bounding text on any element; assert the **negative** in the test | Both known instances of this defect were reached by different mechanisms — a `<button>`'s UA anonymous box, and a flex container's anonymous flex item — and neither is predictable from the tag name. Phase 87's original test asserted the truncating element *is* the Badge and stayed green through the whole defect. | ✓ Good — v4.3, learned the expensive way (CR-01 shipped broken) |
| Record named residuals and close the phase, rather than run another gap-closure round | Calibration rule 2. v4.3 closes with NR-87-01 and the Phase 84 residual set open by design, each independently confirmed fail-closed or out-of-repo-reach. | — Pending — v4.3; the discipline holds only if residuals are actually revisited, not accumulated |
| Probe a tool's **capability**, never its version banner | `require_parser()` pinned `version v4.` — a substring over a string the tool is free to change. The probe exercises the exact constructs whose failure mode is a silent wrong answer, and pins expected values measured against the installed build. Widens the accepted set without removing the check. | ✓ Good — v4.4 (TEST-15); the same shape applies to any preflight gate over a third-party binary |
| Assert the **exact** offender set per corpus id, not `>= 1` | Under at-least-one, an id passes by tripping the wrong rule while the rule it targets has a hole. Exact-set equality is what turned "these 22 ids look redundant" into a measurement. | ✓ Good — v4.4 (TEST-16); and it is what *funded* TEST-17 |
| Land the assertion strictly before the reduction — enforced by `depends_on`, not by intent | Retiring corpus ids first to buy line-count headroom is the failure mode the sequencing exists to prevent. Same rule signature is *evidence* of redundancy, never proof. | ✓ Good — v4.4 (TEST-16 → TEST-17); structural ordering beat a written warning |
| Replace the global line ceiling with per-suite proportionality, and deliberately with **no number** | One shared budget coupled suites guarding nothing in common — closing a real safety residual in `confirm-target.test.sh` once had "delete rules from `failsafe-binding.test.sh`" as its only funding path. A figure set today gets reverse-engineered exactly like the retired ceiling: any ratio loose enough for the small suite exempts the large one on day one. | ✓ Good — v4.4 (TEST-18); the metric's *shape* was the defect, not its value |
| Correct the requirement when sketching against real data falsifies it | STAT-11 originally called per-row opacity scaling "the defect" and demanded values comparable *across* players. Sketched against real data, per-row was confirmed correct and the criterion was amended with the rationale recorded in a REQUIREMENTS footnote — not quietly reinterpreted at implementation time. | ✓ Good — v4.4 (STAT-11); the outcome-shaped requirement is what made the correction cheap |
| Don't name a mechanism in a success criterion that the phase decided not to build | STAT-13 required card-stacks below `md` on all three stats tables. Two of three cannot use one meaningfully — a dynamic-column matrix has nothing to stack, and the Top Performers card row already reflows. The criterion was restated in-phase against the same outcome, with rationale in a footnote. | ✓ Good — v4.4 (STAT-13); criteria state outcomes, plans choose mechanisms |
| Verify a doc-link / archival gate in a **throwaway clean checkout**, never the working tree | `git rm` leaves the emptied directory on local disk, so a citation resolves locally that a fresh clone scores as dead. Phase 91 shipped 6/0 locally and 5/1 in a clean checkout, past both an executor verify and a code review — and that suite gates `deploy` in both workflows. | ✓ Good — v4.4 (DOC-16), learned the expensive way; now step 4 of the close procedure |
| Make the archive policy a **closed** classification table, including the "stays live" rows | A verdict that goes unwritten is the silent default that left `.planning/research/` stale for four milestones. A "don't touch this" row is as load-bearing as an "archive" row, and the table carries a rule requiring a row for any new top-level entry. | ✓ Good — v4.4 (DOC-14); first exercised at this very close, which archived `sketches/` off its row |
| When a phase **reverses a contract**, grep every consumer — not just the ones the phase claims | Phase 93-01 reversed `/api/player/{token}/tournaments` from global to player-scoped. `PlayerTradingCard`, built against the old contract in an earlier phase, silently changed behavior for token viewers. No phase verification could see it; only the cross-phase integration audit did | ✓ Good |
| Prove a paydown's safety by **diff against the pre-phase blob**, never by assertion | Phase 95's goal had two halves that pull against each other — "smaller" is trivially achievable by deleting rules. Extracting each verdict function from `7ad20f8~1` and from HEAD and diffing them is what made the 85-line reduction trustworthy | ✓ Good |
| A `verification: stale` phase is a **fingerprint** question, not a verdict question — diagnose before re-stamping | Phases 92–94 all read stale at the v5.0 close. Every case traced to later in-milestone phases touching shared files, not to unverified work. Re-stamping blind would have silenced a real signal; diagnosing took minutes and produced a written record | ✓ Good |
| Prove a regression test non-vacuous by **reverting the fix and watching it red** | IN-03's merge test would have passed against the defect if written carelessly — the same failure mode as the `truncate` class assertion that stayed green through a live bug | ✓ Good |
| **Derive** the matrix column rank from the vocabulary; never maintain a parallel ranking map | `COLUMN_RANK` and `POSITIONS` were two hand-maintained lists free to disagree. `columnRank()` now returns `POSITIONS.indexOf(...)`, making picker/matrix agreement structural instead of asserted | ✓ Good — v5.1 (POS-08, D-99-06); accepted cost is losing the `Record<Position,number>` exhaustiveness prompt `PITCH` still has |
| Settle a contested **ordering from data**, not from preference | The requested position order was checked against the live `PITCH` coordinates — y descending, then x ascending, back line as one band — and reproduced exactly. That is what made superseding a locked decision (D-96-07) defensible rather than a change of mind | ✓ Good — v5.1 (POS-08, D-99-01) |
| Translate imported position codes **forward-only** — no backfill, no migration | Historical `LF`/`RF` rows are a display concern, not a correctness one. A backfill migration would have burned V16 and added a reversibility problem for no user-visible gain | ✓ Good — v5.1 (IMPT-13, D-96-02); V16 remains free |
| Re-fixture an order-sensitive test on the codes that **actually flip** | The D-13 matrix-order test's four fixtures ranked identically under both the old and new orders — it was blind to the permutation and would have passed against a broken reorder | ✓ Good — v5.1 (D-99-07); proven by a transient revert-and-restore RED |
| Amend an **unsatisfiable** success criterion in writing, the moment it is found | ROST-10 said "on a phone", but the roster table is `hidden md:block` — no table renders at 360/390px, so the header is unobservable there and the criterion could never be met. Amended to ≥768px with the reason recorded inline | ✓ Good — v5.1 (ROST-10); the alternative is silent reinterpretation at verification time |
| A **relative** improvement still has to clear the **absolute** bar | 98-02's `cqw` rewrite hit its stated relative goal (dot share of pitch width at both phone widths) while regressing absolute legibility to 5.11px, under the 7px pre-phase floor. The phase's own backstop had assumed 360px was the worst case; the two-column 390px layout was | ⚠️ Revisit — v5.1 (STAT-17); cost one gap-closure round. State absolute floors in the criterion, not just relative ones |
| Carry a grouped sort on a **real hidden column**, never a synthetic `SortingState` id | TanStack v8's sorted row model silently drops a sorting entry whose id matches no column def, so the obvious wrap-`onSortingChange`-alone approach cannot work at all. A hidden `active` column (`columnVisibility: false`) holds the comparator; the wrapper strips the pinned key back out so persisted user intent stays unpolluted | ✓ Good — v5.2 (ROST-11); confirmed from the TanStack source pre-planning, not assumed |
| Correct a requirement's **stated order** in writing the moment the operator's real preference surfaces | CARD-21/CARD-22 were scoped By-Season-first. By-Tournament-first is what was actually wanted. Recorded as D-100-10 with a REQUIREMENTS footnote rather than reinterpreted at verification time — the same discipline as v4.4's STAT-11 and v5.1's ROST-10 | ✓ Good — v5.2 (CARD-21/22, D-100-10); third milestone running that an outcome-shaped criterion made a correction cheap |
| Re-probe installed-tooling claims against the **installed tree**, never a changelog — and stamp what you did not check | Re-reading gsd-core 1.14.0's source disproved a CLAUDE.md claim that had survived several versions: the REQUIREMENTS Status allowlist is asymmetric between `milestone.cjs` and `phase.cjs`, not one combined list. Claims left unprobed now carry an explicit not-re-checked marker instead of an unmarked stale version number | ✓ Good — v5.2 (Phase 101-03, D-101-14/15) |
| Run the **milestone audit** as a real gate, and close its blockers in place rather than inserting a phase | Phase 100 closed missing `SECURITY.md` and `VALIDATION.md` with a `VERIFICATION.md` measured against a superseded tree — none of it visible to that phase's own verification, and STATE.md's two named open items were both about Phase 101. All three were retroactive coverage gaps, so `/gsd-secure-phase`, `/gsd-validate-phase` and a re-verify closed them without a closure phase | ✓ Good — v5.2; the audit is the only layer that could see this |
| Keep milestone-wide planning files (`REQUIREMENTS.md`, `ROADMAP.md`, `STATE.md`) **out of** a VERIFICATION.md's `covered_files` | Every later plan close edits them, so listing them staled each earlier phase with zero change to its code. That forced override closeouts at v5.1 and v5.2 and nearly did at v5.3. The v5.3 close proved the only changed file was REQUIREMENTS.md, re-fingerprinted via `verification.fingerprint`, and added a CLAUDE.md rule the verifier reads | ✓ Good — v5.3 close (`14f84866`) |
| Replace copy-pasted seeding effects with **one hook keyed on a `resetKey`**, reset in render phase | The duplicated seeding blocks hid an ordering defect (WR-02). A guard-reset effect was declared after the seed effects it was meant to unblock, so a cached player switch kept stale defaults. One keyed hook removes the ordering question entirely | ✓ Good — v5.3 (CARD-23/24) |
| Close an "is this a bug?" item **by diagnosis with evidence** when the evidence says no | ROST-12 was scoped fix-or-close. Six real-browser readings showed Radix Presence behaving as documented, so the phase closed with a Diagnosis section and no source change rather than a speculative fix | ✓ Good — v5.3 (ROST-12) |
| Take a **judged-acceptable accessibility gap** knowingly, and pin it where the next editor looks | The podium toggle's aria-label omits its visible "+N more" (WCAG 2.5.3). The operator picked the requirement's wording over the label-in-name form. The decision is recorded as D-04 *and* as a code comment above the button, so a later review cannot "fix" it without seeing why | ✓ Good — v5.4 (STAT-20, D-04) |
| A real-browser check on **throwaway data** needs a before/after database snapshot, not just a delete | MATCH-14 seeded a `ZZ throwaway 106` match through the UI, checked it at proven 1280/390 viewports, then removed it through the API. Proving it was gone took psql counts on matches and events, not an absence in the UI | ✓ Good — v5.4 (MATCH-14) |
| Resolve a residual todo **at the close** when it is cheap, even if it stales a verification | Both v5.4 residuals were a few-line edit. Fixing them staled the 106/107 fingerprints, and that was handled honestly: a re-verification of the diff was recorded in each report, then re-fingerprinted through the CLI, not re-stamped blind. That still costs less than carrying two more acknowledged items | ✓ Good — v5.4 close |
| One filter row **at page level**, shared by Stats, Card and Pitch, and extend it to Stats in the same phase | Three views with separate filters would drift. Once one shared row existed, leaving Stats unfiltered would have been the only inconsistent view, so VIEW-15 was added at discussion (D-04) rather than deferred | ✓ Good — v5.5 (VIEW-13, VIEW-15) |
| Same visual heading weight, **different element** per page | The token player page gets an `<h1>`. The tournament pages already have a page `<h1>` from `PageShell`, so the name keeps the look without a second `<h1>` (D-02) | ✓ Good — v5.5 (VIEW-10) |
| File a defect found in UAT **outside** the phase as a todo, not a scope expansion | The dropdown crop below 360px predates Phase 109 and touches a component shared by four pages. Fixing it in 109 would have widened the UAT surface. It was filed with `resolves_phase: null` and acknowledged at the close | ✓ Good — shipped in v5.6 as VIEW-16, scoped to `/players/{id}` only after the operator verified the other three pages do not crop |
| Amend a success criterion **at UAT** when the operator reverses it, and delete the code it protected | "/stats unchanged" (old SC-4) passed as written, but the fixed-px desktop labels read worse than the phone ones. SC-4 became VIEW-18 in the same commit as the UAT result, and 110-03 removed the viewport gate, sizing prop and px formula instead of adding a branch | ✓ Good — v5.6 (VIEW-18) |
| A layout fix needs a **real-browser measurement against the content box**, not a one-liner that reads green | 111-01's UAT one-liner passed while the Copy button stuck out 2px at 360px. The debug session's counterfactual sweep found the grid-item `min-width:auto` cause, and 111-02 was accepted only on measured `rowOver`/`buttonOver` of 0 in both label states | ✓ Good — v5.6 (SHARE-03, G-111-4) |
| Treat the one-fix-round calibration rule as **a default, not a ceiling**, when the remaining fixes are cheap | After the audit the operator asked which review notes were easy. Five of seven were a few lines each; IN-05 reopened G-111-4 for unbreakable names. Fixes and red-checked tests landed before the close; the rest stay named residuals | ✓ Good — v5.6 (IN-02/04/05/06/08) |
| Check that a doc's claim about CI is **true**, not just well-worded | README's "These are the suites CI runs" read fine, but CI's `tsc --noEmit` against a solution-style tsconfig (`files: []`) checked zero files. Fixed to `tsc -b` with a red-check in the audit paydown, not by softening the sentence | ✓ Good — v5.7 (audit WR-01, quick task 261002-0rt) |
| Re-verify a phase whose covered **source** files changed after verification; never just re-fingerprint | The quick task edited README/CLAUDE.md after 113 passed. CLAUDE.md allows a re-fingerprint only when the sole change is a milestone-wide planning file, so the close re-ran the verifier against the edited files (still 5/5) | ✓ Good — v5.7 close |
| Widen an **existing** compiler step to cover test files instead of adding a test or guard | A third `tsc -b` reference (`tsconfig.test.json`) puts the test files under the same Type-check CI already runs, with no workflow edit and no new suite (calibration rule 1) | ✓ Good — v5.8 (TEST-24/25) |
| A CI proof must run over the **final** tree; re-dispatch after any change to what it proves | The first green run (37254892608) predated quick task 261004-5ta's tsconfig change. The audit flagged it as ADV-1 and the close waited for run 37257715183 at `79929403` | ✓ Good — v5.8 (TEST-26, ADV-1) |
| Translate SubTime labels **once, at confirm**, as a function of `(label, squadSize, formation)` | Create mode parses the CSV before a tournament is picked, so format is unknown at parse. One translation site at confirm, keyed on `tournaments.squad_size` and the picked formation, replaced per-call-site maps | ✓ Good — v5.9 (D-116-01/02, D-117-04) |
| Gate a history-rewriting migration on a **read-only prod pre-check** before writing it | V16 could collapse two codes into one per player-match. The collision count was measured on prod Cloud SQL first (zero), so V16 needed no merge logic | ✓ Good — v5.9 (D-116-04); local DBs not pre-checked (IN-04, accepted) |
| Store the formation on the match, **set only by import**; refuse a contradicting CSV loudly | The CSV carries no formation. Picking it at import and storing it (V17) keeps re-imports consistent; a mismatch is a 400 naming the column, never a silent re-map | ✓ Good — v5.9 (D-117-01/03/14) |
| Prove a bootstrap change on a **real throwaway project**, not a source read | v5.8 closed OPS-19 on an SDK read. The first live run failed at the WIF pool create (IAM lag); only the second run, after a bounded wait, proved backups on | ✓ Good — v5.9 (OPS-20) |
| Normalize an archived report's **status synonym** rather than skip the open-items scan | 1.16.0's `audit-open` rejects `status: verified`. Two fully resolved archived reports were changed to `passed` (status line only, operator-approved) so the close ran a real scan | ✓ Good — v5.9 close (`57886748`) |
| Key a format guard on a **signature the other format's real export cannot carry** | Non-zero LF/RF minutes were chosen only after reading a real 7v7 export's columns (GK,LB,RB,LM,CM,RM,ST), so a genuine 7v7 game is never refused; the guard reads the existing `effectiveSquadSize` | ✓ Good — v5.10 (D-120-01/02/04) |
| Cap card badges in a **pure helper** and compute tiers after the cap | `selectCardBadges` is unit-testable without layout; the unchanged tier code reads the capped list, so ≤6-position cards are byte-identical | ✓ Good — v5.10 (CARD-25/26, A-02) |
| Check every row of a mapping doc **against the code** by a one-time scratch run, not a new test | 25 mapped and 3 refused rows were proven against `translate()` once; no doc-drift guard was added (calibration rules 1 and 5) | ✓ Good — v5.10 (DOC-27, D-122-06) |
| **Export, then drop** a removed table in one migration, with the export kept untracked | Preferred positions had no reader left; rows went to a gitignored local CSV before V18 dropped `player_positions`. The one-deploy drop raced the old revision briefly, so future removals ship as two deploys (CLAUDE.md § Database) | ⚠️ Revisit — v6.0 (D-123-01..06) |
| Score roster positions on the **player's own last season**, picked server-side from one aggregate query | All-time minutes misdescribe a player who changed role. `lastSeasonPositionMinutes` rides `GET /api/players`, so `/roster` drops a request; zero-minute seasons are never chosen | ✓ Good — v6.0 (ROST-25, D-127-01..06) |
| Tear Railway down **by runbook, not script** | The operator has no Railway CLI; a dashboard delete that asks for the project name plus one `gh secret delete` is the whole teardown. Repo artifacts stay, marked paused, so a restart is a revert | ✓ Good — v6.0 (OPS-22, amended at discuss) |
| **Lock** squad size once a tournament has matches rather than re-derive formations | A 409 plus a disabled Edit field closes the v5.9 cache window and leftover-formation residuals with no migration | ✓ Good — v6.0 (MATCH-16, D-126-04..06) |
| **Measure, fix, then gate**: baseline scan first, upgrades second, the deploy gate last | A gate added to a dirty tree would have blocked the first deploy; added after both stacks were clean, its first real run passed | ✓ Good — v6.1 (SEC-01, SEC-02) |
| Scan threshold **HIGH/CRITICAL with a fix available**, triage not-affected into `.trivyignore.yaml` with a reason | Unfixed findings cannot be acted on and would red every deploy; LOW/MEDIUM noise is not worth a gate for a one-manager app | ✓ Good — v6.1 (SEC-02); four verdict edges rest on trivy semantics, operator-accepted |
| Trivy as a **pinned, sha256-checked binary in one script**, no third-party Action, no retry | One command runs identically in CI and at the close; a retry would mask a real finding behind a re-run | ✓ Good — v6.1 (SEC-02, SEC-03) |
| Upgrade **within current majors** (Spring Boot 3.5.x, not 4.0; no npm major) unless a CVE forces one | Clears the fixable findings without a migration project; the two remaining spring-webmvc CRITICALs only affect Spring Framework 7 | ✓ Good — v6.1 (DEP-01..03) |
| SEED-001: **NO-GO on a history scrub**; going public is fine with seven recorded preconditions | A rewrite is irreversible and the 13 identifiers are not secrets; assessment only, no rewrite | ✓ Good — v6.1 (SEC-04) |
| Calibration rule 2 split: the round limit bounds **new guards**; **found defects are fixed by default** | Carrying WR/IN findings forward kept growing the residual list; the split emptied it within one milestone | ✓ Good — v6.1 (DOC-32) |
| **Counts only, never values**: measurement, value gate and expressions lists live in untracked `local/` | Any tracked record of the values would re-leak what the scrub removes; labels and counts are enough to prove 0 | ✓ Good — v6.2 (PRIV-02, D-11) |
| **Scrub HEAD as ordinary commits before rewriting history** | Kept the test gates meaningful (baseline equal line for line) and reduced the rewrite to making history match an already-green HEAD | ✓ Good — v6.2 (PRIV-01) |
| Rewrite **10 GCP values, keep 3** generic repo-derived names (`SQL_INSTANCE`, `WIF_POOL`, `WIF_PROVIDER`) | They identify nothing once project id and number are gone, and the live deploy path uses them | ✓ Good — v6.2 (SEC-05, D-135-01) |
| **One approved force-push**, then file a GitHub Support purge and don't wait for it | Old SHAs stayed fetchable after the push (105 of 107 sampled); recording that as a make-public precondition beat blocking the milestone on Support | ✓ Good — v6.2 (OPS-25, OPS-28); GitHub Support confirmed the purge 2026-12-17, Phase 150's sweep read 0 of 3,600 fetchable, public since 2026-12-24 (Phase 153) |
| Extend Top Performers by **widening `RANK_ORDINALS` to five**, places 4–5 styled like 1–3 | The tie and "+N more" rules were already per place, so one array change plus restated tests delivered both cards; no UI-SPEC needed | ✓ Good — v6.3 (STAT-22..24, D-137-01/02) |
| Below `md`, the import name-matching step is a **card per CSV row**; long names wrap, never ellipsis | A table cannot fit three controls at 360px without horizontal scroll; the card reuses the same `PlayerSelect` | ✓ Good — v6.3 (IMPT-22, D-138-01..04) |
| License is **MIT**, declared in four places, `"private": true` kept | Simplest permissive license for a personal app; visibility stays a separate, purge-gated decision | ✓ Good — v6.3 (LIC-01..02, D-139-01..04) |
| Stale archived reports are **re-verified against today's code**, never just re-fingerprinted | A digest regenerated without a check would launder real regressions into `passed` | ✓ Good — v6.3 (VER-01, D-140-01..04) |
| Postgres 16 → 18: **NO-GO**, revisit on a dated or support trigger | Nothing the app needs today outweighs downtime and a six-place coordinated change; 16 is supported on Cloud SQL until 2029 | — Pending — v6.3 (OPS-29); revisit by 2028-03-01 |
| The phone sort control and the desktop headers share **one `SortingState`**, and the sort is never empty | A second copy synced on resize could drift; with one state, crossing `md` cannot change the order, and disabling sort removal removes the unsorted case on both views | ✓ Good — v6.4 (STAT-25..27, D-141-01/02) |
| Tournament leaderboard: manager reads **`/api/stats` scoped by `tournamentIds`**, token holder reads a **four-field token endpoint**; the client keeps the only ranking | Reuses the existing aggregate query on both sides, so deactivated scorers count with no query change; server-side top-5 would have duplicated `rankPlayers` | ✓ Good — v6.4 (TOUR-09, VIEW-20, D-142-08/09/11) |
| Top Performers sits **last** on the tournament page in both formats and both modes | Keeps every existing section's order; amended the roadmap's "above the matches list" at discuss | ✓ Good — v6.4 (TOUR-07, VIEW-19, D-142-01/02) |
| Token tournament scope: **one exists check over the list query's `match_squads` join**, run before any format check, answering the unknown-id 404 for "not yours" too | One rule for list and detail cannot disagree, and an identical 404 checked first gives no existence oracle; reverses 93-02 D-08 and 142 D-10 | ✓ Good — v6.5 (VIEW-21, D-144-01/02) |
| The `/stats` sort is **owned by `StatsPage`**, the always-mounted parent; a missing column is reset at render and cleared in an effect | The table unmounts on an empty selection, so state kept there was lost; deriving at render means no frame shows a missing column | ✓ Good — v6.5 (STAT-28, D-143-01/02) |
| Toggle **name = visible text**, card and rank context as `aria-describedby` | A name that only *starts* with the visible text (143-02) still failed macOS Voice Control in UAT; supersedes D-143-04/05 for the name | ✓ Good — v6.5 (STAT-29, G-143-2) |
| POM metadata is **url, scm and one developer with id and name only** | Credits the project without publishing an email or roles; no `inherit.append.path` tricks | ✓ Good — v6.5 (LIC-4, D-144-04..07) |
| Postgres client major is **written once** (`PG_EXPECTED_MAJOR=16` in `scripts/lib/pg-major.sh`); the client check is exact, the dump check refuses only a newer major | One value for the importers, CI and the test preflight, so the 18 revisit edits one line; a 15 dump still loads into 16 | ✓ Good — v6.5 (OPS-30, TEST-29, TEST-30, D-145-01/03) |
| Maven is pinned by a **script-only wrapper with `distributionSha256Sum`**; JDK/JRE base tags stay floating | One Maven for local, CI and the image, verified by hash; floating bases keep Alpine fixes flowing, with the security scan catching lag | ✓ Good — v6.6 (BLD-01..03, D-146-01..05) |
| Config binds through **one record per concern, next to its consumer**; required values fail startup by key name only | A missing secret fails loudly at boot without printing its value; viewer stays optional with unchanged semantics | ✓ Good — v6.6 (CONF-04..07, D-147-01/02/04) |
| Stale-cache fixes use **documented query-key prefix roots** invalidated from every writer | A write-to-reader matrix closed the whole class in one gap round; one root per reader family keeps new hooks easy to wire | ✓ Good — v6.6 (CONF-04 UAT, 147-03..05) |
| **Measure first, then change**: prod count before deleting the lazy-init branch, Hibernate statistics before fixing the N+1; numbers recorded, no permanent count assertion | The measurement decides the fix; a statement-count test would be a guard bigger than what it guards (rule 3) | ✓ Good — v6.6 (BE-01, PERF-01, D-148-01/09/12) |
| Tap area grows by **vertical padding cancelled by a negative margin**, to the 24px WCAG 2.5.8 floor | Pixel-identical card layout and an unchanged name; 44px would overlap neighbouring rows | ✓ Good — v6.6 (A11Y-02, D-149-01..03) |
| Exposure evidence is **counts and labels only**; values, ids and hit rows stay in untracked `local/` | The records themselves were about to go public, so they must not carry what they measure | ✓ Good — v7.0 (PUB-01..03, Phase 150/153) |
| Branding values are **repository secrets, not variables**, and CI **masks the Cloud Run hosts** before any step prints them | Variables print in clear in run logs, which became public with the repository | ✓ Good — v7.0 (PUB-02, Phase 150) |
| IN-03 closed by a **fail-closed script step** in `test-backend`, not a wider guard | Outside contributors made it an accident class again, so rule 1 no longer screens it out; Phase 155 closed the `--define` and split `-D` spellings and the failure-hiding flags (R-151-01, R-151-02) in one approved round, and any later spelling is accepted | ✓ Good — v7.0 (TEST-31), v7.1 (TEST-32) |
| Vulnerability reports go through **GitHub private vulnerability reporting**, with no email published | One maintainer; the route is built into the platform and the Security tab | ✓ Good — v7.0 (SEC-06, OPS-34) |
| The flip runs **once, by the operator, at a one-screen checklist**, after **every pre-flip workflow run is deleted** | Irreversible exposure needs an explicit yes on current evidence; old run logs predate the masking | ✓ Good — v7.0 (PUB-04, D-01..03) |
| A **`main` ruleset with an empty bypass list**, evidenced by read-back, not a scratch-branch test | Binds the owner too, so a rewrite has to disable it on purpose; a test push would itself be the risky act | ✓ Good — v7.0 (OPS-33, D-12) |
| Failed logins are limited **per client address only**, with no username or global limit | A username or global limit would let a stranger lock the manager out; guesses spread over many addresses are left to the long password (SEC-09) | ✓ Good — v7.1 (SEC-07, Phase 154 D-01/D-04); confirmed live in Phase 156 |
| The Maven Central download in every backend image build is **accepted for good** | The same image build fetches every dependency from Central, so removing the Maven download would not let a deploy survive an outage | ✓ Good — v7.1 (DOC-40, Phase 155) |
| A login **renews an existing session id** with `changeSessionId()` in the controller; `SecurityConfig` stays unchanged | A session id held before login is worth nothing after it; the smallest change that proves it, and `maximumSessions(1)` stays unenforced as before | ✓ Good — v7.1 (SEC-08, Phase 154) |
| Both live passwords were **rotated before the deploy**, not after, and the runbook enters secrets through a hidden prompt | The workflow reads the latest secret version, so one deploy picks up the code and the passwords; a secret typed inside a command stays in shell history | ✓ Good — v7.1 (SEC-09, Phase 156) |

## Current State: v7.1 complete (shipped 2026-12-29)

**156 phases complete across v0.1–v7.1.**

- v7.1 (Phases 154–156): failed logins are throttled per address and a login renews the session id, the
  `backend/.mvn/` check catches the split and failure-hiding flags, both Dockerfiles' CVE comments are
  current, and the first public deploy is live with a clean log, 7-day log retention, secret scanning,
  rotated passwords and checked player links, cookie and CORS. SEC-07, SEC-08, SEC-09, SEC-10, SEC-11,
  OPS-36, OPS-37, OPS-38, TEST-32, DOC-39, DOC-40
- **Security posture at close:** trivy 0.76.1, DB 2026-12-30 — 0 fixable HIGH/CRITICAL; 6 accepted not-affected (.trivyignore.yaml); 1 unfixed HIGH/CRITICAL (PASSED on the first close scan. Entries re-reviewed: the five Spring entries matched live findings whose only OSS fix is Spring Framework 7 / Boot 4, `backend/src` still uses none of the APIs they name, and all five stay; CVE-2023-54404 matched nothing on this DB and the nested dev-only zod 3.25.76 is still in the lockfile, so it stays)
- **The closeout was verified**: nothing newly acknowledged; 3 todos acknowledged at earlier closes are
  still suppressed. No tech debt and no named residuals carried.

### Previous state: v7.0 complete (shipped 2026-12-25)

**153 phases complete across v0.1–v7.0.**

- v7.0 (Phases 150–153): the repository is public after a 0-of-3,600 commit sweep and a dispositioned
  exposure review, branding moved to secrets with Cloud Run hosts masked, a skip-flag check guards
  `backend/.mvn/`, `SECURITY.md` and an outsider-ready README shipped, and the public-only settings are
  set and read back. PUB-01, PUB-02, PUB-03, PUB-04, OPS-32, OPS-33, OPS-34, OPS-35, SEC-06, DOC-37,
  DOC-38, TEST-31
- **Security posture at close:** trivy 0.76.1, DB 2026-12-25 — 0 fixable HIGH/CRITICAL; 6 accepted not-affected (.trivyignore.yaml); 1 unfixed HIGH/CRITICAL (the first close scan could not run: a transient Docker 500 pulling the buildkit image; the second was FOUND: spring-beans 6.2.19 CVE-2026-59282 and spring-webmvc 6.2.19 CVE-2026-59313, both fixed only in Spring Framework 7.0.9 / Boot 4, triaged not-affected in quick task 261224-jo5 because no handler binds a command object and no functional or SSE endpoint exists; then PASSED. Entries re-reviewed: the five Spring entries matched live findings whose only OSS fix is Boot 4, and stay; CVE-2023-54404 matched nothing on this DB and the nested dev-only zod 3.25.76 is still in the lockfile, so it stays; the sqlite-libs CVE-2026-119586 entry lapsed as planned, because the image now ships 3.54.1-r1, and was removed)
- **The closeout was an override**: 3 pending todos newly acknowledged, 2 carried forward. Named
  residuals carried: R-151-01, R-151-02, the Maven-from-Central fetch, and the `bab25d2a` CI open point.
  Since then, R-151-01 and R-151-02 were closed in v7.1 Phase 155 (TEST-32), and the
  Maven-from-Central fetch was accepted for good in Phase 155 (DOC-40). The `bab25d2a` CI open point
  was closed by Phase 156's run: `test-backend` is green on a commit that contains it.

### Previous state: v6.6 complete (shipped 2026-12-16)

**149 phases complete across v0.1–v6.6.**

- v6.6 (Phases 146–149): a committed `./mvnw` pins Maven 3.9.16 everywhere, backend config binds
  through `@ConfigurationProperties` records with no `@Value` left, reads run in read-only service
  transactions, the player-view match history loads events in one query, stale-cache invalidation is
  wired from every writer, and the "+N more" toggle has a 24px tap box. BLD-01, BLD-02, BLD-03,
  DOC-36, CONF-04, CONF-05, CONF-06, CONF-07, BE-01, BE-02, PERF-01, A11Y-02
- **Security posture at close:** trivy 0.76.1, DB 2026-12-17 — 0 fixable HIGH/CRITICAL; 4 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL (the first close scan was FOUND: vite 7.3.7 and sqlite-libs 3.54.1-r0, fixed and triaged in quick task 261216-vov)
- **The closeout was verified**: nothing newly acknowledged; 3 todos acknowledged at earlier closes
  are still suppressed. Named residual carried: IN-03.

### Previous state: v6.5 complete (shipped 2026-11-29)

**145 phases complete across v0.1–v6.5.**

- v6.5 (Phases 143–145): the `/stats` sort survives an emptied selection, the "+N more" toggle is
  named by its visible text, token tournament reads are scoped to the player's own tournaments,
  `backend/pom.xml` credits this project, and the importers, CI and the migration test all refuse a
  Postgres major other than the one in `scripts/lib/pg-major.sh`. STAT-28, STAT-29, VIEW-21, LIC-4,
  OPS-30, OPS-31, DOC-35, TEST-29, TEST-30
- **Security posture at close:** trivy 0.76.1, DB 2026-11-29 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL
- **The closeout was verified**: nothing newly acknowledged; 3 todos acknowledged at earlier closes
  are still suppressed. Named residual carried: R-143-01.

### Previous state: v6.4 complete (shipped 2026-11-24)

**142 phases complete across v0.1–v6.4.**

- v6.4 (Phases 141–142): the `/stats` player cards sort on a phone through a "Sort by" select and a
  direction button sharing the desktop table's sort; each tournament page ends with its own Top
  Scorers and Top Assisters for managers and, through a new four-field token endpoint, for token
  holders. STAT-25..27, TOUR-07..09, VIEW-19, VIEW-20
- **Security posture at close:** trivy 0.76.1, DB 2026-11-24 — 0 fixable HIGH/CRITICAL; 3 accepted
  not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL
- **The closeout was verified**: nothing newly acknowledged; 3 todos acknowledged at earlier closes
  are still suppressed.

### Previous state: v6.3 complete (shipped 2026-11-21)

**140 phases complete across v0.1–v6.3.**

- v6.3 (Phases 137–140): Top Scorers and Top Assisters list five places; the CSV import dialog and
  `/import` history table fit 390px and 360px; MIT license declared in four places with an
  asset-rights record; five stale archived reports re-verified; Postgres 18 assessed, NO-GO.
  STAT-22..24, IMPT-22, IMPT-23, LIC-01..03, VER-01, OPS-29
- **Security posture at close:** trivy 0.76.1, DB 2026-11-20 — 0 fixable HIGH/CRITICAL; 3 accepted
  not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL (libxml2 CVE-2026-86144 in the frontend
  image fixed at the close)
- **The closeout was override**: 1 item newly acknowledged (the Postgres 18 revisit trigger); 2
  items acknowledged at earlier closes are still suppressed.

### Previous state: v6.2 complete (shipped 2026-11-15)

**136 phases complete across v0.1–v6.2.**

- v6.2 (Phases 134–136): real player names, team forms and 10 GCP identity values removed from HEAD
  and from every blob and commit message by a `git filter-repo` rewrite, published by one approved
  force-push and a green Cloud Run deploy; every local old copy removed; GitHub-side exposure
  recorded (purge pending). Pre-rewrite SHAs no longer resolve. PRIV-01..03, SEC-05, DOC-33, DOC-34,
  OPS-24..28
- **Security posture at close:** trivy 0.76.1, DB 2026-11-15 — 0 fixable HIGH/CRITICAL; 3 accepted not-affected (.trivyignore.yaml); 0 unfixed HIGH/CRITICAL
- **The closeout was override**: 4 later-milestone todos newly acknowledged; 1 item acknowledged at
  an earlier close is still suppressed.

### Previous state: v6.1 complete (shipped 2026-11-01)

**133 phases complete across v0.1–v6.1.**

- v6.1 (Phases 129–133): trivy baseline and triage, backend on Spring Boot 3.5.16 and frontend
  current within its majors (no fixable HIGH/CRITICAL left untriaged), a `security-scan` job gating
  every deploy plus a close-time posture scan, SEED-001 NO-GO written, and the carried-forward
  residual list emptied. Frontend suite: **673 tests**; ten ITs under `mvn -B verify`. SEC-01..04,
  DEP-01..03, DOC-31, DOC-32, DEBT-01
- **Security posture at close:** trivy 0.76.1, DB 2026-11-01 — 0 fixable HIGH/CRITICAL;
  3 accepted not-affected; 0 unfixed HIGH/CRITICAL
- **The closeout was verified**: nothing newly acknowledged; 2 items acknowledged at earlier closes
  are still suppressed.

### Previous state: v6.0 complete (shipped 2026-10-23)

**128 phases complete across v0.1–v6.0.**

- v6.0 (Phases 123–128): preferred positions removed and `player_positions` dropped (V18),
  `/roster` rebuilt around last-season actual positions with activity columns and labeled actions,
  Railway torn down and documented as paused, and the v5.9/v5.10/v6.0 residuals closed. Frontend
  suite: **673 tests**; backend `mvn -B test` 201 tests green, and ten ITs under `mvn -B verify`.
  POS-12..14, ROST-19..25, OPS-21..23, IMPT-21, TEST-27, TEST-28, CARD-27, MATCH-16, DOC-29, DOC-30
- **The closeout was override**, caused only by the dated Railway billing check (1 newly
  acknowledged); 2 items acknowledged at earlier closes are still suppressed.

### Previous state: v5.10 complete (shipped 2026-10-16)

**122 phases complete across v0.1–v5.10.**

- v5.10 (Phases 120–122): a 9v9 SubTime CSV confirmed into a 7v7 tournament is refused before any
  write, the trading card shows at most 6 position badges on one row, and
  `docs/POSITION-MAPPING.md` documents every SubTime column's stored position per format and
  formation. Frontend suite: **627 tests** in 48 files; backend `mvn -B test` 201 tests green.
  IMPT-19, IMPT-20, CARD-25, CARD-26, DOC-27, DOC-28
- **The closeout was verified**: audit-open was clear and all three phases read `passed`. 2 items
  acknowledged at earlier closes are still suppressed.

### Previous state: v5.9 complete (shipped 2026-10-09)

**119 phases complete across v0.1–v5.9.**

- v5.9 (Phases 116–119): match history and imports use the roles the team plays (V16), a 9v9
  import stores its formation and translates per it (V17), gsd-core is 1.16.0 with CLAUDE.md
  re-verified, and four v5.6–v5.8 residuals are closed. Frontend suite: **616 tests**; backend
  `mvn -B verify` green. POS-09..11, IMPT-15..18, TOOL-03, TOOL-04, DOC-25, OPS-20, DOC-26,
  ROST-17, ROST-18
- **The closeout was verified**: audit-open was clear (after two archived status synonyms were
  normalized) and all four phases read `passed`. 2 items acknowledged at earlier closes are still
  suppressed.

### Previous state: v5.8 complete (shipped 2026-10-04)

**115 phases complete across v0.1–v5.8.**

- v5.8 (Phases 114–115): a rebuilt GCP project comes up with Cloud SQL daily backups on, every
  frontend test file is type-checked by `tsc -b`, and CI's Type-check is proven on a cold runner.
  Frontend suite: **590 tests** in 46 files. OPS-19, DOC-24, TEST-24 to TEST-26
- **The closeout was verified**: audit-open was clear, both phases read `passed`. 2 items
  acknowledged at earlier closes are still suppressed.

### Previous state: v5.7 complete (shipped 2026-10-02)

**113 phases complete across v0.1–v5.7.**

- v5.7 (Phases 112–113): the roster avatar links to the player page, README and CLAUDE.md match the
  product again with synthetic screenshots, and CI's frontend type-check checks the app for the
  first time (`tsc -b`). Frontend suite: **590 tests**. ROST-13 to ROST-16, DOC-19 to DOC-23
- **The closeout was override**, because of one acknowledged todo (test files are never
  type-checked). Phase 113 was re-verified after the debt paydown. 2 items acknowledged at earlier
  closes are still suppressed.

### Previous state: v5.6 complete (shipped 2026-09-30)

**111 phases complete across v0.1–v5.6.**

- v5.6 (Phases 110–111): the player-page filter row stacks at narrow widths, the pitch card sizes
  relative to itself at every width on both pages, and Copy in the Get Link dialog confirms success
  or failure inline. Frontend suite: **584 tests**. VIEW-16 to VIEW-18, SHARE-03
- **The closeout was verified.** The one open item (the G-111-4 debug session) was resolved, not
  acknowledged. 2 items acknowledged at earlier closes are still suppressed.

### Previous state: v5.5 complete (shipped 2026-09-27)

**109 phases complete across v0.1–v5.5.**

- v5.5 (Phases 108–109): the token view has a real player heading and a header that fits at
  phone widths. Every player page has a Stats / Card / Pitch toggle driven by one shared filter.
  Frontend suite: **563 tests**. VIEW-10 to VIEW-15
- **The closeout was override**, because of one acknowledged pre-existing todo (the dropdown crop
  below 360px). 2 items acknowledged at earlier closes are still suppressed.

### Previous state: v5.4 complete (shipped 2026-09-26)

**107 phases complete across v0.1–v5.4.**

- v5.4 (Phases 105–107): the podium toggles and the substitutions toggle are now usable with a
  screen reader. The timeline's message logic is one sub-component. CLAUDE.md's gsd-core notes are
  re-probed against the installed 1.14.0 tree. Frontend suite: **44 files / 528 tests**.
  STAT-20/21, TEST-23, MATCH-13/14/15, DOC-18
- **The closeout was verified.** The two pre-close residual todos were fixed rather than
  acknowledged. 2 items acknowledged at earlier closes are still suppressed.

### Previous state: v5.3 complete (shipped 2026-09-24)

**104 phases complete across v0.1–v5.3.**

- v5.3 (Phases 102–104): `/stats`'s Top Scorer/Top Assister cards are a three-place leaderboard,
  capped at three names per rank with "+N more". The match events timeline has a per-view "Show
  substitutions" toggle. Stats-filter seeding across `/cards`, the trading card and `/stats` runs
  through one `useStatsFilterDefaults` hook, which fixed the cached-player-switch defect. The
  PlayerForm dialog observation was closed by diagnosis. Frontend suite at the Phase 104 close:
  **44 files / 523 tests**. STAT-18/19, CARD-23/24, MATCH-12, ROST-12
- **Closeout was `override_closeout` only because of six acknowledged info-level residuals.**
  Verification freshness was clean for the first time since v4.4, after the REQUIREMENTS.md
  `covered_files` cause was found and fixed at this close (see Key Decisions).

### Previous state: v5.2 complete (shipped 2026-09-22)

**101 phases complete across v0.1–v5.2.**

- v5.2 (Phases 100–101): the three-way stats filter reads and defaults identically on `/cards`, the
  trading card (token *and* manager-session) and `/stats` — By Tournament / By Season / All Time,
  opening on By Tournament with the active tournament preselected, order sourced from one shared
  `STATS_FILTER_OPTIONS` module. Deactivated players pin below active ones on `/roster` under every
  sort state, via a hidden `active` grouping column. The Nyquist traceability ledger carried since
  v4.2 is closed across all ten phases, its single flag recorded as a named residual. `SEED-002` is
  archived and the archive policy now distinguishes dormant from resolved seeds. Frontend suite at
  close: **43 files / 480 tests**, lint and `tsc -b && vite build` clean. CARD-21/22, ROST-11,
  TEST-22, DOC-17
- **The milestone audit was the only layer that could see Phase 100's gaps.** It closed with no
  `SECURITY.md`, no `VALIDATION.md`, and a `VERIFICATION.md` measured against a tree commit
  `cf2c6623` had already replaced — while STATE.md's "two open items before close" named two items
  that were *both about Phase 101*. Phase 100's identical pair was tracked nowhere. All three were
  retroactive coverage gaps, closed in place with no closure phase and no new requirement. Worth
  expecting: the phase that ships the frontend code is the one whose coverage artifacts go missing.
- **A requirement's stated order was itself the defect.** CARD-21/CARD-22 were scoped By-Season-first
  and shipped By-Tournament-first. Corrected in writing as D-100-10 with a REQUIREMENTS footnote —
  the third consecutive milestone where an outcome-shaped criterion made an in-flight correction
  cheap rather than a silent reinterpretation.
- **A grouped sort needs a real column, not a synthetic key.** TanStack v8 drops a `SortingState`
  entry whose id matches no column def, silently. The mechanism was confirmed from the source before
  planning rather than discovered during implementation — the reason ROST-11 took two tasks.
- **Closeout was `override_closeout` for a diagnosed, benign reason — again.** Phase 101 read
  `verification: stale` at close. The cause was established exactly: the only commit since its digest
  refresh touched one file, `.planning/v5.2-MILESTONE-AUDIT.md`, which sits in its `covered_files`.
  Zero source files, zero phase artifacts. Re-verifying was declined for the same structural reason
  as v5.1's close — `covered_files` also lists STATE.md, ROADMAP.md, REQUIREMENTS.md and
  MILESTONES.md, every one of which this close rewrites, so freshness cannot survive it.

### Previous state: v5.1 complete (shipped 2026-09-19)

**99 phases complete across v0.1–v5.1.**

- v5.1 (Phases 96–99): the position vocabulary fits the team's 9v9 reality and reads in one
  pitch-faithful order everywhere. 16 codes (`LCM`/`RCM` added as advanced midfielders flanking
  CAM), permuted to `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` across
  both stacks and both drift guards, with the matrix column rank now *derived* from that list.
  SubTime imports translate `LF`/`RF` → `LCM`/`RCM` forward-only, and accept an OUT-only
  substitution line. The trading card's By Tournament filter is player-scoped for both auth modes.
  Phone pitch dots size in `cqw`, smallest label real-browser-measured at 7.23px. Both CSV fixtures
  are anonymized. Milestone audit **tech_debt, 0 blockers** — 8/8 requirements, 4/4 phases, 8/8
  integration paths, 4/4 E2E flows. POS-07/08, IMPT-13/14, CARD-20, STAT-17, ROST-10, TEST-21
- **The relative/absolute trap (STAT-17).** The `cqw` rewrite achieved exactly what it promised and
  still made the product worse at one of the two widths the requirement named. Relative goals are
  satisfiable while absolute ones regress; only the absolute figure in the criterion caught it.
- **A criterion can be unsatisfiable rather than unmet (ROST-10).** `hidden md:block` means the
  roster table does not exist at phone width, so "the header aligns on a phone" had no possible
  observation. Amended in writing at ≥768px, verified at 0px delta — not reinterpreted quietly.
- **Superseding a locked decision is fine when the new one is derived.** D-96-07 was superseded by
  D-99-01, recorded as an append-only pointer in `96-CONTEXT.md` with the original text intact,
  because the replacement order was reproducible from pitch geometry rather than preferred.
- **Closeout was `override_closeout` for a diagnosed, benign reason.** All four phases read
  `verification: stale` at close. Cause identified, not re-stamped: every phase's `covered_files`
  includes `.planning/REQUIREMENTS.md`, which every phase close edits. Re-verifying was declined
  deliberately — the archive step moves each phase's own PLAN/SUMMARY out from under its digest, so
  freshness cannot survive the close. Verified against v5.0's archived phases, whose covered paths
  all read DEAD today despite having been re-verified at their own close.

<details>
<summary>Historical: state at the v5.0 close (2026-09-14)</summary>

### Previous state: v5.0 complete (shipped 2026-09-14)

**95 phases complete across v0.1–v5.0.**

- v5.0 (Phases 92–95): the app has its first player-facing manager surface. A token holder browses tournaments — list, detail, standings, matches, bracket — read-only, with no path to match detail; the tournaments list is deliberately scoped to tournaments the player actually played in, reversing the global list the endpoint originally shipped. The Stats page opens on a manager-flagged active tournament (V15 partial unique index enforcing at-most-one), and its season list reads from `tournaments.season` rather than import history. `/matches` gained Season × Tournament multi-selects AND'd together with a filtered-to-zero empty state. `failsafe-binding.test.sh` shed 85 lines with every verdict function byte-identical. Milestone audit **passed** — 9/9 requirements, 4/4 phases, 9/9 integration seams, 4/4 E2E flows, 0 blockers. TOUR-06, STAT-15–16, UX-14–15, VIEW-07–09, TEST-20
- **The `truncate`-on-a-flex-container trap fired a third time in a new shape.** Not as a layout bug this time but as a *semantics* bug: Phase 93 reversed `/api/player/{token}/tournaments` from global to player-scoped, and the reversal silently changed an unrelated consumer (`PlayerTradingCard`) that an earlier phase had built against the old contract. The lesson generalizes — when a phase reverses a contract, grep every consumer, not just the ones the phase claims. Caught by the milestone integration audit, not by any phase's own verification.
- **Phase 95 is the model for a paydown phase.** The goal had two halves that pull against each other — *smaller* is trivially achievable by deleting rules — so the verdict functions were proven byte-identical by diff against the pre-phase blob rather than asserted, and D-13 was discharged by a real `workflow_dispatch` CI run rather than a local simulation. No new guard was built and no corpus id added, per the calibration rules.
- **Three phases read `verification: stale` at close.** Not failures — fingerprint drift, because later in-milestone phases legitimately touched earlier phases' covered files. Each was diagnosed and re-verified with fresh evidence rather than re-stamped blind; every `VERIFICATION.md` now carries a "Fingerprint refresh" section saying why the digest moved. Worth expecting at every future close where phases share files.
- **Both Phase 94 review residuals were closed at the milestone close rather than carried.** IN-01 (a docstring false since 94-02) and IN-03 (untrimmed season bucketing, so `" 2025"` and `"2025"` split into two filter rows). IN-03's fix ships with a regression test proven non-vacuous by reverting the fix and watching it red — the discipline the `truncate` lesson demands.

</details>

<details>
<summary>Historical: state at the v4.4 close (2026-09-07)</summary>

### Current State: v4.4 complete (shipped 2026-09-07)

**91 phases complete across v0.1–v4.4.**

- v4.4 (Phases 88–91): the Stats page is a designed product surface, and the guard suite is portable and right-sized. Position minutes read as a heat matrix or pitch diagram behind a view toggle (own-minutes percentage, own-row-max colour, static defense→offense column order); Top Performers is a row of weighted stat cards; all three stats tables carry the roster treatment; `LWB`/`RWB` → `LW`/`RW` (V14). `require_parser()` probes capability instead of pinning a version banner; the bypass corpus asserts exact offender sets and shrank 48 → 26 ids; `scripts/__tests__/` is bounded per-suite with no global number. `.planning/` has a closed archive-policy classification table, executed. Milestone audit **passed** — 12/12 requirements, 4/4 phases, integration clean, 0 broken flows. **Nyquist: 4/4 phases have a VALIDATION.md**, three of them deliberately `nyquist_compliant: false` per the calibration rules. TEST-15–19, STAT-11–14, DOC-14–16
- **Phase 90 needed 4 gap-closure plans on top of its 4 planned ones**, all four gaps found by phone-width UAT in a real browser — group-coloured pitch bubbles, static column order, a readable `% + min` line, and a WCAG contrast failure on the *largest* dots (a player's primary position, 3.90:1 against a 4.5:1 bar). None were reachable from jsdom. The contrast fix also produced two wrong measurements before the right one; both are recorded in `90-08-SUMMARY.md` so the method is not repeated.
- **Phase 91's own subject bit it.** The phase that wrote the archive policy shipped a `doc-links.test.sh` citation that read 6/0 in the working tree and 5/1 in a clean checkout, past an executor verify *and* a code review — because `git rm` leaves the emptied directory on local disk. That suite gates `deploy` in both workflows. The close procedure now mandates a throwaway `git worktree add --detach` run, and this close followed it.
- **Two v4.3 ⚠️ Revisit decisions closed inside v4.4**: the bypass corpus's `offenders >= 1` driver and its 48-vs-26 over-enumeration. The Phase 88 residuals (R-88-01, the line-ceiling exceedance) were also handed forward and closed in Phase 89 — nothing from that chain carries into v4.5.

<details>
<summary>Current State: v4.3 complete (shipped 2026-08-31)</summary>

**87 phases complete across v0.1–v4.3.**

- v4.3 (Phases 84–87): the deploy gates now gate. Failsafe is bound so all seven `*IT.java` Testcontainers classes run under `mvn verify` and fail both workflows, with `failIfNoTests=true` making a zero-IT run fail loudly; every `*.test.sh` is wired into both workflows, executable, and self-checks its runtime assertion count; the two deploy paths cannot drift on backend origin or Cloud Run min-instances; the importers reject libpq connection-overriding query parameters before opening a connection; and three carried frontend defects are closed. Milestone audit **passed** — 12/12 requirements, 6/6 integration seams, 3/3 E2E flows, 0 orphans, verified by *running* all 12 suites. **Nyquist: 0 compliant, 1 deliberate partial (86), 3 without a VALIDATION.md.** TEST-07–14, OPS-17/18, RUN-06, UX-11/12/13
- Phase 84 alone took 17 plans and four adversarial rounds. Everything closed after round 2 required deliberately editing `backend/pom.xml` or a workflow file to defeat your own deploy gate — which is what produced CLAUDE.md's **test/guard calibration rules**: guard accidents and regressions, never owner sabotage; one gap-closure round per phase, then named residuals; a guard may not outgrow what it guards; threat registers scale to the app; don't build a checker for the checker. Those rules now override generic exhaustiveness instincts on this repo.
- Phase 87 shipped a **broken** UX-11 fix and the review caught it (CR-01): `truncate` is inert on shadcn's `<Badge>` because `badgeVariants` is `inline-flex`, making a bare text child an anonymous flex item. The plan had *explicitly prohibited* the working fix, reasoning from the tag (`<span>`, not `<button>`) instead of the computed `display`. Recorded in CLAUDE.md as a general rule: check computed `display` before bounding text on any element, and assert the **negative** in the test.

</details>

<details>
<summary>v4.2 complete (2026-08-22) — 83 phases across v0.1–v4.2</summary>

**83 phases complete across v0.1–v4.2.**

- v4.2 (Phases 78–83): the destructive-import guard now enforces at runtime rather than by regex, GCP identity is parameterized out of the deployment path, every script suite is CI-gated with a new backend-origin verification step, the backend is unblocked for Spring Boot 4, and the last ungated write surface is closed. Milestone audit **passed** — 14/14 requirements, 14/14 integration seams, 4/4 E2E flows, 0 blockers. **Nyquist: 1 compliant, 1 deliberate partial, 4 without a VALIDATION.md.** OPS-13–16, TEST-05/06, DOC-13, BACK-02/03, VIEW-06, UX-09/10, TOOL-01/02

- Phase 77 complete (v4.1): the type-to-confirm guard extracted to `scripts/lib/confirm-target.sh` and sourced by both importers — but only after a 77-assertion DB-free suite closed the `db-import-cloudsql.sh` coverage gap, written before the library existed. Behavior-identical proof: the Phase 74 integration suite passed **unmodified** at 67/0. A manual three-pass Cloud SQL run against a throwaway DB found a real defect (completion line named production, not the target). `[D-09]` structural assertions block re-inlining in CI; AR-01 records the accepted residual detection gap. TEST-04, OPS-10, OPS-11, OPS-12
- Phase 76 complete (v4.1): `MatchEventTimeline` makes match events read-first for every viewer — chronological, with the assists, subs-off, and own/opponent goals the old read-only table dropped, and a custom hand-drawn football SVG for goals after both lucide candidates were rejected at 18px. Managers toggle to the grid behind a dirty-discard confirm; the read-only branch is deleted (D-14). Mobile card-stack + the codebase's first sticky bottom action bar. No new endpoint or query key. MATCH-07–MATCH-11
- Phase 75 complete (v4.1): the roster table treatment rolled out to `/matches`, `/tournaments`, and tournament detail, sketch-gated — row tint resolved to Retuned Pass A, standings our-team row to tinted+bold. `BrandTable` + `PageShell` extracted from the shipped roster and consumed by all 7 manager pages; the last duplicate matches table deleted via cross-feature `<MatchTable>` reuse. Card-stacks below `md`. TBL-01–TBL-05
- All 3 v4.1 phases goal-verified (`passed`), UAT'd, threat-secured (`threats_open: 0`). Milestone audit **passed** — 14/14 requirements, 6/6 integration seams WIRED, 5/5 E2E flows, 0 orphans. **Nyquist: 1 of 3** — Phases 76 and 77 have no `*-VALIDATION.md`.

</details>

<details>
<summary>v4.0 complete (2026-07-26) — 74 phases across v0.1–v4.0</summary>

**74 phases complete across v0.1–v4.0.**

- Phase 74 complete (v4.0): `scripts/__tests__/db-migration.integration.test.sh` drives the real, unmodified `db-export-railway.sh` / `db-import-railway.sh` / `db-import-local.sh` end-to-end against an ephemeral `postgres:16` on port 55432 (Flyway-migrated via the `flyway/flyway` image), asserting real row/field data across data fidelity, idempotency, abort-before-`TRUNCATE` (proven by surviving rows), and cross-database portability — 67 assertions, every prompt fed via stdin. Wired into CI as a `test-scripts` job in both workflows. Scripts under test provably unmodified (empty `git log` over all five). TEST-02, TEST-03
- Phase 73 complete (v4.0): all four README screenshots recaptured against the shipped v4.0 UI using a committed guarded synthetic seed (`seed-demo.sql` + `seed-demo.sh`, fabricated 13-player "Riverbend FC"), **fixing a real PII leak of minors**; the sweep also caught and redacted a pre-existing leak across 7 planning docs. Includes an anonymous trading card. DOC-10, DOC-11, DOC-12
- Phase 72 complete (v4.0): new presentational `MatchScoreboard` (centered score, side-by-side names, home/away flip, in-scoreboard W/L/D badge, maroon top-stripe) replaces the in-body Result section; status **relocated not removed** to a read-only header pill, manager Select reduced to Scheduled/Completed with legacy-CANCELLED handling; Squad/Events/Stats untouched. MATCH-04, MATCH-05, MATCH-06
- Phase 71 complete (v4.0): `/roster` redesigned sketch-first behind a human-approved mockup gate — maroon-inverted header, platinum-ringed `player.id`-seeded avatars, icon-button row actions with separated destructive Delete, two distinct position columns, mobile card-stack below `md`; stays table-first and distinct from `/cards`. ROST-07, ROST-08, ROST-09
- Phase 70 complete (v4.0): position vocabulary expanded to **14 codes** and centralized to one source per side with independent drift guards on both; `tournaments.squad_size` added (V13, existing rows backfilled to 7); actual on-pitch role derived at read time from `player_match_position_minutes` by reusing `getPositionBreakdown` — no new endpoint. POS-01–POS-06
- All 5 v4.0 phases goal-verified (`status: passed`), UAT'd, threat-secured (`threats_open: 0`), and Nyquist-compliant. Milestone audit **passed** — 17/17 requirements (3-source), 8/8 integration seams WIRED, 4/4 E2E flows COMPLETE, 0 orphans.

</details>

<details>
<summary>v3.6 complete (2026-07-16) — 69 phases across v0.1–v3.6</summary>

**69 phases complete across v0.1–v3.6.**

- Phase 69 complete (v3.6): formally closed the two carried-forward Phase 58 null-date UAT items (Test 3 — `/matches` null rows sort last; Test 5 — detail pages tolerate a missing date) as test-covered — authoritative `69-DEBT-CLOSURE.md` cites `MatchTable.test.tsx:91` + the WR-01 guards in `MatchDetailPage.tsx`/`TournamentDetailPage.tsx`, backed by a fresh green suite run (19 files / 146 tests); 58-UAT.md/STATE/REQUIREMENTS updated; no product-code change. (DEBT-01)
- Phase 68 complete (v3.6): replaced the single stale `docs/images/futbold-arch.png` with a three-diagram set — `arch-logical` (platform-agnostic), `arch-gcp` (Cloud Run ×2, Cloud SQL, R2, Artifact Registry, Secret Manager, WIF), `arch-railway` (Railway services, Postgres, R2) — each an editable `.excalidraw` source + rendered PNG, embedded under the correct README headings; old asset `git rm`'d with no dangling references. Docs-only. (DIAG-01/02/03)
- Phase 67 complete (v3.6): added the reverse Cloud SQL → Railway data-copy direction — `db-export-cloudsql.sh` (proxy + `pg_dump --data-only`) + `db-import-railway.sh` (direct psql); `git-mv`'d `db-export.sh` → `db-export-railway.sh` (history preserved); both prod imports gated by a type-to-confirm guard (`TARGET_DB` derived from the connection URL) beyond y/N; `db-import-local.sh` unchanged; `DB-MIGRATION.md` bidirectionally restructured. Ops/shell; verified static-only. (OPS-09)
- Phase 66 complete (v3.6): renamed `.github/workflows/ci.yml` → `ci-railway.yml` (`name: Railway CI/CD`) via `git mv` and dropped its `on.push` trigger so it deploys `workflow_dispatch`-only — both platforms are now manual; README badge row + Deploy sections repositioned Cloud-Run-first with a "which platform / why" note; every stale `ci.yml`/auto-deploy reference destaled across README, docs, and CLAUDE.md. CI/docs-only. (CD-01/02/03)
- All 4 v3.6 phases goal-backward verified (`status: passed`); Phases 66 & 67 also UAT'd (3/3 each) + threat-secured (`threats_open: 0`). Milestone audit **passed** — 8/8 requirements, 4/4 cross-artifact integration links, 0 orphans; Nyquist N/A (no application code changed).

</details>

<details>
<summary>v3.5 complete (2026-07-12) — 65 phases across v0.1–v3.5</summary>

**65 phases complete across v0.1–v3.5.**

- Phase 65 complete (v3.5): measured the live always-warm (`min-instances=1`, Scenario D) cost over a deploy-free 2026-07-07→07-11 window — **~$0/mo (free-tier-absorbed; ~$2–3/mo steady-state floor)**; cost doc records the figure + explains prior botched attempts (CI deploys silently reset `min-instances` to 0). **Scope deviation:** user chose to keep the backend warm (reverses Phase 45 scale-to-zero, backend only) — `--min-instances=1` pinned in both deploy files; frontend stays scale-to-zero. Docs + deploy-config; UAT 3/3, threats_open 0, live-confirmed. (RUN-04)
- Phase 64 complete (v3.5): root README §"Deploy to GCP Cloud Run" links directly to `docs/CLOUD-RUN-SETUP.md` in a single hop (backend/README cited only for env vars). Docs-only. (DOC-09)
- Phase 63 complete (v3.5): LEAGUE tournament detail pages render the League Standings table above Matches (CUP order unchanged); empty-state copy simplified; RTL section-order regression test added. Frontend-only. (UX-08)
- All v3.5: Phases 63/64 goal-backward verified; Phase 65 UAT'd (3/3) + secured (0 open) + live-confirmed. Milestone audit tech_debt (ship-ready; accepted scope deviation).
- Phase 62 complete (v3.4): the Get Link dialog renders a fully client-side QR (`qrcode.react`, 180px, ECC-M, 4-module quiet zone) of the exact `/players/:id?token=` URL with a Download-QR PNG (`{slug}-qr.png`, SVG→canvas→PNG); token never leaves the browser. Frontend-only; new dep `qrcode.react`. UAT 4/4 (incl. physical scan), threats_open 0, UI audit 21/24. (SHARE-02)
- Phase 61 complete (v3.4): client-side `html-to-image` card export (card-only, `pixelRatio: 3`, `cacheBust: true`), shared `slugify`, adaptive mobile-share/desktop-download; scoped prod R2 CORS verified. Post-ship fix: exported PNG corners made transparent (drop opaque bg + strip drop shadow on the export clone). (SHARE-01)
- Phase 60 complete (v3.4): hierarchical `queryKeys` factory is the single source for all 22 cache-key paths, 28 parity tests, ESLint `no-restricted-syntax` guardrail banning raw array-literal keys. Frontend-only. (DX-01)
- Phase 59 complete (v3.4): `CsvParser` guard-then-parse + `parseIntOrThrow` closes every raw-500 path (score/sub/numeric-cell) → descriptive 400. Backend; no new tables (still V12). (IMPT-11, IMPT-12)
- All 4 v3.4 phases goal-backward verified; milestone audit passed (5/5 requirements, 5/5 integration, 3/3 E2E flows).
- Phase 58 complete (v3.3): shared `SortableHeader` (button-in-th + `aria-sort`) wired into MatchTable, TournamentTable, PlayerTable, and (gap-closure) AggregateStatsTable — sortable headers are Tab-focusable and Enter/Space-operable with screen-reader-announced sort state; null/missing-date rows sort deterministically last on /matches and /tournaments via `sortUndefined` + `sortDescFirst: true`. Frontend-only; 93 tests green. (A11Y-01, SORT-01)
- Phase 57 complete (v3.3): player detail page defaults to Card view with an explicit labeled Stats/Card toggle; Match History moved to its own separate collapsible control (mobile auto-scroll + heading); `MatchHistoryTab` penalty scores now render via the shared `formatMatchScore` helper. Frontend-only. (UX-07, CUP-07)
- Phase 56 complete (v3.3): token-scoped `/api/player/{token}/seasons` + `/tournaments` endpoints (delegating to the manager `StatsService`/`TournamentService`, no duplicated logic) let token viewers use the card filters without a `/login` bounce; the frontend 401-redirect exemption was generalized to `/api/player/{token}/*`; invalid tokens show a distinct message. Backend + frontend; no new tables, no Flyway migration (still V12; next is V13). (AUTH-06, AUTH-07)
- All 3 v3.3 phases goal-backward verified and UAT'd; milestone audit passed (6/6).

<details>
<summary>v3.2 complete (2026-06-27) — 55 phases across v0.1–v3.2</summary>

**55 phases complete across v0.1–v3.2.**

- Phase 55 complete (v3.2): global 401 → `/login` auto-redirect — backend returns 401 (not 403) for unauthenticated requests via `HttpStatusEntryPoint`; `ApiError` carries the request URL; an exemption-aware `shouldRedirectOn401` is wired into both `QueryCache.onError` and `MutationCache.onError` (public token VIEW verbs, login path, and already-on-`/login` exempt; manager paths still redirect). Shared `formatMatchScore` helper gives `MatchTable` and `TournamentDetailPage` a single source of truth for `2 (4) : 2 (3)` penalty notation. Verified 4/4, human UAT 2/2, security 7/7. (AUTH-05, CUP-06)
- Phase 54 complete (v3.1): `docs/CLOUD-RUN-COST.md` reads in logical scenario order A → B → C → D (Scenario C/D section bodies swapped, scenario letters unchanged); the GCP Console "Enable warm" steps no longer reference a nonexistent "CPU allocation and pricing" group and instead note the "Startup CPU boost" checkbox as a cold-start accelerator (not a billing switch); the §8 flag block and Scenario B variant note are aligned to Scenario D semantics (`min-instances=1` with default `--cpu-throttling`, `--cpu-boost` retained). Documentation-only; deploy files unchanged. (COST-01, COST-02)
- Phase 52 complete: `/cards` renders the full active roster including zero-data players (distinct dimmed "No stats for this selection" empty-state cue keyed on `appearances === 0`, separate from a real 0); deactivated players excluded from the grid; manager-only "Deactivated" badge on the player detail/card (gated on `playerQuery.data.active`); direct `/players/:id` access for deactivated players via manager session and external token link, locked by `PlayerViewDeactivatedResolutionIT`. Backend by-id/token paths carry no active filter (D-05).
- Phase 51 complete: cup penalty shootouts — V12 penalty columns on matches + external_matches; penalty-aware result derivation; live-on-tie penalty entry with Zod validation; "2 (4) – 2 (3)" notation across match detail, table, player history, and the bracket with winner highlighting. **12 Flyway migrations applied (V1–V12); next migration is V13.**
- Phase 50 complete: read-only viewer role — optional env-var account with `ROLE_VIEWER`; writes blocked at the API (Spring Security → 403) and hidden in the UI via a single `useCanWrite()` gate; Import nav + `/import` route guarded; "Read-only" nav badge; role on `/api/auth/me`.
- All 3 v3.0 phases goal-backward verified, UAT-passed, and security-audited (`threats_open: 0`).

<details>
<summary>v2.9 complete (2026-06-19) — 49 phases across v0.1–v2.9</summary>

**49 phases complete across v0.1–v2.9.**

- Phase 49 complete: `/matches` (MatchTable) and `/tournaments` (TournamentTable) default to date-descending sort on first load, with clickable sort headers (cursor + ↑/↓ indicators, mirroring AggregateStatsTable); per-table unit tests added. Frontend-only.
- Phase 48 complete: local Postgres import path for Railway exports — new `scripts/db-import-local.sh` (no Cloud SQL proxy/ADC, `LOCAL_DATABASE_URL` defaulting to `postgresql://futbold:futbold@localhost:5432/futbold`, TRUNCATE-and-reload safety preserved verbatim); `scripts/db-import.sh` renamed to `scripts/db-import-cloudsql.sh`; `docs/DB-MIGRATION.md` rewritten to cover both Cloud SQL and local targets. There are now three ops scripts: `db-export.sh` (shared), `db-import-cloudsql.sh`, `db-import-local.sh`.
- Phase 47 complete: `docs/CLOUD-RUN-COST.md` gains Scenario D (warm-but-throttled `min-instances=1 --cpu-throttling`) + a live always-warm experiment appendix.
- Phase 46 complete: `docs/CLOUD-RUN-SETUP.md` (290-line standalone GCP runbook) — auth/config order, bootstrap, Cloud SQL DB/user via the real `gcloud sql databases create`/`users create` mechanism (corrected from the stale psql flow; user creation passes `--password` explicitly), `configure-docker`, Cloud SQL + manager password rotation runbooks, cost cross-link. `backend/README.md` GCP section reduced to a one-line pointer. Pure docs; no source/script changes.
- Phase 45 complete: `docs/CLOUD-RUN-COST.md` records the backend cost re-estimate (scale-to-zero ~$0/mo vs always-warm `min-instances=1` ~$44.71/mo, split by always-on CPU/memory vs request-based billing). Decision: KEEP `min-instances=0` — the ~$44.71/mo warm premium is ~4.5× the ~$10/mo acceptability bar; deploy scripts unchanged (verified no drift). Documents the exact flag swap to apply if revisited.
- Phase 43 complete: `scripts/csv-cleanup.sh` (Bash + awk/sed, 74 lines) strips trailing empty comma-fields and emits blank separator rows — fixes all three CsvParser failure points without modifying the parser. Dirty fixture at `scripts/__tests__/csv-cleanup-dirty.csv` proves all three patterns.
- Phase 42 complete: `scripts/db-export.sh` + `scripts/db-import.sh` deliver one-command Railway → Cloud SQL data migration; `docs/DB-MIGRATION.md` runbook covers prerequisites, env vars, and troubleshooting
- Developer onboarding docs complete: root README covers both Docker and non-Docker local dev paths; `frontend/README.md` has Railway + GCR env var tables; `backend/README.md` has unified env var table + GCP Cloud Run runbook
- `frontend/.env.example` is the single canonical onboarding template (VITE_API_URL, VITE_TEAM_NAME, VITE_TEAM_LOGO_URL, VITE_CARD_TEMPLATE_URL)
- PlayerTradingCard: dark maroon `#450a0a` + platinum `#b8b8c8` palette; 357×476px fixed; 3-layer absolute stack; VITE_CARD_TEMPLATE_URL background with maroon radial fallback; frosted stats panel (`backdrop-filter: blur(10px)` + `rgba(0,0,0,0.25)`); text-shadow on name and jersey number; no SVG wave; no yellow-gold
- App deployed to two production targets: Railway (primary, push-triggered CI/CD) and Google Cloud Run (alternative, `workflow_dispatch` CI/CD)
- Cloud Run: backend at `api.riverbendfc.futbold.example-project-000000.co`, frontend at `riverbendfc.futbold.example-project-000000.co` — both with GCP-managed TLS
- 9 GCP secrets in Secret Manager; Flyway V1–V11 applied to Cloud SQL (db-f1-micro, Postgres 16, `example-project-000000:us-central1:futbold-db`)
- Player photos persist via Cloudflare R2; local dev falls back to filesystem
- 11 Flyway migrations applied (V1–V11); next migration is V12

</details>

</details>

</details>

</details>

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase closes** — the transition workflow runs automatically after
`/gsd-verify-work` passes; there is no `/gsd-transition` command to invoke:

1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated **with phase reference**
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**Verify, don't assume — these four went wrong during v4.0 and were only caught at milestone close:**

- **Step 2 actually happened.** Phases 70 and 73 shipped without their Validated entries; only
  71 and 72 landed correctly. Left unfixed, the milestone audit's requirement cross-reference
  reports orphans. Grep for the phase number in `## Requirements → Validated` before moving on.
- **The ROADMAP checkbox is `[x]`, not just the Progress table row.** `gsd-sdk query phase.complete`
  returns `roadmap_updated: true` while updating only the table, leaving the phase checkbox
  unticked. Check both.
- **A `*-VALIDATION.md` exists for the phase.** v4.0 reached its milestone audit with 2 of 5 phases
  never Nyquist-audited, and **both** turned out to contain real gaps — including an untested
  destructive `TRUNCATE` script hidden behind a "docs phase" label. Run `/gsd-validate-phase {N}`
  as part of closure, not as something the milestone audit discovers late. A passing
  `/gsd-secure-phase` does **not** imply regression protection; the two gates ask different questions.
- **`requirements-completed:` is present in each SUMMARY's frontmatter.** Some plans write only
  `requirements:`, which the audit's cross-reference (source 5c) does not read.

**Two more from v4.1 — including one item above that did not stick:**

- **A `*-VERIFICATION.md` exists for the phase.** Phase 76 had UAT 12/12, `threats_open: 0`, and a
  21/24 UI review — three green artifacts — and still shipped with no verification pass. Nothing
  in the workflow surfaced the absence; the milestone audit found it, and the verifier then
  returned 5/5 with no defect. The four closure artifacts are independent: passing three proves
  nothing about the fourth. Run `ls .planning/phases/*/[0-9]*-VERIFICATION.md` at phase close.
- **The VALIDATION.md item above did not stick.** It was written after v4.0 shipped 2-of-5
  un-audited; v4.1 then shipped 2-of-3 un-audited (Phases 76, 77). Writing the intent into this
  checklist demonstrably did not change behavior twice running — if it matters, it needs to be a
  gate somewhere executable, not a reminder here.

**After each milestone** (via `/gsd-complete-milestone`):

1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context and `## Current State` with the shipped state; collapse the prior milestone into `<details>`
5. Add the milestone's decisions to Key Decisions **with outcomes** (✓ Good / ⚠️ Revisit / — Pending)
6. Append a `RETROSPECTIVE.md` section and extend the cross-milestone trends table
7. Confirm the archive is clean before it becomes immutable — dates match the local convention,
   no stray tags carried in, `## Backlog` preserved through the ROADMAP rewrite

---
*Last updated: 2026-09-22 after v5.2 milestone. Shipped and archived v5.2 Filter Defaults, Roster Ordering & Validation Backfill (Phases 100–101, 7 plans, 5/5 requirements; milestone audit **gaps_found — three blockers, all closed in place before the close**, then 5/5 requirements, 2/2 phases, 3/3 integration, 4/4 flows). Closeout was `override_closeout`: Phase 101 read `verification: stale` from a single planning-file edit inside its own `covered_files` (the audit's resolution note), with zero source files and zero phase artifacts touched — re-verification declined for the same structural reason as the v5.1 close, since `covered_files` also lists the four planning files this close rewrites. 3 items newly acknowledged (all pending todos, all `resolves_phase: null`); 2 carried forward. The milestone's lasting outputs beyond the requirements are the audit's own demonstration that a phase's coverage artifacts can go missing invisibly — Phase 100 shipped the frontend code and carried none of `SECURITY.md`/`VALIDATION.md`/a current `VERIFICATION.md`, while STATE.md's two named open items were both about the *other* phase — and a third consecutive instance of correcting a requirement in writing mid-phase (D-100-10) rather than reinterpreting it at verification time.*

*Previously: 2026-09-19 after v5.1 milestone. Shipped and archived v5.1 Positions, Import Fixes & Mobile Polish (Phases 96–99, 11 plans, 25 tasks, 8/8 requirements; milestone audit **tech_debt with 0 blockers** — 8/8 requirements, 4/4 phases, 8/8 integration paths, 4/4 E2E flows). Closeout was `override_closeout`: all four phases read `verification: stale`, diagnosed as shared-`covered_files` digest drift rather than unverified work, with re-verification declined because the archive step provably un-does it (checked against v5.0's archived phases). 0 items newly acknowledged; 2 carried forward. The milestone's lasting outputs beyond the requirements are two recorded traps — a relative improvement can regress the absolute bar (STAT-17 hit its `cqw` goal while dropping the smallest label to 5.11px), and a success criterion can be **unsatisfiable** rather than unmet (ROST-10's "on a phone" against a `hidden md:block` table).*

*Previously: 2026-09-07 after v4.4 milestone. Shipped and archived v4.4 Stats Product Pass & Guard Right-Sizing (Phases 88–91, 15 plans, 40 tasks, 12/12 requirements; milestone audit **passed** — 12/12 requirements, 4/4 phases, integration clean, 0 broken flows). Closeout `verified_closeout`: 0 newly acknowledged, 3 carried forward from the v4.3 close. All four phases have a VALIDATION.md — the first milestone where that is true — though three carry `nyquist_compliant: false` deliberately under the calibration rules. This close also archived `.planning/sketches/` for the first time, exercising the classification table Phase 91 wrote.*

*Previously: 2026-09-01. Started milestone v4.4 Stats Product Pass & Guard Right-Sizing. Two halves by explicit operator choice ("everything except the SEEDs"): the product work v4.3 deliberately held back — the Stats page, centred on rethinking the position/minutes visualization rather than rolling the table treatment onto it — and the four debt items carried out of the v4.3 close. The visualization requirement is deliberately outcome-shaped, with the form deferred to in-phase sketching; pitch diagram, stacked bars and a redesigned matrix go in as candidates, none pre-selected. Both debt todos carry sequencing constraints that are the point rather than incidental: the `yq` v5 escape hatch first because a dependency bump can take down both deploys, and the per-id expected-rule assertion before any corpus id is retired, so the reduction is measured rather than reasoned. SEED-001 and SEED-002 stay dormant. Phase numbering continues from 87.*

*Previously: 2026-08-31 after v4.3 milestone. Shipped and archived v4.3 Test Gate Integrity & Debt Paydown (Phases 84–87, 28 plans, 12/12 mapped requirements + 2 satisfied before start; milestone audit passed — 12/12 requirements via 3-source cross-reference, 6/6 integration seams WIRED, 3/3 E2E flows, 0 orphans, verified by running all 12 script suites rather than reading the docs). Closeout was override_closeout: 3 items acknowledged (2 pending todos, both `do_at: v4.4`, plus dormant SEED-002), 2 carried forward from the v4.2 close. The milestone's two lasting outputs beyond the requirements are CLAUDE.md's test/guard calibration rules — written after Phase 84 needed 17 plans and four adversarial rounds, everything past round 2 defending against owner sabotage — and the computed-`display` truncation rule, learned by shipping a broken UX-11 fix that a green test had asserted the wrong way round.*

*Previously: 2026-08-04. Started milestone v4.2 Debt Paydown, Ops Hardening & UX Fixes. Four tracks — import-guard hardening (all four degenerate-URL shapes plus AR-01 closure), cloud-identity de-hardcoding repo-wide, CI test-coverage completion plus `scripts/__tests__/` documentation, and a mixed backend-hygiene / frontend-UX / gsd-core-defect set. All seven pending todos in scope; two of them deliberately widened beyond their source todo. Phase numbering continues from 77.*

*Previously: 2026-08-03 after v4.1 milestone. Shipped and archived v4.1 Design Consistency, Match Events UX & Guard Extraction (Phases 75–77, 13 plans, 38 tasks, 14/14 requirements; milestone audit passed 14/14 requirements, 6/6 integration seams, 5/5 E2E flows, 0 orphans). Nyquist 1/3 — Phases 76 and 77 have no VALIDATION.md, the second milestone running where the "audit every phase at closure" decision did not stick. Phase 76 also shipped without a VERIFICATION.md; the audit caught it and the verifier returned 5/5 with no defect.*

*Previously: 2026-07-31 after Phase 75 (v4.1). Table design rollout complete — 5 plans, TBL-01..TBL-05, UAT 8/8, threats_open: 0, UI audit 18/24 (both actionable findings fixed), nyquist_compliant (206 → 230 tests).*

*Previously: 2026-07-26 after v4.0 milestone. Shipped and archived v4.0 Product Redesign — Roster, Positions & Match View (Phases 70–74, 18 plans, 17/17 requirements; milestone audit passed 17/17 requirements, 8/8 integration seams, 4/4 E2E flows, Nyquist-compliant 5/5).*
*2026-07-27: reworked the ## Evolution checklist — corrected a reference to a non-existent `/gsd-transition` command, and added the four maintenance checks v4.0 showed get silently skipped.*
*2026-07-27: started milestone v4.1 Design Consistency, Match Events UX & Guard Extraction. Three tracks — table design rollout (tournaments/matches/tournament-detail, sketch-gated), match events read-first timeline (sketch-gated), and the confirm-target guard extraction behind a coverage-gap-closing test. Phase numbering continues from 74.*
*2026-08-22 after v4.2 milestone. Shipped and archived v4.2 Debt Paydown, Ops Hardening & UX Fixes (Phases 78–83, 18 plans, 49 tasks, 14/14 requirements; milestone audit passed — 14/14 requirements, 14/14 integration seams, 4/4 E2E flows, 0 blockers). Closeout was override_closeout: 10 items acknowledged (9 backlog todos + SEED-001 dormant), 0 carried forward. Notably the close also resolved 13 inherited open artifacts from v0.1–v2.7 that gsd-core 1.11.0's widened audit-open surfaced for the first time — 7 UAT and 6 verification records, four of them re-tested live in the browser rather than deferred.*
*2026-09-07: started milestone v5.0 Player-Facing Views, Stats Defaults & Matches Rework. Six items across three tracks — Stats defaults (a manager-flagged active tournament, and a By Season default scoped as reproduce-then-fix because the existing sort already looks correct), a mobile match-breakdown overlay defect with two independent causes, and player-facing read-only access to `/tournaments` and `/tournaments/{id}`. SEED-002 promoted ahead of its own unfired trigger; failsafe-binding corpus paydown pulled in. Version is v5.0 rather than v4.5 by operator call — putting a manager surface in front of token users is a product-shape change. SEED-001 stays dormant. Phase numbering continues from 91.*
*2026-08-23: started milestone v4.3 Test Gate Integrity & Debt Paydown. Paydown-focused by explicit operator choice after weighing a return to product work. 12 items: 8 of the 9 pending todos (all but the gsd-core monitor), 3 promoted deferred candidates, and V-80-R1. UX-F1 converted to SEED-002 rather than scoped; stats-table work deliberately held for a later product milestone at wider scope. Phase numbering continues from 83.*

*2026-09-14 after v5.0 milestone. Shipped and archived v5.0 Player-Facing Views, Stats Defaults & Matches Rework (Phases 92–95, 16 plans, 9/9 requirements; milestone audit **passed** — 9/9 requirements, 4/4 phases, 9/9 integration seams, 4/4 E2E flows, 0 blockers). Closeout was verified_closeout: 0 newly acknowledged, 3 carried forward from a prior close. The first milestone to put a manager-built surface in front of token users. Two Phase 94 review residuals (IN-01, IN-03) were closed at the close rather than carried, and the integration audit surfaced one genuine cross-phase side effect no phase verification could see — Phase 93's endpoint reversal silently changing `PlayerTradingCard`'s filter options — filed for a product decision rather than drive-by-fixed. Phases 92–94 each needed a fingerprint re-verification at close; all three traced to later in-milestone phases touching shared files.*
*2026-09-15: started milestone v5.1 Positions, Import Fixes & Mobile Polish. Two carried-forward items pulled in — the `PlayerTradingCard` filter divergence (operator call: converge both auth modes on played-in tournaments) and the stats-visualization ask, narrowed by the operator to phone-width pitch-diagram readability — plus new operator-reported items: `LCM`/`RCM` advanced-midfield codes with a SubTime `LF`/`RF` import translation, OUT-without-IN substitution import, and roster Actions header alignment. No research pass. SEED-001 stays dormant. Phase numbering continues from 95.*

*2026-09-20: started milestone v5.2 Filter Defaults, Roster Ordering & Validation Backfill. Three tracks — two operator-reported UI default fixes (`/cards` tab order plus a By Season default; deactivated players pinned to the bottom of `/roster` in every sort state) and the Nyquist traceability backfill, reopened after being carried as "revisit only if an audit demands it" since v4.2. Scoped **measurement-first** by operator call: audit the gap set, fill only real coverage holes, record the rest. That set was re-derived from disk at **10** phases, not the six STATE.md recorded — the note omitted 83 and missed v5.0 shipping 1/4 while claiming two milestones running. Both card surfaces change because the three-way filter control is duplicated between `CardsPage.tsx` and `PlayerTradingCard.tsx` rather than shared, so CARD-22 reaches the token-viewer path. SEED-001 stays dormant; the gsd-core monitor todo and `failsafe-binding.test.sh` explicitly out of scope. No research pass. Phase numbering continues from 99.*
*2026-09-22: started milestone v5.3 Stats Podium, Timeline Filter & Card Cleanup. Three carried-forward items pulled in by operator call — CARD-F1, WR-02 and the PlayerForm mounted-after-close todo — with every other carried item (SEED-001, the gsd-core monitors, D-101-14) explicitly left out. Plus two new operator asks: a hide-subs toggle on the match events timeline, and a 1st/2nd/3rd podium for Top Scorer/Top Assister where a rank with more than three tied players collapses to "+N more". No research pass. Phase numbering continues from 101.*
*2026-09-24 after v5.3 milestone. Shipped and archived v5.3 Stats Podium, Timeline Filter & Card Cleanup (Phases 102–104, 4 plans, 6/6 requirements; milestone audit **tech_debt**, 0 blockers). Closeout was override_closeout: 6 newly acknowledged info-level residuals, 3 carried forward. Verification freshness was clean after the close found and fixed the REQUIREMENTS.md `covered_files` cause of the v5.1/v5.2 staleness overrides.*
*2026-09-24: started milestone v5.4 v5.3 Residuals & GSD Notes Refresh. The operator pulled in every carried-forward item except SEED-001: the six info-level v5.3 audit residuals (podium "+N more" accessible name, unused `PerformerRank.place`, the "case-insensitive" test title, the aria-live count on the substitutions toggle, a browser check of the substitutions-only timeline state, and `MatchEventTimeline`'s render branches) plus the D-101-14 remainder. Operator calls made at scoping: drop `place` rather than render it, and rename the test title rather than change the comparator. The gsd-core defect-2 and REVIEW.md-frontmatter monitors, the Phase 87 plan drift and TEST-F1 stay out: they are monitors, historical records or habits, not work items. No research pass. Phase numbering continues from 104.*
*2026-09-26 after v5.4 milestone. Shipped and archived v5.4 v5.3 Residuals & GSD Notes Refresh (Phases 105–107, 5 plans, 7/7 requirements; milestone audit **passed**, 0 blockers). Closeout was verified_closeout: 0 newly acknowledged, 2 carried forward. The two pre-close residual todos (MatchEventTimeline comments and four CLAUDE.md wording residuals) were fixed and closed rather than acknowledged, and 106/107 were re-verified and re-fingerprinted. Next phase 108; V16 free.*
*2026-09-26: started milestone v5.5 Player View Polish & Pitch. Three operator asks, all frontend: a prominent player name in the token view header, the Tournaments button moved down to the player row so long team names are not clipped on mobile, and a third Pitch option in the Stats/Card toggle. Operator calls at scoping: Pitch appears on all player views (the toggle is one shared `viewControls` block), carries the Card's By Tournament / By Season / All Time filter, and the button goes on the right of the player row. The gsd-core defect 2 was re-checked (still present on 1.14.0, the latest release) and kept monitor-only. SEED-001 stays dormant. No research pass. Phase numbering continues from 107.*
*2026-09-27 after v5.5 milestone. Shipped and archived v5.5 Player View Polish & Pitch (Phases 108–109, 3 plans, 6/6 requirements; milestone audit **tech_debt**, 0 blockers). Closeout was override_closeout: 1 newly acknowledged (the pre-existing `MultiSelectDropdown` crop below 360px, found in 109 UAT), 2 carried forward. Both 108 debt items were resolved before close. Next phase 110; V16 free.*
*2026-09-27: started milestone v5.6 Player Page Responsive Polish. Three operator asks, all frontend: the tournament dropdown crop below 360px on `/players/{id}` (the pending todo from 109 UAT), pitch bubbles and labels too small at 640px and wider on the player-page Pitch view, and no click feedback on the Player link dialog's Copy button. Operator calls at scoping: the dropdown fix follows `/matches` (the filter wraps to its own row; `/cards`, `/stats`, `/matches` verified not to crop, so out of scope); the pitch change is player page only, with `/stats` sizing unchanged; copy feedback is an inline checkmark and "Copied" label, with no toast library. SEED-001 stays dormant; gsd-core defect 2 still monitor-only (present on 1.15.0). No research pass. Phase numbering continues from 109.*
*2026-09-30 after v5.6 milestone. Shipped and archived v5.6 Player Page Responsive Polish (Phases 110–111, 5 plans, 4/4 requirements). The first audit read **tech_debt**; Phase 111's missing VALIDATION/SECURITY/UI-REVIEW and five cheap review notes were closed before the close, and the re-audit read **passed**. Closeout was verified_closeout: the G-111-4 debug session was resolved, and 2 earlier acknowledgements carry forward. `.planning/debug/` added to the CLAUDE.md archive policy. Next phase 112; V16 free.*
*2026-09-30: started milestone v5.7 Roster Photo Link & Docs Refresh. One operator ask (roster photo links to `/players/{id}` like the name), plus a README review and product/code-quality suggestions requested from Claude. Operator took the README refresh and CLAUDE.md drift fixes; declined app-wide player-name links and the large-file refactors. SEED-001 stays dormant; gsd-core defect 2 still monitor-only. No research pass. Phase numbering continues from 111.*
*2026-10-02 after Phase 113. README & CLAUDE.md Docs Refresh complete (3 plans; UAT 5/5, threats_open 0, Nyquist-compliant). Both v5.7 phases done; next is the milestone audit.*
*2026-10-02 after v5.7 milestone. Shipped and archived v5.7 Roster Photo Link & Docs Refresh (Phases 112–113, 4 plans, 9/9 requirements; milestone audit **tech_debt**, 0 blockers, paid down by quick task 261002-0rt). Closeout was override_closeout: 1 newly acknowledged (test files never type-checked, filed after the audit), 2 carried forward. Phase 113 re-verified after the paydown. The v5.7 research docs were archived as `milestones/v5.7-RESEARCH-*.md`. Next phase 114; V16 free.*
*2026-10-04: started milestone v5.8 Backups & Test Types. Operator took the first three paydown candidates: the Cloud SQL backup flag in `bootstrap-gcp.sh` and `CLOUD-RUN-SETUP.md` (the live instance was already fixed on 2026-10-04), type-checking the frontend test files (the acknowledged v5.7 todo), and proving `tsc -b` on a real runner with one operator dispatch of the Cloud Run workflow. SEED-001 stays dormant; gsd-core defect 2 still monitor-only. No research pass. Phase numbering continues from 113.*

*2026-10-04: Phase 114 complete (OPS-19, DOC-24). One gap-closure round fixed code-review WR-01 (the setup doc no longer says `bootstrap-gcp.sh` is safe to re-run; it stops at step 4 under `set -euo pipefail`) and IN-01 (first backup can take ~28h). UAT 3/3, threats_open 0, Nyquist-compliant. Phase 115 next.*
*2026-10-04 after v5.8 milestone. Shipped and archived v5.8 Backups & Test Types (Phases 114–115, 3 plans, 5/5 requirements; milestone audit **tech_debt**, 0 blockers, both pre-close items resolved: Phase 115 re-verified after quick task 261004-5ta, and ADV-1 closed by Cloud Run run 37257715183). Closeout was verified_closeout; 2 earlier acknowledgements carry forward. Next phase 116; V16 free.*
*2026-10-05: started milestone v5.9 Position Roles, Formation Import & gsd-core 1.16. Operator asks: LW/RW to the fwd group; LB/RB→LCB/RCB in match history and on 7v7/9v9 import; CM→CDM for 9v9 only; an assess-then-build formation-aware 9v9 import; the gsd-core 1.16.0 upgrade as one phase with a defect-2 re-probe; and four named residuals (GCP live rebuild, README vite build, 36px avatar hit area, IN-07). Match history only, Preferred Positions untouched. SEED-001 stays dormant. No research pass. Phase numbering continues from 115; V16 taken by the backfill.*
*2026-10-09 after v5.9 milestone. Shipped and archived v5.9 Position Roles, Formation Import & gsd-core 1.16 (Phases 116–119, 19 plans, 14/14 requirements; milestone audit first **tech_debt**, then **passed** after a same-day cleanup that fixed 116 WR-01/IN-01..03 and re-verified 116–118). Closeout was verified_closeout; 2 earlier acknowledgements carry forward. Next phase 120; next migration V18.*
*2026-10-14: started milestone v5.10 Import Guard, Card Badges & Position Map. Operator asks: the 9v9-into-non-9v9 import guard todo; cap trading-card position badges at the top 6 by minutes (pitch order, no marker) so they stay on one row now that 1-3-2-3 adds roles; a position-mapping doc covering 7v7, both 9v9 formations and 11v11, linked from README. SEED-001 stays dormant. No research pass. Phase numbering continues from 119.*
*2026-10-15 after Phase 120 (Import Guard for Non-9v9 Tournaments): IMPT-19/IMPT-20 moved Active → Validated. UAT 2/2, verification passed after the WR-01 re-verify, VALIDATION nyquist_compliant, SECURITY threats_open 0.*
*2026-10-16 after Phase 121 (Trading Card Badge Cap): CARD-25/CARD-26 moved Active → Validated. UAT 3/3 (incl. the WR-01 non-macOS headroom check), verification passed, VALIDATION nyquist_compliant, SECURITY threats_open 0. UAT surfaced pre-fix CSV import data (match 17, 2026-03-16: 63 zero-minute position rows) that filled every All-time card to 6 badges — cleaned locally; a read-only prod check (2026-10-16) found none, so prod needed no change.*
*2026-10-16 after Phase 122 (Position Mapping Doc): DOC-27/DOC-28 moved Active → Validated. Verification passed 9/9 (no human items), VALIDATION nyquist_compliant, SECURITY threats_open 0; all 7 code-review findings (3 warning, 4 info, all wording) fixed in aadebd7a under rule 2. Last phase of v5.10.*
*2026-10-16 after v5.10 milestone. Shipped and archived v5.10 Import Guard, Card Badges & Position Map (Phases 120–122, 3 plans, 6/6 requirements; audit tech_debt with 0 blockers). Closeout `verified_closeout`: 0 newly acknowledged, 2 carried forward.*
*2026-10-17: started milestone v6.0 Roster Rework, Residuals & Railway Off. Operator asks: remove preferred positions end to end (V18 drops `player_positions` after an export); roster gets color-coded actual positions, text-pill actions under a centered header, Last appeared and a squad-derived season tag; Railway torn down to $0 with repo artifacts kept as paused; v5.10 + v5.9 residuals and the focusable deactivated name link. The podium label-in-name item was dropped from the carried list (declined with a recorded reason, D-04). SEED-001 stays dormant. No research pass. Phase numbering continues from 122.*
*2026-10-18 after Phase 123 (Preferred Positions Removal): POS-12/POS-13/POS-14 moved Active → Validated. UAT 6/6 (three browser checks, three operator affirmations on the prod export/deploy), verification passed, SECURITY threats_open 0. V18 is applied in prod; V19 is next.*
*2026-10-19 after Phase 124 (Roster Rework): ROST-19 to ROST-24 moved Active → Validated. UAT 7/7, re-verification passed 8/8, SECURITY threats_open 0, Nyquist-compliant (two prohibition tests added; WR-05 fixed after the incremental review). Follow-up raised at UAT: score Actual Positions on the last season played instead of all time, not yet scoped.*
*2026-10-21 after Phase 126 (Residuals Paydown): IMPT-21, TEST-27, CARD-27, MATCH-16, TEST-28, DOC-29 and DOC-30 moved Active → Validated. UAT 5/5 (incl. the D-126-07 real-browser check), re-verification passed 5/5, VALIDATION nyquist_compliant, SECURITY threats_open 0. UI safety gate waived by operator (CONTEXT D-126-05 as the design contract). Review IN-01/IN-04 fixed under rule 2; WR-01 (no `tournaments.all` invalidation on match create/delete/import, up to 60s stale lock) left open in the disposition — did not reproduce at UAT.*
*2026-10-22 after Phase 127 (Roster Actual Positions by Last Season): ROST-25 moved Active → Validated. UAT 2/2 (real-browser /roster check at 1280px and 390px, tie-break order accepted), verification passed, VALIDATION nyquist_compliant, SECURITY threats_open 0. No migration; V19 is still next. Last phase of v6.0.*
*2026-10-23 after Phase 128 (Address tech debt: v6.0 review residuals): no requirement IDs. 126 WR-01 is fixed: match, squad, stats and import writes now refresh the tournaments and players lists. The roster sort puts nulls last on both surfaces, and the divider and Delete pill wrap together (D-128-07). The three stale verification reports were re-verified. UAT 1/1 (real-browser /roster pill-row check at 360px and 768px), verification passed, SECURITY threats_open 0. No migration; V19 is still next. Last phase of v6.0.*
*2026-10-23 after v6.0 milestone: shipped and archived v6.0 Roster Rework, Residuals & Railway Off (Phases 123–128, 20 plans, 20/20 requirements; re-audit passed after Phase 128 cleared the first audit's tech debt). OPS-21..23 moved Active → Validated. Closeout `override_closeout`: 1 newly acknowledged (the 2026-10-28 Railway billing check), 2 carried forward. Next phase 129, next migration V19.*
*2026-10-24 at v6.1 start: Current Milestone set to v6.1 Security Posture & Dependency Upgrades; Active rewritten to its eight target features. SEED-001 promoted for assessment only; operator set fold-in-by-default for found defects.*
*2026-10-29 after Phase 132 (Pre-Deploy Scan Gate & Close Step): SEC-02 and SEC-03 moved Active → Validated. UAT 2/2, verification passed, SECURITY threats_open 0 (17/17 closed, 4 accepted). VALIDATION nyquist_compliant.*
*2026-11-01 after v6.1 milestone: shipped and archived v6.1 Security Posture & Dependency Upgrades (Phases 129–133, 20 plans, 10/10 requirements; re-audit passed after same-day cleanup of the first audit's tech debt). All ten requirements already in Validated; Active now reads no active milestone, carried-forward list empty. Six Key Decisions added. Closeout `verified_closeout`: 0 newly acknowledged, 2 carried forward. Next phase 134, next migration V19.*
*2026-11-04 at v6.2 start: Current Milestone set to v6.2 Minors' Data & Identity History Scrub; Active rewritten to its five target outcomes. Operator calls: fold the 13 GCP identity values into the rewrite (resolves SEED-001), remap cited SHAs via the commit-map, keep the repo private.*
*2026-11-07 after Phase 134 (HEAD Scrub & Counts-Only Measurement): PRIV-01 and PRIV-02 moved Active → Validated. UAT 10/10, re-verification passed 8/8 (the deleted baseline record restored in 6c6c0fe1), SECURITY threats_open 0 (23/23 closed, 3 accepted). Real player set amended from 12 to 18 (D-20). Carried to Phase 135: keep the team-abbreviation needle off binary blobs and lockfile `integrity` lines; classify the over-broad SQL_INSTANCE value.*
*2026-11-15 after v6.2 milestone: shipped and archived v6.2 Minors' Data & Identity History Scrub (Phases 134–136, 17 plans, 11/11 requirements; re-audit passed after option B closed the first audit's tech debt). PRIV-03, SEC-05, DOC-33, DOC-34 and OPS-24..28 moved Active → Validated. Closeout override_closeout from 4 acknowledged later-milestone todos. Next milestone starts at Phase 137.*
*2026-11-15 at v6.3 start: Current Milestone set to v6.3 Top 5 Performers, Import Fit & Housekeeping; Active points at it. Operator calls: top 5 means 5 places with tie-sharing kept, the import name-matching view restacks with no horizontal scroll, the license is chosen in discuss-phase, Postgres 18 is assess-and-decide only, the repo stays private until the GitHub purge completes.*
*2026-11-20 after Phase 140 (Verification Records & Postgres 18 Assessment): VER-01 and OPS-29 moved Active → Validated. UAT 1/1 (Cloud SQL unchanged), verification passed, SECURITY threats_open 0 (11/11 closed, 2 accepted), VALIDATION nyquist-compliant. Postgres 18: NO-GO. All four v6.3 phases complete; next is the milestone audit.*
*2026-11-21 after v6.3 milestone: shipped and archived v6.3 Top 5 Performers, Import Fit & Housekeeping (Phases 137–140, 9 plans, 10/10 requirements; audit passed on its first run). Current Milestone moved to Last Milestone; Active cleared, with the make-public and Postgres 18 revisit todos as candidates; five v6.3 decisions added to Key Decisions. Closeout override_closeout from 1 acknowledged todo. The close's posture scan found libxml2 CVE-2026-86144, fixed in `frontend/Dockerfile`. Next milestone starts at Phase 141.*
*2026-11-23 at v6.4 start: Current Milestone set to v6.4 Mobile Stats Sort & Tournament Top Performers; Active rewritten to its three target outcomes. Operator calls: a sort select plus direction toggle on phones, token holders see teammates' names in the tournament leaderboard, the cards sit below standings/bracket. All three pending todos excluded.*
*2026-11-24 after Phase 141 (Mobile Stats Sort): STAT-25, STAT-26 and STAT-27 moved Active → Validated. UAT 3/3 (WR-01 fixed with keepPreviousData, judgment-tier prohibitions signed off, touch and rotation checked), verification passed, SECURITY threats_open 0, UI review 22/24. Next is Phase 142, not yet discussed.*
*2026-11-24 after Phase 142 (Tournament Top Performers): TOUR-07, TOUR-08 and TOUR-09 moved Active → Validated. UAT 2/2 (three Plan 02 clauses accepted as superseded by recorded review fixes, as overrides in 142-VERIFICATION.md; judgment-tier prohibitions signed off), verification passed, SECURITY threats_open 0. Last phase of v6.4: next is the milestone audit.*
*2026-11-24 after v6.4 milestone: shipped and archived v6.4 Mobile Stats Sort & Tournament Top Performers (Phases 141–142, 5 plans, 8/8 requirements; audit passed on its first run). Current Milestone moved to Last Milestone; VIEW-19 and VIEW-20 added to the Phase 142 Validated line; Active cleared, with the three pending todos as candidates; three v6.4 decisions added to Key Decisions. Closeout verified_closeout: 0 newly acknowledged, 3 carried forward. Next milestone starts at Phase 143; next migration V19.*
*2026-11-25 at v6.5 start: Current Milestone set to v6.5 Residuals & Publish Prep; Active rewritten to its five outcomes. Operator calls: no new features; AR-142-01 scoped across all five tournament-detail token endpoints (reverses 93-02 D-08); R1–R3 all taken; 105 D-04 reversed; POM maintainer is the repo owner; owner/name scrub dropped (same public owner/name). Pending todos stay pending.*
*2026-11-29 after Phase 144 (Token Tournament Scope & POM Project Info): VIEW-21 and LIC-4 moved Active → Validated (AR-142-01 closed). UAT 4/4, verification passed, SECURITY threats_open 0, Nyquist-compliant. Next is Phase 145, not yet discussed.*

*2026-11-29 after Phase 145 (Import Refusals & Client-Major Checks): OPS-30, OPS-31, DOC-35, TEST-29 and TEST-30 moved Active → Validated. UAT 2/2 (live CI run 46276714197 green, deploy included), verification passed, SECURITY threats_open 0, Nyquist-compliant. Last phase of v6.5; next is /gsd-audit-milestone.*
*2026-11-29 after v6.5 milestone: shipped and archived v6.5 Residuals & Publish Prep (Phases 143–145, 7 plans, 9/9 requirements; audit passed on its first run). Current Milestone moved to Last Milestone; Active cleared, with the three pending todos and R-143-01 as candidates; four v6.5 decisions added to Key Decisions. Closeout verified_closeout: 0 newly acknowledged, 3 carried forward. Next milestone starts at Phase 146; next migration V19.*
*2026-12-09 at v6.6 start: Current Milestone set to v6.6 Backend Hygiene; Active rewritten to its five outcomes. Operator calls: scope is the backend-hygiene todo (all four parts, N+1 measure-first) plus R-143-01; no new features; make-public, Postgres 18 and gsd-core monitor todos stay pending.*
*2026-12-14 after Phase 147 (Config Binding): CONF-04..07 moved Active → Validated. UAT 6/6 (tests 1 and 4 issues resolved by gap plans 147-03 and 147-04; 147-05 swept the same stale-cache class), verification passed, SECURITY threats_open 0. Next is Phase 148, not yet discussed.*
*2026-12-14 after Phase 148 (Read Transactions & Player-View Query Count): BE-01, BE-02 and PERF-01 moved Active → Validated. UAT 4/4, verification passed, SECURITY threats_open 0 (13/13 closed), Nyquist-compliant. The backend-hygiene todo (parts 1–4, Phases 146–148) closed. Next is Phase 149, not yet discussed.*
*2026-12-16 after Phase 149 (Toggle Tap Area): A11Y-02 moved Active → Validated, closing R-143-01. UAT 5/5 (including the optional real-touch check on synthetic futbold_demo), verification passed, SECURITY threats_open 0. Last phase of v6.6; next is /gsd-audit-milestone.*
*2026-12-16 after v6.6 milestone: shipped and archived v6.6 Backend Hygiene (Phases 146–149, 12 plans, 12/12 requirements; audit passed). Current Milestone moved to Last Milestone; Active cleared, with the three pending todos and IN-03 as candidates; five v6.6 decisions added to Key Decisions; Context gains a v6.6 build and config block. Closeout verified_closeout: 0 newly acknowledged, 3 carried forward. Close step 0 scan was FOUND first and fixed in quick task 261216-vov. Next milestone starts at Phase 150; next migration V19.*
*2026-12-17 at v7.0 start: Current Milestone set to v7.0 Go Public; Active rewritten to its six outcomes. GitHub Support confirmed the history purge (GC done), unblocking make-public steps 3–5. Operator calls: add public polish (SECURITY.md, outsider README, repo metadata; no CONTRIBUTING/templates), close IN-03 with a CI check, review tracked planning files before the flip, any 200 in the sweep blocks the flip.*
*2026-12-23 after Phase 152 (Public-Facing Docs): SEC-06 and DOC-37 moved Active → Validated; the repo-metadata part of that Active line stays for Phase 153 (OPS-35). UAT 3/3 (the Try It browser approval confirmed, the outsider read, and the accepted docker-compose.yml comment change from review fix WR-03), verification passed, SECURITY threats_open 0. Next is Phase 153, not yet discussed.*
*2026-12-25 after v7.0 milestone: shipped and archived v7.0 Go Public (Phases 150–153, 14 plans, 38 tasks, 12/12 requirements; audit tech_debt). Current Milestone moved to Last Milestone; Phase 150 added to Validated; Active cleared, with a planned cleanup phase for the v7.0 tech debt and five pending todos as candidates; six v7.0 decisions added to Key Decisions; Context gains a public-repo block. Closeout override_closeout: 3 newly acknowledged, 2 carried forward. Close step 0 scan was FOUND on two new Spring CVEs, triaged not-affected in quick task 261224-jo5, and the lapsed sqlite-libs entry was removed. Next milestone starts at Phase 154; next migration V19.*
*2026-12-25 at v7.1 start: Current Milestone set to v7.1 Post-Public Safety; Active rewritten to its six outcomes. Operator calls: Spring Boot 4 left out (done elsewhere after this milestone), R-151-01 and R-151-02 fixed once and then closed to further spellings, the Maven Central download accepted, secret scanning found disabled and added to scope, no research.*
*2026-12-27 after Phase 154 (Login Hardening): SEC-07 and SEC-08 moved Active → Validated; one decision added. Code review clean, verification passed 15/15, SECURITY threats_open 0, browser check confirmed by the operator. Nothing pushed or deployed; Phase 156 carries the deploy. Phase 155 is not yet discussed.*
*2026-12-27 after Phase 155 (Carried Debt Closure): TEST-32, DOC-39 and DOC-40 moved Active → Validated; one decision added (DOC-40). A fix plan, 155-03, corrected `frontend/Dockerfile` too. Code review 3 findings, all fixed; verification passed 16/16; SECURITY threats_open 0. Nothing pushed or deployed. Phase 156 is not yet discussed.*
*2026-12-29 after Phase 156 (Settings, First Public Deploy & Live Checks): OPS-36, OPS-37, OPS-38, SEC-09, SEC-10 and SEC-11 moved Active → Validated; Active is empty. Code review 2 findings, both fixed; verification passed 20/20; SECURITY threats_open 0. Both post-flip todos closed. Phases 154 and 155 are live. Next is the v7.1 milestone audit.*
*2026-12-29 after v7.1 milestone: shipped and archived v7.1 Post-Public Safety (Phases 154–156, 8 plans, 20 tasks, 11/11 requirements; audit passed). Current Milestone moved to Last Milestone; Active cleared, with three pending todos as candidates; two decisions added; Context gains an auth and live-state block, and its public-repo block no longer calls the run-log audit pending. What This Is, Core Value, Constraints and Out of Scope reviewed: only the current-state text changed. Closeout verified_closeout: 0 newly acknowledged, 3 carried forward. Close step 0 scan PASSED on the first run. Next milestone starts at Phase 157; next migration V19.*
