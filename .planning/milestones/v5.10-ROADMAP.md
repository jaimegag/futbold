# Roadmap: Futbold

**Updated:** 2026-10-14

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
- ✅ **v5.7 Roster Photo Link & Docs Refresh** — Phases 112–113 (shipped 2026-10-02)
- ✅ **v5.8 Backups & Test Types** — Phases 114–115 (shipped 2026-10-04)
- ✅ **v5.9 Position Roles, Formation Import & gsd-core 1.16** — Phases 116–119 (shipped 2026-10-09)
- 🚧 **v5.10 Import Guard, Card Badges & Position Map** — Phases 120–122 (in progress)

---

## Phases

_All phases 1–119 (v0.1–v5.9) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.9-ROADMAP.md` for the phases 116–119 breakdown._

**Active milestone: v5.10 Import Guard, Card Badges & Position Map** (Phases 120–122). No schema
change is planned, so Flyway **V18** stays the next free migration (v5.9 took V16 and V17).

- [x] **Phase 120: Import Guard for Non-9v9 Tournaments** - A 9v9 SubTime export confirmed into a 7v7 tournament is refused with a 400 before any write, naming the tournament's format, while a real 7v7 export still imports as before (completed 2026-10-15)
- [x] **Phase 121: Trading Card Badge Cap** - The trading card shows at most 6 position badges (most minutes, GK→ST pitch order, no "+N"), so the badge row stays on one line and the card's bottom labels never shift (completed 2026-10-15)
- [x] **Phase 122: Position Mapping Doc** - A position-mapping doc under docs/ gives one SubTime-label-to-stored-position table per format and formation, checked against the translator, and the README links to it (completed 2026-10-16)

<details>
<summary>✅ v5.9 Position Roles, Formation Import & gsd-core 1.16 (Phases 116–119) — SHIPPED 2026-10-09</summary>

- [x] Phase 116: Position Roles & Format-Aware Translation (4/4 plans) — completed 2026-10-06
- [x] Phase 117: Formation-Aware 9v9 Import (6/6 plans) — completed 2026-10-07
- [x] Phase 118: gsd-core 1.16.0 Upgrade & Notes Refresh (4/4 plans) — completed 2026-10-08
- [x] Phase 119: Residuals Paydown (5/5 plans) — completed 2026-10-09

**Milestone goal (delivered):** Recorded positions match the roles the team plays in 7v7 and 9v9
(V16), a 9v9 import stores the roles of the formation the manager picked (V17), the toolchain is on
gsd-core 1.16.0 with every CLAUDE.md claim about it re-checked, and four v5.6–v5.8 residuals are
closed, including a fresh GCP bootstrap proven on a throwaway project.

Full phase detail: `.planning/milestones/v5.9-ROADMAP.md`.
Requirements (14/14): `.planning/milestones/v5.9-REQUIREMENTS.md`.
Milestone audit (passed after same-day cleanup; first issued as tech_debt): `.planning/milestones/v5.9-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.8 Backups & Test Types (Phases 114–115) — SHIPPED 2026-10-04</summary>

- [x] Phase 114: Cloud SQL Backups in Bootstrap & Setup Doc (1/1 plans) — completed 2026-10-04
- [x] Phase 115: Frontend Test Type-Checking & CI Proof (2/2 plans) — completed 2026-10-04

**Milestone goal (delivered):** A GCP project rebuilt from `scripts/bootstrap-gcp.sh` comes up with
Cloud SQL daily backups on, documented in the setup doc; `tsc -b` type-checks every frontend test
file, with the latent errors fixed and the result proven green on a cold Cloud Run CI runner.

Full phase detail: `.planning/milestones/v5.8-ROADMAP.md`.
Requirements (5/5): `.planning/milestones/v5.8-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers; both pre-close items resolved): `.planning/milestones/v5.8-MILESTONE-AUDIT.md`.

</details>

<details>
<summary>✅ v5.7 Roster Photo Link & Docs Refresh (Phases 112–113) — SHIPPED 2026-10-02</summary>

- [x] Phase 112: Roster Avatar Link (1/1 plans) — completed 2026-09-30
- [x] Phase 113: README & CLAUDE.md Docs Refresh (3/3 plans) — completed 2026-10-02

**Milestone goal (delivered):** A player's photo or initials on `/roster` opens their player page
like the name does, with no second tab stop; README and CLAUDE.md are back in line with the product,
with screenshots retaken on the synthetic Riverbend FC dataset.

Full phase detail: `.planning/milestones/v5.7-ROADMAP.md`.
Requirements (9/9): `.planning/milestones/v5.7-REQUIREMENTS.md`.
Milestone audit (tech_debt, 0 blockers; debt paid down by quick task 261002-0rt): `.planning/milestones/v5.7-MILESTONE-AUDIT.md`.

</details>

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

### Phase 120: Import Guard for Non-9v9 Tournaments

**Goal**: A manager can no longer silently store a 9v9 SubTime export's roles under a 7v7
tournament. The import is refused loudly before anything is written, and a genuine 7v7 import behaves
exactly as it does today.

**Depends on**: Nothing (first phase of v5.10)

**Requirements**: IMPT-19, IMPT-20

**Success Criteria** (what must be TRUE):
  1. Confirming an import into a 7v7 tournament with a CSV that carries a 9v9 signature returns a 400
     whose message names the tournament's format (7v7) and tells the manager to pick a 9v9
     tournament. The reference case is the 2026-10-10 Princeton 1-3-2-3 export (columns
     GK,LB,CB,RB,LM,RM,LF,CF,RF, nine starters). 11v11 tournaments are not guarded (D-120-03: no
     11v11 export exists to choose a safe signature against).
  2. The refusal happens before any write, in create and attach mode alike: no match, stat,
     position-minute or event row is created or changed, so the manager can pick the right
     tournament and confirm again with nothing to clean up.
  3. A real 7v7 SubTime export still imports into a 7v7 tournament exactly as before. The 9v9
     signature was chosen against the columns a real 7v7 export carries, not guessed, and a unit
     test using those columns pins it so a genuine 7v7 game is never refused.
  4. `cd backend && mvn -B verify` passes (CLAUDE.md test gate).

**Plans**: 1/1 plans complete

Plans:
**Wave 1**

- [x] 120-01-PLAN.md — 7v7 import guard (IMPT-19, IMPT-20). Tracer: the Princeton 1-3-2-3 header into a 7v7 tournament is a 400 before any write in create and attach mode, written test-first and red-checked (`reject9v9ColumnsInA7v7Tournament`, non-zero LF/RF, D-120-01/05/06). Then the 1-2-1-2-2-1 header, the committed incident file, the real 7v7 header importing unchanged (IMPT-20 pin), zero-minute LF/RF passing, red-checks a-c, and `mvn -B verify`

_Signature decided in `/gsd-discuss-phase 120` (120-CONTEXT.md D-120-01): non-zero minutes in the LF
or RF column, which both 9v9 formations carry and no real 7v7 or 5v5 export does. Sized per CLAUDE.md
calibration: one backend check beside the existing formation-signature check plus its unit test, no
frontend change, no schema change._

### Phase 121: Trading Card Badge Cap

**Goal**: A player's trading card keeps its position badges on a single row however many positions
the player has played, so the card's bottom labels sit in the same place on every card.

**Depends on**: Nothing (independent of Phase 120)

**Requirements**: CARD-25, CARD-26

**Success Criteria** (what must be TRUE):
  1. A player with more than 6 positions sees exactly 6 badges on their card: the 6 with the most
     minutes, shown in GK→ST pitch order (not minutes order), with no "+N" marker.
  2. When two positions tie for 6th place on minutes, the one earlier in pitch order is the one
     shown.
  3. The badges stay on one row and the card's bottom labels sit in the same place as on a card with
     few positions. Confirmed in a real browser at the card's fixed size, since jsdom cannot observe
     layout.
  4. Top-4 tier colouring by share of minutes is unchanged, and a player with 6 or fewer positions
     sees exactly the same badges as today.
  5. `cd frontend && npm run lint && npm run test && npm run build` passes (CLAUDE.md test gate).

**Plans**: 1/1 plans complete

Plans:
**Wave 1**

- [x] 121-01-PLAN.md — Trading card badge cap (CARD-25, CARD-26). Tracer: an 8-position player shows exactly 6 badges, written test-first (`selectCardBadges`, `CARD_BADGE_CAP = 6` in `cardBadges.ts`; top 6 by raw minutes, pitch-order display and tie-break, no "+N", % stays share of all minutes, tiers unchanged — D-01..D-04). Then a real-browser proof at 357×476 that the worst case stays on one row with the stats panel at the 2-position card's y (D-09, D-06 spacing fallback only if it wraps), the local sketch-findings correction (D-08), helper and render tests with red-checks m1–m5, and the frontend gate

**UI hint**: yes

### Phase 122: Position Mapping Doc

**Goal**: A reader can look up what any SubTime position label becomes in the app, for every format
and 9v9 formation, and can reach that answer from the README. Runs last so it documents the final
behaviour, including the refusal Phase 120 adds.

**Depends on**: Phase 120

**Requirements**: DOC-27, DOC-28

**Success Criteria** (what must be TRUE):
  1. docs/POSITION-MAPPING.md exists with one table per observed scenario (7v7, 9v9 1-2-1-2-2-1 and
     9v9 1-3-2-3), each mapping every column a real export carries to the position the app stores,
     and a note that 11v11 is documented once a real 11v11 export exists (narrowed by D-122-04).
  2. The doc explains the 1-3-2-3 LM+RM to CM merge, that labels outside the mapping pass through
     verbatim, and the refusals that stop a CSV landing under the wrong format: the
     formation-signature refusal and the non-9v9 refusal from Phase 120.
  3. Every table row has been checked against `PositionLabelTranslator`, so no row states a mapping
     the code does not make.
  4. The README's SubTime CSV import entry links to docs/POSITION-MAPPING.md, and the link resolves
     in a clean checkout (`bash scripts/__tests__/doc-links.test.sh`, per CLAUDE.md).

**Plans**: 1/1 plans complete

Plans:
**Wave 1**

- [x] 122-01-PLAN.md — Position mapping doc (DOC-27, DOC-28). Tracer: the 7v7 table read from the fixture's canonical header, every row proven against the translator by a one-time scratch run, linked from the README's SubTime CSV import bullet, doc-links gate green in a clean worktree (D-122-01, D-122-06, D-122-08, D-122-09). Then the two 9v9 formation tables and the 11v11 note with no mappings (D-122-02, D-122-04), and the merge, pass-through (with the CF-to-ST exception), formation default and the three refusals with fixes (D-122-03). Closing checks: exact-set row diff, verbatim refusal strings, no fixture names, scope limited to the doc plus one README line (D-122-05, D-122-07)

_Scope note: the README has no dedicated SubTime import section today, only the "SubTime CSV import"
bullet under Features, so DOC-28's link lands there unless discuss-phase wants a short section.
ROADMAP.md and STATE.md are scanned by the doc-links gate, so this file keeps the doc's path
un-backticked until Phase 122 creates it._

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 120 — Import Guard for Non-9v9 Tournaments | 1/1 | Complete    | 2026-10-15 |
| 121 — Trading Card Badge Cap | 1/1 | Complete    | 2026-10-15 |
| 122 — Position Mapping Doc | 1/1 | Complete    | 2026-10-16 |

Phases 1–119 (v0.1–v5.9): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v5.10** (started 2026-10-14). No schema change planned; the next free
migration stays **V18**.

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
- v5.7 archived: 2026-10-02
- v5.8 started: 2026-10-04
- v5.8 archived: 2026-10-04
- v5.9 started: 2026-10-05
- v5.9 archived: 2026-10-09
- v5.10 started: 2026-10-14
