# Phase 155: items found outside the plan under way

## Stale comments in `frontend/Dockerfile`

**Found:** 2026-12-27, plan 155-02, from the security scan's frontend build log.

**Status:** open. It needs a fix in Phase 155 (a fix plan) under CLAUDE.md rule 2(b). It is not a named
residual. Plan 155-02 did not change it because the plan, DOC-39 and D-09 name `backend/Dockerfile` only.

Read on linux/amd64 with `nginx:alpine` (Alpine 3.24.4, digest `sha256:25a0ee122bb0…`):

| Package | Comment says the base ships | Base ships | Alpine v3.24 publishes | Fixing version (secdb) |
|---|---|---|---|---|
| libxslt | 1.1.43-r3 | 1.1.43-r4 | 1.1.43-r4 | 1.1.43-r4 |
| libxml2 | 2.13.9-r2 | 2.13.9-r5 | 2.13.9-r5 | 2.13.9-r3 |
| busybox, busybox-binsh, ssl_client | 1.37.0-r31 | 1.37.0-r31 | 1.37.0-r35 (comment says r32) | 1.37.0-r32 |

By the file's own rule, `libxslt` and `libxml2` now leave the `apk upgrade` line with their two CVE
comments, and the busybox comment names r35 as published. The line change needs one
`bash scripts/security-scan.sh` run.
