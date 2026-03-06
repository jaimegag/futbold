package com.futbold.stats;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PlayerMatchPositionMinuteRepository extends JpaRepository<PlayerMatchPositionMinute, PlayerMatchPositionMinuteId> {

    List<PlayerMatchPositionMinute> findByStatId(Long statId);

    void deleteByStatId(Long statId);
}
