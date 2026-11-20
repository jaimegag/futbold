---
phase: 139
review: 139-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: fixed
    title: "PATTERNS.md and CONTEXT.md say doc-links.test.sh checks the README's LICENSE link; it skips root-level paths"
  - id: IN-02
    severity: info
    disposition: deferred
    title: "pom.xml inherits url, developers and scm from spring-boot-starter-parent, so the effective POM credits Spring"
open: 0
total: 2
recorded: 2026-11-19T00:00:00.000Z
---

# Phase 139: Code Review Disposition

The frontmatter covers `139-REVIEW.md` (diff base `c9c80673`, standard depth, 0 critical, 0 warning, 2 info).

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | fixed | 3477bc5a: a prose-only correction in `139-PATTERNS.md` and `139-CONTEXT.md` (rule 2(b), the cheap-prose case, so no test). The link itself is live, and 139-01's `SAME_COMMIT_OK` covers it. Widening doc-links' path pattern would be a new guard under rule 2(a), so it was not done. |
| IN-02 | info | deferred | NAMED RESIDUAL. This predates the phase: the parent POM supplied these values before Phase 139 too. The reviewer rates it cosmetic and optional. Fixing it means choosing the public repo URL and how the developer is named, and those are decisions for the go-public step, not for a phase that keeps the repo private. It is now step 6 of the make-public todo (`.planning/todos/pending/2026-11-05-make-repo-public-with-license.md`, added by quick task 261120-om4), taken up with the go-public steps. |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
REVIEW.md's `status: issues_found` is not the record after fixes; this file is (CLAUDE.md, "REVIEW.md `status:` is not the record after `--fix`").
