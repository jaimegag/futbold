---
phase: 116
review: 116-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Position codes are frozen to whatever `squad_size` held at import time, and `squad_size` is editable and defaults to 9"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "CLAUDE.md still describes the IT container count as seven in present tense"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "CsvImportServiceTest import block is out of order and mixes fully qualified names with the new static imports"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "The PITCH comment still claims the coordinates are \"copied verbatim\" from the sketch reference"
  - id: IN-04
    severity: info
    disposition: skipped
    title: "The V16 collision pre-check measured prod Cloud SQL only"
open: 0
total: 5
recorded: 2026-10-07T02:02:19.044Z
---

# Phase 116: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | fixed in 884a672a (v5.9 audit cleanup, operator chose the import-step format note over a 409 that would contradict Phase 117's 9->7->9 correction decision) |
| IN-01 | info | fixed | fixed in 614a0f6b (v5.9 audit cleanup; also scripts/__tests__/README.md) |
| IN-02 | info | fixed | fixed in 614a0f6b (v5.9 audit cleanup) |
| IN-03 | info | fixed | fixed in 614a0f6b (v5.9 audit cleanup) |
| IN-04 | info | skipped | review: no fix required (designed fail-loud); local dev DB since verified V16+V17 applied successfully (2026-10-09); Railway still unmeasured |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
