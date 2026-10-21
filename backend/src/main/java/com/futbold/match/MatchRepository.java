package com.futbold.match;

import org.springframework.data.jpa.repository.JpaRepository;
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

    boolean existsByTournamentId(Long tournamentId);

    List<Match> findByTournamentIdAndRoundIsNotNull(Long tournamentId);
}
