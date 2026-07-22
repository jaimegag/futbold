# Phase 72: Match-View Redesign - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-22
**Phase:** 72-match-view-redesign
**Areas discussed:** Scoreboard content & orientation, Status relocation target, Manager edit controls placement, Sketch-first gate

---

## Sketch-first gate

| Option | Description | Selected |
|--------|-------------|----------|
| Sketch-first (like P71) | Throwaway HTML mockup approved, then APPROVED-SKETCH.md becomes the build contract | ✓ |
| Build directly in React | Skip the sketch gate, go straight to MatchScoreboard.tsx | |

**User's choice:** Sketch-first (like P71)
**Notes:** Scoreboard is a visible hero element; sketch will let the user preview the reduced-prominence status pill and both orientations before build.

---

## Scoreboard orientation

| Option | Description | Selected |
|--------|-------------|----------|
| Us always left (fixed) | Our team always left regardless of home/away | |
| Reflect home/away | Home team left, away team right; our side flips by match.homeAway | ✓ |

**User's choice:** Reflect home/away
**Notes:** Mirrors real scoreboards. `HOME match: US 2–0 OPP` / `AWAY match: OPP 0–2 US`.

---

## Scoreboard content — team logo

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, our logo only | Show VITE_TEAM_LOGO_URL beside our name; opponent name-only/placeholder | |
| No, names only | Both sides text-only, symmetric | ✓ |

**User's choice:** No, names only
**Notes:** Avoids an empty/placeholder crest on the opponent side; symmetric.

---

## Scoreboard content — W/L/D result badge

| Option | Description | Selected |
|--------|-------------|----------|
| In the scoreboard, by the score | Small W/L/D badge near/under the centered score | ✓ |
| With the status pill area | Move W/L/D to the secondary metadata line | |
| Color the score instead | No badge; tint the score green/red/neutral | |

**User's choice:** In the scoreboard, by the score
**Notes:** Result stays where the eye already is (`[ WIN ]` under the score).

---

## Status relocation target

| Option | Description | Selected |
|--------|-------------|----------|
| Row in Match Info list | Add a Status row to the existing Match Info <dl> | |
| Pill near date/tournament | Small status pill in the header by date/tournament | ✓ |
| Own metadata line | Dedicated status line under the scoreboard | |

**User's choice:** Pill near date/tournament (read-only, low-prominence)
**Notes:** User clarified intent: status is rarely changed and CANCELLED is effectively unused (they delete instead). Wants reduced UI prominence AND reduced values offered — only **Scheduled/Completed** in the manager `<Select>` — **without** backend/DB enum changes. Legacy CANCELLED matches must still render gracefully. There is currently no read-only status shown to viewers, so the pill is a net-new element.

---

## Manager edit controls placement

| Option | Description | Selected |
|--------|-------------|----------|
| Inline under scoreboard | Keep score form + status Select inline, restyled | ✓ |
| Fold into Edit dialog | Move editing into MatchForm dialog | |
| Collapsible section | Collapsible "Edit result" panel | |

**User's choice:** Inline under scoreboard
**Notes:** User flagged this as largely redundant with the status question — editing stays put; only the read-only pill is new. Captured as "controls stay inline (restyled), not relocated."

---

## Claude's Discretion

- Exact maroon/platinum accent application, typography scale, and the no-score placeholder glyph on the scoreboard — to be proposed in the sketch.

## Deferred Ideas

None — discussion stayed within phase scope. (Weak todo match: DB-migration integration test, score 0.2 → Phase 74, not folded.)
