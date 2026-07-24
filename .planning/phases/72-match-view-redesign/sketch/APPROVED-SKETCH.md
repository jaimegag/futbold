# APPROVED — MatchScoreboard Design Contract (Phase 72)

**Approved:** 2026-07-23 (human-verify gate, D-11)
**Source sketch:** `.planning/phases/72-match-view-redesign/sketch/scoreboard.html`
**Binding scope:** This document is the design-contract-of-record for the 72-02 React build.
Where it conflicts with the discretion *defaults* in `72-UI-SPEC.md`, **this document wins**.
It does NOT override the locked decisions D-01..D-10 in `72-CONTEXT.md` — those stand.

---

## Approved Visual Direction

### Single brand accent — Option A: maroon top stripe
- The scoreboard card carries **exactly one** brand accent: a **4px `#8b1c1c` (maroon-light) top border/stripe** across the top of the card.
- **Platinum `#b8b8c8` is explicitly dropped** for this surface. On the light slate/white card it desaturates into plain grey and reads no different from a neutral separator — it only worked on the dark trading-card background. Do NOT use platinum anywhere in the scoreboard.
- The score separator dash stays **neutral grey** (`#64748b`), NOT maroon (Option B was rejected).
- Team names, score digits, status pill, and body text stay neutral — the maroon stripe is the sole accent element (72-UI-SPEC Color restraint budget honored).

### "Our team" name treatment
- The **home/our team name** is inked in the near-black **deep maroon `#450a0a`** as a subtle ownership cue; the opponent name uses the normal body ink (`#0f172a`).
- This is a **near-black text tint, not a second brand accent** — it is text ink, not a colored fill/chip. The single *accent element* remains the maroon top stripe.

### Layout — score is the anchor (approved refinement)
- The **score is the only in-flow element** in the center column, so it aligns to the **vertical center of the two team names**.
- The **W/L/D badge floats BELOW** the score (absolutely positioned / offset) and must **not push the score up** — a scored-but-badged match and a no-score match keep the score at the same vertical position.
- The **penalty sub-line floats ABOVE** the score (e.g. `pens 3–4`) and must **not push the score down**.
- Score column layout: `[ pens (above) ] / [ score (anchor) ] / [ W/L/D badge (below) ]`, with pens/badge offset so they never displace the score line.

### Scoreboard content & orientation
- **Centered score, two team names side-by-side, names only — no logos, no opponent crest placeholder** (D-01/D-03).
- **Orientation follows D-02:** `homeAway === 'HOME'` → **our team LEFT**, opponent right. `homeAway === 'AWAY'` → **opponent LEFT**, our team right. **null/unset → our team LEFT** (home-style default).
- The displayed left–right score follows the visual order: it is `leftTeamGoals – rightTeamGoals`. Our side always shows `goalsFor`; the opponent side shows `goalsAgainst`. (Home `2–0` win renders `2 – 0`; the same win away renders `0 – 2` with the Win badge.)
- **Penalties:** when present, show a muted `pens {penaltyFor}–{penaltyAgainst}` sub-line above the score, oriented to match the score sides.

### No-score / Scheduled state
- The score column renders a **single neutral en-dash `–`** placeholder — **never a fake `0 – 0`** (D-05).
- **No W/L/D badge** in the no-score/Scheduled state.

### Status pill (D-06)
- A **low-prominence, read-only** status pill sits on the **metadata line near the date/tournament** (NOT inside the scoreboard), rendered for all viewers.
- Style: **neutral/muted** chip (~12px, muted grey text, subtle border, `#f8fafc` fill). **No maroon/platinum, no green/red semantic color.** It must read visually quieter than both the score and the W/L/D badge.

### Typography (resolved discretion defaults)
- **Score:** `text-4xl` / **36px** bold desktop, shrinking to `text-3xl` / **28px** on mobile. Tabular-nums.
- **Team names:** ~**20px** / 700 desktop, ~15px on mobile.
- **Status pill:** ~12px / 600. **W/L/D badge:** ~12px / 700 (its inherited weight is unchanged — restyle in place only, do not re-type it).

### Mobile rule (D-10 / responsive)
- At narrow viewports (~375px), keep the **same three-column `name / score / name` shape** — shrink type and padding only. **Do NOT restack vertically.**
- Long opponent names **truncate with an ellipsis**, not wrap/restack.

---

## No-Regress Conventions (MUST hold in 72-02)

- **W/L/D badge shows only for `COMPLETED` matches with a score** (D-04). Reuse the existing `resultBadge(match.result)` presentation, restyled — do not invent a new result mapping.
- **`match.status` reads must not regress (D-10):** `SquadPicker` squad-lock gating (`MatchDetailPage.tsx:393`), `PlayerStatsTable` (`:418`), and the penalty-reveal gating (`showPenalty` / the `COMPLETED && hasScore` branch at ~`:260`) keep working. `MatchTable.tsx:29` also reads `match.status`.
- **Manager score form + status `<Select>` stay inline** (restyled) under the scoreboard — not moved into the Edit-match dialog or a collapsible (D-09).
- **Status `<Select>` reduced to Scheduled / Completed only (UI-only)** — `CANCELLED` dropped from the dropdown; **backend/DB enum untouched**; a legacy `CANCELLED` value must still render gracefully in both the pill and the Select (D-07/D-08).
- Squad, Match Events, and per-player Stats sections remain intact and functional below the new header (D-10 / MATCH-06).

---

## Approval Notes / Tweaks Recorded

- Accent choice: **Option A (maroon top stripe)** — chosen over Option B (maroon separator) and over the dropped platinum.
- Score/badge/pens alignment refinement (score anchors to the team-name center; badge below and pens above float without displacing the score) — requested at the gate and approved.
- No-score glyph: **en-dash `–`** (default kept).
- No changes to the locked D-01..D-10 decisions.

## Post-Build Reconciliation (2026-07-24)
- **Penalty display:** during 72-02 the build reused the shared `formatMatchScore()` helper, which renders penalties **inline** (`2 (3) : 2 (4)`) with a colon separator, rather than the separate floating `pens 3–4` line + en-dash this contract originally described. **The user reviewed both and chose to KEEP the inline notation** for app-wide consistency with the match list / standings. This supersedes the "floating pens above" / en-dash wording above. The score-anchor intent still holds: the W/L/D badge sits in its own row below the score and does not displace the score/name alignment.
