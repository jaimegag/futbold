# Phase 31: Mobile Layout Fixes - Pattern Map

**Mapped:** 2026-04-25
**Files analyzed:** 6 (3 structural changes + 2 verify-only + 1 shared across 4 pages)
**Analogs found:** 6 / 6

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/features/roster/PlayerTable.tsx` | component | request-response | `frontend/src/features/stats/AggregateStatsTable.tsx` | exact (same fix needed) |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | component | request-response | `frontend/src/features/tournament/LeagueStandingsTable.tsx` | exact (same fix + inner overflow-hidden preserved) |
| `frontend/src/features/stats/StatsPage.tsx` | component | request-response | self (w-48/w-64 → w-full md:w-48/md:w-64) | self-analog |
| `frontend/src/features/match/MatchEventTable.tsx` | component | request-response | `frontend/src/features/stats/AggregateStatsTable.tsx` | exact (already fixed — verify only) |
| `frontend/src/features/match/PlayerStatsTable.tsx` | component | request-response | `frontend/src/features/stats/AggregateStatsTable.tsx` | exact (already fixed — verify only) |
| `RosterPage / TournamentDetailPage / StatsPage / MatchDetailPage` (outer `<div>`) | component | request-response | `frontend/src/features/roster/RosterPage.tsx` line 66 (current) | self-analog — same `p-6` pattern in all four |

---

## Pattern Assignments

### `frontend/src/features/roster/PlayerTable.tsx` (component, request-response)

**Change type:** Add `overflow-x-auto` wrapper around the existing `<div className="rounded-md border">`.

**Analog:** `frontend/src/features/stats/AggregateStatsTable.tsx` lines 82–124

**Current code** (lines 40–78):
```tsx
  return (
    <div className="rounded-md border">
      <Table>
        ...
      </Table>
    </div>
  );
```

**Target pattern** — copy wrapper from `AggregateStatsTable.tsx` line 83:
```tsx
  return (
    <div className="overflow-x-auto">
      <div className="rounded-md border">
        <Table>
          ...
        </Table>
      </div>
    </div>
  );
```

**Rule:** shadcn `<Table>` (not raw `<table>`) lives inside `rounded-md border`; the `overflow-x-auto` is the outermost shell. No other changes to this file.

---

### `frontend/src/features/tournament/TournamentDetailPage.tsx` (component, request-response)

**Change type:** Add `overflow-x-auto` wrapper around the match list table. The inner div retains `overflow-hidden` to preserve border-radius clipping.

**Analog:** `frontend/src/features/tournament/LeagueStandingsTable.tsx` line 66

**Current code** (lines 111–172):
```tsx
          <div className="rounded-md border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-4 py-2 ...">Date</th>
                  <th className="px-4 py-2 ...">Opponent</th>
                  <th className="px-4 py-2 ...">Score</th>
                  <th className="px-4 py-2 ...">Result</th>
                  <th className="px-4 py-2 ...">H/A</th>
                  <th className="px-4 py-2 ...">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                ...
              </tbody>
            </table>
          </div>
```

**Target pattern:**
```tsx
          <div className="overflow-x-auto">
            <div className="rounded-md border overflow-hidden">
              <table className="w-full text-sm">
                ...
              </table>
            </div>
          </div>
```

**Note:** `overflow-hidden` stays on the inner div (it clips the table corners for the border-radius). `overflow-x-auto` must be on the *outer* div. This matches the `LeagueStandingsTable` structure at line 66 where a `<div className="overflow-x-auto">` wraps `<table className="w-full text-sm border-collapse">`.

**Also on this file — page container padding** (line 66):
```tsx
// Current:
<div className="p-6 max-w-5xl mx-auto space-y-6">

// Target:
<div className="px-4 py-6 md:p-6 max-w-5xl mx-auto space-y-6">
```

---

### `frontend/src/features/stats/StatsPage.tsx` (component, request-response)

**Change type:** Two `SelectTrigger` width fixes + page container padding.

**Analog:** Self (no other file has the same Select filter pattern).

**Current code — Season selector** (lines 100):
```tsx
            <SelectTrigger className="w-48">
```

**Target:**
```tsx
            <SelectTrigger className="w-full md:w-48">
```

**Current code — Tournament selector** (line 121):
```tsx
            <SelectTrigger className="w-64">
```

**Target:**
```tsx
            <SelectTrigger className="w-full md:w-64">
```

**Current code — page container** (line 72):
```tsx
    <div className="p-6 max-w-4xl mx-auto">
```

**Target:**
```tsx
    <div className="px-4 py-6 md:p-6 max-w-4xl mx-auto">
```

**Rule:** `md:` is the only breakpoint used in this phase (established in Phase 30, `AppNav.tsx`). Do not use `sm:`.

---

### `frontend/src/features/match/MatchEventTable.tsx` — VERIFY ONLY

**Action:** No code change required.

**Verification:** Line 216 confirms `<div className="overflow-x-auto">` is already present:
```tsx
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
```
This matches the established pattern exactly. (Source: CONTEXT.md D-04, UI-SPEC section 4.)

---

### `frontend/src/features/match/PlayerStatsTable.tsx` — VERIFY ONLY

**Action:** No code change required.

**Verification:** Line 118 confirms `<div className="overflow-x-auto">` is already present:
```tsx
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
```
(Source: UI-SPEC section 5.)

---

### Page Container Padding — All 4 pages

**Change type:** Responsive padding on the outermost `<div>` of each page component.

**Pattern:** `p-6` → `px-4 py-6 md:p-6`. Top/bottom padding unchanged at 24px; horizontal padding drops from 24px to 16px on mobile only.

| File | Current container (line) | Target |
|------|--------------------------|--------|
| `frontend/src/features/roster/RosterPage.tsx` | `<div className="p-6 max-w-5xl mx-auto space-y-4">` (line 66) | `px-4 py-6 md:p-6 max-w-5xl mx-auto space-y-4` |
| `frontend/src/features/tournament/TournamentDetailPage.tsx` | `<div className="p-6 max-w-5xl mx-auto space-y-6">` (line 66) | `px-4 py-6 md:p-6 max-w-5xl mx-auto space-y-6` |
| `frontend/src/features/stats/StatsPage.tsx` | `<div className="p-6 max-w-4xl mx-auto">` (line 72) | `px-4 py-6 md:p-6 max-w-4xl mx-auto` |
| `frontend/src/features/match/MatchDetailPage.tsx` | `<div className="p-6 max-w-3xl mx-auto space-y-8">` (line 148) | `px-4 py-6 md:p-6 max-w-3xl mx-auto space-y-8` |

---

## Shared Patterns

### overflow-x-auto Table Wrapper
**Source:** `frontend/src/features/stats/AggregateStatsTable.tsx` line 83
**Apply to:** `PlayerTable.tsx` (uses shadcn `<Table>`), `TournamentDetailPage.tsx` match list (uses raw `<table>`)

For shadcn `<Table>` (PlayerTable):
```tsx
<div className="overflow-x-auto">
  <div className="rounded-md border">
    <Table>...</Table>
  </div>
</div>
```

For raw `<table>` with `overflow-hidden` inner div (TournamentDetailPage):
```tsx
<div className="overflow-x-auto">
  <div className="rounded-md border overflow-hidden">
    <table className="w-full text-sm">...</table>
  </div>
</div>
```

### Responsive Page Container Padding
**Source:** UI-SPEC.md line 62–65 / CONTEXT.md "Claude's Discretion"
**Apply to:** All four page components' outermost `<div>`
```tsx
// Before:
<div className="p-6 max-w-*xl mx-auto ...">

// After:
<div className="px-4 py-6 md:p-6 max-w-*xl mx-auto ...">
```

### Responsive Select Width
**Source:** UI-SPEC.md section 3
**Apply to:** `StatsPage.tsx` SelectTrigger elements only
```tsx
// Fixed width → full on mobile, fixed on md+
className="w-full md:w-48"   // was w-48
className="w-full md:w-64"   // was w-64
```

### Breakpoint Discipline
**Source:** CONTEXT.md / UI-SPEC.md Responsive Breakpoint Contract
Use `md:` prefix exclusively. Do not introduce `sm:`, `lg:`, or any other breakpoint. This matches Phase 30 `AppNav.tsx` convention.

---

## No Analog Found

None — all files have clear analogs or self-analogs within the existing codebase.

---

## Metadata

**Analog search scope:** `frontend/src/features/` (roster, tournament, stats, match directories)
**Files read:** 9 source files (6 targets + 3 analogs)
**Pattern extraction date:** 2026-04-25
**Breakpoint convention:** `md:` only (768 px) per Phase 30 and UI-SPEC contract
