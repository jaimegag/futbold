package com.futbold.player;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class PositionTest {

    /**
     * The canonical 16-code position vocabulary (D-96-07 ordering). This list MUST be
     * byte-for-byte identical to the canonical vocabulary asserted by the frontend
     * vitest drift guard (70-02) so the two guards can never disagree.
     */
    private static final List<String> EXPECTED = List.of(
        "GK", "CB", "LCB", "RCB", "LB", "RB", "LW", "RW", "CDM", "CM", "LCM", "CAM", "RCM", "LM", "RM", "ST"
    );

    @Test
    void positionValues_matchCanonicalSixteenCodeVocabulary() {
        List<String> actual = Arrays.stream(Position.values()).map(Enum::name).toList();
        assertThat(actual).isEqualTo(EXPECTED);
    }

    @Test
    void positionValues_includeWingerCodes() {
        assertThat(Position.values()).contains(Position.LW, Position.RW);
    }

    @Test
    void positionValues_includeAdvancedMidfieldCodes() {
        assertThat(Position.values()).contains(Position.LCM, Position.RCM);
    }
}
