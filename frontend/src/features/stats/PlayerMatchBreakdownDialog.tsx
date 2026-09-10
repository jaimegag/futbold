import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/api/stats';
import { queryKeys } from '@/lib/queryKeys';
import type { MatchBreakdownRow } from '@/types/stats';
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
  tournamentIds?: string[];
  seasons?: string[];
}

export function PlayerMatchBreakdownDialog({
  playerId,
  playerName,
  open,
  onOpenChange,
  tournamentIds,
  seasons,
}: PlayerMatchBreakdownDialogProps) {
  const filterParams = (tournamentIds?.length || seasons?.length)
    ? { tournamentIds, seasons }
    : undefined;

  const { data = [], isLoading } = useQuery({
    queryKey: queryKeys.stats.playerBreakdown(playerId, tournamentIds, seasons),
    queryFn: () => statsApi.getPlayerStatBreakdown(playerId!, filterParams),
    enabled: open && playerId != null,
  });

  const aggregatedPositionMinutes = (data as MatchBreakdownRow[]).reduce<Record<string, number>>(
    (acc, row) => {
      for (const pm of row.positionMinutes) {
        acc[pm.position] = (acc[pm.position] ?? 0) + pm.minutes;
      }
      return acc;
    },
    {}
  );
  const positionEntries = Object.entries(aggregatedPositionMinutes).sort((a, b) => b[1] - a[1]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          {/* pr-8 clears DialogContent's absolutely-positioned close button (top-4 right-4);
              without it the title runs underneath the X at 360px. */}
          <DialogTitle className="pr-8">{playerName} — Match Breakdown</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <p className="text-sm text-muted-foreground py-4">Loading...</p>
        ) : data.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4">No match stats recorded yet.</p>
        ) : (
          /* min-w-0 for the same reason the sm+ table wrapper carries it (D-15): this div is a
             grid item of DialogContent (display:grid), so its default min-width:auto resolves to
             its content's min-content width. A long unbreakable opponent name would otherwise
             widen the grid item instead of letting the card's opponent span ellipsize, pushing
             content past the dialog's right edge. */
          <div className="space-y-4 min-w-0">
            {positionEntries.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Minutes by position</p>
                <div className="flex flex-wrap gap-1.5">
                  {positionEntries.map(([pos, mins]) => (
                    <span key={pos} className="inline-flex items-center gap-1 rounded-md border border-input bg-muted px-2 py-0.5 text-xs">
                      <span className="font-medium">{pos}</span>
                      <span className="text-muted-foreground">{mins}'</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="sm:hidden space-y-2" data-testid="breakdown-cards">
              {data.map(row => (
                <div key={row.statId} className="bg-white rounded-md border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-normal whitespace-nowrap">
                      {format(parseISO(row.matchDate), 'dd MMM yyyy')}
                    </span>
                    <span
                      className="truncate min-w-0 flex-1 text-right text-sm text-muted-foreground"
                      data-testid="breakdown-opponent"
                    >
                      {row.opponent}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center mt-2">
                    <div>
                      <div className="text-xs text-muted-foreground">Goals</div>
                      <div className="text-base font-semibold tabular-nums">{row.goals}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Assists</div>
                      <div className="text-base font-semibold tabular-nums">{row.assists}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Minutes</div>
                      <div className="text-base font-semibold tabular-nums">{row.minutesPlayed}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {row.positionMinutes.filter(pm => pm.minutes > 0).map(pm => (
                      <span key={pm.position} className="inline-flex items-center gap-0.5 rounded border border-input bg-muted px-1.5 py-0.5 text-xs">
                        <span className="font-medium">{pm.position}</span>
                        <span className="text-muted-foreground">{pm.minutes}'</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden sm:block overflow-x-auto min-w-0">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b text-muted-foreground text-xs">
                    <th className="py-2 pr-3 text-left font-medium whitespace-nowrap min-w-[8rem]">Date</th>
                    <th className="py-2 pr-3 text-left font-medium">Opponent</th>
                    <th className="py-2 pr-3 text-right font-medium w-16">Goals</th>
                    <th className="py-2 pr-3 text-right font-medium w-16">Assists</th>
                    <th className="py-2 pr-3 text-right font-medium w-20">Minutes</th>
                    <th className="py-2 text-left font-medium min-w-[11rem]">Positions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.map(row => (
                    <tr key={row.statId} className="align-top">
                      <td className="py-2 pr-3 tabular-nums whitespace-nowrap">
                        {format(parseISO(row.matchDate), 'dd MMM yyyy')}
                      </td>
                      <td className="py-2 pr-3">{row.opponent}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{row.goals}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{row.assists}</td>
                      <td className="py-2 pr-3 text-right tabular-nums">{row.minutesPlayed}</td>
                      <td className="py-2">
                        <div className="flex flex-wrap gap-1">
                          {row.positionMinutes.filter(pm => pm.minutes > 0).map(pm => (
                            <span key={pm.position} className="inline-flex items-center gap-0.5 rounded border border-input bg-muted px-1.5 py-0.5 text-xs">
                              <span className="font-medium">{pm.position}</span>
                              <span className="text-muted-foreground">{pm.minutes}'</span>
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
