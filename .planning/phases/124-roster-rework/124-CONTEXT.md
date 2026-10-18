# Phase 124: Roster Rework - Context

**Gathered:** 2026-10-18
**Status:** Ready for planning

<domain>
## Phase Boundary

`/roster` is rebuilt around the positions a player has actually played. Actual Positions badges take
the GK/DEF/MID/FWD group colors, the row actions become labeled text pills under a centered
Actions header, and two new columns arrive: a sortable **Last appeared** date and a **Joined**
season. A deactivated player's name stops being a keyboard-reachable link. Requirements:
ROST-19 – ROST-24. Feature lives in `frontend/src/features/roster/`; the two new values come from
the backend player API.

</domain>

<decisions>
## Implementation Decisions

### Last appeared (ROST-22)
- **D-01:** A match counts as an appearance only when the player has **recorded minutes**
  (`player_match_stats.minutes_played > 0`). Squad membership alone does not count, so an unused sub
  or a squad picked for a future SCHEDULED match never moves the date. (Local data has exactly this
  case: match 32, SCHEDULED 2026-05-10, 10-player squad, 0 minutes.)
- **D-02:** The value is the **latest `matches.match_date`** among those matches. Matches with a
  null `match_date` are ignored.
- **D-03:** Data arrives as a **new field on the player API** (`GET /api/players` →
  `PlayerResponse`), computed server-side in one query, not derived in the browser. `/roster` gains
  no extra request. This triggers the `mvn -B verify` gate named in the ROADMAP success criteria.
  Field name and query shape are the planner's call.
- **D-04:** Displayed with the app's existing date-fns format **`MMM d, yyyy`** (e.g. "Mar 21,
  2026"), as `TournamentTable.tsx` does.
- **D-05:** A player who has never played shows **`—`** (em dash, like `TournamentTable`), and
  **sorts last in both sort directions**. The sort still sits under the pinned
  active-before-deactivated grouping (`ACTIVE_GROUP_SORT`, ROST-11 / D-100-08).
- **D-06:** On the mobile card stack the value shows as a **small muted line** on the card (e.g.
  `Last: Mar 21, 2026`). It isn't sortable there, the same as today's card stack.

### Joined season (ROST-23)
- **D-07:** Its **own column** on desktop, headed **"Joined"**, and sortable. On the mobile card it
  shares the muted line with Last appeared (`Last: Mar 21, 2026 · 2025-26`, per the approved
  mockup below).
- **D-08:** The value is the tournament's **season text as stored** (e.g. `2025-26`), with no
  prefix.
- **D-09:** "Earliest" is the **lowest non-null `tournaments.season` string** among tournaments
  whose matches have the player in `match_squads`. String order is correct for the `YYYY-YY`
  shape. Tournaments with a null season are ignored, and match or tournament start dates are not
  used.
- **D-10:** **Any squad counts**, including the squad of a SCHEDULED match. ROST-23 says "in a squad
  for", so a new player picked for an upcoming match gets the tag at once. This differs from D-01
  on purpose: Joined is about membership, Last appeared about playing.
- **D-11:** A player with no qualifying squad shows `—` and sorts last, the same rule as D-05.
- **D-12:** Arrives on the same player API response as D-03.

### Action pills (ROST-20, ROST-21)
- **D-13:** Desktop: **pills centered in the Actions cell, header centered over them** (replaces
  today's `text-right` header and `justify-end` container).
- **D-14:** Pill style: **outline, `rounded-full`, thin border, muted text, label only, no icons**.
  Delete has red text and border, and the divider before Delete stays. Hover colors carry over from
  today: Reactivate goes green, Deactivate and Delete go destructive.
- **D-15:** Mobile (below `md`): the pills get **their own row at the bottom of the card**. The
  approved layout:

  ```
  (av) Lionel Messi          #10
  ACTUAL [ST] [RW]
  Last: Mar 21, 2026 · 2025-26
  [Edit][Deactivate][Get Link][Delete]
  ```

  The four pills must fit at **360px with no horizontal scroll**. The label is "Reactivate" in place
  of "Deactivate" for an inactive player.
- **D-16:** Deactivate and Delete **keep the native `confirm()`**, so behavior is unchanged. The
  aria-labels (`Edit {name}`, `Get Link for {name}`, …) stay, and existing tests keyed on them should
  keep passing.

### Actual Positions colors (ROST-19)
- **D-17:** Badges take **`PositionBadge`'s default look**: light group tint with colored text and
  border (GK yellow, DEF blue, MID green, FWD red). This applies on desktop and in the card stack.
- **D-18:** **Merge into one badge.** `ActualRoleBadge` is deleted and the roster renders
  `PositionBadge` directly. The now-unused **`selected` variant is removed**, since Phase 123 removed
  the only picker that used it. `POSITION_GROUP` stays exported, because `PositionBreakdownTable`
  imports it.
- **D-19:** The actual-role rules are unchanged: top 3 by minutes, positions under 10% of minutes
  dropped (`deriveActualRoles`), ordered by most minutes first. Only the color changes.

### Deactivated name (ROST-24)
- **D-20:** Carried forward from Phase 112 (ROST-15 / D-03, avatar): a deactivated player's name
  renders as **plain text with no `<Link>`**, in both the desktop name cell (`columns.tsx`) and the
  mobile card (`PlayerTable.tsx`). It keeps the dimmed, struck-through look, so the name is neither
  in the tab order nor exposed as a link. Today both places render a `<Link>` with
  `pointer-events-none`, which is still focusable. Active names are unchanged.

### Claude's Discretion
- Backend shape: field names, whether the values come from one aggregate query or two, and where
  it lives (`PlayerService`/`PlayerRepository`). Additive fields only, nothing removed from
  `PlayerResponse`.
- The desktop column order and widths for Last appeared and Joined, within the width that Phase
  123's removal of Preferred Positions freed.
- Whether `PlayerRowActions` keeps its `size` prop or moves to one pill size for both layouts.
- Updating CLAUDE.md's UI Components "Position badges" bullet (it says `PositionBadge` has no
  rendering caller and that a future picker must pass `selected`). Both stop being true under
  D-18. It's a prose fix in the same phase.
- Removing the now-stale "Color Contrast Rule" comment in `ActualRoleBadge.tsx` along with the file.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and scope
- `.planning/ROADMAP.md` § "Phase 124: Roster Rework" — success criteria 1–5 and scope notes (table
  hidden below `md`, so header centering is checkable only at 768px and up; pills must fit at 360px)
- `.planning/REQUIREMENTS.md` — ROST-19 to ROST-24

### Layout traps (pills are buttons)
- `CLAUDE.md` § "UI Components": never put `truncate` on a `<button>`; check computed `display`, not
  the tag; jsdom cannot observe layout, so verify fit and centering in a real browser; assert the
  negative
- `CLAUDE.md` § "API Conventions": native `confirm()` blocks browser automation, so Deactivate and
  Delete must be driven by hand in UAT

### Prior roster decisions
- `.planning/milestones/v4.0-phases/71-roster-redesign/sketch/APPROVED-SKETCH.md`: the roster's
  approved visual baseline (maroon header, Compact-A card stack)
- `.planning/milestones/v5.7-phases/112-roster-avatar-link/112-CONTEXT.md`: no anchor for a
  deactivated avatar (the pattern D-20 extends to the name)
- `.planning/milestones/v5.1-phases/98-player-card-mobile-polish/98-CONTEXT.md`: card-stack and
  table split at `md`
- `.planning/phases/123-preferred-positions-removal/123-CONTEXT.md`: D-08 left the mobile `Actual`
  row for this phase to redesign

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/roster/PositionBadge.tsx`: `PositionBadge` + `POSITION_GROUP` +
  `GROUP_CLASSES`, the group colors D-17 reuses
- `frontend/src/features/roster/actualRole.ts`: `deriveActualRoles`, unchanged (D-19)
- `frontend/src/features/roster/PlayerRowActions.tsx`: single source for the four actions, used by
  both the table (`size="sm"`) and the card (`size="xs"`), becomes the pill row
- date-fns `format(parseISO(v), 'MMM d, yyyy')` in `features/tournament/TournamentTable.tsx:88`

### Established Patterns
- `PlayerTable.tsx`: `ACTIVE_GROUP_SORT` is pinned before every user sort; new sortable columns
  must sit under it
- `PlayerAvatarLink` vs `PlayerAvatar` split on `player.active`: the model for D-20
- `RosterPage.tsx` loads `queryKeys.players.all` plus the all-time `positionBreakdown`. The new
  fields ride the first query (D-03).

### Integration Points
- Backend: `backend/src/main/java/com/futbold/player/PlayerDto.java` (`PlayerResponse` record),
  `PlayerService`, `PlayerRepository`. Data comes from `player_match_stats` (minutes, D-01),
  `match_squads` → `matches` → `tournaments.season` (D-09)
- Frontend: `frontend/src/types/player.ts` `Player` interface gains the two fields; any other
  `Player` consumer and test fixtures need the fields added
- `PlayerControllerIT` covers the player API and needs cases for the never-played player, the
  squad-only player (scheduled match: Joined set, Last appeared `—`), and the null-season tournament

</code_context>

<specifics>
## Specific Ideas

- The mobile card mockup under D-15 was picked from a side-by-side preview. Treat it as the
  approved layout.
- Local data covers every edge case: match 32 (SCHEDULED, squad 10, 0 minutes), match 17 (squad
  12, 10 played), and tournament 8 (null season).

</specifics>

<deferred>
## Deferred Ideas

None. The discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (gsd-core defect 2): this matched
  on keywords only. It is a tooling monitor and unrelated to the roster.

</deferred>

---

*Phase: 124-roster-rework*
*Context gathered: 2026-10-18*
