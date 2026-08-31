# Phase 87: Frontend Fixes - Context

**Gathered:** 2026-08-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Close three carried frontend defects with **no new product surface**:

1. **UX-11** — the `/matches/{id}` header tournament `<Badge>` clips a long name mid-word with no
   ellipsis affordance.
2. **UX-12** — the app has no scroll handling on navigation at all, so every forward route change
   inherits the previous page's scroll offset.
3. **UX-13** — `ImportHistoryTable` and `ImportPreviewTable` are the last two tables not carrying
   the v4.0/v4.1 roster-table treatment.

**Not in this phase:** any new capability; restyling beyond these three fixes; changes to
`badgeVariants` or to `BrandTable` itself; any change to import *behavior* (upload, mapping,
override resolution, confirm) — this phase touches the import tables' presentation only.

**Framing note:** all three are pre-existing defects filed out of Phase 82 UAT (UX-11, UX-12) and
the v4.2 deferred list (UX-13). None is a Phase 82 regression.

</domain>

<decisions>
## Implementation Decisions

### UX-12 — scroll reset on route navigation

- **D-01: Plain rule — reset on `PUSH`/`REPLACE`, preserve on `POP`. The in-app back link landing
  at the top of its origin is ACCEPTED, not special-cased.**
  This is the non-obvious part of UX-12 and it must not be re-litigated in planning. Phase 82's
  `← Back` affordance is a `<Link to={back.to}>` (`MatchDetailPage.tsx:220,232`), **not**
  `navigate(-1)` — so `useNavigationType()` reports `PUSH` for it, exactly as for a fresh forward
  navigation. A PUSH-resets rule therefore scrolls the cup bracket you came from back to the top.
  The browser's own back button is a genuine `POP` and keeps its position either way.
  **Rejected:** marking back-link navigations with an extra `location.state` flag
  (`{ from, restoreScroll: true }`) and skipping the reset for them — a second piece of navigation
  state, and it only restores if the browser still holds an offset for what is in fact a PUSH to a
  fresh history entry; changing `← Back` to `navigate(-1)` — reopens Phase 82 **D-03**, which
  rejected it because it dead-ends on direct entry with no history and steps back *into the import
  dialog* from the import flow.
  — **Reversibility:** reversible.

- **D-02: Prove UX-12 with a `window.scrollTo` spy over both navigation types.**
  Stub `window.scrollTo` with `vi.fn()` (jsdom does not implement it), drive a `MemoryRouter`
  through a `PUSH` and a `POP`, and assert it fires on `PUSH` and does **not** fire on `POP`. This
  asserts the one branch that can regress without pretending to observe layout — jsdom has no
  layout engine, per CLAUDE.md's G-82-B lesson. The repo already stubs `scrollIntoView` this way
  (`MatchDetailPage.test.tsx:141`, `PlayerDetailPage.test.tsx:113-114`).
  **Rejected:** spy test *plus a mandated* manual browser UAT step (UAT already happens via
  `/gsd-verify-work`; mandating it as phase work double-counts it); no test at all (nothing stops a
  later refactor dropping the `POP` branch and silently regressing back navigation app-wide).
  — **Reversibility:** reversible.

### UX-13 — import tables on the roster treatment

- **D-03: `ImportHistoryTable` is restyled IN PLACE on the `LeagueStandingsTable` precedent — it
  does NOT consume `BrandTable`.**
  Import `BRAND_TABLE_HEADER_CLASS` + `BRAND_TABLE_ROW_CLASS` from
  `components/ui/brand-table.tsx`, apply them to the existing `<thead>` row and data rows, and wrap
  the raw `<table>` in the treatment's `rounded-md border overflow-hidden` + `overflow-x-auto`
  shell. **No `useReactTable` instance, no column defs, no mobile card stack.** This is exactly the
  carve-out Phase 75 already made as **D-11/D-16** for `LeagueStandingsTable`, and for the same
  reason: the maroon value still has precisely one definition, which is what D-11 protects. The
  component is 46 lines, read-only, 4 columns, unsorted, on a manager-only page.
  **Rejected:** full `BrandTable` adoption — it would roughly double a 46-line read-only component
  *and*, because `BrandTable` is `hidden md:block` (`brand-table.tsx:44`), would require a new
  `md:hidden` card stack or `/import`'s history vanishes on phones; `BrandTable` + full card-stack
  parity — the largest change in the phase, on the lowest-traffic surface in the app.
  — **Reversibility:** reversible.

- **D-03a: Scope of the restyle — header, row and shell classes ONLY.**
  Leave the early-return `<p>No imports yet</p>` empty state (`ImportHistoryTable.tsx:9-11`) and
  the `max-w-[200px] truncate` + `title` filename cell untouched. Visual parity with zero behavior
  change and the smallest verifiable diff.
  **Rejected:** mirroring `BrandTable`'s in-table empty state (a `colSpan={4}` centered row under
  the maroon header) — more faithful to `BrandTable`, but it moves what renders on the empty path,
  which is the one behavior a test would pin.
  — **Reversibility:** reversible.

- **D-04: `ImportPreviewTable` takes the IDENTICAL route — restyle in place, not a `BrandTable`
  swap.**
  The source todo calls this one "close to a drop-in swap" because the component already owns a
  `useReactTable` instance and imports the shadcn `Table` primitives. On disk it is not: it renders
  inside `ImportDialog`'s `<DialogContent className="max-w-4xl">` (`ImportDialog.tsx:229,377`)
  wrapped in its own `max-h-72 overflow-y-auto border rounded` scroll cap. Keep that markup and
  that container; apply the two shared class constants. The per-row `Select` overrides
  (`resolvedOverrides` / `onOverrideChange`) are not touched.
  **Rejected:** extending `BrandTable` with `maxHeight` and a no-hide escape hatch — it modifies a
  component consumed by all seven manager pages to serve one dialog, growing a shared abstraction
  past what it guards and making every existing caller a regression surface; swapping to
  `BrandTable` as-is — drops the `max-h-72` cap so a long CSV pushes Confirm/Cancel off-screen, and
  hides the preview entirely below `md`, i.e. a real behavior regression, which criterion 3 itself
  forbids.
  — **Reversibility:** reversible.

- **D-05: Restate ROADMAP criterion 3 and UX-13's REQUIREMENTS.md text IN-PHASE, following the
  Phase 85/86 precedent.**
  D-03 and D-04 together mean neither import table consumes `BrandTable`, so criterion 3's and
  UX-13's shared wording — "carry the same `BrandTable`/`PageShell` roster-table treatment" — names
  a mechanism that was deliberately not built and is not satisfiable as written. Amend both to the
  property actually required: *the import tables read as the roster treatment, and the maroon
  header and row values still have exactly one definition* — with the D-03/D-04 rationale inline
  and a pointer to the shipped evidence. This is the same in-phase restatement pattern used at
  `ROADMAP.md:210-212` for Phase 86 criteria 2, 3 and 4.
  **Also note:** `PageShell` is **already applied** to `/import` (`ImportPage.tsx:18`), so that half
  of the criterion is already true and requires no work — say so explicitly in the restatement
  rather than leaving it ambiguous.
  **Rejected:** recording the divergence in the plan SUMMARY only — leaves the roadmap asserting a
  mechanism that was not built, the exact drift 85 and 86 restated to avoid; reopening D-03/D-04 to
  force real `BrandTable` adoption.
  — **Reversibility:** reversible.

- **D-06: Thin styling assertions only — do NOT characterize the import flow first.**
  There are **zero** import tests in the repo today (no `ImportDialog`, `ImportPreviewTable` or
  `ImportHistoryTable` test file exists). Because D-03/D-04 make both diffs styling-only — no
  TanStack instance added, no markup restructure, no prop touched — criterion 3's "no behavior
  regression" is satisfied by pinning the treatment, not the flow. Add one small test per import
  table asserting the header row carries `BRAND_TABLE_HEADER_CLASS` and data rows carry the row
  class, mirroring what `LeagueStandingsTable.test.tsx` already does for header treatment.
  **Rejected:** writing RTL characterization coverage of `resolvedOverrides`/`onOverrideChange`
  (MATCHED / AMBIGUOUS / UNRECOGNIZED / skip / guest) before the restyle — a test file likely
  larger than the 163-line component it guards, covering behavior this phase does not touch, which
  is the CLAUDE.md proportionality ceiling (rule 3) being breached; no new tests at all — nothing
  would pin the treatment, so a later edit could quietly drop the maroon header unnoticed.
  — **Reversibility:** reversible.

### UX-11 — tournament badge clipping (carried forward, not re-discussed)

- **D-07: The fix shape is already locked by the source todo and is NOT an open question.**
  Give the badge a `max-w-` bound plus `text-ellipsis` **at the call site**
  (`MatchDetailPage.tsx:254-256`). Do **NOT** change `badgeVariants` — `overflow-hidden` there is
  load-bearing for every other badge in the app, and every other badge is short bounded content.
  **Do not copy Phase 82's G-82-B inner-span pattern.** That defect was specific to a `<button>`'s
  anonymous inner box; shadcn `Badge` renders a `<span>` (`badge.tsx:38`, `Comp = asChild ?
  Slot.Root : "span"`), so the ordinary `truncate`/`text-ellipsis` route works directly here.
  — **Reversibility:** reversible.

- **D-08: The test asserts WHICH element carries the truncation class, not merely that the class
  exists.** Per criterion 1 and CLAUDE.md: a class-presence assertion passed for the entire life of
  the G-82-B bug. Assert the truncating element's `tagName` is the Badge's `SPAN` (and explicitly
  not `BUTTON`). `MatchDetailPage.test.tsx` already exists and is the home for this.
  — **Reversibility:** reversible.

### Claude's Discretion

- **UX-12 mount point and scroll mode** — mount `<ScrollToTop />` inside `<BrowserRouter>` above
  `<Routes>` in `App.tsx` so it covers the standalone `/login` and `/players/:id` routes as well as
  the `ManagerLayout` shell; use instant scroll, not smooth.
- **UX-11 ellipsis vs wrap, and the `max-w` value** — the user was offered this and declined to
  discuss it. Default to **ellipsis** with a viewport-appropriate bound, since the badge sits in a
  `shrink-0` flex row (`MatchDetailPage.tsx:247`) beside the Edit button. Wrap is acceptable if
  ellipsis proves visually worse; adding a `title` attribute carrying the full tournament name is
  optional and at the implementer's discretion.
- **D-03a/D-04 exact class composition** — take the smallest change that makes each table read as
  the roster treatment.

### Folded Todos

All three pending frontend todos are folded — they ARE this phase's scope (each carries
`resolves_phase: 87`):

- **`.planning/todos/pending/2026-08-18-match-detail-tournament-badge-clips-mid-word.md`** — UX-11.
  Supplies the cause (`badgeVariants` has `whitespace-nowrap shrink-0 overflow-hidden` but no
  `text-ellipsis`), the fix shape, and the "do not copy G-82-B" caution. Source of D-07.
- **`.planning/todos/pending/2026-08-18-no-scroll-reset-on-route-navigation.md`** — UX-12. Supplies
  the `<BrowserRouter>`-means-no-`<ScrollRestoration>` constraint and the blanket-scroll-to-top
  caution. Source of D-01/D-02.
- **`.planning/todos/pending/2026-08-30-import-tables-not-on-brandtable-treatment.md`** — UX-13.
  Filed specifically so the conversion boundary would be a recorded `D-nn` rather than discovered
  mid-plan. Its three "decisions to make in discussion" are answered by D-03 (question 1), D-05
  (question 2 — `PageShell` already applied), and D-06 (question 3 — test depth). **One correction
  to that todo:** it characterises `ImportPreviewTable` as close to a drop-in swap; D-04 records
  why it is not.

All three should be moved to `.planning/todos/completed/` at phase close.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Source todos (the defect record — read all three)
- `.planning/todos/pending/2026-08-18-match-detail-tournament-badge-clips-mid-word.md` — UX-11
  cause, fix shape, and the G-82-B caution.
- `.planning/todos/pending/2026-08-18-no-scroll-reset-on-route-navigation.md` — UX-12 cause and the
  "a blanket scroll-to-top is WRONG" caution.
- `.planning/todos/pending/2026-08-30-import-tables-not-on-brandtable-treatment.md` — UX-13 scope
  ambiguity, verified on-disk state of both tables, and the asymmetric-cost caution.

### Prior decisions this phase must not contradict
- `.planning/milestones/v4.2-phases/82-frontend-ux-fixes/82-CONTEXT.md` — **D-03** (back link uses
  `location.state`, `navigate(-1)` explicitly rejected) is what makes UX-12's back link a PUSH;
  **D-04** (the `← Matches` / `← Back` label rule). Do not undo either.
- `.planning/milestones/v4.2-phases/82-frontend-ux-fixes/82-UAT.md` — origin of G-82-A (UX-11) and
  G-82-C (UX-12).
- `frontend/src/components/ui/brand-table.tsx:9-16` — the **D-11 asymmetry comment** in the source
  itself: `LeagueStandingsTable` is restyled in place and deliberately does *not* consume
  `BrandTable`, importing `BRAND_TABLE_HEADER_CLASS` only. This is the precedent D-03/D-04 extend.
- `.planning/ROADMAP.md:210-212` — the Phase 86 in-phase criterion-restatement wording D-05 follows.

### Project rules that bind this phase
- `CLAUDE.md` § "UI Components" — the `truncate`-on-a-`<button>`-is-inert rule and the
  "a test asserting the element has a `truncate` class does NOT prove truncation" lesson.
- `CLAUDE.md` § "Testing & Verification" — the frontend gate
  (`cd frontend && npm run lint && npm run test && npm run build`) and the calibration rules,
  especially rule 3 (a guard may not outgrow what it guards), which grounds D-06.
- `.claude/skills/sketch-findings-futbold/SKILL.md` — validated design decisions for this app's
  visual language (project-local skill; auto-loaded during UI implementation).

### Requirement text to amend under D-05
- `.planning/ROADMAP.md` § "Phase 87: Frontend Fixes" success criterion 3.
- `.planning/REQUIREMENTS.md:75-76` — UX-13.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`BRAND_TABLE_HEADER_CLASS` / `BRAND_TABLE_ROW_CLASS`**
  (`frontend/src/components/ui/brand-table.tsx:19,22`) — exported separately from the `BrandTable`
  component precisely so a raw `<table>` can adopt the treatment without adopting TanStack. This is
  the mechanism D-03/D-04 use.
- **`MatchDetailPage.test.tsx`** — already exists (and already stubs `scrollIntoView` at line 141);
  home for D-08's assertion.
- **`LeagueStandingsTable.test.tsx`** — 195 lines, already covers "header treatment" for a raw
  table; the shape D-06's new assertions should mirror.
- **`PageShell`** — already consumed by `ImportPage.tsx:18`. Nothing to add.

### Established Patterns
- **`BrandTable` is desktop-only.** `brand-table.tsx:44` opens with
  `<div className="hidden md:block overflow-x-auto">`, and every converted caller pairs it with a
  `md:hidden` card stack (`PlayerTable.tsx:72`, `MatchTable.tsx:171`). Any plan that mounts
  `BrandTable` without a card stack silently removes that table on phones.
- **Every `navigate()` call in the app is a true route change** — `MatchTable.tsx:161,183`,
  `TournamentTable.tsx:36,129`, `ImportDialog.tsx:447`. None is a same-route filter/query-param
  update, so a PUSH-resets rule cannot misfire on in-page state changes.
- **The only in-page scrolling is `PlayerDetailPage.tsx:42`'s `scrollIntoView`**, fired by a state
  toggle rather than a navigation — it does not interact with D-01.
- **`badgeVariants` is shared app-wide** (`badge.tsx:8`); its `overflow-hidden` is load-bearing.
  UX-11 changes must stay at the call site.

### Integration Points
- **New:** a `ScrollToTop` effect component mounted in `App.tsx` inside `<BrowserRouter>`, above
  `<Routes>` (currently `App.tsx:35-56`). `<ScrollRestoration>` is NOT available — the app uses
  `<BrowserRouter>` + `<Routes>`, not the data-router API.
- **Edited:** `MatchDetailPage.tsx:254-256` (badge call site);
  `features/import/ImportHistoryTable.tsx` and `features/import/ImportPreviewTable.tsx` (class
  application only).
- **Untouched by design:** `components/ui/brand-table.tsx`, `components/ui/badge.tsx`,
  `features/import/ImportDialog.tsx`, `features/import/useImportMutations.ts`.

</code_context>

<specifics>
## Specific Ideas

- The user consistently chose the **smallest change that satisfies the property**, and chose the
  existing in-repo precedent over the more literal reading of the requirement text, in every one of
  the four discussed areas. Planning should reflect that posture: this is a small, contained phase,
  not a table-conversion project.
- The user accepted a known ergonomic cost (D-01: the in-app back link lands at the top) rather
  than add navigation state to avoid it. Do not "improve" on this in planning.

</specifics>

<deferred>
## Deferred Ideas

- **Full `BrandTable` adoption for the import tables, with mobile card stacks.** Explicitly
  considered and declined under D-03/D-04 as disproportionate for a manager-only page. If `/import`
  ever needs to work on a phone, that is its own phase.
- **`maxHeight` / no-hide props on `BrandTable`.** Considered under D-04 and declined — it would
  make a seven-page shared component absorb one dialog's requirements. Revisit only if a second
  caller needs the same thing.
- **RTL characterization coverage of the import mapping flow** (`resolvedOverrides` /
  `onOverrideChange`, MATCHED / AMBIGUOUS / UNRECOGNIZED / skip / guest paths). Declined under D-06
  as out of proportion for a styling-only change — but noted: the import flow is genuinely
  untested, and that is a standing gap independent of this phase.

### Reviewed Todos (not folded)
- **`.planning/todos/pending/2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`** —
  matched at score 0.6 on generic keywords only. Tooling area, not frontend; excluded from v4.3
  scope by the 2026-08-22 operator decision recorded in STATE.md's Research Provenance. Not folded.

</deferred>

---

*Phase: 87-Frontend Fixes*
*Context gathered: 2026-08-30*
