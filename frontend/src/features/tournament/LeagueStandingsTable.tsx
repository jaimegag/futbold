import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { onFocusSelectAll } from '@/lib/utils';
import { tournamentsApi } from '@/api/tournaments';
import { playerViewApi } from '@/api/playerView';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { queryKeys } from '@/lib/queryKeys';
import { BRAND_TABLE_HEADER_CLASS } from '@/components/ui/brand-table';

/**
 * D-10: restyled in place. This raw <table> has inline row editing (edit/save/cancel/delete
 * per row) and no dedicated test file, so the restyle is intentionally limited to classes plus
 * one wrapper div — the state machine and mutation wiring below are untouched.
 *
 * D-11: this table deliberately does NOT adopt the shared table-shell component from
 * `brand-table.tsx` (it keeps its own raw markup by construction of D-10); it imports
 * `BRAND_TABLE_HEADER_CLASS` only, so the maroon header value still has exactly one definition.
 * This is the one intended exception, not an oversight.
 */
interface LeagueStandingsTableProps {
  tournamentId: number;
  canWrite: boolean;
  /** 93-02 D-06: present only in token mode — branches this component's own query. */
  token?: string | null;
}

type AddForm = {
  teamName: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
};

const EMPTY_FORM: AddForm = { teamName: '', played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0 };

const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team';

export function LeagueStandingsTable({ tournamentId, canWrite, token }: LeagueStandingsTableProps) {
  const queryClient = useQueryClient();

  // 93-02 D-06: branches to the token-scoped endpoint in token mode, exactly the
  // token-vs-session pattern PlayerTradingCard already established.
  const { data, isLoading, isError } = useQuery({
    queryKey: token
      ? queryKeys.tournaments.viewStandings(tournamentId, token)
      : queryKeys.tournaments.standings(tournamentId),
    queryFn: () =>
      token
        ? playerViewApi.getTournamentStandings(token, tournamentId)
        : tournamentsApi.getStandings(tournamentId),
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<AddForm>(EMPTY_FORM);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState<AddForm>(EMPTY_FORM);

  const addMutation = useMutation({
    mutationFn: (req: AddForm) => tournamentsApi.addStanding(tournamentId, req),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.standings(tournamentId) }); setShowAddForm(false); setAddForm(EMPTY_FORM); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, req }: { id: number; req: AddForm }) => tournamentsApi.updateStanding(tournamentId, id, req),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.standings(tournamentId) }); setEditingId(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (standingId: number) => tournamentsApi.deleteStanding(tournamentId, standingId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tournaments.standings(tournamentId) }),
  });

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading standings...</p>;
  // UI E4/partial: a rejected query must read differently from a genuinely empty one — a
  // silently empty table gives a player no way to tell the two apart.
  if (isError) return <p className="text-sm text-muted-foreground">Couldn't load standings. Please try again later.</p>;

  const rows = data?.rows ?? [];

  const inputCls = 'w-14 h-7 text-xs px-1';

  return (
    <div className="space-y-4">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No standings data yet.</p>
      ) : (
        <div className="overflow-x-auto">
          {/* min-w matches APPROVED-SKETCH.md's `.standings-scroll table { min-width: 620px }`.
              It sits on the shell div, not the <table>: the shell carries `overflow-hidden` for
              radius clipping, so a min-width on the table alone would be clipped rather than
              scrolled. Sizing the shell instead makes it overflow the `overflow-x-auto` parent,
              which is what actually produces the horizontal scroll on mobile (D-16). */}
          <div className="min-w-[620px] rounded-md border overflow-hidden bg-white">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className={`${BRAND_TABLE_HEADER_CLASS} text-xs`}>
                <th className="py-2 pl-3 pr-2 text-left font-medium w-8">#</th>
                <th className="py-2 pr-3 text-left font-medium">Team</th>
                <th className="py-2 pr-2 text-right font-medium w-10">P</th>
                <th className="py-2 pr-2 text-right font-medium w-10">W</th>
                <th className="py-2 pr-2 text-right font-medium w-10">D</th>
                <th className="py-2 pr-2 text-right font-medium w-10">L</th>
                <th className="py-2 pr-2 text-right font-medium w-10">GF</th>
                <th className="py-2 pr-2 text-right font-medium w-10">GA</th>
                <th className="py-2 pr-2 text-right font-medium w-10">GD</th>
                <th className="py-2 pr-3 text-right font-medium w-10">Pts</th>
                <th className="py-2 pr-3 text-left font-medium w-28"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, index) => {
                const isEditing = !row.isOurTeam && editingId === row.standingId;
                const gd = isEditing ? editForm.goalsFor - editForm.goalsAgainst : row.goalDifference;
                const pts = isEditing ? editForm.won * 3 + editForm.drawn : row.points;

                return (
                  // D-12 standings pick (Tinted + Bold, per sketch/APPROVED-SKETCH.md): keep the
                  // existing bg-muted/50 tint AND add font-bold — a human-directed combination
                  // that was not one of the sketch's single-answer options. The 3px left-marker
                  // and "Our Team" badge variants were reviewed and explicitly rejected.
                  <tr key={row.isOurTeam ? 'our-team' : row.standingId} className={row.isOurTeam ? 'bg-muted/50 font-bold' : ''}>
                    {/* py-2 (not the parent contract's py-3/12px): the inline-edit <Input>
                        fields are h-7 and sized to this row height; eleven numeric columns are
                        intentionally dense. Deliberate, accepted deviation for this one table. */}
                    <td className="py-2 pl-3 pr-2 text-muted-foreground tabular-nums">{index + 1}</td>

                    <td className="py-2 pr-3 font-medium">
                      {isEditing ? (
                        <Input value={editForm.teamName} onChange={e => setEditForm(f => ({ ...f, teamName: e.target.value }))} className="h-7 text-xs w-32" />
                      ) : (
                        <span>{row.isOurTeam ? teamName : row.teamName}</span>
                      )}
                    </td>

                    {(['played', 'won', 'drawn', 'lost', 'goalsFor', 'goalsAgainst'] as const).map(field => (
                      <td key={field} className="py-2 pr-2 text-right tabular-nums">
                        {isEditing ? (
                          <Input type="number" min={0} value={editForm[field]} onChange={e => setEditForm(f => ({ ...f, [field]: e.target.valueAsNumber || 0 }))} onFocus={onFocusSelectAll} className={inputCls} />
                        ) : (
                          String(row[field])
                        )}
                      </td>
                    ))}

                    <td className="py-2 pr-2 text-right tabular-nums">{gd > 0 ? `+${gd}` : gd}</td>
                    <td className="py-2 pr-3 text-right font-semibold tabular-nums">{pts}</td>

                    <td className="py-2 pr-3">
                      {canWrite && !row.isOurTeam && (
                        <div className="flex items-center gap-1">
                          {isEditing ? (
                            <>
                              <Button size="sm" className="h-6 text-xs px-2" onClick={() => updateMutation.mutate({ id: row.standingId!, req: editForm })} disabled={updateMutation.isPending}>Save</Button>
                              <Button size="sm" variant="ghost" className="h-6 text-xs px-2" onClick={() => setEditingId(null)}>Cancel</Button>
                            </>
                          ) : (
                            <>
                              <Button size="sm" variant="ghost" className="h-6 text-xs px-2" onClick={() => { setEditingId(row.standingId!); setEditForm({ teamName: row.teamName, played: row.played, won: row.won, drawn: row.drawn, lost: row.lost, goalsFor: row.goalsFor, goalsAgainst: row.goalsAgainst }); }}>Edit</Button>
                              <Button size="sm" variant="ghost" className="h-6 text-xs px-2 text-destructive hover:text-destructive" onClick={() => { if (window.confirm('Remove this team from the standings?')) deleteMutation.mutate(row.standingId!); }} disabled={deleteMutation.isPending}>Del</Button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* Add team form */}
      {canWrite && (showAddForm ? (
        <div className="border rounded-md p-3 space-y-3">
          <p className="text-sm font-medium">Add opponent team</p>
          <div className="flex flex-wrap gap-2 items-end">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Team Name</label>
              <Input value={addForm.teamName} onChange={e => setAddForm(f => ({ ...f, teamName: e.target.value }))} className="h-7 text-xs w-36" placeholder="Team name" />
            </div>
            {(['played', 'won', 'drawn', 'lost', 'goalsFor', 'goalsAgainst'] as const).map(field => (
              <div key={field} className="space-y-1">
                <label className="text-xs text-muted-foreground">{field === 'goalsFor' ? 'GF' : field === 'goalsAgainst' ? 'GA' : field.charAt(0).toUpperCase()}</label>
                <Input type="number" min={0} value={addForm[field]} onChange={e => setAddForm(f => ({ ...f, [field]: e.target.valueAsNumber || 0 }))} onFocus={onFocusSelectAll} className={inputCls} />
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => addMutation.mutate(addForm)} disabled={!addForm.teamName || addMutation.isPending}>Add team</Button>
            <Button size="sm" variant="ghost" onClick={() => { setShowAddForm(false); setAddForm(EMPTY_FORM); }}>Cancel</Button>
          </div>
        </div>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setShowAddForm(true)}>+ Add team</Button>
      ))}
    </div>
  );
}
