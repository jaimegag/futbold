---
plan: "03-06"
phase: "03-stats-standings"
status: complete
---

## Summary

Built standings and bracket frontend components and integrated into TournamentDetailPage.

## What was built

- `frontend/src/types/tournament.ts` — StandingsRow, StandingsResponse, BracketMatch, BracketRound, BracketResponse, CreateExternalMatchRequest types
- `frontend/src/api/tournaments.ts` — getStandings, addStanding, updateStanding, deleteStanding, getBracket, createExternalMatch, deleteExternalMatch
- `frontend/src/features/tournament/LeagueStandingsTable.tsx` — inline-editable opponent rows, our-team highlighted (read-only), position numbers, confirm() on delete
- `frontend/src/features/tournament/CupBracketSection.tsx` — round-by-round bracket, OUR_MATCH highlighted, external match add/delete
- `frontend/src/features/tournament/TournamentDetailPage.tsx` — League Standings (LEAGUE only), Cup Bracket (CUP only)

## Limitations

- Round field on our team's matches must be set from MatchDetailPage (not implemented in this phase)

## Self-Check: PASSED

- TypeScript compiles clean; confirm() used for all deletes per CLAUDE.md

## Checkpoint

Human verification required before marking phase complete — see plan checkpoint instructions.
