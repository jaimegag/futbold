package com.futbold.match;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MatchSquadId implements Serializable {

    @Column(name = "match_id")
    private Long matchId;

    @Column(name = "player_id")
    private Long playerId;
}
