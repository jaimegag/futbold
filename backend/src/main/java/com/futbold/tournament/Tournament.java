package com.futbold.tournament;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "tournaments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Tournament {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TournamentFormat format;

    @Column(length = 50)
    private String season;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "game_duration")
    private Integer gameDuration;

    @Column(name = "squad_size")
    private Integer squadSize;

    // Named `active`, not `isActive` — mirrors Player.active exactly and makes Lombok
    // generate the unambiguous isActive()/setActive(boolean) accessor pair instead of a
    // field whose accessor names collide with Jackson's boolean-bean naming rule (D-05).
    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
