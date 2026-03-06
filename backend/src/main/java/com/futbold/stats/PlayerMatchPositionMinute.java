package com.futbold.stats;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "player_match_position_minutes")
@IdClass(PlayerMatchPositionMinuteId.class)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PlayerMatchPositionMinute {

    @Id
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stat_id", nullable = false)
    private PlayerMatchStat stat;

    @Id
    @Column(nullable = false)
    private String position;

    @Column(nullable = false)
    @Builder.Default
    private int minutes = 0;
}
