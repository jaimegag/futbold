import { queryKeys } from './queryKeys';

describe('queryKeys', () => {
  describe('players', () => {
    it('all matches ["players"]', () => {
      expect(queryKeys.players.all).toEqual(['players']);
    });

    it('detail(id) matches ["player", id]', () => {
      expect(queryKeys.players.detail(7)).toEqual(['player', 7]);
    });

    it('detailStats(playerId) matches ["player-detail", "stats", playerId]', () => {
      expect(queryKeys.players.detailStats(3)).toEqual(['player-detail', 'stats', 3]);
    });

    it('detailMatches(playerId) matches ["player-detail", "matches", playerId]', () => {
      expect(queryKeys.players.detailMatches(3)).toEqual(['player-detail', 'matches', 3]);
    });

    it('viewStats(token) matches ["player-view", "stats", token]', () => {
      expect(queryKeys.players.viewStats('tok')).toEqual(['player-view', 'stats', 'tok']);
    });

    it('viewMatches(token) matches ["player-view", "matches", token]', () => {
      expect(queryKeys.players.viewMatches('tok')).toEqual(['player-view', 'matches', 'tok']);
    });

    it('viewSeasons(token) matches ["player-view", "seasons", token]', () => {
      expect(queryKeys.players.viewSeasons('tok')).toEqual(['player-view', 'seasons', 'tok']);
    });

    it('viewTournaments(token) matches ["player-view", "tournaments", token]', () => {
      expect(queryKeys.players.viewTournaments('tok')).toEqual([
        'player-view',
        'tournaments',
        'tok',
      ]);
    });

    it('viewTournamentsManager(playerId) matches ["player-view", "tournaments-manager", playerId]', () => {
      expect(queryKeys.players.viewTournamentsManager(9)).toEqual([
        'player-view',
        'tournaments-manager',
        9,
      ]);
    });

    it('viewTournamentsManager(id) is not equal to viewTournaments(token) for the same underlying value (98-03 WR-02, cache isolation)', () => {
      expect(queryKeys.players.viewTournamentsManager(9)).not.toEqual(
        queryKeys.players.viewTournaments('9')
      );
    });

    it('token(id) matches ["player-token", id]', () => {
      expect(queryKeys.players.token(9)).toEqual(['player-token', 9]);
    });

    describe('cardStats', () => {
      it('reproduces the PlayerTradingCard.test.tsx pinned shape for all-time (no spread)', () => {
        // Key shape: ['player-detail','card-stats', playerId, token ?? 'manager', activeTab]
        expect(queryKeys.players.cardStats(3, undefined, 'all-time', [], [])).toEqual([
          'player-detail',
          'card-stats',
          3,
          'manager',
          'all-time',
        ]);
      });

      it('by-tournament: spreads sorted tournamentIds, omits seasons entirely', () => {
        // tournamentIds/seasons are string[] at every real call site (PlayerTradingCard.tsx
        // selectedTournamentIds/selectedSeasons state) — '1' < '2' sorts identically to the
        // numeric example [2,1] -> [1,2] in the plan's behavior spec.
        expect(
          queryKeys.players.cardStats(3, 'tok', 'by-tournament', ['2', '1'], ['2025'])
        ).toEqual(['player-detail', 'card-stats', 3, 'tok', 'by-tournament', '1', '2']);
      });

      it('by-season: spreads sorted seasons, omits tournamentIds entirely', () => {
        expect(
          queryKeys.players.cardStats(5, undefined, 'by-season', [], ['2025', '2024'])
        ).toEqual(['player-detail', 'card-stats', 5, 'manager', 'by-season', '2024', '2025']);
      });
    });
  });

  describe('matches', () => {
    it('all matches ["matches"]', () => {
      expect(queryKeys.matches.all).toEqual(['matches']);
    });

    it('detail(id) matches ["match", id]', () => {
      expect(queryKeys.matches.detail(12)).toEqual(['match', 12]);
    });

    it('squad(matchId) matches ["squad", matchId]', () => {
      expect(queryKeys.matches.squad(12)).toEqual(['squad', 12]);
    });

    it('events(matchId) matches ["events", matchId]', () => {
      expect(queryKeys.matches.events(12)).toEqual(['events', 12]);
    });
  });

  describe('tournaments', () => {
    it('all matches ["tournaments"]', () => {
      expect(queryKeys.tournaments.all).toEqual(['tournaments']);
    });

    it('detail(id) matches ["tournament", id]', () => {
      expect(queryKeys.tournaments.detail(4)).toEqual(['tournament', 4]);
    });

    it('bracket(tournamentId) matches ["bracket", tournamentId]', () => {
      expect(queryKeys.tournaments.bracket(4)).toEqual(['bracket', 4]);
    });

    it('standings(tournamentId) matches ["standings", tournamentId]', () => {
      expect(queryKeys.tournaments.standings(4)).toEqual(['standings', 4]);
    });
  });

  describe('stats', () => {
    it('match(matchId) matches ["match-stats", matchId] (identical to old per-match stats key constant)', () => {
      expect(queryKeys.stats.match(12)).toEqual(['match-stats', 12]);
    });

    it('seasons() matches ["stats-seasons"]', () => {
      expect(queryKeys.stats.seasons()).toEqual(['stats-seasons']);
    });

    it('aggregate spreads BOTH lists sorted unconditionally', () => {
      expect(queryKeys.stats.aggregate('by-season', ['2', '1'], ['2025', '2024'])).toEqual([
        'aggregate-stats',
        'by-season',
        '1',
        '2',
        '2024',
        '2025',
      ]);
    });

    it('aggregate spreads both lists even for all-time (no tab-gating, unlike cardStats)', () => {
      expect(queryKeys.stats.aggregate('all-time', ['2', '1'], ['2025'])).toEqual([
        'aggregate-stats',
        'all-time',
        '1',
        '2',
        '2025',
      ]);
    });

    it('positionBreakdown spreads BOTH lists sorted unconditionally', () => {
      expect(
        queryKeys.stats.positionBreakdown('by-tournament', ['2', '1'], ['2025', '2024'])
      ).toEqual(['position-breakdown', 'by-tournament', '1', '2', '2024', '2025']);
    });

    it('playerBreakdown spreads both optional lists sorted, in order tournamentIds then seasons', () => {
      expect(queryKeys.stats.playerBreakdown(8, ['2', '1'], ['2025', '2024'])).toEqual([
        'player-stats',
        8,
        '1',
        '2',
        '2024',
        '2025',
      ]);
    });

    it('playerBreakdown omits undefined lists entirely (matches PlayerMatchBreakdownDialog optional props)', () => {
      expect(queryKeys.stats.playerBreakdown(8, undefined, undefined)).toEqual(['player-stats', 8]);
    });
  });

  describe('imports', () => {
    it('log() matches ["import-log"]', () => {
      expect(queryKeys.imports.log()).toEqual(['import-log']);
    });
  });
});
