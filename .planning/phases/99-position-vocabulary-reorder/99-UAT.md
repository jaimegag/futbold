---
status: testing
phase: 99-position-vocabulary-reorder
source: [99-VERIFICATION.md]
started: 2026-09-20T01:20:00Z
updated: 2026-09-20T01:20:00Z
---

## Current Test

number: 1
name: Preferred-position badges do not clip without an ellipsis at a genuine phone viewport width
expected: |
  On /roster, with a many-position player visible, no Preferred Positions badge is
  visually clipped without a visible ellipsis at a true phone viewport (<=390px).
  Badges are expected to WRAP onto additional lines rather than compress or clip —
  they carry `w-fit shrink-0` inside a `flex-wrap` container.
awaiting: user response

## Tests

### 1. Preferred-position badges do not clip without an ellipsis at a genuine phone viewport width

expected: No Preferred Positions badge is clipped without a visible ellipsis at <=390px viewport width; badges wrap instead.
result: [pending]

**Why this needs a human.** jsdom has no layout engine, so no vitest test in this repo can
observe it. Chrome on this machine refused to size its viewport below **606px** — a programmatic
window-resize clamp, the same one Phase 98 recorded. The 390px and 320px measurements in
`99-04-SUMMARY.md` were therefore taken by constraining the roster card *container* inside a 606px
viewport, not by an actual narrow browser window. That evidence is real and negative, but it is a
substitution, and 99-04 deliberately flagged it (`coverage` item D5, `human_judgment: true`) rather
than claim an equivalent proof. CLAUDE.md records two shipped truncation defects on this exact
class of surface that passed green unit tests for their entire lifetime, which is why this is not
waved through.

**Evidence already collected (all negative — no clipping found):**

| Condition | Badges measured | Clipped | Row overflow |
|---|---|---|---|
| 606px viewport, whole roster | 124 | 0 | none |
| card container constrained to 390px | 62 | 0 | none |
| card container constrained to 320px | 62 | 0 | none |

Badge computed style: `display: flex`, `textOverflow: clip`, `maxWidth: none`, `whiteSpace: nowrap`.
No horizontal page overflow at any width tested.

**How to run it (about a minute).**

1. The app is already running: frontend on http://localhost:5173, backend on :8080.
   **The backend is currently bound to `futbold_demo`**, which is required for this test — the
   8-position player it depends on exists only there.
2. Open http://localhost:5173/roster and log in if prompted.
3. Open DevTools device emulation — **Cmd+Shift+M** — and pick a 390px-wide device
   (iPhone 14 / 12 Pro). Device emulation reaches widths the window resize cannot, which is
   precisely the gap this test exists to close.
4. Find **Silas Orwin** (#6). He carries 8 preferred positions —
   `CDM, LM, CM, RM, LCM, CAM, RW, ST` — spanning all three flipped regions. A 1–2 position
   player cannot reveal this defect, which is why he was given 8.
5. Confirm his `Pref` badges **wrap onto multiple lines** and that no badge is cut off mid-text
   without an ellipsis.

**PASS:** badges wrap cleanly, none clipped mid-text.
**FAIL:** any badge is cut off without a visible ellipsis — record which code, and the computed
`display` of the element that should be truncating (check computed `display`, not the tag name —
CLAUDE.md's rule, and the reason both prior defects survived review).

## Summary

total: 1
passed: 0
issues: 0
pending: 1
skipped: 0
blocked: 0

## Gaps

None blocking the phase goal. All four ROADMAP success criteria are verified (4/4), code review is
`clean` (0/0/0), and both test suites are green. This single item is a plan-level `verification:
backstop` must-have routed to human sign-off by design, not a defect found in the implementation.

## Operational note (not a test)

The local backend is still bound to `futbold_demo` through a one-shot `SPRING_DATASOURCE_URL`
override on pid 71760. It is deliberately left that way so the test above can run against the
8-position player. **After this test passes, restart the backend without that prefix** to return to
the real `futbold` dev database. Do NOT run `scripts/seed-demo.sh` to "reset" anything — per
D-99-10 it truncates and reseeds only 14 of the 16 codes, destroying the hand-seeded `LCM`/`RCM`
rows.
