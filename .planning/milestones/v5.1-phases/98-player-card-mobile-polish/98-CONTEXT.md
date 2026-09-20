# Phase 98: Player Card & Mobile Polish - Context

**Gathered:** 2026-09-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Scope the trading card's By Tournament filter to tournaments the player actually played in — for
the manager auth mode as well as the token mode that already does it — and fix two phone-layout
rough edges: the pitch diagram's position circles and the roster table's "Actions" header.

**In scope:** a session-gated manager route for a player's played-in tournaments; the card's
manager-mode query branch; the pitch diagram's dot/label sizing at phone widths; the roster
table's actions-column header alignment.

**Out of scope (decided during this discussion, not oversights):** the `/cards` page's own shared
By Tournament filter (D-98-03); `MatchTable` and `TournamentTable` actions columns (D-98-12);
desktop pitch rendering (D-98-08); shared column-alignment infrastructure (see Deferred).

</domain>

<decisions>
## Implementation Decisions

### Trading card tournament filter (CARD-20)

- **D-98-01:** The manager branch gets a **new `GET /api/players/{playerId}/view/tournaments`**
  delegating to the existing `tournamentService.findByPlayerId`. `PlayerViewController` already
  hosts exactly this shape of session-gated manager mirror at `/api/players/{playerId}/view/stats`
  and `/view/matches`, so this adds a route to an established pattern with **zero new business
  logic** — `TournamentRepository.findByPlayerSquadMembership` is reused untouched.
  Rejected: letting the token route accept a session (every handler in that group deliberately
  repeats a `resolvedPlayer` defense-in-depth check — the WR-02 pattern — and dual-auth weakens
  it); deriving client-side (the card's stats response is filtered *by* tournament, so it cannot
  enumerate the player's tournaments without a new payload field anyway).
  — **Reversibility:** reversible — one route with exactly one consumer; no schema change.

- **D-98-02:** **"Played in" means a `match_squads` row**, reusing `findByPlayerSquadMembership`
  verbatim — the definition Phase 93 (D-01/D-02/D-04) deliberately chose over `player_match_stats`.
  This guarantees both auth modes return byte-identical lists, which is CARD-20's entire point.
  Rejected: tightening to tournaments where the player accrued real minutes — it would drop
  squad-but-never-played tournaments, but diverges from the token endpoint unless that changes
  too, re-creating the divergence this phase exists to remove.

- **D-98-03:** **`/cards` keeps its global filter — explicit non-action.** `CardsPage` mounts the
  card in *controlled* mode (`controlledTab` / `controlledSeasons` / `controlledTournamentIds`), so
  the card's internal filter query is disabled there (`enabled: !isControlled`) and `/cards` is
  untouched by CARD-20 either way. Its own filter bar calls `tournamentsApi.getAll()` once for a
  page spanning *many* players, where per-player scoping is meaningless. Recorded so a future
  reader does not mistake this for an oversight.

- **D-98-04:** **The empty case is left as-is.** A manager viewing a player with zero played-in
  tournaments selects "By Tournament" and gets no dropdown (`PlayerTradingCard.tsx:286` already
  guards on `tournaments.length > 0`), stats showing `—` (the stats query is
  `enabled: !isEmptySelection`), and a disabled export. **This is not a new state** — token viewers
  have reached it since Phase 93, and it is already pinned by the existing D-05 test
  ("disables the export button when the filter selection is empty"). Convergence simply means
  manager mode reaches the same place, consistent across both modes for free.
  Rejected: hiding the "By Tournament" option (makes the mode Select's options vary per player,
  which reads as a bug); adding an explicit message (genuinely new UI on a card with a fixed
  357×476 footprint).

- **D-98-05:** **Default selection keeps `createdAt DESC` seeding.** The card seeds
  `selectedTournamentIds` to `tournaments[0]` (`:167-172`) and the reused query orders by
  `t.createdAt DESC`, so the manager default becomes "most recently *created* tournament the player
  played in" rather than the most recent globally. Accepted because tournaments are typically
  created in roughly play order, and because re-ordering would have to change for the token path
  too or the two modes diverge again.

### Pitch diagram on phones (STAT-17)

- **D-98-06:** **Dot size becomes relative to the pitch container** (CSS `%` or container-query
  units), replacing the fixed `size = 21 + (pct / denom) * 26` px. See *Specific Ideas* for the
  measurement that drove this — the pitch nearly doubles in width between 390px and 360px while
  dots stay fixed, so only a relative rule makes the two phone widths behave the same.
  Rejected: capping the pitch card width (fixes the ratio by *shrinking the pitch* exactly where
  screen space is scarcest); bumping px at a breakpoint (hard-codes a second magic set of numbers
  and breaks again if the column count changes at some future width).
  — **Reversibility:** reversible — presentation constants in one component.

- **D-98-07:** **The label font scales with the dot**, proportionally, replacing
  `fontSize = size < 30 ? 7 : 8.5`. Preserves the sketch's standing rule (never leave a dot
  unlabelled — shrink the font instead) while making the common case readable.
  Rejected: an absolute minimum px floor (couples dot size to text size, so a tiny-percentage
  position forces a larger dot than its data warrants, weakening size-as-the-encoding); keeping
  7/8.5px and relying on bigger dots alone (would satisfy "circles are large" while still failing
  "the text inside them is readable").

- **D-98-08:** **Phone widths only — desktop rendering stays byte-unchanged.** STAT-17 is
  explicitly a phone requirement and the desktop pitch was verified in a real browser during
  Phase 90.
  **CONSEQUENCE the planner must implement deliberately:** combined with D-98-06, this means a
  **breakpoint branch** — relative sizing below it, the existing fixed-px formula above — not one
  universal formula. That is a direct consequence of two decisions taken together, not a
  contradiction; do not "simplify" it into a single path without reopening D-98-08.

- **D-98-09:** **The value-print threshold scales in the same units as the new sizing.** Today the
  percentage prints inside the dot only when `size >= 34`. Keeping the same *intent* — print the
  value only when the dot can hold it — means roughly the same dots carry numbers as today.
  Rejected: always showing the value (on a small dot it either overflows or forces the font below
  the readable floor — the exact failure STAT-17 targets); leaving `34` literal (if dots grow,
  nearly every dot clears it and suddenly prints a value, a crowding change nobody asked for).

### Roster "Actions" header (ROST-10)

- **D-98-10:** **Move the header right to meet the buttons**, not the buttons left to meet the
  header. ROST-10's own wording asks for exactly this ("the 'Actions' header is aligned over the
  row action buttons"), which implies the buttons stay put, and it preserves the roster appearance
  shipped from Phase 71's approved sketch.

- **D-98-11:** **Fix per-column in `columns.tsx`** — a header render function with a right-aligned
  wrapper on the actions column. Zero blast radius, one file, ROST-10's literal scope.
  Rejected: shared `meta.align` support in `SortableHeader` — **measured basis:** roster is the
  only table with this mismatch, no column def in the codebase uses `meta:` at all, and
  `SortableHeader` sits in the render path of all four `BrandTable` consumers. A general mechanism
  serving exactly one column is infrastructure that has not earned itself (CLAUDE.md calibration).

- **D-98-12:** **`MatchTable` and `TournamentTable` are not touched — explicit non-action.** Both
  are already internally consistent: `MatchTable.tsx:145-152` wraps its actions cell in a bare
  `stopPropagation` div and `TournamentTable.tsx:98-110` renders the bare actions component, so
  header-left + cell-left agree. The only `justify-end` in either file is `MatchTable.tsx:223`,
  which is the **mobile card stack**, not the table cell. Roster's mismatch originates solely in
  `PlayerRowActions`'s own `SIZE_CONFIG.sm.container = 'gap-1 justify-end'`.

### Claude's Discretion

- The exact breakpoint dividing the phone and desktop pitch paths (D-98-08).
- The precise unit mechanism for relative dot sizing (percentage of the pitch box vs container
  query units) — whichever renders correctly at both 360px and 390px in a real browser.
- The exact proportional constants for dot size, label size and the value threshold, provided the
  ratios preserve today's behaviour on desktop and satisfy STAT-17 on phones.
- Query-key naming for the new manager tournaments query.

### Folded Todos

- **`.planning/todos/pending/2026-09-14-tradingcard-tournament-filter-auth-divergence.md`** —
  "PlayerTradingCard's By Tournament filter offers different options to token vs manager viewers
  (v5.0 audit WARNING-2)". This todo **is** CARD-20; `.planning/REQUIREMENTS.md` records that
  CARD-20 closes it via "option 2, converge on player-scoped", which D-98-01/D-98-02 implement.
  The todo's own "Verification when closed" note asks for a `PlayerTradingCard.test.tsx` test
  pinning the option set for **both** auth modes — note that test partly exists already
  (`:125-156`) and the manager-mode assertion at `:142-156` currently asserts the *old* global
  behaviour, so it is **inverted, not added**.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` § Phase 98 — goal, three success criteria, `**UI hint**: yes`
- `.planning/REQUIREMENTS.md` — CARD-20, STAT-17, ROST-10, plus the scope note recording that
  CARD-20 closes the auth-divergence todo via "option 2, converge on player-scoped"
- `.planning/todos/pending/2026-09-14-tradingcard-tournament-filter-auth-divergence.md` — the
  folded todo; states the three options and the verification expected when closed

### Trading card filter (CARD-20)
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` — `:156-160` the auth-mode branch
  being converged; `:167-172` the one-time seeding effect; `:200-202` `isEmptySelection`;
  `:226` the `enabled: !isEmptySelection` guard; `:286` the dropdown's `tournaments.length > 0`
  guard that produces the empty state D-98-04 accepts
- `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` — `:125-141` token-mode
  assertion (unchanged); `:142-156` manager-mode assertion that **inverts**; `:214` controlled-mode
  no-fetch pin; `:425` the existing D-05 empty-selection export test
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — `:211` manager mount and `:252`
  token mount, both **uncontrolled**; this is CARD-20's actual surface
- `frontend/src/features/cards/CardsPage.tsx` — `:167+` mounts the card **controlled**, which is
  why D-98-03 leaves it alone
- `frontend/src/api/playerView.ts` — the client the new manager route is added to
- `backend/src/main/java/com/futbold/playerview/PlayerViewController.java` — `:29` and `:38` the
  existing `/api/players/{playerId}/view/*` manager mirrors D-98-01 follows; `:107-116` the token
  tournaments handler and its `resolvedPlayer` defense-in-depth check
- `backend/src/main/java/com/futbold/tournament/TournamentService.java:38` — `findByPlayerId`,
  reused as-is
- `backend/src/main/java/com/futbold/tournament/TournamentRepository.java:18-29` —
  `findByPlayerSquadMembership`; its comment records the Phase 93 D-01/D-02/D-04 reversal and why
  `DISTINCT` is load-bearing

### Pitch diagram (STAT-17)
- `frontend/src/features/stats/PositionBreakdownTable.tsx` — `:114-189` `PitchView`; `:116` the
  `minmax(168px,1fr)` grid; `:143` the `aspect-[3/4]` pitch box; `:152-153` the dot size and font
  formulas; `:172` the `size >= 34` value threshold; `:69-83` **D-15's `DOT_ALPHA` lock and its
  measured contrast figures — read before touching dot rendering**
- `frontend/src/components/layout/PageShell.tsx:32` — `px-4 py-6 md:p-6`, the padding the
  column-count arithmetic in *Specific Ideas* depends on
- `.claude/skills/sketch-findings-futbold/references/stats-position-view.md` — the pitch's design
  rationale, its "What to Avoid" list, and the superseded-alpha warning
- `.planning/phases/96-position-vocabulary-import-translation/96-CONTEXT.md` — D-96-06 places
  `LCM [32,31]` / `RCM [68,31]` flanking CAM; those are dots STAT-17 must keep legible

### Roster actions header (ROST-10)
- `frontend/src/features/roster/columns.tsx:79-96` — the actions column; `header: 'Actions'` at
  `:82`, the site D-98-11 changes
- `frontend/src/features/roster/PlayerRowActions.tsx:19-22` — `SIZE_CONFIG`; `sm` carries
  `'gap-1 justify-end'`, the origin of the mismatch
- `frontend/src/components/SortableHeader.tsx` — renders a bare `<TableHead>` in the non-sortable
  branch (the actions column sets `enableSorting: false`); has no alignment or `meta` support
- `frontend/src/components/ui/brand-table.tsx` — the shared table; four consumers, which is the
  blast radius D-98-11 declines to touch
- `frontend/src/features/match/MatchTable.tsx:145-152` and
  `frontend/src/features/tournament/TournamentTable.tsx:98-110` — the two other actions columns,
  **verified consistent** and deliberately untouched per D-98-12

### Project rules
- `CLAUDE.md` § Testing & Verification — the frontend gate
  (`npm run lint && npm run test && npm run build`) is mandatory; this phase touches `frontend/`
- `CLAUDE.md` § UI Components — jsdom cannot observe layout; STAT-17 and ROST-10 both require a
  real-browser check, and a passing class assertion is not proof

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`tournamentService.findByPlayerId` / `findByPlayerSquadMembership` are already token-free.**
  The scoping logic CARD-20 needs exists and is plain JPQL — the manager route is a delegation, not
  new behaviour.
- **`/api/players/{playerId}/view/stats` and `/view/matches` are an existing pattern**, not a
  precedent to invent: session-gated manager mirrors of token endpoints living in the same
  controller.
- **The empty-selection path is already built and tested** (`isEmptySelection`, the `:286` dropdown
  guard, the D-05 export test), so D-98-04 needs no new code at all.

### Established Patterns
- **Raw `<table>` components pair alignment on both sides.** `LeagueStandingsTable`,
  `PositionBreakdownTable` and `ImportHistoryTable` all put `text-right` on the `<th>` *and* the
  `<td>`. The TanStack/`BrandTable` path has no alignment mechanism at all — that asymmetry is what
  let roster's mismatch exist.
- **Presentation constants live inline as `rgba`/px in the component**, never as Tailwind gradient
  classes (standing CLAUDE.md rule, reaffirmed by the sketch findings).
- **Both auth modes are meant to converge, not to be special-cased.** CARD-20 exists because a
  Phase 93 endpoint change reached a consumer an earlier phase built; the fix is to make the two
  branches agree, not to add a third behaviour.

### Integration Points
- `PlayerViewController` — new `/api/players/{playerId}/view/tournaments` handler
- `frontend/src/api/playerView.ts` — new client function
- `frontend/src/lib/queryKeys.ts` — a player-scoped manager tournaments key (today the manager
  branch reuses the global `queryKeys.tournaments.all`)
- `PlayerTradingCard.tsx:156-160` — the branch itself
- `PlayerTradingCard.test.tsx:142-156` — inverted, not added
- `PositionBreakdownTable.tsx` `PitchView` — dot size, label size, value threshold, behind a
  phone breakpoint
- `roster/columns.tsx:82` — the actions header render

</code_context>

<specifics>
## Specific Ideas

**The pitch measurement that drove D-98-06 — counterintuitive, and the reason a relative rule is
required.** `PageShell` is `px-4` below `md` (16px per side), and `PitchView`'s grid is
`repeat(auto-fill, minmax(168px, 1fr))` with `gap-3` (12px):

| Viewport | Content width | Columns | Pitch card | Largest dot (47px) |
|---|---|---|---|---|
| 390px | 358px | **2** (168+12+168 = 348 ≤ 358) | ~173 × 231px | 27% of pitch width |
| 360px | 328px | **1** (348 > 328) | ~328 × 437px | **14%** of pitch width |

The pitch is **nearly twice as wide at 360px as at 390px** while dots stay fixed at 21–47px, so the
complaint bites hardest at the *narrower* width. STAT-17's "verified at 360px and 390px" will
therefore look like two different problems unless the sizing rule is relative.

**Growing the label does NOT reopen D-15.** D-15 locked `DOT_ALPHA = 0.55` after measuring label
contrast at a 7–8.5px label, i.e. under WCAG AA **small** text (4.5:1), where `def` measured 3.90
and `fwd` 4.17 at full alpha. These labels are `font-bold`, so at ≥14px they fall under AA **large**
text (3:1) — a larger label *relieves* that constraint rather than endangering it. Do not treat
D-98-07 as a reason to revisit the alpha.

**ROST-10's wording chose the direction.** "The roster table's 'Actions' header is aligned over the
row action buttons" places the header over the buttons, which is why D-98-10 moves the header
rather than the buttons — even though moving the buttons would have made all three actions columns
identical.

</specifics>

<deferred>
## Deferred Ideas

- **Shared column `meta.align` support for `BrandTable` / `SortableHeader`.** Rejected now as
  infrastructure for a single caller — no column def uses `meta:` today and roster is the only
  table with an alignment mismatch. Revisit only if a second right-aligned column genuinely
  appears; the mechanism is cheap to add later and nothing in D-98-11 blocks it.
- **Scoping the `/cards` shared By Tournament filter.** A separate surface with multi-player
  semantics, outside CARD-20's wording ("the trading card's By Tournament filter"). Would need its
  own decision about what "played in" means across a whole roster.
- **Tightening "played in" to tournaments with real minutes.** Rejected for this phase (D-98-02)
  because it would diverge the two auth modes again; if it is ever wanted it must change both the
  token and manager paths together.

### Reviewed Todos (not folded)
- `2026-09-16-position-vocabulary-canonical-order-reorder.md` — matched at 0.6, **not folded**:
  carries `resolves_phase: 99` and is POS-08's scope, deliberately kept out of earlier phases
  because it contradicts locked decision D-96-07.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — matched at 0.6, **not folded**:
  a gsd-core tooling monitor with no application surface. Same disposition Phase 96 recorded.

</deferred>

---

*Phase: 98-Player Card & Mobile Polish*
*Context gathered: 2026-09-18*
