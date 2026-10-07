package com.futbold.csvimport;

import java.util.Set;

/**
 * The one format- and formation-aware translation from a SubTime position label to the app's
 * position code.
 *
 * <p>D-116-01: translation runs at confirm, not parse, because create mode parses the CSV before a
 * tournament is chosen — the format is only known once the match's tournament is resolved. This
 * supersedes D-96-03 (parse-time translation).
 *
 * <p>D-116-02: this is the single translation site. D-117-04: the table, with no other entry:
 *
 * <pre>
 * label     7v7       9v9 1-2-1-2-2-1   9v9 1-3-2-3   11v11 (and any other size)
 * LF / RF   LCM / RCM LCM / RCM         LW / RW       LCM / RCM
 * LB / RB   LCB / RCB LCB / RCB         LB / RB       LB / RB
 * CM        CM        CDM               CM            CM
 * LM / RM   verbatim  verbatim          CM (both)     verbatim
 * CF        ST        ST                ST            ST
 * anything else: verbatim (D-96-08)
 * </pre>
 *
 * <p>D-117-05: under 1-3-2-3 our LM/RM draw on the touchlines, so they are central midfielders (CM).
 * D-117-07: CF is ST in every format, so a stray CF never stores an off-vocabulary code. D-116-07: a
 * tournament with a NULL squad size is treated as 7, mirroring TournamentForm's {@code ?? 7} and
 * V13's backfill. The formation is consulted only for a 9v9 match; a NULL formation there means
 * 1-2-1-2-2-1, which is Phase 116's 9v9 map. Phase 117 built what D-116-08 forecast.
 *
 * <p>D-117-14: under 9v9, confirm refuses the other formation's columns before translating, so the
 * 1-2-1-2-2-1 CB/CF cells and the 1-3-2-3 CM/ST cells are reached only by this class's own unit
 * tests. A stray CF under 1-2-1-2-2-1 is now kept out by that 400, not by the CF -> ST mapping.
 */
final class PositionLabelTranslator {

    static final int DEFAULT_SQUAD_SIZE = 7;

    static final String FORMATION_1_2_1_2_2_1 = "1-2-1-2-2-1";
    static final String FORMATION_1_3_2_3 = "1-3-2-3";
    static final String DEFAULT_9V9_FORMATION = FORMATION_1_2_1_2_2_1;
    static final Set<String> KNOWN_9V9_FORMATIONS = Set.of(FORMATION_1_2_1_2_2_1, FORMATION_1_3_2_3);

    private PositionLabelTranslator() {
    }

    /** D-116-07: a NULL squad size is treated as 7. */
    static int effectiveSquadSize(Integer squadSize) {
        return squadSize != null ? squadSize : DEFAULT_SQUAD_SIZE;
    }

    /**
     * D-117-04: translate one SubTime label for the given squad size and, for 9v9, formation.
     * Unknown labels pass through. The formation is ignored unless the squad size is 9.
     */
    static String translate(String label, int squadSize, String formation) {
        boolean nineV1323 = squadSize == 9 && FORMATION_1_3_2_3.equals(formation);
        boolean smallSided = squadSize == 7 || squadSize == 9;
        return switch (label) {
            case "LF" -> nineV1323 ? "LW" : "LCM";
            case "RF" -> nineV1323 ? "RW" : "RCM";
            case "LB" -> smallSided && !nineV1323 ? "LCB" : label;
            case "RB" -> smallSided && !nineV1323 ? "RCB" : label;
            case "CM" -> squadSize == 9 && !nineV1323 ? "CDM" : label;
            case "LM", "RM" -> nineV1323 ? "CM" : label;
            case "CF" -> "ST";
            default -> label;
        };
    }
}
