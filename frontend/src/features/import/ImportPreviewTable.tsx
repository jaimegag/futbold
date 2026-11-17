import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table';
import type { PlayerMapping } from '@/types/import';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BRAND_TABLE_HEADER_CLASS, BRAND_TABLE_ROW_CLASS } from '@/components/ui/brand-table';

interface Props {
  mappings: PlayerMapping[];
  // resolvedOverrides: csvName -> playerId (null = skip, 'guest' = guest). Manager can override any row.
  resolvedOverrides: Record<string, number | null | 'guest'>;
  onOverrideChange: (csvName: string, playerId: number | null | 'guest') => void;
}

const columnHelper = createColumnHelper<PlayerMapping>();

const STATUS_BADGE: Record<string, string> = {
  MATCHED: 'bg-green-100 text-green-800',
  AMBIGUOUS: 'bg-yellow-100 text-yellow-800',
  UNRECOGNIZED: 'bg-red-100 text-red-800',
};

const ROLE_BADGE: Record<string, string> = {
  Starter: 'bg-blue-100 text-blue-800',
  Sub: 'bg-slate-100 text-slate-600',
};

// The one player dropdown: the md-and-up table cell and the below-md phone card both render this,
// so a pick on either half is the same resolvedOverrides entry (138 D-01, T-138-01).
function PlayerSelect({
  m,
  override,
  onOverrideChange,
  triggerClassName,
}: {
  m: PlayerMapping;
  override: number | null | 'guest' | undefined;
  onOverrideChange: Props['onOverrideChange'];
  triggerClassName: string;
}) {
  if (m.status === 'MATCHED' && override === undefined) {
    // Auto-matched — show name, allow override via Select
    return (
      <Select
        value={String(m.matchedPlayerId)}
        onValueChange={val =>
          onOverrideChange(m.csvName, val === 'skip' ? null : val === 'guest' ? 'guest' : Number(val))
        }
      >
        <SelectTrigger className={triggerClassName}>
          <SelectValue>{m.matchedPlayerName}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="skip">— Skip this player —</SelectItem>
          <SelectItem value="guest">— Guest (keep events, no stats) —</SelectItem>
          {m.candidates.length > 0
            ? m.candidates.map(opt => (
                <SelectItem key={opt.playerId} value={String(opt.playerId)}>
                  {opt.playerName}
                </SelectItem>
              ))
            : (
                <SelectItem value={String(m.matchedPlayerId!)}>
                  {m.matchedPlayerName}
                </SelectItem>
              )
          }
        </SelectContent>
      </Select>
    );
  }

  const currentValue = override !== undefined
    ? (override === null ? 'skip' : override === 'guest' ? 'guest' : String(override))
    : '';

  return (
    <Select
      value={currentValue}
      onValueChange={val =>
        onOverrideChange(m.csvName, val === 'skip' ? null : val === 'guest' ? 'guest' : Number(val))
      }
    >
      <SelectTrigger className={triggerClassName}>
        <SelectValue placeholder={m.status === 'AMBIGUOUS' ? 'Select player...' : 'Map or skip...'} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="skip">— Skip this player —</SelectItem>
        <SelectItem value="guest">— Guest (keep events, no stats) —</SelectItem>
        {m.candidates.map(opt => (
          <SelectItem key={opt.playerId} value={String(opt.playerId)}>
            {opt.playerName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ImportPreviewTable({ mappings, resolvedOverrides, onOverrideChange }: Props) {
  const columns = [
    columnHelper.accessor('csvName', {
      header: 'CSV Name',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('minutesPlayed', {
      header: 'Minutes',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('isStarter', {
      header: 'Role',
      cell: info => {
        const label = info.getValue() ? 'Starter' : 'Sub';
        return (
          <Badge variant="outline" className={ROLE_BADGE[label]}>
            {label}
          </Badge>
        );
      },
    }),
    columnHelper.display({
      id: 'rosterName',
      header: 'Roster Player',
      cell: ({ row }) => (
        <PlayerSelect
          m={row.original}
          override={resolvedOverrides[row.original.csvName]}
          onOverrideChange={onOverrideChange}
          triggerClassName="w-48"
        />
      ),
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: info => (
        <Badge className={STATUS_BADGE[info.getValue()] ?? ''}>
          {info.getValue()}
        </Badge>
      ),
    }),
  ];

  const table = useReactTable({
    data: mappings,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      {/* Below md (D-01): one card per CSV row. No max-h or overflow here (D-07): the dialog is the one scroll area. */}
      <div className="md:hidden space-y-2" data-testid="import-preview-cards">
        {table.getRowModel().rows.map(row => {
          const m = row.original;
          return (
            <div
              key={row.id}
              data-testid="import-preview-card"
              className="rounded-md border bg-white p-3 space-y-2"
            >
              <div className="flex items-start gap-2">
                <span
                  data-testid="import-preview-card-name"
                  className="flex-1 min-w-0 wrap-anywhere text-sm font-medium"
                >
                  {m.csvName}
                </span>
                <Badge className={STATUS_BADGE[m.status] ?? ''}>{m.status}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {m.minutesPlayed} min · {m.isStarter ? 'Starter' : 'Sub'}
              </p>
              <PlayerSelect
                m={m}
                override={resolvedOverrides[m.csvName]}
                onOverrideChange={onOverrideChange}
                triggerClassName="w-full min-w-0"
              />
            </div>
          );
        })}
      </div>
      <div
        className="hidden md:block max-h-72 overflow-y-auto border rounded"
        data-testid="import-preview-table"
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(hg => (
              // D-04: the md-and-up half of Phase 138's card/table split (D-01). Still a hand-built
              // Table, not BrandTable, because BrandTable has no max-h-72 cap; only the two exported
              // class constants are applied here.
              <TableRow key={hg.id} className={BRAND_TABLE_HEADER_CLASS}>
                {hg.headers.map(h => (
                  <TableHead key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map(row => (
              <TableRow key={row.id} className={BRAND_TABLE_ROW_CLASS}>
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
