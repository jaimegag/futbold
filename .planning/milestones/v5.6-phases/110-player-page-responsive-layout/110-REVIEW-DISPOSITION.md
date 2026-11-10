---
phase: 110
review: 110-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Test commentary still justifies assertions by a \"phone branch\" / \"desktop formula\" that no longer exists"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "DOT_ALPHA comment claims pitch labels are \"well under 18px\", which is false for single-column and player-page cards"
  - id: IN-03
    severity: info
    disposition: skipped
    title: "WR-01 fix left-aligns the lone Select on the All Time tab from `md` up (was centred); not browser-checked"
  - id: R1-WR-01
    severity: warning
    disposition: fixed
    title: "At `md` and wider the dropdown menu is still narrower than its own content (preserved from Phase 109 by `md:w-auto`)"
  - id: R1-IN-01
    severity: info
    disposition: fixed
    title: "`useIsPhoneViewport` still subscribes to `matchMedia` when `sizing=\"fluid\"` makes its result irrelevant"
  - id: R1-IN-02
    severity: info
    disposition: fixed
    title: "F1 pins class strings, not the property that failed"
open: 0
total: 6
recorded: 2026-09-28T03:05:00.000Z
---

# Phase 110: Code Review Disposition

The current `110-REVIEW.md` (re-review after 110-03, commit `585af6f6`) reuses the ids IN-01 and IN-02 for
different findings. The first review's rows (committed at `51606d64`) are kept below under an `R1-` prefix so
their recorded decisions are not dropped by the id collision.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | fixed | 0b4eb694: C10 and threshold comments reworded to the VIEW-18 single cqw sizing; inert matchMedia mocks kept with a note that they guard a reintroduced viewport gate; assertions unchanged |
| IN-02 | info | fixed | 0b4eb694: DOT_ALPHA comment now states the real label range (7px to ~27px) held to the stricter 4.5:1 bar |
| IN-03 | info | skipped | accepted at UAT test 3 (110-UAT.md): user browser-checked the All Time tab at md+ and kept the Select left-aligned to the card; no md:justify-center |
| R1-WR-01 | warning | fixed | de254f77: md:w-auto dropped from the filter row; live-confirmed at desktop (was: Season menu 101px, Clear 47px past edge) |
| R1-IN-01 | info | fixed | dissolved by 110-03 (G-110-4 / VIEW-18), where the viewport hook was removed with the viewport gate, so no idle listener remains, f8cc4d66 |
| R1-IN-02 | info | fixed | de254f77: F1 now pins the absence of md:w-auto, the class behind WR-01; red-checked |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
