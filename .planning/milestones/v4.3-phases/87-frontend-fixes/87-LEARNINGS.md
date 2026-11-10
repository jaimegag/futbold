---
phase: 87
phase_name: "Frontend Fixes"
project: "Futbold"
generated: "2026-08-31"
counts:
  decisions: 6
  lessons: 5
  patterns: 5
  surprises: 5
missing_artifacts: []
---

# Phase 87 Learnings: Frontend Fixes

## Decisions

### Scroll reset keys on navigation type, never on pathname
`ScrollToTop` resets scroll on `PUSH`/`REPLACE` and preserves it on `POP`, with effect deps
`[location.key, navigationType]`. A blanket scroll-to-top was explicitly rejected.

**Rationale:** React Router mints a fresh `key` for every history entry including a same-pathname
PUSH, so a pathname-keyed effect silently skips the adjacency case (clicking the nav link for the
page you are already on). The initial entry's key is the literal `default` with type `POP`, which
makes "no scroll call on first mount" fall out for free rather than needing a guard.
**Source:** 87-CONTEXT.md (D-01/D-02), 87-01-PLAN.md, ScrollToTop.tsx

### Phase 82's `← Back` landing at the top is an accepted cost, not a bug
The back affordance is a `<Link>`, therefore a PUSH, therefore it resets scroll. No `location.state`
flag was added and it was not changed to `navigate(-1)`.

**Rationale:** Phase 82 D-03 already rejected `navigate(-1)`. Adding navigation state to special-case
one link reintroduces the coupling that decision removed. The browser's own back button is a real POP
and keeps its position, which covers the case users actually hit.
**Source:** 87-CONTEXT.md (D-01), ScrollToTop.tsx doc comment

### Both import tables restyled in place — never swapped to `BrandTable`
`ImportHistoryTable` and `ImportPreviewTable` import `BRAND_TABLE_HEADER_CLASS` /
`BRAND_TABLE_ROW_CLASS` and keep their own markup. No prop was added to `BrandTable`.

**Rationale:** `BrandTable` opens `hidden md:block` (`brand-table.tsx:44`), so adopting it without a
new `md:hidden` card stack deletes each table on phones. For the preview it would also drop the
`max-h-72` cap that keeps the dialog's Confirm/Cancel buttons on screen. Both are real behavior
regressions that ROADMAP criterion 3 itself forbids. This extends the Phase 75 D-11
`LeagueStandingsTable` carve-out to a third and fourth caller.
**Source:** 87-CONTEXT.md (D-03/D-04), 87-02-PLAN.md, 87-02-SUMMARY.md

### Criteria naming unbuilt mechanisms are restated in-phase, not left to assert fiction
ROADMAP criterion 3 and the UX-13 description were rewritten to the property actually delivered,
quoting the original wording and the concrete reason the named mechanism was declined.

**Rationale:** The shared wording named a `BrandTable`/`PageShell` mechanism D-03/D-04 deliberately
did not build — and `PageShell` was *already* applied at `ImportPage.tsx:18`, so half the criterion
was true before the phase began. Following the Phase 85/86 precedent beats letting the roadmap
record work nobody did.
**Source:** 87-CONTEXT.md (D-05), 87-02-SUMMARY.md, commit `9ff2569`

### Test scope capped at thin styling assertions; no import-flow characterization coverage
Exactly 4 and exactly 3 tests, asserting only that rows carry the imported class constants plus the
preserved empty state and height cap.

**Rationale:** CLAUDE.md calibration rule 3 — a guard may not outgrow what it guards. The import
mapping flow being untested is a standing gap recorded in 87-CONTEXT.md's Deferred Ideas,
independent of this phase, and covering it here would have produced a test file larger than the
166-line component for behavior this phase does not touch.
**Source:** 87-CONTEXT.md (D-06), 87-02-PLAN.md

### The oversized test file was named as a residual rather than opening a second gap round
`ImportHistoryTable.test.tsx` (70 lines) outgrew its 54-line subject, breaching both the plan's
must_have and calibration rule 3. It was recorded as NR-87-01 and the phase closed.

**Rationale:** CLAUDE.md calibration rule 2 caps a phase at one gap-closure round, and this phase
had already spent it on CR-01. The substantive risk the metric proxies — characterization creep —
did not occur. Closing it means deleting one of the four tests the plan pinned, which is an operator
decision, not an auditor's.
**Source:** 87-SECURITY.md § Named Residuals, CLAUDE.md calibration rule 2

---

## Lessons

### A test assertion is not a mitigation when the property is invisible to the test framework
Threat T-87-01 named "a green-but-vacuous UX-11 test" and mitigated it with... a test assertion.
That assertion (`tagName === 'SPAN'`, `data-slot="badge"`, class presence) was green over a fix that
did not truncate at all. What actually caught it was a different control entirely: code review plus a
real browser render.

**Context:** This is the single most transferable finding of the phase. jsdom has no layout engine,
so *no* vitest test in this repo can observe truncation painting. When a threat's failure mode is
unobservable to the framework you are mitigating it with, the mitigation is circular.
**Source:** 87-REVIEW.md (CR-01), 87-SECURITY.md § Audit Trail, commit `db6edbc`

### Reason about CSS from computed `display`, not from the element's tag
D-07 argued: "Badge renders a `<span>`, not a `<button>`, so the ordinary `text-ellipsis` route works
directly here." True about the tag, wrong about the display — `badgeVariants` opens with
`inline-flex`, which produces an anonymous non-shrinking box that defeats `text-overflow` by exactly
the mechanism a `<button>`'s UA box does.

**Context:** CLAUDE.md documents this trap only for `<button>` (G-82-B). The generalization is that
any flex container with a bare text child has it. The tag was never the variable.
**Source:** 87-REVIEW.md (CR-01), 87-CONTEXT.md:134-135 (D-07 reasoning)

### "Deviations from Plan: None" is not evidence the feature works
Both SUMMARYs report zero deviations and every acceptance criterion passing on the first attempt.
One of them shipped a defect that made its own requirement not work.

**Context:** Every criterion the plan wrote *was* satisfied. The plan asked for the wrong thing, so
satisfying it perfectly still produced a broken feature. Executor self-reports measure conformance to
the plan, never correctness of the plan.
**Source:** 87-01-SUMMARY.md, 87-02-SUMMARY.md § Deviations from Plan, 87-REVIEW.md

### A plan's must_haves can be mutually unsatisfiable, and nothing checks for that
87-02-PLAN.md pinned *exactly 4 tests* AND "each new test file is smaller than the component it
guards (46 lines)". The component grew to 54 lines during the very restyle the plan specified;
4 meaningful tests with a fixture builder do not fit in 54 lines.

**Context:** Both constraints were checked individually and both were reported satisfied — the
executor reframed 70-vs-54 as "proportional", and the verifier passed it. Neither the plan-checker
nor the verifier tests must_haves against each other.
**Source:** 87-02-PLAN.md:49, 87-02-SUMMARY.md, 87-SECURITY.md (NR-87-01)

### SUMMARY `actuals.tokens` does not measure what PLAN `estimate.tokens` measures
Plan 01 estimated 28,000 tokens and recorded actuals of 2,363; plan 02 estimated 35,000 and recorded
3,936. The executor subagents actually consumed ~228k and ~238k.

**Context: this is project-wide, not a Phase 87 slip.** Every recent pair shows the same mismatch —
85-04 recorded 850 against an estimate of 45,000 (0.02x); 85-01 1,127 against 55,000; 86-01 3,583
against 24,000; 87-01 2,363 against 28,000. Ratios run ~0.02–0.16 across at least 12 consecutive
plans. `estimate-calibrate` ran on 25 samples and returned `factor: 0.5, clamped: true,
confidence: "high"` — the raw factor was below the 0.5 floor and only the clamp stopped it. The
planner reads this file on the next `/gsd-plan-phase`, so it will now halve every estimate on the
strength of samples that are not measuring the same quantity. The clamp is doing real protective work
here; `confidence: "high"` reflects sample *count*, not sample validity.
**Source:** 87-01-PLAN.md:29 / 87-01-SUMMARY.md actuals, 87-02-PLAN.md:35 / 87-02-SUMMARY.md actuals,
`gsd-tools query estimate-calibrate` output, cross-phase sweep of 84-17 through 87-02

---

## Patterns

### Restyle-in-place via the exported class constants
Import `BRAND_TABLE_HEADER_CLASS` / `BRAND_TABLE_ROW_CLASS` and apply them to existing markup, rather
than mounting the `BrandTable` component. Now used by four callers (`LeagueStandingsTable`,
`ImportHistoryTable`, `ImportPreviewTable`, plus the original).

**When to use:** Any table that must adopt the roster treatment but cannot accept `BrandTable`'s
`hidden md:block` (no card stack available) or its lack of a height cap. The export split exists
precisely for this — see `brand-table.tsx`'s D-11 comment at lines 7-15.
**Source:** 87-02-SUMMARY.md tech-stack.patterns, Phase 75 D-11

### In-phase restatement of a criterion that names unbuilt work
Rewrite the criterion in place to the property actually delivered, quoting the original wording, the
concrete reason the named mechanism was declined, and a pointer to shipped evidence.

**When to use:** Whenever a phase deliberately declines a mechanism its own requirement names. Applied
three times this phase — criterion 3 and UX-13 for the `BrandTable` carve-out, then the 87-01
plan-line and must_haves after CR-01 superseded the badge mechanism.
**Source:** 87-02-SUMMARY.md tech-stack.patterns, commits `9ff2569` and `4378729`

### Invert the element-identity assertion: assert which element must NOT carry the behavior
The original D-08 test asserted the truncating element *is* the Badge. The fixed test asserts it is
*not* (`data-slot !== "badge"`) and that a badge ancestor exists and is a different element.

**When to use:** Any test guarding a "this must live on the right element" property. The positive
form passes trivially when the class is on the wrong element that happens to match; the negative form
pins the actual structural requirement.
**Source:** MatchDetailPage.test.tsx:347-364, 87-REVIEW.md (CR-01)

### Browser-proof a layout claim with a localhost harness, not a screenshot of the app
Write a scratch HTML page reproducing the exact utility-class set, serve it with
`python3 -m http.server`, drive it with the Chrome tools, and measure `scrollWidth` vs the cap.

**When to use:** Any claim about overflow, truncation, or flex sizing that jsdom cannot observe.
Two practical notes: `file://` URLs are rejected by the browser tool, so a local HTTP server is
required; and this route needs no auth, unlike driving the real app behind `ProtectedRoute`.
**Source:** this session's CR-01 verification, 87-SECURITY.md § Audit Trail

### Verify a review finding independently before acting on it
CR-01 was confirmed by reading `badgeVariants` and re-measuring in a browser before the fix was
written — which is how the diagnosis got corrected mid-flight.

**When to use:** Always, for any subagent-reported defect. The finding was directionally right and
materially wrong in its stated mechanism; acting on the report verbatim would have shipped a correct
fix attached to an inaccurate record.
**Source:** 87-SECURITY.md § Audit Trail, 87-REVIEW.md § Resolution

---

## Surprises

### The review's diagnosis was right about the defect and wrong about its mechanism
CR-01 stated the badge "grows past `max-w-[12rem]` unbounded". Measurement showed it was capped at
exactly 192px by `overflow-hidden` — but `justify-content: center` centred the non-shrinking flex
item, so the tournament name was clipped at **both ends**, losing its beginning as well as its end.

**Impact:** Worse than reported, and closer to the originating todo's own title ("clips mid-word").
The correction is recorded in 87-REVIEW.md's Resolution section rather than left to propagate.
**Source:** 87-REVIEW.md § Resolution, browser measurement

### The plan's own prohibition caused the defect
87-01-PLAN.md carried an explicit prohibition: "Do not copy Phase 82's G-82-B inner-span pattern into
the badge." That inner-span pattern was exactly the fix required, and is what shipped.

**Impact:** The prohibition was withdrawn in-phase rather than quietly dropped, so a future reader
sees why it was wrong. A prohibition derived from reasoning rather than from a measurement can
actively steer execution into the failure it was written to prevent.
**Source:** 87-01-PLAN.md prohibitions (status: withdrawn), commit `4378729`

### A component growing during its own restyle silently broke a size-ratio must_have
`ImportHistoryTable.tsx` was 46 lines when the plan was written and 54 after the restyle the plan
itself specified. The must_have's baseline moved underneath it.

**Impact:** NR-87-01. Any must_have expressed as a ratio against a file the same plan modifies is
self-invalidating unless the baseline is re-derived at verification time.
**Source:** 87-02-PLAN.md:49, 87-SECURITY.md (NR-87-01)

### Two raw greps produced false alarms during the security audit
`grep -c BrandTable` on `ImportPreviewTable.tsx` returned 1 (a comment explaining why the swap was
declined), and a flow-keyword grep on its test returned 5 (fixture data `status: 'MATCHED'` and
required props `onOverrideChange={vi.fn()}`).

**Impact:** Both were recorded in the audit trail so they are not re-raised next time. Acceptance
criteria written as raw `grep -c ... == 0` are fragile against the very comments that document the
decision they enforce.
**Source:** 87-SECURITY.md § Audit Trail

### Every automated gate was green while the headline requirement was broken
Lint clean, 330 tests passing, build succeeding, verifier scoring 4/4, and UX-11 did not work.

**Impact:** The gates were all necessary and none was sufficient. The only control that caught it was
a reviewer rendering the actual CSS in a browser — a step no gate in this repo performs.
**Source:** 87-VERIFICATION.md, 87-REVIEW.md, 87-SECURITY.md
