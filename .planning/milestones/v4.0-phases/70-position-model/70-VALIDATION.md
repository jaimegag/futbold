---
phase: 70
slug: position-model
status: approved
nyquist_compliant: true
wave_0_complete: true
created: 2026-07-26
---

# Phase 70 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

**Reconstructed retroactively (State B)** — no VALIDATION.md existed; rebuilt from the 5 PLAN/SUMMARY
pairs and 70-VERIFICATION.md after execution, then three gaps were closed by `gsd-nyquist-auditor`.
Triggered by the v4.0 milestone audit, which flagged Phase 70 as Nyquist-unaudited.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest + React Testing Library (frontend); JUnit 5 + AssertJ + Testcontainers (backend) |
| **Config file** | `frontend/vitest.config.ts`; `backend/pom.xml` |
| **Quick run command** | `cd frontend && npm run test` (~26s) |
| **Full suite command** | `cd frontend && npm run lint && npm run test && npm run build` **+** `cd backend && mvn -B test` |
| **Estimated runtime** | ~30s frontend gate; ~40s backend unit; ~55s for the tournament ITs |
| **Prerequisites** | Docker running for Testcontainers ITs |

**Two repo-specific runner facts that matter here:**

1. **The frontend gate is all three commands.** Per CLAUDE.md, any change touching `frontend/` must run
   `npm run lint && npm run test && npm run build` — `npm run build` is the type-check and is not optional.
2. **`mvn -B test` alone does not run the ITs.** This pom has no Failsafe plugin, so default Surefire
   picks up `*Test.java` only; `*IT.java` classes must be invoked explicitly via
   `-Dtest=ClassName`. This is a pre-existing project convention (70-VERIFICATION.md ran the other
   ITs the same way), not something introduced by this audit — but it means a bare `mvn -B test`
   gives a false sense of coverage for anything IT-backed.

---

## Sampling Rate

- **After every task commit:** `cd frontend && npm run test` (or `mvn -B test` for backend-only tasks)
- **After every plan wave:** full three-command frontend gate + `mvn -B test`
- **Before `/gsd:verify-work`:** full suite green, ITs run explicitly by class name
- **Max feedback latency:** ~30 seconds (frontend), ~60 seconds (backend incl. ITs)

---

## Per-Task Verification Map

| Clause | Plan | Requirement | Secure Behavior | Test Type | Evidence | Status |
|--------|------|-------------|-----------------|-----------|----------|--------|
| POS-02 | 70-01, 70-02 | 14-code vocabulary incl. LWB/RWB/LCB/RCB | Vocabulary cannot silently lose a code | unit ×2 | `PositionTest.java` (`positionValues_matchCanonicalFourteenCodeVocabulary`, `positionValues_includeWingBackCodes`); `position.test.ts` (3 cases) | ✅ green |
| POS-06 | 70-01, 70-02 | Vocabulary centralized, single-source | Backend/frontend cannot drift apart | unit (drift guard ×2) | `PositionTest.java` + `position.test.ts` — each hardcodes the canonical list **independently**, so either side diverging breaks its own test (verified non-vacuous during the v4.0 milestone audit) | ✅ green |
| POS-03 | 70-04 | Actual role derived from `player_match_position_minutes` | Div-by-zero guard; no summing of pre-rounded percentages | unit ×7 | `actualRole.test.ts` — incl. both div-by-zero cases (D-09), the 10% share threshold (D-07), top-3 cap, and an explicit "computes share from raw minutes, not from summing pre-rounded percentages" case | ✅ green |
| POS-04 | 70-04 | Roster shows preferred + actual | Empty actual-role state renders silently, not as an error | unit ×3 | `PlayerTable.test.tsx` → `describe('position columns (ROST-09 / POS-04)')` — both columns render, exact headers preserved, no-derived-roles empty state | ✅ green |
| **POS-05** | 70-05 | Player detail preferred-vs-actual breakdown | Preferred and actual are distinct data, not the same list | unit ×3 | `StatsTab.test.tsx` — preferred positions render as `PositionBadge`s; Preferred **and** `PositionBars` actual block render together with *independent* data (ST preferred vs CAM actual); empty-positions case renders without crashing | ✅ green *(gap closed 2026-07-26)* |
| **POS-01** (backend API) | 70-01 | `squad_size` field + validation | Invalid/missing squad size rejected, not silently defaulted | integration ×5 | `TournamentControllerIT` — create with `squadSize`, update to 11, missing→400 (create + update), invalid→400 | ✅ green |
| **POS-01** (frontend) | 70-03 | Squad-size Select offers 7/9/11 and submits | Selected value reaches the API as a number, not a string | unit ×3 | `TournamentForm.test.tsx` — trigger defaults to "9"; options list "7 (7v7)"/"9 (9v9)"/"11 (11v11)"; selecting 11 and submitting calls `tournamentsApi.create` with `squadSize: 11` as a **number** | ✅ green *(gap closed 2026-07-26)* |
| **POS-01** (V13 backfill) | 70-01 | V13 backfills existing tournaments to 7 | Pre-existing history is not left NULL or defaulted to 9 | integration ×1 | `V13BackfillMigrationIT` — Flyway `target(12)` → assert schema version 12 → INSERT rows using only pre-V13 columns → `migrate()` to LATEST → assert those **pre-existing** rows now read `squad_size = 7`, plus a row-count check | ✅ green *(gap closed 2026-07-26)* |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covered all phase requirements — vitest, RTL, JUnit, and Testcontainers were
already configured. The three gap-closing tests reused existing conventions (the Radix-Select-in-jsdom
pattern from `MatchDetailPage.test.tsx`; the Testcontainers pattern from the existing ITs).

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual correctness of the 4 new position badges (LWB/RWB/LCB/RCB rendering in the `def`/blue group) | POS-02, POS-04 | Automated tests assert the codes exist and map to the `def` group, but not that the rendered colour/contrast reads correctly | Open `/players`, edit a player, assign LWB/RWB/LCB/RCB, confirm each badge renders blue and legible |
| Preferred-vs-actual *usefulness* — whether the gap between declared and played positions is actually informative to a manager | POS-04, POS-05 | Subjective product judgement, not a functional assertion | Covered by Phase 70 UAT (`70-UAT.md`, status `passed`) |

---

## Validation Audit 2026-07-26

| Metric | Count |
|--------|-------|
| Clauses audited | 8 |
| Covered before audit | 5 |
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 0 |

**Context:** Phase 70 shipped without a VALIDATION.md; the v4.0 milestone audit flagged it. The phase
turned out to be in better shape than "unaudited" suggested — 5 of 8 clauses were already properly
covered, including both non-vacuous drift guards.

**Gap 1 — POS-05 (MISSING).** `StatsTab` had no test file at all. `PlayerDetailPage.test.tsx` defined
a `positions: ['ST']` fixture but never asserted preferred positions render. Closed by
`StatsTab.test.tsx`, which deliberately uses *different* preferred and actual data (ST vs CAM) so the
test would fail if the component ever rendered one list twice.

**Gap 2 — POS-01 frontend (PARTIAL).** Backend validation was solid, but `TournamentForm`'s squad-size
Select had no test. Closed by `TournamentForm.test.tsx`, asserting the value reaches submit as a
**number** — the failure mode the project's `z.number()` + `valueAsNumber` convention exists to prevent.

**Gap 3 — POS-01 V13 backfill (PARTIAL).** The orchestrator initially assessed this as likely
infeasible and recommended recording it manual-only; the user chose to attempt it anyway. **The user
was right** — Flyway's Java `target()` API handles it cleanly. `V13BackfillMigrationIT` spins up a
dedicated Postgres container, migrates to V12, inserts rows with the pre-V13 column set, migrates to
LATEST, and asserts the *pre-existing* rows were backfilled to 7.

This distinction matters: asserting the column's DEFAULT, or inserting a row post-migration, would
test something different and give false confidence. The test proves the `UPDATE tournaments SET
squad_size = 7` statement actually ran against pre-existing data.

**Non-vacuity check (auditor, adversarial):** the assertion was mutated to `isEqualTo(8)` and the test
correctly failed (`expected: 8 but was: 7`), then reverted and re-run green. The test is not vacuous.

**Gate output (re-run independently by the orchestrator, not taken from the agent's report):**

```
cd frontend && npm run lint   → 0 errors
cd frontend && npm run test   → 26 files / 191 tests passed   (was 24 / 185)
cd frontend && npm run build  → tsc -b && vite build succeeded
cd backend  && mvn -B test -Dtest=V13BackfillMigrationIT,TournamentControllerIT
                              → Tests run: 16, Failures: 0, Errors: 0 — BUILD SUCCESS
```

`git status --porcelain` showed only the three new test files; no implementation file was modified.

---

## Validation Sign-Off

- [x] All clauses have an automated verify or a documented manual-only entry
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags (`vitest run` one-shot; `mvn -B`)
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-07-26
