# Phase 119: Residuals Paydown - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-08
**Phase:** 119-residuals-paydown
**Areas discussed:** GCP throwaway run (OPS-20), README vs CI (DOC-26), Get Link reopen (ROST-18), Avatar tap target (ROST-17)

---

## Todo cross-reference

| Option | Description | Selected |
|--------|-------------|----------|
| Don't fold | Monitor-only, matched on generic keywords | ✓ |
| Fold it in | Add to Phase 119 scope | |

**User's choice:** Don't fold. Before answering, the user asked whether defect 2 had really been
re-probed in Phase 118 and was still a defect on the latest gsd-core. Answered: 118-01 re-probed it
on 2026-10-07, and it was re-run live during this discussion (worktree at tag `v5.8`, `query progress`
→ `milestone_name: null` while STATE.md read `Backups & Test Types`). 1.16.0 is both installed and
latest on npm.

---

## GCP throwaway run (OPS-20)

| Option | Description | Selected |
|--------|-------------|----------|
| Claude, with your gcloud | Claude creates the project, links billing, runs bootstrap, check and delete; operator confirms before create and delete | ✓ |
| You create, Claude runs | Operator creates the project in the console, Claude does the rest | |
| You run everything | Claude writes commands, operator runs and pastes | |

**User's choice:** Claude, with your gcloud.
**Notes:** The user first asked which throwaway project this meant, because they didn't remember
creating one. Clarified that it doesn't exist yet: the phase creates it, uses it and deletes it. Also
flagged that bootstrap changes the global `gcloud config` project, which must be restored afterwards.

| Option | Description | Selected |
|--------|-------------|----------|
| Bootstrap only | Run bootstrap, check backups, delete | ✓ |
| Bootstrap and deploy | Also deploy the app | |

| Option | Description | Selected |
|--------|-------------|----------|
| describe shows DELETE_REQUESTED | `gcloud projects describe` after delete | ✓ |
| Also check billing unlinked | Add a billing describe | |

---

## README vs CI (DOC-26)

| Option | Description | Selected |
|--------|-------------|----------|
| Keep build, say why | Keep the stricter command; add a clause saying CI builds the bundle only in the deploy image | ✓ |
| Match CI exactly | `npx tsc -b && npm run lint && npm run test` | |
| Add vite build to CI | Change both workflows | |

---

## Get Link reopen (ROST-18)

| Option | Description | Selected |
|--------|-------------|----------|
| Generating…, then its link | Disabled with a spinner, then the first request's link appears | ✓ |
| Disabled, link via refetch | Disabled with no spinner; link arrives via query refetch | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, per-player guard | Only the same player's second POST is blocked | ✓ |
| Block all until done | One token request roster-wide | |

---

## Avatar tap target (ROST-17)

| Option | Description | Selected |
|--------|-------------|----------|
| Inside PlayerAvatarLink | Both phone cards and desktop table get the invisible extension | ✓ |
| Phone card stack only | Only the PlayerTable.tsx call site | |

| Option | Description | Selected |
|--------|-------------|----------|
| Claude-in-Chrome measurement | Measure the hit box and row heights at 360/390px, check Tab order | ✓ |
| Your manual UAT | Operator checks on a real phone | |

---

## Claude's Discretion

- The hit-area technique, and the mechanism that holds per-player in-flight state across a close.
- Plan breakdown and ordering.

## Deferred Ideas

- Adding `npm run build` to CI's `test-frontend` job (not chosen for DOC-26).
