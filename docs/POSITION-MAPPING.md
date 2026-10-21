# SubTime Position Mapping

This page answers one question: when you import a SubTime match export, what position does the app
store for each position column in the CSV? The answer depends on the tournament's Squad Size and, for
9v9, on the Formation picked when importing. It covers 7v7 and 9v9 in both formations.

## How to read the tables

- "SubTime column" is the position column header in the export, listed in the export's own order.
- "Stored as" is the position code the app stores and shows.
- "refused (400)" means that if any player has minutes in that column, the import stops with an error
  message and nothing is saved. See [When an import is refused](#when-an-import-is-refused).
- A cell with 0 minutes stores nothing.
- The format is the Squad Size of the tournament the match belongs to. A tournament with no Squad Size
  counts as 7v7.

## 7v7

A real 7v7 SubTime export has the columns below, in this order. The last row lists columns it never
has, which are refused.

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

A real SubTime export of a game played in the 1-2-1-2-2-1 formation has the columns below, in this
order. The last row lists columns it never has, which are refused. Pick this formation on the
import's Formation picker, where it is listed as "1-2-1-2-2-1 (default)".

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

A real SubTime export of a game played in the 1-3-2-3 formation has the columns below, in this order.
The last row lists columns it never has, which are refused. Pick this formation on the import's
Formation picker, where it is listed as "1-3-2-3".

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

Under 1-3-2-3, LB and RB are stored as LB and RB. This is the one exception to IMPT-15's rule that a
7v7 or 9v9 import stores LB as LCB and RB as RCB, which still holds in 7v7 and under 1-2-1-2-2-1.

## 11v11

11v11 is not documented yet. Its table will be added once a real 11v11 SubTime export exists to check
it against.

## Other rules

### LM and RM become one CM (1-3-2-3)

A player with minutes in both LM and RM gets one CM entry holding the two added together. It is the
only case where two columns are combined. Any other two columns that end up as the same stored
position for one player stop the import, and the message names both columns. See
[Two columns, one position](#two-columns-one-position).

### Columns not in a table are stored as written (7v7 and 9v9)

In the three scenarios above, a column missing from the table is stored exactly as SubTime wrote it.
For example, CB in a 7v7 match is stored as CB.
This page lists no 11v11 mappings yet (see [11v11](#11v11)).

One exception: CF is always stored as ST, so a CF column in a 7v7 match is stored as ST. Under
1-2-1-2-2-1 a CF column is refused instead (see its table).

### Which formation a 9v9 import uses

- The Formation picker appears only when the tournament is 9v9. 7v7 and 11v11 have no formation.
- It starts on the match's saved formation when you import into an existing match. Otherwise it starts
  on 1-2-1-2-2-1, shown as "1-2-1-2-2-1 (default)".
- The import uses whatever the picker shows. If no formation is sent, the app uses the match's saved
  formation, else 1-2-1-2-2-1.

## When an import is refused

A refusal stops the whole import and nothing is saved: no match is created, and an existing match is
left as it was. Only a column where some player has minutes triggers a refusal. A column of zeros does
not.

### Wrong formation (9v9 only)

The message names the column and both formations. For example:

`This CSV has minutes in its CB column, which only a 1-3-2-3 SubTime export has, but the formation is 1-2-1-2-2-1 — set the Formation picker to 1-3-2-3 and import again.`

`This CSV has minutes in its CM column, which only a 1-2-1-2-2-1 SubTime export has, but the formation is 1-3-2-3 — set the Formation picker to 1-2-1-2-2-1 and import again.`

- **Column named:** CB or CF in the first case, and CM or ST in the second.
- **Meaning:** the CSV came from a game played in the other formation, and the picker is on the wrong
  one.
- **Why it exists:** so a forgotten Formation picker cannot store a whole match under the wrong roles.
- **Fix:** set the picker to the formation the message names, and import again.

### 9v9 columns in a 7v7 tournament (7v7 only)

When the import creates a new match:

`This CSV has minutes in its LF column, which only a 9v9 SubTime export has, but the tournament is 7v7 — pick a 9v9 tournament and import again.`

When the import goes into an existing match:

`This CSV has minutes in its LF column, which only a 9v9 SubTime export has, but the match's tournament is 7v7 — import it into a 9v9 tournament's match instead.`

- **Column named:** LF or RF.
- **Meaning:** a 9v9 game was picked into a 7v7 tournament.
- **Why it exists:** so a 9v9 game is never stored under 7v7 roles.
- **Fix:** pick the 9v9 tournament the game belongs to. When importing into an existing match, pick a
  match in a 9v9 tournament. If the tournament really is 9v9 but its Squad Size shows 7, edit its
  Squad Size to 9 first. That works only while the tournament has no matches: once it has one,
  its Squad Size is fixed, and its matches must be deleted to change it.

### Two columns, one position

`Position labels <first column> and <second column> both map to <position> for <player> in this <format> — remove one column from the CSV and re-import.`

Here `<format>` names the match's format, for example `7v7 match` or
`9v9 match (formation 1-2-1-2-2-1)`. A 9v9 match always names its formation.

- **Meaning:** two columns of the same player would be stored as the same position. The only
  exception is the LM and RM merge under 1-3-2-3, described above.
- **Why it exists:** two real minute counts are never added together or dropped silently.
- **Fix:** a real export never triggers this. It comes from an edited or unusual CSV, for example one
  with both CF and ST columns in a 7v7 CSV. Remove one of the two columns and import again.

### 11v11

Only one refusal on this page applies to an 11v11 import: the two-columns-one-position refusal.
The wrong-formation refusal and the 7v7 refusal do not.

## Source of truth

The tables were checked row by row against the code when this page was written (v5.10).

- `backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java` — its `translate()` and
  the class Javadoc table define the mapping (D-117-04). A mapped row changes there; a refused row
  changes in `CsvImportService`'s two refusal sets.
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` — holds the refusals and the
  LM+RM merge. The LM+RM merge is D-117-06, the wrong-formation refusal is D-117-14, and the 7v7
  refusal is D-120-01 and D-120-03.
- The 11v11 section carries no table because of D-122-04.
- `backend/src/test/resources/csvimport/test-game.csv` — an anonymised real 7v7 export; the 7v7
  column list comes from it.
- `backend/src/test/resources/csvimport/test-game-9v9.csv` — an anonymised real 9v9 export in the
  1-2-1-2-2-1 formation.
- `backend/src/test/resources/csvimport/test-game-9v9-1323.csv` — an anonymised real 9v9 export in the
  1-3-2-3 formation.
