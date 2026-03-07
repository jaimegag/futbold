package com.futbold.tournament;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "team_standings",
        uniqueConstraints = @UniqueConstraint(columnNames = {"tournament_id", "team_name"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TeamStanding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournament tournament;

    @Column(name = "team_name", nullable = false)
    private String teamName;

    @Column(nullable = false)
    @Builder.Default
    private int played = 0;

    @Column(nullable = false)
    @Builder.Default
    private int won = 0;

    @Column(nullable = false)
    @Builder.Default
    private int drawn = 0;

    @Column(nullable = false)
    @Builder.Default
    private int lost = 0;

    @Column(name = "goals_for", nullable = false)
    @Builder.Default
    private int goalsFor = 0;

    @Column(name = "goals_against", nullable = false)
    @Builder.Default
    private int goalsAgainst = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
