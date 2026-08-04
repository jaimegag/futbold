---
phase: 76
slug: match-events-timeline
status: validated
nyquist_compliant: true
wave_0_complete: true
created: 2026-08-03
---

# Phase 76 — Validation Strategy

> Per-phase validation contract, written retroactively (**State B**: no VALIDATION.md existed).
> This phase was executed (76-01..76-04), UAT'd 12/12, and carries a `76-VERIFICATION.md` with
> `status: passed` (5/5 must-haves). A Nyquist gap audit on 2026-08-03 found three real coverage
> gaps against the locked design decisions in `76-CONTEXT.md`. All three are now filled with
> executed, passing regression tests.
>
> **Note on paths:** this phase was archived to `.planning/milestones/v4.1-phases/` at the v4.1
> milestone close. `gsd_run query init.phase-op 76` returns `phase_dir: null` and points at the
> non-existent `.planning/phases/76-match-events-timeline` — archived phases do not resolve through
> the CLI. All work in this pass used the archive path directly.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 + @testing-library/react (no jest-dom — plain `toBeTruthy()`/`toBe()` convention) |
| **Config file** | `frontend/vitest.config.ts` |
| **Quick run command** | `cd frontend && npx vitest run --no-file-parallelism src/features/match/<File>.test.tsx` |
| **Full suite command** | `cd frontend && npm run lint && npm run build && npx vitest run --no-file-parallelism` |
| **Estimated runtime** | ~254s for the unit suite (32 files), lint + build add ~20s |

**Known flake:** full-parallel `vitest run` (default) is flaky on this box — `--no-file-parallelism`
is the deterministic signal and was used for every run recorded here. This matches the Phase 75
validation posture and the CLAUDE.md frontend gate rule.

---

## Sampling Rate

- **After every task commit:** run the touched test file directly
- **After every plan wave / before sign-off:** full suite (`npx vitest run --no-file-parallelism`)
- **Before `/gsd-verify-work`:** full suite must be green — confirmed at the bottom of this document
- **Max feedback latency:** ~254s (full suite), ~3–10s per file

---

## Per-Requirement Verification Map

| Requirement | Gap | Behavior Verified | Test Type | Automated Command | File | Status |
|---|---|---|---|---|---|---|
| MATCH-07 | — | Chronological ordering ascending by minute, stable within a minute (D-02); per-type icon with `sr-only` label (D-03); null-minute events sort last under a single "minute not recorded" divider (D-12); loading line never shows empty-state copy | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchEventTimeline.test.tsx` | `frontend/src/features/match/MatchEventTimeline.test.tsx` | ✅ green |
| MATCH-07 | **GAP-1** | **D-04 no-maroon-header guard** — no rendered timeline element carries any constituent class of `BRAND_TABLE_HEADER_CLASS` (imported from the real source of truth), no `class` attribute matches `8b1c1c`/`maroon`, no inline `backgroundColor` is the maroon triplet; outer shell asserted to be the plain `rounded-md border overflow-hidden bg-white` container | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchEventTimeline.test.tsx` | `frontend/src/features/match/MatchEventTimeline.test.tsx` | ✅ green |
| MATCH-08 | — | Assist renders as a muted sub-line, never inline (D-10); substitution renders as exactly ONE entry with both on/off names (D-09); own goal → "Own goal" and opponent goal → "Opponent goal", both playerless, offset and dimmed (D-11); guest assist path; long guest name wraps rather than truncates | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchEventTimeline.test.tsx` | `frontend/src/features/match/MatchEventTimeline.test.tsx` | ✅ green |
| MATCH-08 | — | Match Events section renders for a read-only token viewer, proving it is not manager-only | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchDetailPage.test.tsx` | `frontend/src/features/match/MatchDetailPage.test.tsx` | ✅ green |
| MATCH-09 | — | Viewer (`canWrite=false`) sees timeline, no mode button, no grid; manager default is timeline (D-05); mode exclusivity + label swap (D-06/D-08); all three D-07 dirty-discard branches (clean / declined / accepted) via `window.confirm` spy | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchEventsSection.test.tsx` | `frontend/src/features/match/MatchEventsSection.test.tsx` | ✅ green |
| MATCH-09 | — | Grid returns `null` when `canWrite=false` (defence-in-depth layer 3); existing "Player off is required" substitution validation unchanged (no-regression); `onDirtyChange` fires after a field edit | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchEventTable.test.tsx` | `frontend/src/features/match/MatchEventTable.test.tsx` | ✅ green |
| MATCH-10 | — | Mobile card stack holds exactly one card per event, each exposing type/player/minute/remove controls; per-type conditional fields (own-goal + assist on GOAL, Off on SUBSTITUTION, none on YELLOW_CARD); desktop table and card branch agree on event count (D-13/D-14 single-definition controls) | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchEventTable.test.tsx` | `frontend/src/features/match/MatchEventTable.test.tsx` | ✅ green |
| MATCH-10 | **GAP-2** | **D-15 sticky action bar guard** — the action row (parent of "Add event") carries `sticky bottom-0 z-10 bg-background` AND the `md:static md:z-auto md:bg-transparent` desktop reset; "Save events" lives inside the same element, so the commit action is reachable from the sticky bar at any scroll position | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchEventTable.test.tsx` | `frontend/src/features/match/MatchEventTable.test.tsx` | ✅ green |
| MATCH-10 | **GAP-3** | **D-13 no-`min-width` invariant guard** — no element rendered by `MatchEventTable` (desktop table + mobile card stack, both mounted in jsdom) carries a `min-w-[` arbitrary-value class, so a future refactor "fixing" the squeeze with a min-width fails CI as `76-CONTEXT.md:82` requires | unit (RTL) | `npx vitest run --no-file-parallelism src/features/match/MatchEventTable.test.tsx` | `frontend/src/features/match/MatchEventTable.test.tsx` | ✅ green |
| MATCH-11 | — | Human-approved throwaway HTML mockup exists before any React | Manual (by construction) | N/A | `sketch/APPROVED-SKETCH.md` | ✅ manual, recorded |

*Status: ✅ green (all 3 gaps resolved, tests executed and passing) · none escalated*

---

## Wave 0 Requirements

None — all three gaps were closed against existing, unmodified implementation files. vitest + RTL
are already configured project-wide. `git status` confirms only the two `*.test.tsx` files changed;
no implementation file was touched.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|--------------------|
| Human approval of the throwaway HTML mockup and its D-01..D-15 picks | MATCH-11 | By construction — MATCH-11 requires a human to view `timeline-desktop.html`/`timeline-mobile.html` in a browser and record a design judgment; there is no behavior to assert in code, only a recorded human decision | Already satisfied: approval recorded in `sketch/APPROVED-SKETCH.md` (dated 2026-08-01), which plans 76-02..76-04 treat as the binding contract |
| Real-device sticky behavior — that the bar stays visually pinned while scrolling a long grid on an actual phone | MATCH-10 / D-15 | GAP-2 asserts the *class contract* (`sticky bottom-0` + `md:static`); jsdom has no layout or scroll engine, so it cannot prove the bar actually pins. `76-CONTEXT.md:125` warns a sticky bar here already needed a dedicated bug-fix phase (v2.4 Phase 33) | Confirmed in UAT test 12 (2026-08-02, pass). Re-test by loading a match with 15+ events at 375px in a real browser, entering edit mode, and scrolling |
| Visual fidelity to the approved sketch (exact pixel/spacing/glyph legibility, not just class-string presence) | MATCH-07/08/10 | The tests assert Tailwind class strings and DOM structure, not rendered pixels — a class can be present while a Tailwind config change silently alters its visual effect | Confirmed in UAT tests 1–6, 10, 11 (2026-08-02, all pass). Re-test by loading a match detail page at desktop and sub-`md` widths against `sketch/timeline-desktop.html` / `timeline-mobile.html` |

---

## Known Sharp Edge

GAP-1's first assertion iterates every constituent class of `BRAND_TABLE_HEADER_CLASS`, which today
is `bg-[#8b1c1c] hover:bg-[#8b1c1c] border-b-0 [&_th]:!text-[#fdecec] [&_th]:font-bold`. That list
includes **`border-b-0`**, a generic utility — so a future, entirely legitimate use of `border-b-0`
inside the timeline would fail this test even with no maroon involved. This is deliberate
over-strictness: the failure mode is a loud, easily-diagnosed red test rather than a silently
reintroduced maroon header. If it ever fires spuriously, narrow the assertion to the
`bg-[#8b1c1c]` / `[&_th]:!text-[#fdecec]` members rather than deleting the guard.

The second assertion is scoped to `class` attributes and inline `backgroundColor` specifically,
**not** to every occurrence of the color — `MatchEventTimeline.tsx:42` legitimately strokes the
football glyph `rgb(139, 28, 28)` (the same maroon, written in rgb() precisely so it does not
collide with a naive grep guard, per the comment at line 30). Verified: the guard passes with that
stroke present.

---

## Validation Sign-Off

- [x] All three submitted gaps have an automated, executed, passing test
- [x] No gap marked SKIP without escalation (none were skipped; none required escalation)
- [x] No implementation file modified — `git status` shows only the two `*.test.tsx` files
- [x] Full frontend gate green, **independently re-run by the orchestrator** (not taken from the
      auditor's report): `npm run lint` (0 errors), `npm run build` (`✓ built in 18.68s`),
      `npx vitest run --no-file-parallelism` — **32 files / 276 tests passed, 0 failed**
      (up from the 271-test baseline; +5 new tests, 0 regressions)
- [x] No watch-mode flags used in any command in this document
- [x] Feedback latency ~254s for full suite, well under any practical CI budget
- [x] `nyquist_compliant: true` set in frontmatter above

**Approval:** approved 2026-08-03 (Nyquist gap-fill pass)

---

## Validation Audit 2026-08-03

| Metric | Count |
|--------|-------|
| Gaps found | 3 |
| Resolved | 3 |
| Escalated | 0 |

Closes the "No D-04 regression guard" item that `STATE.md` → *Open Gaps Carried Into v4.2* listed,
and the informational Anti-Pattern finding in `76-VERIFICATION.md` (the maroon-header rule having no
automated guard). Also closes two gaps that neither the milestone audit nor the phase verifier had
identified: D-15's sticky action bar and D-13's no-`min-width` invariant were both proven only by
one-time greps at verification time, not by tests.
