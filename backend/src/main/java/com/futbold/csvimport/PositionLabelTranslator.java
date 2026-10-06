package com.futbold.csvimport;

/**
 * The one format-aware translation from a SubTime position label to the app's position code.
 *
 * <p>D-116-01: translation runs at confirm, not parse, because create mode parses the CSV before a
 * tournament is chosen — the format is only known once the match's tournament is resolved. This
 * supersedes D-96-03 (parse-time translation).
 *
 * <p>D-116-02: this table is the single translation site, with no other entry:
 *
 * <pre>
 * label        7v7       9v9       11v11 (and any other size)
 * LF / RF      LCM / RCM LCM / RCM LCM / RCM   (D-96-04 kept: every format)
 * LB / RB      LCB / RCB LCB / RCB LB / RB     (D-116-07: 11v11 excluded)
 * CM           CM        CDM       CM
 * anything else: verbatim (D-96-08)
 * </pre>
 *
 * <p>D-116-07: a tournament with a NULL squad size is treated as 7, mirroring TournamentForm's
 * {@code ?? 7} and V13's backfill.
 *
 * <p>D-116-08 (forward note, record only): the 9v9 column is the 1-2-1-2-2-1 role map. Phase 117
 * will key translation on formation (under 1-3-2-3, LB/RB stay LB/RB), and this map becomes its
 * default. Nothing for that is built here.
 */
final class PositionLabelTranslator {

    static final int DEFAULT_SQUAD_SIZE = 7;

    private PositionLabelTranslator() {
    }

    /** D-116-07: a NULL squad size is treated as 7. */
    static int effectiveSquadSize(Integer squadSize) {
        return squadSize != null ? squadSize : DEFAULT_SQUAD_SIZE;
    }

    /** D-116-02: translate one SubTime label for the given squad size. Unknown labels pass through. */
    static String translate(String label, int squadSize) {
        boolean smallSided = squadSize == 7 || squadSize == 9;
        return switch (label) {
            case "LF" -> "LCM";
            case "RF" -> "RCM";
            case "LB" -> smallSided ? "LCB" : label;
            case "RB" -> smallSided ? "RCB" : label;
            case "CM" -> squadSize == 9 ? "CDM" : label;
            default -> label;
        };
    }
}
