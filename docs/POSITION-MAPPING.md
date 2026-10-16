# SubTime Position Mapping

This page answers one question: when you import a SubTime match export, what position does the app
store for each position column in the CSV? The answer depends on the tournament's Squad Size and, for
9v9, on the Formation picked when importing. It covers 7v7 and 9v9 in both formations.

## How to read the tables

- "SubTime column" is the position column header in the export, listed in the export's own order.
- "Stored as" is the position code the app stores and shows.
- "refused (400)" means that if any player has minutes in that column, the import stops with an error
  message and nothing is saved.
- A cell with 0 minutes stores nothing.
- The format is the Squad Size of the tournament the match belongs to. A tournament with no Squad Size
  counts as 7v7.

## 7v7

A real 7v7 SubTime export has these columns.

| SubTime column | Stored as |
|---|---|
| GK | GK |
| LB | LCB |
| RB | RCB |
| LM | LM |
| CM | CM |
| RM | RM |
| ST | ST |
| LF / RF | refused (400) |

LCB and RCB are the left and right centre-backs.

## 9v9, formation 1-2-1-2-2-1

A real SubTime export of a game played in the 1-2-1-2-2-1 formation has these columns. This is the
formation shown on the import's Formation picker.

| SubTime column | Stored as |
|---|---|
| GK | GK |
| LB | LCB |
| RB | RCB |
| LM | LM |
| CM | CDM |
| RM | RM |
| LF | LCM |
| RF | RCM |
| ST | ST |
| CB / CF | refused (400) |

CDM is the defensive midfielder. LCM and RCM are the left and right centre midfielders.

## 9v9, formation 1-3-2-3

A real SubTime export of a game played in the 1-3-2-3 formation has these columns. This is the
formation shown on the import's Formation picker.

| SubTime column | Stored as |
|---|---|
| GK | GK |
| LB | LB |
| CB | CB |
| RB | RB |
| LM | CM |
| RM | CM |
| LF | LW |
| CF | ST |
| RF | RW |
| CM / ST | refused (400) |

LW and RW are the left and right wingers.

## 11v11

11v11 is not documented yet. Its table will be added once a real 11v11 SubTime export exists to check
it against.

## Source of truth

The tables were checked row by row against the code when this page was written (v5.10).

- `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java` — its `translate()` and
  the Javadoc table above it define the mapping (D-117-04). That table is where a change is made.
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — holds the refusals and the
  LM+RM merge.
- `backend/src/test/resources/csvimport/test-game.csv` — an anonymised real 7v7 export; the 7v7
  column list comes from it.
- `backend/src/test/resources/csvimport/test-game-9v9.csv` — an anonymised real 9v9 export in the
  1-2-1-2-2-1 formation.
- `backend/src/test/resources/csvimport/test-game-9v9-1323.csv` — an anonymised real 9v9 export in the
  1-3-2-3 formation.
