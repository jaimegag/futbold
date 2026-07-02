import { useState, useEffect, Fragment } from 'react';
import { useQuery } from '@tanstack/react-query';
import { onFocusSelectAll } from '@/lib/utils';
import { matchesApi } from '@/api/matches';
import { useBulkReplaceEvents } from './useMatchMutations';
import { queryKeys } from '@/lib/queryKeys';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { MatchEventRequest } from '@/types/match';

type EventType = 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION';

type EventRow = {
  id?: number;
  eventType: EventType;
  playerId: number | null;
  minute: number | null;
  assistPlayerId?: number | null;
  playerOutId?: number | null;
  isOwnGoal?: boolean;
  isOpponentGoal?: boolean;
  guestPlayerName?: string | null;
  assistGuestName?: string | null;
  playerOutGuestName?: string | null;
};

interface MatchEventTableProps {
  matchId: number;
  squadPlayers: Array<{ playerId: number; playerName: string }>;
  allPlayers: Array<{ id: number; name: string }>;
  canWrite: boolean;
}

function rowToRequest(r: EventRow): MatchEventRequest {
  return {
    eventType: r.eventType,
    playerId: (r.isOwnGoal || r.isOpponentGoal) ? null : r.playerId,
    minute: r.minute,
    assistPlayerId: r.eventType === 'GOAL' ? (r.assistPlayerId ?? null) : null,
    assistGuestName: r.eventType === 'GOAL' ? (r.assistGuestName ?? null) : null,
    playerOutId: r.eventType === 'SUBSTITUTION' ? (r.playerOutId ?? null) : null,
    playerOutGuestName: r.eventType === 'SUBSTITUTION' ? (r.playerOutGuestName ?? null) : null,
    guestPlayerName: (r.isOwnGoal || r.isOpponentGoal) ? null : (r.guestPlayerName ?? null),
    isOwnGoal: r.isOwnGoal ?? false,
  };
}

const OPPONENT_SENTINEL = '__opponent__';

function PlayerSelect({
  value,
  onChange,
  squadPlayers,
  allPlayers,
  placeholder,
  disabled,
  showOpponentOption,
  isOpponent,
  onOpponentSelect,
}: {
  value: number | null;
  onChange: (id: number | null) => void;
  squadPlayers: Array<{ playerId: number; playerName: string }>;
  allPlayers: Array<{ id: number; name: string }>;
  placeholder?: string;
  disabled?: boolean;
  showOpponentOption?: boolean;
  isOpponent?: boolean;
  onOpponentSelect?: () => void;
}) {
  const selectValue = isOpponent ? OPPONENT_SENTINEL : (value != null ? String(value) : '');

  const handleValueChange = (v: string) => {
    if (v === OPPONENT_SENTINEL) {
      onOpponentSelect?.();
    } else {
      onChange(v ? Number(v) : null);
    }
  };

  const squadIds = new Set(squadPlayers.map(s => s.playerId));
  const nonSquadPlayers = allPlayers.filter(p => !squadIds.has(p.id));

  return (
    <Select value={selectValue} onValueChange={handleValueChange} disabled={disabled}>
      <SelectTrigger className="w-40 text-xs">
        <SelectValue placeholder={placeholder ?? 'Select player'} />
      </SelectTrigger>
      <SelectContent>
        {showOpponentOption && (
          <>
            <SelectItem value={OPPONENT_SENTINEL}>Opponent</SelectItem>
            <div className="my-1 border-t" />
          </>
        )}
        {squadPlayers.length > 0 && (
          <>
            <div className="px-2 py-1 text-xs text-muted-foreground font-medium">Squad</div>
            {squadPlayers.map(s => (
              <SelectItem key={s.playerId} value={String(s.playerId)}>
                {s.playerName}
              </SelectItem>
            ))}
          </>
        )}
        {nonSquadPlayers.length > 0 && (
          <>
            <div className="px-2 py-1 text-xs text-muted-foreground font-medium">All Players</div>
            {nonSquadPlayers.map(p => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.name}
              </SelectItem>
            ))}
          </>
        )}
      </SelectContent>
    </Select>
  );
}

function GuestLabel({ name }: { name: string }) {
  return <span className="text-xs text-muted-foreground italic">{name} (guest)</span>;
}

export function MatchEventTable({ matchId, squadPlayers, allPlayers, canWrite }: MatchEventTableProps) {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<number, string>>({});

  const { data: existingEvents } = useQuery({
    queryKey: queryKeys.matches.events(matchId),
    queryFn: () => matchesApi.getEvents(matchId),
  });

  const bulkReplaceEvents = useBulkReplaceEvents();

  useEffect(() => {
    if (existingEvents) {
      setRows(
        existingEvents.map(e => ({
          id: e.id,
          eventType: e.eventType,
          playerId: e.playerId,
          minute: e.minute,
          assistPlayerId: e.assistPlayerId,
          playerOutId: e.playerOutId,
          isOwnGoal: e.isOwnGoal ?? false,
          isOpponentGoal: e.eventType === 'GOAL' && !e.isOwnGoal && e.playerId == null && !e.guestPlayerName,
          guestPlayerName: e.guestPlayerName,
          assistGuestName: e.assistGuestName,
          playerOutGuestName: e.playerOutGuestName,
        }))
      );
    }
  }, [existingEvents]);

  const addRow = () =>
    setRows(prev => [
      ...prev,
      { eventType: 'GOAL', playerId: null, minute: null, isOwnGoal: false, isOpponentGoal: false },
    ]);

  const removeRow = (i: number) => {
    setRows(prev => prev.filter((_, idx) => idx !== i));
    setIsDirty(true);
    setValidationErrors(prev => {
      const next = { ...prev };
      delete next[i];
      return next;
    });
  };

  const updateRow = (i: number, patch: Partial<EventRow>) => {
    setRows(prev => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
    setIsDirty(true);
  };

  const handleTypeChange = (i: number, eventType: EventType) => {
    updateRow(i, { eventType, assistPlayerId: null, playerOutId: null, isOwnGoal: false, isOpponentGoal: false });
  };

  const validate = (): boolean => {
    const errors: Record<number, string> = {};
    rows.forEach((row, i) => {
      if (row.eventType === 'SUBSTITUTION') {
        const hasPlayerOn = !!row.playerId || !!row.guestPlayerName;
        const hasPlayerOff = !!row.playerOutId || !!row.playerOutGuestName;
        if (!hasPlayerOn) {
          errors[i] = 'Player on is required for substitution.';
        } else if (!hasPlayerOff) {
          errors[i] = 'Player off is required for substitution.';
        }
      }
    });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    bulkReplaceEvents.mutate(
      { matchId, events: rows.map(rowToRequest) },
      { onSuccess: () => setIsDirty(false) }
    );
  };

  // Read-only display for viewers — static list of events without edit affordances
  if (!canWrite) {
    if (rows.length === 0) {
      return <p className="text-sm text-muted-foreground">No events recorded yet.</p>;
    }
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b text-muted-foreground text-xs">
              <th className="py-2 pr-3 text-left font-medium w-36">Type</th>
              <th className="py-2 pr-3 text-left font-medium">Player</th>
              <th className="py-2 pr-3 text-left font-medium w-24">Minute</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row, i) => {
              const eventLabel =
                row.eventType === 'GOAL' ? 'Goal'
                : row.eventType === 'YELLOW_CARD' ? 'Yellow Card'
                : row.eventType === 'RED_CARD' ? 'Red Card'
                : 'Substitution';
              const playerLabel =
                row.isOwnGoal ? 'Own Goal'
                : row.isOpponentGoal ? 'Opponent'
                : row.guestPlayerName ?? (row.playerId != null
                  ? (allPlayers.find(p => p.id === row.playerId)?.name
                    ?? squadPlayers.find(s => s.playerId === row.playerId)?.playerName
                    ?? `#${row.playerId}`)
                  : '—');
              return (
                <tr key={i} className="align-top">
                  <td className="py-2 pr-3 text-xs">{eventLabel}</td>
                  <td className="py-2 pr-3 text-xs">{playerLabel}</td>
                  <td className="py-2 pr-3 text-xs tabular-nums">{row.minute ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No events recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b text-muted-foreground text-xs">
                <th className="py-2 pr-3 text-left font-medium w-36">Type</th>
                <th className="py-2 pr-3 text-left font-medium">Player</th>
                <th className="py-2 pr-3 text-left font-medium w-24">Minute</th>
                <th className="py-2 pr-3 text-left font-medium">Conditional</th>
                <th className="py-2 text-left font-medium w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row, i) => (
                <Fragment key={i}>
                  <tr className="align-top">
                    {/* Type column */}
                    <td className="py-2 pr-3">
                      <Select
                        value={row.eventType}
                        onValueChange={v => handleTypeChange(i, v as EventType)}
                      >
                        <SelectTrigger className="w-36 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="GOAL">Goal</SelectItem>
                          <SelectItem value="YELLOW_CARD">Yellow Card</SelectItem>
                          <SelectItem value="RED_CARD">Red Card</SelectItem>
                          <SelectItem value="SUBSTITUTION">Substitution</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>

                    {/* Player column */}
                    <td className="py-2 pr-3">
                      {row.eventType === 'GOAL' && row.isOwnGoal ? (
                        <span className="text-xs text-muted-foreground italic">Own Goal</span>
                      ) : row.eventType === 'SUBSTITUTION' ? (
                        row.guestPlayerName ? (
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-muted-foreground">On:</span>
                            <GuestLabel name={row.guestPlayerName} />
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-muted-foreground">On:</span>
                            <PlayerSelect
                              value={row.playerId}
                              onChange={v => updateRow(i, { playerId: v })}
                              squadPlayers={squadPlayers}
                              allPlayers={allPlayers}
                            />
                          </div>
                        )
                      ) : row.eventType === 'GOAL' && row.guestPlayerName ? (
                        <GuestLabel name={row.guestPlayerName} />
                      ) : row.eventType === 'GOAL' ? (
                        <PlayerSelect
                          value={row.playerId}
                          onChange={v => updateRow(i, { playerId: v, isOpponentGoal: false })}
                          squadPlayers={squadPlayers}
                          allPlayers={allPlayers}
                          showOpponentOption
                          isOpponent={row.isOpponentGoal}
                          onOpponentSelect={() => updateRow(i, { isOpponentGoal: true, playerId: null })}
                        />
                      ) : (
                        <PlayerSelect
                          value={row.playerId}
                          onChange={v => updateRow(i, { playerId: v })}
                          squadPlayers={squadPlayers}
                          allPlayers={allPlayers}
                        />
                      )}
                    </td>

                    {/* Minute column */}
                    <td className="py-2 pr-3">
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={row.minute ?? ''}
                        onChange={e =>
                          updateRow(i, { minute: e.target.valueAsNumber || null })
                        }
                        onFocus={onFocusSelectAll}
                        className="w-20 rounded-md border border-input bg-background px-2 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        placeholder="Min"
                      />
                    </td>

                    {/* Conditional column */}
                    <td className="py-2 pr-3">
                      {row.eventType === 'GOAL' && (
                        <div className="flex flex-col gap-1.5">
                          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={row.isOwnGoal ?? false}
                              onChange={e =>
                                updateRow(i, {
                                  isOwnGoal: e.target.checked,
                                  isOpponentGoal: false,
                                  playerId: e.target.checked ? null : row.playerId,
                                })
                              }
                              className="h-3.5 w-3.5"
                            />
                            Own goal
                          </label>
                          {!row.isOwnGoal && !row.isOpponentGoal && (
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-muted-foreground">Assist:</span>
                              {row.assistGuestName ? (
                                <GuestLabel name={row.assistGuestName} />
                              ) : (
                                <PlayerSelect
                                  value={row.assistPlayerId ?? null}
                                  onChange={v => updateRow(i, { assistPlayerId: v })}
                                  squadPlayers={squadPlayers}
                                  allPlayers={allPlayers}
                                  placeholder="None"
                                />
                              )}
                            </div>
                          )}
                        </div>
                      )}
                      {row.eventType === 'SUBSTITUTION' && (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">Off:</span>
                          {row.playerOutGuestName ? (
                            <GuestLabel name={row.playerOutGuestName} />
                          ) : (
                            <PlayerSelect
                              value={row.playerOutId ?? null}
                              onChange={v => updateRow(i, { playerOutId: v })}
                              squadPlayers={squadPlayers}
                              allPlayers={allPlayers}
                            />
                          )}
                        </div>
                      )}
                    </td>

                    {/* Remove column */}
                    <td className="py-2">
                      <button
                        type="button"
                        onClick={() => removeRow(i)}
                        className="text-muted-foreground hover:text-destructive text-sm leading-none p-1"
                        aria-label="Remove event"
                      >
                        &times;
                      </button>
                    </td>
                  </tr>
                  {validationErrors[i] && (
                    <tr>
                      <td colSpan={5} className="pb-1">
                        <p className="text-xs text-destructive">{validationErrors[i]}</p>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Button type="button" variant="outline" size="sm" onClick={addRow}>
        Add event
      </Button>

      {rows.length > 0 && (
        <div className="flex items-center gap-3">
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={!isDirty || bulkReplaceEvents.isPending}
          >
            {bulkReplaceEvents.isPending ? 'Saving...' : 'Save events'}
          </Button>
          {bulkReplaceEvents.isError && (
            <p className="text-sm text-destructive">
              Failed to save events: {bulkReplaceEvents.error?.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
