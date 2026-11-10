---
phase: 87-frontend-fixes
verified: 2026-08-31T05:00:00Z
status: passed
score: 4/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Open /players/:id on a mobile-width viewport, expand the Match History section (fires PlayerDetailPage.tsx:42's scrollIntoView({ behavior: 'smooth', block: 'start' })), then trigger it again after navigating in from a different route (a PUSH, which fires ScrollToTop's window.scrollTo(0, 0))."
    expected: "The two scroll effects do not visibly fight — the page settles at the History section after the toggle-driven smooth scroll, without a competing hard jump back to (0,0) from the route-level reset."
    why_human: "jsdom has no layout engine, so no vitest test in this repo can observe real scroll ordering (CLAUDE.md's G-82-B lesson, restated as the UX-12/ordering backstop). The two effects are triggered by different events (a navigation vs. a state toggle) and are verifiable by code inspection but not by assertion. 87-01-PLAN.md declares this must-have `verification: backstop` and 87-01-SUMMARY.md explicitly routes it here."
    result: pass
    discharged: 2026-08-31 via 87-UAT.md test 1 — operator confirmed in a real browser at mobile width that expanding Match History smooth-scrolls the section into view and it stays there, with no competing jump to the top.
---

# Phase 87: Frontend Fixes Verification Report

**Phase Goal:** Three carried frontend defects are closed with no new product surface — a mid-word-clipped tournament badge, scroll offset bleeding across route navigation, and the import tables' visual inconsistency with the rest of the app.
**Verified:** 2026-08-31T05:00:00Z
**Status:** passed — the one routed human-verification item was discharged by UAT on 2026-08-31 (see `87-UAT.md`)
**Re-verification:** No — initial verification

## Goal Achievement

### Note on plan-vs-code divergence (per the post-execution instruction)

87-01-PLAN.md's must_haves and text still describe the ORIGINAL (pre-CR-01) mechanism —
`className="max-w-[12rem] text-ellipsis"` directly on the `<Badge>`, with the truncating element
asserted to be the Badge's own `SPAN` carrying `data-slot="badge"`. That mechanism was proven not to
truncate in a real browser (`87-REVIEW.md` CR-01) and was superseded in commit `db6edbc`. The
CURRENT, shipped shape is:

```tsx
<Badge variant="secondary" className="max-w-[12rem] min-w-0" title={match.tournamentName}>
  <span className="truncate block min-w-0">{match.tournamentName}</span>
</Badge>
```

`MatchDetailPage.test.tsx` was updated in the same commit to assert the truncating element's
`data-slot` is **not** `"badge"` and that it is an inner `<span>` reached via
`.closest('[data-slot="badge"]')` — the opposite polarity from the plan's original wording. This
verification judges the phase against ROADMAP.md's success criteria (236-239) and the goal, not
against the superseded 87-01-PLAN.md prose, per the task instructions. **87-01-PLAN.md itself was
not edited to reflect CR-01** — unlike ROADMAP criterion 3 (D-05, restated for UX-13), no equivalent
restatement was made for the plan text or for ROADMAP's Wave-1 plan-line summary at
`ROADMAP.md:246`, which still reads "bound the tournament badge... with a `max-w-` literal plus
`text-ellipsis`" without noting the CR-01 supersession. This is a real, if minor, documentation gap:
a future reader of 87-01-PLAN.md alone (not the REVIEW.md Resolution section) would reconstruct the
wrong mechanism. Recorded below as an informational finding, not a blocker — the ROADMAP success
criterion itself (criterion 1) never named a specific CSS mechanism, only the observable property
("bounded deliberately... the truncating element is not a `<button>`... a test asserts which
element carries the truncation class"), and that property holds.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | **ROADMAP criterion 1 (UX-11):** long tournament name on `/matches/{id}` is bounded deliberately (ellipsis), truncating element is not a `<button>`, test asserts *which* element carries the truncation class | ✓ VERIFIED | `MatchDetailPage.tsx:254-256` renders `<Badge className="max-w-[12rem] min-w-0" title={...}><span className="truncate block min-w-0">{...}</span></Badge>`. `badge.tsx` byte-identical (`git diff --exit-code` empty; `git log -1` shows last touch predates phase 87). Test (`MatchDetailPage.test.tsx:330-370`) asserts `tagName==='SPAN'`, `closest('button')===null`, `data-slot !== 'badge'` (i.e. it is the *inner* span, not the flex Badge itself) BEFORE any class assertion, then `classList.contains('truncate')`, then full `textContent`/`title` preservation. Independently re-run: `npx vitest run src/features/match/MatchDetailPage.test.tsx --no-file-parallelism` → 25/25 green. The fix's actual efficacy (ellipsis painting) was verified by the reviewer in real headless Chrome, not jsdom (`87-REVIEW.md` Resolution: before `scrollWidth 220 > 192px cap, clipped both ends, no ellipsis`; after `"Riverbend Autumn Invitation…"`) — this is real behavioral evidence, not presence-only. |
| 2 | **ROADMAP criterion 2 (UX-12):** forward navigation (PUSH/REPLACE) lands at top; POP preserves scroll position | ✓ VERIFIED | `ScrollToTop.tsx` keys a `useEffect` on `[location.key, navigationType]`, returns early on `POP`, otherwise calls `window.scrollTo(0, 0)` (two-arg instant form). Mounted in `App.tsx:37` inside `<BrowserRouter>` above `<Routes>` (line 39), covering `/login`, `/players/:id`, and the `ManagerLayout` shell. Five tests in `ScrollToTop.test.tsx` (initial mount, PUSH cross-path, PUSH same-path/adjacency, REPLACE, POP) — the POP test asserts the origin route's rendered text reappears BEFORE asserting the stub wasn't called (non-vacuous). Independently re-run: `npx vitest run src/components/ScrollToTop.test.tsx --no-file-parallelism` → 5/5 green. Phase 82's `← Back`/`← Matches` `<Link>` affordance untouched (`grep -rn 'navigate(-1)' frontend/src --include='*.ts' --include='*.tsx' \| grep -v '\.test\.'` → 0 hits; `grep -rn 'restoreScroll' frontend/src` → 0 hits). |
| 3 | **Plan-level truth (D3, UX-12/ordering backstop):** the scroll reset does not fight `PlayerDetailPage.tsx:42`'s in-page `scrollIntoView` | ⚠️ Routed to human verification | Declared `verification: backstop` in 87-01-PLAN.md's must_haves; jsdom cannot observe scroll ordering. Code inspection confirms the two effects are on independent triggers (a route navigation vs. an `isHistoryOpen` state toggle) and `PlayerDetailPage.tsx` is untouched by this phase, but per the honest-verifier backstop rule this cannot be marked VERIFIED on inspection alone. See Human Verification section. |
| 4 | **ROADMAP criterion 3 (UX-13, as restated D-05):** both import tables read as the roster treatment (maroon header/row values have exactly one definition), no behavior regression | ✓ VERIFIED | `ImportHistoryTable.tsx` imports `BRAND_TABLE_HEADER_CLASS`/`BRAND_TABLE_ROW_CLASS`, applies to `<tr>` elements, wrapped in `rounded-md border overflow-hidden` inside `overflow-x-auto`; zero `useReactTable`/`createColumnHelper`/`flexRender` calls (`grep -c` → 0); "No imports yet" empty state and `max-w-[200px] truncate` filename cell untouched. `ImportPreviewTable.tsx` applies the same two constants to its existing `TableRow` elements; container className is exactly `"max-h-72 overflow-y-auto border rounded"` (unchanged); `useReactTable`, `resolvedOverrides`/`onOverrideChange`, `STATUS_BADGE`/`ROLE_BADGE` all present unmodified. `brand-table.tsx`, `table.tsx`, `ImportDialog.tsx`, `useImportMutations.ts`, `badge.tsx` all byte-identical (`git diff --exit-code` on all five, empty). Two new test files pass: `ImportHistoryTable.test.tsx` 4/4, `ImportPreviewTable.test.tsx` 3/3 (independently re-run). ROADMAP.md criterion 3 and REQUIREMENTS.md's UX-13 bullet both restated in-phase (D-05) to the property actually delivered, with rationale and evidence pointers inline — `bash scripts/__tests__/doc-links.test.sh` passes (69/69 cited paths resolve), REQUIREMENTS.md Status cell and checkbox vocabulary untouched (`Complete`, valid enum value), ROADMAP Progress-table header byte-identical. |
| 5 | **ROADMAP criterion 4:** `cd frontend && npm run lint && npm run test && npm run build` passes | ✓ VERIFIED | Independently re-run in this verification: `npm run lint` — clean, zero output. `npm run test -- --no-file-parallelism` (targeted: all 4 phase-touched files) — 37/37 passed. `npm run build` — `tsc -b && vite build` succeeded (784.93 kB main chunk, pre-existing >500kB warning unrelated to this phase). Full-suite counts from 87-02-SUMMARY.md (36 files / 330 tests) were not independently re-run in full per the calibration note (orchestrator already ran it post-CR-01-fix); the phase-touched-file subset was re-run directly as the higher-value check. |

**Score:** 4/4 ROADMAP criteria verified (criterion 2's sub-truth D3 routed to human verification, not counted as a failure).

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/src/features/match/MatchDetailPage.tsx` | Tournament badge call site bounded, truncation on inner span (post-CR-01 shape) | ✓ VERIFIED | Confirmed lines 254-256 match the CR-01 Resolution's fix exactly. |
| `frontend/src/features/match/MatchDetailPage.test.tsx` | Element-identity test for the truncating element, post-CR-01 polarity (`data-slot !== 'badge'`) | ✓ VERIFIED | `describe('MatchDetailPage tournament badge truncation (UX-11, D-07/D-08)')` at line 330; assertions confirmed at lines 346-370. |
| `frontend/src/components/ScrollToTop.tsx` | Render-null effect component keyed on nav type + history key | ✓ VERIFIED | 33 lines, exports `ScrollToTop`, matches spec exactly. |
| `frontend/src/components/ScrollToTop.test.tsx` | Five tests over a real `MemoryRouter` | ✓ VERIFIED | 5/5 passing, independently re-run. |
| `frontend/src/App.tsx` | `<ScrollToTop />` mounted inside `<BrowserRouter>`, above `<Routes>` | ✓ VERIFIED | Line 37, between `<BrowserRouter>` (36) and `<Routes>` (39). |
| `frontend/src/features/import/ImportHistoryTable.tsx` | Restyled in place, no TanStack | ✓ VERIFIED | Confirmed by direct read + grep. |
| `frontend/src/features/import/ImportHistoryTable.test.tsx` | NEW, thin styling assertions | ✓ VERIFIED | 4/4 passing. |
| `frontend/src/features/import/ImportPreviewTable.tsx` | Restyled in place, container/behavior untouched | ✓ VERIFIED | Confirmed by direct read + grep. |
| `frontend/src/features/import/ImportPreviewTable.test.tsx` | NEW, thin styling assertions | ✓ VERIFIED | 3/3 passing. |
| `.planning/ROADMAP.md` | Criterion 3 restated in-phase (D-05) | ✓ VERIFIED | Confirmed text at line 238. |
| `.planning/REQUIREMENTS.md` | UX-13 bullet restated in-phase (D-05), checkbox/Status untouched | ✓ VERIFIED | Confirmed lines 75-79, 157-159. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `App.tsx` | `ScrollToTop.tsx` | import + JSX mount | WIRED | Import at line 2, element at line 37. |
| `ScrollToTop.tsx` | `react-router-dom` | `useLocation`/`useNavigationType` | WIRED | Confirmed hooks imported and used. |
| `ImportHistoryTable.tsx` | `brand-table.tsx` | `BRAND_TABLE_HEADER_CLASS`/`BRAND_TABLE_ROW_CLASS` import | WIRED | Applied to `<tr>` header and data rows. |
| `ImportPreviewTable.tsx` | `brand-table.tsx` | same two constants | WIRED | Applied to `TableRow` header and body rows; `brand-table.tsx` itself untouched (no new prop). |
| `MatchDetailPage.tsx` badge | `badge.tsx` | `Badge` component, `className` prop | WIRED | Truncation moved off the flex `Badge` onto an inner `<span>`; `badge.tsx` unmodified. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| UX-11 targeted test suite | `npx vitest run src/features/match/MatchDetailPage.test.tsx --no-file-parallelism` | 25/25 passed | ✓ PASS |
| UX-12 targeted test suite | `npx vitest run src/components/ScrollToTop.test.tsx --no-file-parallelism` | 5/5 passed | ✓ PASS |
| UX-13 targeted test suites | `npx vitest run src/features/import/ImportHistoryTable.test.tsx src/features/import/ImportPreviewTable.test.tsx --no-file-parallelism` | 4/4 + 3/3 passed | ✓ PASS |
| Frontend lint gate | `npm run lint` | clean, zero output | ✓ PASS |
| Frontend build gate | `npm run build` | `tsc -b && vite build` succeeded | ✓ PASS |
| Doc-links gate (ROADMAP/REQUIREMENTS edits) | `bash scripts/__tests__/doc-links.test.sh` | 6/6 passed, 69/69 paths resolve | ✓ PASS |
| `badge.tsx` byte-identical | `git diff --exit-code -- frontend/src/components/ui/badge.tsx` | no output | ✓ PASS |
| `brand-table.tsx`, `table.tsx`, `ImportDialog.tsx`, `useImportMutations.ts` byte-identical | `git diff --exit-code` on all four | no output | ✓ PASS |
| No production `navigate(-1)` / `restoreScroll` | two `grep -rn` commands | zero hits both | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| UX-11 | 87-01-PLAN.md | Tournament badge bounded, element-identity test | ✓ SATISFIED | Truth #1 above; REQUIREMENTS.md:66 `[x]`, traceability table `Complete`. |
| UX-12 | 87-01-PLAN.md | Scroll resets on PUSH/REPLACE, preserves on POP | ✓ SATISFIED | Truth #2 above; REQUIREMENTS.md:71 `[x]`, traceability table `Complete`. |
| UX-13 | 87-02-PLAN.md | Import tables read as roster treatment | ✓ SATISFIED | Truth #4 above; REQUIREMENTS.md:75 `[x]`, traceability table `Complete`. |

No orphaned requirements — REQUIREMENTS.md's `Phase 87` grep hits exactly UX-11/12/13, matching both plans' `requirements:` frontmatter.

### Anti-Patterns Found

None. Scanned all five phase-modified production files (`MatchDetailPage.tsx`, `ScrollToTop.tsx`, `App.tsx`, `ImportHistoryTable.tsx`, `ImportPreviewTable.tsx`) for `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER`/stub patterns — zero hits (one incidental match on the pre-existing, unrelated `placeholder=` prop on a shadcn `SelectValue` in `ImportPreviewTable.tsx`, which is a real UI prop, not a stub marker).

### Informational Findings (non-blocking)

1. **87-01-PLAN.md's must_haves/prose still describe the pre-CR-01 mechanism.** See the "Note on plan-vs-code divergence" section above. Does not affect the ROADMAP success criterion, which the shipped code satisfies. Recommend a short addendum note in 87-01-PLAN.md or ROADMAP's Wave-1 plan-line pointing to `87-REVIEW.md`'s CR-01/Resolution, mirroring the D-05 treatment already applied to criterion 3 — at the developer's discretion, not required to close the phase.
2. **The three folded todos are still in `.planning/todos/pending/`**, not moved to `.planning/todos/completed/` as 87-CONTEXT.md's closing line specifies ("All three should be moved to `.planning/todos/completed/` at phase close"). This is phase-close bookkeeping, not a must-have in either PLAN.md, and is naturally sequenced after this verification passes — noted so it isn't dropped.
3. **ROADMAP's Phase 87 checkbox is still `[ ]` and the Progress table reads `2/2 | In Progress`**, per this project's standing convention (CLAUDE.md § "Phase completion is NOT automatic") — expected at this point in the workflow, not a gap.

## Human Verification Required

### 1. UX-12/ordering backstop — ScrollToTop vs. PlayerDetailPage's scrollIntoView

**Test:** Open `/players/:id` on a mobile-width viewport. Navigate to it via a fresh route change (a PUSH — e.g. click into it from `/roster`), then expand the "Match History" section, which fires `PlayerDetailPage.tsx:42`'s `historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })`.

**Expected:** The page settles smoothly at the History section with no visible fight against `ScrollToTop`'s route-level `window.scrollTo(0, 0)` reset — i.e., the navigation-triggered reset (which already ran on mount, before the toggle) does not re-fire or override the toggle-triggered smooth scroll.

**Why human:** jsdom has no layout engine, so no vitest test in this repo can observe real scroll ordering (the same limitation CLAUDE.md's G-82-B lesson describes). The two effects fire on independent triggers — a route navigation (`ScrollToTop`) and a state toggle (`isHistoryOpen`) — which code inspection confirms are decoupled, but 87-01-PLAN.md explicitly declares this must-have `verification: backstop` and both 87-01-SUMMARY.md and 87-02-SUMMARY.md route it to this checkpoint by name.

## Gaps Summary

No blocking gaps. All four ROADMAP success criteria are met by the current (post-CR-01) codebase, verified directly against source files and by independently re-running every test file the phase touched plus the full lint/build gate. One plan-level must-have (D3, the UX-12/ordering backstop) is explicitly non-inferable from static inspection and is routed to human verification per its own `verification: backstop` declaration — this is a routing decision the plan itself made, not a defect found during this verification. Two informational findings (stale plan prose describing the superseded pre-CR-01 badge mechanism; todos not yet archived) are recorded for awareness but do not block phase completion.

---

*Verified: 2026-08-31T05:00:00Z*
*Verifier: Claude (gsd-verifier)*

---

## Human Verification Discharged (2026-08-31)

The single `human_needed` item — the UX-12 ordering backstop — **passed**. The operator confirmed in
a real browser at mobile width that expanding Match History smooth-scrolls the section into view and
it stays there, with no competing hard jump to the top from the route-level reset.

This is consistent with code inspection: `ScrollToTop` keys on `[location.key, navigationType]` and
fires only on navigation; `PlayerDetailPage`'s history effect keys on `[isHistoryOpen]`, guarded by
`if (isHistoryOpen)`, and fires only on the toggle. The trigger sets are disjoint — no single event
fires both, and on arrival `isHistoryOpen` is `false`, so `scrollIntoView` never runs on mount.

Threat T-87-07 (accepted risk AR-87-01 in `87-SECURITY.md`) is discharged by this result.

**Verification status: passed. 4/4 success criteria met, 0 gaps, 0 open threats.**

One named residual is carried forward, not resolved: **NR-87-01** — `ImportHistoryTable.test.tsx` is
70 lines guarding a 54-line component, breaching 87-02-PLAN.md's "smaller than the component it
guards" must_have and CLAUDE.md calibration rule 3. The substantive threat it proxies
(characterization creep into the untested import flow) did not occur. Recorded in `87-SECURITY.md`
§ Named Residuals; closing it means dropping one of the four tests the plan pinned, which is an
operator call.
