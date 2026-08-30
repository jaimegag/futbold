---
created: 2026-08-30T00:00:00.000Z
title: Import tables are not on the BrandTable treatment — and the two have very different conversion costs
area: frontend
resolves_phase: 87
do_at: Phase 87 (UX-13). Scope the two tables SEPARATELY — ImportPreviewTable is a drop-in swap, ImportHistoryTable is a structural change. See Caution.
files:

  - frontend/src/features/import/ImportPreviewTable.tsx
  - frontend/src/features/import/ImportHistoryTable.tsx
  - frontend/src/components/ui/brand-table.tsx
---

## Problem

UX-13 and ROADMAP criterion 3 say the import tables should "carry the same `BrandTable`/`PageShell`
roster-table treatment as the tables converted in v4.0/v4.1, with no behavior regression to the
existing preview/history flows." That is one sentence covering two components whose conversion
cost differs by roughly an order of magnitude, and the sentence does not say how far the
conversion goes. Filed so the boundary is decided in discussion as a recorded `D-nn`, not
discovered mid-plan once cost is already committed.

## Cause — what's actually on disk (verified 2026-08-30)

`BrandTable` (`frontend/src/components/ui/brand-table.tsx:22`) requires the caller to own a
TanStack instance:

```ts
export interface BrandTableProps<TData> {
  table: TanStackTable<TData>;   // caller keeps owning columns + sorting state
  columnCount: number;
  emptyMessage: string;
  rowClassName?: (row: Row<TData>) => string;
  onRowClick?: (row: Row<TData>) => void;
}
```

Converted reference implementations: `features/roster/PlayerTable.tsx:54`,
`features/match/MatchTable.tsx:156`.

The two import tables are NOT symmetric:

- **`ImportPreviewTable.tsx` (163 lines)** — already imports `useReactTable`, `getCoreRowModel`,
  `flexRender`, `createColumnHelper` AND the shadcn `Table` primitives. It satisfies BrandTable's
  contract today. Conversion is close to a drop-in swap of the `Table`/`TableBody`/`TableRow`
  markup for `<BrandTable table={table} .../>`.
- **`ImportHistoryTable.tsx` (46 lines)** — uses a RAW `<table className="w-full text-sm">` with a
  hand-rolled `<thead>` and no TanStack Table at all. To use BrandTable it must first grow a
  `useReactTable` instance and column definitions. That is a structural rewrite of a 46-line
  component, not a styling pass.

## Decisions to make in discussion

1. Does UX-13 mean **both** tables on `BrandTable`, or "visually consistent" — which
   `ImportHistoryTable` could reach with the brand row/header classes and no TanStack adoption?
2. Does `PageShell` apply here at all? The import view's page-level shell is out of scope as
   written, and the criterion names it without saying what changes.
3. `ImportPreviewTable` carries per-row interactive `Select` overrides (`resolvedOverrides`,
   `onOverrideChange`). "No behavior regression to the existing preview/history flows" is the
   binding constraint — decide whether that needs a test beyond the existing suite.

## Caution

Do not treat this as one uniform conversion because the criterion names the two tables in one
breath. Scoping `ImportHistoryTable` as if it were the same size of change as `ImportPreviewTable`
is the specific way this defect lands over budget.

Per CLAUDE.md the frontend gate applies: `cd frontend && npm run lint && npm run test && npm run build`,
unit suite under `--no-file-parallelism`.
