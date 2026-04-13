import type { AggregateStat } from '@/types/stats';

interface TopPerformersTableProps {
  data: AggregateStat[];
}

export function TopPerformersTable({ data }: TopPerformersTableProps) {
  // D-13: hidden when no stats data
  if (data.length === 0) return null;

  const maxGoals = Math.max(...data.map(d => d.goals));
  const maxAssists = Math.max(...data.map(d => d.assists));

  const topScorers = data.filter(d => d.goals === maxGoals);
  const topAssisters = data.filter(d => d.assists === maxAssists);

  const rows: { category: string; playerName: string; value: number }[] = [];

  if (maxGoals > 0) {
    rows.push({
      category: topScorers.length > 1 ? 'Top Scorers' : 'Top Scorer',
      playerName: topScorers.map(p => p.playerName).join(', '),
      value: maxGoals,
    });
  }

  if (maxAssists > 0) {
    rows.push({
      category: topAssisters.length > 1 ? 'Top Assisters' : 'Top Assister',
      playerName: topAssisters.map(p => p.playerName).join(', '),
      value: maxAssists,
    });
  }

  if (rows.length === 0) return null;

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
