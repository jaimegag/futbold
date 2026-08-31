# Phase 87: Frontend Fixes - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-30
**Phase:** 87-Frontend Fixes
**Areas discussed:** Back-link scroll (UX-12), ImportHistoryTable depth, ImportPreviewTable in dialog, Import test coverage

---

## Area selection

Presented four gray areas; the user selected **all four**. UX-11 was presented as already decided
by its source todo and was not selected for discussion (re-offered at the close and declined again).

Three on-disk findings were surfaced before selection, each of which changed the shape of the work:

1. `BrandTable` is `hidden md:block` (`brand-table.tsx:44`) — every converted caller pairs it with a
   `md:hidden` card stack, so a bare swap removes the table on mobile.
2. Phase 82's `← Back` is a `<Link to={back.to}>` (`MatchDetailPage.tsx:220,232`), i.e. a **PUSH** —
   so criterion 2's POP clause does not cover the case the source todo warns about.
3. There are **zero** import tests in the repo, so criterion 3's "no behavior regression" had no net.

---

## Back-link scroll (UX-12)

**Q1 — Clicking `← Back` from match detail is a PUSH. Under a plain PUSH-resets rule it lands you at
the top of the cup bracket instead of on the row you came from. How should that case behave?**

| Option | Description | Selected |
|--------|-------------|----------|
| Accept it — top is fine | Plain rule: reset on PUSH/REPLACE, preserve on POP. Smallest, most predictable rule; matches criterion 2 as written. Cost: Phase 82's back link becomes less useful on the cup bracket, the page that surfaced the bug. | ✓ |
| Special-case the back link | Mark back-link navigations (`state: { restoreScroll: true }`) and skip the reset. Cost: a second piece of navigation state, and it only restores if the browser still holds the offset — it may not, since this is a PUSH to a fresh entry. | |
| Change back link to `navigate(-1)` | Makes `← Back` a real POP so the browser restores scroll natively. Cost: reopens Phase 82 D-03, which rejected it (dead-ends on direct entry; steps back into the import dialog from the import flow). | |

**User's choice:** Accept it — top is fine.
**Notes:** Became **D-01**. The user took a known ergonomic cost over adding navigation state.

**Q2 — jsdom has no layout engine and doesn't implement `window.scrollTo`. What proves UX-12?**

| Option | Description | Selected |
|--------|-------------|----------|
| Spy on `window.scrollTo` | Stub with `vi.fn()`, drive a MemoryRouter through PUSH and POP, assert fired-on-PUSH / not-fired-on-POP. Asserts the one branch that can regress without pretending to observe layout. Mirrors the repo's existing `scrollIntoView` stubs. | ✓ |
| Spy + manual browser UAT | The spy test plus a recorded manual pass on `/roster` and the cup bracket in both directions. Cost: a UAT step that has to actually be run. | |
| No new test — lint/build only | Cheapest. Cost: nothing stops a later refactor dropping the POP branch. | |

**User's choice:** Spy on `window.scrollTo`.
**Notes:** Became **D-02**. UAT still happens via `/gsd-verify-work`; it is not phase work.

**Left to Claude:** mount point (`App.tsx`, inside `<BrowserRouter>` above `<Routes>`) and instant
rather than smooth scroll — stated explicitly and not contested.

---

## ImportHistoryTable depth

**Q1 — How far does ImportHistoryTable's conversion go?**

| Option | Description | Selected |
|--------|-------------|----------|
| LeagueStandingsTable precedent | Restyle in place with `BRAND_TABLE_HEADER_CLASS` + `BRAND_TABLE_ROW_CLASS` and the rounded/bordered shell; keep the raw `<table>`. No TanStack, no card stack. The maroon value keeps one definition — what D-11 protects. | ✓ |
| Full BrandTable adoption | Grow a `useReactTable` instance + column defs, mount `<BrandTable>`. Cost: roughly doubles a 46-line read-only component, and needs a new card stack or `/import` history vanishes on phones. | |
| BrandTable + card stack, full parity | Maximum consistency. Cost: the largest change in the phase, on the lowest-traffic surface. | |

**User's choice:** LeagueStandingsTable precedent.
**Notes:** Became **D-03**. Phase 75's D-11/D-16 carve-out was presented as directly analogous
(46-line read-only raw table, 4 columns, unsorted, manager-only page) and accepted on that basis.

**Q2 — What does the restyle include, given the empty state sits outside the table and the filename
cell already truncates?**

| Option | Description | Selected |
|--------|-------------|----------|
| Header + shell + rows; keep empty state as-is | Shared classes on `<thead>` row and data rows, rounded/bordered + `overflow-x-auto` shell. Early-return `<p>` empty state and truncating filename cell untouched. Zero behavior change; smallest verifiable diff. | ✓ |
| Also move empty state in-table | Mirror BrandTable's own `colSpan={4}` centered empty row. More faithful. Cost: changes what renders on the empty path — the one behavior a test would pin. | |
| You decide | Smallest change that reads as the roster treatment; judgment on the empty state. | |

**User's choice:** Header + shell + rows; keep empty state as-is.
**Notes:** Became **D-03a**.

---

## ImportPreviewTable in dialog

**Q1 — Swapping in `<BrandTable>` drops the `max-h-72` scroll cap and hides the preview below `md`.
How should ImportPreviewTable be handled?**

| Option | Description | Selected |
|--------|-------------|----------|
| Restyle in place, same as history | Keep its own Table markup and the `max-h-72` container; apply the two shared class constants. Both import tables take the identical route; scroll cap, mobile rendering and the per-row Select overrides all untouched. | ✓ |
| Extend BrandTable with `maxHeight` + a no-hide escape | Puts the preview on the real shared component. Cost: modifies a component consumed by all seven manager pages to serve one dialog; every existing caller becomes a regression surface. | |
| Swap to BrandTable as-is | Literal reading of criterion 3. Cost: preview unusable on a phone; a long CSV pushes Confirm/Cancel out of reach — a real behavior regression, which criterion 3 also forbids. | |

**User's choice:** Restyle in place, same as history.
**Notes:** Became **D-04**. This also corrects the source todo, which characterises this component
as close to a drop-in swap.

**Q2 — D-04 means neither table consumes BrandTable, so criterion 3 and UX-13 are no longer
satisfiable as written. Follow the Phase 85/86 precedent and restate in-phase?**

| Option | Description | Selected |
|--------|-------------|----------|
| Restate in-phase, same pattern | Amend ROADMAP criterion 3 and UX-13 to the property actually required, with D-03/D-04 rationale and a pointer to shipped evidence. Note PageShell is already applied to `/import`. | ✓ |
| Leave criteria, explain in SUMMARY only | Less doc churn. Cost: the roadmap keeps asserting a mechanism deliberately not built — the drift 85/86 restated to avoid. | |
| Reconsider — make BrandTable adoption real | Reopens D-03/D-04. | |

**User's choice:** Restate in-phase, same pattern.
**Notes:** Became **D-05**.

---

## Import test coverage

**Q1 — There are zero import tests today. Given the diffs are now styling-only, what does criterion
3's "no behavior regression" need?**

| Option | Description | Selected |
|--------|-------------|----------|
| Thin styling assertions only | One small test per import table asserting the header row carries `BRAND_TABLE_HEADER_CLASS` and rows carry the row class — what `LeagueStandingsTable.test.tsx` already does for header treatment. Proportionate; pins the one thing this phase changes. | ✓ |
| Styling + characterize the Select overrides | Plus RTL coverage of `resolvedOverrides` / `onOverrideChange` written before the restyle. Cost: a test file likely larger than the 163-line component it guards, for behavior this phase does not touch. | |
| No new tests — gate on lint/build/UAT | Cheapest, defensible for pure styling. Cost: nothing pins the treatment. | |

**User's choice:** Thin styling assertions only.
**Notes:** Became **D-06**. D-03/D-04 having reduced both diffs to styling-only was presented as
what changed the risk calculus; CLAUDE.md calibration rule 3 (a guard may not outgrow what it
guards) was the stated ground.

---

## Close

Offered a final chance to discuss UX-11 (ellipsis vs wrap, the `max-w` bound, whether to add a
`title` attribute). Declined — "I'm ready for context". UX-11 is therefore captured as **D-07/D-08**
carried forward verbatim from its source todo, with ellipsis-over-wrap recorded as Claude's
discretion.

## Claude's Discretion

- UX-12 mount point (`App.tsx` inside `<BrowserRouter>`, above `<Routes>`) and instant scroll mode.
- UX-11 ellipsis vs wrap, the `max-w` value, and whether to add a `title` attribute — offered twice,
  declined both times.
- Exact class composition for D-03a / D-04.

## Deferred Ideas

- Full `BrandTable` adoption for the import tables, with mobile card stacks — declined under
  D-03/D-04 as disproportionate for a manager-only page.
- `maxHeight` / no-hide props on `BrandTable` — declined under D-04; revisit only with a second caller.
- RTL characterization coverage of the import mapping flow — declined under D-06, but noted as a
  standing gap independent of this phase.
