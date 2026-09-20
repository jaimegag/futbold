# Phase 97 — API Coverage Decision

No external API integration: the phase parses a locally-uploaded SubTime CSV file and renders the
resulting events, calling no external API, SDK or service.

## Why the detector may fire anyway

The phase scope is dense with the words *import*, *service* and *CSV*, and it touches classes named
`CsvImportService` and `CsvImportDto`. Those are internal Spring components in
`com.futbold.csvimport`, not clients of a third-party API. SubTime is the *origin* of the file the
operator exports by hand and uploads; this project holds no SubTime credential, calls no SubTime
endpoint, and has no SubTime SDK in `backend/pom.xml`.

No capability surface exists to enumerate, so a matrix would have to invent rows for capabilities
that do not exist. Per the checkpoint's own instruction, this reasoned declaration is written in
place of a fabricated matrix.

## What the phase actually touches

| Surface | Kind |
|---|---|
| `backend/src/main/java/com/futbold/csvimport/CsvParser.java` | internal pure parser, no Spring context, no network |
| `backend/src/test/resources/csvimport/test-game-9v9.csv` | committed test fixture, read from the classpath |
| `frontend/src/features/match/MatchEventTimeline.tsx` | internal read-only React component |
| `frontend/src/features/match/MatchEventTable.tsx` | internal manager-only edit grid |

No package is installed this phase — `lucide-react@0.575.0` is an existing dependency and already
ships the `ArrowDown` icon.
