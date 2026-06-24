# Phase 51: Cup Penalty Shootouts - Context

**Gathered:** 2026-06-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Managers can record penalty-shootout scores on **tied cup knockout** matches; the
winner is derived from the shootout result and shown in the score editor, match
lists/detail, player views, and the cup bracket.

**Critical model note:** The match model is **single-team-centric**, NOT
home/away-scored. A `Match` stores `goalsFor` / `goalsAgainst` (our team's
perspective), plus `opponent`, `homeAway`, and `round` (a `CupRound` enum).
Therefore penalty columns are **`penalty_for` / `penalty_against`**, NOT the
`penalty_home`/`penalty_away` named in the STATE.md note (that note's column
names are wrong — follow the actual entity).

**Gate for penalty entry:** tournament `format == CUP` **AND** `round != null`.
All `CupRound` values (ROUND_OF_16…FINAL, THIRD_PLACE) are knockout; league /
group-stage matches have `round == null`. Tied = `goalsFor == goalsAgainst`.

</domain>

<decisions>
## Implementation Decisions

### Penalty Entry UX (CUP-01)
- **D-01:** Penalty inputs live on the **MatchDetailPage score form** (the existing
  `goalsFor`/`goalsAgainst` form → `useUpdateScore`), extended with
  `penaltyFor`/`penaltyAgainst`.
- **D-02:** **Live-on-tie reveal** — penalty home/away inputs appear immediately
  while editing the score, the moment the regulation values are equal AND it's a
  cup knockout match. No separate save step; one form submit persists regulation
  + penalty scores together.
- **D-03:** Penalty inputs must NOT appear for league/group matches or
  non-tied cup matches.
- **D-04 (constraint):** A shootout always has a winner — `penaltyFor` and
  `penaltyAgainst` must differ. Equal penalty values are invalid (block save /
  validation error). If penalties are equal or unset on a tied match, no winner
  is derived and it still reads as a draw.

### Winner Derivation & Notation (CUP-02, CUP-04)
- **D-05:** Winner derives **on read** in the backend (`MatchService.deriveResult`
  pattern): if regulation tied AND both penalty scores set AND unequal, winner =
  higher penalty count. The derived `result` letter **flips from "D" to "W"/"L"**
  accordingly (satisfies success criterion 2 — no longer shows "Draw").
- **D-06:** Display notation is **parenthetical penalties**: `2 (4) – 2 (3)`,
  regulation score with penalty count in parentheses. Applied consistently across
  match lists, match detail, player views, and the bracket. Result letter (W/L)
  shows alongside as today.

### Cup Bracket — Scope & Advancement (CUP-03)
- **D-07:** **Both our matches AND external bracket matches** support penalties.
  External tied knockout matches (other teams) get penalty score fields too, so
  the bracket can fully resolve/advance every knockout winner — not just ours.
- **D-08 (scope expansion implication):** V12 migration adds penalty columns to
  **both `matches` and `external_matches`**. `BracketMatch` DTO gains
  `homePenalty`/`awayPenalty` (mapped from our match's for/against by
  `isOurTeamHome`, or directly from external match). The bracket external-match
  add/edit form (`AddExternalMatchForm` / inline edit in `CupBracketSection`)
  gains penalty inputs with the same live-on-tie reveal behavior.
- **D-09:** Bracket winner highlighting must become **penalty-aware**: the
  existing `homeScore > awayScore` bolding logic fails on penalty-decided ties
  (regulation scores are equal), so winner bold/advance must fall back to the
  penalty count when regulation is tied. Show the `(4)`/`(3)` notation in the
  bracket too.

### Stats Ripple
- **D-10:** A penalty-shootout win **counts as a Win** in player/match aggregate
  W/D/L stats — consistent with the displayed match result. No special "shootouts
  are officially draws" handling. Since the result letter already flips to W/L,
  any consumer of the derived `result` inherits this for free; verify aggregate
  stat consumers read the derived result and not a raw `goalsFor vs goalsAgainst`
  comparison.

### Claude's Discretion
- Exact placement/styling of the revealed penalty inputs within the score form.
- Whether penalty validation is client-side (Zod), server-side, or both
  (recommend both, per existing form conventions).
- DTO field naming for penalties on `MatchResponse`/`UpdateScoreRequest` and the
  bracket DTO (follow existing naming idiom).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external ADRs/specs exist for this phase — requirements are fully captured in
the decisions above plus the requirement/roadmap entries below. The key
references are the in-codebase model and pattern files:

### Requirements & Roadmap
- `.planning/REQUIREMENTS.md` — CUP-01..CUP-04 definitions
- `.planning/ROADMAP.md` §"Phase 51: Cup Penalty Shootouts" — goal + 4 success criteria
- `.planning/STATE.md` §"Phase 51" — V12 migration note (⚠ column names there are
  wrong; use `penalty_for`/`penalty_against` per the actual entity)

### Backend model & service
- `backend/src/main/java/com/futbold/match/Match.java` — entity to extend
  (`goalsFor`/`goalsAgainst`, `round`, no home/away scores)
- `backend/src/main/java/com/futbold/match/MatchService.java` §`deriveResult`
  (line ~243) + `updateScore` (line ~84) — winner derivation + score persistence
- `backend/src/main/java/com/futbold/match/MatchDto.java` — `MatchResponse`,
  `UpdateScoreRequest` records to extend with penalty fields
- `backend/src/main/java/com/futbold/tournament/ExternalMatch.java` — external
  bracket match entity (gains penalty columns)
- `backend/src/main/java/com/futbold/tournament/TournamentFormat.java` (LEAGUE/CUP),
  `backend/src/main/java/com/futbold/match/CupRound.java` (knockout rounds)
- `backend/src/main/resources/db/migration/` — V11 is latest; add **V12** for
  penalty columns on `matches` + `external_matches`

### Frontend display & entry
- `frontend/src/features/match/MatchDetailPage.tsx` (score form, ~line 31-102) —
  where penalty inputs are added with live-on-tie reveal
- `frontend/src/features/match/useMatchMutations.ts` — `useUpdateScore` mutation
- `frontend/src/features/match/MatchTable.tsx` — match list notation
- `frontend/src/features/tournament/CupBracketSection.tsx` — bracket display,
  winner highlight (lines ~49-56), external match add/edit form
- `frontend/src/types/tournament.ts` — `BracketMatch`, `CreateExternalMatchRequest`,
  `UpdateExternalMatchRequest` (gain penalty fields)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Score form on MatchDetailPage** — already uses `z.number()` + `valueAsNumber`
  per project convention; extend with conditional penalty fields.
- **`deriveResult` in MatchService** — single source of W/D/L truth; extend it to
  be penalty-aware so all `result` consumers inherit winner-on-penalties.
- **Bracket winner-highlight (`homeWins`/`awayWins`)** in `CupBracketSection` —
  reuse the styling, add a penalty-tiebreak branch.

### Established Patterns
- Single-team-centric match model (for/against), NOT home/away scoring.
- Conditional form fields via React Hook Form `watch()` + Radix Dialog reset with
  `open` in deps (project convention — relevant if penalty reveal lives in a dialog).
- 409 conflict / `ResponseStatusException` → `GlobalExceptionHandler` for backend
  validation errors.
- Flyway: every schema change is a new migration (V12 here); never edit applied ones.

### Integration Points
- `MatchService.deriveResult` → result feeds match views, player stats aggregation.
- Bracket DTO mapping (our match for/against → home/away by `isOurTeamHome`) must
  also map penalties.
- Frontend write controls are role-gated (`useCanWrite`, Phase 50) — penalty entry
  must respect the same manager-only gate.

</code_context>

<specifics>
## Specific Ideas

- Notation reference: `2 (4) – 2 (3)` (regulation, penalties in parens) — standard
  football shootout notation, used everywhere a shootout-decided score is shown.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 51-Cup Penalty Shootouts*
*Context gathered: 2026-06-23*
