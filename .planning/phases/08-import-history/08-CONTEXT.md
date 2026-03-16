# Phase 8: Import History - Context

**Gathered:** 2026-03-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Add a read-only log of past CSV imports to the existing ImportPage. Each import records the date, original filename, linked match, and player row count. New imports auto-append a record. The log is display-only — no delete, undo, or re-trigger actions.

Requirements in scope: IMPT-04.

</domain>

<decisions>
## Implementation Decisions

### UI placement
- History table lives on the **existing ImportPage**, below the current description text and "New Import" button — no new nav items or routes
- Section is headed **"Import History"**
- Empty state: muted text **"No imports yet"** (not hidden — section always visible)

### Match display
- Linked match shown as a **text label: opponent + date** (e.g. "vs Rivals FC — Mar 10")
- If the match was deleted after the import: show a **"—" dash** in the match column (log row is kept; FK is nullable or set NULL on delete)
- No clickable link (no match detail page exists yet)

### Table scope and sorting
- All imports shown, **newest-first** (sorted by imported_at descending), **no pagination and no limit**
- **No filtering or search** — plain read-only table per IMPT-04

### Claude's Discretion
- Exact Flyway migration content for the new `import_log` table (V9)
- Whether to use a lightweight `<table>` or TanStack Table for the read-only log (simple `<table>` preferred given no sorting/filtering needed)
- Column width / truncation for long filenames
- Exact date format for "imported at" column

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `CsvImportService.confirm()` (`backend/src/main/java/com/futbold/csvimport/CsvImportService.java`): The hook point — write the log record at the end of `confirm()` before returning `ConfirmResponse`
- `ImportPage.tsx` (`frontend/src/features/import/ImportPage.tsx`): Currently almost empty (heading + description + button) — the history section goes below the existing content
- `useQuery` / TanStack Query: Standard fetch pattern for the history list, same as other list views

### Established Patterns
- New entity/repo/service/controller per feature slice (`com.futbold.csvimport/`) — import log follows the same package
- `ResponseStatusException` from service → `GlobalExceptionHandler` → JSON error response
- `useQuery(['import-log'])` + `invalidateQueries` on successful import confirm — same mutation invalidation pattern used everywhere
- Read-only list endpoint: `GET /api/import-log` returning a list DTO

### Integration Points
- `CsvImportService.confirm()` — add `ImportLogRepository.save(...)` call at end of method
- `ImportPage.tsx` — add `useQuery` call + table render below existing JSX
- New Flyway migration V9: `CREATE TABLE import_log (...)` with FK to `matches(id)` set NULL on delete

</code_context>

<specifics>
## Specific Ideas

- FK from `import_log.match_id` → `matches(id)` ON DELETE SET NULL — this is what allows the "—" dash display when a match is deleted
- Opponent + date text can be composed from the match data fetched via JOIN in the history query (not a separate API call from frontend)

</specifics>

<deferred>
## Deferred Ideas

- None — discussion stayed within phase scope

</deferred>

---

*Phase: 08-import-history*
*Context gathered: 2026-03-16*
