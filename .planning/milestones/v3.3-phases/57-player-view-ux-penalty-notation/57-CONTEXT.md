# Phase 57: Player View UX & Penalty Notation - Context

**Gathered:** 2026-06-29
**Status:** Ready for planning

<domain>
## Phase Boundary

Reorganize the **view navigation** on the player detail page so it is Card-first with an explicit labeled Stats/Card toggle and a separate Match History control, and fix penalty score notation in Match History to use the shared formatter. Pure frontend.

**In scope:**
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — the shared page rendering both the manager layout and the token (public) layout. Replace the icon-only `CreditCard` card toggle + `Stats | Match History` Tabs strip with the new navigation model below.
- `frontend/src/features/player-view/MatchHistoryTab.tsx` — swap hand-rolled score formatting for `formatMatchScore` (CUP-07).

**Out of scope (NOT this phase):**
- Trading-card visual design (`PlayerTradingCard`) — UX-07 changes navigation only, not card visuals.
- Table accessibility / null-date sort — that is Phase 58 (A11Y-01, SORT-01).
- Any backend change — no API or data-shape changes; `MatchEntry` already carries `goalsFor/goalsAgainst/penaltyFor/penaltyAgainst`.
</domain>

<decisions>
## Implementation Decisions

### Navigation model (UX-07)
- **D-01:** The main content area is controlled by a **labeled two-option toggle: `Stats | Card`**, which **defaults to Card** on every page load (manager and token). This replaces the current icon-only `CreditCard` button and the old `Stats | Match History` tab strip.
- **D-02:** **Match History is its own separate control** — NOT part of the Stats/Card toggle strip. It is rendered as a separate **outline `Button`** placed below/near the toggle.
- **D-03:** Activating the Match History control **expands an inline collapsible section below** the current Card/Stats view, *without* hiding it (user can see card + history together). It is not a third mutually-exclusive view.
- **D-04:** The Match History section is **collapsed by default** on initial load, keeping the first paint focused on the Card.

### Toggle visual style (UX-07)
- **D-05:** Build the `Stats | Card` toggle by **reusing the existing shadcn `Tabs` / `TabsList` / `TabsTrigger`** components as a labeled segmented strip. Do NOT install a new ToggleGroup/Switch component (only `tabs.tsx` exists in `components/ui/`). Note: the Tabs here drive the Card/Stats split — distinct from the old usage where Tabs held Stats + Match History.

### Control placement & layout parity (UX-07)
- **D-06:** The Stats/Card toggle + Match History button form **one shared "view controls" cluster, rendered identically in both the manager and token layouts** (maximum parity). Build it once and reuse.
- **D-07:** The manager layout **keeps its existing Edit / Get Link header-row buttons separate** from the view-controls cluster — those are unchanged.

### Penalty notation (CUP-07)
- **D-08:** Replace the hand-rolled score formatting in `MatchHistoryTab` with the shared **`formatMatchScore`** helper (`@/types/match`) for **all** matches, not just penalty matches. This makes penalty scores render as `2 (4) : 2 (3)` and non-penalty scores as `2 : 3` (colon, spaces) — fully consistent with `MatchTable` and the tournament detail matches table.
- **D-09:** Interpretation of the roadmap's "non-penalty matches display unchanged": treated **loosely** — it means no penalty/scoring regression, NOT that the non-penalty separator must stay an en-dash. The non-penalty separator intentionally changes from `2–3` to `2 : 3` for consistency. The result letter (`W`/`L`/`—`) prefix on each row is preserved.

### Claude's Discretion
- Exact visual treatment of the collapse/expand affordance on the Match History button (e.g. chevron indicator) is open, as long as the button is labeled and clearly expandable.
- Whether the shared view-controls cluster is extracted into a small dedicated component or inlined in both branches — planner's call.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — UX-07 (line 15), CUP-07 (line 19), traceability table (lines 58–59).
- `.planning/ROADMAP.md` — Phase 57 goal + 5 success criteria.

### Code to change
- `frontend/src/features/player-detail/PlayerDetailPage.tsx` — current `cardView` boolean + Tabs strip; both manager (≈L129) and token (≈L210) layouts.
- `frontend/src/features/player-view/MatchHistoryTab.tsx` — current inline penalty formatting (≈L22–26).

### Shared formatter & consistency reference
- `frontend/src/types/match.ts` §`formatMatchScore` (L42–48) — canonical `home : away` / `(pens)` notation. Source of truth for CUP-07.
- `frontend/src/features/match/MatchTable.tsx` — reference usage of `formatMatchScore`.
- `frontend/src/features/tournament/TournamentDetailPage.tsx` — reference usage of `formatMatchScore`.

No external ADRs/specs — requirements fully captured in decisions above.
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `formatMatchScore` (`@/types/match`): drop-in for MatchHistoryTab; `MatchEntry` already has the exact `Pick<...>` fields it needs.
- shadcn `Tabs/TabsList/TabsTrigger/TabsContent` (`@/components/ui/tabs`): reuse for the `Stats | Card` segmented toggle.
- `Button` (`@/components/ui/button`): outline variant for the Match History control (already used for the card toggle and Edit/Get Link).

### Established Patterns
- `PlayerDetailPage` renders two distinct layout branches (manager vs token) off `isManager`; both currently duplicate the card toggle. The shared view-controls cluster (D-06) should be defined once and used in both branches.
- View state is local component state (`useState`). The current `cardView` boolean becomes a Stats/Card selector plus a separate Match-History-open boolean.
- `tabContent` currently bundles Stats + Match History in one Tabs block — this must be split: Stats/Card into the toggle, Match History into the separate inline collapsible.

### Integration Points
- `StatsTab`, `MatchHistoryTab`, `PlayerTradingCard` are the three content pieces; their props/queries (`statsQuery`, `matchQuery`) are unchanged — only how/when each is shown changes.
- Frontend test gate (CLAUDE.md): `cd frontend && npm run lint && npm run test && npm run build` MUST be green before completion (CI gates Railway deploy; GSD post-merge gate does NOT run on this monorepo).
</code_context>

<specifics>
## Specific Ideas

- Penalty notation target string is literally `2 (4) : 2 (3)` (from `formatMatchScore`).
- "Card-first" is the headline intent: first paint should land on the Card with Match History collapsed.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.
</deferred>

---

*Phase: 57-player-view-ux-penalty-notation*
*Context gathered: 2026-06-29*
