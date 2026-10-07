package com.futbold.csvimport;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * The D-116-02 label x format table, cell by cell, extended by D-117-04's formation column and
 * D-117-07's CF-to-ST rule, plus D-116-07's null-as-7 rule. Plain JUnit 5 params — no Spring, no
 * Mockito.
 */
class PositionLabelTranslatorTest {

    @ParameterizedTest(name = "{0} at {1}v{1} -> {2}")
    @CsvSource({
            "LF, 7,  LCM",
            "LF, 9,  LCM",
            "LF, 11, LCM",
            "RF, 7,  RCM",
            "RF, 9,  RCM",
            "RF, 11, RCM",
            "LB, 7,  LCB",
            "LB, 9,  LCB",
            "LB, 11, LB",
            "RB, 7,  RCB",
            "RB, 9,  RCB",
            "RB, 11, RB",
            "CM, 7,  CM",
            "CM, 9,  CDM",
            "CM, 11, CM"
    })
    void translate_followsTheD11602Table(String label, int squadSize, String expected) {
        assertThat(PositionLabelTranslator.translate(label, squadSize, null)).isEqualTo(expected);
    }

    @ParameterizedTest(name = "{0} passes through at {1}v{1}")
    @CsvSource({
            "GK, 7", "GK, 9", "GK, 11",
            "LM, 7", "LM, 9", "LM, 11",
            "RM, 7", "RM, 9", "RM, 11",
            "ST, 7", "ST, 9", "ST, 11",
            "LCB, 7", "LCB, 9", "LCB, 11",
            "RCB, 7", "RCB, 9", "RCB, 11",
            "CDM, 7", "CDM, 9", "CDM, 11",
            "LCM, 7", "LCM, 9", "LCM, 11",
            "XYZ, 7", "XYZ, 9", "XYZ, 11"
    })
    void translate_passesEveryOtherLabelThroughVerbatim(String label, int squadSize) {
        assertThat(PositionLabelTranslator.translate(label, squadSize, null)).isEqualTo(label);
    }

    @Test
    void effectiveSquadSize_treatsNullAsSevenAndPassesOthersThrough() {
        assertThat(PositionLabelTranslator.effectiveSquadSize(null)).isEqualTo(7);
        assertThat(PositionLabelTranslator.effectiveSquadSize(9)).isEqualTo(9);
        assertThat(PositionLabelTranslator.effectiveSquadSize(11)).isEqualTo(11);
    }

    // ── D-117-04: the formation column (9v9 only) ───────────────────────────────────────────

    @ParameterizedTest(name = "{0} at 9v9 1-3-2-3 -> {1}")
    @CsvSource({
            "LF,  LW",
            "RF,  RW",
            "LB,  LB",
            "RB,  RB",
            "CM,  CM",
            "LM,  CM",
            "RM,  CM",
            "CF,  ST",
            "GK,  GK",
            "CB,  CB",
            "ST,  ST",
            "LCB, LCB",
            "XYZ, XYZ"
    })
    void translate_followsTheD11704Table_under1323(String label, String expected) {
        assertThat(PositionLabelTranslator.translate(label, 9, "1-3-2-3")).isEqualTo(expected);
    }

    @ParameterizedTest(name = "CF at squadSize {0}, formation {1} -> ST")
    @CsvSource({
            "7,  ",
            "9,  ",
            "9,  1-2-1-2-2-1",
            "9,  1-3-2-3",
            "11, "
    })
    void translate_mapsCfToStInEveryFormat(int squadSize, String formation) {
        assertThat(PositionLabelTranslator.translate("CF", squadSize, formation)).isEqualTo("ST");
    }

    @ParameterizedTest(name = "{0} at 9v9 1-2-1-2-2-1 -> {1}")
    @CsvSource({
            "LF, LCM",
            "RF, RCM",
            "LB, LCB",
            "RB, RCB",
            "CM, CDM",
            "LM, LM",
            "RM, RM"
    })
    void translate_defaultFormationIsPhase116NineVNine(String label, String expected) {
        assertThat(PositionLabelTranslator.translate(label, 9, "1-2-1-2-2-1")).isEqualTo(expected);
    }

    @ParameterizedTest(name = "{0} at {1}v{1} with formation 1-3-2-3 -> {2}")
    @CsvSource({
            "LF, 7,  LCM",
            "LB, 11, LB",
            "LM, 7,  LM",
            "LM, 11, LM",
            "CM, 7,  CM"
    })
    void translate_ignoresTheFormationOutsideNineVNine(String label, int squadSize, String expected) {
        assertThat(PositionLabelTranslator.translate(label, squadSize, "1-3-2-3")).isEqualTo(expected);
    }
}
