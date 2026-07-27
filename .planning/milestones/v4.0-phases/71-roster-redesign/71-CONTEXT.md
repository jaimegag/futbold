# Phase 71: Roster Redesign - Context

**Gathered:** 2026-07-20
**Status:** Ready for planning

<domain>
## Phase Boundary

A **sketch-first** visual + structural redesign of the `/players` roster page. The page stays **table-first** and **distinct from `/cards`** (no merge). All existing table behaviors are preserved — sorting, active/inactive dimming, jersey-number display, and avatar colors — and Phase 70's preferred-vs-actual position information is surfaced without regressing the position-badge red-scale gradient or `selected` ring conventions. Delivers ROST-07, ROST-08, ROST-09.

**In scope:**
- A throwaway sketch/mockup of the redesigned roster, human-approved via the `sketch-findings-futbold` skill **before any React implementation** (SC-1).
- Visual restyle of the existing shadcn table (`RosterPage.tsx`, `PlayerTable.tsx`, `columns.tsx`, `PlayerAvatar.tsx`) toward a light base with maroon/platinum brand accents.
- Bigger, ringed avatars using `player.id % PALETTE.length` (card-style context).
- Restyled row-action presentation (comparing options in the sketch).

**Out of scope (hard boundaries):**
- **Do NOT merge `/players` into `/cards`** — they stay separate views (SC-2, and the deliberate v2.3 split).
- **Do NOT regress** sorting, active/inactive dimming, jersey display, or avatar colors (ROST-08).
- **Do NOT regress** the position-badge red-scale gradient or `selected` ring conventions (ROST-09/SC-4).
- No new position vocabulary / derivation logic — that shipped in Phase 70; this phase only re-presents it.
- No README screenshot work (Phase 73), no match-view work (Phase 72).
- No new backend endpoints — reuse the existing `statsApi.getPositionBreakdown` path already wired in `RosterPage.tsx`.

</domain>

<decisions>
## Implementation Decisions

### Visual language
- **D-01:** **Light base + maroon/platinum accents.** Keep the clean light shadcn/slate table for scannability, layered with brand accent touches — maroon accent on the header, subtle maroon active-row tint, platinum avatar rings. NOT a full dark-maroon surface, and NOT palette-neutral. Middle path that nods to the trading card / `/cards` world while staying readable. (Palette anchors from `sketch-findings-futbold`: maroon `#450a0a` / maroon-light `#8b1c1c`, platinum `#b8b8c8`.)
- **D-02:** **Bigger, ringed avatars.** Larger circular avatar with a platinum/color ring per row (echoes the card's photo-zone ring), still a table cell — not a mini-card. Ring/fill color uses `player.id % PALETTE.length` (card-style context per CLAUDE.md), **never `row.index`** (ROST-08).

### Positions display
- **D-03:** **Keep the two separate columns** — `Preferred Positions | Actual Positions` — exactly as established in Phase 70 (`columns.tsx`). The redesign only restyles them; no merge into one cell. Zero regression risk, clearest labels.
- **D-04:** **Rely on existing style contrast** to make the preferred-vs-actual gap read at a glance (POS-04): preferred = red-scale gradient `PositionBadge` with `selected` ring; actual = the smaller `ActualRoleBadge` chips. **No mismatch-highlighting logic** (no "off-position" accent dots / diff computation). Keep it simple; the two badge styles already carry the distinction.

### Structure & density
- **D-05:** **Restyle the existing header text only** — keep today's "Roster / N active players" heading (`RosterPage.tsx`), restyled with the maroon accent. **No summary band** (no logo strip / position-distribution widget). Leaner surface, less to build/test.
- **D-06:** **Roomier rows** — taller rows with more breathing room to carry the bigger ringed avatar and two position columns; premium feel matching the card world. (Density trade-off accepted: fewer rows visible at once.)

### Row actions
- **D-07:** **Sketch must compare text buttons vs. icon buttons** for the row actions (Edit / Deactivate/Reactivate / Get Link / Delete). The user will pick between these two in the sketch. The `⋯` overflow-menu option is **rejected**.
- **D-08:** **Destructive actions keep their `confirm()` guards** (Delete — irreversible; Deactivate confirm) per CLAUDE.md API conventions, and Delete is **visually separated/last with destructive (red) styling** regardless of which presentation (text vs icon) wins. (Note: current `RosterPage.tsx` also wraps Deactivate in a `confirm()`; preserve as-is.)

### Sketch plan
- **D-09:** **Desktop-first sketch.** Sketch and approve the desktop redesign first (via `sketch-findings-futbold`); the mobile treatment is explored/decided **within the sketch** (see D-10), not as a separate up-front approval.

### Mobile
- **D-10:** **Mobile treatment decided in the sketch** — the user wants to review card-stack (rows reflow into stacked player cards below a breakpoint) vs. the current horizontal-scroll table (`overflow-x-auto`) visually before committing. Not locked here; the sketch presents both and the user picks.

### Claude's Discretion
- Exact accent placement/intensity (header accent bar vs underline, active-row tint opacity, ring width/color) — settle in the sketch within the D-01 palette.
- Exact avatar size / ring styling within the "bigger, ringed" direction (D-02).
- Exact roomier row height / padding values (D-06).
- Precise badge/chip sizing in the roomier rows — **as long as** the red-scale gradient + `selected` ring conventions survive (SC-4) and `ActualRoleBadge` stays visually distinct from preferred badges.
- Number of sketch variants to present per option comparison.
- Empty state ("No players yet…") and loading state styling — user opted not to discuss; keep functional, restyle lightly to match at Claude's discretion.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & roadmap
- `.planning/REQUIREMENTS.md` — ROST-07, ROST-08, ROST-09 (this phase) + POS-04 (preferred-vs-actual surfacing) + the "Out of Scope" table (no `/players`+`/cards` merge; no third-party pitch/formation lib)
- `.planning/ROADMAP.md` §"Phase 71: Roster Redesign" — goal + 5 success criteria

### Sketch-first (MANDATORY for SC-1)
- `.claude/skills/sketch-findings-futbold/SKILL.md` — validated palette (maroon `#450a0a` / `#8b1c1c`, platinum `#b8b8c8`), shadows, grid patterns; the skill to run for the throwaway roster sketch and to record findings before build
- `.claude/skills/sketch-findings-futbold/sources/themes/default.css` — winning theme CSS variables (`--silver-platinum`, `--maroon-base`, `--maroon-light`, `--shadow-card`)

### Prior phase (position model — consumed here)
- `.planning/phases/70-position-model/70-CONTEXT.md` — position vocabulary centralization, actual-role derivation (D-06..D-09 there), preferred-vs-actual conventions this redesign must not regress

### Research (v4.0)
- `.planning/research/SUMMARY.md` — cross-cutting synthesis (roster/cards split rationale, position model)
- `.planning/research/PITFALLS.md` — avatar-index regression (`player.id % PALETTE.length` not `row.index`), badge convention regressions

### Conventions
- `CLAUDE.md` §UI Components — position badge red-scale gradient (`rgba(239,68,68,opacity)` inline, not Tailwind gradient), `selected` ring on badges, avatar `player.id % PALETTE.length` in card contexts (`(hash >>> 0) % N` for hashing), team branding env vars (`VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`)
- `CLAUDE.md` §API Conventions — Deactivate/Reactivate no-confirm (reversible), Delete requires `confirm()` (irreversible)
- `CLAUDE.md` §"Testing & Verification" — **manual frontend gate: `cd frontend && npm run lint && npm run test && npm run build` must be green before phase complete** (SC-5)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/roster/RosterPage.tsx` — page shell, header text, breakdown query already wired (`statsApi.getPositionBreakdown`), `actualRoleByPlayerId` map, confirm() guards on deactivate/delete.
- `frontend/src/features/roster/PlayerTable.tsx` — TanStack Table setup; default sort `jerseyNumber` asc; active/inactive dimming via `!row.original.active ? 'opacity-60 bg-muted/30' : ''` (MUST survive — SC-3).
- `frontend/src/features/roster/columns.tsx` — column defs incl. the two position columns (`Preferred Positions`, `Actual Positions`), avatar cell (`index={row.index}` for `PlayerAvatar`), name cell with active/inactive styling (`line-through`), action buttons.
- `frontend/src/features/roster/PlayerAvatar.tsx` — avatar to enlarge + add platinum ring; ensure card-style color uses `player.id % PALETTE.length` (currently the table cell passes `row.index`; verify D-02 vs ROST-08 during planning — avatar in a table row may legitimately keep `row.index`, but any *card-style* context must use `player.id % PALETTE.length`).
- `frontend/src/features/roster/PositionBadge.tsx` — preferred badges (red-scale gradient + `selected` ring); DO NOT regress conventions.
- `frontend/src/features/roster/ActualRoleBadge.tsx` — the distinct actual-role chip from Phase 70.
- `frontend/src/components/SortableHeader.tsx` — sortable header component reused by the table.
- shadcn `Table`, `Button`, `DropdownMenu` (new-york) components under `frontend/src/components/ui/`.

### Established Patterns
- Canonical CRUD list = TanStack Table + shadcn Dialog + TanStack Query mutations (`usePlayerMutations.ts`).
- Position-badge red-scale gradient uses inline `rgba(239,68,68,opacity)`, NOT Tailwind gradient classes.
- Avatar palette indexing: table context uses `row.index`; standalone/card context uses `player.id % PALETTE.length` — the redesign's "card-style" avatar ring must follow the latter (ROST-08).

### Integration Points
- `/players` route → `RosterPage` (inside `ProtectedRoute`). `/cards` is a separate route/view — keep them independent.
- Actual-role data flows from `statsApi.getPositionBreakdown()` → `deriveActualRoles` (`actualRole.ts`) → `ActualRoleBadge`; redesign re-presents, does not re-derive.

</code_context>

<specifics>
## Specific Ideas

- Visual anchor references live in `sketch-findings-futbold` (the trading-card redesign): dark maroon + platinum palette, layered panels, `--shadow-card` elevation. The roster borrows the *accent palette*, not the full dark surface (D-01).
- "Light table, but maroon accent bar on the header, subtle maroon active-row tint, platinum avatar rings" — the user's chosen preview for the visual direction.
- Row actions must be sketched **both ways** (text buttons vs icon buttons: pencil / link / power / trash) so the user can compare before committing (D-07).

</specifics>

<deferred>
## Deferred Ideas

- **Summary/header band** (team logo + active/inactive counts + position-distribution glance) — considered and declined for this phase (D-05); could return as a future roster-dashboard enhancement.
- **Mismatch/off-position highlighting** (accent cue when actual role ∉ preferred set) — declined for now (D-04); a possible future "position drift" feature.
- **Overflow `⋯` actions menu** — rejected in favor of comparing text vs icon buttons (D-07); not revisited this phase.

None of these expand Phase 71 scope — discussion stayed table-first and within the redesign boundary.

</deferred>

---

*Phase: 71-roster-redesign*
*Context gathered: 2026-07-20*
