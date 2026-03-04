package com.futbold.match;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MatchSquadRepository extends JpaRepository<MatchSquad, MatchSquadId> {

    @Query("SELECT ms FROM MatchSquad ms JOIN FETCH ms.player WHERE ms.match.id = :matchId")
    List<MatchSquad> findByMatchIdWithPlayers(@Param("matchId") Long matchId);

    void deleteByMatchId(Long matchId);
}
