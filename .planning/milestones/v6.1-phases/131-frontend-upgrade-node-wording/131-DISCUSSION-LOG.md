# Phase 131: Frontend Upgrade & Node Wording - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-27
**Phase:** 131-frontend-upgrade-node-wording
**Areas discussed:** Bump breadth, Browser check setup, Node range derivation, Live check scope

---

## Todo cross-reference

| Option | Description | Selected |
|--------|-------------|----------|
| Fold it | The README Node-24 todo is DOC-31's source; close it by hand at phase end | ✓ |
| Don't fold | Leave it pending | |

**User's choice:** Fold it. The two other matches (gsd-core monitor, Railway billing) were not offered as candidates, because REQUIREMENTS.md puts them out of v6.1 scope.

---

## Bump breadth

| Option | Description | Selected |
|--------|-------------|----------|
| Latest in major, all | Every direct dep goes to npm outdated "Wanted" (mirrors 130 D-04) | ✓ |
| CVE rows only | Only zod and react-router-dom move | |

| Option | Description | Selected |
|--------|-------------|----------|
| Raise floors | package.json floors move to the installed versions | ✓ |
| Lockfile only | `npm update` only | |

| Option | Description | Selected |
|--------|-------------|----------|
| Refresh what ranges allow | Full-lockfile refresh, no overrides | ✓ |
| Add overrides to force them | Use `overrides` to force fixed transitives | |
| Leave transitives alone | Only direct deps move | |

| Option | Description | Selected |
|--------|-------------|----------|
| Fix code; hold back if large | Hold back only non-CVE packages that need a refactor, with a SUMMARY reason | ✓ |
| Always fix the code | No hold-backs | |
| Checkpoint to me | Stop on every breakage | |

---

## Browser check setup

| Option | Description | Selected |
|--------|-------------|----------|
| vite preview of dist | Against the local backend :8080 and the dev DB | ✓ |
| Local docker image | nginx image with the compose backend | |
| Live site only | Check after the deploy | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, before bumping | Pre-upgrade console baseline at both widths | ✓ |
| No, zero-errors bar | Investigate any console error | |

| Option | Description | Selected |
|--------|-------------|----------|
| Claude-in-Chrome, you spot-check | Claude drives and screenshots; the user reviews in UAT | ✓ |
| You drive it in UAT | Manual | |

| Option | Description | Selected |
|--------|-------------|----------|
| Existing local token | Read-only from the dev DB | ✓ |
| Generate via the UI | May write a token row | |
| You decide | Executor picks | |

---

## Node range derivation

| Option | Description | Selected |
|--------|-------------|----------|
| Intersect lockfile engines | Every `engines.node` in the lockfile, dev included | ✓ |
| Direct deps only | Only the package.json deps | |

| Option | Description | Selected |
|--------|-------------|----------|
| Follow the engines | Keep 20.19+ if the engines allow it, despite EOL | ✓ |
| Drop 20, note EOL | List 22.13+ only | |

| Option | Description | Selected |
|--------|-------------|----------|
| README follows the toolchain | Prose-fix DOC-31 / criterion 4 if the numbers differ | ✓ |
| Checkpoint to me | Ask before writing different numbers | |

---

## Live check scope

| Option | Description | Selected |
|--------|-------------|----------|
| All six, desktop only | The local surface set, live, desktop, plus console | ✓ |
| Criterion 5 as written | Login, /roster, /stats, token link | |
| All six, both widths | The full matrix live | |

| Option | Description | Selected |
|--------|-------------|----------|
| Claude-in-Chrome in your session | Read-only; the user logs in and supplies the token link | ✓ |
| You run it | Manual UAT checkpoint | |

**Notes:** It was confirmed from `ci-cloudrun.yml` that `workflow_dispatch: {}` has no inputs and always redeploys both services, so the question of deploying the frontend only was dropped.

---

## Claude's Discretion

- The exact latest-in-major versions on the day the phase runs
- The plan split, within the fixed order (baseline, bumps, gate, rescan, post-check, README, deploy)
- The browser-check record's filename and location in the phase dir; screenshots go to the scratchpad
- The order of bumps and how commits are split

## Deferred Ideas

- Majors with no CVE (eslint 10, vite 8, vitest 5, TS 7, lucide-react 1.x, react-table 9, shadcn 4, …)
- `overrides` for parent-pinned dev transitives
- Base-image pinning plus Dependabot/Renovate (carried from 130)
