package com.futbold.player;

import com.futbold.stats.PlayerMatchStat;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Locks Lombok's {@code @Builder} into honouring {@link Player}'s field initializers
 * instead of silently discarding them (BACK-03). Per D-03 this asserts exactly two
 * non-vacuous properties — {@code Player.active} and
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
    }
}
