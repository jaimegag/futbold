---
created: 2026-10-12T19:24:39.118Z
title: Refuse a 9v9 CSV imported into a non-9v9 tournament
area: api
severity: minor
resolves_phase: 120
files:
  - backend/src/main/java/com/futbold/csvimport/CsvImportService.java:262
  - backend/src/main/java/com/futbold/csvimport/PositionLabelTranslator.java
  - frontend/src/features/import/ImportDialog.tsx:65
---

## Problem

On 2026-10-10 a 9v9 1-3-2-3 SubTime export (`EDPFallCup2026-PrincetonSAPSAMonmouthWhite.csv`,
columns `GK,LB,CB,RB,LM,RM,LF,CF,RF`, nine starters) was imported in create mode into a **7v7**
tournament by mistake. Nothing stopped it:

- The Formation picker only renders for 9v9 tournaments (`showFormation`, `ImportDialog.tsx:65`),
  so its absence was the only hint — easy to miss. The "7v7 tournament" format note does show
  under the Tournament dropdown.
- `rejectColumnsOfTheOtherFormation` (`CsvImportService.java:262`) returns early unless
  `squadSize == 9`, so no signature check runs for 7v7/11v11.
- The 7v7 mapping in `PositionLabelTranslator` then silently stored LF/RF as LCM/RCM, LB/RB as
  LCB/RCB, CF as ST — a whole match of wrong roles in prod, recovered by deleting the match and
  re-importing into the 9v9 tournament.

## Solution

At confirm, before the first write (alongside `rejectColumnsOfTheOtherFormation`), refuse with a
400 a non-9v9 import whose CSV carries a 9v9-only signature — e.g. non-zero minutes in both the
CB and CF columns, or nine starters. The message names the tournament's format and tells the
manager to pick the 9v9 tournament. Fail loud: a false reject beats silently storing wrong roles.

Pick the signature against real 7v7 exports first (check which columns a 7v7 SubTime export
carries) so a genuine 7v7 game is never refused. Accident-class guard per CLAUDE.md calibration:
one backend check plus a unit test; no frontend change needed.
