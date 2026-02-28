package com.futbold.player;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PlayerRepository extends JpaRepository<Player, Long> {

    // Returns ALL players for roster display (active and inactive — do NOT filter by active here)
    List<Player> findAllByOrderByJerseyNumberAsc();

    // Returns only active players for squad selection (Phase 2)
    List<Player> findByActiveTrueOrderByJerseyNumberAsc();

    Optional<Player> findByJerseyNumber(Integer jerseyNumber);
}
