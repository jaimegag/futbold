# Phase 72: Match-View Redesign - Context

**Gathered:** 2026-07-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Redesign the match-detail header (`frontend/src/features/match/MatchDetailPage.tsx`)
around a new centered `MatchScoreboard` component: score centered, two team names
side-by-side, replacing the current in-body "Result" presentation. Relocate the
match status to a low-prominence secondary metadata area (kept, not removed). The
Squad, Match Events, and per-player Stats sections stay intact and functional below
the new header, and the header is responsive on mobile.

**In scope:** the scoreboard header, status display/relocation, the reduced status
`<Select>` value set (UI-only), and restyling the manager score/status edit controls
in place. **Out of scope:** any backend/DB change to the match status enum, changes
to Squad/Events/Stats internals, and any new match-view capability.
</domain>

<decisions>
## Implementation Decisions

### Scoreboard content & orientation (MATCH-04)
- **D-01:** New `MatchScoreboard` component — score **centered**, two team names
  **side-by-side**, replacing the current body "Result" `<section>` (`MatchDetailPage.tsx` ~L255-271).
- **D-02:** **Orientation reflects home/away** — the **home** team is on the **left**,
  the **away** team on the **right**. Our side flips depending on `match.homeAway`
  (`'HOME'` → us left; `'AWAY'` → us right). Opponent name from `match.opponent`, our
  name from `VITE_TEAM_NAME`.
- **D-03:** **Names only — no logos.** Both sides render team name as text only
  (symmetric). Do NOT show `VITE_TEAM_LOGO_URL` in the scoreboard and do NOT add a
  placeholder crest for the opponent.
- **D-04:** **W/L/D result badge stays in the scoreboard**, near/under the centered
  score (reuse the existing `resultBadge(match.result)` presentation, restyled). Only
  shown for `COMPLETED` matches with a score, as today.
- **D-05:** **No-score / Scheduled state:** the scoreboard renders a neutral score
  placeholder (e.g. `–`) instead of a number when there's no score yet. Exact
  treatment to be shown in the sketch (D-11).

### Status relocation (MATCH-05)
- **D-06:** Add a **low-prominence, read-only status pill near the date/tournament**
  in the header (there is currently NO read-only status shown to viewers — the pill
  is the new element). Keep it visually secondary/muted — the user explicitly wants
  status de-emphasized.
- **D-07:** **Reduce the manager status `<Select>` to two values — Scheduled and
  Completed — UI-only.** Drop `CANCELLED` from the dropdown options (the user deletes
  a match rather than cancelling it). **Do NOT change the backend/DB status enum** —
  `SCHEDULED | COMPLETED | CANCELLED` remains valid server-side.
- **D-08:** **Legacy-CANCELLED edge case:** if an existing match already has
  `status = CANCELLED`, the read-only pill and the `<Select>` must still render it
  gracefully (display the value; do not crash or show empty) — just don't offer
  CANCELLED as a *new* selectable choice.

### Manager edit controls (MATCH-04/05)
- **D-09:** The manager-only score form + status `<Select>` **stay inline** (restyled)
  under the scoreboard — they are NOT moved into the Edit-match dialog or a collapsible.
  (This is not a separate relocation; the "Result" section's write controls remain,
  just re-homed under the new header.)

### No-regress requirements (MATCH-06)
- **D-10:** `match.status` is still consumed correctly everywhere it's read after the
  redesign: `SquadPicker` squad-lock gating (`MatchDetailPage.tsx:393`), penalty-reveal
  gating (`showPenalty` / L260 completed+score branch), `PlayerStatsTable` (L418), and
  `MatchTable.tsx:29`. Squad, Events, Stats sections remain intact below the header.
  Header must be legible/usable at mobile widths.

### Process / design gate
- **D-11:** **Sketch-first gate (Phase 71 pattern).** Produce throwaway HTML sketch(es)
  of the scoreboard for human approval BEFORE any React, then record the approved
  direction in an `APPROVED-SKETCH.md` design contract that 72's build plan(s)
  implement against. The sketch MUST show: both home/away orientations, the read-only
  status pill (Scheduled vs Completed), the in-scoreboard W/L/D badge, and a
  Scheduled/no-score state. This lets the user see the reduced-prominence status pill
  before it's built.

### Claude's Discretion
- Exact maroon/platinum accent application on the scoreboard (within the established
  brand: maroon-light `#8b1c1c`, platinum `#b8b8c8`), typography scale, and the
  precise no-score placeholder glyph — to be proposed in the sketch (D-11).
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope
- `.planning/ROADMAP.md` — Phase 72 goal + 5 success criteria (§"### Phase 72: Match-View Redesign")
- `.planning/REQUIREMENTS.md` — MATCH-04, MATCH-05, MATCH-06 (lines 27-29)

### Design precedent (sketch-first pattern + brand)
- `.planning/phases/71-roster-redesign/sketch/APPROVED-SKETCH.md` — the Phase 71 sketch-contract precedent this phase replicates (design-contract-of-record pattern)
- `.claude/skills/sketch-findings-futbold/SKILL.md` — maroon `#8b1c1c` / platinum `#b8b8c8` brand palette source; auto-loads during UI implementation
- `CLAUDE.md` §"Team branding env vars" — `VITE_TEAM_NAME` / `VITE_TEAM_LOGO_URL`; §"Testing & Verification" — mandatory frontend gate

### Code to modify
- `frontend/src/features/match/MatchDetailPage.tsx` — current header + "Result" section + inline manager controls (the file the scoreboard replaces/restyles)
- `frontend/src/features/match/MatchTable.tsx` — also reads `match.status` (L29); check no regression
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `resultBadge(match.result)` in `MatchDetailPage.tsx` — existing W/L/D badge, reuse restyled in the scoreboard (D-04).
- `Badge` (shadcn) and the maroon-header treatment from Phase 71 (`bg-[#8b1c1c]`) — brand-consistent building blocks for the pill and scoreboard accents.
- `VITE_TEAM_NAME` — our team's display name for the scoreboard's "our" side.

### Established Patterns
- Sketch-first design gate + `APPROVED-SKETCH.md` as design-contract-of-record (Phase 71-01).
- `match.status` is a shared signal: squad-lock (`SquadPicker`), penalty gating (`showPenalty`), stats, and match list. Any status UI change must preserve these reads (D-10).
- Manager write controls are gated on `canWrite`; score form uses `z.number()` + `valueAsNumber` per CLAUDE.md form rules.

### Integration Points
- `MatchScoreboard` is a new presentational component consuming `match` fields
  (`goalsFor/goalsAgainst/penaltyFor/penaltyAgainst/result/status/opponent/homeAway`)
  + `VITE_TEAM_NAME`; it replaces the "Result" `<section>` and sits in the header region.
- The read-only status pill lives near the date/tournament badge block (`MatchDetailPage.tsx` ~L209-227).
</code_context>

<specifics>
## Specific Ideas

- The user emphasized status is **rarely changed** and **de-emphasized** — the pill
  must read as secondary metadata, not a prominent control.
- `CANCELLED` is effectively dead in practice (delete-instead), hence the two-value
  UI `<Select>` — but this is a **UI-only reduction**, backend untouched.
- Scoreboard mental model confirmed via preview: `HOME match: US 2 – 0 OPP` /
  `AWAY match: OPP 0 – 2 US`, with `[ WIN ]` badge under the centered score.
</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (The one weak todo match —
DB-migration integration test, score 0.2 — belongs to Phase 74, not folded.)
</deferred>

---

*Phase: 72-match-view-redesign*
*Context gathered: 2026-07-22*
