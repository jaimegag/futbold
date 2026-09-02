---
schema_version: 1
open_count: 1
waived_count: 0
fixed_count: 0
total_count: 1
last_updated: 2026-09-02T23:52:53.490Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 89 | deviation | CLAUDE.md |  | Task 1's verify gate 'grep -c "Do not trust" CLAUDE.md' == 0 is overly broad: it false-positives against an unrelated pre-existing sentence at line ~188 ('Do not trust that message') in the Phase Completion section, unrelated to the D-08 self-discipline paragraph the gate was meant to check. Semantic intent verified independently instead (zero occurrences of the literal D-08 paragraph text). | open |  | 2026-09-02T23:52:53.490Z |  |

````json
[
  {
    "id": 1,
    "kind": "deviation",
    "phase": "89",
    "file": "CLAUDE.md",
    "line": null,
    "description": "Task 1's verify gate 'grep -c \"Do not trust\" CLAUDE.md' == 0 is overly broad: it false-positives against an unrelated pre-existing sentence at line ~188 ('Do not trust that message') in the Phase Completion section, unrelated to the D-08 self-discipline paragraph the gate was meant to check. Semantic intent verified independently instead (zero occurrences of the literal D-08 paragraph text).",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-09-02T23:52:53.490Z",
    "resolved_at": null
  }
]
````
