package com.futbold.tournament;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TeamStandingRepository extends JpaRepository<TeamStanding, Long> {
    List<TeamStanding> findByTournamentId(Long tournamentId);
    void deleteByTournamentIdAndTeamName(Long tournamentId, String teamName);
}
