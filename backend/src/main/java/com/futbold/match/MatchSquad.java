package com.futbold.match;

import com.futbold.player.Player;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "match_squads")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MatchSquad {

    @EmbeddedId
    private MatchSquadId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("matchId")
    @JoinColumn(name = "match_id")
    private Match match;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("playerId")
    @JoinColumn(name = "player_id")
    private Player player;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private SquadRole role = SquadRole.STARTER;
}
