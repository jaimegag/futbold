package com.futbold.match;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MatchRepository extends JpaRepository<Match, Long> {

    @Query("SELECT m FROM Match m JOIN FETCH m.tournament ORDER BY m.matchDate DESC")
    List<Match> findAllWithTournament();

    @Query("SELECT m FROM Match m JOIN FETCH m.tournament WHERE m.tournament.id = :tournamentId ORDER BY m.matchDate DESC")
    List<Match> findAllByTournamentIdWithTournament(@Param("tournamentId") Long tournamentId);

    @Query("SELECT m FROM Match m JOIN FETCH m.tournament WHERE m.id = :id")
    Optional<Match> findByIdWithTournament(@Param("id") Long id);

    List<Match> findByTournamentIdAndStatus(Long tournamentId, MatchStatus status);

    List<Match> findByTournamentIdAndRoundIsNotNull(Long tournamentId);

    /** D-117-14 / review IN-01: a non-9v9 match holds NULL, so clear one tournament's stored formations. */
    @Modifying
    @Query("UPDATE Match m SET m.formation = NULL WHERE m.tournament.id = :tournamentId AND m.formation IS NOT NULL")
    int clearFormationByTournamentId(@Param("tournamentId") Long tournamentId);
}
