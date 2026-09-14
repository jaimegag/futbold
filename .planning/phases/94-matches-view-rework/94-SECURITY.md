---
phase: "94"
slug: "matches-view-rework"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-14"
register_authored_at_plan_time: true
register_source: "94-01/02/03/04/05-PLAN.md <threat_model> blocks + per-SUMMARY ## Threat Flags"
audit_mode: "short-circuit (threats_open: 0, register authored at plan time, ASVS L1 — grep-depth sufficient per secure-phase Step 3)"
---

# Phase 94 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Register scaled to the app, per CLAUDE.md § "Testing & Verification" calibration rule 4.** Phase 94
is a client-side filtering and accessibility change to an existing authenticated frontend. It adds no
backend surface, no endpoint, no dependency, no schema change and no persisted state. Its only
untrusted-*shaped* input is two query params the signed-in manager sets themselves on a route behind
`ProtectedRoute`. A short register of realistic failure modes is what is warranted here; a 110-entry
STRIDE enumeration for a youth-soccer roster app would be theatre. All fifteen entries below were
authored at plan time, not retrofitted to produce a clean result.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| URL query string → `MatchesPage` | The only untrusted-shaped input the phase adds. Authored by the signed-in manager (or a link they were sent), read behind `ProtectedRoute`. | `season` / `tournament` filter values (non-sensitive) |
| `location.state.from` → `resolveBackTarget` | Pre-existing Phase 82 boundary, widened by D-11 to carry a query string. | In-app return path (open-redirect surface) |
| token user → `/players/:id` | `PlayerTradingCard` is the one surface touched that is reachable OUTSIDE `ProtectedRoute` (`App.tsx:43`). Token users cannot reach `/matches` (VIEW-09/D-15). | Season + tournament names rendered to an unauthenticated token holder |
| manager session → `/matches`, `/stats`, `/cards` | Session-authenticated surfaces; no new data crosses this boundary. | None new |
| staging SQL / env overrides → local postgres | The one genuinely destructive surface in the phase: a mis-pointed connection string reaching the real `futbold` dev DB instead of throwaway `futbold_demo`. | Fabricated Riverbend FC demo data |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-94-01 | Tampering | `season` query param in `MatchesPage.tsx` | low | mitigate | `resolveSeasonSelection` filters to the derived option set (`matchesFilter.ts:103`, `rawSeasonParams.filter(v => knownValues.has(v))`); unknown values widen the view rather than being trusted. Values reach the DOM only as React text children — verified no `dangerouslySetInnerHTML` and no `eval` in `src/features/match/` or `multi-select-dropdown.tsx`. | closed |
| T-94-02 | Elevation of privilege | `resolveBackTarget` open-redirect surface, now fed a query-carrying `from` | medium | mitigate | `isInAppPath` (`MatchDetailPage.tsx:102-107`) runs against the FULL `from` string BEFORE the `?` split, gating the `to` value. Pinned by tests at `MatchDetailPage.test.tsx:258-307`, including protocol-relative and both backslash variants WITH a query string appended. | closed |
| T-94-03 | Information disclosure | Filter selection leaving the manager's own browser | low | mitigate | Selection lives only in the URL. Prohibition P-94-03 verified by grep: zero `localStorage`, `sessionStorage`, `document.cookie`, or `sendBeacon` occurrences in `MatchesPage.tsx`, `matchesFilter.ts`, `multi-select-dropdown.tsx`. | closed |
| T-94-04 | Denial of service | Unbounded client-side filter, no pagination (D-14 / E4-overflow) | low | accept | Season scoping is the bound; the dataset is one youth team's fixtures. See Accepted Risks R-94-01. | closed |
| T-94-05 | Tampering | `tournament` query param in `MatchesPage.tsx` | low | mitigate | `pruneTournamentSelection` (`matchesFilter.ts:147-152`) keeps only ids present in the derived option set, so an injected or stale id cannot filter, widen unexpectedly, or reach a lookup. | closed |
| T-94-06 | Information disclosure | Shared `multi-select-dropdown.tsx` edit reaching StatsPage's two selectors | low | accept | One layout class on a span; alters no data path and no conditional. See Accepted Risks R-94-02. | closed |
| T-94-07 | Tampering | Plan 03's staging SQL applied to the wrong database | high | mitigate | Reused `scripts/seed-demo.sh`'s two-layer guard (static URL pre-check + authoritative post-connection check of the database actually reached) rather than a hand-rolled connection; INSERT-only, `futbold_demo` by explicit name. **Teardown re-verified at audit time:** `select count(*) from pg_database where datname='futbold_demo'` returns **0**. | closed |
| T-94-08 | Tampering | A `SPRING_DATASOURCE_URL` / `VITE_*` override leaking past the verification session | medium | mitigate | One-shot command prefixes only, never `export`. **Re-verified at audit time via the CLAUDE.md diagnosis path** (`ps eww` on the live pids, not by reading `.env.local`): zero `VITE_` overrides on the :5173 process, zero `SPRING_` overrides on the :8080 process. | closed |
| T-94-09 | Information disclosure | Browser evidence capturing real player data | low | mitigate | Capture ran against `futbold_demo` (fabricated Riverbend FC seed + synthetic augmentation); the dev database was never connected to. Demo DB since dropped (see T-94-07). | closed |
| T-94-04-01 | Information disclosure | `PlayerTradingCard` selector row on `/players/:id?token=` | low | accept | The field identity is a static literal; the selected value already renders visibly in the same trigger for the same viewer. See Accepted Risks R-94-03. | closed |
| T-94-04-02 | Tampering | `MultiSelectDropdown` trigger content | low | accept | The value span renders caller-supplied option labels through React's default escaping, unchanged; the new span renders only the static `fieldLabel` literal from the call site, never user data (`multi-select-dropdown.tsx:86`). See Accepted Risks R-94-04. | closed |
| T-94-04-03 | Repudiation (silent regression of the fix) | `label[for]` reintroduced against a trigger id | medium | mitigate | `MatchesPage.test.tsx:843-852` asserts `document.querySelector('label[for="matches-season-filter"]')` and the tournament equivalent are both `null` — a DOM-property assertion, not a text grep, so it also catches a label added elsewhere in the tree. Green in the 437/437 suite. **Independently corroborated in a real browser:** 94-05's live DOM read found `document.querySelectorAll('label[for]')` empty on `/matches`. | closed |
| T-94-05-01 | Tampering | local `futbold` dev DB via the `seed-demo.sh` fallback | medium | mitigate | The fallback was never invoked (94-05-SUMMARY.md). Teardown state re-verified at audit time — no `futbold_demo` survives. | closed |
| T-94-05-02 | Repudiation | the recorded G-94-4 observation | medium | mitigate | The standing prohibition against recording an inferred name HELD under pressure and is the reason this phase is trustworthy: 94-05 recorded `result: pending` rather than a false pass when two indirect probes disagreed, and both probes were discounted. The real value was later supplied verbatim by the operator from Chrome's own Accessibility pane ("Season 2026-27") and the earlier probe was shown to have been wrong. See Residual N-94-01 for the one sub-clause not met. | closed |
| T-94-05-03 | Information disclosure | the harvested observation in `94-UAT.md` | low | accept | Recorded strings are season labels and tournament names already present throughout `.planning/`. No player names recorded. See Accepted Risks R-94-05. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (= high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-94-01 | T-94-04 | No pagination on the client-side match filter. Season scoping is the bound and the dataset is one youth team's fixtures. Revisit only if a single season exceeds a few hundred matches. | Operator (plan-time, 94-01-PLAN.md) | 2026-09-13 |
| R-94-02 | T-94-06 | The shared-component edit's blast radius reaches StatsPage's selectors. Deliberate and recorded in the UI-SPEC; StatsPage's existing tests are part of the green gate. | Operator (plan-time, 94-02-PLAN.md) | 2026-09-13 |
| R-94-03 | T-94-04-01 | A token holder's accessible name now includes the field identity. It exposes nothing they cannot already see rendered in the same trigger, and issues no new query. | Operator (plan-time, 94-04-PLAN.md) | 2026-09-13 |
| R-94-04 | T-94-04-02 | `fieldLabel` is a static literal supplied at each call site, never user data; the value span's escaping is unchanged. | Operator (plan-time, 94-04-PLAN.md) | 2026-09-13 |
| R-94-05 | T-94-05-03 | Season and tournament labels recorded in the UAT harvest are non-sensitive and already present throughout `.planning/`. No player names recorded. | Operator (plan-time, 94-05-PLAN.md) | 2026-09-13 |

*Accepted risks do not resurface in future audit runs.*

---

## Named Residuals

Recorded rather than closed, per CLAUDE.md calibration rule 2 (one gap-closure round per phase, then
name what remains). Neither is a blocking threat.

| ID | Ref | Residual | Why not closed |
|----|-----|----------|----------------|
| N-94-01 | T-94-05-02 | 94-05-PLAN.md's mitigation for the repudiation risk named three parts: a verbatim value from Chrome's Accessibility pane, **the browser version**, and the prohibition against recording an inferred name. The verbatim value and the prohibition were both honoured; the **browser version was not captured** alongside the operator's 2026-09-14 read. | The substantive control — never record a name you did not read — held, and demonstrably so (a `pending` was recorded instead of a guess). The missing version string weakens provenance, not correctness, and re-opening the phase to capture it would spend a second gap-closure round on a documentation field. |
| N-94-02 | T-94-04-03 | StatsPage's two `fieldLabel` call sites are covered by a `tsc`-enforced required-prop gate plus a source grep, not by a rendered accessible-name assertion — StatsPage has no render harness. | Disclosed at plan time in 94-04-SUMMARY.md. The required-prop gate makes an omission a compile error, which is the accident class that actually threatens this fix; adding a render harness for one assertion is disproportionate to what it guards. |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-14 | 15 | 15 | 0 | /gsd-secure-phase 94 (orchestrator, short-circuit path — ASVS L1, register authored at plan time) |

**Verification performed at audit time** (not taken on trust from the plans): the two query-param
filters were read in `matchesFilter.ts`; the open-redirect guard and its protocol-relative/backslash
tests were read in `MatchDetailPage.tsx` / `.test.tsx`; the no-persistence prohibition was grepped
across the three touched files; the `label[for]` regression assertion was read in
`MatchesPage.test.tsx`; `futbold_demo`'s absence was checked against `pg_database`; and env-override
leakage was checked with `ps eww` against the live pids per the CLAUDE.md diagnosis path. The full
frontend gate was re-run green at HEAD (lint clean, 437/437 tests across 42 files, build succeeds).

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-14
