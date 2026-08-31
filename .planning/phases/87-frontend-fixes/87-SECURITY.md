---
phase: 87
slug: frontend-fixes
status: secured
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (high)
threats_open: 0
asvs_level: 1
created: 2026-08-31
---

# Phase 87 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

**Mode:** verify-mitigations. Both PLAN.md files carried a parseable `<threat_model>`
(`register_authored_at_plan_time: true`), ASVS level 1, `block_on: high` — so the register is
treated as complete and each mitigation was verified against the shipped code rather than
re-derived. Per CLAUDE.md calibration rule 4, both registers were deliberately written short and
say so: this phase takes **no untrusted external input**.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| *(none crossed)* | Phase 87 changes class strings, adds one render-null effect component, and edits two planning documents. No endpoint, no input parsing, no new data flow, no network call, no storage, no dependency, no package install (`package.json` / `package-lock.json` untouched). | `Match` and `ImportLogEntry` fields already fetched and rendered by these pages today, behind the existing session auth on `ProtectedRoute` / `ManagerRoute`. |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-87-01 | Tampering | Green-but-vacuous UX-11 test — asserts the truncation class exists but not which element carries it | high | mitigate | **Materialized, then closed by a different control.** The planned D-08 assertion (`data-slot="badge"` + class presence) shipped green over a fix that did not truncate. Code review CR-01 caught it; `c63af0c` inverted the assertion to `data-slot !== "badge"` plus a `closest('[data-slot="badge"]')` ancestor check, and the paint was verified in headless Chrome. Verified at `MatchDetailPage.test.tsx:347-364`. | closed |
| T-87-02 | Denial of Service | Blanket scroll-to-top regressing back navigation on long list pages | high | mitigate | `ScrollToTop.tsx:30` returns early on `POP`; `ScrollToTop.test.tsx` pins the POP branch non-vacuously (3 POP references). Verified. | closed |
| T-87-03 | Tampering | Widening shared `badgeVariants` instead of the call site | high | mitigate | `git diff bef3f3b^..HEAD -- badge.tsx` is empty — byte-identical. `overflow-hidden` and `whitespace-nowrap` both still present (1 each). Verified. | closed |
| T-87-04 | Tampering | `truncate` passed instead of `text-ellipsis`, stripping `badgeVariants` classes via twMerge | medium | mitigate | **Premise restated by CR-01.** `truncate` IS now used — but on an inner `<span>`, not on the Badge, so no twMerge conflict with `badgeVariants` can arise. The Badge's own className is `max-w-[12rem] min-w-0` (`MatchDetailPage.tsx:259`), and the two base classes survive (verified under T-87-03). The threat's actual property — badge base classes not silently stripped — holds. | closed |
| T-87-05 | Repudiation | Same-pathname PUSH skipping the reset via a `pathname`-keyed effect | medium | mitigate | Effect deps are `[location.key, navigationType]` (`ScrollToTop.tsx:32`), not pathname. Verified. | closed |
| T-87-06 | Information Disclosure | Full tournament name unreachable once the ellipsis engages | low | mitigate | `title={match.tournamentName}` present (1); test asserts `textContent` equals the full name — the DOM is not shortened, only the paint. Verified. | closed |
| T-87-07 | Denial of Service | Scroll reset fighting `PlayerDetailPage`'s in-page `scrollIntoView` | low | accept | **Accepted risk now discharged by human verification.** UAT test 1 passed 2026-08-31: the section stayed where the smooth scroll put it. Consistent with inspection — `ScrollToTop` fires only on navigation (`[location.key, navigationType]`), the history effect only on the toggle (`[isHistoryOpen]`, guarded); the trigger sets are disjoint. See Accepted Risks Log AR-87-01. | closed |
| T-87-08 | Denial of Service | `ImportPreviewTable` swapped to `BrandTable` (`hidden md:block`), removing the preview on phones | high | mitigate | Zero `BrandTable` imports and zero `<BrandTable>` elements. The single textual hit is a comment at `ImportPreviewTable.tsx:145` explaining why the swap was declined. Verified. | closed |
| T-87-09 | Denial of Service | `max-h-72` cap dropped, letting a long CSV push Confirm/Cancel off-screen | high | mitigate | `max-h-72 overflow-y-auto border rounded` present exactly once, byte-identical. Verified. | closed |
| T-87-10 | Tampering | Styling pass silently changing import *behavior* with no test to notice | high | mitigate | `git diff` on `ImportDialog.tsx` and `useImportMutations.ts` is empty — both byte-identical. `"No imports yet"` empty state preserved (1). Verified. | closed |
| T-87-11 | Repudiation | Phase closing against a ROADMAP criterion and requirement naming a `BrandTable` mechanism nobody built | high | mitigate | D-05 restatement shipped in `555dda8` for criterion 3 and UX-13. Additionally, the same treatment was applied to the 87-01 plan-line and must_haves in `5e5afc6` after CR-01 superseded the badge mechanism — the identical drift, caught a second time. Verified. | closed |
| T-87-12 | Tampering | Free text in a REQUIREMENTS.md Status cell, stranding UX-13 permanently | medium | mitigate | UX-11/UX-12/UX-13 Status cells all read the exact enum value `Complete`; marked via `requirements mark-complete`, not hand-edited. Verified. | closed |
| T-87-13 | Tampering | A column added to or reordered in ROADMAP.md's Progress table | medium | mitigate | The exact header `\| Phase \| Plans Complete \| Status \| Completed \|` still matches (1). Verified. | closed |
| T-87-14 | Tampering | The maroon value gaining a second, driftable definition | medium | mitigate | Both components import `BRAND_TABLE_HEADER_CLASS` / `BRAND_TABLE_ROW_CLASS` (2 references each); both tests iterate the imported constants, so a hard-coded copy fails rather than passes. Verified. | closed |
| T-87-15 | Repudiation | Test scope creeping into characterization coverage of the untested import flow | medium | mitigate | **Substantively mitigated; one proxy metric breached — see NR-87-01.** No characterization creep: zero `fireEvent`/`userEvent`, zero assertions on `onOverrideChange` or status resolution. Test counts are exactly 4 and exactly 3 as pinned. The line-count proxy is breached on one file. Verified. | closed |
| T-87-16 | Repudiation | A broken repo-relative path shipped in an amended requirement description | low | mitigate | `scripts/__tests__/doc-links.test.sh` run after the ROADMAP edits: `6 passed, 0 failed`. Verified. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `workflow.security_block_on` (high) count toward `threats_open`*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-87-01 | T-87-07 | The scroll reset and `PlayerDetailPage`'s `scrollIntoView` cannot be proven not to fight by any test in this repo — jsdom has no layout engine. Accepted at plan time as `verification: backstop` and routed to human verification. **Discharged 2026-08-31:** UAT test 1 passed in a real browser. | Operator (UAT) | 2026-08-31 |

---

## Named Residuals

Recorded per CLAUDE.md calibration rule 2 — this phase already spent its one gap-closure round on
CR-01, so remaining findings are named rather than opening a second round. **NR-87-01 was
subsequently closed on operator instruction (2026-08-31), which is the specific approval rule 2
requires; no other residual remains.**

| Residual ID | Ref | Finding | Status |
|-------------|-----|---------|--------|
| NR-87-01 | T-87-15 | `ImportHistoryTable.test.tsx` was **70 lines guarding a 54-line component** — it outgrew its subject, breaching 87-02-PLAN.md's must_have ("Each new test file is smaller than the component it guards") and CLAUDE.md calibration rule 3. The sibling file was always fine (76 vs 166). | **CLOSED 2026-08-31, operator-approved.** Resolved without losing coverage: the two class-constant cases (header classes, row classes) were merged into one `it` block asserting both, taking the file to **53 lines against a 54-line subject**. No assertion was dropped — the alternative considered and rejected was deleting the shell-wrapper or D-03a empty-state case outright, either of which would have surrendered a real must_have. The plan's original *exactly 4* count pin is restated in-phase to 3. The substantive threat (characterization creep) never occurred at any point. Verified: `npm run lint` clean, `vitest run src/features/import/` 6/6 green. |

---

## Audit Trail

## Security Audit 2026-08-31

| Metric | Count |
|--------|-------|
| Threats found | 16 |
| Closed | 16 |
| Open | 0 |

**Method:** verify-mitigations (short-circuit path — `threats_open: 0` + `register_authored_at_plan_time: true` + `asvs_level: 1`, so L1 grep-depth is sufficient and no auditor subagent was spawned). Every mitigation was checked against the shipped code, not against SUMMARY self-reports.

**Two false alarms during verification, recorded so they are not re-raised:** a raw `grep -c BrandTable` on `ImportPreviewTable.tsx` returns 1, and a raw flow-keyword grep on `ImportPreviewTable.test.tsx` returns 5. Both are noise — the first is a comment explaining why the swap was declined, the second is fixture data (`status: 'MATCHED'`) and required props (`onOverrideChange={vi.fn()}`). Neither is an import, an element, or a behavioral assertion.

**One threat materialized this phase (T-87-01)** and is the phase's main security lesson: the planned control was a test assertion, the test was green, and the fix did not work. What closed it was a *different* control — code review plus a real browser render. A test assertion is not a mitigation when the property under test is one the test framework cannot observe.
