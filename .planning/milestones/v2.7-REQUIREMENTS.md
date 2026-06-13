# Requirements: Futbold v2.7

**Defined:** 2026-06-09
**Milestone:** v2.7 Ops Tooling
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v2.7 Requirements

### DB Data Migration

- [x] **OPS-01**: Developer can run an export script that dumps all table data from a Railway Postgres instance to a local `.sql` file
- [x] **OPS-02**: Developer can run an import script that restores an exported `.sql` file into a Cloud SQL instance via Cloud SQL Proxy, with a confirmation prompt before wiping and re-loading data

### CSV Normalization

- [x] **OPS-03**: Developer can run a cleanup script against one or more Google Sheets CSV exports and receive normalized files that the existing `CsvParser` can process without errors
- [x] **OPS-04**: Cleanup script strips trailing empty comma-separated fields from every row (fixes canonical header detection, blank-line loop termination, and sub playerOut regex)
- [x] **OPS-05**: Cleanup script produces output files alongside the originals (e.g. `foo_clean.csv`) without modifying the source file, unless `--in-place` is passed

## Future Requirements

- Script supports schema export in addition to data (for full cold-start migration to a new DB instance with no Flyway history)
- CSV cleanup detects and warns on timestamp format issues (e.g. `MM:SS:00` from Google Sheets time interpretation)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Automated DB sync / scheduled export | One-time migration for now; not worth infrastructure overhead |
| In-app DB admin UI | Scripts suffice for ops tasks; no need to expose DB controls in the web app |
| CSV repair for non-Google-Sheets formats | Parser already handles original SubTime format; only Sheets export quirks targeted |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| OPS-01 | Phase 42 | Complete |
| OPS-02 | Phase 42 | Complete |
| OPS-03 | Phase 43 | Complete |
| OPS-04 | Phase 43 | Complete |
| OPS-05 | Phase 43 | Complete |
