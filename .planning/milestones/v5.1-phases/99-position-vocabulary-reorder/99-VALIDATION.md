---
phase: "99"
slug: "position-vocabulary-reorder"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-19"
---

# Phase 99 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Reconstructed from phase artifacts (State B) — no VALIDATION.md was seeded at plan time.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 (frontend) · JUnit + Surefire/Failsafe via Maven (backend) |
| **Config file** | `frontend/vitest.config.ts` · `backend/pom.xml` (Surefire unit, Failsafe `*IT.java`) |
| **Quick run command** | `cd frontend && npm run test -- --no-file-parallelism <files>` · `cd backend && mvn -B test -Dtest=ClassName` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` · `cd backend && mvn -B verify` |
| **Estimated runtime** | ~2.4s targeted frontend · ~4.3s backend unit (76 tests) · `mvn -B verify` adds 7 Testcontainers ITs |

Note: `--no-file-parallelism` is used for frontend runs on this machine — the full `vitest run` is
flaky under default parallelism here; `npm run build` is the deterministic type-check signal.

---

## Sampling Rate

- **After every task commit:** Run `{quick run command}` for the touched stack
- **After every plan wave:** Run `{full suite command}`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** ~5 seconds (both stacks' unit paths)

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 99-01-01 | 01 | 1 | POS-08 | — | N/A | unit | `POSITIONS-CANONICAL` / `ENUM-CANONICAL` / `GUARDS-BYTE-IDENTICAL` extraction asserts; `mvn -B test`; frontend gate | ✅ | ✅ green |
| 99-01-02 | 01 | 1 | POS-08 | — | N/A | unit | `SUPERSESSION-RECORDED` / `ORIGINAL-TEXT-INTACT` grep asserts on `96-CONTEXT.md` | ✅ | ✅ green |
| 99-02-01 | 02 | 2 | POS-08 | — | N/A | unit | `DUPLICATE-LIST-REMOVED` / `DERIVED-AND-PITCH-KEPT`; `npm run test -- src/features/stats/PositionBreakdownTable.test.tsx`; `npm run build` | ✅ | ✅ green |
| 99-02-02 | 02 | 2 | POS-08 | — | N/A | unit | `npm run test -- …PositionBreakdownTable.test.tsx`; `VOCAB-RESTORED-CANONICAL`; full frontend gate | ✅ | ✅ green |
| 99-03-01 | 03 | 2 | POS-08 | — | N/A | unit | `mvn -B test`; `RESPONSE-LIST-REQUEST-SET` assert on `PlayerDto.java` | ✅ | ✅ green |
| 99-03-02 | 03 | 2 | POS-08 | — | N/A | integration | `mvn -B verify` (`PlayerControllerIT#createPlayer_returnsPositionsInCanonicalOrder`) | ✅ | ✅ green |
| 99-04-01 | 04 | 3 | POS-08 | — | N/A | integration | `EVIDENCE-PRESENT` / `ALL-16-CODES` psql asserts; backend + frontend liveness fetches | ✅ | ✅ green |
| 99-04-02 | 04 | 3 | POS-08 | — | N/A | automated_ui | Chrome DOM readback: `/stats` matrix, `/roster` desktop + phone card stack, `/players/6` | ✅ | ✅ green |
| 99-04-03 | 04 | 3 | POS-08 | — | N/A | automated_ui | Chrome DOM readback: trading card, stats-editor chips, player-form picker | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Threat Ref is `—` for every task: all four plans' Threat Register sections declare no task-linked
threats for this phase — it is a permutation of a closed, hardcoded vocabulary that takes no
untrusted external input (consistent with CLAUDE.md's "threat registers scale to the app" rule).

### Coverage cross-reference

All 17 `coverage:` entries declared across the four SUMMARYs (99-01 D1–D4, 99-02 D1–D4,
99-03 D1–D4, 99-04 D1–D5) report `status: pass`. Exactly one carries `human_judgment: true`
(99-04 D5, the narrow-width truncation backstop) — resolved below.

Re-confirmed green at HEAD `9bbd486c` during this audit:
- `cd backend && mvn -B test` → **76/76**, BUILD SUCCESS
- `npm run test -- --no-file-parallelism src/types/position.test.ts src/features/stats/PositionBreakdownTable.test.tsx src/features/roster/PlayerTable.test.tsx` → **33/33**

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Both drift guards
(`frontend/src/types/position.test.ts`, `backend/.../PositionTest.java`) predate this phase and
were moved in lockstep by 99-01; no new framework, config or fixture scaffolding was needed.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| No preferred-position badge is clipped without an ellipsis at a true phone viewport (≤390px) after the reorder — 99-04 coverage item D5, a `verification: backstop` must-have | POS-08 | jsdom has no layout engine, so no vitest test in this repo can observe clipping; Chrome on this machine clamped its viewport at 606px, so 99-04's 390px/320px figures came from constraining the card *container* inside a wider viewport. CLAUDE.md records two shipped truncation defects on this exact class of surface that passed green unit tests for their entire lifetime. | Open `/roster` in DevTools device emulation at 390px, find an 8-position player (`Silas Orwin` #6 in `futbold_demo`), confirm Preferred badges wrap onto multiple lines with none cut off mid-text. |

**Resolved 2026-09-19** — signed off by human UAT (`99-UAT.md`, test 1: **pass**), run via DevTools
device emulation at 390px against the 8-position fixture player. This was the sole item blocking a
clean verification verdict; it is now closed, and no manual-only verification remains open.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies — 9/9 tasks carry at least one `<automated>` block
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references — none; existing infrastructure sufficed
- [x] No watch-mode flags — every frontend command is `vitest run` (one-shot) via `npm run test`
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-19

### Audit notes

Gap analysis found **0 MISSING and 0 PARTIAL** requirements, so per validate-phase §3 the auditor
spawn (§5) was skipped rather than run against an empty gap set. POS-08 is the phase's only
requirement and is covered by all four plans; its traceability row in `.planning/REQUIREMENTS.md`
still reads `Pending` at the time of this audit, which is expected — `phase.complete` flips it
after verification, and it is recorded here so it is not later mistaken for a coverage gap.
