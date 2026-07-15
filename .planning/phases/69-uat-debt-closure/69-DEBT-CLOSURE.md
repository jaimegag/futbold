# DEBT-01 — Phase 58 Null-Date UAT Items: Formal Closure

**Phase:** 69 — UAT Debt Closure
**Requirement:** DEBT-01
**Date:** 2026-07-15
**Status:** ✅ RESOLVED — both items formally closed as test-covered
**Authoritative record for:** Phase 58 UAT Test 3 and Test 5 (see `.planning/milestones/v3.3-phases/58-table-a11y-null-date-sort/58-UAT.md`)

---

## What is being closed

Two Phase 58 UAT items were left **`blocked`** (not failed) and carried forward through v3.4/v3.5:

- **Test 3 — `/matches` null-date rows always sort last.** Toggling the Date column sort ascending *and* descending must keep no-date match rows pinned at the bottom.
- **Test 5 — detail pages tolerate a missing date.** The match detail page and a tournament's match list must render `—` for a dateless match rather than crashing or blanking.

### Why they were blocked, not failed

A dateless match is **non-creatable through the manual UI**: `matches.match_date` is `NOT NULL` and Date is a mandatory field on the match form. The only path that could yield a null `matchDate` is the CSV / external-match import, and per the Phase 58 product decision the importer now **rejects** a dateless CSV with a clear `400` (fixed in `e106692`). So a manual tester cannot reach these scenarios — they are unreachable by hand, and are instead covered by **automated tests** (Test 3) and **compile-time null guards + build** (Test 5). DEBT-01 closes them on that evidence; no dateless-match creation surface is added (explicitly declined).

---

## Evidence

### Fresh suite run (2026-07-15)

Command (repo root): `cd frontend && npm run lint && npm run test && npm run build`

| Step | Result |
|------|--------|
| `npm run lint` (eslint) | ✅ passed, clean |
| `npm run test` (vitest run) | ✅ **19 test files, 146 tests passed** (0 failed), 3.47s |
| `npm run build` (tsc type-check + vite build) | ✅ passed — built in 8.21s |

`MatchTable.test.tsx` ran **12 tests, all passing**.

### Test 3 — direct runtime unit test ✅

`frontend/src/features/match/MatchTable.test.tsx:91`

```
it('sorts null matchDate rows last in ascending AND descending order', () => { … })
```

The test builds a synthetic table containing a `matchDate: null` row (`'No Date FC'`) alongside dated rows and asserts the null-date row is the **last body row in both the default descending order and after toggling to ascending**. This is a direct behavioral assertion of the Test 3 requirement, and it passes in the run above. **Test 3 is genuinely runtime-covered.**

### Test 5 — compile-time null guards + build ✅ (forward-defense)

The WR-01 null guards that satisfy Test 5 are present in both detail pages and compile cleanly (proven by the green `npm run build` / tsc type-check above):

- `frontend/src/features/match/MatchDetailPage.tsx:213` — `{match.matchDate ? format(parseISO(match.matchDate), 'EEEE, MMMM d, yyyy') : '—'}`
- `frontend/src/features/tournament/TournamentDetailPage.tsx:150` — `if (!match.matchDate) return '—';`
- `frontend/src/features/tournament/TournamentDetailPage.tsx:52` — null-last sort in the tournament's match list (`if (a.matchDate == null) return 1;`)

These render `—` for a null `matchDate` instead of crashing or blanking, satisfying Test 5.

### Evidence asymmetry (stated honestly)

- **Test 3** rests on a **direct runtime unit test** — the strongest form of coverage.
- **Test 5** rests on **compile-time null guards + a passing build** (forward-defense). There is no runtime render test asserting the `—` output, because the null-date detail scenario is **unreachable via the UI** (a dateless match cannot be created). Adding such a render test was considered and **declined** for this phase — it would touch `frontend/` code, beyond DEBT-01's documentation-only boundary. It remains a possible future hardening task.

---

## Scope confirmation

- **No `frontend/` or backend product code was changed** by this closure — `git status --porcelain frontend backend` was empty after the evidence run. Documentation/verification only.
- **No new UI or API surface** was added. A dateless match **remains non-creatable via the manual UI** (`match_date` stays `NOT NULL`; Date is a mandatory form field).
- The frontend suite was re-run purely as fresh evidence, not to support any code change.

---

## Resolution

Both Phase 58 UAT items are **formally closed as test-covered**:

| Item | Evidence | Status |
|------|----------|--------|
| Test 3 — `/matches` null-date rows sort last | `MatchTable.test.tsx:91` (runtime unit test, passing) | ✅ Resolved |
| Test 5 — detail pages tolerate a missing date | WR-01 guards (`MatchDetailPage.tsx:213`, `TournamentDetailPage.tsx:150`/`:52`) + green build | ✅ Resolved |

This document is the authoritative closure record. The archived `58-UAT.md`, `STATE.md` (Deferred Items), and `REQUIREMENTS.md` (DEBT-01) are updated to point here.
