---
phase: "100"
slug: "filter-defaults-roster-ordering"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-09-22"
reconstructed_from: artifacts
---

# Phase 100 — Validation Strategy

> Per-phase validation contract. **Reconstructed retroactively** (State B — no VALIDATION.md existed
> at execution time) from the three PLAN/SUMMARY pairs and `100-VERIFICATION.md`, with every test
> command re-run at HEAD rather than quoted from a SUMMARY.

**Run retroactively.** `/gsd-validate-phase 100` was never run at phase close; the gap was surfaced
by the v5.2 milestone audit (`.planning/v5.2-MILESTONE-AUDIT.md`, `P100-VALIDATION-MISSING`). It also
discharges `TEST-F1` for this phase — the "keep writing a `VALIDATION.md` per phase" habit declared
in this very milestone, which this phase (the milestone's only code-shipping phase) did not follow.

**Read this file with its central fact in view: Phase 100's suite was 475/475 green and still shipped
a production defect that froze `/roster`.** Every judgement below is calibrated against that, not
against the raw pass count.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + React Testing Library, `environment: 'jsdom'`, `globals: true`, no setup files |
| **Config file** | `frontend/vitest.config.ts` (React plugin, `@` → `./src` alias) |
| **Quick run command** | `npx vitest run --no-file-parallelism <file>` (per-file, from `frontend/`) |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` — the mandatory gate from CLAUDE.md |
| **Estimated runtime** | ~41s for the full unit suite (measured: 43 files / 480 tests, 40.45s); ~6s for this phase's three files |
| **Parallelism caveat** | A bare `vitest run` is flaky on this box under default parallelism. Use `--no-file-parallelism` for a trustworthy per-file result; `npm run build` is the deterministic signal. |
| **What this stack CANNOT observe** | jsdom has **no layout engine, no CSS cascade, no focus trap, no scroll-lock**. So it cannot see which of two render paths a `md:`-prefixed class makes visible, cannot observe overflow/truncation, and cannot reproduce a re-render freeze. This is not a caveat — on this phase it is the whole story. |

---

## Sampling Rate

- **After every task commit:** the task's own `<automated>` block (all 8 tasks carry one)
- **After every plan wave:** `npm --prefix frontend run lint && npm --prefix frontend run test && npm --prefix frontend run build`
- **Before `/gsd-verify-work`:** full gate green **plus** the real-browser checks below — a green gate alone is demonstrably insufficient on this phase
- **Max feedback latency:** ~6s per-file, ~41s full suite

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 100-01-01 | 01 | 1 | CARD-21 | — | Tab order and default sourced from one shared list, not a local literal | unit (tracer) | `npm --prefix frontend run test -- src/features/cards/CardsPage.test.tsx`; `grep -c "STATS_FILTER_OPTIONS"`; `grep -c "useState<Tab>('by-tournament')"`; `git rev-parse "HEAD:.../StatsPage.tsx"` (oracle unchanged) | ✅ | ✅ green |
| 100-01-02 | 01 | 1 | CARD-22 | T-100-01 | Same list reaches the trading card's own Select | unit (tdd) | `npm --prefix frontend run test -- src/features/player-detail/PlayerTradingCard.test.tsx` + the two greps | ✅ | ✅ green |
| 100-01-03 | 01 | 1 | CARD-21, CARD-22 | T-100-02, T-100-03 | Preselection via the shared helper; All-Time fallback gated on `isSuccess`, never masking the error branch; no import cycle | unit + gate | both test files; `grep -c "defaultTournamentSelection"`; `npm run lint`; `npm run build` | ✅ | ✅ green |
| 100-02-01 | 02 | 1 | ROST-11 | T-100-04 | Grouping column exists and is hidden, not rendered | unit (tracer) | `npm --prefix frontend run test -- src/features/roster/PlayerTable.test.tsx`; `grep -c "accessorKey: 'active'"`; `grep -c "columnVisibility"` | ✅ | ✅ green |
| 100-02-02 | 02 | 1 | ROST-11 | T-100-05, T-100-06 | Grouping holds in every reachable sort state and direction; empty/boundary cases; colSpan uses visible leaf count | unit (tdd) + gate | `PlayerTable.test.tsx`; `npm run lint`; `npm run test`; `npm run build` | ✅ | ✅ green **(insufficient — see Materialized Gap)** |
| 100-03-01 | 03 | 2 | CARD-21, CARD-22, ROST-11 | T-100-08 | D-100-10 amendment lands without breaking the machine-parsed traceability table | record-shape | `grep -c "D-100-10"`; `grep -c '^\| Requirement \| Phase \| Status \|$'`; enum-only Status regex; `query init.plan-phase 100` | ✅ | ✅ green |
| 100-03-02 | 03 | 2 | CARD-22 | T-100-10 | Verification servers start with a clean environment — proven from the live process, not from `.env.local` | liveness probe | two `fetch` probes (`:5173`, `:8080/api/auth/me`); `ps eww -p $(lsof -ti :5173) \| grep -c VITE_` | ✅ | ➖ point-in-time (see M-4) |
| 100-03-03 | 03 | 2 | CARD-21, CARD-22, ROST-11 | T-100-07, T-100-09 | Mandatory frontend gate, plus 7 human-checks covering the real-browser and dev-database halves | gate + human | `npm run lint`; `npm run test`; `npm run build` | ✅ | ✅ green + 7/7 human-checks (M-1…M-3) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky · ➖ point-in-time*

---

## Gap Analysis — all three requirements COVERED

Re-run at HEAD for this audit, `--no-file-parallelism`:
**`PlayerTradingCard.test.tsx` 24 · `PlayerTable.test.tsx` 25 · `CardsPage.test.tsx` 10 → 59 passed.**
Full suite: **43 files / 480 tests passed**, lint clean, `tsc -b` clean.

| Requirement | Test file | Targets the behavior? | Status |
|---|---|---|---|
| CARD-21 | `src/features/cards/CardsPage.test.tsx` | Yes — DOM order of the three tabs, `by-tournament` default, preselection, All-Time fallback | **COVERED** |
| CARD-22 | `src/features/player-detail/PlayerTradingCard.test.tsx` | Yes — and **both auth modes are separately asserted**: `:594` / `:606` manager mode (option DOM order; exactly one option selected on the closed trigger), `:627` *"renders the same option order and default under a token (non-manager) session"* | **COVERED** |
| ROST-11 | `src/features/roster/PlayerTable.test.tsx` | Yes — `describe('ROST-11 …')` asserts grouping **"in both renderers"** across jersey-asc, jersey-desc, name-asc, name-desc, sort-removed (third click), zero-players, and single-deactivated; plus two negative assertions that the grouping column never renders as a visible header | **COVERED** |

**No MISSING, no PARTIAL — so no gap gate fired, no auditor was spawned, and no test was written.**
That also keeps this phase at zero gap-closure rounds, per CLAUDE.md calibration rule 2.

**A correction to the ROADMAP's stated reasoning, since it matters for future phases.** ROADMAP
criterion 4 says the below-768px grouping must be *"verified in a real browser, since jsdom cannot
observe rendered row order."* **The second half is wrong.** jsdom has a full DOM; it observes
*element order* fine, and `PlayerTable.test.tsx` proves it — `namesInOrder(screen.getByTestId('roster-cards'))`
asserts the card stack's order at `:328, :356, :372, :388, :408, :437`. What jsdom cannot observe is
**which renderer `md:hidden` makes visible at a given viewport**, because it has no CSS cascade. The
real-browser check was necessary — for the *visibility* half, not the *ordering* half. Stating it
correctly matters: the wrong reason would send a future phase to a browser for something a unit test
already covers, or worse, leave a genuinely CSS-dependent property untested because someone assumed
the unit test covered it.

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Vitest, RTL and the three test files all
predate the phase; no framework install or fixture scaffolding was needed.

---

## Materialized Gap — the reason this file reads PARTIAL

**Plan 100-02 shipped a defect that froze `/roster`, and the 475/475-green suite did not catch it.**

- **What broke:** the composed sorting array was rebuilt on every render and passed as
  `state.sorting`, so TanStack saw a new identity each pass and re-derived the row model. In a real
  browser the page froze as soon as a row action (Edit, Add player, Get Link) mounted a Radix dialog.
- **Why every test passed:** the orderings were all *correct*. The defect was reference instability,
  which has no observable signature in jsdom — no layout, no focus trap, no scroll-lock. A
  pre-existing row-action test also wired every handler to a bare `vi.fn()`, so `PlayerTable` never
  re-rendered under test.
- **Found by:** 100-03's real-browser human verification. **Fixed in** `5c6ae5b8`.
- **Coverage added by the fix:** the `describe('row actions under a STATEFUL parent (UAT regression)')`
  block — 3 tests (`:494` Edit re-renders the parent without an update loop, `:513` survives repeated
  parent-driven re-renders, `:559` opening a Radix dialog does not hang or loop). These close the
  **re-render path**, which is the automatable half. They do **not** assert the freeze symptom, which
  jsdom cannot produce.

This is why `nyquist_compliant: false` is the honest value even though all three requirements are
COVERED: for this phase, automated coverage of every requirement was *empirically demonstrated
insufficient*, and the residual is structural rather than a gap anyone can close with another test.

---

## Manual-Only Verifications

| ID | Behavior | Requirement | Why Manual | Test Instructions |
|----|----------|-------------|------------|-------------------|
| M-1 | Below 768px, the **card stack is the renderer actually shown** (and the desktop table is not), with the grouping intact | ROST-11 | `md:hidden` is a CSS-cascade property. jsdom has no cascade, so both renderers are present in its DOM regardless of viewport — which is exactly why the order assertions can run against both. Visibility cannot be asserted here at all. | Open `/roster` in a real browser, narrow below 768px, confirm the card stack is displayed and the table is not, and that deactivated players sit below active ones. |
| M-2 | `/roster` row actions (Edit, Add player, Get Link) do **not** freeze the page | ROST-11 | The freeze needed layout, a Radix focus trap and scroll-lock measurement. jsdom has none. The 3 regression tests cover the re-render path, not the symptom. | In a real browser on `/roster`, click Edit, Add player and Get Link in turn; confirm each dialog opens and the page stays responsive. **Run this after any change to `PlayerTable.tsx`'s sorting state.** |
| M-3 | CARD-22 under a **real minted token URL**, and the dev-database D-100-03/D-100-05 branches | CARD-22 | Requires a real token and real dev rows; the empty-tournament branch needs live data shaped to trigger it. | Mint a link from `/roster`, open `/players/:id?token=…`, confirm the Select opens on By Tournament with the same three options. Revert any dev-DB augmentation afterwards (see `100-SECURITY.md` T-100-07). |
| M-4 | No `VITE_*` / `SPRING_*` variable is exported in the shell running the dev servers | CARD-22 (branding/datasource integrity) | Shell env is invisible to file inspection and beats `.env.local`. The task's probe is point-in-time — it cannot see a different still-open terminal. | `ps eww -p $(lsof -ti :5173) \| tr ' ' '\n' \| grep VITE_` and the `:8080`/`SPRING_` equivalent. Prefer one-shot prefixes over `export`. |

**Considered and rejected: adding Playwright (or any browser-driver E2E) to close M-1/M-2.** One
E2E framework, its CI wiring and its maintenance burden, to automate one CSS-visibility property and
one symptom class, on a two-user app — that fails CLAUDE.md's proportionality rule (a guard may not
outgrow what it guards) and would be a second gap-closure round besides. The standing mitigation is
the in-source comment at `PlayerTable.tsx:51-59`, which tells the next editor *why* the reference
must stay stable, plus M-2 above as a named post-change check.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies — 8/8
- [x] Sampling continuity: no 3 consecutive tasks without automated verify — zero gaps
- [x] Wave 0 covers all MISSING references — none; existing infrastructure sufficed
- [x] No watch-mode flags — `vitest run` is one-shot
- [x] Feedback latency < 60s — measured ~41s full suite, ~6s for this phase's files
- [ ] `nyquist_compliant: true` — **deliberately false.** All three requirements are COVERED by green
      targeted tests, but this phase is the repo's own proof that a green jsdom suite is not
      sufficient evidence here (M-1, M-2 are structurally unautomatable in this stack). PARTIAL is
      the accurate signal for `/gsd-audit-milestone` §5.5, not a failure.

**Approval:** approved 2026-09-22 (PARTIAL — validated; 3/3 requirements COVERED, 4 manual-only verifications)
