---
phase: 156
review: 156-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: fixed
    title: "A-4 sends first-time setup to the C-1 Step 3 command, which stores a wrong password there"
  - id: WR-02
    severity: warning
    disposition: fixed
    title: "C-1 Step 3 clears PW even when the add fails"
open: 0
total: 2
---

# Phase 156 — Code Review Disposition

Both findings are fixed in the phase under CLAUDE.md rule 2(b), in one commit, `7e3c4cfc`. It is a docs-only fix, so it needs no test.

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | fixed | A-3 and C-1 hold the database password in `DB_PW`, so the A-4 prompt, which uses and clears `PW`, no longer touches it. A-3 generates the URL-safe form, so the C-1 Step 3 command works as it is. |
| WR-02 | warning | fixed | The command adds nothing when `DB_PW` is empty and clears it only after the version is added. Checked with a stubbed `gcloud` in bash and zsh: success, failure and an empty variable. |

The same commit corrects one sentence older than this phase, which the reviewer named outside the report: placeholder viewer secrets do create the viewer account, with a password nobody knows.

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
