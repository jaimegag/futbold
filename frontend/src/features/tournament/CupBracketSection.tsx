import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { onFocusSelectAll } from '@/lib/utils';
import { Link, useLocation } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { tournamentsApi } from '@/api/tournaments';
import { playerViewApi } from '@/api/playerView';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { BracketMatch } from '@/types/tournament';
import { CUP_ROUNDS, CUP_ROUND_CAPACITY, CUP_ROUND_LABELS, type CupRound } from '@/types/match';
import { queryKeys } from '@/lib/queryKeys';

interface CupBracketSectionProps {
  tournamentId: number;
  canWrite: boolean;
  /** 93-02 D-06: present only in token mode — branches this component's own bracket query. */
  token?: string | null;
  /**
   * 93-03 D-15/D-16 — token viewers: the per-match "View" link to match detail is removed
   * entirely, not styled inert (there is no row to preserve, only an inline link).
   * Deliberately NOT driven by the write-capability lever — the session VIEWER role is also
   * write-disabled and must keep its match-detail access. An explicit prop threaded from the
   * page is used instead.
   */
  disableNavigation?: boolean;
}

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team';

function MatchCard({ match, tournamentId, roundName, onDelete, canWrite, disableNavigation }: { match: BracketMatch; tournamentId: number; roundName: string; onDelete: () => void; canWrite: boolean; disableNavigation?: boolean }) {
  const home = match.isOurTeamHome && match.type === 'OUR_MATCH' ? teamName : match.homeTeam;
  const away = !match.isOurTeamHome && match.type === 'OUR_MATCH' ? teamName : match.awayTeam;

  const [editing, setEditing] = useState(false);
  const [editHomeScore, setEditHomeScore] = useState('');
  const [editAwayScore, setEditAwayScore] = useState('');
  const [editHomePenalty, setEditHomePenalty] = useState('');
  const [editAwayPenalty, setEditAwayPenalty] = useState('');
  const queryClient = useQueryClient();
  const location = useLocation();

  const updateMutation = useMutation({
    mutationFn: () => tournamentsApi.updateExternalMatch(tournamentId, match.id, {
      round: roundName,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      homeScore: editHomeScore !== '' ? Number(editHomeScore) : null,
      awayScore: editAwayScore !== '' ? Number(editAwayScore) : null,
      homePenalty: editHomePenalty !== '' ? Number(editHomePenalty) : null,
      awayPenalty: editAwayPenalty !== '' ? Number(editAwayPenalty) : null,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracket(tournamentId) });
      setEditing(false);
    },
  });

  const startEditing = () => {
    setEditHomeScore(match.homeScore != null ? String(match.homeScore) : '');
    setEditAwayScore(match.awayScore != null ? String(match.awayScore) : '');
    setEditHomePenalty(match.homePenalty != null ? String(match.homePenalty) : '');
    setEditAwayPenalty(match.awayPenalty != null ? String(match.awayPenalty) : '');
    setEditing(true);
  };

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

  const homeNameCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : 'font-medium';
  const awayNameCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : 'font-medium';
  const homeScoreCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : '';
  const awayScoreCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : '';

  const editTied = editHomeScore !== '' && editAwayScore !== '' && Number(editHomeScore) === Number(editAwayScore);
  const penTied = editHomePenalty !== '' && editAwayPenalty !== '' && Number(editHomePenalty) === Number(editAwayPenalty);
  const penHalfFilled = (editHomePenalty !== '') !== (editAwayPenalty !== '');

  return (
    <div className={`flex items-center justify-between rounded-md border px-3 py-2 text-sm ${match.type === 'OUR_MATCH' ? 'bg-muted/50' : ''}`}>
      <span className="tabular-nums">
        <span className={homeNameCls}>{home}</span>
        <span className="mx-1 text-muted-foreground"> </span>
        {canWrite && editing ? (
          <>
            <Input type="number" placeholder="H" value={editHomeScore} onChange={e => setEditHomeScore(e.target.value)} onFocus={onFocusSelectAll} className="inline-flex h-7 text-xs w-14" />
            <span className="mx-1 text-muted-foreground">:</span>
            <Input type="number" placeholder="A" value={editAwayScore} onChange={e => setEditAwayScore(e.target.value)} onFocus={onFocusSelectAll} className="inline-flex h-7 text-xs w-14" />
            {editTied && (
              <>
                <Input type="number" placeholder="HP" value={editHomePenalty} onChange={e => setEditHomePenalty(e.target.value)} onFocus={onFocusSelectAll} className="inline-flex h-7 text-xs w-16" />
                <Input type="number" placeholder="AP" value={editAwayPenalty} onChange={e => setEditAwayPenalty(e.target.value)} onFocus={onFocusSelectAll} className="inline-flex h-7 text-xs w-16" />
              </>
            )}
            {editTied && editHomePenalty === '' && editAwayPenalty === '' && (
              <span className="text-xs text-muted-foreground">Tied — add penalties to advance a winner, or save as a draw.</span>
            )}
            {penTied && <span className="text-xs text-destructive">Pen scores must differ</span>}
            {penHalfFilled && <span className="text-xs text-destructive">Enter both penalty scores or neither.</span>}
          </>
        ) : scoresComplete ? (
          <>
            <span className={homeScoreCls}>{match.homeScore}{match.homePenalty != null ? ` (${match.homePenalty})` : ''}</span>
            <span className="mx-1 text-muted-foreground">:</span>
            <span className={awayScoreCls}>{match.awayScore}{match.awayPenalty != null ? ` (${match.awayPenalty})` : ''}</span>
          </>
        ) : (
          <span className="text-muted-foreground">? : ?</span>
        )}
        <span className="mx-1 text-muted-foreground"> </span>
        <span className={awayNameCls}>{away}</span>
      </span>
      <div className="flex items-center gap-2">
        {canWrite && editing ? (
          <>
            <Button size="sm" className="h-7 text-xs" onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending || penTied || penHalfFilled}>{updateMutation.isPending ? 'Saving...' : 'Save'}</Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditing(false)}>Cancel</Button>
          </>
        ) : (
          <>
            {!disableNavigation && match.type === 'OUR_MATCH' && match.matchId && (
              <Link to={`/matches/${match.matchId}`} state={{ from: location.pathname }} className="text-xs text-muted-foreground hover:underline">View</Link>
            )}
            {canWrite && match.type === 'EXTERNAL' && (
              <>
                <button type="button" aria-label="Edit match" onClick={startEditing} className="text-xs text-muted-foreground hover:text-foreground">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={onDelete} className="text-xs text-destructive hover:underline">Delete</button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function AddExternalMatchForm({ tournamentId, roundName, onAdded, canWrite }: { tournamentId: number; roundName: string; onAdded: () => void; canWrite: boolean }) {
  const [open, setOpen] = useState(false);
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [homeScore, setHomeScore] = useState('');
  const [awayScore, setAwayScore] = useState('');
  const [homePenalty, setHomePenalty] = useState('');
  const [awayPenalty, setAwayPenalty] = useState('');
  const queryClient = useQueryClient();

  const addTied = homeScore !== '' && awayScore !== '' && Number(homeScore) === Number(awayScore);
  const addPenTied = homePenalty !== '' && awayPenalty !== '' && Number(homePenalty) === Number(awayPenalty);
  const addPenHalfFilled = (homePenalty !== '') !== (awayPenalty !== '');

  const mutation = useMutation({
    mutationFn: () => tournamentsApi.createExternalMatch(tournamentId, {
      round: roundName,
      homeTeam,
      awayTeam,
      homeScore: homeScore !== '' ? Number(homeScore) : null,
      awayScore: awayScore !== '' ? Number(awayScore) : null,
      homePenalty: homePenalty !== '' ? Number(homePenalty) : null,
      awayPenalty: awayPenalty !== '' ? Number(awayPenalty) : null,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracket(tournamentId) });
      setOpen(false); setHomeTeam(''); setAwayTeam(''); setHomeScore(''); setAwayScore('');
      setHomePenalty(''); setAwayPenalty('');
      onAdded();
    },
  });

  if (!canWrite) return null;
  if (!open) return <Button variant="outline" size="sm" className="h-6 text-xs" onClick={() => setOpen(true)}>+ Add additional match</Button>;

  return (
    <div className="flex flex-wrap gap-2 items-end border rounded-md p-2">
      <Input placeholder="Home team" value={homeTeam} onChange={e => setHomeTeam(e.target.value)} className="h-7 text-xs w-28" />
      <Input placeholder="Away team" value={awayTeam} onChange={e => setAwayTeam(e.target.value)} className="h-7 text-xs w-28" />
      <Input type="number" placeholder="H" value={homeScore} onChange={e => setHomeScore(e.target.value)} onFocus={onFocusSelectAll} className="h-7 text-xs w-14" />
      <Input type="number" placeholder="A" value={awayScore} onChange={e => setAwayScore(e.target.value)} onFocus={onFocusSelectAll} className="h-7 text-xs w-14" />
      {addTied && (
        <>
          <Input type="number" placeholder="HP" value={homePenalty} onChange={e => setHomePenalty(e.target.value)} onFocus={onFocusSelectAll} className="h-7 text-xs w-16" />
          <Input type="number" placeholder="AP" value={awayPenalty} onChange={e => setAwayPenalty(e.target.value)} onFocus={onFocusSelectAll} className="h-7 text-xs w-16" />
        </>
      )}
      {addTied && homePenalty === '' && awayPenalty === '' && (
        <span className="text-xs text-muted-foreground">Tied — add penalties to advance a winner, or save as a draw.</span>
      )}
      {addPenTied && <span className="text-xs text-destructive">Pen scores must differ</span>}
      {addPenHalfFilled && <span className="text-xs text-destructive">Enter both penalty scores or neither.</span>}
      <Button size="sm" className="h-7 text-xs" onClick={() => mutation.mutate()} disabled={!homeTeam || !awayTeam || mutation.isPending || addPenTied || addPenHalfFilled}>Add</Button>
      <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setOpen(false)}>Cancel</Button>
    </div>
  );
}

export function CupBracketSection({ tournamentId, canWrite, token, disableNavigation }: CupBracketSectionProps) {
  const queryClient = useQueryClient();
  const [newRound, setNewRound] = useState('');
  const [newHome, setNewHome] = useState('');
  const [newAway, setNewAway] = useState('');
  const [newHomeScore, setNewHomeScore] = useState('');
  const [newAwayScore, setNewAwayScore] = useState('');
  const [newHomePenalty, setNewHomePenalty] = useState('');
  const [newAwayPenalty, setNewAwayPenalty] = useState('');
  const [showNewRound, setShowNewRound] = useState(false);

  const newRoundTied = newHomeScore !== '' && newAwayScore !== '' && Number(newHomeScore) === Number(newAwayScore);
  const newRoundPenTied = newHomePenalty !== '' && newAwayPenalty !== '' && Number(newHomePenalty) === Number(newAwayPenalty);
  const newRoundPenHalfFilled = (newHomePenalty !== '') !== (newAwayPenalty !== '');

  // 93-02 D-06: branches to the token-scoped endpoint in token mode.
  const { data, isLoading, isError } = useQuery({
    queryKey: token
      ? queryKeys.tournaments.viewBracket(tournamentId, token)
      : queryKeys.tournaments.bracket(tournamentId),
    queryFn: () =>
      token
        ? playerViewApi.getTournamentBracket(token, tournamentId)
        : tournamentsApi.getBracket(tournamentId),
  });

  const deleteMutation = useMutation({
    mutationFn: (externalMatchId: number) => tournamentsApi.deleteExternalMatch(tournamentId, externalMatchId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracket(tournamentId) }),
  });

  const addNewRoundMutation = useMutation({
    mutationFn: () => tournamentsApi.createExternalMatch(tournamentId, {
      round: newRound,
      homeTeam: newHome,
      awayTeam: newAway,
      homeScore: newHomeScore !== '' ? Number(newHomeScore) : null,
      awayScore: newAwayScore !== '' ? Number(newAwayScore) : null,
      homePenalty: newHomePenalty !== '' ? Number(newHomePenalty) : null,
      awayPenalty: newAwayPenalty !== '' ? Number(newAwayPenalty) : null,
    }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.bracket(tournamentId) }); setShowNewRound(false); setNewRound(''); setNewHome(''); setNewAway(''); setNewHomeScore(''); setNewAwayScore(''); setNewHomePenalty(''); setNewAwayPenalty(''); },
  });

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading bracket...</p>;
  // UI E4/partial: a rejected bracket query must not read as an empty one.
  if (isError) return <p className="text-sm text-muted-foreground">Couldn't load the bracket. Please try again later.</p>;

  const rounds = data?.rounds ?? [];

  const roundMatchCounts = new Map<string, number>();
  rounds.forEach(r => roundMatchCounts.set(r.roundName, r.matches.length));

  const ROUND_ORDER = CUP_ROUNDS as readonly string[];
  const sortedRounds = [...rounds].sort((a, b) => {
    const ai = ROUND_ORDER.indexOf(a.roundName);
    const bi = ROUND_ORDER.indexOf(b.roundName);
    // Known rounds sort by CUP_ROUNDS order; unknown rounds go to end
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });

  return (
    <div className="space-y-6">
      {rounds.length === 0 && (
        // E6/empty (UI-SPEC defect fix): a read-only viewer cannot add matches, so telling
        // them to is a copy-form write invitation — branch on canWrite, not on token presence,
        // since the shipped VIEWER session role can already reach this component.
        <p className="text-sm text-muted-foreground">
          {canWrite
            ? 'No bracket matches yet. Add matches with a round label from the match detail page, or add additional results below.'
            : 'No bracket matches yet.'}
        </p>
      )}

      {sortedRounds.map(round => {
        const capacity = CUP_ROUND_CAPACITY[round.roundName as CupRound];
        const isAtCapacity = capacity != null && round.matches.length >= capacity;
        return (
          <div key={round.roundName} className="space-y-2">
            <h3 className="text-base font-semibold border-b pb-1">{CUP_ROUND_LABELS[round.roundName as CupRound] ?? round.roundName}</h3>
            <div className="space-y-1">
              {round.matches.map(match => (
                <MatchCard
                  key={match.id}
                  match={match}
                  tournamentId={tournamentId}
                  roundName={round.roundName}
                  canWrite={canWrite}
                  disableNavigation={disableNavigation}
                  onDelete={() => { if (window.confirm('Remove this result from the bracket?')) deleteMutation.mutate(match.id); }}
                />
              ))}
            </div>
            {!isAtCapacity && (
              <AddExternalMatchForm tournamentId={tournamentId} roundName={round.roundName} onAdded={() => {}} canWrite={canWrite} />
            )}
          </div>
        );
      })}

      {canWrite && (showNewRound ? (
        <div className="border rounded-md p-3 space-y-2">
          <p className="text-sm font-medium">Add additional match to new round</p>
          <div className="flex flex-wrap gap-2">
            <Select value={newRound || undefined} onValueChange={setNewRound}>
              <SelectTrigger className="h-7 text-xs w-40">
                <SelectValue placeholder="Select round..." />
              </SelectTrigger>
              <SelectContent>
                {CUP_ROUNDS.map(r => {
                  const count = roundMatchCounts.get(r) ?? 0;
                  const atCapacity = count >= CUP_ROUND_CAPACITY[r];
                  return (
                    <SelectItem key={r} value={r} disabled={atCapacity}>
                      {CUP_ROUND_LABELS[r]}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <Input placeholder="Home team" value={newHome} onChange={e => setNewHome(e.target.value)} className="h-7 text-xs w-28" />
            <Input placeholder="Away team" value={newAway} onChange={e => setNewAway(e.target.value)} className="h-7 text-xs w-28" />
            <Input type="number" placeholder="H" value={newHomeScore} onChange={e => setNewHomeScore(e.target.value)} onFocus={onFocusSelectAll} className="h-7 text-xs w-14" />
            <Input type="number" placeholder="A" value={newAwayScore} onChange={e => setNewAwayScore(e.target.value)} onFocus={onFocusSelectAll} className="h-7 text-xs w-14" />
            {newRoundTied && (
              <>
                <Input type="number" placeholder="HP" value={newHomePenalty} onChange={e => setNewHomePenalty(e.target.value)} onFocus={onFocusSelectAll} className="h-7 text-xs w-16" />
                <Input type="number" placeholder="AP" value={newAwayPenalty} onChange={e => setNewAwayPenalty(e.target.value)} onFocus={onFocusSelectAll} className="h-7 text-xs w-16" />
              </>
            )}
            {newRoundTied && newHomePenalty === '' && newAwayPenalty === '' && (
              <span className="text-xs text-muted-foreground">Tied — add penalties to advance a winner, or save as a draw.</span>
            )}
            {newRoundPenTied && <span className="text-xs text-destructive">Pen scores must differ</span>}
            {newRoundPenHalfFilled && <span className="text-xs text-destructive">Enter both penalty scores or neither.</span>}
            <Button size="sm" className="h-7 text-xs" onClick={() => addNewRoundMutation.mutate()} disabled={!newRound || !newHome || !newAway || newRoundPenTied || newRoundPenHalfFilled || addNewRoundMutation.isPending}>Add</Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setShowNewRound(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setShowNewRound(true)}>+ Add additional match</Button>
      ))}
    </div>
  );
}
