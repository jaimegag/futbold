import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import { useSaveMatchStats, useResetStatToEvents, MATCH_STATS_KEY } from './useStatsMutations';
import { Button } from '@/components/ui/button';
import type { SaveStatRow } from '@/types/stats';

type StatRowState = {
  statId: number;
  playerId: number;
  playerName: string;
  goals: number;
  goalsManual: boolean;
  goalsEditing: boolean;
  assists: number;
  assistsManual: boolean;
  assistsEditing: boolean;
  minutesPlayed: number;
  positionMinutes: Record<string, number>;
};

interface PlayerStatsTableProps {
  matchId: number;
  matchStatus: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
}

export function PlayerStatsTable({ matchId, matchStatus }: PlayerStatsTableProps) {
  const [rows, setRows] = useState<StatRowState[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [addingPositionFor, setAddingPositionFor] = useState<number | null>(null);
  const [newPositionLabel, setNewPositionLabel] = useState('');
  const [positionError, setPositionError] = useState('');

  const { data } = useQuery({
    queryKey: MATCH_STATS_KEY(matchId),
    queryFn: () => statsApi.getMatchStats(matchId),
    enabled: matchStatus === 'COMPLETED',
  });

  const saveStats = useSaveMatchStats(matchId);
  const resetStat = useResetStatToEvents(matchId);

  useEffect(() => {
    if (data) {
      setRows(
        data.map(s => ({
          statId: s.statId,
          playerId: s.playerId,
          playerName: s.playerName,
          goals: s.goals,
          goalsManual: s.source === 'MANUAL',
          goalsEditing: false,
          assists: s.assists,
          assistsManual: s.source === 'MANUAL',
          assistsEditing: false,
          minutesPlayed: s.minutesPlayed,
          positionMinutes: Object.fromEntries(s.positionMinutes.map(p => [p.position, p.minutes])),
        }))
      );
      setIsDirty(false);
    }
  }, [data]);

  if (matchStatus !== 'COMPLETED') {
    return (
      <p className="text-sm text-muted-foreground">
        Stats are only available for completed matches.
      </p>
    );
  }

  const updateRow = (playerId: number, patch: Partial<StatRowState>) => {
    setRows(prev => prev.map(r => (r.playerId === playerId ? { ...r, ...patch } : r)));
    setIsDirty(true);
  };

  const handleSave = () => {
    const stats: SaveStatRow[] = rows.map(r => ({
      playerId: r.playerId,
      goals: r.goals,
      assists: r.assists,
      minutesPlayed: r.minutesPlayed,
      source: r.goalsManual || r.assistsManual ? 'MANUAL' : 'EVENT_DERIVED',
      positionMinutes: Object.entries(r.positionMinutes).map(([position, minutes]) => ({
        position,
        minutes,
      })),
    }));
    saveStats.mutate({ stats }, { onSuccess: () => setIsDirty(false) });
  };

  const handleReset = (row: StatRowState) => {
    resetStat.mutate(row.statId);
  };

  const handleAddPosition = (playerId: number) => {
    const label = newPositionLabel.trim().toUpperCase();
    if (!label) {
      setAddingPositionFor(null);
      setNewPositionLabel('');
      setPositionError('');
      return;
    }
    if (!/^[A-Z][A-Z0-9]{0,9}$/.test(label)) {
      setPositionError('Letters/numbers only, max 10 chars');
      return;
    }
    setRows(prev =>
      prev.map(r =>
        r.playerId === playerId
          ? { ...r, positionMinutes: { ...r.positionMinutes, [label]: r.positionMinutes[label] ?? 0 } }
          : r
      )
    );
    setIsDirty(true);
    setAddingPositionFor(null);
    setNewPositionLabel('');
    setPositionError('');
  };

  const inputCls =
    'w-16 rounded-md border border-input bg-background px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring';

  return (
    <div className="space-y-3">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No squad members found. Add players to the squad to track stats.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b text-muted-foreground text-xs">
                <th className="py-2 pr-3 text-left font-medium">Player</th>
                <th className="py-2 pr-3 text-left font-medium w-28">Goals</th>
                <th className="py-2 pr-3 text-left font-medium w-28">Assists</th>
                <th className="py-2 pr-3 text-left font-medium w-20">Minutes</th>
                <th className="py-2 text-left font-medium">Position Minutes</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map(row => (
                <tr key={row.playerId} className="align-top">
                  {/* Player */}
                  <td className="py-2 pr-3 font-medium">{row.playerName}</td>

                  {/* Goals */}
                  <td className="py-2 pr-3">
                    <div className="flex items-center gap-1">
                      {row.goalsEditing ? (
                        <input
                          type="number"
                          min={0}
                          value={row.goals}
                          autoFocus
                          onChange={e =>
                            updateRow(row.playerId, {
                              goals: e.target.valueAsNumber || 0,
                              goalsManual: true,
                            })
                          }
                          onBlur={() => updateRow(row.playerId, { goalsEditing: false })}
                          className={inputCls}
                        />
                      ) : (
                        <>
                          <span className="tabular-nums">{row.goals}</span>
                          {row.goalsManual && (
                            <span className="text-amber-500 text-xs" title="Manually overridden">
                              *
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => updateRow(row.playerId, { goalsEditing: true })}
                            className="text-muted-foreground hover:text-foreground text-xs ml-1"
                            title="Edit manually"
                          >
                            ✏
                          </button>
                          {row.goalsManual && (
                            <button
                              type="button"
                              onClick={() => handleReset(row)}
                              className="text-muted-foreground hover:text-foreground text-xs"
                              title="Reset to event-derived"
                              disabled={resetStat.isPending}
                            >
                              ↺
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>

                  {/* Assists */}
                  <td className="py-2 pr-3">
                    <div className="flex items-center gap-1">
                      {row.assistsEditing ? (
                        <input
                          type="number"
                          min={0}
                          value={row.assists}
                          autoFocus
                          onChange={e =>
                            updateRow(row.playerId, {
                              assists: e.target.valueAsNumber || 0,
                              assistsManual: true,
                            })
                          }
                          onBlur={() => updateRow(row.playerId, { assistsEditing: false })}
                          className={inputCls}
                        />
                      ) : (
                        <>
                          <span className="tabular-nums">{row.assists}</span>
                          {row.assistsManual && (
                            <span className="text-amber-500 text-xs" title="Manually overridden">
                              *
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => updateRow(row.playerId, { assistsEditing: true })}
                            className="text-muted-foreground hover:text-foreground text-xs ml-1"
                            title="Edit manually"
                          >
                            ✏
                          </button>
                          {row.assistsManual && (
                            <button
                              type="button"
                              onClick={() => handleReset(row)}
                              className="text-muted-foreground hover:text-foreground text-xs"
                              title="Reset to event-derived"
                              disabled={resetStat.isPending}
                            >
                              ↺
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>

                  {/* Minutes Played */}
                  <td className="py-2 pr-3">
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={row.minutesPlayed}
                      onChange={e =>
                        updateRow(row.playerId, { minutesPlayed: e.target.valueAsNumber || 0 })
                      }
                      className={inputCls}
                    />
                  </td>

                  {/* Position Minutes */}
                  <td className="py-2">
                    <div className="flex flex-wrap items-center gap-1">
                      {Object.entries(row.positionMinutes).map(([pos, mins]) => (
                        <span
                          key={pos}
                          className="inline-flex items-center gap-1 rounded-md border border-input bg-muted px-2 py-0.5 text-xs"
                        >
                          <span className="font-medium">{pos}</span>
                          <input
                            type="number"
                            min={0}
                            max={200}
                            value={mins}
                            onChange={e => {
                              const v = e.target.valueAsNumber || 0;
                              updateRow(row.playerId, {
                                positionMinutes: { ...row.positionMinutes, [pos]: v },
                              });
                            }}
                            className="w-10 bg-transparent border-none outline-none text-xs tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const { [pos]: _, ...rest } = row.positionMinutes;
                              updateRow(row.playerId, { positionMinutes: rest });
                            }}
                            className="text-muted-foreground hover:text-destructive leading-none"
                            aria-label={`Remove ${pos}`}
                          >
                            &times;
                          </button>
                        </span>
                      ))}

                      {addingPositionFor === row.playerId ? (
                        <span className="inline-flex flex-col gap-0.5">
                          <input
                            type="text"
                            value={newPositionLabel}
                            autoFocus
                            placeholder="e.g. GK"
                            maxLength={10}
                            onChange={e => { setNewPositionLabel(e.target.value.toUpperCase()); setPositionError(''); }}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleAddPosition(row.playerId);
                              if (e.key === 'Escape') {
                                setAddingPositionFor(null);
                                setNewPositionLabel('');
                                setPositionError('');
                              }
                            }}
                            onBlur={() => handleAddPosition(row.playerId)}
                            className={`w-16 rounded-md border px-2 py-0.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${positionError ? 'border-destructive bg-background' : 'border-input bg-background'}`}
                          />
                          {positionError && <span className="text-xs text-destructive whitespace-nowrap">{positionError}</span>}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingPositionFor(row.playerId)}
                          className="text-xs text-muted-foreground hover:text-foreground border border-dashed border-muted-foreground/40 rounded px-1.5 py-0.5"
                        >
                          + Add position
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rows.length > 0 && (
        <div className="flex items-center gap-3">
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={!isDirty || saveStats.isPending}
          >
            {saveStats.isPending ? 'Saving...' : 'Save stats'}
          </Button>
          {saveStats.isError && (
            <p className="text-sm text-destructive">
              Failed to save: {saveStats.error?.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
