package com.futbold.player;

import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class PositionTest {

    /**
     * The canonical 16-code position vocabulary (D-99-01 ordering; supersedes D-96-07 — see
     * 96-CONTEXT.md; D-116-11 bands the forward line too, so the order ends LW, ST, RW). This list MUST be byte-for-byte identical to the canonical vocabulary asserted
     * by the frontend vitest drift guard (70-02) so the two guards can never disagree.
     */
    private static final List<String> EXPECTED = List.of(
        "GK", "LB", "LCB", "CB", "RCB", "RB", "CDM", "LM", "CM", "RM", "LCM", "CAM", "RCM", "LW", "ST", "RW"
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
