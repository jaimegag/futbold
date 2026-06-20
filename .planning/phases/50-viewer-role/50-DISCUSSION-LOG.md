# Phase 50: Viewer Role - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-19
**Phase:** 50-viewer-role
**Areas discussed:** Import access for viewer, Read-only indicator, Hidden vs disabled controls, Viewer account config

---

## Import access for viewer

| Option | Description | Selected |
|--------|-------------|----------|
| Hide Import entirely | Viewers don't see the Import nav/page; backend blocks all `/api/import/**` (simplest rule) | ✓ |
| Preview allowed, confirm blocked | Viewer can run `/parse` preview but `/confirm` 403s; needs per-endpoint allowlist | |
| Show page, all actions blocked | Import page visible but parse+confirm both 403; rarely useful | |

**User's choice:** Hide Import entirely
**Notes:** Overrides earlier VIEW-02 wording that listed "CSV-import preview" as viewer-visible; VIEW-02 updated accordingly. Keeps the write-blocking rule clean (no POST exceptions).

---

## Read-only indicator (VIEW-05)

| Option | Description | Selected |
|--------|-------------|----------|
| Badge in nav bar | Small "Read-only" pill in AppNav near team name/user area; always visible, no layout shift | ✓ |
| Persistent top banner | Full-width bar above nav; most obvious but consumes vertical space (mobile) | |
| Badge + login confirmation | Nav badge plus one-time note at sign-in | |

**User's choice:** Badge in nav bar

---

## Hidden vs disabled controls (VIEW-03)

| Option | Description | Selected |
|--------|-------------|----------|
| Hide entirely | No write buttons, row menus, or CTAs for viewers — clean read-only app | ✓ |
| Show disabled + tooltip | Greyed/disabled controls with "read-only" tooltip; clutters UI, needs disabled states everywhere | |

**User's choice:** Hide entirely

---

## Viewer account config (VIEW-01)

| Option | Description | Selected |
|--------|-------------|----------|
| Optional — only if creds set | Register viewer only when `viewer.username`/`viewer.password` set; otherwise no viewer account | ✓ |
| Always required | Viewer creds mandatory; app fails to start if unset | |

**User's choice:** Optional — only if creds set

---

## Claude's Discretion

- Exact Spring Security matcher syntax (method matchers vs `@PreAuthorize`).
- JSON shape of the role field on `/me` and `/login`.
- Frontend gating primitive (`useCanWrite()`/`useIsViewer()` hook vs inline checks) — keep DRY.
- Viewer landing route (default `/roster`).

## Deferred Ideas

- CSV-import preview access for viewers — explicitly cut (would need a `/api/import/parse` allowlist if revisited).
- Per-user accounts / granular permissions / OAuth — already in REQUIREMENTS.md Future/Out of Scope.
