import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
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
import { MatchEventsSection } from './MatchEventsSection';
import { PlayerStatsTable } from './PlayerStatsTable';
import { MatchScoreboard } from './MatchScoreboard';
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

// Read-only status pill copy (D-06/D-08) — title case, same three words as the
// manager Select so pill and control never disagree in wording.
const STATUS_PILL_LABEL: Record<'SCHEDULED' | 'COMPLETED' | 'CANCELLED', string> = {
  SCHEDULED: 'Scheduled',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

// D-03/D-10: origin-aware back navigation. Accepts only an in-app absolute path (first
// character a forward slash, second character neither a forward slash nor a backslash — this
// rejects protocol-relative values like "//evil.example/x" and their backslash variant
// "/\evil.example/x", which browsers normalize identically for http(s) per the WHATWG URL
// Standard) and rejects absolute URLs. Anything else falls back to /matches,
// matching today's hardcoded behavior. The label is derived from the RESOLVED DESTINATION
// (not from the mere presence of state) so the /matches adjacency case still reads "Matches"
// per this plan's D-04 resolution. 94-01 D-12: the label compares only the PATHNAME portion of
// `from` (query stripped) so a season-scoped /matches?season=… still reads "Matches" instead of
// regressing to "Back" the moment a filter is applied; the in-app-path validation above still
// runs against the full `from` string and the resolved `to` value stays the full string too.
// eslint-disable-next-line react-refresh/only-export-components
export function resolveBackTarget(state: unknown): { to: string; label: string } {
  const from =
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof (state as { from: unknown }).from === 'string'
      ? (state as { from: string }).from
      : null;

  const isInAppPath =
    from !== null &&
    from.length >= 1 &&
    from[0] === '/' &&
    from[1] !== '/' &&
    from[1] !== '\\';

  if (!isInAppPath) {
    return { to: '/matches', label: 'Matches' };
  }

  const [fromPath] = from.split('?');
  return { to: from, label: fromPath === '/matches' ? 'Matches' : 'Back' };
}

export function MatchDetailPage() {
  const canWrite = useCanWrite();
  const { id } = useParams<{ id: string }>();
  const matchId = Number(id);
  const queryClient = useQueryClient();
  const location = useLocation();
  const back = resolveBackTarget(location.state);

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
        <Link to={back.to} className="text-sm text-muted-foreground hover:underline">
          &larr; {back.label}
        </Link>
        <p className="mt-4 text-destructive">Match not found or failed to load.</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 md:p-6 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <Link to={back.to} className="text-sm text-muted-foreground hover:underline">
          &larr; {back.label}
        </Link>
        {/* flex-wrap: at phone width (390px) the right-hand group drops under the date
            instead of overflowing the page sideways; on desktop both fit on one line. Once
            wrapped, the group sits alone on its line, so justify-between left-aligns it.
            gap-y-1 plus the group's own mt-1 gives an 8px wrapped gap (131 IN-04). */}
        <div className="mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div>
            {/* The "vs {opponent}" heading was removed — the scoreboard below now
                shows both team names, so it was redundant (UAT gap #12). */}
            <p className="text-muted-foreground text-sm flex items-center gap-2 flex-wrap">
              {match.matchDate ? format(parseISO(match.matchDate), 'EEEE, MMMM d, yyyy') : '—'}
              {/* Read-only status pill (D-06) — low-prominence, shown to all viewers */}
              <Badge variant="secondary" className="text-xs font-semibold text-muted-foreground">
                {STATUS_PILL_LABEL[match.status]}
              </Badge>
            </p>
          </div>
          {/* Right-hand group: min-w-0 and NOT shrink-0, so the max-w-capped tournament Badge
              below can shrink and its inner span can truncate when even the wrapped line is too
              narrow. With shrink-0 the group kept its full content width and overflowed the
              page by 17px at 390px. */}
          <div className="flex items-center gap-2 min-w-0 mt-1">
            {canWrite && (
              <Button variant="outline" size="sm" className="shrink-0" onClick={() => setFormOpen(true)}>
                <Pencil className="h-4 w-4 mr-1.5" />
                Edit match
              </Button>
            )}
            {/* UX-11/D-07: the truncation MUST live on this inner block <span>, not on the
                Badge. badgeVariants opens with `inline-flex`, so a bare text child becomes an
                anonymous flex item that text-overflow never clips and min-width:auto never
                shrinks — the same failure class as CLAUDE.md's G-82-B <button> defect, reached
                by a different mechanism. Verified in a real browser; jsdom cannot observe it. */}
            {/* `shrink` overrides badgeVariants' own `shrink-0` (components/ui/badge.tsx); without
                it this flex item never shrinks and the truncation below never engages. */}
            <Badge variant="secondary" className="max-w-[12rem] min-w-0 shrink" title={match.tournamentName}>
              <span className="truncate block min-w-0">{match.tournamentName}</span>
            </Badge>
          </div>
        </div>
      </div>

      {/* Scoreboard */}
      <MatchScoreboard
        homeAway={match.homeAway}
        opponent={match.opponent}
        goalsFor={match.goalsFor}
        goalsAgainst={match.goalsAgainst}
        penaltyFor={match.penaltyFor}
        penaltyAgainst={match.penaltyAgainst}
        result={match.result}
        status={match.status}
      />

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

      {/* Manager score + status controls — restyled under the scoreboard (D-09), write-only */}
      {canWrite && (
        <section className="space-y-3 border-t pt-4">
          <h2 className="text-sm font-semibold text-muted-foreground">Update result</h2>

          <div className="flex flex-wrap items-end gap-6">
            {/* Both rows wrap: at 320px the score inputs plus "Save score" (and the status
                Select plus "Update status") are wider than the viewport, and an unwrapped row
                scrolled the whole page sideways (scrollWidth 336). */}
            <form onSubmit={handleSubmit(onSaveScore)} className="flex flex-wrap items-end gap-4">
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

            <div className="flex flex-wrap items-center gap-3">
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
                  {/* CANCELLED is dropped from the addable option list (D-07) — only
                      offered when the match already legacy-holds it (D-08), so the
                      trigger can still display the true current value. */}
                  {selectedStatus === 'CANCELLED' && (
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  )}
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

          {(updateStatus.isError || updateScore.isError) && (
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
      )}

      {/* Squad */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Squad</h2>
        <SquadPicker matchId={matchId} matchStatus={match.status} canWrite={canWrite} />
      </section>

      {/* Match Events */}
      <section className="mt-6">
        <MatchEventsSection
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
