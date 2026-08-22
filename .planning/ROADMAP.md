# Roadmap: Futbold

**Updated:** 2026-08-22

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

---

## Phases

_Prior milestones (v0.1–v4.2) archived — see `.planning/milestones/`._

<details>
<summary>✅ v4.2 Debt Paydown, Ops Hardening & UX Fixes (Phases 78–83) — SHIPPED 2026-08-22</summary>

**Milestone Goal:** Clear the entire pending-todo backlog, harden the destructive-import guard and the repo's cloud identity, and fix three carried UX defects — no new product surface.

- [x] **Phase 78: Import Guard Hardening** — Fix all four degenerate-URL shapes in `confirm-target.sh` and close AR-01 with a runtime sentinel — 3 plans ✓ 2026-08-06 (verified, UAT 16/16, threats_open 0, nyquist_compliant — reconciled at close)
- [x] **Phase 79: Cloud Identity De-hardcoding** — Parameterize the Cloud SQL instance/database and scrub hardcoded GCP identity from the deployment path — 5 plans ✓ 2026-08-08 (verified, UAT 21/21, threats_open 0)
- [x] **Phase 80: CI Test Coverage & Documentation** — Wire every `*.test.sh` suite into both CI workflows, retrofit shared helpers, document `scripts/__tests__/` — 3 plans ✓ 2026-08-15 (verified, threats_open 0, nyquist partial — V-80-R1 accepted manual-only)
- [x] **Phase 81: Backend Hygiene** — Replace `@MockBean` with `@MockitoBean` and close the Lombok `@Builder.Default` gaps — 2 plans ✓ 2026-08-17 (verified, threats_open 0)
- [x] **Phase 82: Frontend UX Fixes** — Gate `LeagueStandingsTable` on `useCanWrite()`, fix mobile card-stack row heights, fix match-detail back-navigation — 2 plans ✓ 2026-08-18 (verified, UAT 4/4, threats_open 0)
- [x] **Phase 83: GSD Core Tooling Defects** — Triage three gsd-core defects upstream, patch only what triage left unfixed and blocking — 3 plans ✓ 2026-08-22 (verified, UAT 1/1, threats_open 0)

Full detail: `.planning/milestones/v4.2-ROADMAP.md` · Audit: `.planning/milestones/v4.2-MILESTONE-AUDIT.md` (passed, 14/14)

</details>

<details>
<summary>✅ v4.1 Design Consistency, Match Events UX & Guard Extraction (Phases 75–77) — SHIPPED 2026-08-03</summary>

- [x] **Phase 75: Table Design Rollout** — Roll the approved roster table treatment out to matches, tournaments, and tournament-detail tables, sketch-gated — 5 plans ✓ 2026-07-31 (verified 5/5, UAT 8/8, threats_open 0, UI audit 18/24, nyquist_compliant)
- [x] **Phase 76: Match Events Timeline** — Replace the raw edit grid with a read-first chronological timeline for all viewers, sketch-gated, with an editor toggle — 4 plans ✓ 2026-08-02 (verified 5/5, UAT 12/12, threats_open 0, UI audit 21/24 with all 3 findings fixed)
- [x] **Phase 77: DB Import Guard Extraction** — Close the `db-import-cloudsql.sh` coverage gap, then extract the duplicated type-to-confirm guard with unmodified-suite proof — 4 plans ✓ 2026-08-02 (verified 4/4, UAT 6/6, threats_open 0 with AR-01 accepted)

Full detail: `.planning/milestones/v4.1-ROADMAP.md` · Audit: `.planning/milestones/v4.1-MILESTONE-AUDIT.md` (passed, 14/14)

</details>

---

## Progress

Phases 1–83 (v0.1–v4.2): all complete — see `.planning/milestones/` for per-milestone detail.

**Next milestone:** not yet defined. Run `/gsd-new-milestone` to scope v4.3.

---

## Backlog

_(empty)_

---
*Roadmap created: 2026-02-27*
*v0.1 archived: 2026-03-02*
*v1.0 archived: 2026-03-08*
*v1.1 archived: 2026-03-13*
*v1.2 archived: 2026-03-19*
*v1.3 archived: 2026-03-22*
*v1.4 archived: 2026-03-25*
*v1.5 archived: 2026-03-27 (includes Phase 999.1 backlog)*
*v1.6 archived: 2026-04-02*
*v2.0 archived: 2026-04-11*
*v2.1 archived: 2026-04-15*
*v2.2 archived: 2026-04-21*
*v2.3 archived: 2026-04-27*
*v2.4 archived: 2026-05-04*
*v2.5 archived: 2026-06-01*
*v2.6 archived: 2026-06-08*
*v2.7 archived: 2026-06-12*
*v2.8 archived: 2026-06-17*
*v2.9 archived: 2026-06-19*
*v3.0 archived: 2026-06-23*
*v3.1 archived: 2026-06-25*
*v3.2 archived: 2026-06-27*
*v3.3 archived: 2026-07-01*
*v3.4 started: 2026-07-01*
*v3.4 archived: 2026-07-05*
*v3.5 started: 2026-07-07*
*v3.5 archived: 2026-07-12*
*v3.6 started: 2026-07-12*
*v3.6 archived: 2026-07-16*
*v4.0 started: 2026-07-18*
*v4.0 archived: 2026-07-26*
*v4.1 started: 2026-07-27*
*v4.1 archived: 2026-08-03*
*v4.2 started: 2026-08-04*
*v4.2 archived: 2026-08-22*
