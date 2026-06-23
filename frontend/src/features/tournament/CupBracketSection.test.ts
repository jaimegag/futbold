import { describe, it, expect } from 'vitest';

/**
 * Tests for the winner/loser detection logic used in MatchCard.
 * The implementation will be inline in CupBracketSection.tsx.
 * These tests verify the logic in isolation.
 */

// Penalty guard logic — mirrors the derived flags added to all three bracket forms.
// home/away are the penalty input string values (empty string = not filled).
function penaltyGuard(home: string, away: string) {
  const halfFilled = (home !== '') !== (away !== '');
  const tied = home !== '' && away !== '' && Number(home) === Number(away);
  return { halfFilled, tied };
}

describe('CupBracketSection penalty guard', () => {
  it("home filled, away empty → halfFilled true (one-sided entry blocks save)", () => {
    const result = penaltyGuard('3', '');
    expect(result.halfFilled).toBe(true);
    expect(result.tied).toBe(false);
  });

  it("both empty → neither flag set (no penalties allowed)", () => {
    const result = penaltyGuard('', '');
    expect(result.halfFilled).toBe(false);
    expect(result.tied).toBe(false);
  });

  it("both filled and equal → tied true, halfFilled false", () => {
    const result = penaltyGuard('3', '3');
    expect(result.tied).toBe(true);
    expect(result.halfFilled).toBe(false);
  });

  it("both filled and unequal → neither flag set (valid penalty pair)", () => {
    const result = penaltyGuard('3', '2');
    expect(result.halfFilled).toBe(false);
    expect(result.tied).toBe(false);
  });

  it("away filled, home empty → halfFilled true", () => {
    const result = penaltyGuard('', '4');
    expect(result.halfFilled).toBe(true);
    expect(result.tied).toBe(false);
  });
});

// Mirror the logic that will be added to MatchCard
function getMatchStyling(homeScore: number | null, awayScore: number | null) {
  const scoresComplete = homeScore != null && awayScore != null;
  const homeWins = scoresComplete && homeScore! > awayScore!;
  const awayWins = scoresComplete && awayScore! > homeScore!;

  const homeNameCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : 'font-medium';
  const awayNameCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : 'font-medium';
  const homeScoreCls = homeWins ? 'font-bold text-foreground' : awayWins ? 'text-muted-foreground' : '';
  const awayScoreCls = awayWins ? 'font-bold text-foreground' : homeWins ? 'text-muted-foreground' : '';

  return { scoresComplete, homeWins, awayWins, homeNameCls, awayNameCls, homeScoreCls, awayScoreCls };
}

describe('CupBracketSection MatchCard winner/loser logic', () => {
  it('home win: home gets bold, away gets muted', () => {
    const result = getMatchStyling(3, 1);
    expect(result.scoresComplete).toBe(true);
    expect(result.homeWins).toBe(true);
    expect(result.awayWins).toBe(false);
    expect(result.homeNameCls).toBe('font-bold text-foreground');
    expect(result.awayNameCls).toBe('text-muted-foreground');
    expect(result.homeScoreCls).toBe('font-bold text-foreground');
    expect(result.awayScoreCls).toBe('text-muted-foreground');
  });

  it('away win: away gets bold, home gets muted', () => {
    const result = getMatchStyling(0, 2);
    expect(result.homeWins).toBe(false);
    expect(result.awayWins).toBe(true);
    expect(result.homeNameCls).toBe('text-muted-foreground');
    expect(result.awayNameCls).toBe('font-bold text-foreground');
  });

  it('draw: both get neutral font-medium', () => {
    const result = getMatchStyling(1, 1);
    expect(result.homeWins).toBe(false);
    expect(result.awayWins).toBe(false);
    expect(result.homeNameCls).toBe('font-medium');
    expect(result.awayNameCls).toBe('font-medium');
    expect(result.homeScoreCls).toBe('');
    expect(result.awayScoreCls).toBe('');
  });

  it('incomplete (null scores): neutral styling', () => {
    const result = getMatchStyling(null, null);
    expect(result.scoresComplete).toBe(false);
    expect(result.homeNameCls).toBe('font-medium');
    expect(result.awayNameCls).toBe('font-medium');
  });

  it('partially incomplete (one null): neutral styling', () => {
    const result = getMatchStyling(2, null);
    expect(result.scoresComplete).toBe(false);
    expect(result.homeWins).toBe(false);
    expect(result.awayWins).toBe(false);
  });
});
