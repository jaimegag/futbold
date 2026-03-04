package com.futbold.match;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MatchEventRepository extends JpaRepository<MatchEvent, Long> {

    @Query("SELECT e FROM MatchEvent e LEFT JOIN FETCH e.player LEFT JOIN FETCH e.assistPlayer LEFT JOIN FETCH e.playerOut WHERE e.match.id = :matchId ORDER BY e.minute ASC NULLS LAST, e.id ASC")
    List<MatchEvent> findByMatchIdOrderByMinute(@Param("matchId") Long matchId);

    void deleteByMatchId(Long matchId);
}
