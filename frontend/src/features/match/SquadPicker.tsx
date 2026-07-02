import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { matchesApi } from '@/api/matches';
import { playersApi } from '@/api/players';
import { useUpdateSquad } from './useMatchMutations';
import { queryKeys } from '@/lib/queryKeys';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { SquadEntry } from '@/types/match';

interface SquadPickerProps {
  matchId: number;
  matchStatus: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  canWrite: boolean;
}

type LocalSquadEntry = { playerId: number; role: 'STARTER' | 'SUB' };

export function SquadPicker({ matchId, matchStatus, canWrite }: SquadPickerProps) {
  const [localSquad, setLocalSquad] = useState<LocalSquadEntry[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  const isLocked = matchStatus === 'COMPLETED';

  const { data: squadData, isLoading: squadLoading } = useQuery({
    queryKey: queryKeys.matches.squad(matchId),
    queryFn: () => matchesApi.getSquad(matchId),
  });

  const { data: players, isLoading: playersLoading } = useQuery({
    queryKey: queryKeys.players.all,
    queryFn: () => playersApi.getAll(),
  });

  const updateSquadMutation = useUpdateSquad();

  // Initialize localSquad from remote data
  useEffect(() => {
    if (squadData) {
      setLocalSquad(
        squadData.map((e: SquadEntry) => ({ playerId: e.playerId, role: e.role }))
      );
      setIsDirty(false);
    }
  }, [squadData]);

  const togglePlayer = (playerId: number) => {
    if (isLocked) return;
    setLocalSquad(prev =>
      prev.some(e => e.playerId === playerId)
        ? prev.filter(e => e.playerId !== playerId)
        : [...prev, { playerId, role: 'STARTER' }]
    );
    setIsDirty(true);
  };

  const toggleRole = (playerId: number) => {
    if (isLocked) return;
    setLocalSquad(prev =>
      prev.map(e =>
        e.playerId === playerId
          ? { ...e, role: e.role === 'STARTER' ? 'SUB' : 'STARTER' }
          : e
      )
    );
    setIsDirty(true);
  };

  const handleSave = () => {
    updateSquadMutation.mutate(
      { matchId, squad: localSquad },
      { onSuccess: () => setIsDirty(false) }
    );
  };

  const handleUnlock = () => {
    if (!window.confirm('Allow editing the squad for a completed match?')) return;
    updateSquadMutation.mutate(
      { matchId, squad: localSquad, unlock: true },
      { onSuccess: () => {} }
    );
  };

  if (squadLoading || playersLoading) {
    return <p className="text-sm text-muted-foreground">Loading squad...</p>;
  }

  const starters = localSquad.filter(e => e.role === 'STARTER');
  const subs = localSquad.filter(e => e.role === 'SUB');

  const playerMap = new Map(players?.map(p => [p.id, p]) ?? []);

  return (
    <div className="space-y-4">
      {isLocked && canWrite && (
        <div className="flex items-center justify-between rounded-md border border-amber-300 bg-amber-50 px-4 py-3">
          <p className="text-sm text-amber-800 font-medium">
            Squad is locked for this completed match.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleUnlock}
            disabled={updateSquadMutation.isPending}
          >
            Unlock squad
          </Button>
        </div>
      )}

      {/* Current squad summary */}
      {(starters.length > 0 || subs.length > 0) && (
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-medium text-muted-foreground mb-1">Starters ({starters.length})</p>
            <ul className="space-y-1">
              {starters.map(e => {
                const p = playerMap.get(e.playerId);
                return (
                  <li key={e.playerId} className="flex items-center gap-2">
                    <span className="w-5 text-xs text-muted-foreground text-right">
                      {p?.jerseyNumber ?? ''}
                    </span>
                    <span>{p?.name ?? `Player #${e.playerId}`}</span>
                    {p && !p.active && (
                      <Badge variant="outline" className="text-xs py-0">Inactive</Badge>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <p className="font-medium text-muted-foreground mb-1">Substitutes ({subs.length})</p>
            <ul className="space-y-1">
              {subs.map(e => {
                const p = playerMap.get(e.playerId);
                return (
                  <li key={e.playerId} className="flex items-center gap-2">
                    <span className="w-5 text-xs text-muted-foreground text-right">
                      {p?.jerseyNumber ?? ''}
                    </span>
                    <span>{p?.name ?? `Player #${e.playerId}`}</span>
                    {p && !p.active && (
                      <Badge variant="outline" className="text-xs py-0">Inactive</Badge>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Player selector — only shown to managers */}
      {canWrite && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Select players</p>
            {!isLocked && (players ?? []).length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-7 px-2"
                onClick={() => {
                  const allIds = new Set(localSquad.map(e => e.playerId));
                  const allPlayers = players ?? [];
                  const allSelected = allPlayers.every(p => allIds.has(p.id));
                  if (allSelected) {
                    setLocalSquad([]);
                  } else {
                    const existing = new Map(localSquad.map(e => [e.playerId, e]));
                    setLocalSquad(allPlayers.map(p => existing.get(p.id) ?? { playerId: p.id, role: 'STARTER' }));
                  }
                  setIsDirty(true);
                }}
              >
                {(players ?? []).every(p => localSquad.some(e => e.playerId === p.id))
                  ? 'Remove all'
                  : 'Add all'}
              </Button>
            )}
          </div>
          <div className="rounded-md border divide-y max-h-72 overflow-y-auto">
            {(players ?? []).map(player => {
              const entry = localSquad.find(e => e.playerId === player.id);
              const isSelected = entry != null;
              return (
                <div
                  key={player.id}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-muted/40"
                >
                  <input
                    type="checkbox"
                    id={`player-${player.id}`}
                    checked={isSelected}
                    disabled={isLocked}
                    onChange={() => togglePlayer(player.id)}
                    className="h-4 w-4 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <label
                    htmlFor={`player-${player.id}`}
                    className="flex flex-1 items-center gap-2 cursor-pointer select-none"
                  >
                    <span className="w-6 text-xs text-muted-foreground text-right tabular-nums">
                      #{player.jerseyNumber}
                    </span>
                    <span className="text-sm font-medium">{player.name}</span>
                    {!player.active && (
                      <Badge variant="outline" className="text-xs py-0">Inactive</Badge>
                    )}
                  </label>
                  {isSelected && (
                    <Button
                      variant={entry!.role === 'STARTER' ? 'default' : 'secondary'}
                      size="sm"
                      disabled={isLocked}
                      onClick={() => toggleRole(player.id)}
                      className="w-20 text-xs"
                    >
                      {entry!.role === 'STARTER' ? 'Starter' : 'Sub'}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {canWrite && !isLocked && (
        <Button
          onClick={handleSave}
          disabled={!isDirty || updateSquadMutation.isPending}
          size="sm"
        >
          {updateSquadMutation.isPending ? 'Saving...' : 'Save Squad'}
        </Button>
      )}

      {updateSquadMutation.isError && (
        <p className="text-sm text-destructive">
          Failed to save squad: {updateSquadMutation.error?.message}
        </p>
      )}
    </div>
  );
}
