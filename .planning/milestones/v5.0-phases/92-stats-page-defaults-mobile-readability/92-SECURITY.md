---
phase: "92"
slug: "stats-page-defaults-mobile-readability"
status: secured
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-11"
---

# Phase 92 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Calibration statement (CLAUDE.md rule 4, which overrides generic exhaustiveness).** This phase
adds two authenticated PATCH verbs, swaps the source of one read-only query, and changes CSS classes
in one dialog. It takes no untrusted external input, adds no public endpoint, and installs no
package. Nine rows are the complete register — a longer one for a youth-soccer roster app with one
manager user would be theatre, not diligence.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Browser → `PATCH /api/tournaments/{id}/activate` \| `/deactivate` | New state-changing verbs on the manager surface | A tournament id; no payload body |
| `TournamentService.activate` → `tournaments.is_active` | The at-most-one-active invariant | A boolean flag on non-personal tournament metadata |
| `StatsService.getDistinctSeasons` → two callers | Read-only season list, re-sourced this phase | Season strings (non-personal tournament metadata) |
| The D-16 capture session → a database | Whichever database the demo backend pointed at ends up inside a committed screenshot | Player names, match results — **personal data of minors if pointed at real data** |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-92-01 | Elevation of Privilege | `PATCH /api/tournaments/{id}/activate`, `/deactivate` | medium | mitigate | `SecurityConfig` is byte-unchanged across the whole phase (0 files in the phase diff). `PATCH /api/**` → `hasRole("MANAGER")` already covers both verbs by construction, and neither path sits under a `permitAll` matcher (`/api/player/**` and `/api/files/**` are the only path-prefix permits, and `/api/tournaments/**` is not one). | closed |
| T-92-02 | Tampering | `tournaments.is_active` written outside `TournamentService.activate` | medium | mitigate | V15's partial unique index `tournaments_is_active_unique ON tournaments (is_active) WHERE is_active` makes a second active row impossible from every write path, including manual `psql`. `TournamentControllerIT.secondActiveRowIsRejectedByTheDatabase` proves it by writing through the repository rather than the service. | closed |
| T-92-03 | Denial of Service | two concurrent activate calls | low | accept | One manager user; the losing writer gets a 409 and the UI surfaces it. Recovery is one further click. **See the correction below — this acceptance was not valid as originally shipped.** | closed |
| T-92-04 | Tampering | the staged diagnosis row in the live dev database | medium | mitigate | Verified removed from the live dev database at audit time: `select count(*) from tournaments where name like '%ZZ-STAGING%' or season='2099-00'` returns **0**. | closed |
| T-92-05 | Information Disclosure | `GET /api/stats/seasons` widened from stat-sourced to tournament-sourced | low | accept | The response is a list of season strings — non-personal tournament metadata. **See the scope correction below — the register named one consumer; there are two.** | closed |
| T-92-06 | Tampering | the Stats seed reading `isActive` from a stale cached `TournamentResponse` | low | accept | `defaultTournamentSelection` does `tournaments.find(t => t.isActive) ?? tournaments[0]` — a stale or absent `isActive` is falsy, so the seed degrades to the D-06 fallback (newest-created), never to a confidently-wrong selection. Covered by `StatsPage.test.tsx`'s undefined-`isActive` case. | closed |
| T-92-07 | Information Disclosure | the D-16 proof screenshots | **high** | mitigate | Capture ran against the fabricated `futbold_demo` seed only. Both PNGs were inspected and contain only fabricated data (Riverbend FC; Nico Brandt; Harborview SC, Milbrook Wanderers, Kestrel Park United). The datasource was confirmed by inspecting the **live process environment** (`ps eww`), not a config file. No committed config file was edited — the only file changed under `backend/src/main/resources` across the entire phase is `V15__add_is_active_to_tournaments.sql`, and no `application*.yml` or `.env*` file appears in the phase diff. `futbold_demo` was dropped after the session (verified absent at audit time). | closed |
| T-92-08 | Tampering | opponent name rendered into the mobile card header | low | accept | React escapes text children; `grep` for `dangerouslySetInnerHTML` across the phase's frontend diff returns **0**. The opponent string originates from this project's own imported match data, not a public form. | closed |
| T-92-SC | Tampering | npm / pip / cargo installs | low | accept | **Not applicable — zero installs this phase.** `git diff --name-only` across the phase touches neither `frontend/package.json`, `frontend/package-lock.json`, nor `backend/pom.xml` (0 files). `lucide-react`'s `Star`/`StarOff` are icons inside an already-installed dependency. No Package Legitimacy Audit is required because there are no install tasks to gate. | closed |

*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (`high`) count toward `threats_open`*

---

## Corrections to the plan-time register

Two rows were written at plan time on premises that later proved wrong or incomplete. Both are
recorded here rather than silently re-worded, because the register is an audit record and a
quietly-corrected register cannot be audited.

### T-92-03 — the accepted risk was not true as shipped

The plan-time acceptance read: *"the losing writer gets a `DataIntegrityViolationException`
re-thrown as HTTP 409 and the UI treats it as a no-op."* Code review finding **CR-01** established
that this was false as originally implemented. `TournamentService.activate` used a plain `save()`
for the target row; because that entity is already managed, the UPDATE flushed at **transaction
commit**, i.e. *after* the method's own `try/catch (DataIntegrityViolationException)` had returned.
`GlobalExceptionHandler` has no handler for a bare `DataIntegrityViolationException`, so the race
surfaced as an **unhandled HTTP 500**, not a 409. Compounding it, the frontend handlers carried no
`onError` (WR-02), so the failure was invisible to the manager.

Fixed in commit `86bfdd3`: `saveAndFlush` on the target brings the violation back inside the catch,
and both mutation handlers now surface the error. **The acceptance is valid now; it was not valid
when written.** The database invariant itself (T-92-02) was never at risk — the partial index is a
closed property independent of application code.

### T-92-05 — the register named one consumer; there are two

The plan-time row scoped the widened query to *"the endpoint"*, singular, and 92-02's `key_links`
asserted a single-consumer chain. Code review finding **WR-01** established that
`StatsService.getDistinctSeasons()` has two callers: `AggregateStatsController` (the intended
manager surface) and `PlayerViewController.getSeasons()` — `GET /api/player/{token}/seasons`, on
the **public, token-gated player view** under the `/api/player/**` `permitAll` matcher.

**The acceptance still holds, for a reason the original row did not state.** Season strings were
already reachable by any token holder before this phase: `GET /api/player/{token}/tournaments`
returns the global tournament list, each entry carrying its season. The swap therefore exposes no
entity and no field that a token holder could not already read, and no player data. What changed is
*which* seasons appear (now including seasons whose tournament has no imported stats) — a
non-personal superset of non-personal metadata.

Recorded as a **named residual**, filed as a todo so it survives milestone archival:
`.planning/todos/pending/2026-09-10-player-view-season-list-untested-after-source-swap.md`. The
residual is test coverage on the second surface, not a suspected disclosure.

---

## Accepted Risks

| Risk | Severity | Rationale | Accepted by |
|------|----------|-----------|-------------|
| Two concurrent activate calls race; the loser gets a 409 | low | One manager user. Recovery is one further click. A retry/lock mechanism would be disproportionate — CLAUDE.md rule 1: guard accidents, not contention that cannot realistically arise at this scale. | Plan 92-01 (T-92-03), re-affirmed at audit after CR-01's fix made the stated behaviour true |
| The season list is a non-personal superset visible to token holders | low | Season strings are already reachable via `GET /api/player/{token}/tournaments`. No new entity, field, or player data is exposed. | Plan 92-02 (T-92-05), scope corrected at audit |
| A stale cached `isActive` degrades the Stats seed to the D-06 fallback | low | Falsy degrades to today's behaviour (newest-created), never to a confidently-wrong selection. | Plan 92-03 (T-92-06) |
| Opponent names are rendered as React text children | low | React escapes text children; no `dangerouslySetInnerHTML` is introduced anywhere in the phase diff. Data originates from this project's own imports. | Plan 92-04 (T-92-08) |
| `Tournament` carries no `@Version` field | low | Noted by code review as IN-01. Optimistic locking is **not** covering this race class — `saveAndFlush` is. Recorded so a future reader does not assume otherwise; deliberately not built for, per CLAUDE.md calibration. | Audit, 2026-09-11 |

---

## Audit Trail

## Security Audit 2026-09-11

| Metric | Count |
|--------|-------|
| Threats found | 9 |
| Closed | 9 |
| Open | 0 |

**Mode:** State B (no prior SECURITY.md; register built from the four PLAN `<threat_model>` blocks
plus SUMMARY threat flags). `register_authored_at_plan_time: true` — all four plans carried a
parseable `<threat_model>` block, so this is mitigation *verification*, not retroactive STRIDE.

**Auditor not spawned, by the workflow's own short-circuit rule:** `threats_open: 0` AND
`register_authored_at_plan_time: true` AND `asvs_level == 1` routes directly to the SECURITY.md
write. L1 grep-depth is sufficient at this level; an L2/L3 configuration would have required the
deeper boundary-placement and end-to-end trace checks.

**Every mitigation was verified against the repository at audit time rather than read from the
plans' own claims** — the evidence is in the Mitigation column above, and each is a command whose
output was observed: the `SecurityConfig` phase diff (0 files), the V15 index DDL, the live
`count(*) = 0` for the staging marker, the `futbold_demo` absence check, the dependency-manifest
diff (0 files), and the `dangerouslySetInnerHTML` grep (0 hits).

**Two plan-time rows required correction** (T-92-03, T-92-05) — see the Corrections section. Both
originated from code-review findings rather than from this audit, and both were fixed or
scope-corrected before this file was written.

- [x] `threats_open: 0` confirmed
