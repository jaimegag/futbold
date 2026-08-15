package com.futbold.player;

import com.futbold.stats.PlayerMatchStat;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Locks Lombok's {@code @Builder} into honouring {@link Player}'s field initializers
 * instead of silently discarding them (BACK-03). Per D-03 this asserts exactly three
 * non-vacuous properties — {@code Player.active}, {@code Player.positions}, and
 * {@code PlayerMatchStat.positionMinutes} — plus an explicit-override guard. The other
 * four {@code @Builder} entities (MatchEvent, TeamStanding, PlayerMatchPositionMinute)
 * are deliberately excluded: their initializers equal Java's primitive defaults, so an
 * assertion there would pass identically with or without {@code @Builder.Default}.
 */
class PlayerBuilderDefaultsTest {

    @Test
    void playerBuilder_defaultsActiveToTrue() {
        Player player = Player.builder().build();

        assertThat(player.isActive())
            .as("Player.active should default to true, matching the field initializer")
            .isTrue();
    }

    @Test
    void playerBuilder_defaultsPositionsToNonNullEmptySet() {
        Player player = Player.builder().build();

        assertThat(player.getPositions())
            .as("Player.positions should never be null")
            .isNotNull();
        assertThat(player.getPositions())
            .as("Player.positions should default to an empty set, matching the field initializer")
            .isEmpty();
    }

    @Test
    void playerMatchStatBuilder_defaultsPositionMinutesToNonNullEmptyList() {
        PlayerMatchStat stat = PlayerMatchStat.builder().build();

        assertThat(stat.getPositionMinutes())
            .as("PlayerMatchStat.positionMinutes should never be null")
            .isNotNull();
        assertThat(stat.getPositionMinutes())
            .as("PlayerMatchStat.positionMinutes should default to an empty list — audited already "
                + "correct (D-04), regression coverage only")
            .isEmpty();
    }

    @Test
    void playerBuilder_explicitValuesOverrideDefaults() {
        Player inactivePlayer = Player.builder().active(false).build();
        assertThat(inactivePlayer.isActive())
            .as("An explicit active(false) must still beat the @Builder.Default")
            .isFalse();

        Player goalkeeper = Player.builder().positions(Set.of(Position.GK)).build();
        assertThat(goalkeeper.getPositions())
            .as("An explicit positions set must still beat the @Builder.Default, order-independently")
            .containsExactlyInAnyOrder(Position.GK);
    }
}
