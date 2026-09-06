---
quick_id: "260906-eey"
date: "2026-09-06"
status: complete
outcome: no-change
files_modified: []
---

# Quick Task 260906-eey — SUMMARY

**Outcome: no code change. The finding this task was opened to close does not hold.**

## What was investigated

`90-SECURITY.md` finding **F-2** claimed that T-90-07's matrix path had unpinned NaN safety:
the divisor at `PositionBreakdownTable.tsx:263` is unclamped, safety appeared to rest on a
non-local `pct === 0` short-circuit, and the test the register credits
(`PositionBreakdownTable.test.tsx:100`, `not.toContain('NaN')`) renders only a non-zero fixture.
The plan was to clamp the divisor and add an all-zero-row test.

Both changes were written, and the new test passed. **Then the mutation proof failed to go red** —
which is what unwound the finding.

## What the mutation proof actually showed

Removing the guards one at a time, running the new test against each:

| Mutation | New test |
|---|---|
| Clamp removed (`maxPct = rowMaxPct`) | **green** |
| Clamp removed **and** `pct === 0` short-circuit removed | **green** |
| All three removed, including `bgStyle`'s `pct > 0` guard | **green** |

Two independent reasons, both verified:

1. **The matrix was never at risk.** `maxPct = Math.max(0, ...Object.values(pctByPos))` is the row
   maximum, so `pct > 0` *implies* `maxPct >= pct > 0`. `bgStyle`'s own `pct > 0` guard is
   therefore arithmetically sufficient at the point of use — a NaN can be computed when the whole
   row is zero, but it is structurally unreachable in any consumed value. This is a local
   invariant, not the distant-guard fragility F-2 described.

2. **`expect(document.body.innerHTML).not.toContain('NaN')` cannot fail for a style value.** With
   every guard removed the component does emit `rgba(239, 68, 68, NaN)` — and jsdom's CSSOM
   rejects that declaration as invalid and drops it, so the string never reaches `innerHTML`. The
   assertion is decorative for this defect class.

**The regression F-2 worried about is already pinned — by Test A, not by the NaN assertion.**
`renders the literal 0% with no background for a zero cell in both value modes` asserts
`zeroCell.style.backgroundColor === ''` and was the **only** test that went red under the
full mutation.

## Disposition

- `PositionBreakdownTable.tsx` — reverted. The clamp was harmless but guarded nothing; adding it
  would have implied a risk that does not exist.
- `PositionBreakdownTable.test.tsx` — reverted. The new test **could not fail**, which is precisely
  what CLAUDE.md's truncation history warns against shipping. A test that cannot go red is worse
  than no test, because it reads as coverage.
- `90-SECURITY.md` — F-2's text corrected in place to record the verified position, so the next
  reader does not re-derive this.

T-90-07 remains **closed**. Nothing about the security verdict changes; only the explanation of
*why* it is closed was wrong.

## Residual, recorded not fixed

`PositionBreakdownTable.test.tsx:100`'s `not.toContain('NaN')` (Test D) is decorative for style
values, as shown above. It still has value for text content, and Test D's real subject — that an
unmapped position code renders and the pitch view does not throw — is asserted effectively on
its own lines. **Not fixed here:** replacing it is a different task from the one this was opened
for, and CLAUDE.md's calibration rules put substituting new scope mid-task out of bounds. Anyone
adding a NaN assertion in this file should assert on the parsed style property
(`el.style.backgroundColor`), never on `innerHTML`.

## Verification

`npx vitest run src/features/stats/PositionBreakdownTable.test.tsx` — 7 tests, green, identical to
the pre-task state. `git status` clean for `frontend/`.
