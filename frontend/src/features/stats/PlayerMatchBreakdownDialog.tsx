import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { format, parseISO } from 'date-fns';

interface PlayerMatchBreakdownDialogProps {
  playerId: number | null;
  playerName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PlayerMatchBreakdownDialog({
  playerId,
  playerName,
  open,
  onOpenChange,
}: PlayerMatchBreakdownDialogProps) {
  const { data = [], isLoading } = useQuery({
    queryKey: ['player-stats', playerId],
    queryFn: () => statsApi.getPlayerStatBreakdown(playerId!),
    enabled: open && playerId != null,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{playerName} — Match Breakdown</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <p className="text-sm text-muted-foreground py-4">Loading...</p>
        ) : data.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No match stats recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b text-muted-foreground text-xs">
                  <th className="py-2 pr-3 text-left font-medium">Date</th>
                  <th className="py-2 pr-3 text-left font-medium">Opponent</th>
                  <th className="py-2 pr-3 text-right font-medium w-16">Goals</th>
                  <th className="py-2 pr-3 text-right font-medium w-16">Assists</th>
                  <th className="py-2 text-right font-medium w-20">Minutes</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.map(row => (
                  <tr key={row.statId}>
                    <td className="py-2 pr-3 tabular-nums">
                      {format(parseISO(row.matchDate), 'dd MMM yyyy')}
                    </td>
                    <td className="py-2 pr-3">{row.opponent}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{row.goals}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{row.assists}</td>
                    <td className="py-2 text-right tabular-nums">{row.minutesPlayed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
