import { useState, useEffect, Fragment } from 'react';
import { useQuery } from '@tanstack/react-query';
import { onFocusSelectAll } from '@/lib/utils';
import { matchesApi } from '@/api/matches';
import { useBulkReplaceEvents } from './useMatchMutations';
import { isOpponentGoal } from './MatchEventTimeline';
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
  /**
   * Reports the grid's local dirty state to a parent (D-07's discard-or-stay guard in
   * `MatchEventsSection`). Optional so this component still works when mounted without a
   * wrapper. Fires whenever `isDirty` changes — see the effect below `handleSave`.
   */
  onDirtyChange?: (dirty: boolean) => void;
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
  fullWidth,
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
  /** D-13: cards need full-width controls — a fixed w-40 would overflow a 375px card. */
  fullWidth?: boolean;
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
      <SelectTrigger className={fullWidth ? 'w-full text-xs' : 'w-40 text-xs'}>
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

/**
 * Single definition of the Type control, rendered by both the desktop table and the D-13
 * mobile card stack (D-14/T-76-04-02: one definition per field, never two renderings).
 */
function EventTypeSelect({
  eventType,
  onChange,
  fullWidth,
}: {
  eventType: EventType;
  onChange: (eventType: EventType) => void;
  fullWidth?: boolean;
}) {
  return (
    <Select value={eventType} onValueChange={v => onChange(v as EventType)}>
      <SelectTrigger className={fullWidth ? 'w-full text-xs' : 'w-36 text-xs'}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="GOAL">Goal</SelectItem>
        <SelectItem value="YELLOW_CARD">Yellow Card</SelectItem>
        <SelectItem value="RED_CARD">Red Card</SelectItem>
        <SelectItem value="SUBSTITUTION">Substitution</SelectItem>
      </SelectContent>
    </Select>
  );
}

/**
 * Single definition of the Player control (including the substitution "On:" prefix and the
 * GuestLabel fallback), rendered by both the desktop table and the mobile card stack.
 */
function EventPlayerField({
  row,
  squadPlayers,
  allPlayers,
  onChange,
  fullWidth,
}: {
  row: EventRow;
  squadPlayers: Array<{ playerId: number; playerName: string }>;
  allPlayers: Array<{ id: number; name: string }>;
  onChange: (patch: Partial<EventRow>) => void;
  fullWidth?: boolean;
}) {
  if (row.eventType === 'GOAL' && row.isOwnGoal) {
    return <span className="text-xs text-muted-foreground italic">Own Goal</span>;
  }

  if (row.eventType === 'SUBSTITUTION') {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground">On:</span>
        {row.guestPlayerName ? (
          <GuestLabel name={row.guestPlayerName} />
        ) : (
          <PlayerSelect
            value={row.playerId}
            onChange={v => onChange({ playerId: v })}
            squadPlayers={squadPlayers}
            allPlayers={allPlayers}
            fullWidth={fullWidth}
          />
        )}
      </div>
    );
  }

  if (row.eventType === 'GOAL' && row.guestPlayerName) {
    return <GuestLabel name={row.guestPlayerName} />;
  }

  if (row.eventType === 'GOAL') {
    return (
      <PlayerSelect
        value={row.playerId}
        onChange={v => onChange({ playerId: v, isOpponentGoal: false })}
        squadPlayers={squadPlayers}
        allPlayers={allPlayers}
        showOpponentOption
        isOpponent={row.isOpponentGoal}
        onOpponentSelect={() => onChange({ isOpponentGoal: true, playerId: null })}
        fullWidth={fullWidth}
      />
    );
  }

  return (
    <PlayerSelect
      value={row.playerId}
      onChange={v => onChange({ playerId: v })}
      squadPlayers={squadPlayers}
      allPlayers={allPlayers}
      fullWidth={fullWidth}
    />
  );
}

/**
 * Single definition of the Minute control, rendered by both layouts.
 */
function EventMinuteInput({
  minute,
  onChange,
  fullWidth,
}: {
  minute: number | null;
  onChange: (minute: number | null) => void;
  fullWidth?: boolean;
}) {
  return (
    <input
      type="number"
      min={0}
      max={200}
      value={minute ?? ''}
      onChange={e => onChange(e.target.valueAsNumber || null)}
      onFocus={onFocusSelectAll}
      className={`${fullWidth ? 'w-full' : 'w-20'} rounded-md border border-input bg-background px-2 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring`}
      placeholder="Min"
    />
  );
}

/**
 * Single definition of the conditional field: own-goal checkbox + assist select for GOAL,
 * "Off:" select for SUBSTITUTION, nothing for cards (YELLOW_CARD/RED_CARD render null).
 */
function EventConditionalField({
  row,
  squadPlayers,
  allPlayers,
  onChange,
  fullWidth,
}: {
  row: EventRow;
  squadPlayers: Array<{ playerId: number; playerName: string }>;
  allPlayers: Array<{ id: number; name: string }>;
  onChange: (patch: Partial<EventRow>) => void;
  fullWidth?: boolean;
}) {
  if (row.eventType === 'GOAL') {
    return (
      <div className="flex flex-col gap-1.5">
        <label className="flex items-center gap-1.5 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={row.isOwnGoal ?? false}
            onChange={e =>
              onChange({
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
                onChange={v => onChange({ assistPlayerId: v })}
                squadPlayers={squadPlayers}
                allPlayers={allPlayers}
                placeholder="None"
                fullWidth={fullWidth}
              />
            )}
          </div>
        )}
      </div>
    );
  }

  if (row.eventType === 'SUBSTITUTION') {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-muted-foreground">Off:</span>
        {row.playerOutGuestName ? (
          <GuestLabel name={row.playerOutGuestName} />
        ) : (
          <PlayerSelect
            value={row.playerOutId ?? null}
            onChange={v => onChange({ playerOutId: v })}
            squadPlayers={squadPlayers}
            allPlayers={allPlayers}
            fullWidth={fullWidth}
          />
        )}
      </div>
    );
  }

  return null;
}

/**
 * Single definition of the remove control — carries the "Remove event" aria-label (exactly
 * one such attribute in this file) whether rendered compact (table) or full-width (card).
 */
function RemoveEventButton({
  onRemove,
  fullWidth,
}: {
  onRemove: () => void;
  fullWidth?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label="Remove event"
      className={
        fullWidth
          ? 'w-full text-center text-xs font-medium text-destructive border border-destructive/30 rounded-md py-1.5 hover:bg-destructive/10'
          : 'text-muted-foreground hover:text-destructive text-sm leading-none p-1'
      }
    >
      {fullWidth ? 'Remove' : <>&times;</>}
    </button>
  );
}

export function MatchEventTable({ matchId, squadPlayers, allPlayers, canWrite, onDirtyChange }: MatchEventTableProps) {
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
          // Shared with the timeline's derivation so the read and edit surfaces can never
          // disagree on what counts as an opponent goal (the drift D-14 exists to prevent).
          isOpponentGoal: isOpponentGoal(e),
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

  // Report dirty state to an optional parent (D-07's discard-or-stay guard in
  // MatchEventsSection). Does not restructure any existing dirty bookkeeping above —
  // removeRow/updateRow/handleSave's success callback keep setting isDirty exactly as before.
  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  // Manager-edit-only (D-14): MatchEventTimeline is now the ONLY read rendering of match
  // events in the app. This guard is defence in depth, not the primary gate — in practice
  // MatchEventsSection never mounts this component for a viewer. Keeping canWrite means a
  // visibility prop may only ever REMOVE capability here, never grant it.
  if (!canWrite) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* Desktop table (>= md). D-13: below md the card stack replaces this entirely — no
          min-width is added here, so this overflow-x-auto stays a wide-content safety valve
          that can never actually apply below md now. */}
      <div className="hidden md:block overflow-x-auto">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No events recorded yet.</p>
        ) : (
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
                    <td className="py-2 pr-3">
                      <EventTypeSelect eventType={row.eventType} onChange={et => handleTypeChange(i, et)} />
                    </td>

                    <td className="py-2 pr-3">
                      <EventPlayerField
                        row={row}
                        squadPlayers={squadPlayers}
                        allPlayers={allPlayers}
                        onChange={patch => updateRow(i, patch)}
                      />
                    </td>

                    <td className="py-2 pr-3">
                      <EventMinuteInput minute={row.minute} onChange={minute => updateRow(i, { minute })} />
                    </td>

                    <td className="py-2 pr-3">
                      <EventConditionalField
                        row={row}
                        squadPlayers={squadPlayers}
                        allPlayers={allPlayers}
                        onChange={patch => updateRow(i, patch)}
                      />
                    </td>

                    <td className="py-2">
                      <RemoveEventButton onRemove={() => removeRow(i)} />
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
        )}
      </div>

      {/* Mobile card stack (< md, D-13). Same control definitions as the desktop table above,
          rendered full width, one card per event, so the two layouts can never drift (D-14). */}
      <div className="md:hidden space-y-2" data-testid="event-cards">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No events recorded yet.</p>
        ) : (
          rows.map((row, i) => (
            <div key={i} className="bg-white rounded-md border p-3 space-y-2">
              <div>
                <span className="text-xs font-medium text-muted-foreground uppercase block mb-1">Type</span>
                <EventTypeSelect eventType={row.eventType} onChange={et => handleTypeChange(i, et)} fullWidth />
              </div>

              <div>
                <span className="text-xs font-medium text-muted-foreground uppercase block mb-1">Player</span>
                <EventPlayerField
                  row={row}
                  squadPlayers={squadPlayers}
                  allPlayers={allPlayers}
                  onChange={patch => updateRow(i, patch)}
                  fullWidth
                />
              </div>

              <div>
                <span className="text-xs font-medium text-muted-foreground uppercase block mb-1">Minute</span>
                <EventMinuteInput minute={row.minute} onChange={minute => updateRow(i, { minute })} fullWidth />
              </div>

              <EventConditionalField
                row={row}
                squadPlayers={squadPlayers}
                allPlayers={allPlayers}
                onChange={patch => updateRow(i, patch)}
                fullWidth
              />

              {validationErrors[i] && (
                <p className="text-xs text-destructive">{validationErrors[i]}</p>
              )}

              <div className="flex justify-end">
                <RemoveEventButton onRemove={() => removeRow(i)} fullWidth />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Action row — D-15: sticky bottom bar below md (z-10, the page control-bar tier —
          below the Radix dialog/overlay tier), reset to today's static inline row at md and
          above. Single definition, no duplicated buttons. */}
      <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background px-4 py-3 flex flex-col gap-3 md:static md:z-auto md:mx-0 md:border-t-0 md:bg-transparent md:px-0 md:py-0 md:flex-row md:items-center">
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
    </div>
  );
}
