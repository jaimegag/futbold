# Roadmap: Futbold

**Updated:** 2026-09-24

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
- 🚧 **v5.4 v5.3 Residuals & GSD Notes Refresh** — Phases 105–107 (in progress)

---

## Phases

**Active milestone: v5.4 v5.3 Residuals & GSD Notes Refresh** — Phases 105–107, 7/7 requirements
mapped. All three phases are complete; next Flyway migration is **V16** (still free — no schema
change is in scope this milestone). Phases 105 (2026-09-24), 106 (2026-09-25) and 107 (2026-09-26) are
complete. The milestone is ready for `/gsd-audit-milestone`, then `/gsd-complete-milestone`.

- [x] **Phase 105: Top Performers Podium Cleanup** - Accessible "+N more" controls, drop the unused `place` field, honest test title (completed 2026-09-24)
- [x] **Phase 106: Match Timeline Substitution Accessibility & Refactor** - aria-live hidden-count announcement, browser-verified hidden-only state, unified message logic (completed 2026-09-25)
- [x] **Phase 107: GSD Core Notes Refresh** - Re-check and correct the five stale D-101-14 CLAUDE.md claims (completed 2026-09-26)

_All phases 1–104 (v0.1–v5.3) are complete and archived — per-milestone detail lives in
`.planning/milestones/`, e.g. `v5.3-ROADMAP.md` for the phases 102–104 breakdown._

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

### Phase 105: Top Performers Podium Cleanup

**Goal**: A screen-reader user can operate and tell apart every podium "+N more" control, and the
podium's types and tests match what it actually renders.
**Depends on**: Nothing (first phase of v5.4)
**Requirements**: STAT-20, STAT-21, TEST-23
**Success Criteria** (what must be TRUE):

  1. Each podium "+N more"/"Show less" button carries an `aria-label` naming its card and rank
     (e.g. "Show 4 more top scorers tied at 5 goals") and reports `aria-expanded` matching its
     open/closed state.
  2. `PerformerRank` has no `place` field, `rankPlayers` no longer computes one, and every test that
     previously read `place` now asserts on rendered output instead — with no visible change.
  3. The `TopPerformersTable` name-sort test's title describes what the test actually proves and no
     longer claims "case-insensitive"; the comparator itself is unchanged.
  4. `cd frontend && npm run lint && npm run test && npm run build` is green.

**Plans**: 1/1 plans executed
**UI hint**: yes

Plans:
**Wave 1**

- [x] 105-01-PLAN.md — per-card/per-rank `aria-label` on the podium "+N more" / "Show less" toggle
  (tracer, red-first, 14 name queries migrated), then drop `PerformerRank.place` and rename the
  name-sort test title, with the full frontend gate (STAT-20, STAT-21, TEST-23)

### Phase 106: Match Timeline Substitution Accessibility & Refactor

**Goal**: The "Show substitutions" toggle communicates its effect to screen-reader users, the
hidden-only timeline state is confirmed in a real browser, and the timeline's message logic is
structurally unified with no behavior change.
**Depends on**: Nothing (independent of Phase 105 — different component, `MatchEventTimeline`)
**Requirements**: MATCH-13, MATCH-14, MATCH-15
**Success Criteria** (what must be TRUE):

  1. `MatchEventTimeline`'s empty-state and substitutions-hidden messages are produced by one
     state-to-message map or sub-component instead of separate early returns, and the existing
     tests stay green without edits to their assertions.
  2. When "Show substitutions" is unchecked on `/matches/:id`, a visually hidden
     `aria-live="polite"` region announces "N substitutions hidden"; the region is silent while
     substitutions are shown.
  3. On a throwaway match containing only substitution events, the substitutions-off state is
     confirmed in a real browser at 1280px and 390px — the message reads correctly next to the
     checkbox row — and the throwaway match/events are removed afterward.
  4. `cd frontend && npm run lint && npm run test && npm run build` is green.

**Plans**: 2/2 plans executed
**UI hint**: yes

Plans:
**Wave 1**

- [x] 106-01-PLAN.md — single post-guard render path with a local `TimelineMessage` sub-component
  and a polite `sr-only` live region announcing "N substitutions hidden" (tracer, red-first,
  node-identity and mutation red-checks), then the edge tests, D-04 diff proof and full frontend
  gate (MATCH-13, MATCH-15)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 106-02-PLAN.md — Claude-in-Chrome check of the substitutions-only, toggle-off state at
  proven 1280px and 390px viewports on a `ZZ throwaway 106` match seeded through the UI, then API
  cleanup with a before/after database snapshot (MATCH-14)

### Phase 107: GSD Core Notes Refresh

**Goal**: CLAUDE.md's gsd-core claims accurately reflect the installed 1.14.0 tree, with no stale
"not re-checked" markers left behind.
**Depends on**: Nothing (docs-only, independent of Phases 105–106)
**Requirements**: DOC-18
**Success Criteria** (what must be TRUE):

  1. Each of the five CLAUDE.md claims marked "Not re-checked against the installed 1.14.0"
     (D-101-14) has been re-probed against the installed gsd-core tree, located by content rather
     than by line number.
  2. Every claim that still holds is updated to say so plainly; every claim that no longer holds is
     deleted rather than reworded into something unfalsifiable.
  3. No "not re-checked against the installed 1.14.0" marker remains anywhere in CLAUDE.md.
  4. The `2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0` todo is moved to
     `.planning/todos/completed/`.
**Plans**: 2/2 plans executed

Plans:
**Wave 1**

- [x] 107-01-PLAN.md — re-probe all six D-101-14 markers (D-01) against the installed gsd-core
  1.14.0 tree. A tracer runs the phase.complete probe in a throwaway worktree for C3 end to end,
  then source reads cover C1, C2 and C4-C6. Each claim is stated plainly or deleted, with content
  anchors instead of line numbers. The folded todo moves to `completed/` via `git mv`, and
  doc-links is gated in a clean worktree (DOC-18)
- [x] 107-02-PLAN.md — gap closure (one round): close the four 107-VERIFICATION gaps with
  source-re-checked CLAUDE.md edits — C1 `status: planning` mechanism (WR-01), delete the C2
  item-1 universal claim (WR-02), restore the under-select warning sentence (WR-04), explicit
  107-01-SUMMARY citation (WR-05); remaining review items recorded as named residuals (DOC-18)

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 105 — Top Performers Podium Cleanup | 1/1 | Complete    | 2026-09-24 |
| 106 — Match Timeline Substitution Accessibility & Refactor | 2/2 | Complete    | 2026-09-25 |
| 107 — GSD Core Notes Refresh | 2/2 | Complete    | 2026-09-26 |

Phases 1–104 (v0.1–v5.3): all complete — see `.planning/milestones/` for per-milestone detail.

**Active milestone: v5.4 v5.3 Residuals & GSD Notes Refresh** (Phases 105–107). Next Flyway
migration is **V16** (still free).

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
