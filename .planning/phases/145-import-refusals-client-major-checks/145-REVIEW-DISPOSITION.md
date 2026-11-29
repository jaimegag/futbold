---
phase: 145
review: 145-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "Stale line-number citations in files this phase edited (one caused by this phase)"
  - id: IN-01
    severity: info
    disposition: fixed
    title: "Operator-supplied dump path reaches `grep` without `--`"
  - id: IN-02
    severity: info
    disposition: fixed
    title: "Header-less refusal message misdiagnoses the cause"
  - id: IN-03
    severity: info
    disposition: fixed
    title: "Merged comment line left over-long"
open: 0
total: 4
recorded: 2026-11-29T00:00:00.000Z
---

# Phase 145: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | fixed in 671c28c1 (four line-number citations, one in `confirm-target.test.sh`'s section `echo` and three pre-existing ones in `db-import-cloudsql.sh`, `docs/DB-MIGRATION.md` and `confirm-target.test.sh`, replaced with stable anchors that name the prompt, function or variable instead; a cheap prose fix under rule 2(b)) |
| IN-01 | info | fixed | fixed in 671c28c1 (`grep -qE -e PATTERN -- "${file}"` in `pg_refuse_unloadable_dump`; one regression assertion in `confirm-target.test.sh`, 154 to 155 with README updated, red-checked: with the fix reverted it reads `FAIL: dash-leading dump path: refused for the player_positions block`) |
| IN-02 | info | fixed | fixed in 671c28c1 (the no-header refusal now says the file is not a plain-SQL export from the export scripts: empty, custom-format, compressed or unreadable; no test asserts the replaced wording) |
| IN-03 | info | fixed | fixed in 671c28c1 (comment re-wrapped onto two lines) |

After the fixes: `confirm-target.test.sh` 155 passed, 0 failed; `db-migration.integration.test.sh` 72 passed, 0 failed (Docker up, really ran); `doc-links`, `ci-wiring` 41, `db-import-local` 4 and `identity-scrub` 45 all green.

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
