# Requirements: Futbold — v4.3 Test Gate Integrity & Debt Paydown

**Defined:** 2026-08-23
**Core Value:** A team manager can record and share what actually happened in a match, without
spreadsheets and without exposing a minor's data.

**Milestone framing.** Over half of this scope is one defect shape: **gates that do not gate.**
v4.2 kept finding instances one at a time — the last on 2026-08-23, a SIGPIPE race making a
shared test helper report false failures. v4.3 names the shape and closes the known set, then
clears the rest of the todo backlog.

REQ-IDs continue existing category numbering (TEST from 06, OPS from 16, RUN from 05, UX from 10).

---

## v4.3 Requirements

### Test Gate Integrity

- [x] **TEST-07**: `mvn verify` executes the seven `*IT.java` Testcontainers classes, and CI fails
      when any of them fails — so the integration layer gates a deploy instead of silently not
      running. Failsafe is bound in `backend/pom.xml`.

- [x] **TEST-08**: A `verify` run that executes **zero** ITs fails loudly rather than reporting
      success — the non-vacuity guard, so this defect cannot silently return. Same discipline as
      `ci-wiring.test.sh`'s `SUITE_COUNT >= 1` and `doc-links.test.sh`'s path floor.

- [x] **TEST-09**: Every one of the seven ITs is either green in CI or explicitly `@Disabled` with
      a todo naming why — no IT is left in an unknown state. Quarantine is permitted so the phase
      lands bounded; silence is not.

- [x] **TEST-10**: Every `*.test.sh` on disk is invoked by both workflows, with no orphans — the
      gap recorded in the 2026-08-02 todo, closed and guarded. Adversarially proven in 85-05: a
      present-but-unwired probe suite drove `[D-07(1)]`/`[D-11]` to FAIL by name.

- [x] **TEST-11**: Every test suite that must be executable carries the exec bit, enforced rather
      than asserted once — closing the 2026-08-08 todo. Adversarially proven in 85-05: a stripped
      exec bit drove `[D-07(2)]` to FAIL by name.

- [x] **TEST-12**: `ci-wiring.test.sh`'s assertion count is checked against its **real runtime
      count**, not only against the README's quoted figure (V-80-R1). The current check compares
      two static values to each other and cannot detect drift from reality; it has now drifted
      three times (24 vs 26, 26 vs 39, 48 vs 49), which its own comment names as the trigger to
      close this properly.

### Ops Consistency

- [x] **OPS-17**: The backend origin reaching both deploy paths is guarded by a fail-closed
      cross-path consistency check that aborts before the frontend image is built when the
      configured origin disagrees with what `gcloud` resolves — `BACKEND_URL` and `VITE_API_URL`
      deliberately keep their existing names, and the two paths are transitively consistent
      because each compares itself against `gcloud` — closing the 2026-08-07 todo.

- [x] **OPS-18**: The importers' type-to-confirm guard rejects the five libpq
      connection-overriding query parameters (`host`, `hostaddr`, `port`, `dbname`, `service`),
      case-insensitively and before any connection is opened, while permitting `?sslmode=require`
      and other non-overriding parameters — because these importers front production and
      `seed-demo.sh`'s `guard_url()` fronts a local throwaway database (OPS-F1).

- [x] **RUN-06**: The backend and frontend Cloud Run min-instances values are enforced to agree
      across both deploy files by a test, so the always-warm and scale-to-zero decisions cannot
      silently drift apart (RUN-F1).

### Frontend Fixes

- [x] **UX-11**: A long tournament name on `/matches/{id}` is bounded deliberately — truncated or
      wrapped — rather than hard-clipped mid-word. Per CLAUDE.md, the truncating element must not
      be a `<button>`, and the test must assert *which element* carries the class, since jsdom
      cannot observe overflow.

- [x] **UX-12**: Navigating to a new route lands the user at the top of that page rather than
      inheriting the previous page's scroll offset — the defect found entering match detail from
      the cup bracket while scrolled down.

- [x] **UX-13**: The import tables (`ImportHistoryTable`, `ImportPreviewTable`) read as the roster
      treatment — the maroon header and row values still have exactly one definition — restyled in
      place per the `LeagueStandingsTable` precedent (D-03/D-04) rather than by adopting `BrandTable`,
      since `BrandTable` is `hidden md:block` and would remove each table on phones and drop the
      preview's `max-h-72` cap. `PageShell` was already applied to `/import`. See `87-02-SUMMARY.md`.

---

## Satisfied Before Milestone Start

Verified against the live repo during roadmapping (2026-08-23), before any v4.3 work began. These
are **not** unmapped requirements — they were already true, with enforcement already in place. Their
todo files had simply never been moved out of `pending/`, which is what made the backlog look larger
than it was.

- [x] **TEST-13**: No `@MockBean`/`@SpyBean` in `backend/src` (0 hits). Enforced by
      `NoDeprecatedMockAnnotationsTest`. Shipped in v4.2 as BACK-02.

- [x] **TEST-14**: `Player.java` carries both `@Builder.Default` annotations. Enforced by
      `PlayerBuilderDefaultsTest`. Shipped in v4.2 as BACK-03.

A proposed Phase 87 "Backend Hygiene Regression Lock" was dropped at roadmap approval rather than
run as ceremony over already-guarded code; the two stale todos were closed as a quick task.

**Also already satisfied, but still mapped to a phase:** TEST-10 (all 10 suites wired into both
workflows) and TEST-11 (all 10 carry the exec bit) are enforced today by `ci-wiring.test.sh`'s
`[D-07]` block. They stay attached to Phase 85 as standing criteria; that phase's genuine new work
is TEST-12. **Re-verified adversarially, not just observationally, in 85-05** (see
`.planning/phases/85-ci-wiring-integrity/85-05-SUMMARY.md`): a mutation, not just a green run,
now proves each check fails when it should.

---

## Future Requirements

Tracked, deliberately not in this roadmap.

### Product — Stats Presentation

- **UX-F2**: Roster-table treatment for the stats tables (`AggregateStatsTable` — a raw `<table>`,
  not shadcn, so materially more work — plus `TopPerformersTable`, `PositionBreakdownTable`),
  **together with** improving the visualization of the highlighted boxes. Held back from v4.3 by
  explicit decision: this is product work and wants a product-focused milestone, not a paydown one
  where it would be reduced to a table-treatment rollout.

### Deferred with a trigger

- **SEED-002**: Global `/matches` view rework. Converted from UX-F1 at v4.3 scoping — punted until
  the flat cross-tournament list actually becomes unusable as seasons accumulate. Lives in
  `.planning/seeds/` so `/gsd-new-milestone` surfaces it rather than it sitting inert.

- **SEED-001**: GCP identity history scrub. Dormant; fires only if the repo leaves private.

---

## Out of Scope

| Item | Reason |
|------|--------|
| Filing the gsd-core defects upstream | Operator decision 2026-08-22: monitor only, do not file. The todo is a standing monitor, not v4.3 work. |
| Adding filters to, or removing, `/matches` | Explicitly punted 2026-08-23 — neither is wanted yet. Became SEED-002. |
| Stats-table treatment | Held for a product milestone at wider scope (UX-F2 above), not reduced to a rollout here. |
| Retroactive `VALIDATION.md` for phases 79/81/82 | They have real automated coverage; only the traceability doc is missing. Not worth a phase — revisit if a Nyquist audit demands it. |
| New product features | v4.3 is paydown by explicit choice after weighing a return to product work. |

---

## Traceability

Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TEST-07 | Phase 84 | Complete |
| TEST-08 | Phase 84 | Complete |
| TEST-09 | Phase 84 | Complete |
| TEST-10 | Phase 85 | Complete |
| TEST-11 | Phase 85 | Complete |
| TEST-12 | Phase 85 | Complete |
| OPS-17 | Phase 86 | Complete |
| OPS-18 | Phase 86 | Complete |
| RUN-06 | Phase 86 | Complete |
| UX-11 | Phase 87 | Complete |
| UX-12 | Phase 87 | Complete |
| UX-13 | Phase 87 | Complete |
| TEST-13 | — | Complete |
| TEST-14 | — | Complete |

> **Status is an enum the GSD CLI parses — keep provenance out of the cell.**
> `requirements mark-complete` only accepts `Pending` / `Gaps Found` / `In Progress` as
> input, and `revert-phase` only accepts an exact `Complete`. A cell carrying extra text
> matches neither: the row is reported in *no* result bucket (not `already_complete`, not
> `not_found`), so a caller reading those buckets sees a clean result and concludes success.
> Verified against gsd-core 1.11.0 on 2026-08-29. Row notes:
>
> - **TEST-10, TEST-11** — adversarially proven in Phase 85 plan 05: an unwired probe suite
>   reds `[D-07(1)]`/`[D-11]`, and `chmod -x` reds `[D-07(2)]`, both reverted clean. Evidence
>   in `.planning/phases/85-ci-wiring-integrity/85-05-SUMMARY.md`, re-derived independently in
>   `85-VERIFICATION.md`.
> - **TEST-13, TEST-14** — satisfied before this milestone started, by v4.2's BACK-02 and
>   BACK-03; reconfirmed 2026-08-23. Deliberately unmapped to any phase, hence the `—`.

**Coverage:**

- v4.3 requirements: 14 total
- Mapped to phases: 12 (across Phases 84–87)
- Satisfied before milestone start: 2 (TEST-13, TEST-14 — deliberately unmapped, see above)
- Unmapped and unaccounted for: 0 ✓

---
*Requirements defined: 2026-08-23*
