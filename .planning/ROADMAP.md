# Roadmap: Futbold

**Updated:** 2026-09-27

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
- 🚧 **v5.6 Player Page Responsive Polish** — Phases 110–111 (in progress)

---

## Phases

_Phases 1–109 (v0.1–v5.5) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.5-ROADMAP.md` for the phases 108–109 breakdown._

**Active milestone: v5.6 Player Page Responsive Polish** (Phases 110–111). Next Flyway migration is
**V16** — still free, since this milestone is frontend-only (no backend/schema change).

- [x] **Phase 110: Player Page Responsive Layout** - Tournament dropdown no longer cropped below 360px; Pitch view bubbles scale with the pitch at 640px and wider (completed 2026-09-27)
- [x] **Phase 111: Copy Link Feedback** - Copy button in the Player link/QR dialog shows a checkmark + "Copied" confirmation, or a visible error on failure (completed 2026-09-30)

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

### Phase 110: Player Page Responsive Layout

**Goal**: On `/players/{id}` (manager, session-viewer, and token layouts), the Tournament filter
dropdown is usable at narrow viewports and the Pitch view's position bubbles scale with the pitch
at wide viewports — closing the two known layout rough edges on the player page.

**Depends on**: Nothing (first phase of v5.6)

**Requirements**: VIEW-16, VIEW-17, VIEW-18

**Success Criteria** (what must be TRUE):
  1. At a real browser viewport of 360px (the narrowest common phone width) on `/players/{id}`, in all three
     reachable layouts (manager, session-viewer, token), opening the Tournament filter dropdown
     shows the whole menu — not cropped on the right — because the filter moves onto its own row at
     narrow widths, the way `/matches` already does.
  2. `/cards`, `/stats`, and `/matches` are unmodified by this phase's dropdown fix — their filter
     rows render exactly as before, spot-checked in a real browser.
  3. On `/players/{id}` with Pitch selected, at 640px and wider in a real browser, the position
     bubbles and their labels are sized relative to the pitch's own width, keeping the same visual
     proportions the pitch already has below 640px (instead of the fixed px sizing tuned for
     `/stats`' 168–330px grid cards).
  4. On `/stats` with Pitch selected, at 640px and wider in a real browser, each pitch card keeps
     the same proportions it has below 640px (VIEW-18). Amended at UAT, 2026-09-27: this criterion
     previously required `/stats` to stay unchanged; the operator reversed that after comparing
     the two sizings side by side.
  5. `cd frontend && npm run lint && npm run test && npm run build` all pass (CLAUDE.md frontend
     test gate).

**Plans**: 3/3 plans complete (110-03 is the G-110-4 gap closure)

**UI hint**: yes (waived per 110 D-08 — planned with `--skip-ui`)

Plans:
**Wave 1**

- [x] 110-01-PLAN.md — Filter row stacks below md on the player page (VIEW-16): filterRow classes pinned by F1, a blocking 320px real-browser checkpoint in manager/viewer/token layouts, the D-04 opt-in prop on MultiSelectDropdown only if that measurement still misses, /cards /stats /matches spot-checks

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 110-02-PLAN.md — Player-page pitch keeps phone proportions at 640px and wider (VIEW-17): PositionPitchCard `sizing` prop (fluid) passed only by PlayerPitchView, /stats default path pinned, UAT ratio check and /stats before/after (wave 2, after 110-01)

**Wave 3** *(gap closure, G-110-4 from UAT; runs alone under `--gaps-only`)*

- [x] 110-03-PLAN.md — /stats pitch keeps its below-640px proportions at 640px and wider (VIEW-18): PositionPitchCard gets one card-relative cqw sizing, and the viewport gate, the `sizing` prop and the desktop px formula are deleted (dissolves IN-01). The /stats tests are re-pinned red-first. UAT browser check on /stats at 639/640/1024/1440 and a player-page re-check

### Phase 111: Copy Link Feedback

**Goal**: Clicking Copy in the Player link / QR dialog gives the user visible confirmation of
success or failure, with no new toast dependency.

**Depends on**: Nothing (independent of Phase 110 — separate component: `GetLinkDialog`, not
`MultiSelectDropdown` or `PositionPitchCard`)

**Requirements**: SHARE-03

**Success Criteria** (what must be TRUE):
  1. In the Player link / QR dialog (reachable from `/roster` and from `/players/{id}`), clicking
     the Copy button swaps its icon to a checkmark and its label to "Copied" for about 2 seconds,
     then reverts to the normal Copy icon and label.
  2. If `navigator.clipboard.writeText` rejects (clipboard write fails), the user sees a visible
     inline error message instead of no feedback at all.
  3. No toast library or other new dependency is introduced — the feedback renders inline inside the
     existing dialog, matching the QR-download error pattern already in the same file.
  4. `cd frontend && npm run lint && npm run test && npm run build` all pass (CLAUDE.md frontend
     test gate).

**Plans**: 2/2 plans complete (111-02 is the G-111-4 gap closure)

**UI hint**: yes

Plans:
**Wave 1**

- [x] 111-01-PLAN.md — Copy button feedback in GetLinkDialog (SHARE-03). Tracer: the success path, where Check and "Copied" show for 2000ms and a repeat click restarts the window (D-01, D-02, D-08). Then the failure path: an inline role=alert error under the URL row that also selects the link, with a missing Clipboard API treated as a failure (D-03 to D-07). Then the close and Regenerate resets (D-09). Red-first tests C0 to C6, the full frontend gate, and end-of-phase browser checks at desktop and 320px

**Wave 2** *(gap closure, G-111-4 from UAT; runs alone under `--gaps-only`)*

- [x] 111-02-PLAN.md — Copy/Copied button stays inside the Get Link dialog at 360px (G-111-4): min-w-0 on DialogContent's grid item and pr-8 on the title (Phase 92-04 pattern, dialog.tsx untouched), red-checked class-placement tests C9/C10, the frontend gate, a blocking real-browser right-edge-vs-content-box measurement at 360px and desktop in both label states, and UC-4 amended (UC-6 added)

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 110 — Player Page Responsive Layout | 3/3 | Complete    | 2026-09-27 |
| 111 — Copy Link Feedback | 2/2 | Complete    | 2026-09-30 |

Phases 1–109 (v0.1–v5.5): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v5.6** (started 2026-09-27). Next Flyway migration is **V16** (still free — this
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
