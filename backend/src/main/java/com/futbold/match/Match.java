package com.futbold.match;

import com.futbold.tournament.Tournament;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "matches")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Match {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tournament_id", nullable = false)
    private Tournament tournament;

    @Column(name = "match_date", nullable = false)
    private LocalDate matchDate;

    @Column(nullable = false)
    private String opponent;

    private String venue;

    @Column(name = "home_away")
    @Enumerated(EnumType.STRING)
    private HomeAway homeAway;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private MatchStatus status = MatchStatus.SCHEDULED;

    @Column(name = "goals_for")
    private Integer goalsFor;

    @Column(name = "goals_against")
    private Integer goalsAgainst;

    @Column(name = "penalty_for")
    private Integer penaltyFor;

    @Column(name = "penalty_against")
    private Integer penaltyAgainst;

    @Column(name = "round")
    @Enumerated(EnumType.STRING)
    private CupRound round;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
