# Phase 96 — UI Review

**Audited:** 2026-09-16
**Baseline:** `96-UI-SPEC.md` (approved, 7/7 checker PASS)
**Screenshots:** not captured — Playwright browsers are not installed locally (`npx playwright install` required), and the phase's three audited surfaces (position picker, pitch diagram, position-breakdown matrix) all sit behind `ProtectedRoute` auth, so a screenshot would only have shown the login page. Audit is code-only, cross-checked against the phase's own end-of-phase UAT record (4/4 passed per `git log`: "test(96): complete UAT - 4 passed, 0 issues") which did exercise the real browser at the four deferred human-check questions (picker badges, 360px reflow, pitch dot placement, matrix column order).

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Zero new copy introduced; spec explicitly scoped this out and code confirms it. |
| 2. Visuals | 4/4 | New codes route through identical, unmodified visual paths (Badge, PitchView dot, matrix cell) — no new component, no divergence found. |
| 3. Color | 4/4 | `LCM`/`RCM` correctly join `mid` (green) group in both `POSITION_GROUP` and pitch-dot `GROUP_RGB`; no new color value added. |
| 4. Typography | 4/4 | New codes are fixed 3-char strings using the existing size/weight rules verbatim (`size < 30 ? 7 : 8.5`, `text-xs`/`font-medium` badge, `font-bold`/`leading-none` dot label) — confirmed at the exact cited line. |
| 5. Spacing | 4/4 | Pitch coordinates (`[32,31]`/`[68,31]`) and `COLUMN_RANK` positions match D-96-06/07 exactly, byte-for-byte against the plan; correctly treated as layout percentages, not spacing-scale tokens. |
| 6. Experience Design | 3/4 | Import-side stays permissive by deliberate decision (D-96-08); this reopens the pre-existing asymmetry where an unrecognized position code 400s later in the manual stats editor (`StatsService.java:64`) — explicitly accepted as NAMED RESIDUAL R-96-01, not a defect of this phase, but real user-facing risk once a 9v9 file emits an unanticipated code. |

**Overall: 23/24**

---

## Top 3 Priority Fixes

Given the scope note (vocabulary/data change slotting into already-shipped, unchanged UI — no new component, color, size, or copy), there is very little surface area to find genuine defects in. The three items below are the only things worth tracking; none of them block shipping.

1. **R-96-01 residual (already named, not closed)** — user impact: if a future 9v9 SubTime export emits a position code SubTime uses that the app hasn't anticipated (something other than `LF`/`RF`), the import silently stores it, and the manager only discovers the problem later when editing that match's stats triggers a `400 Invalid position: X` from `StatsService.java:64`. Concrete fix (already deferred, correctly, per D-96-08): when the manager eventually reports a real unanticipated code from a live 9v9 file, add it to `POSITION_CODE_TRANSLATION` or to the vocabulary — do not add speculative validation now with zero real data to validate against.
2. **Stale wording sweep — VERIFIED by the orchestrator, three sites remain.** The context doc flagged four "14-code" stale-wording sites (`position.test.ts:15`, `PositionBreakdownTable.tsx:7`, `PositionBreakdownTable.test.tsx:132`, `PositionTest.java`). A sweep of `backend/src frontend/src scripts *.md` for `fourteen|14 code|14-code|14 position` confirms **all four flagged sites are clean** — that part of the phase is fully closed. It also surfaced **three stale sites that were never on the flagged list**, all in SQL comments:
   - `scripts/seed-demo.sql:27` — "preferred positions — 14-code vocabulary, spread across all 4 groups"
   - `scripts/seed-demo.sql:175` — "Tournament 1 keeps the wider 14-code spread"
   - `scripts/__tests__/db-migration-fixture.sql:24` — "canonical 14-code vocabulary only"

   Comment-only, zero runtime effect, and both files' actual position data is still valid (a 14-code subset of a 16-code vocabulary). The misleading word is "canonical" in the fixture comment, which now describes a vocabulary that no longer exists. Fix is a three-line comment edit whenever those files are next touched; not worth its own commit.
3. **Real-browser pitch legibility at 360px/390px is explicitly deferred to Phase 98 (STAT-17), not this phase.** Flagging only so it isn't lost: UC-1's three-dot advanced-mid line (`LCM`/`CAM`/`RCM` at 18% offset, closer together than the back three's 16%) is a jsdom-unobservable layout concern that this phase's own UAT covered qualitatively but not at the specific 360/390px breakpoints. Not a finding against this phase — correctly scoped elsewhere.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
No new UI copy anywhere in this phase — position codes render as raw 2-3 character codes through existing paths (`PositionBadge.tsx:21` `{position}`, pitch dot `title={title}` format unchanged). Spec's Copywriting Contract table is "Not applicable" across every row and code confirms nothing contradicts it — no CTA, empty state, error state, or destructive-confirm surface touched.

### Pillar 2: Visuals (4/4)
`PositionBadge.tsx` renders `LCM`/`RCM` through the identical `<Badge variant="outline">` path every other code uses (`frontend/src/features/roster/PositionBadge.tsx:19-26`). `PositionBreakdownTable.tsx`'s hand-rolled `<table>`/`PitchView` markup is unmodified in shape — only the two `Record` maps gained entries, as the spec's Component Inventory caveat required (no shadcn `Table`/`Button` substitution introduced). No icon-only-button or focal-point concern arises — this phase adds no interactive element, only two more instances of an existing toggle-button pattern.

### Pillar 3: Color (4/4)
`POSITION_GROUP` (`PositionBadge.tsx:7`): `LCM: 'mid', RCM: 'mid'` — correct group per D-96-05. `GROUP_CLASSES.mid` (`:15`) is unchanged (`bg-green-100 text-green-700 border-green-300` / selected `bg-green-500 text-white border-green-600 font-semibold`) — no new Tailwind color token introduced. Pitch-dot fill for the `mid` group and the matrix's monochrome red heat ramp are both untouched by this phase (grep confirms zero edits to `GROUP_RGB`/`DOT_ALPHA`/heat-cell rgba logic). 60/30/10 distribution is unaffected since no new chrome/surface was added — this phase only widens an existing enum's membership.

### Pillar 4: Typography (4/4)
Pitch dot label sizing rule at `PositionBreakdownTable.tsx:153` — `const fontSize = size < 30 ? 7 : 8.5;` — verbatim, unmodified, and applies unconditionally to all 16 codes including the two new ones (same length class as `CDM`/`CAM`/`LCB`/`RCB`, which already render correctly). Badge text uses the unmodified `badgeVariants` default (`text-xs`/`font-medium`). No new font size, weight, or line-height was introduced — grep of the diff-affected files shows zero changes to any `text-`/`font-` class.

### Pillar 5: Spacing (4/4)
`PITCH` map (`PositionBreakdownTable.tsx:23-24`): `LCM: [32, 31], RCM: [68, 31]` — matches D-96-06's locked values exactly, correctly implemented as raw percentage-layout coordinates rather than snapped to the 8-point spacing scale (spec explicitly carved out this exception). `COLUMN_RANK` band (`:41`): `LM: 6, CDM: 7, CM: 8, LCM: 9, CAM: 10, RCM: 11, RM: 12` — matches D-96-07 exactly. The picker's `gap-2` spacing is untouched (spec confirms this is the existing token, unmodified).

### Pillar 6: Experience Design (3/4)
State coverage: this phase touches no query/fetch/mutation and inherits all empty/loading/error/populated states from unmodified code, as the spec's UI Considerations correctly document (24 of 31 probed considerations dismissed on exactly this basis). The one genuine, if intentionally accepted, experience gap is the asymmetry described in D-96-08/R-96-01: CSV import validates nothing on unrecognized position codes, while the manual stats editor (`StatsService.java:64`) validates strictly and 400s. This is a pre-existing asymmetry this phase deliberately does not close (reasonable — there is no real 9v9 export data yet to validate against), but it is the one place a future user (the one manager) could hit a confusing failure mode disconnected in time from its cause (import succeeds silently, edit fails later). Scored 3/4 rather than 4/4 because this is a real, named, user-reachable inconsistency, not because the phase mishandled anything — R-96-01 is correctly tracked as an accepted residual, not a defect.

---

## Files Audited
- `frontend/src/features/roster/PositionBadge.tsx`
- `frontend/src/features/stats/PositionBreakdownTable.tsx`
- `frontend/src/types/player.ts`
- `backend/src/main/java/com/futbold/player/Position.java`
- `backend/src/main/java/com/futbold/csvimport/CsvImportService.java` (via SUMMARY citations)
- `96-UI-SPEC.md`, `96-CONTEXT.md`, `96-01-SUMMARY.md`, `96-02-SUMMARY.md`, `96-01-PLAN.md`, `96-02-PLAN.md` (read for baseline and provenance)
