---
phase: "100"
slug: "filter-defaults-roster-ordering"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on (high) severity
threats_open: 0
asvs_level: 1
created: "2026-09-22"
---

# Phase 100 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Register origin:** authored at plan time. All three PLAN files carried a parseable
`<threat_model>` block, each explicitly sized per CLAUDE.md calibration rule 4. This audit therefore
**verifies the declared mitigations exist** — it does not scan for new threats.

**Run retroactively.** `/gsd-secure-phase 100` was never run at phase close; the gap was surfaced by
the v5.2 milestone audit (`.planning/v5.2-MILESTONE-AUDIT.md`, `P100-SECURITY-MISSING`). Unlike Phase
101 — whose diff was planning files only — **this phase shipped real frontend code and shipped a real
defect**, so every mitigation below was verified against live source, the live dev database, or a
re-run command at current HEAD. No verdict here rests on a SUMMARY's narration.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| token viewer → `/api/player/{token}/**` | The only untrusted-input boundary this phase's code sits behind. Pre-existing, `permitAll` + interceptor-guarded since Phase 50, **unchanged here**. | One player's own read-only stats |
| manager session → `/api/stats/**`, `/api/tournaments`, `/api/players` | Session-authenticated (JSESSIONID); `/cards` and `/roster` sit inside `ProtectedRoute`. Unchanged here. | Roster and stats data |
| operator → the real dev `futbold` database | **The boundary that actually carried risk.** Verification deliberately mutated real local data through the app UI. | Live dev rows |
| GSD tooling → `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md` | Machine-parsed. A malformed edit fails *silently* rather than loudly. | Traceability state |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation — verified how | Status |
|-----------|----------|-----------|----------|-------------|---------------------------|--------|
| T-100-01 | Information Disclosure | `PlayerTradingCard` uncontrolled Select on the token route | low | accept | Documented accepted risk. The default tab changes only which already-authorized scope loads first; all three options were reachable by the same token viewer pre-phase and all route through the same `playerViewApi.getStats(token, …)`. No new data path, no new scope. | closed |
| T-100-02 | Tampering | cross-feature import of `defaultTournamentSelection` from `StatsPage.tsx` | low | mitigate | **Verified: no import cycle.** `grep` confirms `features/cards/CardsPage.tsx:11` and `features/player-detail/PlayerTradingCard.tsx:12` import from `@/features/stats/StatsPage`, and **zero** back-imports exist from `features/stats/` into `features/cards/` or `features/player-detail/`. Backstop re-run at HEAD: `npm run build` → `✓ built in 2.11s`, no type errors. | closed |
| T-100-03 | Denial of Service | All-Time fallback effect firing on the tournaments error path | low | mitigate | **Verified in both surfaces, and tightened since the plan.** Gated on `tournamentsSuccess` (not a loading flag, not a bare length check) at `CardsPage.tsx:71` and `PlayerTradingCard.tsx:193-198`, so an errored query leaves the user on By Tournament where the existing "Failed to load tournaments" branch renders. CR-01 (`0b404a4b`) added a `tab === 'by-tournament'` guard so an explicit user choice made during the loading window is never overridden. | closed |
| T-100-04 | Information Disclosure | hidden `active` column in `columns.tsx` | low | mitigate | **Verified.** `accessorKey: 'active'` carries only the grouping comparator (`columns.tsx:26-29`) and is hidden via `initialState: { columnVisibility: INITIAL_COLUMN_VISIBILITY }` where that object is `{ active: false }` (`PlayerTable.tsx:48, :78`). The negative assertion the plan required exists: `PlayerTable.test.tsx:440` — *"never renders the grouping column as a visible header (queryByTestId negative assertion)"*. | closed |
| T-100-05 | Tampering | `onSortingChange` wrapper in `PlayerTable.tsx` | medium | mitigate | **Closed — but by a DIFFERENT control than the plan specified. See Materialized Threats below.** Current code: composed sorting held in `useState` (`:60`), resolved through the functional updater against `current` so there is no stale closure, and re-normalized by `withActiveFirst` which filters the pinned id before re-prepending it, so it can never duplicate (`:40-42, :66-68`). | closed |
| T-100-06 | Denial of Service | `BrandTable` empty-state colSpan | low | mitigate | **Verified.** `columnCount={table.getVisibleLeafColumns().length}` (`PlayerTable.tsx:93`) — the visible leaf count, so the hidden `active` column cannot inflate it. Empty-roster case asserted in the suite. | closed |
| T-100-07 | Denial of Service | the real dev `futbold` database during verification | **high** | mitigate | **Closed on independent evidence, queried from the database at audit time — not read from the SUMMARY.** `100-03-SUMMARY.md` human-check 7 claimed the augmentation was fully reverted to a baseline of 12 players / 4 tournaments, jersey #77 absent, #6 Dorian Wells the only inactive. Live `futbold` now returns exactly: `players=12 tournaments=4 inactive=1`, `jersey77_rows=0`, and `inactive: 6 Dorian Wells`. Every element of the claimed baseline matches. `scripts/seed-demo.sh` (which TRUNCATEs) stayed prohibited — see residual R-3 on provenance. | closed |
| T-100-08 | Tampering | `.planning/REQUIREMENTS.md` traceability table | **high** | mitigate | **Verified.** Header is exactly `\| Requirement \| Phase \| Status \|` — three columns, unrenamed, unreordered, matching `markdown-table.cjs`'s declared schema. All five Status cells read the bare enum value `Complete`; zero free text. The D-100-10 amendment nuance lives in footnote `[^d-100-10]` (`.planning/REQUIREMENTS.md:63`), exactly as the mitigation required — a free-text Status cell would have failed silently in both directions and left the row permanently unmovable by tooling. | closed |
| T-100-09 | Spoofing | the minted `/players/:id?token=…` verification URL | low | accept | Documented accepted risk. A real token for a real dev player, as CARD-22 requires; grants only that player's own read-only view, local-only, and is the same link `/roster` already mints for ordinary use. | closed |
| T-100-10 | Information Disclosure | exported `VITE_*` / `SPRING_DATASOURCE_URL` in the verification shell | medium | mitigate | **Closed for this phase, with a stated limit.** No `VITE_*` or `SPRING_*` variable is exported in the audit shell (`env | grep` → none), and no listener exists on `:5173` or `:8080`, so no live process carries one. The phase's own control was to start both servers with no export and no prefix and prove it with `ps eww` rather than by reading `.env.local`. Residual R-4 records what this cannot see. | closed |
| T-100-SC | Tampering | npm / pip / cargo installs | n/a | accept | **Verified, not assumed.** `git log` over the phase's commit range shows **zero** commits touching `frontend/package.json`, `frontend/package-lock.json`, or `backend/pom.xml`. No install task existed, so the package-legitimacy gate correctly did not fire. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (`high`) count toward `threats_open`*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**Both `high`-severity threats (T-100-07, T-100-08) are closed on directly re-derived evidence** — a
live database query and a live table parse, respectively. Neither rests on a narrative claim.

---

## Materialized Threats

**T-100-05 materialized in a neighbouring form, and the mitigation the plan specified did not catch
it.** This is the single most important entry in this file.

- **Planned mitigation:** *"asserting full row order in every reachable sort state and direction
  against a fixture the pre-phase code ordered differently — not by a single default-state check."*
- **What shipped:** Plan 100-02 recomposed `[ACTIVE_GROUP_SORT, ...sorting]` during **every render**
  and passed that brand-new array as `state.sorting`. TanStack saw a fresh sorting-state identity on
  each pass and re-derived the sorted row model every time. In a real browser this froze `/roster`
  the moment any row action (Edit, Add player, Get Link) mounted a Radix dialog.
- **Why the mitigation missed it:** the planned control targets *ordering correctness*. The defect
  was *reference instability* — orderings were all correct. The suite was 475/475 green. jsdom has no
  layout, no focus trap and no scroll-lock measurement, so no vitest test in this repo could observe
  it. A pre-existing row-action test also wired every handler to a bare `vi.fn()`, so `PlayerTable`
  never re-rendered under test.
- **How it was actually found:** 100-03's real-browser human verification.
- **The control that closes it now:** the composed array is held in `useState` (`PlayerTable.tsx:60`)
  and normalized through a functional updater — fixed in `5c6ae5b8`. The reasoning is written into
  the source as a comment so the next editor does not re-derive the array inline.

**Lesson, stated because the register would otherwise read as if the plan held:** for a threat whose
harm is render/layout behaviour, an assertion-based mitigation is structurally incapable of closing
it in this stack. The mitigation column should have named real-browser verification, not row-order
assertions. This mirrors CLAUDE.md's standing `truncate` lesson — *"a test asserting the element has
a `truncate` class does NOT prove truncation"* — reached by a different mechanism.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-1 | T-100-01 | Default-tab change only reorders already-authorized scopes; no new data path, no new scope, same `getStats(token, …)` call. | Phase 100 plan author (disposition `accept`) | 2026-09-20 |
| AR-2 | T-100-09 | Minted token grants only that player's own read-only view, local-only, identical to the link `/roster` already mints. | Phase 100 plan author (disposition `accept`) | 2026-09-20 |
| AR-3 | T-100-SC | Zero dependencies added — independently confirmed by `git log` over the phase range. | Phase 100 plan author (disposition `accept`) | 2026-09-20 |

---

## Named Residuals

Not open threats — none is at or above the `high` block threshold, and none is a register entry left
unverified. Recorded so a future reader does not mistake them for oversights.

| ID | Residual | Disposition |
|----|----------|-------------|
| R-1 | T-100-05's planned mitigation was insufficient (see Materialized Threats). The live control is the stable `useState` reference, documented in-source. | Closed by a different control; the lesson is recorded above rather than re-litigated. |
| R-2 | `PlayerTradingCard.tsx`'s WR-01 guard-reset effect (`}, [token, playerId]`, ~`:216-220`) is declared **below** the three one-shot seed effects at `:170`, `:178`, `:192`. React runs effects in declaration order, so on a `playerId` change the seeds can read a not-yet-cleared guard. | Already tracked: `.planning/todos/pending/2026-09-21-tradingcard-guard-reset-effect-order-wr-02.md`, severity `warning`, `resolves_phase: null`. Correctness warning, not a security threat, and maps to no `T-100-NN`. |
| R-3 | The `futbold_demo` database **exists** (13 players / 2 tournaments / 5 matches), against CLAUDE.md's standing instruction to drop it when done — it is "one `SPRING_DATASOURCE_URL` override away from being mistaken for real data." | **Not a Phase 100 prohibition violation.** Its base-directory mtime reads `2026-09-18 23:13`, before Phase 100's 2026-09-20 commits, and no commit in range touched `scripts/seed-demo.sh`. Directory mtime is not a creation timestamp, so this is indicative rather than conclusive — but the phase's own risk (destroying real `futbold` rows) demonstrably did not occur, per T-100-07. Recommend dropping it. |
| R-4 | T-100-10's cross-shell case is **unverifiable from here.** A `VITE_*` or `SPRING_*` variable exported in a *different* still-open terminal would silently rebrand or re-point every later `npm run dev` in that shell while `.env.local` still reads correctly. | Stated limit, not a closure. The audit shell is clean and no server process is running; nothing here can observe another shell. CLAUDE.md already documents the `ps eww` diagnosis and the one-shot-prefix preference. |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-22 | 11 | 11 | 0 | /gsd-secure-phase (orchestrator, L1 verification, retroactive) |

**Method.** Register built from the three PLAN `<threat_model>` blocks — 10 numbered threats plus
`T-100-SC`, which is restated in all three plans and counted once. No SUMMARY carried a
`## Threat Flags` section. Verification at current HEAD by: direct source reads of
`PlayerTable.tsx`, `columns.tsx`, `CardsPage.tsx`, `PlayerTradingCard.tsx`; `grep` for import cycles
in both directions; live `psql` row/identity queries against `futbold` and `futbold_demo`;
`env` and `lsof` inspection for exported variables and live listeners; `git log` over the phase range
for dependency changes; and a re-run of `npm run build`. ASVS L1 grep-depth applies
(`workflow.security_asvs_level: 1`, register authored at plan time, `threats_open: 0`), so the
workflow's short-circuit rule was taken and no auditor subagent was spawned — the verification above
was performed directly.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer) — 8 `mitigate`, 3 `accept`
- [x] Accepted risks documented in Accepted Risks Log — AR-1, AR-2, AR-3
- [x] `threats_open: 0` confirmed — both `high` threats closed on re-derived evidence
- [x] `status: verified` set in frontmatter
- [x] Materialized threat recorded with the reason its planned mitigation failed

**Approval:** verified 2026-09-22
