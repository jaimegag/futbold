package com.futbold.match;

import com.futbold.player.Player;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "match_events")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MatchEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "match_id", nullable = false)
    private Match match;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id")
    private Player player; // nullable for own goals

    @Column(name = "event_type", nullable = false)
    @Enumerated(EnumType.STRING)
    private EventType eventType;

    @Column
    private Integer minute;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assist_player_id")
    private Player assistPlayer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_out_id")
    private Player playerOut;

    @Column(name = "is_own_goal", nullable = false)
    @Builder.Default
    private boolean ownGoal = false;

    @Column(nullable = false)
    @Builder.Default
    private String source = "MANUAL";

    @Column(name = "guest_player_name", length = 100)
    private String guestPlayerName;

    @Column(name = "assist_guest_name", length = 100)
    private String assistGuestName;

    @Column(name = "player_out_guest_name", length = 100)
    private String playerOutGuestName;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
