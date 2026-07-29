Approved 2026-07-28

# Table Design Rollout — Approved Design Contract

This is the binding design contract for `75-02-PLAN.md` through `75-05-PLAN.md`. It was produced by human review of `tables-desktop.html` and `tables-mobile.html` (final revision, updated to render the approved standings combination). Where this document conflicts with `75-CONTEXT.md`'s original decisions, **this document wins** — the two open questions it resolved (D-12, D-15) are recorded here with concrete, build-ready values.

This contract **extends** the Phase 71 roster contract (`.planning/milestones/v4.0-phases/71-roster-redesign/sketch/APPROVED-SKETCH.md`) rather than replacing it — the visual language (maroon header, radius-clipped shell, neutral rows, page background, title underline) was not reopened here.

## Inherited, unchanged from the Phase 71 contract

- Table header row: background `#8b1c1c` (maroon-light), header label text `#fdecec`, `font-weight: 700`.
- Table shell: `rounded-md border overflow-hidden` — radius-clipped so the maroon header is clipped at the corners.
- Data rows: neutral white `#ffffff` background (except where D-12 below applies a semantic tint).
- Cell padding: `[&_td]:py-3` (12px vertical).
- Page background: `#f8fafc`, `min-h-screen`.
- Page title: 3px `#8b1c1c` underline (`border-bottom: 3px solid #8b1c1c; padding-bottom: 4px;`), inline-block.
- Breakpoint: table → card-stack below the Tailwind `md` breakpoint (~768px).
- Card density: Compact A, ~96–104px per card.
- Palette anchors: maroon `#450a0a`, maroon-light `#8b1c1c`, platinum `#b8b8c8`, header text `#fdecec`, page bg `#f8fafc`.

## D-12 matches-row pick — RETUNED (Pass A)

**Chosen:** neither today's `bg-*-50` values nor fully neutral rows — a **retuned** lower-opacity version of today's tints, same hues, same semantic mapping (W/L/D), applied to the `MatchTable` data row background. This is "Retuned Pass A" from `tables-desktop.html`.

| Result | Exact CSS value |
|--------|------------------|
| W row  | `rgba(34,197,94,0.05)` |
| L row  | `rgba(239,68,68,0.05)` |
| D row  | `rgba(245,158,11,0.05)` |

- The **W/L/D badge column** (the `Badge` in the Result column, `resultBadgeClass`) is **unchanged** — it keeps its existing solid colors (`bg-green-100`/`text-green-800`/`border-green-300` for W, `bg-red-100`/`text-red-800`/`border-red-300` for L, `bg-amber-100`/`text-amber-800`/`border-amber-300` for D) regardless of the row tint. Only the row background is retuned.
- **SCHEDULED / non-COMPLETED rows** render with **no tint** — plain neutral white, exactly as today's `resultClass()` already returns `''` for any non-`COMPLETED` match.
- Build translation: `resultClass()` in `MatchTable.tsx` swaps its Tailwind utility classes (`bg-green-50`/`bg-red-50`/`bg-amber-50`) for the three `rgba(...)` values above — either as inline `style` or as new arbitrary-value Tailwind classes (e.g. `bg-[rgba(34,197,94,0.05)]`). Hover states may darken proportionally; exact hover value is Claude's discretion in **75-03** (the plan that owns `MatchTable.tsx`) as long as it stays visibly lighter than today's `hover:bg-green-100` etc. Note that 75-05 inherits this treatment automatically by rendering `<MatchTable>` — it does not re-implement it.

## D-12 standings-row pick — TINTED + BOLD (a human-directed combination, not a single rendered option)

**Chosen:** the `isOurTeam` row in `LeagueStandingsTable` keeps its **existing tint** (`bg-muted/50` ≈ `rgba(241,245,249,0.5)`) **and additionally** renders **bold** (`font-weight: 700` on every cell in the row).

**This was not one of the three single-answer options the sketch originally rendered as separate variants** — (a) tinted, (b) bold-neutral, (c) marker/badge-neutral. The human explicitly asked for (a) and (b) **together**, and explicitly **declined** (c): the 3px maroon left-marker and the "Our Team" badge chip are **NOT** part of the approved treatment and must not be implemented. `tables-desktop.html` was updated post-approval to add a fourth, explicitly labeled "(d) APPROVED — Tinted + Bold" variant so the contract describes something the sketch actually renders — see the Combined page section there for the pairing in context.

- Exact class/value: keep `bg-muted/50` (or its literal `rgba(241,245,249,0.5)` equivalent) on the row, **add** `font-bold` (or `[&_td]:font-semibold`/`font-weight:700` — Claude's discretion on the exact Tailwind utility, but the visual weight must read as bold, matching the sketch's `font-weight: 700`).
- Build translation: in `LeagueStandingsTable.tsx` line 90, `className={row.isOurTeam ? 'bg-muted/50 font-bold' : ''}` (or equivalent) replaces today's `className={row.isOurTeam ? 'bg-muted/50' : ''}`.
- Do **not** add a left-border marker or a badge chip to the our-team row — that variant (c) was reviewed and rejected.

## D-15 tournament card pick — CANDIDATE A

**Chosen:** Candidate A — the roster Compact A mirror.

- **Top row:** tournament name (bold) + the pencil (Edit) and trash (Delete) icon buttons, right-aligned, in that order — Delete last, destructive-red (`color: #dc2626; border-color: #fecaca`).
- **Metadata row (underneath):** the format badge (LEAGUE/CUP) + season + start date, tucked underneath as a single muted metadata line — e.g. `<Badge>LEAGUE</Badge> 2025 Spring · Mar 1, 2025`.
- Candidate B (name + format badge on top row, actions on the row below) was reviewed and **not** chosen — do not implement it.

## No tweaks requested

Cell padding, card density, and badge sizing all stay exactly as sketched — no additional adjustments to carry into the build beyond the two picks above.

## D-13/D-14 confirmation (already locked, restated for the build)

- Match card top row: opponent name + score (tabular figures, `formatMatchScore` notation, e.g. `2 (4) : 2 (3)`) + W/L/D badge.
- Date and Home/Away render underneath as muted metadata.
- Tournament renders on the card **only** when the table is showing its Tournament column (i.e. on `/matches`, driven by the same `hideTournamentColumn` prop from D-07) — never on the tournament-detail card-stack.
- The match's `status` field (Scheduled/Completed) **never** renders on the card, on either variant.

## D-16 confirmation

League standings stays a **horizontally-scrolling table** on mobile (`overflow-x: auto` container) — **no card-stack**. This applies unchanged regardless of the D-12 tint+bold pick above; the our-team row's tint+bold treatment carries over to the mobile scroll table identically.

## D-18 confirmation

Card actions are the same icon buttons as desktop — pencil = Edit, trash = Delete, destructive-red, Delete positioned last after a divider, each carrying an `aria-label` (e.g. `aria-label="Delete match vs Northside United"`, `aria-label="Edit Riverbend Spring Cup"`) — `title` alone is insufficient for screen readers/keyboard users. Applies to both the `/matches` card-stack's trailing Delete icon (~28px tap target) and the tournament card-stack's Edit/Delete pair (Candidate A).

## No-Regress Conventions (explicit — must NOT regress in the React build)

- **`/matches` default sort:** `matchDate` descending, `sortUndefined: 'last'` — null-date rows sort deterministically last regardless of direction.
- **`/tournaments` default sort:** `startDate` descending, nulls-last (same `sortUndefined: 'last'` pattern).
- **`sortDescFirst: true`** on every `accessorFn`-based date column (both `/matches` and `/tournaments`).
- **`SortableHeader`'s button-in-`th` + `aria-sort` contract** — sortable headers stay Tab-focusable and Enter/Space-operable across `MatchTable`, `TournamentTable`, and (after D-06) the reused matches list on tournament detail.
- **Row-click navigation** on `/matches` rows (`navigate(/matches/:id)`) — the restyle must not break the existing click-to-navigate behavior, and the Delete icon button must keep its `onClick={(e) => e.stopPropagation()}` guard so a Delete click doesn't also navigate.
- **LEAGUE/CUP format badge** on `TournamentTable` and the tournament mobile card — unchanged badge variant mapping (`default` for LEAGUE, `secondary` for CUP).
- **v3.5 UX-08 section order** on tournament detail — LEAGUE renders standings above matches; CUP renders matches then bracket. The restyle (including D-06's `<MatchTable>` swap-in) must not alter this order; `TournamentDetailPage.test.tsx`'s RTL assertions are the regression net.
- **`useCanWrite()` gating** — a viewer (read-only role) must not gain any write control (Edit/Delete/Add team/inline standings edit) through the restyle. Every icon button and inline-edit affordance stays conditioned on `canWrite`.
- **`confirm()` guard on every Delete** — irreversible per CLAUDE.md's API Conventions; unchanged by the restyle on `/matches`, `/tournaments`, and the standings table's existing per-row delete.

## Out of Scope (explicit — do not touch in 75-02 through 75-05)

- **Stats and import tables are NOT restyled**: `AggregateStatsTable`, `TopPerformersTable`, `PositionBreakdownTable`, `ImportHistoryTable`, `ImportPreviewTable` (TBL-F1/TBL-F2). Those pages receive the shared page **shell only** (D-04) — background + underlined title, table styling untouched. A white table on the new background is the intended, accepted intermediate state.
- **`LeagueStandingsTable` is restyled in place** — it does **NOT** become a shadcn `Table` component (D-10) and does **NOT** adopt the shared table components extracted from the roster (D-11). It keeps its own raw-`<table>` markup with the maroon header + shell classes applied directly, plus the D-12 tint+bold pick above.
- **No Delete action is added to the tournament detail page** (D-08) — match deletion continues to happen only from `/matches`; the reused `<MatchTable>` on tournament detail passes a hide-actions prop.

## Reference Artifacts

- `.planning/phases/75-table-design-rollout/sketch/tables-desktop.html` — approved desktop direction: Matches Retuned Pass A (section 3), Standings (d) Tinted + Bold (section 4), Combined page using both (section 5).
- `.planning/phases/75-table-design-rollout/sketch/tables-mobile.html` — approved mobile direction: match card-stack (D-13/D-14/D-18), Tournament card Candidate A (D-15), standings horizontal-scroll (D-16).
