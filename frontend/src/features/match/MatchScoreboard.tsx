import { Badge } from '@/components/ui/badge';
import { formatMatchScore } from '@/types/match';
import type { Match } from '@/types/match';

// Module-scope constant — not re-read per render (matches LeagueStandingsTable.tsx /
// PlayerViewHeader.tsx's 'My Team' fallback convention, not AppNav's 'Futbold').
const teamName = import.meta.env.VITE_TEAM_NAME ?? 'My Team';

// Lifted verbatim from MatchDetailPage.tsx (D-04: reuse, restyled placement only).
// MatchScoreboard is now the single owner — MatchDetailPage imports these back.
// eslint-disable-next-line react-refresh/only-export-components
export const RESULT_CLASS: Record<'W' | 'D' | 'L', string> = {
  W: 'bg-green-100 text-green-800 border-green-300',
  D: 'bg-amber-100 text-amber-800 border-amber-300',
  L: 'bg-red-100 text-red-800 border-red-300',
};

// eslint-disable-next-line react-refresh/only-export-components
export function resultBadge(result: 'W' | 'D' | 'L' | null) {
  if (!result) return null;
  return (
    <Badge variant="outline" className={`text-xs px-2.5 py-0.5 font-bold ${RESULT_CLASS[result]}`}>
      {result === 'W' ? 'Win' : result === 'D' ? 'Draw' : 'Loss'}
    </Badge>
  );
}

interface MatchScoreboardProps {
  homeAway: 'HOME' | 'AWAY' | null;
  opponent: string;
  goalsFor: number | null;
  goalsAgainst: number | null;
  penaltyFor: number | null;
  penaltyAgainst: number | null;
  result: 'W' | 'D' | 'L' | null;
  status: Match['status'];
}

export function MatchScoreboard({
  homeAway,
  opponent,
  goalsFor,
  goalsAgainst,
  penaltyFor,
  penaltyAgainst,
  result,
  status,
}: MatchScoreboardProps) {
  // Orientation (D-02): 'HOME' -> us left, opponent right. 'AWAY' -> opponent left,
  // us right. null -> us left (home-style default).
  const usLeft = homeAway !== 'AWAY';
  const leftName = usLeft ? teamName : opponent;
  const rightName = usLeft ? opponent : teamName;

  // Displayed score always reads leftTeamGoals - rightTeamGoals; our side always
  // shows goalsFor. Swap the formatMatchScore() args (not its formatting) when we're
  // on the right so the notation reads correctly for either orientation.
  const scoreText = usLeft
    ? formatMatchScore({ goalsFor, goalsAgainst, penaltyFor, penaltyAgainst })
    : formatMatchScore({
        goalsFor: goalsAgainst,
        goalsAgainst: goalsFor,
        penaltyFor: penaltyAgainst,
        penaltyAgainst: penaltyFor,
      });

  const hasScore = goalsFor != null && goalsAgainst != null;
  const showResultBadge = status === 'COMPLETED' && hasScore;

  return (
    <div className="rounded-lg border border-t-4 border-t-[#8b1c1c] bg-card px-4 py-6 sm:px-6">
      {/* gap-x only (no row gap) so the badge row sits tight under the score; names
          align INWARD toward the centered score and wrap in full (no truncation). */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 sm:gap-x-6">
        <span
          data-testid="scoreboard-left-name"
          title={leftName}
          className={`text-right text-sm font-bold break-words sm:text-xl ${usLeft ? 'text-[#450a0a]' : 'text-foreground'}`}
        >
          {leftName}
        </span>

        <span className="text-3xl font-bold tabular-nums sm:text-4xl" data-testid="scoreboard-score">
          {scoreText}
        </span>

        <span
          data-testid="scoreboard-right-name"
          title={rightName}
          className={`text-left text-sm font-bold break-words sm:text-xl ${!usLeft ? 'text-[#450a0a]' : 'text-foreground'}`}
        >
          {rightName}
        </span>

        {showResultBadge && (
          <div className="col-start-2 mt-1.5 flex justify-center">
            {resultBadge(result)}
          </div>
        )}
      </div>
    </div>
  );
}
