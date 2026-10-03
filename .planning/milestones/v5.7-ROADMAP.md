# Roadmap: Futbold

**Updated:** 2026-09-30

---

## Milestones

- ✅ **v0.1 Roster Management** — Phase 1 (shipped 2026-03-02)
- ✅ **v1.0 Full Product** — Phases 2–4 (shipped 2026-03-08)
- ✅ **v1.1 Player Views** — Phase 5 (shipped 2026-03-13)
- ✅ **v1.2 Polish & Enhancements** — Phases 6–8 (shipped 2026-03-19)
- ✅ **v1.3 Fixes & Improvements** — Phases 9–11 (shipped 2026-03-22)
- ✅ **v1.4 Fixes & Tweaks** — Phases 12–13 (shipped 2026-03-25)
- ✅ **v1.5 UX Polish & Fixes** — Phases 14–17 + 999.1 (shipped 2026-03-27)
- ✅ **v1.6 Auth & Stats** — Phases 18–20 (shipped 2026-04-02)
- ✅ **v2.0 Production Deployment** — Phases 21–23 (shipped 2026-04-11)
- ✅ **v2.1 Fixes & Polish** — Phases 24–26 (shipped 2026-04-15)
- ✅ **v2.2 UX & Prod Fixes** — Phases 27–29 (shipped 2026-04-21)
- ✅ **v2.3 Mobile UX & Cards Grid** — Phases 30–32 (shipped 2026-04-27)
- ✅ **v2.4 Cards UI Polish** — Phases 33–34 (shipped 2026-05-04)
- ✅ **v2.5 Cloud Run & Bug Fixes** — Phases 35–38 (shipped 2026-06-01)
- ✅ **v2.6 Documentation & Card Redesign** — Phases 39–41 (shipped 2026-06-08)
- ✅ **v2.7 Ops Tooling** — Phases 42–43 (shipped 2026-06-12)
- ✅ **v2.8 Filters & Cloud Ops Cleanup** — Phases 44–46 (shipped 2026-06-17)
- ✅ **v2.9 Ops Docs & Local DB Migration** — Phases 47–49 (shipped 2026-06-19)
- ✅ **v3.0 Viewer Access & Cup Penalties** — Phases 50–52 (shipped 2026-06-23)
- ✅ **v3.1 Deployment Doc Fixes** — Phases 53–54 (shipped 2026-06-25)
- ✅ **v3.2 Frontend Fixes — Auth Redirect & Penalty Display** — Phase 55 (shipped 2026-06-27)
- ✅ **v3.3 Player View Fixes & Polish** — Phases 56–58 (shipped 2026-07-01)
- ✅ **v3.4 Tech Debt & Sharing Explorations** — Phases 59–62 (shipped 2026-07-05)
- ✅ **v3.5 Cloud Cost Finalize & Tournament Polish** — Phases 63–65 (shipped 2026-07-12)
- ✅ **v3.6 Cloud-Primary Transition & Architecture Docs** — Phases 66–69 (shipped 2026-07-16)
- ✅ **v4.0 Product Redesign — Roster, Positions & Match View** — Phases 70–74 (shipped 2026-07-26)
- ✅ **v4.1 Design Consistency, Match Events UX & Guard Extraction** — Phases 75–77 (shipped 2026-08-03)
- ✅ **v4.2 Debt Paydown, Ops Hardening & UX Fixes** — Phases 78–83 (shipped 2026-08-22)
- ✅ **v4.3 Test Gate Integrity & Debt Paydown** — Phases 84–87 (shipped 2026-08-31)
- ✅ **v4.4 Stats Product Pass & Guard Right-Sizing** — Phases 88–91 (shipped 2026-09-07)
- ✅ **v5.0 Player-Facing Views, Stats Defaults & Matches Rework** — Phases 92–95 (shipped 2026-09-14)
- ✅ **v5.1 Positions, Import Fixes & Mobile Polish** — Phases 96–99 (shipped 2026-09-19)
- ✅ **v5.2 Filter Defaults, Roster Ordering & Validation Backfill** — Phases 100–101 (shipped 2026-09-22)
- ✅ **v5.3 Stats Podium, Timeline Filter & Card Cleanup** — Phases 102–104 (shipped 2026-09-24)
- ✅ **v5.4 v5.3 Residuals & GSD Notes Refresh** — Phases 105–107 (shipped 2026-09-26)
- ✅ **v5.5 Player View Polish & Pitch** — Phases 108–109 (shipped 2026-09-27)
- ✅ **v5.6 Player Page Responsive Polish** — Phases 110–111 (shipped 2026-09-30)
- 🚧 **v5.7 Roster Photo Link & Docs Refresh** — Phases 112–113 (in progress)

---

## Phases

_Phases 1–111 (v0.1–v5.6) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.6-ROADMAP.md` for the phases 110–111 breakdown._

**Active milestone: v5.7 Roster Photo Link & Docs Refresh** (Phases 112–113). Next Flyway
migration is **V16** — still free, since this milestone is frontend-plus-docs only (no
backend/schema change).

- [x] **Phase 112: Roster Avatar Link** - A player's photo or initials on `/roster` opens their player page the way the name does, in the desktop table and the phone card stack, with no second tab stop (completed 2026-09-30)
- [x] **Phase 113: README & CLAUDE.md Docs Refresh** - README and CLAUDE.md brought back in line with the product through v5.6, screenshots retaken on the synthetic dataset, and the demo database dropped afterwards (completed 2026-10-02)

<details>
<summary>✅ v5.6 Player Page Responsive Polish (Phases 110–111) — SHIPPED 2026-09-30</summary>

- [x] Phase 110: Player Page Responsive Layout (3/3 plans) — completed 2026-09-27
- [x] Phase 111: Copy Link Feedback (2/2 plans) — completed 2026-09-30

**Milestone goal (delivered):** The `/players/{id}` Tournament dropdown fits at 360px, the position
pitch card sizes relative to itself at every width on the player page and `/stats`, and Copy in the
Get Link dialog confirms success or failure inline.

Full phase detail: `.planning/milestones/v5.6-ROADMAP.md`.
Requirements (4/4): `.planning/milestones/v5.6-REQUIREMENTS.md`.
Milestone audit (passed): `.planning/milestones/v5.6-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.5 Player View Polish & Pitch (Phases 108–109) — SHIPPED 2026-09-27</summary>

- [x] Phase 108: Token View Header (1/1 plans) — completed 2026-09-26
- [x] Phase 109: Pitch View (2/2 plans) — completed 2026-09-27

**Milestone goal (delivered):** A real player heading and a phone-width-safe header in the token
view, plus a Pitch view on every player page, with one shared By Tournament / By Season / All Time
filter across Stats, Card and Pitch.

Full phase detail: `.planning/milestones/v5.5-ROADMAP.md`.
Requirements (6/6): `.planning/milestones/v5.5-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers): `.planning/milestones/v5.5-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.4 v5.3 Residuals & GSD Notes Refresh (Phases 105–107) — SHIPPED 2026-09-26</summary>

- [x] Phase 105: Top Performers Podium Cleanup (1/1 plans) — completed 2026-09-24
- [x] Phase 106: Match Timeline Substitution Accessibility & Refactor (2/2 plans) — completed 2026-09-25
- [x] Phase 107: GSD Core Notes Refresh (2/2 plans) — completed 2026-09-26

**Milestone goal (delivered):** Pay down the v5.3 accessibility and maintainability residuals, and
re-check the stale gsd-core claims in CLAUDE.md against the installed 1.14.0 tree.

Full phase detail: `.planning/milestones/v5.4-ROADMAP.md`.
Requirements (7/7): `.planning/milestones/v5.4-REQUIREMENTS.md`.
Milestone audit (passed, 0 blockers): `.planning/milestones/v5.4-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.3 Stats Podium, Timeline Filter & Card Cleanup (Phases 102–104) — SHIPPED 2026-09-24</summary>

- [x] Phase 102: Stats Podium (1/1 plans) — completed 2026-09-22
- [x] Phase 103: Trading Card Filter Consolidation (1/1 plans) — completed 2026-09-23
- [x] Phase 104: Match Timeline & Roster Dialog Fixes (2/2 plans) — completed 2026-09-23

**Milestone goal (delivered):** Make the stats and match views more informative, and pay down the
trading-card filter debt together with its known defects.

Full phase detail: `.planning/milestones/v5.3-ROADMAP.md`.
Requirements (6/6): `.planning/milestones/v5.3-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers): `.planning/milestones/v5.3-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.2 Filter Defaults, Roster Ordering & Validation Backfill (Phases 100–101) — SHIPPED 2026-09-22</summary>

- [x] Phase 100: Filter Defaults & Roster Ordering (3/3 plans) — completed 2026-09-20
- [x] Phase 101: Validation Backfill & Planning Hygiene (4/4 plans) — completed 2026-09-21

**Milestone goal (delivered):** Fix two filter/ordering defaults that read wrong, and close the
validation-traceability ledger carried forward since v4.2.

Full phase detail: `.planning/milestones/v5.2-ROADMAP.md`.
Requirements (5/5): `.planning/milestones/v5.2-REQUIREMENTS.md`.
Milestone audit: `.planning/milestones/v5.2-MILESTONE-AUDIT.md` — three Phase 100 blockers found
and all closed in place before the close (see its appended resolution note).

</details>

<details>
<summary>✅ v5.1 Positions, Import Fixes & Mobile Polish (Phases 96–99) — SHIPPED 2026-09-19</summary>

- [x] Phase 96: Position Vocabulary & Import Translation (2/2 plans) — completed 2026-09-16
- [x] Phase 97: CSV Import — OUT-only Substitution (2/2 plans) — completed 2026-09-17
- [x] Phase 98: Player Card & Mobile Polish (3/3 plans) — completed 2026-09-19
- [x] Phase 99: Position Vocabulary Reorder (4/4 plans) — completed 2026-09-19

**Milestone goal (delivered):** Fit the position vocabulary and CSV import to the team's 9v9
reality, and clear a handful of player- and manager-facing rough edges.

Full phase detail: `.planning/milestones/v5.1-ROADMAP.md`.
Requirements (8/8): `.planning/milestones/v5.1-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers): `.planning/milestones/v5.1-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.0 Player-Facing Views, Stats Defaults & Matches Rework (Phases 92–95) — SHIPPED 2026-09-14</summary>

- [x] Phase 92: Stats Page Defaults & Mobile Readability (4/4 plans) — completed 2026-09-10
- [x] Phase 93: Player-Facing Tournament Access (4/4 plans) — completed 2026-09-12
- [x] Phase 94: Matches View Rework (5/5 plans) — completed 2026-09-14
- [x] Phase 95: Failsafe Corpus Paydown (3/3 plans) — completed 2026-09-14

Full phase detail: `.planning/milestones/v5.0-ROADMAP.md`.
Milestone audit (passed, 9/9 requirements): `.planning/milestones/v5.0-MILESTONE-AUDIT.md`.

</details>

---

## Phase Details

### Phase 112: Roster Avatar Link

**Goal**: On `/roster`, clicking a player's photo (or initials) opens that player's page the same way
the name does, in both the desktop table and the phone card stack, without adding a second stop for
keyboard or screen-reader users and without disturbing the row layout.

**Depends on**: Nothing (first phase of v5.7)

**Requirements**: ROST-13, ROST-14, ROST-15, ROST-16

**Success Criteria** (what must be TRUE):
  1. On `/roster` at desktop width, clicking an active player's avatar opens `/players/{id}`, the
     same destination as the name link. At phone width (the `md:hidden` card stack), tapping the
     avatar does the same.
  2. Tabbing through `/roster` lands on exactly one link per player (the name), and the avatar link is
     hidden from assistive technology, so a screen reader's list of links is the same as before this
     phase.
  3. A deactivated player's avatar is not a link: clicking it does nothing, matching their name.
  4. Hovering an active player's avatar shows a visible cue, the avatar stays a circle, and row
     height and layout are unchanged at 1280px and at 360–390px, including for a long player name —
     confirmed in a real browser, since jsdom cannot observe layout.
  5. `cd frontend && npm run lint && npm run test && npm run build` all pass (CLAUDE.md frontend
     test gate), and the new tests were red-checked against the unfixed code.

**Plans**: 1/1 plans complete

Plans:
**Wave 1**

- [x] 112-01-PLAN.md — Roster avatar links to `/players/{id}` (ROST-13..16). Tracer: a new `PlayerAvatarLink` (aria-hidden, tabIndex -1, maroon hover ring, plus `align-middle` so a photo avatar adds no row height) wired into the desktop photo cell, with a click-to-route test and a built-CSS check (D-01, D-02, D-04, D-05). Then the phone card stack, the deactivated-player and one-link-per-player negatives (D-03, D-06), red-first tests A1 to A6 with a base red-check and one mutation run for the deactivated negative (D-07), the full frontend gate, and end-of-phase browser checks that are the single layout verification at 1280/390/360

**UI hint**: yes

### Phase 113: README & CLAUDE.md Docs Refresh

**Goal**: A reader of the README sees the product as it is after v5.6 — current screenshots on
synthetic data, an accurate Features list, correct prerequisites and runbook links — CLAUDE.md's two
stale notes are corrected, and no demo database or environment override is left behind.

**Depends on**: Phase 112 (the retaken roster screenshot must show the final roster UI)

**Requirements**: DOC-19, DOC-20, DOC-21, DOC-22, DOC-23

**Success Criteria** (what must be TRUE):
  1. The README's roster, stats and match-view screenshots (same filenames; `player-card.png` only if
     the card changed) are retaken on the fabricated Riverbend FC dataset, and two new ones — the
     match events timeline and the player-page Pitch view — appear alongside them. No real team name,
     logo, player name or share link is visible in any README image.
  2. The README Features list covers what shipped through v5.6 (private player link with
     Stats/Card/Pitch, share link + QR, match timeline, penalty shootouts, viewer role, `/cards`, 16
     positions), prerequisites say Node 20.19+, the GSD link points to gsd-core, `docs/DB-MIGRATION.md`
     and `docs/CLOUDFLARE-R2-SETUP.md` are linked, and a short Testing section lists the frontend,
     backend and script-suite commands.
  3. CLAUDE.md's public-routes note names `/players/:id?token=` instead of `/p/:token`, and its
     Database note still says 12 application tables while adding that V10–V15 only alter existing
     tables and V16 is next.
  4. `futbold_demo` is dropped and verified gone (`psql -l | grep futbold_demo` prints nothing), no
     demo backend or frontend is left running, `frontend/.env.local` is unchanged, and no `VITE_*` or
     `SPRING_*` variable is exported in the shell.
  5. `bash scripts/__tests__/doc-links.test.sh` prints "Results: N passed, 0 failed" when run in a
     clean throwaway worktree (not the working tree), and so do `archive-policy.test.sh` and
     `seed-demo.test.sh`, which guard the same files.

**Plans**: 3/3 plans complete

Plans:
**Wave 1**

- [x] 113-01-PLAN.md — Capture the six README screenshots on Riverbend FC data (DOC-19, DOC-20). Tracer: record the pre-phase dev servers, recreate and seed futbold_demo, run the demo backend and the Riverbend FC frontend from one-shot env prefixes (live env proven with `ps eww`), and capture roster.png at 2748x1664 (D-01, D-02, D-04). Then retake global-stats, match-view and player-card (D-12), and add match-timeline (timeline section only, D-08) and pitch-view (manager Pitch tab, All Time, D-09). Each image gets a seed-allowlist name check (D-11), and a blocking operator approval of the whole set comes before any commit (D-03)
- [x] 113-02-PLAN.md — README prose and CLAUDE.md notes (DOC-21, DOC-22, DOC-23): the intro names Stats / Card / Pitch (D-15); the Features list becomes ten fixed bullets covering the seven shipped features once each (D-13, D-14); Node.js 20.19+, the gsd-core link, and both runbook links in the Deploy overview (D-18); a short Testing section (D-16, D-17); CLAUDE.md's public route becomes `/players/:id?token=` and its Database note gains "V10–V15 only alter, V16 is next" (D-19, D-20), with exactly two CLAUDE.md lines changed

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 113-03-PLAN.md — Commit the approved six images together with README Screenshots row 3, Match Timeline | Pitch View, in one replace-forward commit (D-03, D-05, D-07). Run doc-links, archive-policy and seed-demo in a clean throwaway worktree, plus a phase-scope diff (SC-5, D-22). Then tear down: stop the demo stack, drop futbold_demo, restore the normal dev servers as recorded, and prove no exported VITE_/SPRING_ variable and an unchanged env-file row (D-21, SC-4)

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 112 — Roster Avatar Link | 1/1 | Complete    | 2026-09-30 |
| 113 — README & CLAUDE.md Docs Refresh | 3/3 | Complete    | 2026-10-02 |

Phases 1–111 (v0.1–v5.6): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v5.7** (started 2026-09-30). Next Flyway migration is **V16** (still free — this
milestone has no schema change in scope).

---

## Backlog

_(empty)_

---
## Milestone Log

- Roadmap created: 2026-02-27
- v0.1 archived: 2026-03-02
- v1.0 archived: 2026-03-08
- v1.1 archived: 2026-03-13
- v1.2 archived: 2026-03-19
- v1.3 archived: 2026-03-22
- v1.4 archived: 2026-03-25
- v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)
- v1.6 archived: 2026-04-02
- v2.0 archived: 2026-04-11
- v2.1 archived: 2026-04-15
- v2.2 archived: 2026-04-21
- v2.3 archived: 2026-04-27
- v2.4 archived: 2026-05-04
- v2.5 archived: 2026-06-01
- v2.6 archived: 2026-06-08
- v2.7 archived: 2026-06-12
- v2.8 archived: 2026-06-17
- v2.9 archived: 2026-06-19
- v3.0 archived: 2026-06-23
- v3.1 archived: 2026-06-25
- v3.2 archived: 2026-06-27
- v3.3 archived: 2026-07-01
- v3.4 started: 2026-07-01
- v3.4 archived: 2026-07-05
- v3.5 started: 2026-07-07
- v3.5 archived: 2026-07-12
- v3.6 started: 2026-07-12
- v3.6 archived: 2026-07-16
- v4.0 started: 2026-07-18
- v4.0 archived: 2026-07-26
- v4.1 started: 2026-07-27
- v4.1 archived: 2026-08-03
- v4.2 started: 2026-08-04
- v4.2 archived: 2026-08-22
- v4.3 started: 2026-08-23
- v4.3 archived: 2026-08-31
- v4.4 started: 2026-09-01
- v4.4 archived: 2026-09-07
- v5.0 started: 2026-09-08
- v5.0 archived: 2026-09-14
- v5.1 started: 2026-09-15
- v5.1 archived: 2026-09-19
- v5.2 started: 2026-09-20
- v5.2 archived: 2026-09-22
- v5.3 started: 2026-09-22
- v5.3 archived: 2026-09-24
- v5.4 started: 2026-09-24
- v5.4 archived: 2026-09-26
- v5.5 started: 2026-09-26
- v5.5 archived: 2026-09-27
- v5.6 started: 2026-09-27
- v5.6 archived: 2026-09-30
- v5.7 started: 2026-09-30
