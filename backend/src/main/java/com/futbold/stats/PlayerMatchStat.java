package com.futbold.stats;

import com.futbold.match.Match;
import com.futbold.player.Player;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "player_match_stats",
    uniqueConstraints = @UniqueConstraint(columnNames = {"match_id", "player_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PlayerMatchStat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id", nullable = false)
    private Player player;

    @Column(nullable = false)
    @Builder.Default
    private int goals = 0;

    @Column(nullable = false)
    @Builder.Default
    private int assists = 0;

    @Column(name = "minutes_played", nullable = false)
    @Builder.Default
    private int minutesPlayed = 0;

    @Column(nullable = false)
    @Builder.Default
    private String source = "EVENT_DERIVED";

    @OneToMany(mappedBy = "stat", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<PlayerMatchPositionMinute> positionMinutes = new ArrayList<>();
}
