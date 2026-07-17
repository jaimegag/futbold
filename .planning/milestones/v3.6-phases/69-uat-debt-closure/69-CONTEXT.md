# Phase 69: UAT Debt Closure - Context

**Gathered:** 2026-07-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Formally close the **two carried-forward Phase 58 null-date UAT items** as *test-covered*, changing no product surface:

- **Test 3** — `/matches` null-date rows always sort last (asc **and** desc).
- **Test 5** — match/tournament detail pages tolerate a missing date (render `—`, no crash/blank).

Both were left **`blocked`** in `58-UAT.md` (not failed): a dateless match is **non-creatable via the manual UI** (`match_date` is `NOT NULL`; Date is a mandatory form field), so the scenarios are unreachable by hand and are instead covered by automated tests / compile-time guards. This phase records the formal closure and its evidence.

**Documentation / verification only.** No new UI or API surface. No `frontend/` (or backend) product-code change. A dateless match stays non-creatable through the manual UI. The only new/edited files are planning/closure docs (plus the phase's own SUMMARY/VERIFICATION), and a re-run of the existing test suite as evidence.

**Not in scope:** adding a dateless-match creation path (explicitly declined); reworking/removing the global `/matches` view (still deferred); the parameterized CI `min-instances` mechanism (still deferred).
</domain>

<decisions>
## Implementation Decisions

### Closure Record Location (record in all three surfaces)
- **D-01:** Write an **authoritative Phase 69 closure/verification doc** in the phase dir (e.g. `.planning/phases/69-uat-debt-closure/69-...`) that states each item resolved and cites the covering evidence. This is the single source of truth for the closure.
- **D-02:** **Update the archived `58-UAT.md`** in place (`.planning/milestones/v3.3-phases/58-table-a11y-null-date-sort/58-UAT.md`): flip Test 3 and Test 5 `result: blocked` → a closed state, add matching `## Gaps` entries (with `status: resolved` and `test:` refs), and update the frontmatter/summary counts so the archived artifact reflects the closure. Point back to the Phase 69 closure doc as authoritative.
- **D-03:** **Update STATE.md and REQUIREMENTS.md**: clear the two `uat_gap` rows from STATE.md `## Deferred Items` (mark closed / point to the closure doc), and mark **DEBT-01** done in `REQUIREMENTS.md` with the evidence inline. (The `phase.complete` flow will also flip the ROADMAP checkbox / traceability — the executor must confirm both actually flip, per the known checkbox quirk.)

### Evidence Handling
- **D-04:** **Re-run the frontend suite and record a fresh green result** as the closure evidence — `cd frontend && npm run lint && npm run test && npm run build` (the CLAUDE.md frontend test-gate). Record the concrete outcome: the suite passing, and specifically that `MatchTable.test.tsx` → `it('sorts null matchDate rows last in ascending AND descending order')` passes. Do **not** close on a name-reference alone.

### Test 5 Coverage Framing (accept type-check/build; no code)
- **D-05:** Close **Test 5** on the existing **WR-01 compile-time null guards + the build** as the roadmap specifies — **no new test, no `frontend/` code change**. The guards are `MatchDetailPage.tsx:213` (`{match.matchDate ? format(...) : '—'}`) and `TournamentDetailPage.tsx:150` (`if (!match.matchDate) return '—'`) plus the null-last sort at `TournamentDetailPage.tsx:52`. Evidence = guards present + `npm run build` (tsc type-check) green.
- **D-06:** **Document the evidence asymmetry honestly**: Test 3 has a *direct runtime unit test* (`MatchTable.test.tsx` synthetic null row); Test 5 rests on *compile-time guards + build* (forward-defense), because the null-date detail scenario is unreachable via the UI. The closure must not overstate Test 5 as runtime-asserted.

### Claude's Discretion
- Exact filename/format of the Phase 69 closure doc (a dedicated closure note vs. folding the closure into the phase VERIFICATION.md — either is fine as long as D-01's authoritative record exists and D-02/D-03 point to it).
- Exact wording of the `58-UAT.md` closed-state marker (e.g. `result: closed` / `result: closed-test-covered`) as long as it's unambiguous and no longer reads `blocked`.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement & roadmap
- `.planning/REQUIREMENTS.md` — **DEBT-01** (the requirement being closed) + the Out-of-Scope table (dateless-match creation path declined).
- `.planning/ROADMAP.md` §"Phase 69: UAT Debt Closure" — goal + 3 success criteria (cite MatchTable.test.tsx null rows + type-check/build of WR-01 guards; no new surface; dateless match non-creatable).

### The debt being closed
- `.planning/milestones/v3.3-phases/58-table-a11y-null-date-sort/58-UAT.md` — Tests 3 & 5 (`result: blocked`, with the notes explaining why), the `## Gaps` section, and the `## Notes` block ("Tests 3 & 5 remain BLOCKED by design"). **This file is updated in place per D-02.**
- `.planning/STATE.md` §"Deferred Items" — the two `uat_gap` rows to clear per D-03.

### Covering evidence (cite; do NOT modify)
- `frontend/src/features/match/MatchTable.test.tsx` — `it('sorts null matchDate rows last in ascending AND descending order')` (~line 91), synthetic `matchDate: null` row asserted last in both sort directions. Test 3 evidence.
- `frontend/src/features/match/MatchDetailPage.tsx` :213 — `{match.matchDate ? format(...) : '—'}` null guard. Test 5 evidence.
- `frontend/src/features/tournament/TournamentDetailPage.tsx` :150 (`if (!match.matchDate) return '—'`) + :52 (null-last sort). Test 5 evidence.

No new external specs/ADRs — the closure is fully defined by DEBT-01 + the Phase 58 UAT artifact.
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `MatchTable.test.tsx` already contains the exact null-date assertion needed for Test 3 — no new test required; the plan references and re-runs it.
- The WR-01 null guards already exist in both detail pages (Match + Tournament) — Test 5's forward-defense is already in the codebase.

### Established Patterns
- **Frontend test gate (CLAUDE.md):** any phase touching `frontend/` must run `npm run lint && npm run test && npm run build`. Here no `frontend/` code changes, but the suite is re-run as *evidence* (D-04) — same command, used for verification not for a code change.
- **UAT closure precedent:** the resolved CSV-import gap already in `58-UAT.md` `## Gaps` (status: resolved, with `resolution:` + `artifacts:`) is the shape to mirror for the Test 3/Test 5 closure entries.
- **Known tracking quirk:** `phase.complete` updated the progress table + requirements but missed the ROADMAP checklist checkbox in Phase 68 — the executor must verify the Phase 69 checkbox actually flips to `[x]`.

### Integration Points
- Pure documentation/tracking edits: `.planning/phases/69-.../` (new closure doc), `58-UAT.md` (archived), `STATE.md`, `REQUIREMENTS.md`, `ROADMAP.md`. No application source touched.
</code_context>

<specifics>
## Specific Ideas

- The user wants the closure recorded **everywhere the debt is tracked** (new Phase 69 doc + archived 58-UAT.md + STATE + REQUIREMENTS) — a belt-and-suspenders close so no surface still shows the items as open/blocked.
- The closure must be **honest about evidence strength**: Test 3 = real unit test; Test 5 = compile-time guard + build (accepted, per roadmap).
- Evidence must come from a **fresh green suite run**, not just a name-drop.
</specifics>

<deferred>
## Deferred Ideas

- **Adding a runtime render test for Test 5** (detail page `—` for null date) — considered, declined this phase: it would touch `frontend/` and exceeds the roadmap's "no frontend/ code" boundary. Could be revisited as a tiny hardening task in a future phase if desired.
- Global `/matches` view rework and the parameterized CI `min-instances` mechanism remain deferred (out of this milestone) — unchanged.
</deferred>

---

*Phase: 69-uat-debt-closure*
*Context gathered: 2026-07-15*
