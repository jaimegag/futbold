import { type ColumnDef, type Row, type SortingFn, type SortingState } from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayerAvatarLink } from './PlayerAvatarLink';
import { PositionBadge } from './PositionBadge';
import { PlayerRowActions } from './PlayerRowActions';
import type { Player } from '@/types/player';

interface ColumnActions {
  onEdit: (player: Player) => void;
  onDeactivate: (player: Player) => void;
  onReactivate: (player: Player) => void;
  onDelete: (player: Player) => void;
  onGetLink: (player: Player) => void;
}

/**
 * Comparator for the Last appeared and Joined columns: a missing value (null or undefined) sorts
 * last in both directions.
 *
 * Two missing rows return 0, which keeps the Array.prototype.sort contract (antisymmetric) and
 * lets the next sort key decide (124 IN-01, D-128-04). The previous undefined-placement option
 * returned 1 for a missing pair whichever argument came first, and never reached a later key.
 *
 * Columns using it map a missing value to null, never undefined: a single undefined value would be
 * placed by TanStack's default undefined handling before this comparator runs, which puts it first
 * in a descending sort. That is why the accessors map a missing value to null.
 *
 * The missing row's sign is pre-flipped by `desc`, because TanStack negates a non-zero comparator
 * result for a descending sort entry. That is what keeps a missing row last in both directions
 * (124 D-05). Present values compare as plain strings: ISO dates and YYYY-YY seasons order
 * lexically, the same result as the 'basic' fn this replaces.
 */
export function nullsLastSortingFn(columnId: string, desc: boolean): SortingFn<Player> {
  const missingFirstArg = desc ? -1 : 1;
  return (rowA, rowB) => {
    const a = rowA.getValue<string | null | undefined>(columnId);
    const b = rowB.getValue<string | null | undefined>(columnId);
    const aMissing = a === null || a === undefined;
    const bMissing = b === null || b === undefined;
    if (aMissing && bMissing) return 0;
    if (aMissing) return missingFirstArg;
    if (bMissing) return -missingFirstArg;
    return a < b ? -1 : a > b ? 1 : 0;
  };
}

export function buildColumns(
  actions: ColumnActions,
  canWrite: boolean,
  actualRoleByPlayerId: Map<number, string[]> = new Map(),
  sorting: SortingState = []
): ColumnDef<Player>[] {
  const isDesc = (columnId: string) => sorting.find((entry) => entry.id === columnId)?.desc ?? false;
  const cols: ColumnDef<Player>[] = [
    {
      // ROST-11 / D-100-08: carries the active-first grouping comparator only. Hidden via
      // columnVisibility in PlayerTable.tsx — never rendered as a header or a body cell.
      accessorKey: 'active',
      header: '',
      enableHiding: true,
      sortingFn: (a: Row<Player>, b: Row<Player>) => Number(a.original.active) - Number(b.original.active),
    },
    {
      // D-128-04: pinned trailing tiebreak (jersey ascending) for rows that tie on Last appeared or
      // Joined (equal dates or seasons, or two missing values). Hidden through columnVisibility in
      // PlayerTable.tsx and never rendered. PlayerTable appends it to the sort only while Last
      // appeared or Joined is sorted.
      id: 'jerseyTiebreak',
      header: '',
      enableHiding: true,
      accessorFn: (player) => player.jerseyNumber,
      sortingFn: 'basic',
    },
    {
      id: 'photo',
      header: '',
      // Active rows link the avatar to the same page as the name (ROST-13); deactivated rows
      // render no anchor at all (ROST-15, D-03).
      cell: ({ row }) =>
        row.original.active ? (
          <PlayerAvatarLink name={row.original.name} photoUrl={row.original.photoUrl} id={row.original.id} />
        ) : (
          <PlayerAvatar name={row.original.name} photoUrl={row.original.photoUrl} id={row.original.id} />
        ),
    },
    {
      accessorKey: 'jerseyNumber',
      header: '#',
      // Default sort handled via initialState in PlayerTable
    },
    {
      accessorKey: 'name',
      header: 'Name',
      // ROST-24 / D-20: active names link to the player page; a deactivated name is plain
      // dimmed text with no anchor, tabindex or role, so it is out of the tab order but still read
      // by assistive technology. Extends the avatar split above (ROST-15) to the name.
      cell: ({ row }) =>
        row.original.active ? (
          <Link
            to={`/players/${row.original.id}`}
            className="font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            {row.original.name}
          </Link>
        ) : (
          <span className="font-medium opacity-50 line-through">{row.original.name}</span>
        ),
    },
    {
      id: 'actualRole',
      header: 'Actual Positions',
      cell: ({ row }) => {
        const roles = actualRoleByPlayerId.get(row.original.id);
        if (!roles || roles.length === 0) return null; // silent empty state (D-09)
        return (
          <div className="flex flex-wrap gap-1">
            {roles.map(pos => (
              <PositionBadge key={pos} position={pos} />
            ))}
          </div>
        );
      },
    },
    {
      // ROST-22 / D-04: latest match with recorded minutes. A missing value (null from the API,
      // or undefined from an old API during a deploy window) takes the dash branch before
      // parseISO is ever called (T-124-04).
      id: 'lastAppeared',
      header: 'Last appeared',
      accessorFn: (player) => player.lastAppeared ?? null,
      // D-05: most recent first on the first click. Never-played rows sort last in both
      // directions and in jersey order among themselves (D-05, D-128-04), via nullsLastSortingFn
      // and PlayerTable's pinned jersey tiebreak. The comparator compares the ISO strings plainly
      // (the 'auto' pick would choose alphanumeric for digit-bearing strings).
      sortDescFirst: true,
      sortingFn: nullsLastSortingFn('lastAppeared', isDesc('lastAppeared')),
      cell: ({ getValue }) => {
        const value = getValue<string | null>();
        if (!value) {
          return (
            <>
              <span aria-hidden="true">—</span>
              <span className="sr-only">Not played yet</span>
            </>
          );
        }
        return <span className="tabular-nums">{format(parseISO(value), 'MMM d, yyyy')}</span>;
      },
    },
    {
      // ROST-23 / D-07, D-08, D-11: season of the earliest qualifying squad, shown as stored.
      // sortDescFirst is explicit: TanStack's auto pick keys off the FIRST data row's value,
      // and a null first row would otherwise flip the first click to descending. Sorts like
      // Last appeared: missing values last in both directions, then by jersey (D-128-04).
      id: 'joinedSeason',
      header: 'Joined',
      accessorFn: (player) => player.joinedSeason ?? null,
      sortDescFirst: false,
      sortingFn: nullsLastSortingFn('joinedSeason', isDesc('joinedSeason')),
      cell: ({ getValue }) => {
        const value = getValue<string | null>();
        if (!value) {
          return (
            <>
              <span aria-hidden="true">—</span>
              <span className="sr-only">Not in a squad yet</span>
            </>
          );
        }
        return <span className="tabular-nums">{value}</span>;
      },
    },
  ];

  if (canWrite) {
    cols.push({
      id: 'actions',
      header: () => <div className="text-center">Actions</div>,
      enableSorting: false,
      cell: ({ row }) => (
        <PlayerRowActions
          player={row.original}
          align="center"
          onEdit={actions.onEdit}
          onDeactivate={actions.onDeactivate}
          onReactivate={actions.onReactivate}
          onDelete={actions.onDelete}
          onGetLink={actions.onGetLink}
        />
      ),
    });
  }

  return cols;
}
