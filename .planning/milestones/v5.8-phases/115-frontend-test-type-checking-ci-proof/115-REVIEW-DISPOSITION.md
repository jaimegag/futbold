---
phase: 115
review: 115-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Same-basename test pairs are still silently skipped; the `files` entry fixes only today's pair"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "`GetLinkDialog.test.tsx` PLAYER fixture is untyped, so `positions` infers as `never[]`"
  - id: IN-02
    severity: info
    disposition: skipped
    title: "`src/**/*.d.ts` include glob matches nothing today"
open: 0
total: 3
recorded: 2026-10-05T02:26:16.459Z
---

# Phase 115: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | quick-261004-5ta `8d08b31c`: CupBracketSection.test.ts renamed to cupBracketPenaltyGuard.test.ts, `files` entry dropped; red-check on CupBracketSection.test.tsx reds `tsc -b` |
| IN-01 | info | fixed | quick-261004-5ta `8d08b31c`: PLAYER/PLAYER_B typed `Player`, renderDialog/setProps take `Player \| null` |
| IN-02 | info | skipped | Harmless forward-compat glob (D-02 allowed it); no change, operator agreed 2026-10-04 |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
