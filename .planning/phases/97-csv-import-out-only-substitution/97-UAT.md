---
status: complete
phase: 97-csv-import-out-only-substitution
source: [97-VERIFICATION.md, 97-01-SUMMARY.md, 97-02-SUMMARY.md]
started: 2026-09-17T14:50:00Z
updated: 2026-09-17T16:30:00Z
---

## Current Test

[testing complete]

## Test Environment

**Subject: match 25** — `http://localhost:5173/matches/25` (route confirmed from `App.tsx:57`,
`/matches/:id`, inside `ProtectedRoute` so a manager login is required). Match 25 is
**EDP Spring Classic, 2026-03-21, vs STA MUSC White, 7–2**. Not to be confused with match 23,
which is in the same tournament one day later (vs Philadelphia Surf Azzuri Rosso, 6–6) and also
holds OUT-only rows, but not the seeded subjects.

Dev servers confirmed running throughout: backend :8080, frontend :5173.

**The original UAT file's setup section was wrong** and was corrected during this pass. It claimed
no match in the dev database held an OUT-only substitution. Four exist, all `source=CSV_IMPORT`,
all with `player_id` NULL and `guest_player_name` NULL (so all satisfy `isOutOnlySubstitution`):

| event id | match | minute | outgoing player | name length |
|---|---|---|---|---|
| 398 | 23 | 9 | Rowan Pike | 14 |
| 407 | 23 | 25 | Ambrose Fairley | 15 |
| 451 | 25 | 24 | Owen Marsh | 11 |
| 454 | 25 | 42 | Jasper Quinn | 11 |

### Seeded test data — CLEANED UP ✅

Existing data could not discriminate tests 1 and 2: the longest name in the whole roster is 15
characters (`Ambrose Fairley`, `Felix Amory`), which fits one line comfortably, and no OUT-only
event had a guest name at all. Running those tests as-is would have produced a **false pass** — the
same shape CLAUDE.md records shipping twice (the `<button>` and `inline-flex` `<Badge>` truncation
defects, where a green assertion outlived the entire bug).

Developer decision (2026-09-17): seed throwaway subjects on match 25, then clean up.

| artefact | id | detail |
|---|---|---|
| temp player | 25 | `Bartholomew Wolstenholme-Fairbairn-Kensington-Pemberton` (55 chars), jersey 99, `active=false` |
| event | 640 | match 25, minute 50, `player_out_id=25`, plain name — test 1 subject |
| event | 641 | match 25, minute 51, `player_out_guest_name='Maximilian Featherstonehaugh-Cholmondeley'` (41 chars) — test 2 subject |

Both seeded events were confirmed to surface correctly through the real authenticated API
(`GET /api/matches/25/events`), not by code read alone. The temp player's name was lengthened from
34 to 55 characters mid-pass after test 1's first attempt showed 34 chars still fitted on one line
at laptop width.

**Cleanup executed and verified 2026-09-17**, before the phase record was finalized:
`DELETE FROM match_events WHERE id IN (640, 641)` (2 rows) and `DELETE FROM players WHERE id = 25`
(1 row). Post-delete verification confirms **0 rows** remain for both seeded ids and for jersey 99,
and that all four original OUT-only events (398, 407, 451, 454) survive untouched. The dev database
is back to its pre-UAT state.

## Tests

### 1. Lone outgoing name wraps rather than clipping (UC-3)
expected: The lone outgoing name wraps freely — no truncation, no ellipsis, no single-line clamp.
why_human: jsdom has no layout engine and cannot observe text wrapping. CLAUDE.md records this exact class of defect shipping unnoticed twice (the `<button>` and the `inline-flex` `<Badge>` cases), where a test asserting an element merely *has* a `truncate` class stayed green through the whole bug.
subject: match 25, minute 50' — seeded event 640, 55-char name at ~400px viewport.
attempt_1: 2026-09-17, 34-char name at full laptop width — NOT a defect and NOT a pass. Developer reported the name "does not wrap"; on clarification the full name was visible end-to-end on a single line with nothing cut off, i.e. it fitted the available width and wrapping was correctly never triggered. Recorded rather than discarded because it is the reason the subject was lengthened to 55 chars and the check moved to ~400px.
result: pass
verified_at: 2026-09-17 — 55-char lone outgoing name at ~400px viewport wraps onto a further line with no ellipsis, no clipping and no horizontal scroll. Real-browser proof, which jsdom structurally cannot supply.
covers: 97-01 coverage D8

### 2. Long guest name renders with guest marker and wraps (UC-4)
expected: The name renders as `{name} (guest)` in italic muted text AND wraps rather than clipping. The italic/muted styling is already jsdom-provable via `NameNode`'s className; the wrapping is not.
why_human: Same layout-engine limitation as UC-3. No OUT-only + guest jsdom case exists as a substitute — the existing wrap test at `MatchEventTimeline.test.tsx:254` covers a two-sided substitution with a guest, not the OUT-only shape.
subject: match 25, minute 51' — seeded event 641, `Maximilian Featherstonehaugh-Cholmondeley (guest)` at ~400px viewport.
result: pass
verified_at: 2026-09-17 — all three properties confirmed in a real browser: the literal `(guest)` marker is present, the text renders italic and muted (visibly distinct from the plain name at 50' directly above), and it wraps rather than clipping. The wrap half is what jsdom structurally cannot observe.
covers: 97-01 coverage D9

### 3. OUT-only row keeps full prominence beside a goal row (D-97-04)
expected: An OUT-only substitution row sitting adjacent to an own-goal or opponent-goal row is NOT dimmed and NOT offset — full opacity, full indent, matching every other non-goal event row and visually distinct from the dimmed/offset goal rows.
why_human: Code inspection proves this structurally — `EventRow`'s `offset` expression is gated only on `event.eventType === 'GOAL'`, so a SUBSTITUTION cannot reach that branch. But the developer's tracer feedback gate treated the *rendered* visual outcome as the real-browser surface.
subject: match 25 — compared the minute-42 OUT-only row (Jasper Quinn) against the dimmed/offset opponent goal at minute 37.
result: pass
verified_at: 2026-09-17 — the 42' OUT-only row renders at full opacity and full (un-indented) alignment, visibly distinct from the faded, indented 37' opponent-goal row. Confirms in the rendered browser what `EventRow`'s GOAL-gated `offset` expression proves structurally.
covers: 97-01 coverage D6

### 4. Several OUT-only events in one match each render independently (UC-5)
expected: A match holding more than one OUT-only substitution renders each as its own independent row, in minute order, with identical treatment — no grouping, no counting, no summary line, and no interaction between the rows.
why_human: No automated test exercises two or more OUT-only events in a single timeline. Coverage D7's statelessness proof makes multi-row independence a structural corollary, but this specific must-have was never directly exercised by a test — 97-01-SUMMARY.md routes it to human review rather than an unproven auto-pass.
subject: match 25 — four independent OUT-only rows in one timeline: minute 24 (Owen Marsh), 42 (Jasper Quinn), 50 (seeded plain name), 51 (seeded guest name).
result: pass
verified_at: 2026-09-17 — all four render as separate rows in correct minute order among the surrounding events, with identical glyph, alignment and prominence, and no grouping, count, badge or summary tally aggregating them.
covers: 97-01 coverage D10
added: 2026-09-17 — this checkpoint was MISSING from the original UAT file. 97-01-SUMMARY.md declares four `human_judgment: true` coverage entries (D6, D8, D9, D10) and `uat.classify-coverage` returns all four in its `present[]` list, but only three tests had been written. `.planning/WINDOWS.md`'s unrun-verify row likewise names only UC-3/UC-4/D-97-04. Restored here per the workflow's never-drop-a-deliverable rule.

## Summary

total: 4
passed: 4
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps

None. All four human checkpoints passed on first real-browser observation (test 1 required a second
attempt only because the initial subject was too short to discriminate — not a defect). Phase 97's
verification had already found no gaps: 13/13 truths admitting automated or code-level verification
are VERIFIED (`97-VERIFICATION.md`). None of these four was auto-passed on a jsdom class assertion.

## Post-UAT Blockers (not gaps)

- **`97-VERIFICATION.md` is STALE.** It shipped at commit `de32c0a9`; commit `a9298e35` (the WR-01
  fix) subsequently modified `backend/src/main/java/com/futbold/csvimport/CsvParser.java`, which is
  listed in that report's own `covered_files` and folded into its `covered_digest`. The digest
  therefore no longer matches HEAD and `gsd_run query verification.status` returns `stale`, which
  blocks phase advancement. This is a correct signal, not tooling noise. It must be resolved by
  regenerating the verification artifact against current HEAD — **never** by hand-editing the
  digest or the status field.
