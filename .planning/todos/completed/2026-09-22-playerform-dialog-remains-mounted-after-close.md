---
created: 2026-09-22
resolves_phase: 104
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

## Diagnosis — Phase 104 (ROST-12)

**Date:** 2026-09-23.

**Environment:** Orchestrator, driving Chrome via Claude-in-Chrome, against an already-authenticated
manager session (`GET /api/auth/me` → 200). Frontend `http://localhost:5173`, backend
`http://localhost:8080`. Viewport 1280×723 (desktop layout). `document.visibilityState` was
`"visible"` for every reading recorded below — an initial check found the tab backgrounded and it
was brought to the foreground before any reading was taken, so Chrome's background-tab animation
throttling is not a factor in any row here.

**The six D-11 cases, readings A (immediately after close) and B (≥1.2s later):**

| Case | Surface | Interaction | Reading A | Reading B (≥1.2s later) | Visible / interactive after close |
|------|---------|-------------|-----------|--------------------------|-----------------------------------|
| C1 | /roster | Add player → "Rost Twelve Probe", jersey 77, ST → submit (successful create, player id 27); A at 193ms after click once "Saving…" cleared | `dialogs:[{state:"closed",opacity:"1",size:"448x457"}], overlays:["closed"], bodyPointerEvents:(unset), visible` | `dialogs:[], overlays:[], bodyPointerEvents:(unset), visible` | page visible; "Add player" hit-test OK |
| C2 | /roster | Add player → type a name → Cancel (re-run capturing both A0 and post-commit A; see methodology note below — supersedes an earlier same-tick-only attempt on this case) | A0 (same tick, pre-commit): `dialogs:[{state:"open",opacity:"1",448x457}], overlays:["open"], bodyPointerEvents:"none", visible`. A (next animation frame, post-commit): `dialogs:[{state:"closed",opacity:"1",448x457}], overlays:["closed"], bodyPointerEvents:(unset), visible` | `dialogs:[], overlays:[], bodyPointerEvents:(unset), visible` | visible; "Add player" hit-test OK |
| C2-repeat | /roster (same page view) | Add player again (Name field was **empty** on re-open) → type another name → Cancel | A0 same tick: `open`/`["open"]`/`"none"`. A next frame: `dialogs:[{state:"closed",opacity:"1",448x457}], overlays:["closed"], bodyPointerEvents:(unset), visible` | `dialogs:[], overlays:[], bodyPointerEvents:(unset), visible` | visible; "Add player" hit-test OK |
| C3 | /roster | "Edit {name}" row action (an existing player) → Cancel | A0 same tick: `open`/`["open"]`/`"none"`. A next frame: `dialogs:[{state:"closed",opacity:"1",448x457}], overlays:["closed"], bodyPointerEvents:(unset), visible` | `dialogs:[], overlays:[], bodyPointerEvents:(unset), visible` | visible; "Add player" hit-test OK |
| C4 | /players/16 (manager session) | "Edit" → Cancel | A0 same tick: `open`/`["open"]`/`"none"`. A next frame: `dialogs:[{state:"closed",opacity:"1",448x457}], overlays:["closed"], bodyPointerEvents:(unset), visible` | `dialogs:[], overlays:[], bodyPointerEvents:(unset), visible` | visible; "Edit" hit-test OK |
| C5 | /players/16 | "Edit" → change nothing, no photo → "Save changes" (successful save, no data change); A at 41ms once "Saving…" cleared | `dialogs:[{state:"closed",opacity:"1",448x457}], overlays:["closed"], bodyPointerEvents:(unset), visible` | `dialogs:[], overlays:[], bodyPointerEvents:(unset), visible` | visible; "Edit" hit-test OK |

**Name empty on re-open (idempotency edge):** yes — confirms the reset effect's `open` dependency
(`PlayerForm.tsx:60`) fires on every re-open, per CLAUDE.md's Dialog reset rule.

**C5 data-integrity check:** `GET /api/players/16` before and after the save were byte-identical
JSON (name, jersey 5, positions, photoUrl, active) — no field values changed by the unchanged-data
save.

**Probe cleanup:** `DELETE /api/players/27` → `204` (name verified as "Rost Twelve Probe" before
deleting); the row was gone from `/roster` after reload (roster subtitle read "10 active players ·
2 inactive" again). No `Deactivate` or `Delete` row action was clicked by automation.

**Methodology note — how the same-tick A0 readings were treated, and why:** for every Cancel case
(C2, C2-repeat, C3, C4), two "A" readings were actually captured: **A0**, the probe run
synchronously in the same JS task immediately after `cancelButton.click()` — i.e. *before* React
had committed the state update triggered by `onClose`/`handleCloseForm`/`setEditOpen(false)`,
because React 18's automatic batching defers the actual render/commit out of the synchronous click
task even for a plain DOM `click()` call — and **A**, the probe run one `requestAnimationFrame`
later, i.e. the first frame after the close handler's render had actually committed. A0 shows
`data-state="open"` (plus overlay `"open"` and `bodyPointerEvents:"none"`) on every Cancel case;
this is an artifact of reading the DOM before React's scheduler has flushed the update the `onClose`
call already triggered, not evidence that the dialog failed to close. This is standard React 18
behaviour for every application using batched state updates, not something `PlayerForm` or its call
sites control or could "fix" — there is no code change that makes a same-tick DOM read observe a
React commit that has not happened yet, and the plan's own predicted "~200ms `data-state=closed`
window" for the exit animation only makes sense once the state flip has actually rendered. The
**A** (post-commit) reading is therefore what actually reflects the close handler's effect, and it
reads `data-state="closed"` on every single case, matching the plan's exit-animation prediction
exactly. (For the two save cases, C1 and C5, only one "A" reading applies — the probe was taken
once the "Saving…" label cleared, which is already past the async mutation + `onClose` call, so
there is no analogous pre-commit sub-case there; both read `closed` immediately.)

**Static-reading summary (from the Task 1 trace in `104-02-SUMMARY.md`):** every close path was
re-derived against the current tree (commit `fcdd8b13`) and matches this todo's own "How to
investigate" description — `PlayerForm.tsx:93`'s `onOpenChange`, the Cancel button at
`PlayerForm.tsx:181` (`onClick={onClose} disabled={isPending}`), `onSubmit`'s `onClose()` call at
`PlayerForm.tsx:83` (after `mutateAsync` resolves and any photo upload), the reset effect's
`}, [open, editingPlayer, form]);` at `PlayerForm.tsx:60` (satisfies the Dialog reset rule), and
both call sites (`RosterPage.tsx:81-84` `handleCloseForm`; `PlayerDetailPage.tsx:226`
`() => setEditOpen(false)`).

**Mechanism:** `frontend/src/components/ui/dialog.tsx:62` sets `data-[state=closed]:animate-out
data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-200` on `DialogContent`, and
`dialog.tsx:40` sets the matching `animate-out fade-out-0` pair on `DialogOverlay`. The installed
`@radix-ui/react-presence@1.1.6` (deduped under `@radix-ui/react-dialog@1.1.16`) keeps a node
carrying an exit animation mounted until its `animationend` fires
(`dist/index.mjs:98` — `node.addEventListener("animationend", handleAnimationEnd);`), then unmounts
it. This is exactly what the readings show: `data-state="closed"` immediately after a genuine
post-commit close (the ~200ms exit-animation window), then no `[role="dialog"]` node at all once
≥1.2s have passed.

Verdict: expected Radix behaviour, not a defect (D-12). Reading B shows the dialog fully
unmounted (no node, no overlay, `bodyPointerEvents` unset) on all six cases with no exception.
Reading A, once same-tick pre-render artifacts (A0) are excluded per the methodology note above,
shows `data-state="closed"` — never `"open"` — on all six cases, matching the documented Radix
exit-animation window exactly. No reading, at any point after the close handler's effect had
actually rendered, showed an open or visible dialog, a present overlay, or blocked pointer events.
The Phase 100 DOM-presence observation is explained in full by Radix Presence's exit-animation
mount window; `PlayerForm` and both its call sites behave correctly.
