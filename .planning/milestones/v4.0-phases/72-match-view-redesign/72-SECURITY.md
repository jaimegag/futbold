---
phase: 72
slug: match-view-redesign
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-24
---

# Phase 72 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Phase 72 redesigns the `/matches/:id` scoreboard: Plan 72-01 produced a
throwaway static HTML sketch under `.planning/` (no app code); Plan 72-02 is a
restyle + refactor of the already-authenticated manager match-detail page
(inside `ProtectedRoute`) — a new presentational `MatchScoreboard` component,
a relocated read-only status pill, and a UI-only reduction of the manager
status `<Select>`. No new endpoint, dependency, or auth change is introduced.
The register below was authored at plan time across both PLAN.md files
(`register_authored_at_plan_time: true`). Every threat was verified against
the implemented code — no auditor scan for new vulnerabilities was performed.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|----------------|
| sketch docs (`.planning/`) | Plan 72-01 throwaway HTML mockup — no app code, no runtime, no real data flow. | Fabricated sample data only |
| client → API (existing) | `/matches/:id` restyle is inside `ProtectedRoute`; a pure restyle of an already-authenticated manager page. No new route/auth change. | Opponent name, score, status (already rendered pre-phase) |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-72-01-01 | Information Disclosure | Sketch sample data | mitigate | `scoreboard.html` uses fabricated team/opponent names only (Riverbend FC, Northgate Rovers, Valle Verde CF, Athletic Solano, Deportivo Halcón, Wanderers Internacional) — no real player/team PII. Verified by reading the file in full. | closed |
| T-72-01-SC | Tampering | npm/pip/cargo installs | accept | No package installs in plan 72-01 (throwaway static HTML only). Verified: no `package.json` diff in the 72-01 commits. | closed |
| T-72-02-01 | Information Disclosure | Rendered opponent/team name/score in MatchScoreboard | accept | `match.opponent` and the score were already rendered pre-phase (`vs {match.opponent}` heading, inline score `<span>` in the old "Result" section — confirmed via `git show 50214ce^`). React auto-escapes; `teamName` comes from build-time `import.meta.env.VITE_TEAM_NAME`, not user input (`MatchScoreboard.tsx:7`). No new data sink added. | closed |
| T-72-02-02 | Tampering (status) | Manager status `<Select>` reduced to 2 UI options | accept | UI-only reduction (`MatchDetailPage.tsx:351-358`); `useUpdateStatus` mutation payload (`{ status: selectedStatus }`, `MatchDetailPage.tsx:169`) and backend `SCHEDULED\|COMPLETED\|CANCELLED` enum are untouched — no backend file appears in either plan's `files_modified`. Server remains the authority on valid status values. | closed |
| T-72-02-03 | Denial of Service (crash) | Legacy CANCELLED value rendering in pill + Select | mitigate | `STATUS_PILL_LABEL` lookup (`MatchDetailPage.tsx:75-79`) maps CANCELLED → "Cancelled" for the pill; the Select's `SelectContent` conditionally renders `<SelectItem value="CANCELLED">` only when `selectedStatus === 'CANCELLED'` (`MatchDetailPage.tsx:356-358`) — legacy values render gracefully, never blank, never throw. Covered by `MatchScoreboard.test.tsx`'s "renders a CANCELLED match without crashing and shows no W/L/D badge" test. Verified. | closed |
| T-72-02-04 | Repudiation / Integrity | SquadPicker squad-lock + penalty-reveal gating reads of match.status | mitigate | `matchStatus={match.status}` still passed to both `SquadPicker` (`MatchDetailPage.tsx:392`) and `PlayerStatsTable` (`MatchDetailPage.tsx:417`) — 2 occurrences confirmed by direct read of the file. `showPenalty` derivation (`MatchDetailPage.tsx:128-131`) and `scoreSchema` (`MatchDetailPage.tsx:50-66`) are byte-unchanged. Status-gated behavior not silently loosened. | closed |
| T-72-02-05 | Elevation of Privilege | canWrite gating of inline manager controls | accept | Score form + status Select remain inside `{canWrite && (...)}` (`MatchDetailPage.tsx:265-387`); only the read-only status pill (`MatchDetailPage.tsx:208-210`) is intentionally placed outside the guard — read-only display, no write path exposed. Verified by direct read of the file. | closed |
| T-72-02-SC | Tampering | npm/pip/cargo installs | accept | No new dependencies in plan 72-02 — Badge/Select/Button/Input/Label/lucide-react already present. Verified: no `package.json` diff in commits `6e6ccf5` or `50214ce`. | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Threat Flags (SUMMARY.md)

No `## Threat Flags` section present in either `72-01-SUMMARY.md` or
`72-02-SUMMARY.md` — no new attack surface flagged by the executor during
implementation. No unregistered flags to log.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| R-72-01 | T-72-01-SC, T-72-02-SC | No new dependencies added in either plan; all UI primitives (Badge, Select, Button, Input, Label, lucide-react) were already present in `package.json`. Confirmed no `package.json` diff across the phase-72 commits. | Jaime Gonzalez Aguilar | 2026-07-24 |
| R-72-02 | T-72-02-01 | Opponent name and score were already rendered on `/matches/:id` before this phase (`vs {match.opponent}` heading + inline score span); React auto-escaping and the build-time-only `VITE_TEAM_NAME` source keep the disclosure surface unchanged. | Jaime Gonzalez Aguilar | 2026-07-24 |
| R-72-03 | T-72-02-02 | Status `<Select>` option reduction is UI-only; the `useUpdateStatus` payload shape and backend status enum are untouched by this phase (no backend files in scope). | Jaime Gonzalez Aguilar | 2026-07-24 |
| R-72-04 | T-72-02-05 | Restyle-only relocation of the read-only status pill outside the `canWrite` guard is intentional and read-only; all write-capable controls (score form, status Select) remain inside the existing `canWrite` gate. | Jaime Gonzalez Aguilar | 2026-07-24 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-07-24 | 7 | 7 | 0 | gsd-security-auditor (register verified against implemented code; mitigate threats confirmed by direct grep/read, accept threats spot-checked via git history) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-24
