---
phase: quick-261229-u0q
plan: 01
subsystem: infra
tags: [docker-compose, nginx, photos, v7.1-audit]
milestone_context: "v7.1, after the milestone audit and before the close"
requires: []
provides:
  - uploaded player photos that show in the full Docker Compose stack
affects: [docker-compose.yml]
key-files:
  created:
    - frontend/nginx.compose.conf
  modified:
    - docker-compose.yml
key-decisions:
  - "The proxy lives in a config that only docker-compose.yml mounts, so the image shipped to Cloud Run is unchanged"
  - "Only /api/files/ is proxied; the app calls the rest of the API on port 8080 directly, as before"
requirements-completed: []
status: complete
completed: 2026-12-29
actuals:
  tasks: 1
  commits: 1
plan_head_before: 859492b0a145d06188d2d4a7b3ae92c0ea9f9869
plan_head_after: 56c766dd24a14d1b739f4663b0df30925f6684af
---

# Quick 261229-u0q: player photos in the Docker Compose stack

Closes W3 of the v7.1 milestone audit.

Without R2 the backend stores a photo locally and returns a path. The browser asks the frontend's nginx for
it, which answered with the app's own HTML page.

## Checked in an isolated Compose project, since removed

| Check | Before | After |
|-------|--------|-------|
| Uploaded photo through port 80 | 200 `text/html` | 200 `image/png`, same bytes |
| Photo that does not exist | not checked | 404 |
| App route `/roster` | 200 `text/html` | 200 `text/html` |

- In a browser, the roster loaded both test photos, one of them uploaded before the fix.
- After the backend container was recreated, the photo was found again once the backend had started.
- Frontend lint and build green, 734 tests passed. `ci-wiring` 41, `identity-scrub` 45, `doc-links` 7, 0 failed.

No regression test was added: only a running Compose stack can observe this, and no suite in the repo starts
one with the frontend.

## Commits

- `56c766dd` fix(quick-261229-u0q): show uploaded player photos in the Docker Compose stack (v7.1 audit W3)
