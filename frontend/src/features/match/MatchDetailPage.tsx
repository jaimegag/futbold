import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, parseISO } from 'date-fns';
import { Pencil } from 'lucide-react';
import { matchesApi } from '@/api/matches';
import { playersApi } from '@/api/players';
import { useUpdateScore, useUpdateStatus } from './useMatchMutations';
import { useCanWrite } from '@/hooks/useCanWrite';
import { queryKeys } from '@/lib/queryKeys';
import { MatchForm } from './MatchForm';
import { SquadPicker } from './SquadPicker';
import { MatchEventTable } from './MatchEventTable';
import { PlayerStatsTable } from './PlayerStatsTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useQueryClient } from '@tanstack/react-query';
import { onFocusSelectAll } from '@/lib/utils';

// Score form schema — z.number() + valueAsNumber per project conventions
// Penalty fields: valueAsNumber on an empty <input type="number"> produces NaN
// (typeof number), which bypasses .optional() and causes z.number() to reject
// with "expected number, received NaN". Accept NaN via z.union + transform it
// to undefined so .optional() + both-or-neither refine handle empties correctly.
// Keep z.number()+valueAsNumber per CLAUDE.md — do NOT switch to z.coerce.
//
// TypeScript note: z.transform() changes the output type relative to the input
// type. We use z.input<> for the form's TFieldValues (what RHF owns: may be NaN)
// and z.output<> as the submit handler type (post-transform: always number|undefined).
const penaltyField = z
  .union([z.number().int().min(0), z.nan()])
  .optional()
  .transform((v): number | undefined =>
    v === undefined || (typeof v === 'number' && Number.isNaN(v)) ? undefined : v
  );

const scoreSchema = z.object({
  goalsFor: z.number({ error: 'Required' }).int().min(0, 'Min 0'),
  goalsAgainst: z.number({ error: 'Required' }).int().min(0, 'Min 0'),
  penaltyFor: penaltyField,
  penaltyAgainst: penaltyField,
}).refine(
  (data) => (data.penaltyFor == null) === (data.penaltyAgainst == null),
  { message: 'Enter both penalty scores or neither.', path: ['penaltyAgainst'] }
).refine(
  (data) => {
    if (data.penaltyFor != null && data.penaltyAgainst != null) {
      return data.penaltyFor !== data.penaltyAgainst;
    }
    return true;
  },
  { message: 'Penalty scores must differ — a shootout always has a winner.', path: ['penaltyFor'] }
);

// Input type for useForm (RHF manages raw field values including NaN from valueAsNumber)
type ScoreFormInput = z.input<typeof scoreSchema>;
// Output type for onSaveScore callback (post-transform, penalty fields are number|undefined)
type ScoreFormValues = z.output<typeof scoreSchema>;

const RESULT_CLASS: Record<'W' | 'D' | 'L', string> = {
  W: 'bg-green-100 text-green-800 border-green-300',
  D: 'bg-amber-100 text-amber-800 border-amber-300',
  L: 'bg-red-100 text-red-800 border-red-300',
};

function resultBadge(result: 'W' | 'D' | 'L' | null) {
  if (!result) return null;
  return (
    <Badge variant="outline" className={`text-lg px-3 py-1 ${RESULT_CLASS[result]}`}>
      {result === 'W' ? 'Win' : result === 'D' ? 'Draw' : 'Loss'}
    </Badge>
  );
}

export function MatchDetailPage() {
  const canWrite = useCanWrite();
  const { id } = useParams<{ id: string }>();
  const matchId = Number(id);
  const queryClient = useQueryClient();

  const [formOpen, setFormOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] =
    useState<'SCHEDULED' | 'COMPLETED' | 'CANCELLED'>('SCHEDULED');

  const { data: match, isLoading, error } = useQuery({
    queryKey: queryKeys.matches.detail(matchId),
    queryFn: () => matchesApi.getById(matchId),
    enabled: !isNaN(matchId),
  });

  const { data: squad = [] } = useQuery({
    queryKey: queryKeys.matches.squad(matchId),
    queryFn: () => matchesApi.getSquad(matchId),
    enabled: !isNaN(matchId),
  });

  const { data: allPlayers = [] } = useQuery({
    queryKey: queryKeys.players.all,
    queryFn: playersApi.getAll,
  });

  const squadPlayerOptions = squad.map(s => ({ playerId: s.playerId, playerName: s.playerName }));
  const allPlayerOptions = allPlayers.map(p => ({ id: p.id, name: p.name }));

  const updateScore = useUpdateScore();
  const updateStatus = useUpdateStatus();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ScoreFormInput, unknown, ScoreFormValues>({
    resolver: zodResolver(scoreSchema),
    defaultValues: { goalsFor: 0, goalsAgainst: 0, penaltyFor: undefined, penaltyAgainst: undefined },
  });

  const watchedGoalsFor = watch('goalsFor');
  const watchedGoalsAgainst = watch('goalsAgainst');
  const isCupKnockout = match?.round != null;
  const showPenalty = isCupKnockout
    && Number.isInteger(watchedGoalsFor)
    && Number.isInteger(watchedGoalsAgainst)
    && watchedGoalsFor === watchedGoalsAgainst;

  // Populate form and status when match data loads
  useEffect(() => {
    if (match) {
      reset({
        goalsFor: match.goalsFor ?? 0,
        goalsAgainst: match.goalsAgainst ?? 0,
        penaltyFor: match.penaltyFor ?? undefined,
        penaltyAgainst: match.penaltyAgainst ?? undefined,
      });
      setSelectedStatus(match.status);
    }
  }, [match, reset]);

  const onSaveScore = (values: ScoreFormValues) => {
    updateScore.mutate(
      {
        id: matchId,
        dto: {
          goalsFor: values.goalsFor,
          goalsAgainst: values.goalsAgainst,
          penaltyFor: values.penaltyFor ?? null,
          penaltyAgainst: values.penaltyAgainst ?? null,
        },
        tournamentId: match?.tournamentId,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: queryKeys.matches.detail(matchId) });
          queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
        },
      }
    );
  };

  const onUpdateStatus = () => {
    updateStatus.mutate(
      { id: matchId, dto: { status: selectedStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: queryKeys.matches.detail(matchId) });
          queryClient.invalidateQueries({ queryKey: queryKeys.matches.all });
        },
      }
    );
  };

  if (isLoading) {
    return <div className="p-6 text-muted-foreground">Loading match...</div>;
  }

  if (error || !match) {
    return (
      <div className="p-6">
        <Link to="/matches" className="text-sm text-muted-foreground hover:underline">
          &larr; Matches
        </Link>
        <p className="mt-4 text-destructive">Match not found or failed to load.</p>
      </div>
    );
  }

  const hasScore = match.goalsFor != null && match.goalsAgainst != null;

  return (
    <div className="px-4 py-6 md:p-6 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <Link to="/matches" className="text-sm text-muted-foreground hover:underline">
          &larr; Matches
        </Link>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">vs {match.opponent}</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {match.matchDate ? format(parseISO(match.matchDate), 'EEEE, MMMM d, yyyy') : '—'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 mt-1">
            {canWrite && (
              <Button variant="outline" size="sm" onClick={() => setFormOpen(true)}>
                <Pencil className="h-4 w-4 mr-1.5" />
                Edit match
              </Button>
            )}
            <Badge variant="secondary">
              {match.tournamentName}
            </Badge>
          </div>
        </div>
      </div>

      {/* Match info */}
      <section className="space-y-2">
        <h2 className="text-base font-semibold">Match Info</h2>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm max-w-md">
          {match.venue && (
            <>
              <dt className="text-muted-foreground font-medium">Venue</dt>
              <dd>{match.venue}</dd>
            </>
          )}
          {match.homeAway && (
            <>
              <dt className="text-muted-foreground font-medium">Home / Away</dt>
              <dd>{match.homeAway === 'HOME' ? 'Home' : 'Away'}</dd>
            </>
          )}
          {match.round && (
            <>
              <dt className="text-muted-foreground font-medium">Round</dt>
              <dd>{match.round}</dd>
            </>
          )}
        </dl>
      </section>

      {/* Result */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold">Result</h2>

        {/* Score display for completed matches */}
        {match.status === 'COMPLETED' && hasScore && (
          <div className="flex items-center gap-4">
            <span className="text-4xl font-bold tabular-nums">
              {match.goalsFor}
              {match.penaltyFor != null ? ` (${match.penaltyFor})` : ''}
              {' – '}
              {match.goalsAgainst}
              {match.penaltyAgainst != null ? ` (${match.penaltyAgainst})` : ''}
            </span>
            {resultBadge(match.result)}
          </div>
        )}

        {/* Score + Status inline — write controls hidden for viewers */}
        {canWrite && (
          <div className="flex flex-wrap items-end gap-6">
            <form onSubmit={handleSubmit(onSaveScore)} className="flex items-end gap-4">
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
              <div className="space-y-1">
                <Label htmlFor="goalsAgainst">Goals Against</Label>
                <Input
                  id="goalsAgainst"
                  type="number"
                  min={0}
                  className="w-24"
                  {...register('goalsAgainst', { valueAsNumber: true })}
                  onFocus={onFocusSelectAll}
                />
                {errors.goalsAgainst && (
                  <p className="text-xs text-destructive">{errors.goalsAgainst.message}</p>
                )}
              </div>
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
                    {errors.penaltyFor && (
                      <p className="text-xs text-destructive">{errors.penaltyFor.message}</p>
                    )}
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
                    {errors.penaltyAgainst && (
                      <p className="text-xs text-destructive">{errors.penaltyAgainst.message}</p>
                    )}
                  </div>
                </>
              )}
              <Button type="submit" disabled={updateScore.isPending} size="sm">
                {updateScore.isPending ? 'Saving...' : 'Save score'}
              </Button>
            </form>

            {showPenalty && (
              <p className="text-xs text-muted-foreground w-full">Penalty shootout — scores must differ.</p>
            )}

            <div className="flex items-center gap-3">
              <Select
                value={selectedStatus}
                onValueChange={(v) =>
                  setSelectedStatus(v as 'SCHEDULED' | 'COMPLETED' | 'CANCELLED')
                }
              >
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={onUpdateStatus}
                disabled={updateStatus.isPending}
              >
                {updateStatus.isPending ? 'Updating...' : 'Update status'}
              </Button>
            </div>
          </div>
        )}

        {canWrite && (updateStatus.isError || updateScore.isError) && (
          <div className="space-y-1">
            {updateStatus.isError && (
              <p className="text-sm text-destructive">
                Failed to update status: {updateStatus.error?.message}
              </p>
            )}
            {updateScore.isError && (
              <p className="text-sm text-destructive">
                Failed to save score: {updateScore.error?.message}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Squad */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Squad</h2>
        <SquadPicker matchId={matchId} matchStatus={match.status} canWrite={canWrite} />
      </section>

      {/* Match Events */}
      <section className="mt-6">
        <h2 className="text-lg font-semibold mb-3">Match Events</h2>
        <p className="text-sm text-muted-foreground mb-3">
          Log goals, cards, and substitutions. Click "Save events" to commit all changes.
        </p>
        <MatchEventTable
          matchId={matchId}
          squadPlayers={squadPlayerOptions}
          allPlayers={allPlayerOptions}
          canWrite={canWrite}
        />
      </section>

      {/* Player Stats */}
      <section className="mt-6">
        <h2 className="text-lg font-semibold mb-3">Player Stats</h2>
        <p className="text-sm text-muted-foreground mb-3">
          {canWrite
            ? 'Goals and assists are auto-computed from events. Edit minutes played and position minutes manually.'
            : 'Goals and assists are auto-computed from events.'}
        </p>
        <PlayerStatsTable matchId={matchId} matchStatus={match.status} canWrite={canWrite} />
      </section>

      <MatchForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingMatch={match}
      />
    </div>
  );
}
