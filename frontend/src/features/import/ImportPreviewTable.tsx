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
      cell: ({ row }) => {
        const m = row.original;
        const override = resolvedOverrides[m.csvName];
        // Show dropdown for AMBIGUOUS, UNRECOGNIZED, or if manager wants to override MATCHED
        const needsDropdown = m.status !== 'MATCHED' || override !== undefined;

        if (m.status === 'MATCHED' && override === undefined) {
          // Auto-matched — show name, allow override via Select
          return (
            <Select
              value={String(m.matchedPlayerId)}
              onValueChange={val =>
                onOverrideChange(m.csvName, val === 'skip' ? null : val === 'guest' ? 'guest' : Number(val))
              }
            >
              <SelectTrigger className="w-48">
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

        void needsDropdown;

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
            <SelectTrigger className="w-48">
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
      },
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
    <div className="max-h-72 overflow-y-auto border rounded">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map(hg => (
            // D-04: not a BrandTable swap — BrandTable is hidden md:block and would drop this
            // dialog's max-h-72 cap; only the two exported class constants are applied here.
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
  );
}
