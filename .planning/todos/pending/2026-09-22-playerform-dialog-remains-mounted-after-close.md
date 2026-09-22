---
created: 2026-09-22
resolves_phase: null
source: 100-03-SUMMARY.md § "Incidental findings (not fixed here)" — filed at the v5.2 milestone close, before that SUMMARY archived
severity: unknown
audit_acknowledged:
  milestone: v5.2
  at: 2026-09-22
---

# PlayerForm dialog observed still mounted after a successful create and after Cancel

During Phase 100's operator/orchestrator verification pass, a `PlayerForm` dialog was observed to
remain mounted — `[role="dialog"]` still present in the DOM — **after a successful create** and
**after clicking Cancel**. It was recorded rather than silently dropped, and then never
investigated.

**This todo exists because the finding had no home.** The v5.2 milestone audit
(`.planning/milestones/v5.2-MILESTONE-AUDIT.md`) flagged it as the one genuinely untracked item of
the five in its tech-debt summary: unlike CARD-F1, TEST-F1 and the three monitor todos, it lived
only inside a phase SUMMARY that archives at milestone close. Filing it is the audit's own
recommended cleanup.

## What is NOT established

Everything except the observation. In particular:

- **Whether it is a defect at all.** Radix Dialog keeps children mounted when closed — that is the
  documented behaviour this repo already relies on, and it is the reason CLAUDE.md's "Form Patterns"
  section requires `open` in the reset `useEffect` deps. A `[role="dialog"]` node surviving close may
  simply be Radix behaving normally, in which case this closes as "not a bug".
- **Whether the dialog was *visible*.** The observation is a DOM-presence check, not a visibility or
  `data-state` check. A mounted-but-closed dialog and a stuck-open one are indistinguishable from
  what was recorded.
- **Which surface.** `PlayerForm` is reached from the roster; the SUMMARY does not name the route or
  the exact interaction sequence beyond "create" and "Cancel".

## How to investigate

1. Re-observe on `/roster` (**not** `/players` — see the route note in memory): open the add-player
   dialog, create a player, then read the dialog node's `data-state` attribute, not just its
   presence. Repeat for Cancel.
2. `data-state="closed"` on a still-present node → expected Radix behaviour, close this as not-a-bug
   and record that in the todo before moving it to `completed/`.
3. `data-state="open"`, or a visible dialog → real defect. Check the reset effect's deps against the
   CLAUDE.md "Dialog reset" rule, and check whether the mutation's `onSuccess` actually flips the
   `open` state.

Browser automation can drive this one: create and Cancel are not `confirm()`-guarded. Deactivate and
Delete are, and would block the extension outright.

## Before marking done

If any fix touches `frontend/`, `cd frontend && npm run lint && npm run test && npm run build` is
mandatory per CLAUDE.md.
