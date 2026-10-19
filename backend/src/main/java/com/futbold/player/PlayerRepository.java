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
}
