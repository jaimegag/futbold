import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  type OnChangeFn,
} from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { BrandTable } from '@/components/ui/brand-table';
import { useState } from 'react';
import { buildColumns } from './columns';
import { PlayerAvatar } from './PlayerAvatar';
import { PlayerAvatarLink } from './PlayerAvatarLink';
import { PositionBadge } from './PositionBadge';
import { PlayerRowActions } from './PlayerRowActions';
import type { Player } from '@/types/player';

interface PlayerTableProps {
  players: Player[];
  canWrite: boolean;
  actualRoleByPlayerId?: Map<number, string[]>;
  onEdit: (player: Player) => void;
  onDeactivate: (player: Player) => void;
  onReactivate: (player: Player) => void;
  onDelete: (player: Player) => void;
  onGetLink: (player: Player) => void;
}

// ROST-11 / D-100-08: pinned leading sort key that groups deactivated players below active
// ones under every user-chosen sort. `desc: true` is what puts active players first — the
// `active` column's sortingFn (columns.tsx) ranks `false` below `true` ascending, and
// TanStack inverts the comparator for descending.
const ACTIVE_GROUP_SORT: SortingState[number] = { id: 'active', desc: true };

// D-128-04: pinned trailing key that orders rows tying on Last appeared or Joined (equal dates or
// seasons, or two missing values) by jersey number ascending. It exists only while one of those
// two columns is sorted, so ROST-11's input-order behavior with no user sort is untouched.
const JERSEY_TIEBREAK_SORT: SortingState[number] = { id: 'jerseyTiebreak', desc: false };
const ACTIVITY_SORT_IDS = new Set(['lastAppeared', 'joinedSeason']);

/**
 * Normalizes any sorting state into the shape we store: the pinned grouping key first, exactly
 * once, followed by the user's own sort, then the pinned jersey tiebreak only while Last appeared
 * or Joined is sorted.
 */
function withPinnedKeys(userSorting: SortingState): SortingState {
  const user = userSorting.filter(
    (entry) => entry.id !== ACTIVE_GROUP_SORT.id && entry.id !== JERSEY_TIEBREAK_SORT.id
  );
  const needsTiebreak = user.some((entry) => ACTIVITY_SORT_IDS.has(entry.id));
  return [ACTIVE_GROUP_SORT, ...user, ...(needsTiebreak ? [JERSEY_TIEBREAK_SORT] : [])];
}

const INITIAL_SORTING: SortingState = withPinnedKeys([
  { id: 'jerseyNumber', desc: false }, // default sort: jersey number ascending
]);

// Hoisted so `initialState` is not a fresh object literal on every render.
const INITIAL_COLUMN_VISIBILITY = { active: false, jerseyTiebreak: false };

export function PlayerTable({ players, canWrite, actualRoleByPlayerId, onEdit, onDeactivate, onReactivate, onDelete, onGetLink }: PlayerTableProps) {
  // Stores the COMPOSED sorting (pinned keys), NOT the user's sort alone.
  //
  // This matters for more than tidiness: the previous version recomposed
  // `[ACTIVE_GROUP_SORT, ...sorting]` during every render and passed that brand-new array
  // as `state.sorting`, so TanStack saw a different sorting-state identity on each pass and
  // re-derived the sorted row model every time. In a real browser that re-render churn
  // froze the page as soon as any row action mounted a Radix dialog (Phase 100 UAT).
  // jsdom never reproduced it — no layout, no focus trap, no scroll-lock measurement — so
  // keep the reference stable here rather than relying on a test to catch a regression.
  const [sorting, setSorting] = useState<SortingState>(INITIAL_SORTING);

  const columns = buildColumns({ onEdit, onDeactivate, onReactivate, onDelete, onGetLink }, canWrite, actualRoleByPlayerId, sorting);

  // TanStack hands this either a new SortingState or an updater function. Resolve it
  // against the CURRENT stored state (via the functional form, so no stale closure), then
  // re-normalize so the pinned keys stay in place and are never duplicated.
  //
  // The updater is handed the stored sorting WITHOUT the trailing jersey tiebreak: TanStack
  // toggles (and on the third click removes) a clicked column only when it is the last entry of
  // the state it is handed, so a trailing pinned key would turn the third click into a replace.
  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSorting((current) =>
      withPinnedKeys(
        typeof updater === 'function'
          ? updater(current.filter((entry) => entry.id !== JERSEY_TIEBREAK_SORT.id))
          : updater
      )
    );
  };

  const table = useReactTable({
    data: players,
    columns,
    state: { sorting },
    onSortingChange: handleSortingChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: { columnVisibility: INITIAL_COLUMN_VISIBILITY },
  });

  const isEmpty = table.getRowModel().rows.length === 0;

  return (
    <div>
      {/*
        Desktop table (md and up, ~768px+): maroon is inverted onto the
        header row per APPROVED-SKETCH.md — #8b1c1c background, light text.
        This refines 71-CONTEXT.md D-01: data rows stay neutral white, there
        is NO maroon active-row tint (rejected during sketch review).
      */}
      <BrandTable
        table={table}
        columnCount={table.getVisibleLeafColumns().length}
        emptyMessage="No players yet. Add your first player."
        rowClassName={(row) =>
          !row.original.active
            ? 'opacity-60 bg-muted/30 [&_td]:py-3'
            : 'bg-white [&_td]:py-3'
        }
      />

      {/*
        Mobile card-stack (below md, D-10, D-15 — "Compact A" per APPROVED-SKETCH.md). Four rows:
        1. avatar, name (flex-1 min-w-0) and the jersey number at the far right;
        2. the Actual position row (small uppercase label), only when roles exist;
        3. an always-rendered muted "Last: date · season" line (D-06, D-07);
        4. the labeled action pills, only when canWrite, left-aligned on their own row.
        Inactive dimming mirrors the desktop table exactly (opacity-60 bg-muted/30 row
        wrapper + an opacity-50 line-through name span: plain text, not a link, ROST-24).
      */}
      <div className="md:hidden space-y-2" data-testid="roster-cards">
        {isEmpty ? (
          <div className="h-24 flex items-center justify-center text-center text-muted-foreground rounded-md border">
            No players yet. Add your first player.
          </div>
        ) : (
          table.getRowModel().rows.map(row => {
            const player = row.original;
            const roles = actualRoleByPlayerId?.get(player.id);
            return (
              <div
                key={row.id}
                className={
                  !player.active
                    ? 'opacity-60 bg-muted/30 rounded-md border p-3'
                    : 'bg-white rounded-md border p-3'
                }
              >
                <div className="flex items-center gap-3">
                  {/* ROST-13: active avatars link to the player page; ROST-15/D-03: deactivated get no anchor. */}
                  {player.active ? (
                    <PlayerAvatarLink name={player.name} photoUrl={player.photoUrl} id={player.id} size="sm" />
                  ) : (
                    <PlayerAvatar name={player.name} photoUrl={player.photoUrl} id={player.id} size="sm" />
                  )}
                  <div className="flex-1 min-w-0">
                    {player.active ? (
                      <Link
                        to={`/players/${player.id}`}
                        className="font-medium text-sm hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm block truncate"
                      >
                        {player.name}
                      </Link>
                    ) : (
                      // ROST-24 / D-20: plain dimmed text, no anchor and no tab stop.
                      <span className="font-medium text-sm opacity-50 line-through block truncate">{player.name}</span>
                    )}
                  </div>
                  <span className="text-sm font-medium text-muted-foreground tabular-nums shrink-0">#{player.jerseyNumber}</span>
                </div>
                {/* IN-02: only render the positions block when there are actual roles,
                    so a player without them leaves no residual gap. */}
                {roles && roles.length > 0 && ( // silent empty state (D-09) — same as desktop
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs uppercase tracking-wide font-medium text-muted-foreground w-14 shrink-0">
                      Actual
                    </span>
                    <div className="flex gap-1 flex-wrap">
                      {roles.map(pos => (
                        <PositionBadge key={pos} position={pos} />
                      ))}
                    </div>
                  </div>
                )}
                {/* D-06, D-07: always rendered. A missing date or season takes the dash /
                    omitted branch before parseISO runs (T-124-04). */}
                <div className="mt-2 text-xs text-muted-foreground" data-testid="player-activity">
                  Last:{' '}
                  {player.lastAppeared ? (
                    format(parseISO(player.lastAppeared), 'MMM d, yyyy')
                  ) : (
                    <>
                      <span aria-hidden="true">—</span>
                      <span className="sr-only">Not played yet</span>
                    </>
                  )}
                  {player.joinedSeason && (
                    <>
                      {' · '}
                      <span className="sr-only">Joined </span>
                      {player.joinedSeason}
                    </>
                  )}
                </div>
                {canWrite && (
                  <div className="mt-3">
                    <PlayerRowActions
                      player={player}
                      align="start"
                      onEdit={onEdit}
                      onDeactivate={onDeactivate}
                      onReactivate={onReactivate}
                      onDelete={onDelete}
                      onGetLink={onGetLink}
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
