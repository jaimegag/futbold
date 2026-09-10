package com.futbold.tournament;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface TournamentRepository extends JpaRepository<Tournament, Long> {
    List<Tournament> findAllByOrderByCreatedAtDesc();
    Optional<Tournament> findByActiveTrue();

    // D-10: a season exists because a tournament exists, not because a CSV was imported.
    @Query("SELECT DISTINCT t.season FROM Tournament t WHERE t.season IS NOT NULL ORDER BY t.season DESC")
    List<String> findDistinctSeasons();
}
