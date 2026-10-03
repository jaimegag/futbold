# Phase 112: Roster Avatar Link - Context

**Gathered:** 2026-09-30
**Status:** Ready for planning

<domain>
## Phase Boundary

On `/roster`, an active player's avatar (photo or initials) links to `/players/{id}` — the same
destination as the name link — in both the desktop table (`columns.tsx` photo cell) and the phone
`md:hidden` card stack (`PlayerTable.tsx` card row). The avatar link is a pointer-only duplicate:
one tab stop per player (the name), invisible to assistive tech, no row-layout change. Requirements
ROST-13..16. Frontend only; no backend, route, or dependency change.

</domain>

<decisions>
## Implementation Decisions

### Component shape (carried from REQUIREMENTS.md + v5.7 research, not re-asked)
- **D-01:** Add a small `PlayerAvatarLink` wrapper in `frontend/src/features/roster/` used only at
  the two roster call sites (`columns.tsx:35`, `PlayerTable.tsx:128`). `PlayerAvatar.tsx` stays
  untouched — `PlayerTradingCard`, `TopPerformersTable` and `AggregateStatsTable` reuse it.
- **D-02:** The avatar link carries `aria-hidden="true"` and `tabIndex={-1}`, so Tab and a screen
  reader's link list see exactly one link per player (the name). Existing `getAllByRole('link')` /
  name-order tests must stay green; update the stale "only `<a>`" comment in `PlayerTable.test.tsx`.
- **D-03:** Deactivated players render the bare `PlayerAvatar` with NO link at all — not a
  `pointer-events-none` anchor (that blocks pointer only, not keyboard/AT).
- **D-04:** The link wrapper is `inline-flex shrink-0 rounded-full` (or equivalent) so the avatar
  stays a circle and the row does not grow; avatar size (40px desktop / 36px phone) is unchanged.

### Hover cue
- **D-05:** On hover, the existing avatar ring (`ring-2 ring-[#b8b8c8]`) shifts to a darker or
  accent color, with a pointer cursor. No scale/transform and no size change, so layout cannot move.
  The exact hover ring color is left to `/gsd-ui-phase` (UI hint = yes).
- **D-06:** Hovering the avatar does NOT also underline the name — no shared row hover group.

### Verification
- **D-07:** New tests in `PlayerTable.test.tsx` cover both renderers (avatar link href =
  `/players/{id}`, `aria-hidden`, `tabIndex -1`) plus the inactive negative (no avatar link), and are
  red-checked against the unfixed code. No class-name-presence assertions for layout (Phase 82/87
  lesson) — layout is verified in a real browser at 1280px and 360–390px, including a long name.

### Claude's Discretion
- Exact hover ring color (defer to UI-SPEC), transition timing, and whether the wrapper takes
  `player` or discrete props.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/REQUIREMENTS.md` — ROST-13..16 and the Out of Scope table
- `.planning/ROADMAP.md` §Phase 112 — success criteria 1–5
- `.planning/research/SUMMARY.md` — resolved conflicts (inactive = no link), pitfalls 1–2
- `.planning/research/ARCHITECTURE.md`, `.planning/research/PITFALLS.md` — call-site and a11y detail

### Project rules
- `CLAUDE.md` §UI Components — truncate/flex-container traps; verify layout in a real browser, assert negatives
- `CLAUDE.md` §Testing & Verification — frontend gate `npm run lint && npm run test && npm run build`
- `CLAUDE.md` §UI Components (Avatar colors) — `player.id % PALETTE.length` in card contexts

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/roster/PlayerAvatar.tsx`: `PlayerAvatar` (sizes `md`=size-10, `sm`=size-9, ring-2 ring-[#b8b8c8]) — wrap, don't modify.
- `react-router-dom` `<Link>` already used for the name link in both renderers.

### Established Patterns
- Name link classes: active → `font-medium hover:underline focus-visible:ring-2 ...`; inactive → non-interactive styling (`columns.tsx:47-51`, `PlayerTable.tsx:130-134`).
- Inactive rows dimmed via `opacity-60 bg-muted/30` in both renderers.
- Phone card row: avatar + a truncation box holding name + jersey line (Phase 82 layout) — a single shared `<Link>` around avatar+name is not viable.

### Integration Points
- `frontend/src/features/roster/columns.tsx:35` (desktop photo cell)
- `frontend/src/features/roster/PlayerTable.tsx:128` (phone card stack)
- `frontend/src/features/roster/PlayerTable.test.tsx` (new tests + stale comment)

</code_context>

<specifics>
## Specific Ideas

UAT WHERE lines: `http://localhost:5173/roster` at 1280px desktop, and at 360px and 390px phone
width (card stack). Deactivate uses a native `confirm()` — drive it by hand or via the API, not
browser automation.

</specifics>

<deferred>
## Deferred Ideas

None new — discussion stayed within phase scope. Standing out-of-scope items (app-wide name links,
whole-row click, larger 36px phone hit area, keyboard-focusable inactive name link) remain as
recorded in REQUIREMENTS.md / research SUMMARY.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — keyword-only match (tooling
  monitor for gsd-core defect 2); unrelated to the roster UI.

</deferred>

---

*Phase: 112-roster-avatar-link*
*Context gathered: 2026-09-30*
