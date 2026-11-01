# Phase 133 — Browser Check (D-06)

## Setup

- HEAD: `668a1219` (the C8 test fix; `GetLinkDialog.tsx` is unchanged from the plan base).
- Dev server: Vite dev on :5173, pid 15283 (`vite --port 5173 --strictPort`, not `preview`). The
  :5173 process found at the start was a stale `vite preview` from Phase 131, so it was stopped and
  restarted in place as the dev server. Backend: :8080, pid 28101, local `futbold` database.
- Method: one Claude-in-Chrome tab on http://localhost:5173/roster, with a same-origin iframe
  injected into it (width 360px, height 800px, border 0) loading the same URL. The iframe's
  measured `innerWidth` was 360 before each measurement. M was defined in the iframe's realm from
  the one-liner on line 268 of `111-02-PLAN.md`, and every measurement ran in the iframe's window.
- Fetch stub, on the iframe window: any request matching `/api/player/<digits>/token` is
  intercepted. A POST returns a rejected promise and never reaches the server. A GET returns a
  synthetic 200 `{"token":"measure-only"}` in mode "token", and a synthetic 404 with an empty body
  in mode "none". Every other request passes through. The stub logged exactly one GET per view and
  no POST.
- Player: the active player with the longest name on the roster (the worst case for the title
  row), opened from the card stack's "Get Link for {name}" button. The name is not recorded.
- Login: the tab already held a manager session (`GET /api/auth/me` returned 200), so no login
  request was sent.
- Confirm-regenerate: mode "token", dialog opened, "Regenerate" clicked (view switch only; "The
  old link will stop working immediately." showed), measured, then "Cancel" and Esc. "Yes,
  regenerate" was never clicked.
- Generate: iframe reloaded, `innerWidth` re-checked at 360, M and the stub re-defined with mode
  "none", the same player's dialog opened ("No link exists yet for this player. Generate one to
  share." and "Generate Link" showed), measured, then Esc. "Generate Link" was never clicked.
- No screenshot was taken or saved.

## Measurements

| View | Width | M line |
|------|-------|--------|
| confirm-regenerate | 360 | {"width":360,"label":null,"rowOver":null,"buttonOver":null,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":null,"buttonWidth":null,"titleRoom":24} |
| generate | 360 | {"width":360,"label":null,"rowOver":null,"buttonOver":null,"alertOver":null,"contentOver":0,"dialogOverflowX":0,"inputWidth":null,"buttonWidth":null,"titleRoom":24} |

Verdict: PASS — both views end inside the content box at 360px (contentOver 0 and 0, dialogOverflowX 0 and 0)
