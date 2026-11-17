package com.futbold.stats;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlayerMatchStatRepository extends JpaRepository<PlayerMatchStat, Long> {

    Optional<PlayerMatchStat> findByMatchIdAndPlayerId(Long matchId, Long playerId);

    List<PlayerMatchStat> findByMatchId(Long matchId);

    void deleteByMatchIdAndPlayerId(Long matchId, Long playerId);

    /**
     * Aggregate stats per player. Pass null for a param to apply no filter on that dimension.
     * Empty list must NOT be passed — callers convert empty list to null in the service layer.
     */
    @Query("""
            SELECT pms.player.id,
                   pms.player.name,
                   COUNT(pms.id),
                   COALESCE(SUM(pms.goals), 0),
                   COALESCE(SUM(pms.assists), 0),
                   COALESCE(SUM(pms.minutesPlayed), 0)
            FROM PlayerMatchStat pms
            JOIN pms.match m
            JOIN m.tournament t
            WHERE (:tournamentIds IS NULL OR m.tournament.id IN :tournamentIds)
              AND (:seasons IS NULL OR t.season IN :seasons)
            GROUP BY pms.player.id, pms.player.name
            ORDER BY COALESCE(SUM(pms.goals), 0) DESC, pms.player.name ASC
            """)
    List<Object[]> findAggregateStats(
            @Param("tournamentIds") List<Long> tournamentIds,
            @Param("seasons") List<String> seasons);

    /**
     * Per-player per-tournament appearance counts and game durations.
     * Returns [playerId, tournamentId, gameDuration, appsCount].
     * Used by StatsService to build per-player weighted %Min denominators.
     * Pass null for a param to apply no filter on that dimension.
     */
    @Query("""
            SELECT pms.player.id,
                   m.tournament.id,
                   m.tournament.gameDuration,
                   COUNT(DISTINCT pms.id)
            FROM PlayerMatchStat pms
            JOIN pms.match m
            JOIN m.tournament t
            WHERE (:tournamentIds IS NULL OR m.tournament.id IN :tournamentIds)
              AND (:seasons IS NULL OR t.season IN :seasons)
            GROUP BY pms.player.id, m.tournament.id, m.tournament.gameDuration
            """)
    List<Object[]> findPlayerTournamentApps(
            @Param("tournamentIds") List<Long> tournamentIds,
            @Param("seasons") List<String> seasons);

    /**
     * Position breakdown per player. Pass null for a param to apply no filter.
     * Empty list must NOT be passed — callers convert empty list to null in the service layer.
     */
    @Query("""
            SELECT pmpm.stat.player.id,
                   pmpm.stat.player.name,
                   pmpm.position,
                   SUM(pmpm.minutes)
            FROM PlayerMatchPositionMinute pmpm
            JOIN pmpm.stat pms
            JOIN pms.match m
            JOIN m.tournament t
            WHERE (:tournamentIds IS NULL OR m.tournament.id IN :tournamentIds)
              AND (:seasons IS NULL OR t.season IN :seasons)
            GROUP BY pmpm.stat.player.id, pmpm.stat.player.name, pmpm.position
            ORDER BY pmpm.stat.player.name ASC, SUM(pmpm.minutes) DESC
            """)
    List<Object[]> findPositionBreakdown(
            @Param("tournamentIds") List<Long> tournamentIds,
            @Param("seasons") List<String> seasons);

    @Query("""
            SELECT pms FROM PlayerMatchStat pms
            JOIN FETCH pms.match m
            JOIN FETCH m.tournament t
            LEFT JOIN FETCH pms.positionMinutes
            WHERE pms.player.id = :playerId
            ORDER BY m.matchDate DESC
            """)
    List<PlayerMatchStat> findByPlayerIdWithMatch(@Param("playerId") Long playerId);

    @Query("""
            SELECT pms FROM PlayerMatchStat pms
            JOIN FETCH pms.match m
            JOIN FETCH m.tournament t
            LEFT JOIN FETCH pms.positionMinutes
            WHERE pms.player.id = :playerId
              AND (:tournamentId IS NULL OR m.tournament.id = :tournamentId)
              AND (:season IS NULL OR t.season = :season)
            ORDER BY m.matchDate DESC
            """)
    List<PlayerMatchStat> findByPlayerIdWithMatchFiltered(
            @Param("playerId") Long playerId,
            @Param("tournamentId") Long tournamentId,
            @Param("season") String season);

    /**
     * Multi-value variant of findByPlayerIdWithMatchFiltered.
     * Pass null (not empty list) for a param to skip that filter dimension.
     * Empty list must NOT be passed — callers convert empty list to null in the service layer.
     */
    @Query("""
            SELECT pms FROM PlayerMatchStat pms
            JOIN FETCH pms.match m
            JOIN FETCH m.tournament t
            LEFT JOIN FETCH pms.positionMinutes
            WHERE pms.player.id = :playerId
              AND (:tournamentIds IS NULL OR m.tournament.id IN :tournamentIds)
              AND (:seasons IS NULL OR t.season IN :seasons)
            ORDER BY m.matchDate DESC
            """)
    List<PlayerMatchStat> findByPlayerIdWithMatchFilteredMulti(
            @Param("playerId") Long playerId,
            @Param("tournamentIds") List<Long> tournamentIds,
            @Param("seasons") List<String> seasons);

    boolean existsByMatchIdAndSource(Long matchId, String source);

    // Names only, resolved in the query: reading the LAZY player outside a session threw (138-02).
    @Query("""
        SELECT p.name FROM PlayerMatchStat s JOIN s.player p
        WHERE s.match.id = :matchId AND s.source = :source
        ORDER BY p.name
        """)
    List<String> findPlayerNamesByMatchIdAndSource(
            @Param("matchId") Long matchId,
            @Param("source") String source);

    void deleteByMatchIdAndSource(Long matchId, String source);
}
