package com.futbold.stats;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlayerMatchStatRepository extends JpaRepository<PlayerMatchStat, Long> {

    Optional<PlayerMatchStat> findByMatchIdAndPlayerId(Long matchId, Long playerId);

    List<PlayerMatchStat> findByMatchId(Long matchId);

    void deleteByMatchIdAndPlayerId(Long matchId, Long playerId);
}
