---
created: 2026-10-24T00:00:00.000Z
title: Lead the README's Node.js prerequisite with 24, list 20.19+/22.13+ as also supported
area: docs
resolves_phase: 131
---

## Ask

`README.md` § Prerequisites (line 47 at the time of writing) reads:

> **Node.js 20.19+ or 22.13+** — 24 is recommended (CI and the frontend Docker image use it); Node 21
> and 23 are not supported because the toolchain's engine ranges exclude them

The bolded headline names the minimum floors, and the version we actually run is relegated to the
clause after the dash. Every live toolchain uses 24: `node-version: '24'` in
`.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`, and
`FROM node:24-alpine` in `frontend/Dockerfile`.

Rewrite so 24 is the bolded primary version (e.g. **Node.js 24** — what CI and the frontend Docker
image use), followed by a short note that 20.19+ and 22.13+ are also supported and that 21/23 are
not (keep the engine-range reason). Prose-only change; no test or guard.
