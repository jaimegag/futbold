package com.futbold.tournament;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExternalMatchRepository extends JpaRepository<ExternalMatch, Long> {
    List<ExternalMatch> findByTournamentId(Long tournamentId);
}
