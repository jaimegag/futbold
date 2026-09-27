---
schema_version: 1
open_count: 0
waived_count: 1
fixed_count: 3
total_count: 4
last_updated: 2026-09-27T04:26:04.065Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 89 | deviation | CLAUDE.md |  | Task 1's verify gate 'grep -c "Do not trust" CLAUDE.md' == 0 is overly broad: it false-positives against an unrelated pre-existing sentence at line ~188 ('Do not trust that message') in the Phase Completion section, unrelated to the D-08 self-discipline paragraph the gate was meant to check. Semantic intent verified independently instead (zero occurrences of the literal D-08 paragraph text). | waived | No live target exists: the 'grep -c "Do not trust" CLAUDE.md' gate was a one-time verify step inside Phase 89's already-executed plan, and that grep appears in no script, workflow or guard at HEAD (only at CLAUDE.md:306, an unrelated legitimate sentence, and in archived planning docs). The D-08 self-discipline check it was meant to guard was itself deleted in D-89-19 as name-shaped rather than property-shaped, so the thing it protected no longer exists either. Semantic intent was verified independently at the time. Waived rather than marked fixed, because no work was done - there is nothing left to fix. Operator decision 2026-09-19 during the v5.1 milestone audit. | 2026-09-02T23:52:53.490Z | 2026-09-20T03:25:48.525Z |
| 2 | 97 | unrun-verify | frontend/src/features/match/MatchEventTimeline.tsx |  | UC-3/UC-4/D-97-04 real-browser human-check for OUT-only substitution rendering (wrap behavior, guest-name styling, full-prominence/no-dimming) deferred to end-of-phase UAT per developer decision at 97-01's tracer feedback gate | fixed |  | 2026-09-17T14:12:25.338Z | 2026-09-18T02:41:07.883Z |
| 3 | 98 | deviation | frontend/src/features/match/useMatchMutations.ts |  | 98-03 WR-01 fix invalidates viewTournamentsManager(playerId) only for players PRESENT in a saved squad; a player REMOVED from a squad is absent from the array so their By Tournament list is not invalidated and may list a stale tournament until the 60s staleTime expires. Named residual, not chased, per plan (proportionality). The token-side viewTournaments(token) key has the same inherited gap and is keyed by a token the mutation does not have. | fixed |  | 2026-09-19T05:09:37.874Z | 2026-09-20T03:19:01.209Z |
| 4 | 109 | unrun-verify | frontend/src/features/player-detail/PlayerPitchView.tsx |  | D-15 real-browser pass (VIEW-12 adjacency, 357px footprint, 360/390/desktop legibility, no horizontal scroll) queued for end-of-phase UAT — jsdom cannot observe layout (109-02 Task 2) | fixed |  | 2026-09-27T03:49:58.986Z | 2026-09-27T04:26:04.065Z |

````json
[
  {
    "id": 1,
    "kind": "deviation",
    "phase": "89",
    "file": "CLAUDE.md",
    "line": null,
    "description": "Task 1's verify gate 'grep -c \"Do not trust\" CLAUDE.md' == 0 is overly broad: it false-positives against an unrelated pre-existing sentence at line ~188 ('Do not trust that message') in the Phase Completion section, unrelated to the D-08 self-discipline paragraph the gate was meant to check. Semantic intent verified independently instead (zero occurrences of the literal D-08 paragraph text).",
    "status": "waived",
    "reason": "No live target exists: the 'grep -c \"Do not trust\" CLAUDE.md' gate was a one-time verify step inside Phase 89's already-executed plan, and that grep appears in no script, workflow or guard at HEAD (only at CLAUDE.md:306, an unrelated legitimate sentence, and in archived planning docs). The D-08 self-discipline check it was meant to guard was itself deleted in D-89-19 as name-shaped rather than property-shaped, so the thing it protected no longer exists either. Semantic intent was verified independently at the time. Waived rather than marked fixed, because no work was done - there is nothing left to fix. Operator decision 2026-09-19 during the v5.1 milestone audit.",
    "recorded_at": "2026-09-02T23:52:53.490Z",
    "resolved_at": "2026-09-20T03:25:48.525Z"
  },
  {
    "id": 2,
    "kind": "unrun-verify",
    "phase": "97",
    "file": "frontend/src/features/match/MatchEventTimeline.tsx",
    "line": null,
    "description": "UC-3/UC-4/D-97-04 real-browser human-check for OUT-only substitution rendering (wrap behavior, guest-name styling, full-prominence/no-dimming) deferred to end-of-phase UAT per developer decision at 97-01's tracer feedback gate",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-17T14:12:25.338Z",
    "resolved_at": "2026-09-18T02:41:07.883Z",
    "milestone": "v5.1"
  },
  {
    "id": 3,
    "kind": "deviation",
    "phase": "98",
    "file": "frontend/src/features/match/useMatchMutations.ts",
    "line": null,
    "description": "98-03 WR-01 fix invalidates viewTournamentsManager(playerId) only for players PRESENT in a saved squad; a player REMOVED from a squad is absent from the array so their By Tournament list is not invalidated and may list a stale tournament until the 60s staleTime expires. Named residual, not chased, per plan (proportionality). The token-side viewTournaments(token) key has the same inherited gap and is keyed by a token the mutation does not have.",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-19T05:09:37.874Z",
    "resolved_at": "2026-09-20T03:19:01.209Z",
    "milestone": "v5.1"
  },
  {
    "id": 4,
    "kind": "unrun-verify",
    "phase": "109",
    "file": "frontend/src/features/player-detail/PlayerPitchView.tsx",
    "line": null,
    "description": "D-15 real-browser pass (VIEW-12 adjacency, 357px footprint, 360/390/desktop legibility, no horizontal scroll) queued for end-of-phase UAT — jsdom cannot observe layout (109-02 Task 2)",
    "status": "fixed",
    "reason": "",
    "recorded_at": "2026-09-27T03:49:58.986Z",
    "resolved_at": "2026-09-27T04:26:04.065Z",
    "milestone": "v5.5"
  }
]
````
