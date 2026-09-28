# Phase 111: Copy Link Feedback - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-28
**Phase:** 111-copy-link-feedback
**Areas discussed:** Button label shape, Failure message & fallback, Repeat clicks & reset

---

## Button label shape

| Option | Description | Selected |
|--------|-------------|----------|
| Always labelled | Idle `[⧉ Copy]`, success `[✓ Copied]`; near-constant width | ✓ |
| Icon-only, label on success | Idle `[⧉]`, success `[✓ Copied]`; button grows, input narrows | |
| Icon-only, fixed width | `[✓]` only, "Copied" sr-only/tooltip; misses the visible-label criterion | |

**User's choice:** Always labelled

| Option | Description | Selected |
|--------|-------------|----------|
| Icon + text only | Same outline style, only icon and word swap | ✓ |
| Green checkmark | Needs a success color token the app lacks | |
| You decide | Leave to planner/UI-spec | |

**User's choice:** Icon + text only

---

## Failure message & fallback

| Option | Description | Selected |
|--------|-------------|----------|
| Message + auto-select URL | Inline error guiding manual copy; input text selected | ✓ |
| Message only | "Couldn't copy — try again", input untouched | |
| Message + legacy fallback | Retry via `execCommand('copy')` before erroring | |

**User's choice:** Message + auto-select URL

| Option | Description | Selected |
|--------|-------------|----------|
| Until the next action | Persists until Copy/Regenerate/close, like `qrError` | ✓ |
| Auto-hide after a few seconds | Could vanish before the user acts on it | |

**User's choice:** Until the next action

| Option | Description | Selected |
|--------|-------------|----------|
| Same error | Missing `navigator.clipboard` treated as a rejected write | ✓ |
| Hide the Copy button | Don't render Copy when the API is absent | |

**User's choice:** Same error

---

## Repeat clicks & reset

| Option | Description | Selected |
|--------|-------------|----------|
| Copy again, restart 2s | Re-copies, clears old timer, restarts window | ✓ |
| Ignore until it reverts | No-op during the 2s | |

**User's choice:** Copy again, restart 2s

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, clear both | Reset Copied + error on close and on Regenerate; clear timer on unmount | ✓ |
| Let the timer run out | Only the timer clears Copied | |

**User's choice:** Yes, clear both

---

## Claude's Discretion

- Exact error wording, timer constant, optional min-width on the button, aria-live mechanics, test shape.

## Deferred Ideas

- None new. One keyword-only todo match (gsd-core milestone_name monitor) reviewed and not folded.
