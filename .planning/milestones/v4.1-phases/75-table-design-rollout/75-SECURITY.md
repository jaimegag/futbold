---
phase: 75
slug: table-design-rollout
status: verified
threats_open: 0
asvs_level: 1
created: 2026-07-30
---

# Phase 75 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|----------------|
| `.planning/` sketch artifacts (75-01) | Throwaway static HTML + markdown, no app code, no runtime | None — inline CSS only, fabricated sample data |
| browser → React render (75-02..75-05) | Presentation-layer restyle only; no new endpoint, no new API call, no new user input field, no new data flow | The one authorization-relevant surface across all four plans is `useCanWrite()` gating of write controls (Add/Edit/Delete buttons), plus the new `hideActions`/`hideTournamentColumn` column-visibility props on `MatchTable`, which may only ever REMOVE capability, never grant it |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-75-01-01 | Information Disclosure | Sketch sample data committed to git | mitigate | Fabricated names only; "Our Team FC" placeholder, never `VITE_TEAM_NAME` | closed |
| T-75-01-02 | Tampering | Sketch HTML loading remote assets | mitigate | Zero `https://` occurrences in both sketch HTML files (grep-verified) | closed |
| T-75-01-03 | Tampering | npm/pip/cargo installs | accept | No package installs in this plan | closed |
| T-75-01-04 | Elevation of Privilege | Design contract omitting `useCanWrite()` gating | mitigate | `APPROVED-SKETCH.md` No-Regress Conventions section names `useCanWrite()` gating and `aria-label` explicitly | closed |
| T-75-02-01 | Elevation of Privilege | RosterPage/ImportPage write controls moving into PageShell's actions slot | mitigate | `RosterPage.tsx:112-113` `actions={canWrite && (...)}`; `PlayerTable.test.tsx` "hides the actions cluster when canWrite is false" passes unmodified (`git diff --quiet` since baseline) | closed |
| T-75-02-02 | DoS (a11y regression) | SortableHeader inside BrandTable | mitigate | `brand-table.tsx:52` renders `<SortableHeader header={header} />` unforked; `git diff --quiet 023ab58^ HEAD -- frontend/src/components/SortableHeader.tsx` confirms zero changes; `PlayerTable.test.tsx` aria-sort assertions pass | closed |
| T-75-02-03 | Tampering | Silent class collapse via cn()/twMerge in shared row-class path | mitigate | `brand-table.tsx:69-74` composes rows via `.filter(Boolean).join(' ')`; no `from '@/lib/utils'` import anywhere in the file (grep-verified) | closed |
| T-75-02-04 | Tampering | npm/pip/cargo installs | accept | No new packages — `@tanstack/react-table` and existing shadcn primitives only | closed |
| T-75-02-05 | Information Disclosure | Deferred stats/import tables | accept | `git diff --quiet 023ab58^ HEAD` clean on `AggregateStatsTable.tsx`, `TopPerformersTable.tsx`, `PositionBreakdownTable.tsx`, `ImportHistoryTable.tsx`, `ImportPreviewTable.tsx` | closed |
| T-75-03-01 | Elevation of Privilege | New hideActions prop weakening the existing canWrite gate | mitigate | `MatchTable.tsx:127` (`canWrite && !hideActions` for table actions column) and `:194` (mobile card); dedicated test `MatchTable.test.tsx:217-233` proves `canWrite=true` + `hideActions=true` renders no Delete anywhere | closed |
| T-75-03-02 | Elevation of Privilege | canWrite && guard on Add-match button moving into PageShell actions slot | mitigate | `MatchesPage.tsx:58` `actions={canWrite && (<Button>Add match</Button>)}` | closed |
| T-75-03-03 | DoS (a11y regression) | Text Delete button replaced by icon-only button | mitigate | `MatchRowActions.tsx:26` `aria-label={\`Delete match vs ${match.opponent}\`}`; test suite queries by accessible name (`MatchTable.test.tsx:92`) | closed |
| T-75-03-04 | DoS (a11y regression) | SortableHeader inside BrandTable | mitigate | Same as T-75-02-02; `MatchTable.test.tsx:121-151` aria-sort test passes | closed |
| T-75-03-05 | Tampering | Destructive Delete losing its confirmation | mitigate | `MatchesPage.tsx:25` `confirm(\`Permanently delete match vs...\`)` inside `handleDelete`; `MatchRowActions.tsx:29` only calls injected `onDelete(match)`, never deletes directly | closed |
| T-75-03-06 | Information Disclosure | Row-click navigation firing when Delete is clicked | mitigate | Desktop actions cell wraps in `onClick={(e) => e.stopPropagation()}` (`MatchTable.tsx:134`); mobile card action span does the same (`:195`) | closed |
| T-75-03-07 | Tampering | npm/pip/cargo installs | accept | No package installs — `lucide-react`, `date-fns`, `@tanstack/react-table` already present | closed |
| T-75-04-01 | Elevation of Privilege | canWrite gate on the new mobile card action cluster | mitigate | `TournamentTable.tsx:134` `{canWrite && (<TournamentRowActions .../>)}`; test "renders no Edit/Delete buttons on the mobile card when canWrite is false" (`TournamentTable.test.tsx:156-172`) | closed |
| T-75-04-02 | Elevation of Privilege | canWrite && guard on Add-tournament button moving into PageShell actions slot | mitigate | `TournamentPage.tsx:66` `actions={canWrite && (<Button>Add tournament</Button>)}` | closed |
| T-75-04-03 | DoS (a11y regression) | Text Edit/Delete replaced by icon-only buttons | mitigate | `TournamentRowActions.tsx:26,37` `aria-label={\`Edit ${tournament.name}\`}` / `{\`Delete ${tournament.name}\`}`; tests query both desktop table and cards by accessible name | closed |
| T-75-04-04 | DoS (a11y regression) | Card name element rendered as a non-interactive span | mitigate | Card name is the same `<button>` element pattern as the Name column (`TournamentTable.tsx:126-132` mirrors `:33-40`), Tab-focusable | closed |
| T-75-04-05 | Tampering | Destructive Delete losing its confirmation | mitigate | `TournamentPage.tsx:31` `confirm(\`Permanently delete...\`)` inside `handleDelete`; `TournamentRowActions.tsx:40` only calls injected `onDelete(tournament)` | closed |
| T-75-04-06 | Tampering | npm/pip/cargo installs | accept | No package installs | closed |
| T-75-05-01 | Elevation of Privilege | `<MatchTable>` mounted on a surface that never offered match deletion | mitigate | `TournamentDetailPage.tsx:113-114` passes `hideActions` unconditionally; test `TournamentDetailPage.test.tsx:150-157` proves no Delete button even with `useCanWrite` spied to return `true` | closed |
| T-75-05-02 | Elevation of Privilege | canWrite newly wired through to a real consumer | mitigate | `TournamentDetailPage.tsx:15` `canWrite = useCanWrite()`, not hardcoded; `:126` `CupBracketSection` still receives `canWrite` unchanged | closed |
| T-75-05-03 | Tampering | LeagueStandingsTable's inline-edit flow broken by restyle | mitigate | `LeagueStandingsTable.tsx` — `editingId`/`editForm`/`showAddForm`/`addForm` state (46-49), `addMutation`/`updateMutation`/`deleteMutation` (51-64), `queryKeys.tournaments.standings` (42,53,58,63), `onFocusSelectAll` (123,171) all present and unchanged; no shadcn `Table` import | closed |
| T-75-05-04 | Tampering | Destructive standings-row delete losing its confirmation | mitigate | `LeagueStandingsTable.tsx:144` `window.confirm('Remove this team from the standings?')` present, guarding `deleteMutation.mutate` | closed |
| T-75-05-05 | DoS (a11y regression) | Static `<th>` headers replaced by SortableHeader buttons | mitigate | Inherited from `<MatchTable>`; test `TournamentDetailPage.test.tsx:169-177` asserts `aria-sort="descending"` and a `<button>` on the Date header | closed |
| T-75-05-06 | Repudiation | UX-08 section-order regression silently accepted by editing the test | mitigate | `git diff -U0 023ab58^ HEAD -- TournamentDetailPage.test.tsx \| grep '^-' \| grep -v '^---'` returns empty — zero removed lines; both `compareDocumentPosition` assertions unchanged | closed |
| T-75-05-07 | Tampering | npm/pip/cargo installs | accept | No package installs | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|--------------|------|
| AR-75-01 | T-75-01-03, T-75-02-04, T-75-03-07, T-75-04-06, T-75-05-07 | No package installs occurred anywhere in Phase 75 (5 plans, 0 new dependencies) — every component reuses `@tanstack/react-table`, `lucide-react`, `date-fns`, and existing shadcn primitives already present in `package.json`. Nothing to audit. | gsd-security-auditor | 2026-07-30 |
| AR-75-02 | T-75-02-05 | The five deferred stats/import tables (`AggregateStatsTable`, `TopPerformersTable`, `PositionBreakdownTable`, `ImportHistoryTable`, `ImportPreviewTable`) intentionally remain un-restyled per D-04/TBL-F1/TBL-F2 — confirmed byte-identical to pre-phase baseline via `git diff --quiet`. This is a deliberate scope fence, not a gap. | gsd-security-auditor | 2026-07-30 |
| AR-75-03 (pre-existing, out of register) | N/A — not a Phase 75 threat | `LeagueStandingsTable`'s inline edit/delete/add-team mutations have **no `useCanWrite()` gate at all** — any authenticated user (including a viewer/read-only role) can trigger standings writes. This predates Phase 75 (present since Phase 3, commit `2301998`) and was explicitly out of scope per D-10 (restyle-in-place, state machine untouched). Documented in `75-VERIFICATION.md`'s Anti-Patterns table and flagged there for awareness. A todo is already filed to close it in a future phase. Not classified as a Phase 75 threat and does not block this phase. | Phase 75 verifier / security audit | 2026-07-30 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|----------------|--------|------|--------|
| 2026-07-30 | 29 | 29 | 0 | gsd-security-auditor |

**Verification method:** Every `mitigate` threat was checked against a concrete grep match, file:line citation, or passing test name in the actual source tree — not against SUMMARY.md prose. Baseline for all `git diff --quiet`/`git diff -U0` checks was `023ab58^` (the commit immediately preceding Phase 75's first commit). 43 directly relevant tests (`MatchTable.test.tsx`, `TournamentTable.test.tsx`, `TournamentDetailPage.test.tsx`, `PlayerTable.test.tsx`) were independently re-run with `--no-file-parallelism` and passed. No new attack surface was found beyond the 29-item register (no `unregistered_flag` entries — none of the five 75-0N-SUMMARY.md files contain a `## Threat Flags` section).

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-07-30
