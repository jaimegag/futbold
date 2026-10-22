package com.futbold.player;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PlayerRepository extends JpaRepository<Player, Long> {

    // Returns ALL players for roster display (active and inactive — do NOT filter by active here)
    List<Player> findAllByOrderByJerseyNumberAsc();

    // Returns only active players for squad selection (Phase 2)
    List<Player> findByActiveTrueOrderByJerseyNumberAsc();

    Optional<Player> findByJerseyNumber(Integer jerseyNumber);

    /**
     * Latest match date per player among matches where he has a stats row with recorded minutes
     * (D-01: squad membership alone never counts; D-02: latest date wins whatever the tournament).
     * MAX skips nulls and matches.match_date is NOT NULL, so no extra predicate is needed.
     * Returns [playerId, LocalDate]; a player with no qualifying row is simply absent.
     */
    @Query("""
            SELECT pms.player.id, MAX(m.matchDate)
            FROM PlayerMatchStat pms
            JOIN pms.match m
            WHERE pms.minutesPlayed > 0
            GROUP BY pms.player.id
            """)
    List<Object[]> findLastAppearedDates();

    /**
     * Lowest non-null tournament season per player among matches whose squad includes him
     * (D-09/D-10). No match-status filter: any squad counts, SCHEDULED included. Plain string
     * order is chronological for the YYYY and YYYY-YY shapes the tournament form accepts.
     * Returns [playerId, String]; a player with no qualifying squad is simply absent (D-11).
     */
    @Query("""
            SELECT ms.player.id, MIN(t.season)
            FROM MatchSquad ms
            JOIN ms.match m
            JOIN m.tournament t
            WHERE t.season IS NOT NULL
            GROUP BY ms.player.id
            """)
    List<Object[]> findJoinedSeasons();

    /**
     * Per player, season and position, the summed position minutes (D-127-01, D-127-02, D-127-05).
     * Same join as the stats package's findPositionBreakdown, but grouped by tournament season so
     * tournaments sharing one season string merge. No WHERE clause: null-season groups come back so
     * the service can apply D-127-03/D-127-04, and no match-status filter is added (D-127-05).
     * Returns [playerId, season or null, position, Long minutes], ordered by player, season, minutes
     * descending, then position code (ties); a player with no position minutes is absent.
     * HAVING drops a group summing to 0, so a season holding only zero-minute rows is never a
     * player's last season (ROST-25 "recorded minutes"). Badges inside a chosen season are
     * unaffected, because deriveActualRoles drops a zero share anyway.
     */
    @Query("""
            SELECT pms.player.id, t.season, pmpm.position, SUM(pmpm.minutes)
            FROM PlayerMatchPositionMinute pmpm
            JOIN pmpm.stat pms
            JOIN pms.match m
            JOIN m.tournament t
            GROUP BY pms.player.id, t.season, pmpm.position
            HAVING SUM(pmpm.minutes) > 0
            ORDER BY pms.player.id, t.season, SUM(pmpm.minutes) DESC, pmpm.position
            """)
    List<Object[]> findSeasonPositionMinutes();
}
