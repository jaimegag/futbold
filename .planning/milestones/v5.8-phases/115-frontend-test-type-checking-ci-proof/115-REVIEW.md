---
phase: 115-frontend-test-type-checking-ci-proof
reviewed: 2026-10-04T22:30:00Z
depth: standard
files_reviewed: 10
files_reviewed_list:
  - frontend/tsconfig.test.json
  - frontend/tsconfig.json
  - frontend/tsconfig.node.json
  - frontend/src/lib/queryClient.test.ts
  - frontend/src/features/stats/StatsPage.test.tsx
  - frontend/src/features/roster/GetLinkDialog.test.tsx
  - frontend/src/features/player-detail/PlayerTradingCard.test.tsx
  - frontend/src/features/player-view/MatchHistoryTab.test.tsx
  - frontend/src/features/tournament/TournamentPage.test.tsx
  - frontend/src/features/tournament/TournamentTable.test.tsx
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
status: issues_found
---

# Phase 115: Code Review Report

**Reviewed:** 2026-10-04T22:30:00Z
**Depth:** standard
**Files Reviewed:** 10
**Status:** issues_found

## Summary

I reviewed the phase diff (`git diff e21ffd22 HEAD -- frontend`): one new tsconfig leaf, two edited
tsconfigs, and fixture/cast/import fixes in seven test files. I checked each claim against the
compiler rather than trusting it:

- `cd frontend && npx tsc -b` exits 0 on HEAD.
- `tsc -p tsconfig.test.json --listFilesOnly` lists all 46 `*.test.ts(x)` files under `src/`. No
  file is missing, including the shadowed `CupBracketSection.test.tsx`.
- Red-check in a scratch copy (with a separate `node_modules/.tmp`, so the real build-info files were
  not touched): a type error appended to `CupBracketSection.test.tsx` makes `tsc -b` exit 2 and
  names the file. The new reference is live in build mode.
- The nine affected test files (the seven edited plus both CupBracketSection files) pass under
  `vitest run --no-file-parallelism`: 118 tests. The fixture values change no runtime behaviour.
  `isActive: false` replaces a previously missing (falsy) field, and `squadSize: null` matches
  `Tournament.squadSize: number | null`.
- Fixture values match the real types (`Player.positions/active`, `PlayerInfo.positions`,
  `Tournament.squadSize/isActive`). No `as any` and no `@ts-expect-error` were added, so D-06 holds.
  The `as unknown as { ...: ReturnType<typeof vi.fn> }` casts differ from D-07's literal wording
  (`typeof <api>`), but they are correct: `typeof <api>` would drop the `.mockResolvedValue`
  members the tests call. The SUMMARY records this choice, and it matches the existing
  `GetLinkDialog.test.tsx` pattern.

One real gap remains. The workaround for TypeScript's same-basename extension shadowing fixes only
the one known pair. A future pair is silently dropped from type-checking, which is the same accident
class this phase exists to close. I reproduced this.

## Warnings

### WR-01: Same-basename test pairs are still silently skipped; the `files` entry fixes only today's pair

**File:** `frontend/tsconfig.test.json:7-9`
**Issue:** TypeScript's wildcard `include` drops `X.test.tsx` whenever `X.test.ts` exists in the same
directory, because of extension priority. The phase handles this by listing the one current pair
literally (`"files": ["src/features/tournament/CupBracketSection.test.tsx"]`). Reproduced in a
scratch copy: adding a valid `src/features/roster/Probe.test.ts` next to a
`src/features/roster/Probe.test.tsx` holding `const bad: number = "x"` gives
`npx tsc -b` → **exit 0**, and `--listFilesOnly` shows only `Probe.test.ts`. vitest still *runs* the
`.tsx` file, so the result is a test that executes but is never type-checked: the exact drift this
phase closes, reachable by an ordinary mistake (giving a logic test the same name as the
component's render test). It has already happened once in this codebase.

The pair exists only because `CupBracketSection.test.ts` is a pure-logic test (`penaltyGuard`, no
rendering) named after the component.
**Fix:** Remove the pair instead of special-casing it, so the config has no one-off entry:

```bash
git mv frontend/src/features/tournament/CupBracketSection.test.ts \
       frontend/src/features/tournament/cupBracketPenaltyGuard.test.ts
```

```jsonc
// frontend/tsconfig.test.json — drop the "files" entry and its comment
{
  "extends": "./tsconfig.app.json",
  "compilerOptions": { ... },
  "include": ["src/**/*.test.ts", "src/**/*.test.tsx", "src/**/*.d.ts"],
  "exclude": []
}
```

Keep the shadowing explanation as a one-line comment next to `include` so the next person knows why
`X.test.ts` + `X.test.tsx` pairs are avoided. Per CLAUDE.md calibration rule 5, do **not** add a
checker for new pairs. Record that as a named residual.

## Info

### IN-01: `GetLinkDialog.test.tsx` PLAYER fixture is untyped, so `positions` infers as `never[]`

**File:** `frontend/src/features/roster/GetLinkDialog.test.tsx:50,52,552,711`
**Issue:** `const PLAYER = { ..., positions: [], active: true }` has no annotation, and
`renderDialog(player: typeof PLAYER | null)` derives its parameter type from the literal. Under
`strict`, `positions: []` infers as `never[]`. Two consequences:
(a) a future required field on `Player` is reported at the `<GetLinkDialog player={player}>` JSX
call, not at the stale fixture;
(b) any later test passing `{ ...PLAYER, positions: ['ST'] }` to `renderDialog` fails to compile
for a spurious reason.
The same `never[]` inference applies to `MatchHistoryTab.test.tsx:5`, but there the object flows
straight into a typed `MatchHistoryResponse`, so the effect is harmless.
**Fix:** `const PLAYER: Player = { ... }` (import `type Player` from `@/types/player`), and type
`renderDialog(player: Player | null = PLAYER)` and the two `PLAYER_B` literals the same way.

### IN-02: `src/**/*.d.ts` include glob matches nothing today

**File:** `frontend/tsconfig.test.json:10`
**Issue:** No `.d.ts` file exists under `frontend/src/`. Ambient `vite/client` types come from
`compilerOptions.types`. The glob is harmless and forward-compatible (D-02 allowed it), but its
presence suggests a dependency that does not exist.
**Fix:** None required. Optionally drop it, or leave it as deliberate forward-compat.

---

_Reviewed: 2026-10-04T22:30:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
