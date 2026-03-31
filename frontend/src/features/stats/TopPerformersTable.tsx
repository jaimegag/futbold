import type { AggregateStat } from '@/types/stats';

interface TopPerformersTableProps {
  data: AggregateStat[];
}

export function TopPerformersTable({ data }: TopPerformersTableProps) {
  // D-13: hidden when no stats data
  if (data.length === 0) return null;

  // aggregateStats is already sorted by goals desc from backend,
  // so topScorer = data[0]. For assister, need a sort pass.
  const topScorer = data[0];
  const topAssister = [...data].sort((a, b) => b.assists - a.assists)[0];

  const rows = [
    { category: 'Top Scorer', playerName: topScorer.playerName, value: topScorer.goals },
    { category: 'Top Assister', playerName: topAssister.playerName, value: topAssister.assists },
  ];

  return (
    <div className="mt-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-2">Top Performers</h3>
      <table className="w-full text-sm">
        <tbody className="divide-y">
          {rows.map(row => (
            <tr key={row.category}>
              <td className="py-2 pr-3 text-muted-foreground text-xs w-28">{row.category}</td>
              <td className="py-2 pr-3 font-medium">{row.playerName}</td>
              <td className="py-2 tabular-nums text-right w-8">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
