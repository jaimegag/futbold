package com.futbold.csvimport;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * The D-116-02 label x format table, cell by cell, plus D-116-07's null-as-7 rule. Plain JUnit 5
 * params — no Spring, no Mockito.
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
}
