---
phase: "90"
slug: "stats-page-product-pass"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-09-06"
reconstructed_from: artifacts   # State B — no VALIDATION.md existed; rebuilt from 7 PLAN/SUMMARY pairs + 90-VERIFICATION.md
---

# Phase 90 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> **Reconstructed retroactively.** Phase 90 executed without a VALIDATION.md. This document was
> rebuilt on 2026-09-06 from the seven PLAN/SUMMARY pairs and `90-VERIFICATION.md`'s 16 verified
> truths, then audited for Nyquist gaps. Three gaps were found and filled; four behaviors are
> recorded as manual-only. It is `nyquist_compliant: false` **by intent, not by omission** — see
> Manual-Only Verifications for why each of the four cannot be automated in this repo.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.x + @testing-library/react (frontend) · Maven Surefire/Failsafe + Testcontainers (backend) · plain bash + `_helpers.sh` (scripts) |
| **Config file** | `frontend/vitest.config.ts` · `backend/pom.xml` · `scripts/__tests__/_helpers.sh` |
| **Quick run command** | `cd frontend && npx vitest run src/features/stats/` |
| **Full suite command** | `cd frontend && npm run lint && npm run test -- --no-file-parallelism && npm run build` |
| **Estimated runtime** | ~110s frontend suite (38 files / 345 tests) · ~2s `seed-demo.test.sh` · ~30s `mvn -B test` · ~110s `mvn -B verify` (Docker) |

**`--no-file-parallelism` is not optional.** The full `vitest run` is flaky under default
parallelism on this box; the flag is what makes the count trustworthy.

---

## Sampling Rate

- **After every task commit:** `cd frontend && npx vitest run src/features/stats/`
- **After every plan wave:** `cd frontend && npm run lint && npm run test -- --no-file-parallelism && npm run build`
- **Before `/gsd-verify-work`:** full frontend suite green **and** `bash scripts/__tests__/seed-demo.test.sh` green; `mvn -B verify` whenever backend or a migration is touched
- **Max feedback latency:** ~15s (scoped stats run) · ~110s (full frontend gate)

---

## Per-Task Verification Map

Plans 90-01…90-04 are the build round; 90-05…90-07 are the gap-closure round, whose `wave:`
numbering restarts at 1 (recorded as given in each plan's frontmatter).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 90-01-01 | 01 | 1 | STAT-13, STAT-14 | T-90-01 | Card stack renders only names the desktop table already renders, inside the same `ProtectedRoute` subtree — no new route or link | unit | `npx vitest run src/features/stats/AggregateStatsTable.test.tsx` | ✅ | ✅ green |
| 90-01-02 | 01 | 1 | STAT-13 | T-90-02 | Maroon reached only by rendering `BrandTable`; no `#8b1c1c`/`#fdecec` literal in the file | unit | `npx vitest run src/features/stats/AggregateStatsTable.test.tsx` | ✅ | ✅ green |
| 90-02-01 | 02 | 2 | STAT-12, STAT-13 | T-90-03 | Stat-card row exposes no player data the table did not already expose | unit | `npx vitest run src/features/stats/TopPerformersTable.test.tsx` | ✅ | ✅ green |
| 90-02-02 | 02 | 2 | STAT-12 | T-90-04 | Accent has one definition (`brand-table.tsx`); ties are separate rows, never `join(', ')` | unit | `npx vitest run src/features/stats/TopPerformersTable.test.tsx` | ✅ | ✅ green |
| 90-03-01 | 03 | 3 | STAT-11, STAT-13 | T-90-08 | Accent single definition preserved across the restyle | unit | `npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 90-03-02 | 03 | 3 | STAT-11, STAT-14 | T-90-09, T-90-13 | Pitch view degrades safely on a position code absent from `PITCH` — no crash (`isPitchPosition` guard) | unit | `npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 90-03-03 | 03 | 3 | STAT-11 | T-90-13 | Unmapped-code safety asserted, not assumed | unit | `npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 90-04-01 | 04 | 4 | STAT-14 | T-90-10 | Capture target confirmed before any screenshot exists — one-way door (D-04) | **manual** | — (`checkpoint:decision`, `gate="blocking-human"`) | n/a | ✅ human-gated |
| 90-04-02 | 04 | 4 | STAT-14 | T-90-10, T-90-12 | Only fabricated Riverbend FC data reaches a rendered page; no screenshot committed | **manual** | — (see Manual-Only MO-1) | n/a | ✅ evidenced |
| 90-04-03 | 04 | 4 | STAT-13 | T-90-12 | ROADMAP/REQUIREMENTS edited surgically, never whole-file overwritten | doc | `bash scripts/__tests__/doc-links.test.sh` | ✅ | ✅ green |
| 90-05-01 | 05 | 1 | STAT-11 | T-90-11 | V14 rewrites stored position codes; zero-row finding re-measured live (counts only) rather than inherited | unit + IT | `mvn -B verify` · `npx vitest run src/types/position.test.ts` | ✅ | ✅ green |
| 90-05-02 | 05 | 1 | STAT-11 | T-90-12 | Seed carries the exact fabricated 13-player / 5-opponent set — a swap toward real data trips the guard | script | `bash scripts/__tests__/seed-demo.test.sh` | ✅ | ✅ green |
| 90-05-03 | 05 | 1 | STAT-11 | T-90-1SC | No package-manager install; `package.json`/`package-lock.json` untouched | gate | `npm run lint && npm run test -- --no-file-parallelism && npm run build` · `mvn -B verify` | ✅ | ✅ green |
| 90-06-01 | 06 | 2 | STAT-11 | T-90-21 | `columnRank` cannot throw or drop a column on an unranked code | unit | `npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 90-06-02 | 06 | 2 | STAT-11 | T-90-22, T-90-23 | `dotFill` resolves through the imported `POSITION_GROUP` — no second palette copy; heat ramp stays distinct | unit | `npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ⚠️ partial (MO-2) |
| 90-06-03 | 06 | 2 | STAT-13 | T-90-2SC | No dependency added | gate | `npm run lint && npm run test -- --no-file-parallelism && npm run build` | ✅ | ✅ green |
| 90-07-01 | 07 | 3 | STAT-12, STAT-13 | T-90-32 | `avatarColorClass` is the sole definition of the palette-indexing rule; both consumers route through it | unit | `npx vitest run src/features/stats/TopPerformersTable.test.tsx src/features/roster/PlayerAvatar.test.ts` | ✅ | ✅ green **(gap G-1 filled)** |
| 90-07-02 | 07 | 3 | STAT-13 | T-90-34 | Button role + tab index call the same callback with the same arguments into the same read-only dialog behind existing route protection — reachable behavior set unchanged | unit | `npx vitest run src/features/stats/AggregateStatsTable.test.tsx` | ✅ | ✅ green |
| 90-08-01 | 08 | 4 | STAT-11, STAT-14 | T-90-22 (unaffected) | `dotFill`'s `?? 'mid'` unknown-code fallback untouched; the alpha argument is now a constant, narrowing rather than widening the surface | unit | `npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 90-08-02 | 08 | 4 | STAT-11 | — | Test F2 pins the static fill as a same-group EQUALITY plus a size inequality — mutation-proven red on ramp restoration | unit | `npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` | ✅ | ✅ green |
| 90-08-03 | 08 | 4 | STAT-11 | — | Sketch reference annotated so the retired ramp is not reintroduced as current guidance | doc | — (`.claude/` is gitignored — local-only, see MO-5) | ✅ | ⚠️ local-only |
| 90-07-03 | 07 | 3 | STAT-14 | T-90-31, T-90-33 | Demo datasource proven on the live process before any page is viewed; privacy gate re-run; no screenshot committed | **manual** | — (see Manual-Only MO-1) | n/a | ✅ evidenced |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky/partial*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements — vitest, Maven and the bash harness were all
in place before Phase 90 opened. No framework install was needed, and none occurred (T-90-1SC /
T-90-2SC / T-90-3SC all recorded "no package-manager install"; `git log` shows no Phase 90 commit
touching `package.json` or `package-lock.json`).

---

## Validation Audit 2026-09-06

Retroactive Nyquist audit of the executed phase. Three gaps found, three filled, four behaviors
recorded as manual-only.

| Metric | Count |
|--------|-------|
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 0 |
| Manual-only recorded | 4 |

### Gaps filled

| Gap | Requirement | What was unverified | Test added |
|-----|-------------|---------------------|------------|
| **G-1** | STAT-12 / WR-01 | `PlayerAvatar.test.ts` tested the `avatarColorClass` rule in isolation and `TopPerformersTable.tsx` called it — but nothing asserted the *consumer* routed through it. The "one shared avatar-colour source" property was verified once by grep (90-VERIFICATION.md truth 5) and never again. | `TopPerformersTable.test.tsx` — `renders each tied assister avatar with exactly avatarColorClass(playerId), the shared source (WR-01)`. Asserts against the helper's own return value, never a hardcoded palette string, so a `PALETTE` reorder can't make it pass for the wrong reason. |
| **G-2** | STAT-13 / CR-01 | `seed-demo.test.sh` gained no assertion for the six `setval()` sequence resets — it stayed at 48 assertions while code review added the sixth. Missing one is exactly the accident that produced CR-01. | `seed-demo.test.sh` "GAP 4" section — **derives** the id-seeded table list from every `INSERT INTO <t> (id, …` in the SQL, then requires a matching `setval(pg_get_serial_sequence('<t>', 'id')`. Not hardcoded, so a seventh id-seeded table added later is caught too. |
| **G-3** | STAT-13 / T-90-02 | "The maroon accent has exactly one definition" was an acceptance criterion checked by a one-time grep. T-90-02/04/08 each named it as the mitigation for a Tampering threat, with no standing check. | `brandColorSingleSource.test.ts` — scans `frontend/src/features/stats/` sources (excluding `.test.*`) for `8b1c1c`/`fdecec`. Scoped to that directory only: the literal legitimately appears in `PlayerTradingCard.tsx`, `MatchScoreboard.tsx`, `PageShell.tsx` and two comments, so a repo-wide assertion would be wrong. |

**Each of the three was mutation-proven, not merely observed green.** CLAUDE.md records two live
defects that shipped green under positive class-presence assertions, so a new test that has never
been shown to fail is not evidence. Independently re-run during this audit:

- G-1 — replacing `${avatarColorClass(player.playerId)}` with a literal `bg-slate-500` in
  `TopPerformersTable.tsx` → **1 failed | 8 passed**.
- G-2 — deleting the `team_standings` `setval` line from `seed-demo.sql` →
  `FAIL: setval(pg_get_serial_sequence('team_standings', 'id')) resets team_standings's sequence`,
  **54 passed, 1 failed**.
- G-3 — appending `// #8b1c1c` to `StatsPage.tsx` →
  `expected [ "StatsPage.tsx contains '8b1c1c'" ] to deeply equal []`.

All three mutations were reverted; `git diff` over every implementation file is clean.

### Candidate rejected on calibration grounds

**A `V14BackfillMigrationIT`**, mirroring the existing `V13BackfillMigrationIT`, was considered and
**deliberately not built**. The V14 migration's own header records that zero rows carry `LWB`/`RWB`
in either table — re-measured live in 90-05 task 3 rather than inherited — so an IT asserting the
rename converts rows would guard a path with no rows on either side, while `mvn -B verify` already
proves the migration applies cleanly against a fresh schema. Building it is the "a guard may not
outgrow what it guards" failure CLAUDE.md's calibration rules name. Recorded here so the absence
reads as a decision, not an oversight.

---

## Manual-Only Verifications

| ID | Behavior | Requirement | Why Manual | Test Instructions |
|----|----------|-------------|------------|-------------------|
| **MO-1** | The Stats page is legible and usable at real phone widths (390px, 360px) — no page-level horizontal scroll, exactly one horizontal scroller (the matrix's own `overflow-x-auto`), all controls on one line, all 14 columns on All Time | STAT-14 / SC5 | **jsdom has no layout engine.** No vitest test in this repo can observe overflow — CLAUDE.md records this as the cause of a live truncation defect that stayed green through its entire life. D-10 additionally rejected the scratch-HTML-page substitute as not a genuine layout width. | Reseed `futbold_demo` (`bash scripts/seed-demo.sh`), start the backend with a **one-shot** `SPRING_DATASOURCE_URL` prefix in a throwaway terminal (never `export` — CLAUDE.md's branding-drift trap), confirm the live process carries the demo datasource via `ps eww -p $(lsof -ti :8080)`, then drive `/stats` in a real browser at 390px and 360px via a same-origin iframe. Re-run the privacy gate: every name on screen must be fabricated Riverbend FC data. Record observations in prose — never commit a screenshot (T-90-33). |
| **MO-2** | In `% + min` mode the minutes figure renders in the *same computed colour* as the percentage above it | STAT-11 / G-90-3c | The automated test is a **structural proxy only** — it asserts the element carries no `text-muted-foreground` class. Real colour equality depends on inherited-cascade resolution, which jsdom does not compute. | In the browser at `/stats` → Actual Positions → `% + min`, read `getComputedStyle(el).color` on a percentage figure and on the minutes span beneath it; assert the two strings are identical. Done and recorded 2026-09-05 (`same: true` on every sampled cell). |
| **MO-3** | A human-approved throwaway sketch selected the position-minutes form before any production component was written | SC1 | A design-approval gate. The artifacts (`.planning/sketches/006-009`, `MANIFEST.md`) can be checked for existence, but "a human compared them against real data and chose" is not a machine-checkable property. | Confirm `.planning/sketches/006-stats-position-minutes/` and `009-stats-position-view-refined/` exist and predate the first Phase 90 implementation commit, and that the choice is recorded in `90-CONTEXT.md`. |
| **MO-5** | The sketch reference's superseded `alpha` line stays marked, so the retired ramp is not reintroduced from `stats-position-view.md` | STAT-11 / D-15 | `.claude/` is gitignored per-developer (CLAUDE.md), so the annotation cannot be committed or CI-checked. No automated guard can see it. | On any future pitch-view change, re-read `.claude/skills/sketch-findings-futbold/references/stats-position-view.md` and confirm the `⚠ SUPERSEDED — see D-15` marker is still on the `alpha` line. The shipped code carries the same rationale in-file as the durable copy. |
| **MO-4** | The capture target was confirmed before any screenshot was written | STAT-14 / D-04 | `90-04-01` is a `checkpoint:decision` with `gate="blocking-human"` — a one-way door by construction. Automating the confirmation would defeat the gate's only purpose. | Human confirmation recorded in `90-04-SUMMARY.md`. |

---

## Validation Sign-Off

- [x] All tasks have an automated verify command, or a Manual-Only entry (MO-1…MO-4) naming why not
- [x] Sampling continuity: no 3 consecutive tasks without an automated verify
- [x] Wave 0 covers all MISSING references — none needed; infrastructure pre-existed
- [x] No watch-mode flags (`vitest run`, never `vitest`; `--no-file-parallelism` for trustworthy counts)
- [x] Feedback latency < 120s
- [ ] `nyquist_compliant: true` — **deliberately false.** Four behaviors (MO-1…MO-4) are
      unautomatable in this repo: two need a real layout engine, two are human gates. Faking any of
      them with a jsdom assertion is the exact failure D-10 and CLAUDE.md's truncation history warn
      against, so `false` is the honest value.

### Suite state at sign-off (independently re-run 2026-09-06, not cited from a SUMMARY)

| Suite | Result |
|-------|--------|
| `npm run lint` | clean, exit 0 |
| `npm run test -- --no-file-parallelism` | **38 files, 346/346 passing** (was 37 / 343 before this audit; +1 file, +3 tests — the third added by plan 90-08) |
| `npm run build` (type-check) | clean, no `error TS` |
| `bash scripts/__tests__/seed-demo.test.sh` | **55/55 assertions** (was 48; +7), self-count OK |

**Approval:** approved 2026-09-06
