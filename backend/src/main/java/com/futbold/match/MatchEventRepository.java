package com.futbold.match;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface MatchEventRepository extends JpaRepository<MatchEvent, Long> {

    @Query("SELECT e FROM MatchEvent e LEFT JOIN FETCH e.player LEFT JOIN FETCH e.assistPlayer LEFT JOIN FETCH e.playerOut WHERE e.match.id = :matchId ORDER BY e.minute ASC NULLS LAST, e.id ASC")
    List<MatchEvent> findByMatchIdOrderByMinute(@Param("matchId") Long matchId);

    /** Events of several matches in one query; callers must not pass an empty collection. */
    @Query("SELECT e FROM MatchEvent e LEFT JOIN FETCH e.player LEFT JOIN FETCH e.assistPlayer LEFT JOIN FETCH e.playerOut WHERE e.match.id IN :matchIds ORDER BY e.minute ASC NULLS LAST, e.id ASC")
    List<MatchEvent> findByMatchIdInOrderByMinute(@Param("matchIds") Collection<Long> matchIds);

    void deleteByMatchId(Long matchId);

    @Query("SELECT e.player.id, COUNT(e) FROM MatchEvent e WHERE e.match.id = :matchId AND e.eventType = 'GOAL' AND e.ownGoal = false AND e.player IS NOT NULL GROUP BY e.player.id")
    List<Object[]> countGoalsByPlayer(@Param("matchId") Long matchId);

    @Query("SELECT e.assistPlayer.id, COUNT(e) FROM MatchEvent e WHERE e.match.id = :matchId AND e.eventType = 'GOAL' AND e.assistPlayer IS NOT NULL GROUP BY e.assistPlayer.id")
    List<Object[]> countAssistsByPlayer(@Param("matchId") Long matchId);

    void deleteByMatchIdAndSource(Long matchId, String source);

    List<MatchEvent> findByMatchIdAndSource(Long matchId, String source);
}
