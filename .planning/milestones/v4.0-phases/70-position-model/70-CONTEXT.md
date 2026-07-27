# Phase 70: Position Model - Context

**Gathered:** 2026-07-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Position labels reflect real on-pitch data, the position vocabulary supports 9v9 without duplication drift, and tournaments carry a squad-size format. Delivers POS-01..06.

**In scope:** LWB/RWB vocabulary addition + centralization/drift-guard; V13 `tournaments.squad_size` migration + form field; read-time "actual role" derivation with a noise filter; roster compact actual-role indicator; preferred positions added to the player detail page.

**Out of scope (hard boundaries):**
- **Do NOT modify the trading card or the existing position-% components** (`PositionBars.tsx`, `PositionBreakdownTable.tsx`) — they stay exactly as-is. This phase is *additive* to the detail page.
- No roster *redesign* (that's Phase 71 — Phase 70 only adds the compact actual-role indicator to the current table; ROST-09 later verifies the redesign preserves it).
- No pitch heatmap / formation diagram (deferred POS-F2).
- No 11v11 vocabulary/UI (deferred POS-F1) — `squad_size` is modeled to accept 11, but no 11v11 work ships here.
</domain>

<decisions>
## Implementation Decisions

### Position vocabulary (POS-02, POS-06)
- **D-01:** Add **LWB**, **RWB**, **LCB**, **RCB** → 14 codes total: `GK, CB, LCB, RCB, LB, RB, LWB, RWB, CDM, CM, CAM, LM, RM, ST`. (LCB/RCB are the correct denomination for a back four — 11v11 — and harmless redundancy with LB/RB at 9v9; centre-back variants CB/LCB/RCB sit together.)
- **D-02:** LWB/RWB and LCB/RCB join the **`def`** badge-color group in `PositionBadge.tsx`'s `POSITION_GROUP` map (blue), alongside CB/LB/RB.
- **D-03:** Centralize the vocabulary in a **single authoritative source** so future add/remove is a one-place change, with a **drift guard** (test or generation step) that fails if `Position.java`, `frontend/src/types/player.ts`, the `PlayerForm` position array, and `PositionBadge.tsx`'s `POSITION_GROUP` ever diverge. The current silent `?? 'mid'` fallback in `PositionBadge.tsx` should become unnecessary/safe once the guard exists.

### Squad size / tournament format (POS-01)
- **D-04:** V13 Flyway migration adds `tournaments.squad_size` (integer, values 7/9/11), **mirroring the existing `game_duration` precedent (V6)**; backfill **every existing tournament → 7** (all history to date is 7v7).
- **D-05:** New tournaments **default to 9** on the create form (team is mid-transition to 9v9); the field is a **7/9/11 selector**, editable on create and edit.

### Actual on-pitch role (POS-03, POS-04)
- **D-06:** Derived **read-time** from `player_match_position_minutes` (reuse the `StatsService.getPositionBreakdown` aggregation path; reuse the existing division-by-zero guard; **never sum pre-rounded percentages**).
- **D-07:** **Noise filter** — drop any position below a **minimum share threshold (~10% of the player's total minutes)** so one-off cameos (e.g. a defender's 3 minutes at ST) don't register as an actual role. Threshold should be a single named constant so it's tunable.
- **D-08:** **Roster compact indicator** = the **top 2–3 positions** by minutes (those clearing the ≥10% threshold, capped at 3), shown as small chips **visually distinct from the preferred badges** so preferred vs actual is legible at a glance.
- **D-09:** **Empty state** (player with no qualifying minutes — new signing, or the whole squad when 9v9 first starts and no 9v9 games exist yet): **show preferred positions only, silently** — no "actual role" element, no placeholder note.

### Preferred-vs-actual display (POS-05)
- **D-10:** Add the player's **preferred positions to the player detail *page*** (the manual badges). **Do not put preferred positions inside the trading card**, and do not alter the card or the existing actual-% components. The "preferred vs actual" contrast lives on the page by placing the new preferred-positions element near the existing actual-% breakdown — additive composition, not a redesign.

### Claude's Discretion
- Exact ordering within the position list/selector — decided: LCB/RCB after CB (centre-back family grouped), LWB/RWB after RB, before CDM.
- Where precisely on the detail page the preferred-positions element sits relative to the existing position-% section (near it, clearly labeled).
- Whether/where to surface `squad_size` read-only on tournament header/list views (fine to show alongside format/game-duration; not a hard requirement).
- The precise chip styling for the actual-role indicator (as long as it's distinct from preferred badges).
- Exact mechanism of the drift guard (unit test asserting the 4 sources match vs. a generation/codegen step) — planner/researcher to choose the lowest-friction option.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements & roadmap
- `.planning/REQUIREMENTS.md` — POS-01..06 (this phase's requirements) + Out of Scope table
- `.planning/ROADMAP.md` §"Phase 70: Position Model" — goal + 5 success criteria

### Research (v4.0)
- `.planning/research/SUMMARY.md` — cross-cutting synthesis (position model, 4-location sync risk, read-time derivation, no-heatmap)
- `.planning/research/ARCHITECTURE.md` — V13/`squad_size` assessment (mirror `game_duration`), `StatsService.getPositionBreakdown` read-time path, component boundaries
- `.planning/research/PITFALLS.md` — 4-location vocabulary drift, enum-vs-CSV-free-string mismatch, div-by-zero guard, rounded-% summing, avatar-index regression
- `.planning/research/FEATURES.md` — preferred-vs-actual patterns, 7v7/9v9 formation position lists
- `.planning/research/STACK.md` — zero new deps; hand-rolled/existing components

### Conventions
- `CLAUDE.md` §Database (Flyway migration rules; V13 is next), §UI Components (position badge red-scale + `selected` ring; avatar `player.id % PALETTE.length` in card contexts), §Form Patterns (`z.number()` + `valueAsNumber`, Radix Dialog `open` in deps), §"Testing & Verification" (manual frontend gate: lint + vitest + build)
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `backend/src/main/java/com/futbold/player/Position.java` — the enum (10 codes → 12); authoritative-source candidate for the backend side.
- `frontend/src/types/player.ts` — `POSITIONS` const array (one of the 4 sync points).
- `frontend/src/features/roster/PositionBadge.tsx` — `POSITION_GROUP` map (add LWB/RWB → `def`) + the `?? 'mid'` fallback flagged by research.
- `PlayerForm` position multi-select — a duplicated literal position array (4th sync point).
- `frontend/src/features/player-view/PositionBars.tsx` + `frontend/src/features/stats/PositionBreakdownTable.tsx` — existing actual-% visualizations with the div-by-zero guard. **Reuse for derivation logic; DO NOT modify their rendering per D-10.**
- `backend` `StatsService.getPositionBreakdown()` — read-time aggregation of `player_match_position_minutes`; basis for "actual role."
- `backend/src/main/java/com/futbold/tournament/Tournament.java` — has `TournamentFormat format` enum + `Integer gameDuration` (V6); `squad_size` mirrors `gameDuration` exactly.

### Established Patterns
- Flyway forward-only migrations V1–V12 applied; **V13 is next** (no other pending migration).
- Canonical CRUD (Entity→Repo→Service→Controller) for the tournament `squad_size` field; RHF+Zod form with `z.number()`+`valueAsNumber` for the selector.
- Position columns (`player_positions`, `player_match_position_minutes.position`) are **unconstrained VARCHAR** — adding LWB/RWB needs **no migration** (pure code change), matching the V7 rename precedent.

### Integration Points
- New `squad_size` flows: Tournament entity/DTO → repository → service → controller → tournament create/edit form.
- "Actual role" endpoint/derivation → consumed by the roster table (compact indicator) and the player detail page.
- Preferred positions (already on players) → surfaced on the detail page (new element).
</code_context>

<specifics>
## Specific Ideas

- Preferred vs actual must be **legible at a glance** on the roster — the chips for actual must not be confusable with the preferred position badges.
- The ~10% noise threshold exists specifically to suppress "utility cameo" positions; keep it a single tunable constant.
- The card is intentionally frozen — the user is happy with the current trading card and existing position-% components and does not want them touched.
</specifics>

<deferred>
## Deferred Ideas

- **11v11 support** (POS-F1) — `squad_size` accepts 11, but no 11v11 vocabulary/UI this phase; revisit when the team reaches 11v11.
- **Formation / pitch-layout diagram** (POS-F2) — bar-based comparison only for now.
- **DB-migration integration test** — matched this phase's todo scan (score 0.6) but is already assigned to **Phase 74** (`resolves_phase: 74`); not folded here.
</deferred>

---

*Phase: 70-position-model*
*Context gathered: 2026-07-18*
