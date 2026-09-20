---
phase: "97"
slug: "csv-import-out-only-substitution"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-19"
---

# Phase 97 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Reconstructed from phase artifacts (State B) during the v5.1 milestone audit, which found this
> phase had no VALIDATION.md while 96, 98 and 99 each had one.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 (frontend) · JUnit + Surefire/Failsafe via Maven (backend) |
| **Config file** | `frontend/vitest.config.ts` · `backend/pom.xml` |
| **Quick run command** | `cd backend && mvn -B test -Dtest='CsvParserTest,CsvImportServiceTest'` · `cd frontend && npm run test -- src/features/match/MatchEventTimeline.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` · `cd backend && mvn -B verify` |
| **Estimated runtime** | ~1s for the two backend CSV classes · ~4.3s backend unit · ~36s full frontend |

**Selector syntax note (cost me a false red during this audit):** Surefire's `-Dtest` multi-class
separator is a **comma**, not `+`. `-Dtest='CsvParserTest+CsvImportServiceTest'` exits
`BUILD FAILURE` with no test output, which reads exactly like a failing suite. The comma form gives
**36/36 green**.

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
| 97-01-01 | 01 | 1 | IMPT-14 | T-97-01 / T-97-02 | Malformed Subs lines still throw; only the anonymized fixture name is committed | unit | `mvn -B test -Dtest=CsvImportServiceTest`; `grep -c '^53:49,  Sub: Bruno OUT$' …/test-game-9v9.csv`; `npm run test -- src/features/match/MatchEventTimeline.test.tsx` | ✅ | ✅ green |
| 97-01-02 | 01 | 1 | IMPT-14 | T-97-01 | Grammar boundaries (neither-marker, IN-only) stay loud failures | unit | `mvn -B test -Dtest=CsvParserTest`; `mvn -B test`; full frontend gate; `mvn -B verify`; `git status --porcelain …/test-game.csv` | ✅ | ✅ green |
| 97-02-01 | 02 | 2 | IMPT-14 | T-97-04 | Server-side substitution rule unchanged and stricter than the client | unit | `npm run test -- src/features/match/MatchEventTable.test.tsx` | ✅ | ✅ green |
| 97-02-02 | 02 | 2 | IMPT-14 | T-97-05 | Grid does not widen what the API already accepts | unit | `npm run test -- src/features/match/MatchEventTable.test.tsx`; full frontend gate | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

### Coverage cross-reference

14 `coverage:` entries across the two SUMMARYs. **10 carry automated verification and pass**
(97-01 D1–D5, D7; 97-02 D1–D4). **4 carry `human_judgment: true` with an empty `verification`
list** (97-01 D6, D8, D9, D10) — all four are real-browser visual properties, listed under
Manual-Only below.

Re-confirmed green at HEAD during this audit:
`cd backend && mvn -B test -Dtest='CsvParserTest,CsvImportServiceTest'` → **36/36**, BUILD SUCCESS
(CsvParserTest 26, CsvImportServiceTest 10).

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. `CsvParserTest`, `CsvImportServiceTest`,
`MatchEventTimeline.test.tsx` and `MatchEventTable.test.tsx` all predate this phase and were
extended in place; no new framework, config or fixture scaffolding was needed.

---

## Manual-Only Verifications

All four are properties jsdom structurally cannot observe — this project has shipped two truncation
defects that green class-name assertions outlived (CLAUDE.md, UI Components), which is why none was
substituted with a jsdom check.

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| D8 / UC-3: a lone outgoing name wraps freely — no truncation, ellipsis or single-line clamp | IMPT-14 | jsdom has no layout engine | Open a match with an OUT-only substitution at ~400px; the name must wrap, not clip |
| D9 / UC-4: a long free-text guest name renders as `{name} (guest)`, italic and muted, and wraps | IMPT-14 | Wrapping half is unobservable in jsdom | Same match/viewport, on an OUT-only row carrying a guest name |
| D6 / UC-1: an OUT-only row keeps full prominence — never the offset/dimmed treatment reserved for goals | IMPT-14 | Rendered opacity/offset is a visual outcome | Compare an OUT-only row against an adjacent dimmed/offset goal row |
| D10 / UC-5: several OUT-only events in one match each render independently, in minute order | IMPT-14 | No automated test exercises 2+ OUT-only events in one timeline | Open a match holding several; confirm no grouping, counting or summary |

**All four discharged 2026-09-17 — `97-UAT.md` records 4/4 passed, 0 issues**, against seeded
55-character and 41-character names at ~400px (the original subjects were too short to discriminate,
which would have produced a false pass). The seeded fixtures were deleted afterwards and the
cleanup verified. No manual-only verification remains open.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies — 4/4 tasks carry `<automated>` blocks
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references — none; existing infrastructure sufficed
- [x] No watch-mode flags — every frontend command is `vitest run` (one-shot) via `npm run test`
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-09-19

### Audit notes

Gap analysis found **0 MISSING and 0 PARTIAL** requirements, so per validate-phase §3 the auditor
spawn (§5) was skipped rather than run against an empty gap set. IMPT-14 is the phase's only
requirement; it is covered by automated tests at all four tasks, and its four visual properties were
discharged by real-browser UAT rather than auto-passed. `nyquist_compliant: true` reflects that
every automatable behavior has automated verification — the four manual-only rows are inherently
non-automatable in this stack, not coverage debt.

**Separate open issue, not a validation gap:** `gsd_run query verification.status` reports
`97-VERIFICATION.md` as **`stale`** — its `covered_digest` no longer matches HEAD. That is a
verification-freshness problem, resolved only by regenerating the verification artifact (never by
hand-editing the digest or status field). It is recorded here and in the v5.1 milestone audit so it
is not mistaken for missing test coverage.
