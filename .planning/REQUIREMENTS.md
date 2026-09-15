# Requirements: Futbold — v5.0 Player-Facing Views, Stats Defaults & Matches Rework

**Defined:** 2026-09-07
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

**Milestone goal:** Open the tournament views to players read-only, make the Stats page open on the
right data by default, and rework the global `/matches` view — the first milestone that puts a
manager-built surface in front of players.

REQ-IDs continue from the highest existing number in each category (TOUR-05, STAT-14, UX-13,
VIEW-06, TEST-19).

## v5.0 Requirements

### Stats Defaults

- [x] **TOUR-06**: Manager can mark exactly one tournament as the *active* tournament, and change which one it is
- [x] **STAT-15**: The Stats "By Tournament" dropdown preselects the active tournament rather than the most recently created one
- [x] **STAT-16**: The Stats "By Season" dropdown preselects the newest season, including a season whose tournament exists but has no imported match stats yet

### Mobile & Layout

- [x] **UX-14**: The player match-breakdown overlay is fully readable at 360px and 390px — no text escapes the dialog on the right

### Player-Facing Access

- [x] **VIEW-07**: A player holding a valid access token can open the tournaments list read-only
- [x] **VIEW-08**: A player holding a valid access token can open a tournament's detail view (standings, matches, bracket) read-only
- [x] **VIEW-09**: Match rows are not clickable through to match detail for token users, on every surface a token user can reach

### Matches View

- [x] **UX-15**: The global `/matches` view remains usable as seasons and tournaments accumulate, rather than presenting every match ever recorded as one flat list

### Test Suite

- [x] **TEST-20**: `failsafe-binding.test.sh`'s corpus machinery is reduced without weakening any verdict the guard reaches

## Notes on scope

These are recorded here because they bound the requirements above and would otherwise be
re-litigated during planning.

- **STAT-16 is scoped as reproduce-then-fix.** The existing sort and seed already look correct — `PlayerMatchStatRepository.findDistinctSeasons()` is `ORDER BY t.season DESC` and `StatsPage.tsx:33` re-sorts descending and seeds `[0]`. The probable cause is the *source*: that query reads from `PlayerMatchStat`, so a season with a tournament but no imported stats never enters the list. The requirement is written as the observable outcome, not as that fix, because the diagnosis is not yet confirmed against live data.

- **UX-14 has two independent causes and needs both.** (1) `PlayerMatchBreakdownDialog.tsx:53` sets `w-[50vw] max-w-[50vw] sm:w-[50vw] sm:max-w-[50vw]` — the `sm:` variants are identical to the base, so there is no mobile behaviour at all and the dialog is ~195px wide at 390px. (2) `DialogContent` is `grid`, so the inner `overflow-x-auto` div is a grid item with `min-width: auto` and cannot clip; it needs `min-w-0`. Fixing either alone leaves the defect. **Verification must be a real browser at 360/390px** — jsdom has no layout engine, so no vitest assertion in this repo can observe overflow.

- **VIEW-07/08 do not need new read-only UI.** `useCanWrite()` already returns true only for `role === 'MANAGER'` (fail-safe), and `TournamentDetailPage` already threads `canWrite` into standings, matches and bracket. The blockers are that both routes sit inside `ProtectedRoute`, and `/api/tournaments` is not token-reachable. The `/api/player/{token}/**` prefix is already `permitAll` + interceptor-guarded and already serves a tournaments list, so there is an established pattern to extend.

- **⚠ VIEW-07 carries an open decision that reverses shipped behaviour.** The operator asked for "ideally only tournaments they have played in". `PlayerViewController.java:99,110` carries **D-02 — "Return global tournament list — no player filtering"** on both existing token endpoints. The operator's stated fallback (all tournaments, read-only) is what is already shipped and decided. Player-scoping is cheap query-wise — the same join shape as `findDistinctSeasons()` — but reversing D-02 needs a written rationale in `/gsd-discuss-phase`, not a silent flip. **Resolve this before planning VIEW-07.**

- **UX-15 was promoted ahead of its own trigger.** SEED-002 fires when the flat list is "actually unusable in daily use"; the dataset is 2 tournaments and 5 matches, so it has **not** fired. Promoted by operator choice because VIEW-07/08/09 change how matches are reached. The seed's three recorded options (filter + group / recency-scoped default / remove and redirect) remain open — option 3 costs more than it did in v3.5 because Phase 82 built origin-aware back navigation through `/matches`.

- **TEST-20's direction is already decided and binding.** Trim the corpus machinery (mutation appliers, fixture helpers, corpus drivers). Do **not** touch the verdict functions — `pom_binding_offenders`, `workflow_gate_offenders`, `ledger_offenders` — which are the guard itself. Per CLAUDE.md's calibration rules, a new `BYPASS_CORPUS` id is warranted only for a new rule signature or an accident-class regression, never another spelling.

## Future Requirements

Tracked but not in this roadmap.

### Player-Facing Access

- **VIEW-F1**: Players see the team's full tournament schedule and results, including matches they did not play in — considered during v5.0 scoping and not chosen; the operator scoped to the existing `/tournaments` routes instead

## Out of Scope

| Feature | Reason |
|---------|--------|
| SEED-001 — GCP identity history scrub | Trigger has not fired: the repo is private with no outside collaborators. Remediation is a `git filter-repo` history rewrite across all refs, not a file edit — 97 commits contain `example-project-000000`. Excluded at v4.3, v4.4 and now v5.0 |
| Token users clicking through to match detail | Explicitly excluded by the operator — VIEW-09 makes this a requirement to *prevent*, not a deferred feature |
| Token users gaining any write access | Out of the milestone's shape; `useCanWrite()` already fails safe and no requirement here loosens it |
| Nyquist `VALIDATION.md` backfill for phases 79–87 | The missing artifact is traceability, not protection. Deferred at v4.3 and v4.4 for the same reason; revisit only if a Nyquist audit demands it |
| Filing gsd-core defect 2 upstream | Standing operator decision (2026-08-22), monitor only. Re-reproduced on 1.13.0 on 2026-09-07 — fifth consecutive version |
| Phase 87 CR-01 documentation drift | A shipped plan is a historical record; recorded rather than silently rewritten |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TOUR-06 | Phase 92 | Complete |
| STAT-15 | Phase 92 | Complete |
| STAT-16 | Phase 92 | Complete |
| UX-14 | Phase 92 | Complete |
| VIEW-07 | Phase 93 | Complete |
| VIEW-08 | Phase 93 | Complete |
| VIEW-09 | Phase 93 | Complete |
| UX-15 | Phase 94 | Complete |
| TEST-20 | Phase 95 | Complete |

**Coverage:**

- v5.0 requirements: 9 total
- Mapped to phases: 9
- Unmapped: 0

---
*Requirements defined: 2026-09-07*
*Last updated: 2026-09-08 after roadmap creation (4 phases: 92-95)*
