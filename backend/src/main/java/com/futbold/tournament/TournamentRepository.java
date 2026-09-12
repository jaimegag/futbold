package com.futbold.tournament;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TournamentRepository extends JpaRepository<Tournament, Long> {
    List<Tournament> findAllByOrderByCreatedAtDesc();
    Optional<Tournament> findByActiveTrue();

    // D-10: a season exists because a tournament exists, not because a CSV was imported.
    @Query("SELECT DISTINCT t.season FROM Tournament t WHERE t.season IS NOT NULL ORDER BY t.season DESC")
    List<String> findDistinctSeasons();

    // 93-01 D-01/D-02/D-04: "played in" = a match_squads row exists for this player in a match
    // of the tournament (not a player_match_stats row). This REVERSES the global-list behaviour
    // PlayerViewController.getTournaments previously shipped (D-02 in the original phase-50 sense).
    // DISTINCT is load-bearing: a player on multiple squads within one tournament must yield one row.
    @Query("""
            SELECT DISTINCT t FROM Tournament t
            JOIN Match m ON m.tournament = t
            JOIN MatchSquad ms ON ms.match = m
            WHERE ms.player.id = :playerId
            ORDER BY t.createdAt DESC
            """)
    List<Tournament> findByPlayerSquadMembership(@Param("playerId") Long playerId);
}
