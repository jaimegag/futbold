import { ArrowDown, ArrowUp } from 'lucide-react';
import { useEffect, useId, useMemo, type KeyboardEvent } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  type OnChangeFn,
  type SortingState,
} from '@tanstack/react-table';
import { BrandTable } from '@/components/ui/brand-table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlayerAvatar } from '@/features/roster/PlayerAvatar';
import type { AggregateStat } from '@/types/stats';
import { DEFAULT_SORTING } from './statsSorting';

interface AggregateStatsTableProps {
  data: AggregateStat[];
  // STAT-28 (D-01): the sort is owned by StatsPage, which stays mounted while "No filter selected"
  // replaces this table, so the manager's chosen sort survives an emptied selection.
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  onRowClick: (playerId: number, playerName: string) => void;
  showMinPerGame?: boolean;
  showPctMinutes?: boolean;
}

const EMPTY_MESSAGE = 'No stats available for this filter.';

// WR-02 (90-REVIEW.md): the mobile stat card carries a button role + tab index rather than
// being converted into a real button tag — CLAUDE.md documents two shipped defects from
// bounding text inside an element whose display or user-agent box defeats `truncate`, and this
// card's name already truncates correctly today on an inner span inside a flex row. Activates
// on Enter and Space (space suppresses the page-scroll default); ignores every other key.
function handleCardKeyDown(
  event: KeyboardEvent<HTMLDivElement>,
  playerId: number,
  playerName: string,
  onRowClick: (playerId: number, playerName: string) => void
) {
  if (event.key === 'Enter') {
    onRowClick(playerId, playerName);
  } else if (event.key === ' ') {
    event.preventDefault();
    onRowClick(playerId, playerName);
  }
}

const columnHelper = createColumnHelper<AggregateStat>();

// One formatter per optional column, shared by the desktop cells and the phone tile so both
// views show identical strings: one decimal, a percent sign for the share, a dash for no value.
function formatMinPerGame(value: number | null | undefined): string {
  return value != null ? value.toFixed(1) : '—';
}

function formatPctMinutes(value: number | null | undefined): string {
  return value != null ? `${value.toFixed(1)}%` : '—';
}

// The two optional columns' ids and labels, shared by the desktop header and the phone tile so a
// rename cannot leave one of them stale.
const MIN_PER_GAME = { id: 'minPerGame', label: 'Min/Game' } as const;
const PCT_MINUTES = { id: 'pctMinutes', label: '% Min' } as const;

// D-04: the phone card keeps four tiles. The fourth shows minutes unless the sort column is
// one of the two optional columns, in which case it shows that stat with its own label.
function fourthTile(stat: AggregateStat, sortColumnId: string): { value: string; label: string } {
  if (sortColumnId === MIN_PER_GAME.id) {
    return { value: formatMinPerGame(stat.minPerGame), label: MIN_PER_GAME.label };
  }
  if (sortColumnId === PCT_MINUTES.id) {
    return { value: formatPctMinutes(stat.pctMinutes), label: PCT_MINUTES.label };
  }
  return { value: String(stat.minutesPlayed), label: 'Mins' };
}

// Every column names its id and its first sort direction explicitly (D-03). TanStack's own
// pick for a missing sortDescFirst keys off the first row's value, so it would depend on data.
function getColumns(showMinPerGame: boolean, showPctMinutes: boolean) {
  return [
    columnHelper.accessor('playerName', {
      id: 'playerName',
      header: 'Player',
      sortDescFirst: false,
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('appearances', {
      id: 'appearances',
      header: 'Games',
      sortDescFirst: true,
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('goals', {
      id: 'goals',
      header: 'Goals',
      sortDescFirst: true,
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('assists', {
      id: 'assists',
      header: 'Assists',
      sortDescFirst: true,
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('minutesPlayed', {
      id: 'minutesPlayed',
      header: 'Minutes',
      sortDescFirst: true,
      cell: info => info.getValue(),
    }),
    ...(showMinPerGame
      ? [
          // D-06: a missing value maps to undefined so it sorts last in both directions.
          columnHelper.accessor(row => row.minPerGame ?? undefined, {
            id: MIN_PER_GAME.id,
            header: MIN_PER_GAME.label,
            sortDescFirst: true,
            sortUndefined: 'last',
            cell: info => formatMinPerGame(info.getValue()),
          }),
        ]
      : []),
    ...(showPctMinutes
      ? [
          columnHelper.accessor(row => row.pctMinutes ?? undefined, {
            id: PCT_MINUTES.id,
            header: PCT_MINUTES.label,
            sortDescFirst: true,
            sortUndefined: 'last',
            cell: info => formatPctMinutes(info.getValue()),
          }),
        ]
      : []),
  ];
}

// The phone select lists the desktop headers. Options are read from the same column defs the
// headers render. A column whose header is not a string gets no option, but it stays sortable
// from its desktop header, because sort validity is decided by column id (below), not by label.
function getSortOptions(columns: ReadonlyArray<{ id?: string; header?: unknown }>) {
  return columns.flatMap(def =>
    typeof def.id === 'string' && typeof def.header === 'string'
      ? [{ id: def.id, label: def.header }]
      : []
  );
}

export function AggregateStatsTable({
  data,
  sorting,
  onSortingChange,
  onRowClick,
  showMinPerGame,
  showPctMinutes,
}: AggregateStatsTableProps) {
  const prefixId = useId();
  const valueId = useId();

  const columns = useMemo(() => getColumns(showMinPerGame ?? false, showPctMinutes ?? false), [showMinPerGame, showPctMinutes]);
  const sortOptions = useMemo(() => getSortOptions(columns), [columns]);

  // D-05: when the sorted column stops existing (Min/Game or % Min on leaving by-tournament),
  // the table must never see its id. The table, select, button and tiles read the derived
  // effectiveSorting, so no render shows a missing column. The setter now belongs to StatsPage,
  // and calling it during this render would make React warn, so the reset runs in an effect after
  // commit: it stops a later return to by-tournament from restoring a column that was gone (D-02).
  const validIds = new Set(columns.map(column => column.id));
  const sortValid = sorting.length > 0 && sorting.every(entry => validIds.has(entry.id));
  const effectiveSorting = sortValid ? sorting : DEFAULT_SORTING;
  useEffect(() => {
    if (!sortValid) {
      onSortingChange(DEFAULT_SORTING);
    }
  }, [sortValid, onSortingChange]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // D-01: the sort is never empty, so a header click moves between descending and ascending.
    enableSortingRemoval: false,
    // One sort column only, so the phone select can always name it.
    enableMultiSort: false,
    state: { sorting: effectiveSorting },
    onSortingChange,
  });

  const current = effectiveSorting[0];

  // D-03: choosing a different column starts at that column's first direction, which is the
  // same direction a first desktop header click gives. Choosing the current column does nothing:
  // the controlled Radix Select never calls onValueChange with the value already selected.
  function handleSortColumnChange(id: string) {
    onSortingChange([{ id, desc: table.getColumn(id)?.getFirstSortDir() === 'desc' }]);
  }

  // The direction button only moves the current column between descending and ascending.
  function handleSortDirectionToggle() {
    onSortingChange([{ id: current.id, desc: !current.desc }]);
  }

  const currentLabel = sortOptions.find(option => option.id === current.id)?.label;

  const rows = table.getRowModel().rows;
  const isEmpty = rows.length === 0;

  return (
    <div>
      <BrandTable
        table={table}
        columnCount={columns.length}
        emptyMessage={EMPTY_MESSAGE}
        onRowClick={(row) => onRowClick(row.original.playerId, row.original.playerName)}
      />

      {!isEmpty && (
        <div className="md:hidden flex items-center gap-2 mb-2" data-testid="stats-sort-controls">
          <div className="flex-1 min-w-0">
            <Select value={current.id} onValueChange={handleSortColumnChange}>
              {/* The font weight sits on the trigger because Radix drops a className on the value
                  node. The trigger is a button, so it carries no truncate class. */}
              <SelectTrigger
                aria-labelledby={`${prefixId} ${valueId}`}
                className="w-full bg-white justify-start *:data-[slot=select-value]:font-medium [&>svg]:ml-auto"
              >
                <span id={prefixId} className="text-muted-foreground">Sort by</span>
                <SelectValue id={valueId} />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map(option => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={
              current.desc
                ? 'Sorted descending. Switch to ascending'
                : 'Sorted ascending. Switch to descending'
            }
            onClick={handleSortDirectionToggle}
          >
            {current.desc ? <ArrowDown aria-hidden="true" /> : <ArrowUp aria-hidden="true" />}
          </Button>
          <span role="status" className="sr-only">
            {`Sorted by ${currentLabel}, ${current.desc ? 'descending' : 'ascending'}`}
          </span>
        </div>
      )}

      <div className="md:hidden space-y-2" data-testid="stats-cards">
        {isEmpty ? (
          <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
            {EMPTY_MESSAGE}
          </div>
        ) : (
          rows.map(row => {
            const stat = row.original;
            const tile = fourthTile(stat, current.id);
            return (
              <div
                key={row.id}
                role="button"
                tabIndex={0}
                className="bg-white rounded-md border p-3 cursor-pointer"
                onClick={() => onRowClick(stat.playerId, stat.playerName)}
                onKeyDown={(e) => handleCardKeyDown(e, stat.playerId, stat.playerName, onRowClick)}
              >
                <div className="flex items-center gap-2.5">
                  <PlayerAvatar name={stat.playerName} photoUrl={null} id={stat.playerId} size="sm" />
                  <div className="flex-1 min-w-0">
                    <span className="font-medium text-sm truncate block">{stat.playerName}</span>
                  </div>
                </div>
                {/* IN-02 (90-REVIEW.md): the mobile grid stays capped at 4 tiles, because it is
                    already at its width budget at 360px. The 4th tile normally shows minutes.
                    While the sort column is Min/Game or % Min, the 4th tile shows that stat
                    instead, with its own label and the desktop formatting (Phase 141 D-04). */}
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  <div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
                    <span className="block text-[15px] tabular-nums font-medium">{stat.appearances}</span>
                    <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">GP</span>
                  </div>
                  <div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
                    <span className="block text-[15px] tabular-nums font-medium">{stat.goals}</span>
                    <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">Goals</span>
                  </div>
                  <div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
                    <span className="block text-[15px] tabular-nums font-medium">{stat.assists}</span>
                    <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">Assists</span>
                  </div>
                  <div className="text-center bg-slate-100 rounded-md py-1.5 px-0.5">
                    <span className="block text-[15px] tabular-nums font-medium">{tile.value}</span>
                    <span className="block text-[9.5px] uppercase tracking-wide text-muted-foreground">{tile.label}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
