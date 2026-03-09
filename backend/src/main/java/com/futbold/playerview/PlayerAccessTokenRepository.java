package com.futbold.playerview;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PlayerAccessTokenRepository extends JpaRepository<PlayerAccessToken, Long> {

    Optional<PlayerAccessToken> findByToken(UUID token);

    void deleteByPlayerId(Long playerId);

    Optional<PlayerAccessToken> findByPlayerId(Long playerId);
}
