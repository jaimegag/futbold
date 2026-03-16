import type { ImportLogEntry } from '@/types/import';

interface Props {
  entries: ImportLogEntry[];
}

export function ImportHistoryTable({ entries }: Props) {
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No imports yet</p>;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b text-muted-foreground text-left">
          <th className="pb-2 font-medium">Date</th>
          <th className="pb-2 font-medium">File</th>
          <th className="pb-2 font-medium">Match</th>
          <th className="pb-2 font-medium text-right">Rows</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.id} className="border-b last:border-0">
            <td className="py-2 pr-4 whitespace-nowrap">
              {new Date(entry.importedAt).toLocaleString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </td>
            <td className="py-2 pr-4 max-w-[200px] truncate" title={entry.filename}>
              {entry.filename}
            </td>
            <td className="py-2 pr-4 text-muted-foreground">
              {entry.matchLabel ?? '\u2014'}
            </td>
            <td className="py-2 text-right tabular-nums">{entry.rowCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
