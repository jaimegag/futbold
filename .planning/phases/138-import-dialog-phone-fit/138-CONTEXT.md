# Phase 138: Import Dialog Phone Fit - Context

**Gathered:** 2026-11-17
**Status:** Ready for planning

<domain>
## Phase Boundary

On a 390px or 360px phone, the manager can import a SubTime CSV from the first field to Confirm.
Every row of the name-matching step can be read and changed: the CSV name, its status and its
player dropdown, which can be set to a player, Guest or Skip. The rest of the dialog fits inside
the screen width: the upload fields, the opponent and date fields, the score conflict, the
re-import warning, and Back, Cancel and Confirm. Nothing scrolls sideways and nothing is cut off. At
desktop width the dialog looks and behaves as it does today (IMPT-22, IMPT-23).

No new import capability: the matching rules, statuses, Guest/Skip semantics and endpoints are unchanged.

</domain>

<decisions>
## Implementation Decisions

### Name-matching row shape (IMPT-22)
- **D-01:** Below `md`, the name-matching step becomes a **card per CSV row**: the same `md:hidden`
  card stack plus `hidden md:block` table split that `PlayerTable`, `MatchTable` and `TournamentTable`
  use. At `md` and up, the existing `ImportPreviewTable` table renders exactly as today, with its
  five columns, its `w-48` triggers and its `max-h-72` scroll box.
- **D-02:** Each phone card keeps **Minutes and Role** as a small secondary line under the CSV name,
  for example `34 min · Starter`. This helps tell similar CSV names apart while picking.
- **D-03:** The **status badge sits beside the CSV name** on the card's first line, with the name on
  the left and the badge on the right. The player dropdown sits below at full card width.

### Long names (IMPT-22)
- **D-04:** A long **CSV name wraps** on the phone card and is never cut with an ellipsis. The whole
  name stays readable, and it must never push the status badge off the card. The badge does not
  shrink and the name takes the remaining width with `min-w-0`, so it wraps.
- **D-05:** On a phone, the **player dropdown is full card width**. Desktop keeps `w-48`.
- **D-06:** A long **selected player name in the closed dropdown ends in an ellipsis**. The
  `SelectTrigger` is a `<button>`, so per CLAUDE.md § UI Components the `truncate` goes on an
  **inner `<span className="truncate block min-w-0">`**, never on the button itself. The trigger
  gets `min-w-0`/`w-full`. Check computed `display`, not the tag. The test asserts the negative:
  the truncating element is **not** the `BUTTON`, nor any flex container. The full name stays
  visible in the open list.

### Vertical scrolling (IMPT-23)
- **D-07:** **The whole dialog scrolls vertically.** `DialogContent` for this dialog is capped to the
  screen height, for example `max-h-[calc(100dvh-2rem)]` plus `overflow-y-auto`, and the planner
  picks the exact classes. Below `md` the phone card list has **no inner scroll box**, so there is
  only one scroll area and never a box scrolling inside a scrolling dialog. The desktop table keeps
  its `max-h-72` box.
- **D-08:** The **screen-height cap applies at all widths**, scoped to `ImportDialog`'s
  `DialogContent`. The shared `components/ui/dialog.tsx` is not edited. On a normal desktop window
  nothing visibly changes, because the cap only takes effect when the dialog is taller than the
  window. In that case the dialog today runs off the top and bottom with no way to reach it.
- **D-09:** **The footer scrolls with the content**, as today: Back/Cancel and Confirm Import stay at
  the end of the step and are reached by scrolling. There is no sticky footer.

### UI-SPEC and browser check
- **D-10:** **Waive the UI-SPEC.** Skip `/gsd-ui-phase 138` despite ROADMAP's `UI hint: yes`, as
  Phase 137 D-01 did. The layout decisions above are the contract, and the card stack reuses an
  existing pattern. The next step is `/gsd-plan-phase 138 --skip-ui`.
- **D-11:** The browser check runs at **390px, 360px and one desktop width** (CLAUDE.md: 360 is the
  narrowest, never 320). It runs against the throwaway **`futbold_demo`** database seeded by
  `scripts/seed-demo.sh`, with a **fabricated SubTime CSV** written into gitignored `local/138/`.
  The CSV's names produce all three statuses (MATCHED, AMBIGUOUS, UNRECOGNIZED) against the demo
  roster, plus **one very long CSV name**. The demo roster carries **one long player name**, for
  example via a guarded scratch rename as in Phase 137's top-up. The check walks the dialog from
  the first field to Confirm, opens and sets at least one dropdown to a player, one to Guest and
  one to Skip, covers the re-import warning, and records layout facts only: no screenshots, no DOM
  dumps, and no real names. Before `/import` opens, the backend's `SPRING_DATASOURCE_URL` is proved
  to be `futbold_demo` via `ps eww`. Afterwards `futbold_demo` is dropped and `local/138` is
  removed. A real export and the real `futbold` database are never used.

### Claude's Discretion
- The exact Tailwind classes for the dialog height cap, card spacing and the secondary line.
- Whether the phone card is a new component (for example `ImportPreviewCards`) or lives inside
  `ImportPreviewTable.tsx`. Either way, the card and the table share one `onOverrideChange` and
  one option list, so the two cannot drift.
- How the upload step (CSV File, Match Mode, Tournament, Match, Formation) and the score-conflict
  buttons fit at 360px, if the browser check finds they don't already. Fixes are limited to width
  and wrapping, with no redesign.
- How the planner keeps the existing tests valid once the card stack renders a second set of
  dropdowns in jsdom (see code_context). No existing import test may be deleted, skipped or weakened.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and scope
- `.planning/ROADMAP.md` § "Phase 138: Import Dialog Phone Fit": goal, success criteria 1–4, and
  the browser-check note (synthetic export, no real names, computed-display rule).
- `.planning/REQUIREMENTS.md`: IMPT-22 and IMPT-23.

### Project rules that bind this phase
- `CLAUDE.md` § "UI Components": 390/360 widths only; never put `truncate` on a `<button>` or on a
  flex container such as `<Badge>`; use the inner-span pattern; assert the negative; jsdom cannot
  prove truncation.
- `CLAUDE.md` § "Testing & Verification": the frontend gate `cd frontend && npm run lint && npm run test && npm run build`.
- `CLAUDE.md` § "Database": `futbold_demo` is throwaway, so drop it when done.
- `CLAUDE.md` § "API Conventions": native `confirm()` blocks browser automation. Avoid triggering one during the check.

### Precedent
- `.planning/phases/137-top-5-performers/137-CONTEXT.md` D-01 (UI-SPEC waiver) and D-04/D-05
  (synthetic `futbold_demo` browser check, width discipline).
- `.planning/phases/137-top-5-performers/137-02-PLAN.md`: the browser-check shape, with datasource
  proof, a guarded scratch SQL, a layout-facts-only record and a TEARDOWN-OK check.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/import/ImportPreviewTable.tsx`: the TanStack table with `STATUS_BADGE`,
  `ROLE_BADGE` and the two `Select` branches (auto-matched and override/unresolved). The phone
  card should reuse the same badge maps and option list, not copy them.
- `frontend/src/features/match/MatchTable.tsx:184`
  (`<div className="md:hidden space-y-2" data-testid="match-cards">`), `roster/PlayerTable.tsx`
  and `tournament/TournamentTable.tsx`: the established card-stack split. `PlayerTable` and
  `MatchTable` show the non-button truncation shape.
- `scripts/seed-demo.sh` and `scripts/seed-demo.sql`: the guarded demo seed (Riverbend FC).

### Established Patterns
- `ImportDialog.tsx:253`: `DialogContent className="max-w-4xl sm:max-w-4xl w-full"`, with no height cap.
  The shared `DialogContent` is centred with `translate-y-[-50%]` and `max-w-[calc(100%-2rem)]`,
  so a tall step overflows the viewport on both edges.
- `ImportDialog.tsx:369`: the opponent and date fields are `grid grid-cols-2 gap-3`. The browser
  check decides whether that still fits at 360px, which is Claude's discretion to fix.
- `ImportPreviewTable.tsx:142`: `max-h-72 overflow-y-auto border rounded` wraps the table, and the
  D-04 comment there explains why the table is not a `BrandTable`.

### Integration Points
- **jsdom renders both halves.** `md:hidden` and `hidden md:block` are CSS only, so every existing
  `getByRole('combobox')`, `getByRole('table')` or `getByText(csvName)` in
  `ImportDialog.test.tsx` (347 lines) and `ImportPreviewTable.test.tsx` (76 lines) can start
  matching twice. Scope queries with `within(...)` on a container test id, as `MatchTable.test.tsx`
  does with `match-cards`. Never loosen an assertion.
- Import tests cannot observe layout. The phone fit is proved only by the browser check (D-11).

</code_context>

<specifics>
## Specific Ideas

- Phone card, first line: the CSV name (wrapping) on the left and the status badge on the right.
  Second line: `NN min · Starter|Sub` in muted small text. Third: the full-width dropdown.
- The picked-name ellipsis lives on an inner span inside `SelectTrigger`, never on the trigger.

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: a gsd-core tooling monitor,
  unrelated to the import dialog.
- `2026-11-12-explore-coordinated-postgres-18-upgrade.md`: belongs to Phase 140.
- `2026-11-05-make-repo-public-with-license.md`: the license part belongs to Phase 139, and going
  public stays gated on the GitHub purge.
- `2026-11-05-fix-stale-archived-verification-reports.md`: belongs to Phase 140.

</deferred>

---

*Phase: 138-import-dialog-phone-fit*
*Context gathered: 2026-11-17*
