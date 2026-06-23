# Phase 51: Cup Penalty Shootouts - Pattern Map

**Mapped:** 2026-06-23
**Files analyzed:** 10 new/modified files
**Analogs found:** 10 / 10

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `backend/.../db/migration/V12__add_penalty_columns.sql` | migration | transform | `V11__add_guest_player_name_columns.sql` / `V6__add_game_duration_to_tournaments.sql` | exact |
| `backend/.../match/Match.java` | model | CRUD | `backend/.../tournament/ExternalMatch.java` (nullable Integer columns) | exact |
| `backend/.../match/MatchDto.java` | model | request-response | self (records `MatchResponse`, `UpdateScoreRequest` to extend) | exact |
| `backend/.../match/MatchService.java` | service | CRUD | self (`deriveResult` + `updateScore` to extend) | exact |
| `backend/.../tournament/ExternalMatch.java` | model | CRUD | `backend/.../match/Match.java` (nullable Integer score columns) | exact |
| `backend/.../tournament/TournamentDto.java` | model | request-response | self (`BracketMatchResponse`, `CreateExternalMatchRequest`, `UpdateExternalMatchRequest`) | exact |
| `backend/.../tournament/TournamentService.java` | service | CRUD | self (`getBracket` OUR_MATCH mapping block, `createExternalMatch`, `updateExternalMatch`) | exact |
| `frontend/src/types/match.ts` | model | request-response | self (`Match` interface, `UpdateScoreDto`) | exact |
| `frontend/src/types/tournament.ts` | model | request-response | self (`BracketMatch`, `CreateExternalMatchRequest`, `UpdateExternalMatchRequest`) | exact |
| `frontend/src/features/match/MatchDetailPage.tsx` | component | request-response | self (score form, score display — lines 32–118, 207–214) | exact |
| `frontend/src/features/match/MatchTable.tsx` | component | request-response | self (score column cell — lines 63–72) | exact |
| `frontend/src/features/player-view/MatchHistoryTab.tsx` | component | request-response | self (score string — lines 21–24) | exact |
| `frontend/src/features/tournament/CupBracketSection.tsx` | component | request-response | self (`MatchCard` lines 49–56, `AddExternalMatchForm` lines 107–143) | exact |
| `frontend/src/features/match/useMatchMutations.ts` | hook | request-response | self (`useUpdateScore` lines 42–52) | exact |
| `frontend/src/api/playerView.ts` | service | request-response | self (`MatchEntry` interface lines 67–79) | exact |

---

## Pattern Assignments

### `V12__add_penalty_columns.sql` (migration, transform)

**Analogs:**
- `backend/src/main/resources/db/migration/V11__add_guest_player_name_columns.sql` — multi-column ADD to one table
- `backend/src/main/resources/db/migration/V6__add_game_duration_to_tournaments.sql` — single nullable column ADD

**V11 pattern** (full file):
```sql
ALTER TABLE match_events
    ADD COLUMN guest_player_name      VARCHAR(100),
    ADD COLUMN assist_guest_name      VARCHAR(100),
    ADD COLUMN player_out_guest_name  VARCHAR(100);
```

**V6 pattern** (full file):
```sql
ALTER TABLE tournaments ADD COLUMN game_duration INTEGER;
```

**Apply:** V12 adds `penalty_for INTEGER` and `penalty_against INTEGER` (nullable, no DEFAULT) to **both** `matches` and `external_matches`. Use separate `ALTER TABLE` statements, one per table. Follow V11 style (multi-column ADD in one statement per table):
```sql
ALTER TABLE matches
    ADD COLUMN penalty_for      INTEGER,
    ADD COLUMN penalty_against  INTEGER;

ALTER TABLE external_matches
    ADD COLUMN home_penalty INTEGER,
    ADD COLUMN away_penalty INTEGER;
```

Note: column names on `matches` follow the entity's for/against perspective; columns on `external_matches` follow home/away perspective to match `ExternalMatch`'s `homeScore`/`awayScore` naming idiom.

---

### `Match.java` (model, CRUD)

**Analog:** `backend/src/main/java/com/futbold/match/Match.java` (self) + `ExternalMatch.java` for nullable Integer pattern

**Existing nullable Integer column pattern** (`Match.java` lines 40–44):
```java
@Column(name = "goals_for")
private Integer goalsFor;

@Column(name = "goals_against")
private Integer goalsAgainst;
```

**Apply:** Add two new fields immediately after `goalsAgainst`, following the exact same nullable `@Column` pattern:
```java
@Column(name = "penalty_for")
private Integer penaltyFor;

@Column(name = "penalty_against")
private Integer penaltyAgainst;
```

No `nullable = false`, no `@Builder.Default`, no `@Enumerated` — plain nullable Integer, same as `goalsFor`/`goalsAgainst`.

---

### `MatchDto.java` (model, request-response)

**Analog:** `backend/src/main/java/com/futbold/match/MatchDto.java` (self — records to extend)

**Existing `MatchResponse` record** (lines 12–24):
```java
public record MatchResponse(
        Long id,
        Long tournamentId,
        String tournamentName,
        LocalDate matchDate,
        String opponent,
        String venue,
        String homeAway,
        String status,
        Integer goalsFor,
        Integer goalsAgainst,
        String round,
        String result) {} // "W", "D", "L", or null
```

**Apply:** Add `Integer penaltyFor` and `Integer penaltyAgainst` to `MatchResponse` after `goalsAgainst` and before `round`. Both nullable.

**Existing `UpdateScoreRequest` record** (lines 41–43):
```java
public record UpdateScoreRequest(
        @NotNull Integer goalsFor,
        @NotNull Integer goalsAgainst) {}
```

**Apply:** Add `Integer penaltyFor` and `Integer penaltyAgainst` — these are optional (no `@NotNull`), since penalties only apply when tied cup knockout matches. Plain nullable Integer fields with no validation annotation.

---

### `MatchService.java` (service, CRUD)

**Analog:** `backend/src/main/java/com/futbold/match/MatchService.java` (self — `deriveResult` and `updateScore` to extend)

**Existing `deriveResult` method** (lines 243–248):
```java
private String deriveResult(Match m) {
    if (m.getStatus() != MatchStatus.COMPLETED) return null;
    if (m.getGoalsFor() == null || m.getGoalsAgainst() == null) return null;
    int gf = m.getGoalsFor(), ga = m.getGoalsAgainst();
    return gf > ga ? "W" : gf < ga ? "L" : "D";
}
```

**Apply:** Extend with penalty tiebreak branch. When regulation is tied (`gf == ga`), check if both penalty fields are set and unequal, then derive winner from penalty count. Keep the existing null-guard pattern:
```java
private String deriveResult(Match m) {
    if (m.getStatus() != MatchStatus.COMPLETED) return null;
    if (m.getGoalsFor() == null || m.getGoalsAgainst() == null) return null;
    int gf = m.getGoalsFor(), ga = m.getGoalsAgainst();
    if (gf != ga) return gf > ga ? "W" : "L";
    // Regulation tied — check penalty shootout
    if (m.getPenaltyFor() != null && m.getPenaltyAgainst() != null
            && !m.getPenaltyFor().equals(m.getPenaltyAgainst())) {
        return m.getPenaltyFor() > m.getPenaltyAgainst() ? "W" : "L";
    }
    return "D";
}
```

**Existing `updateScore` method** (lines 83–89):
```java
@Transactional
public MatchDto.MatchResponse updateScore(Long id, MatchDto.UpdateScoreRequest req) {
    Match match = findMatchOrThrow(id);
    match.setGoalsFor(req.goalsFor());
    match.setGoalsAgainst(req.goalsAgainst());
    return toMatchResponse(matchRepository.save(match));
}
```

**Apply:** Extend to also set penalty fields. Add server-side validation: if both penalty values are set and equal, throw `400 Bad Request` (using the existing `ResponseStatusException` pattern). Clear penalty fields if score is no longer tied:
```java
@Transactional
public MatchDto.MatchResponse updateScore(Long id, MatchDto.UpdateScoreRequest req) {
    Match match = findMatchOrThrow(id);
    match.setGoalsFor(req.goalsFor());
    match.setGoalsAgainst(req.goalsAgainst());
    // Penalty validation
    if (req.penaltyFor() != null && req.penaltyAgainst() != null
            && req.penaltyFor().equals(req.penaltyAgainst())) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "Penalty scores must differ — a shootout always has a winner.");
    }
    match.setPenaltyFor(req.penaltyFor());
    match.setPenaltyAgainst(req.penaltyAgainst());
    return toMatchResponse(matchRepository.save(match));
}
```

**Existing `toMatchResponse` helper** (lines 250–264): Add `m.getPenaltyFor()` and `m.getPenaltyAgainst()` to the constructor call, in the same position as the new DTO fields.

**Error handling pattern** (lines 37–39 — used throughout):
```java
throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found");
// or
throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid value: " + value);
```

---

### `ExternalMatch.java` (model, CRUD)

**Analog:** `backend/src/main/java/com/futbold/tournament/ExternalMatch.java` (self) — `homeScore`/`awayScore` fields are the pattern to copy

**Existing nullable Integer score columns** (lines 30–34):
```java
@Column(name = "home_score")
private Integer homeScore;

@Column(name = "away_score")
private Integer awayScore;
```

**Apply:** Add two new fields immediately after `awayScore`:
```java
@Column(name = "home_penalty")
private Integer homePenalty;

@Column(name = "away_penalty")
private Integer awayPenalty;
```

Exact same pattern — nullable Integer, no constraints, `@Column` with snake_case name.

---

### `TournamentDto.java` (model, request-response)

**Analog:** `backend/src/main/java/com/futbold/tournament/TournamentDto.java` (self)

**Existing `BracketMatchResponse` record** (lines 60–63):
```java
public record BracketMatchResponse(
        Long id, String type, String homeTeam, String awayTeam,
        Integer homeScore, Integer awayScore,
        boolean isOurTeamHome, Long matchId) {}
```

**Apply:** Add `Integer homePenalty, Integer awayPenalty` after `awayScore` in parameter list.

**Existing `CreateExternalMatchRequest` record** (lines 69–73):
```java
public record CreateExternalMatchRequest(
        @NotBlank String round,
        @NotBlank String homeTeam,
        @NotBlank String awayTeam,
        Integer homeScore, Integer awayScore) {}
```

**Apply:** Add `Integer homePenalty, Integer awayPenalty` after `awayScore`. No `@NotBlank` — optional nullable.

**Apply same extension to `UpdateExternalMatchRequest`** (lines 75–79) — same structure.

---

### `TournamentService.java` (service, CRUD)

**Analog:** `backend/src/main/java/com/futbold/tournament/TournamentService.java` (self)

**Existing OUR_MATCH bracket mapping** (lines 224–241):
```java
for (Match m : ourMatches) {
    String round = m.getRound().name();
    boolean isHome = m.getHomeAway() != null &&
            m.getHomeAway().name().equals("HOME");
    String homeTeam = isHome ? "Us" : m.getOpponent();
    String awayTeam = isHome ? m.getOpponent() : "Us";
    if (m.getHomeAway() == null) {
        homeTeam = "Us";
        awayTeam = m.getOpponent();
        isHome = true;
    }
    Integer homeScore = isHome ? m.getGoalsFor() : m.getGoalsAgainst();
    Integer awayScore = isHome ? m.getGoalsAgainst() : m.getGoalsFor();
    TournamentDto.BracketMatchResponse resp = new TournamentDto.BracketMatchResponse(
            m.getId(), "OUR_MATCH", homeTeam, awayTeam,
            homeScore, awayScore, isHome, m.getId());
    matchesByRound.computeIfAbsent(round, k -> new ArrayList<>()).add(resp);
}
```

**Apply:** Add penalty mapping in the same isHome-conditional pattern after score mapping:
```java
Integer homePenalty = isHome ? m.getPenaltyFor() : m.getPenaltyAgainst();
Integer awayPenalty = isHome ? m.getPenaltyAgainst() : m.getPenaltyFor();
```
Then pass `homePenalty, awayPenalty` to the updated `BracketMatchResponse` constructor.

**Existing EXTERNAL match mapping** (lines 244–249):
```java
for (ExternalMatch em : externalMatches) {
    String round = em.getRound();
    TournamentDto.BracketMatchResponse resp = new TournamentDto.BracketMatchResponse(
            em.getId(), "EXTERNAL", em.getHomeTeam(), em.getAwayTeam(),
            em.getHomeScore(), em.getAwayScore(), false, null);
    matchesByRound.computeIfAbsent(round, k -> new ArrayList<>()).add(resp);
}
```

**Apply:** Pass `em.getHomePenalty(), em.getAwayPenalty()` to the updated constructor.

**Existing `createExternalMatch` / `updateExternalMatch`** (lines 267–310): Follow the same builder/setter pattern — set `homePenalty`/`awayPenalty` from `req.homePenalty()`/`req.awayPenalty()`. The `BracketMatchResponse` return also gains the two new fields.

---

### `frontend/src/types/match.ts` (model, request-response)

**Analog:** `frontend/src/types/match.ts` (self — `Match` interface and `UpdateScoreDto`)

**Existing `Match` interface** (lines 20–33):
```typescript
export interface Match {
  id: number;
  // ...
  goalsFor: number | null;
  goalsAgainst: number | null;
  round: CupRound | null;
  result: 'W' | 'D' | 'L' | null;  // derived at read time, never stored
}
```

**Apply:** Add after `goalsAgainst`:
```typescript
penaltyFor: number | null;
penaltyAgainst: number | null;
```

**Existing `UpdateScoreDto` interface** (lines 76–79):
```typescript
export interface UpdateScoreDto {
  goalsFor: number;
  goalsAgainst: number;
}
```

**Apply:** Add optional fields:
```typescript
export interface UpdateScoreDto {
  goalsFor: number;
  goalsAgainst: number;
  penaltyFor?: number | null;
  penaltyAgainst?: number | null;
}
```

---

### `frontend/src/types/tournament.ts` (model, request-response)

**Analog:** `frontend/src/types/tournament.ts` (self)

**Existing `BracketMatch` interface** (lines 67–76):
```typescript
export interface BracketMatch {
  id: number;
  type: 'OUR_MATCH' | 'EXTERNAL';
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  isOurTeamHome: boolean;
  matchId: number | null;
}
```

**Apply:** Add after `awayScore`:
```typescript
homePenalty: number | null;
awayPenalty: number | null;
```

**Existing `CreateExternalMatchRequest` / `UpdateExternalMatchRequest`** (lines 87–101): Add optional fields `homePenalty?: number | null` and `awayPenalty?: number | null` after `awayScore` in both interfaces.

---

### `frontend/src/features/match/MatchDetailPage.tsx` (component, request-response)

**Analog:** `frontend/src/features/match/MatchDetailPage.tsx` (self)

**Existing Zod score schema** (lines 32–35):
```typescript
const scoreSchema = z.object({
  goalsFor: z.number({ error: 'Required' }).int().min(0, 'Min 0'),
  goalsAgainst: z.number({ error: 'Required' }).int().min(0, 'Min 0'),
});
```

**Apply:** Extend with optional penalty fields and a cross-field refinement:
```typescript
const scoreSchema = z.object({
  goalsFor: z.number({ error: 'Required' }).int().min(0, 'Min 0'),
  goalsAgainst: z.number({ error: 'Required' }).int().min(0, 'Min 0'),
  penaltyFor: z.number().int().min(0).optional(),
  penaltyAgainst: z.number().int().min(0).optional(),
}).refine(
  (data) => {
    if (data.penaltyFor != null && data.penaltyAgainst != null) {
      return data.penaltyFor !== data.penaltyAgainst;
    }
    return true;
  },
  { message: 'Penalty scores must differ — a shootout always has a winner.', path: ['penaltyFor'] }
);
```

**Existing `useForm` setup** (lines 87–95):
```typescript
const {
  register,
  handleSubmit,
  reset,
  formState: { errors },
} = useForm<ScoreFormValues>({
  resolver: zodResolver(scoreSchema),
  defaultValues: { goalsFor: 0, goalsAgainst: 0 },
});
```

**Apply:** Add `watch` to the destructure (needed for live-on-tie reveal). Add penalty fields to `defaultValues`. Add `watch` call for reveal condition:
```typescript
const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<ScoreFormValues>({
  resolver: zodResolver(scoreSchema),
  defaultValues: { goalsFor: 0, goalsAgainst: 0, penaltyFor: undefined, penaltyAgainst: undefined },
});

const watchedGoalsFor = watch('goalsFor');
const watchedGoalsAgainst = watch('goalsAgainst');
const isCupKnockout = match?.tournament?.format === 'CUP' && match?.round != null;
// Note: match data is from useQuery; check nullability
const showPenalty = isCupKnockout
  && Number.isInteger(watchedGoalsFor)
  && Number.isInteger(watchedGoalsAgainst)
  && watchedGoalsFor === watchedGoalsAgainst;
```

**Existing `useEffect` reset** (lines 98–106):
```typescript
useEffect(() => {
  if (match) {
    reset({
      goalsFor: match.goalsFor ?? 0,
      goalsAgainst: match.goalsAgainst ?? 0,
    });
    setSelectedStatus(match.status);
  }
}, [match, reset]);
```

**Apply:** Include `penaltyFor`/`penaltyAgainst` in the reset call (pass `undefined` when null, since the schema uses `.optional()`):
```typescript
reset({
  goalsFor: match.goalsFor ?? 0,
  goalsAgainst: match.goalsAgainst ?? 0,
  penaltyFor: match.penaltyFor ?? undefined,
  penaltyAgainst: match.penaltyAgainst ?? undefined,
});
```

**Existing `onSaveScore` handler** (lines 108–118):
```typescript
const onSaveScore = (values: ScoreFormValues) => {
  updateScore.mutate(
    { id: matchId, dto: { goalsFor: values.goalsFor, goalsAgainst: values.goalsAgainst } },
    { onSuccess: () => { ... } }
  );
};
```

**Apply:** Pass penalty fields in the dto:
```typescript
{ id: matchId, dto: { goalsFor: values.goalsFor, goalsAgainst: values.goalsAgainst,
    penaltyFor: values.penaltyFor, penaltyAgainst: values.penaltyAgainst } }
```

**Existing score input JSX** (lines 219–250) — the pattern to replicate for penalty inputs:
```tsx
<div className="space-y-1">
  <Label htmlFor="goalsFor">Goals For</Label>
  <Input
    id="goalsFor"
    type="number"
    min={0}
    className="w-24"
    {...register('goalsFor', { valueAsNumber: true })}
    onFocus={onFocusSelectAll}
  />
  {errors.goalsFor && (
    <p className="text-xs text-destructive">{errors.goalsFor.message}</p>
  )}
</div>
```

**Apply for penalty inputs** (revealed via `showPenalty && ...`):
```tsx
{showPenalty && (
  <>
    <div className="space-y-1">
      <Label htmlFor="penaltyFor">Pen For</Label>
      <Input
        id="penaltyFor"
        type="number"
        min={0}
        className="w-24"
        {...register('penaltyFor', { valueAsNumber: true })}
        onFocus={onFocusSelectAll}
      />
    </div>
    <div className="space-y-1">
      <Label htmlFor="penaltyAgainst">Pen Against</Label>
      <Input
        id="penaltyAgainst"
        type="number"
        min={0}
        className="w-24"
        {...register('penaltyAgainst', { valueAsNumber: true })}
        onFocus={onFocusSelectAll}
      />
    </div>
  </>
)}
{showPenalty && errors.penaltyFor && (
  <p className="text-xs text-destructive">{errors.penaltyFor.message}</p>
)}
{showPenalty && (
  <p className="text-xs text-muted-foreground">Penalty shootout — scores must differ.</p>
)}
```

**Existing score display** (lines 207–214):
```tsx
{match.status === 'COMPLETED' && hasScore && (
  <div className="flex items-center gap-4">
    <span className="text-4xl font-bold tabular-nums">
      {match.goalsFor} &ndash; {match.goalsAgainst}
    </span>
    {resultBadge(match.result)}
  </div>
)}
```

**Apply:** Extend to show penalty notation:
```tsx
<span className="text-4xl font-bold tabular-nums">
  {match.goalsFor}
  {match.penaltyFor != null ? ` (${match.penaltyFor})` : ''}
  {' – '}
  {match.goalsAgainst}
  {match.penaltyAgainst != null ? ` (${match.penaltyAgainst})` : ''}
</span>
```

**Existing error display pattern** (lines 281–294) — unchanged, already handles `updateScore.isError`.

**Role gate pattern** (line 217): `canWrite && (...)` wraps all write controls. Penalty inputs live inside the existing `canWrite` guard — no change to gate structure needed.

---

### `frontend/src/features/match/MatchTable.tsx` (component, request-response)

**Analog:** `frontend/src/features/match/MatchTable.tsx` (self — score column cell)

**Existing score column cell** (lines 63–72):
```tsx
columnHelper.display({
  id: 'score',
  header: 'Score',
  cell: ({ row }) => {
    const m = row.original;
    const gf = m.goalsFor != null ? m.goalsFor : '–';
    const ga = m.goalsAgainst != null ? m.goalsAgainst : '–';
    return <span className="tabular-nums">{gf} : {ga}</span>;
  },
}),
```

**Apply:** Replace cell body with penalty-aware version:
```tsx
cell: ({ row }) => {
  const m = row.original;
  if (m.goalsFor == null) return <span className="tabular-nums">–</span>;
  const regScore = `${m.goalsFor} : ${m.goalsAgainst}`;
  const penSuffix =
    m.penaltyFor != null && m.penaltyAgainst != null
      ? ` (${m.penaltyFor}) : (${m.penaltyAgainst})`
      : '';
  return <span className="tabular-nums">{regScore}{penSuffix}</span>;
},
```

Note: `resultClass` and `resultBadgeClass` at lines 26–39 are unchanged — they read `match.result`, which now derives W/L for shootout winners via the backend change.

---

### `frontend/src/features/player-view/MatchHistoryTab.tsx` (component, request-response)

**Analog:** `frontend/src/features/player-view/MatchHistoryTab.tsx` (self)

**Existing score string** (lines 21–24):
```tsx
<span className={`text-sm font-semibold ${resultClass(match.result)}`}>
  {match.result ?? '—'}{' '}
  {match.goalsFor != null && match.goalsAgainst != null
    ? `${match.goalsFor}–${match.goalsAgainst}`
    : ''}
</span>
```

**Apply:** Extend the score string branch to include penalty notation:
```tsx
{match.goalsFor != null && match.goalsAgainst != null
  ? match.penaltyFor != null && match.penaltyAgainst != null
    ? `${match.goalsFor} (${match.penaltyFor})–${match.goalsAgainst} (${match.penaltyAgainst})`
    : `${match.goalsFor}–${match.goalsAgainst}`
  : ''}
```

This also requires extending `MatchEntry` in `frontend/src/api/playerView.ts` with `penaltyFor: number | null` and `penaltyAgainst: number | null` (same nullable pattern as `goalsFor`/`goalsAgainst` on lines 72–73), and extending the backend `PlayerViewService`/response DTO that maps `MatchEntry` to include the penalty fields from `Match`.

---

### `frontend/src/features/tournament/CupBracketSection.tsx` (component, request-response)

**Analog:** `frontend/src/features/tournament/CupBracketSection.tsx` (self)

**Existing winner-determination logic** (lines 49–56):
```tsx
const scoresComplete = match.homeScore != null && match.awayScore != null;
const homeWins = scoresComplete && match.homeScore! > match.awayScore!;
const awayWins = scoresComplete && match.awayScore! > match.homeScore!;

const homeNameCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : 'font-medium';
const awayNameCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : 'font-medium';
const homeScoreCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : '';
const awayScoreCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : '';
```

**Apply:** Replace `homeWins`/`awayWins` with penalty-aware derivation. CSS class variables and their Tailwind values are unchanged:
```tsx
const scoresComplete = match.homeScore != null && match.awayScore != null;
const regTied        = scoresComplete && match.homeScore === match.awayScore;
const hasPenalties   = match.homePenalty != null && match.awayPenalty != null;
const homeWins = scoresComplete && (
  match.homeScore! > match.awayScore! ||
  (regTied && hasPenalties && match.homePenalty! > match.awayPenalty!)
);
const awayWins = scoresComplete && (
  match.awayScore! > match.homeScore! ||
  (regTied && hasPenalties && match.awayPenalty! > match.homePenalty!)
);
// homeNameCls, awayNameCls, homeScoreCls, awayScoreCls — UNCHANGED
```

**Existing score display JSX** (lines 69–77):
```tsx
scoresComplete ? (
  <>
    <span className={homeScoreCls}>{match.homeScore}</span>
    <span className="mx-1 text-muted-foreground">:</span>
    <span className={awayScoreCls}>{match.awayScore}</span>
  </>
) : (
  <span className="text-muted-foreground">? : ?</span>
)
```

**Apply:** Extend score spans to append penalty notation:
```tsx
<span className={homeScoreCls}>
  {match.homeScore}{match.homePenalty != null ? ` (${match.homePenalty})` : ''}
</span>
<span className="mx-1 text-muted-foreground">:</span>
<span className={awayScoreCls}>
  {match.awayScore}{match.awayPenalty != null ? ` (${match.awayPenalty})` : ''}
</span>
```

**Existing inline edit state** (lines 24–27) — local `useState` strings, NOT RHF:
```tsx
const [editing, setEditing] = useState(false);
const [editHomeScore, setEditHomeScore] = useState('');
const [editAwayScore, setEditAwayScore] = useState('');
```

**Apply:** Add penalty state alongside score state:
```tsx
const [editHomePenalty, setEditHomePenalty] = useState('');
const [editAwayPenalty, setEditAwayPenalty] = useState('');
```

Populate in `startEditing` (line 43) — same pattern as `editHomeScore`/`editAwayScore`:
```tsx
const startEditing = () => {
  setEditHomeScore(match.homeScore != null ? String(match.homeScore) : '');
  setEditAwayScore(match.awayScore != null ? String(match.awayScore) : '');
  setEditHomePenalty(match.homePenalty != null ? String(match.homePenalty) : '');
  setEditAwayPenalty(match.awayPenalty != null ? String(match.awayPenalty) : '');
  setEditing(true);
};
```

**Live-on-tie reveal condition** (no RHF — derive from local state):
```tsx
const editTied = editHomeScore !== '' && editAwayScore !== ''
  && editHomeScore === editAwayScore;
const penTied = editHomePenalty !== '' && editAwayPenalty !== ''
  && editHomePenalty === editAwayPenalty;
```

**Existing inline edit Input pattern** (lines 65–68):
```tsx
<Input type="number" placeholder="H" value={editHomeScore}
  onChange={e => setEditHomeScore(e.target.value)}
  onFocus={onFocusSelectAll} className="inline-flex h-7 text-xs w-14" />
```

**Apply for penalty inputs** (revealed when `editTied`):
```tsx
{editTied && (
  <>
    <Input type="number" placeholder="HP" value={editHomePenalty}
      onChange={e => setEditHomePenalty(e.target.value)}
      onFocus={onFocusSelectAll} className="inline-flex h-7 text-xs w-14" />
    <Input type="number" placeholder="AP" value={editAwayPenalty}
      onChange={e => setEditAwayPenalty(e.target.value)}
      onFocus={onFocusSelectAll} className="inline-flex h-7 text-xs w-14" />
  </>
)}
{penTied && <span className="text-xs text-destructive">Pen scores must differ</span>}
```

**Existing `updateMutation` call** (lines 30–41):
```tsx
const updateMutation = useMutation({
  mutationFn: () => tournamentsApi.updateExternalMatch(tournamentId, match.id, {
    round: roundName,
    homeTeam: match.homeTeam,
    awayTeam: match.awayTeam,
    homeScore: editHomeScore !== '' ? Number(editHomeScore) : null,
    awayScore: editAwayScore !== '' ? Number(editAwayScore) : null,
  }),
  onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['bracket', tournamentId] }); setEditing(false); },
});
```

**Apply:** Add penalty fields to the request and disable Save when `penTied`:
```tsx
homePenalty: editHomePenalty !== '' ? Number(editHomePenalty) : null,
awayPenalty: editAwayPenalty !== '' ? Number(editAwayPenalty) : null,
```

**Save button disabled condition** (currently just `updateMutation.isPending`): extend to `updateMutation.isPending || penTied`.

**`AddExternalMatchForm` state** (lines 108–113) — same pattern as inline edit:
```tsx
const [homeTeam, setHomeTeam] = useState('');
const [awayTeam, setAwayTeam] = useState('');
const [homeScore, setHomeScore] = useState('');
const [awayScore, setAwayScore] = useState('');
```

**Apply:** Add `homePenalty`/`awayPenalty` state. Add `addTied = homeScore !== '' && awayScore !== '' && homeScore === awayScore` and `addPenTied` for validation. Reveal penalty inputs when tied. Pass penalty fields to `createExternalMatch`. Reset all state in `onSuccess` (line 124-126).

---

### `frontend/src/features/match/useMatchMutations.ts` (hook, request-response)

**Analog:** `frontend/src/features/match/useMatchMutations.ts` (self — `useUpdateScore` to extend)

**Existing `useUpdateScore`** (lines 42–52):
```typescript
export function useUpdateScore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdateScoreDto }) =>
      matchesApi.updateScore(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: MATCHES_KEY });
      queryClient.invalidateQueries({ queryKey: ['match', id] });
    },
  });
}
```

**Apply:** No changes needed to this hook — the type change on `UpdateScoreDto` (adding optional penalty fields) is sufficient. The `mutationFn` signature picks up the extended DTO automatically.

---

## Shared Patterns

### Nullable Integer column on entity
**Source:** `backend/src/main/java/com/futbold/match/Match.java` lines 40–44
**Apply to:** `Match.java` and `ExternalMatch.java` new penalty fields
```java
@Column(name = "column_name")
private Integer fieldName;
```

### `ResponseStatusException` for service-level validation
**Source:** `backend/src/main/java/com/futbold/match/MatchService.java` (throughout)
**Apply to:** `MatchService.updateScore` penalty validation
```java
throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Penalty scores must differ — a shootout always has a winner.");
```

### `z.number()` + `valueAsNumber` for numeric RHF inputs
**Source:** `frontend/src/features/match/MatchDetailPage.tsx` lines 227–228
**Apply to:** All new penalty `<Input>` registrations in MatchDetailPage score form
```tsx
{...register('penaltyFor', { valueAsNumber: true })}
```

### `onFocusSelectAll` on numeric inputs
**Source:** `frontend/src/features/match/MatchDetailPage.tsx` line 229; `CupBracketSection.tsx` lines 65–68
**Apply to:** All new penalty `<Input>` elements
```tsx
onFocus={onFocusSelectAll}
```

### Local `useState` string for bracket form inputs (NOT RHF)
**Source:** `frontend/src/features/tournament/CupBracketSection.tsx` lines 24–27, 109–112
**Apply to:** All new penalty inputs in `MatchCard` inline edit and `AddExternalMatchForm`

### `canWrite` role gate for write controls
**Source:** `frontend/src/features/match/MatchDetailPage.tsx` line 217; `CupBracketSection.tsx` line 130
**Apply to:** Penalty input reveal — penalty inputs live inside the existing `canWrite` guard, no new gate needed. The penalty score DISPLAY (parenthetical notation) is outside the guard and visible to all roles.

### `queryClient.invalidateQueries` after mutation success
**Source:** `frontend/src/features/match/useMatchMutations.ts` lines 47–49
**Apply to:** All bracket mutations that now save penalty data — invalidate `['bracket', tournamentId]` on success (already done by existing mutations).

---

## No Analog Found

All files in this phase have direct in-codebase analogs. No files require falling back to RESEARCH.md patterns.

---

## Metadata

**Analog search scope:** `backend/src/main/java/com/futbold/`, `backend/src/main/resources/db/migration/`, `frontend/src/`
**Files scanned:** 15 source files read
**Pattern extraction date:** 2026-06-23
