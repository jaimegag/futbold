# Phase 111: Copy Link Feedback - Context

**Gathered:** 2026-09-28
**Status:** Ready for planning

<domain>
## Phase Boundary

The Copy button in the Player link / QR dialog (`GetLinkDialog`, reachable from `/roster` and
`/players/{id}`) gives visible feedback: a checkmark and "Copied" label for ~2 seconds on success,
and an inline error on failure. Feedback renders inside the existing dialog — no toast library, no
new dependency (SHARE-03). Nothing else in the dialog changes behaviour.

</domain>

<decisions>
## Implementation Decisions

### Button label shape
- **D-01:** The Copy button becomes **always labelled** — idle renders the `Copy` icon plus visible
  text "Copy"; after a successful copy it renders a `Check` icon plus "Copied" for ~2000ms, then
  reverts. Replaces today's icon-only button whose "Copy" text is `sr-only`. Keeps the button width
  near-constant so the URL input does not jump, and matches the labelled "Download QR" button below.
- **D-02:** No color change in the Copied state — same `variant="outline" size="sm"` styling, only
  the icon and word swap. No success color token is introduced (the app has none today).

### Failure handling
- **D-03:** On failure, show an inline error under the URL + Copy row, using the same shape as the
  existing `qrError` (`<p role="alert" className="text-sm text-destructive">`). Wording should tell
  the user what to do, e.g. "Couldn't copy — select the link and copy it manually".
- **D-04:** On failure, also programmatically select the URL input's text so Ctrl/⌘+C works
  immediately (the input already carries `select-all`; this completes that manual path). Needs a ref
  on the `<input>`.
- **D-05:** A missing `navigator.clipboard` (insecure context, e.g. plain http on a LAN IP) is
  treated exactly like a rejected `writeText` — same message, same auto-select. Today it throws an
  uncaught TypeError with no visible effect.
- **D-06:** The error persists until the next action — another Copy click, a Regenerate, or closing
  the dialog. It does NOT auto-hide. A subsequent successful copy clears it.
- **D-07:** No `document.execCommand('copy')` fallback — rejected as deprecated and a second code
  path to test.

### Repeat clicks & reset
- **D-08:** Clicking Copy while "Copied" is showing copies again and restarts the ~2s window; the
  prior timer is cleared so there is no early flicker back to "Copy".
- **D-09:** Closing the dialog and a successful Regenerate both clear the Copied state and the copy
  error immediately — add them beside `qrError` in the `!open` branch of the reset effect and in
  `generateMutation.onSuccess`. The pending revert timer is also cleared on unmount.

### Claude's Discretion
- Exact error wording (within D-03's intent), the timer constant name/value (~2000ms), whether the
  button gets a min-width to absorb the Copy→Copied width difference, and screen-reader
  announcement mechanics (e.g. `aria-live` on the button, mirroring the Download QR button).
- Test shape: extend `GetLinkDialog.test.tsx` with success (label swap + revert with fake timers),
  rejection, missing-API, repeat-click, and reset-on-close/regenerate cases. Per the project memory
  on red-checking regression tests, confirm each new test fails against the unfixed component.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirement & scope
- `.planning/REQUIREMENTS.md` — SHARE-03 (and "Out of Scope": no toast library)
- `.planning/ROADMAP.md` §Phase 111 — success criteria 1–4

### Code
- `frontend/src/features/roster/GetLinkDialog.tsx` — the component; `handleCopy` (line ~80), the
  Copy button (line ~217), the `qrError` inline-error pattern (lines ~39, ~147, ~255), the reset
  effect (line ~50), and `generateMutation.onSuccess` (line ~65)
- `frontend/src/features/roster/GetLinkDialog.test.tsx` — existing SHARE-02 tests; the pattern to
  extend (includes the WR-01 "clears a stale error after Regenerate" case to mirror)

### Project rules
- `CLAUDE.md` §Testing & Verification — frontend gate `npm run lint && npm run test && npm run build`
- `CLAUDE.md` §Form Patterns — include `open` in reset-effect deps (Radix keeps children mounted)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `qrError` state + `<p role="alert" className="text-sm text-destructive">` — the inline-error
  pattern D-03 mirrors.
- `lucide-react` is already imported (`Copy`, `Download`); `Check` comes from the same package — no
  new dependency.

### Established Patterns
- Local `useState` for transient UI feedback, reset in the `!open` branch of the dialog effect and
  in `generateMutation.onSuccess` (WR-01 precedent for clearing stale feedback on Regenerate).
- Download QR button uses `aria-live="polite"` for its changing label — same treatment fits Copy.

### Integration Points
- `handleCopy` currently fire-and-forgets `navigator.clipboard.writeText` — becomes async with
  success/failure branches.
- Only one clipboard call site exists in `frontend/src` — no shared helper needed.

</code_context>

<specifics>
## Specific Ideas

- Idle `[⧉ Copy]` → success `[✓ Copied]` for ~2s, same outline button.
- Failure message should guide to the manual path, since the URL gets auto-selected.

</specifics>

<deferred>
## Deferred Ideas

- Toast notification system — already recorded under REQUIREMENTS.md "Future Requirements";
  unchanged by this discussion.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` — matched on keywords only
  ("gsd", "phase"); it is a gsd-core tooling monitor, unrelated to the Copy button.

</deferred>

---

*Phase: 111-copy-link-feedback*
*Context gathered: 2026-09-28*
