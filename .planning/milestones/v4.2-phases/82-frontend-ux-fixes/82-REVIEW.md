---
phase: 82-frontend-ux-fixes
reviewed: 2026-08-17T23:50:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - frontend/src/features/import/ImportDialog.tsx
  - frontend/src/features/match/MatchDetailPage.test.tsx
  - frontend/src/features/match/MatchDetailPage.tsx
  - frontend/src/features/match/MatchTable.test.tsx
  - frontend/src/features/match/MatchTable.tsx
  - frontend/src/features/tournament/CupBracketSection.test.tsx
  - frontend/src/features/tournament/CupBracketSection.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.test.tsx
  - frontend/src/features/tournament/LeagueStandingsTable.tsx
  - frontend/src/features/tournament/TournamentDetailPage.test.tsx
  - frontend/src/features/tournament/TournamentDetailPage.tsx
  - frontend/src/features/tournament/TournamentTable.test.tsx
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 82: Code Review Report

**Reviewed:** 2026-08-17T23:50:00Z
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found

## Summary

Reviewed the phase 82 diff against `67f0361..HEAD` for the three named UX defects: VIEW-06
(viewer-role write affordances in `LeagueStandingsTable`), UX-09 (mobile card-stack overflow),
and UX-10 (origin-aware match-detail back navigation). The diff is small, surgical, and matches
the locked decisions in `82-CONTEXT.md` closely — `canWrite` is threaded into `LeagueStandingsTable`
exactly as D-07 describes, all four D-10 entry paths (`MatchTable` desktop row, `MatchTable`
mobile card, `CupBracketSection`'s View link, `ImportDialog`'s post-import navigate) carry
`state: { from: location.pathname } }`, and `MatchTable.tsx:196` gets `truncate min-w-0` on the
whole metadata div per D-02.

Verified independently: `npm run build` (type-check), `npm run lint`, and
`npx vitest run --no-file-parallelism` against all six touched test files all pass green
(90/90 tests). No hardcoded secrets, no dangerous-function usage, no debug artifacts, no empty
catch blocks in the diff.

One WARNING: `resolveBackTarget`'s protocol-relative guard has a real, provable blind spot to a
known browser URL-parsing quirk (backslash-as-slash normalization for special schemes), but the
guard is not exploitable through any of this codebase's actual call sites today — flagged as
defense-in-depth, not a live vulnerability. Two INFO items on minor consistency / robustness gaps
that don't affect current behavior. No BLOCKER-level findings.

## Warnings

### WR-01: `resolveBackTarget`'s protocol-relative guard doesn't reject the backslash variant

**File:** `frontend/src/features/match/MatchDetailPage.tsx:97`
**Issue:** The guard is:
```ts
const isInAppPath = from !== null && from.length >= 1 && from[0] === '/' && from[1] !== '/';
```
This correctly rejects `"//evil.example/x"` (the case the comment names), but per the WHATWG URL
Standard, browsers with a "special" scheme (http/https) treat a leading backslash the same as a
forward slash when resolving a relative reference — `"/\evil.example"` and `"\/evil.example"` are
both parsed as protocol-relative (i.e. they switch into authority/host parsing) exactly like
`"//evil.example"` does. The current check only tests `from[1] !== '/'`, so `from[1] === '\\'`
slips through `isInAppPath = true` and `back.to` would resolve to `"/\evil.example"`.

This is **not exploitable through any call site in this codebase today**: all four places that set
`location.state.from` (`MatchTable.tsx:161,183`, `CupBracketSection.tsx:121`,
`ImportDialog.tsx:447`) source it from `useLocation().pathname`, which the browser has already
URL-parsed and normalized (any backslash a user typed into the address bar would already have been
folded into `//` by the time `location.pathname` is read, which the existing check *does* catch).
So the gap is real but currently dead — it only becomes live if `resolveBackTarget` is later reused
with a value that isn't sourced from an already-normalized `location.pathname` (e.g. a future
query-param or user-editable field). Given the context's explicit ask to "verify the guard is
actually sound," this is worth closing now rather than relying on today's caller discipline to keep
it safe.

**Fix:** Reject both slash characters in the second-character check:
```ts
const isInAppPath =
  from !== null && from.length >= 1 && from[0] === '/' && from[1] !== '/' && from[1] !== '\\';
```

## Info

### IN-01: Import-dialog back-origin choice is undocumented in code

**File:** `frontend/src/features/import/ImportDialog.tsx:447`
**Issue:** `82-CONTEXT.md`'s "Flagged Assumption" section explicitly calls out that applying D-03's
generic rule to the post-import navigate means back lands on `/import` (the dialog's own page)
rather than the tournament/match just created, and says the planner "should either apply the
generic rule and state that choice explicitly in the plan, or raise it as a checkpoint." The code
applies the generic rule (correctly, no special-casing), but carries no comment at the call site
explaining that `/import` is the deliberate, accepted destination — every other D-10 call site in
this diff (`MatchDetailPage.tsx:81-86`, `MatchTable.tsx` via prop threading) has an explanatory
comment; this one doesn't, despite being the one call site context flagged as needing an explicit,
recorded choice.
**Fix:** Add a one-line comment above the `navigate(...)` call noting that `/import` is the
deliberate origin under D-03's generic rule (not a special case), so a future reader doesn't
"fix" it into special-casing the import flow.

### IN-02: `resolveBackTarget`'s adjacency-label rule is exact-match only, not normalized

**File:** `frontend/src/features/match/MatchDetailPage.tsx:103`
**Issue:** `label: from === '/matches' ? 'Matches' : 'Back'` uses strict string equality. If a
future `/matches` page ever adds a query string or trailing slash to its own `location.pathname`
capture (unlikely today since `location.pathname` never includes `search`, but not structurally
prevented), the adjacency case would silently degrade to the generic `"← Back"` label instead of
`"← Matches"` — a cosmetic regression, not a broken link (the `to` value is unaffected). Low risk
today given `location.pathname` for the matches route is always exactly `/matches`, but worth a
short comment noting the exact-match dependency so a future refactor (e.g. adding filters as query
params) doesn't quietly change the label without anyone noticing why.
**Fix:** Optional — a one-line comment is sufficient: `// exact-match; /matches never carries a
query string in this app, so this is safe`.

---

_Reviewed: 2026-08-17T23:50:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
