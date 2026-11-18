import type { ImportLogEntry } from '@/types/import';
import { BRAND_TABLE_HEADER_CLASS, BRAND_TABLE_ROW_CLASS } from '@/components/ui/brand-table';

interface Props {
  entries: ImportLogEntry[];
}

export function ImportHistoryTable({ entries }: Props) {
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No imports yet</p>;
  }

  return (
    <div className="overflow-x-auto">
      {/* G-138-4: min-w sits on this shell, not the <table>. The shell's overflow-hidden (kept for
          the corner radius) would clip a wider table instead of letting the overflow-x-auto
          parent scroll it. 560 = the nowrap Date column plus Rows, with room for File and Match
          (both wrap-anywhere) to wrap, so the table's min-content stays under it. */}
      <div className="min-w-[560px] rounded-md border overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead>
            {/* D-03: restyled in place on the LeagueStandingsTable precedent \u2014 no TanStack
                instance, no column defs, no card stack. See brand-table.tsx's D-11
                asymmetry comment; only the two exported class constants are imported. */}
            <tr className={`${BRAND_TABLE_HEADER_CLASS} text-left`}>
              <th className="py-2 pl-3 font-medium">Date</th>
              <th className="py-2 font-medium">File</th>
              <th className="py-2 font-medium">Match</th>
              <th className="py-2 pr-3 font-medium text-right">Rows</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className={`border-b last:border-0 ${BRAND_TABLE_ROW_CLASS}`}>
                <td className="py-2 pr-4 pl-3 whitespace-nowrap">
                  {new Date(entry.importedAt).toLocaleString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
                {/* A touch screen cannot open a title tooltip, so the name renders in full and
                    wraps anywhere (which still breaks an unbroken export name). Replaces Phase 87's
                    keep-as-is choice for this cell (87-CONTEXT.md D-03a), per G-138-4. */}
                <td className="py-2 pr-4 wrap-anywhere">{entry.filename}</td>
                {/* Wraps anywhere like File: an unbroken opponent name must not widen the table
                    past the min-w shell, whose overflow-hidden would clip Rows (138 review IN-01). */}
                <td className="py-2 pr-4 text-muted-foreground wrap-anywhere">
                  {entry.matchLabel ?? '\u2014'}
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">{entry.rowCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
