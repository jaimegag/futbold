import { flexRender, type Row, type Table as TanStackTable } from '@tanstack/react-table';
import {
  Table, TableBody, TableCell, TableHeader, TableRow,
} from '@/components/ui/table';
import { SortableHeader } from '@/components/SortableHeader';

/**
 * The shared maroon-header treatment (D-01) — inverted onto the header row per
 * APPROVED-SKETCH.md: #8b1c1c background, #fdecec label text, bold.
 *
 * D-11 asymmetry: `LeagueStandingsTable` is a raw `<table>` with inline row editing and
 * no dedicated test file. Per D-10 it is restyled in place and per D-11 it deliberately
 * does NOT consume `BrandTable`; it imports `BRAND_TABLE_HEADER_CLASS` only, so the maroon
 * header value still has exactly one definition. That is the one intended exception.
 */
export const BRAND_TABLE_HEADER_CLASS =
  'bg-[#8b1c1c] hover:bg-[#8b1c1c] border-b-0 [&_th]:!text-[#fdecec] [&_th]:font-bold';

/** Default neutral data-row background (D-01/APPROVED-SKETCH.md). */
export const BRAND_TABLE_ROW_CLASS = 'bg-white [&_td]:py-3';

export interface BrandTableProps<TData> {
  /** The caller's own useReactTable instance — callers keep owning columns and sorting state. */
  table: TanStackTable<TData>;
  /** columns.length — used for the empty-state colSpan. */
  columnCount: number;
  emptyMessage: string;
  /** Returns the COMPLETE row class string. Defaults to BRAND_TABLE_ROW_CLASS when omitted. */
  rowClassName?: (row: Row<TData>) => string;
  /** When provided, rows get 'cursor-pointer' and an onClick. */
  onRowClick?: (row: Row<TData>) => void;
}

export function BrandTable<TData>({
  table,
  columnCount,
  emptyMessage,
  rowClassName,
  onRowClick,
}: BrandTableProps<TData>) {
  const rows = table.getRowModel().rows;
  const isEmpty = rows.length === 0;

  return (
    <div className="hidden md:block overflow-x-auto">
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id} className={BRAND_TABLE_HEADER_CLASS}>
                {headerGroup.headers.map(header => (
                  <SortableHeader key={header.id} header={header} />
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isEmpty ? (
              <TableRow>
                <TableCell colSpan={columnCount} className="h-24 text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              rows.map(row => {
                // Plain space-join, NEVER cn()/twMerge here: cn() would silently collapse a
                // caller's bg-muted/30 inactive dimming or a W/L/D result tint against the
                // default bg-white, dropping the class the caller actually intended (T-75-02-03).
                const className = [
                  rowClassName ? rowClassName(row) : BRAND_TABLE_ROW_CLASS,
                  onRowClick ? 'cursor-pointer' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <TableRow
                    key={row.id}
                    className={className}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
