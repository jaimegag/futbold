# Phase 128: Address tech debt: v6.0 review residuals - Context

**Gathered:** 2026-10-22
**Status:** Ready for planning

<domain>
## Phase Boundary

v6.0 closes with a clean slate. The phase does three things:

1. It fixes the eight review findings that the v6.0 milestone audit carried as tech debt: 126 WR-01, 124 IN-01..IN-05, and 126 IN-02/IN-03.
2. It closes the related `players.all` cache window.
3. It refreshes every v6.0 verification report that reads `stale`, so `/gsd-complete-milestone` closes without an override.

No new capability. No requirement IDs: the work is tracked by review-finding IDs and by the D-128-NN decisions below. REQUIREMENTS.md is not touched.

Source of scope: `.planning/v6.0-MILESTONE-AUDIT.md`, tech-debt decision list.

</domain>

<decisions>
## Implementation Decisions

### Cache refresh (126 WR-01 and the roster window)
- **D-128-01:** Wherever match existence changes, invalidate `queryKeys.tournaments.all`. That means `useCreateMatch` and `useDeleteMatch` (`frontend/src/features/match/useMatchMutations.ts`) and `useConfirmImport` (`frontend/src/features/import/useImportMutations.ts`). This fixes 126 WR-01. The harmful direction is deleting the last match: the Squad Size select stays locked for up to the 60s `staleTime` even though the lock note tells the manager to delete matches. The create direction already fails safe through the 409.
- **D-128-02:** Also invalidate `queryKeys.players.all` wherever a field the roster derives from can change. Those fields are `lastAppeared`, `joinedSeason` and `lastSeasonPositionMinutes`. The mutations are stats save and reset (`useStatsMutations.ts`), squad update (`useUpdateSquad`), import confirm, and match delete. The planner confirms the exact list against what feeds `PlayerService`'s activity queries; if a match update or status change also feeds them, include it. This is the canonical CRUD rule from CLAUDE.md (`useMutation` + `invalidateQueries`), not a new pattern.
- **D-128-03:** Proof is one spy test per hook file: match, import and stats. Each asserts that `queryClient.invalidateQueries` is called with the new key on success. Each is red-checked: remove the invalidation, see the test fail, restore it. Extend `useMatchMutations.test.ts` where it already exists. Do not add a guard over all mutations (calibration rule 5).

### Info findings triage (all fixed, none deferred)
- **D-128-04 (124 IN-01):** Give the Last appeared and season-tag columns (`frontend/src/features/roster/columns.tsx` ~86-118) an explicit comparator. It returns 0 for two null rows, so the `Array.prototype.sort` contract holds. Nulls stay last in both sort directions (the D-05 rule from Phase 124), and among themselves they order by jersey number ascending. A custom `sortingFn` sees the `desc` inversion, so "last in both directions" has to come from a pinned trailing key or an equivalent, not from `sortUndefined`. The planner picks the mechanism. Replace the existing `sortUndefined` comment. The existing tests S3/S4 deliberately leave the null pair unordered; tighten them to assert jersey order among nulls in both directions.
- **D-128-05 (124 IN-02):** `PlayerService.create` passes an empty `PlayerActivity` snapshot, such as a `NO_ACTIVITY` constant, instead of calling `loadActivity()`. The other single-player paths keep `loadActivity()`. Do not add per-player query variants.
- **D-128-06 (124 IN-03):** `PlayerControllerIT` seeds use database-assigned ids (`INSERT ... RETURNING id` via `jdbcTemplate.queryForObject`) instead of hard-coded tournament and match ids. This covers both seed blocks, around lines 70-93 and 138-146. Assertions that referenced literal ids use the captured ones.
- **D-128-07 (124 IN-04):** In `PlayerRowActions.tsx`, wrap the divider and the Delete button in one non-wrapping `inline-flex items-center` group, so a wrapped pill row never ends on a lone divider. The P3 test that reads `del.previousElementSibling` must still find the divider. Check it in a real browser at 360px and 768px, since jsdom cannot show wrapping.
- **D-128-08 (124 IN-05):** In `RosterPage.test.tsx`, the destructive-action tests loop over every matching button (desktop cell and mobile card), not `[0]`. They assert that `confirm` is called once per button.
- **D-128-09 (126 IN-02):** Comment-only, at `PlayerTradingCard.tsx` ~231-233. Say that `pct` is a monotone function of minutes over one shared total, so the order is effectively by minutes. Keep the code as is. Exempt under calibration rule 2.
- **D-128-10 (126 IN-03):** Make the two lock-message strings byte-identical: `TournamentService.SQUAD_SIZE_FIXED_MESSAGE` and the `TournamentForm.tsx` FormDescription (~243). They currently differ only by the trailing period, so decide it once; keeping the period in both is the default. Add a "keep in sync with <other file>" comment at each. No test.

### Stale verification refresh
- **D-128-11:** The last wave of this phase is a plan that runs `verification.status` for each of Phases 123-127. For every phase that reads `stale`, it re-runs the verifier (`gsd-verifier`) and commits the regenerated report and digest. Expect 123, 124, 126, and probably 127, because 128 itself edits roster files that 127 covers. It must run after every code change in this phase has landed. It follows CLAUDE.md § Verification fingerprints: no planning file in `covered_files`, and no hand-written digest.
- **D-128-12:** A real regression found by a refreshed report is fixed inside Phase 128. It counts as this phase's single gap-closure round (calibration rule 2). Anything that surfaces after that round becomes a named residual.

### UI design contract
- **D-128-13:** No UI-SPEC. The only visual change is D-128-07's grouping of existing elements, with no new markup, copy or colour. Plan with `/gsd-plan-phase 128 --skip-ui`.

### Claude's Discretion
- How D-128-04 achieves "nulls last in both directions" (pinned trailing key, a wrapper comparator that reads sort direction, and so on), provided it is deterministic and the tests cover asc and desc.
- Exact plan split and waves, provided D-128-11 runs last.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope source
- `.planning/v6.0-MILESTONE-AUDIT.md` — tech-debt decision list and integration-checker findings
- `.planning/phases/126-residuals-paydown/126-REVIEW.md` — WR-01, IN-02, IN-03 (problem and suggested fix)
- `.planning/phases/124-roster-rework/124-REVIEW.md` — IN-01..IN-04, plus IN-05 in the incremental addendum
- `.planning/phases/124-roster-rework/124-REVIEW-DISPOSITION.md`, `.planning/phases/126-residuals-paydown/126-REVIEW-DISPOSITION.md` — set each fixed row to `fixed` with its commit in the Source cell

### Prior decisions this phase must keep
- `.planning/phases/124-roster-rework/124-CONTEXT.md` — D-05 (nulls last in both directions) for Last appeared and season tag
- `.planning/phases/126-residuals-paydown/126-CONTEXT.md` — D-126-03 (tier tie-break), D-126-04..06 (MATCH-16 lock)
- `.planning/phases/127-roster-actual-positions-by-last-season/127-CONTEXT.md` — `lastSeasonPositionMinutes` source for roster badges

### Project rules
- `CLAUDE.md` § Calibration (rules 2 and 5), § Canonical CRUD Pattern, § Verification fingerprints, § Testing & Verification (frontend gate, `mvn -B verify` for IT changes), § UI Components (jsdom cannot prove layout)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `frontend/src/features/match/useMatchMutations.test.ts`: existing test file for the match hooks; extend it for D-128-03.
- `queryKeys` (`frontend/src/lib/queryKeys` or equivalent): `tournaments.all` and `players.all` already exist.

### Established Patterns
- Every mutation's `onSuccess` calls `queryClient.invalidateQueries({ queryKey })`, one call per key.
- Global `staleTime: 60 * 1000` (`frontend/src/lib/queryClient.ts:59`). This is why a missing invalidation shows up as a window of up to 60s.
- `PlayerService` builds every response through `toResponse(player, PlayerActivity)`, and `loadActivity()` is at ~line 137.

### Integration Points
- `TournamentForm.tsx:56`: `squadSizeLocked` reads `editingTournament.hasMatches` from the cached `tournaments.all` list.
- `RosterPage.tsx:33`: Actual Positions map from `players.all`'s `lastSeasonPositionMinutes`.
- Memory note: a bare `act()` around a resolved React Query promise can leave a test passing against unfixed code. Red-check every new test.

</code_context>

<specifics>
## Specific Ideas

- Null-row tie-break is jersey ascending, the API's default order. It matches what users see today.
- Lock message: keep the trailing period in both copies unless the planner finds a reason not to.

</specifics>

<deferred>
## Deferred Ideas

None. Discussion stayed within phase scope.

### Reviewed Todos (not folded)
- `2026-10-28-confirm-railway-billing-shows-no-plan.md`: a dated operator check, due on or after 2026-10-28. It stays pending so this phase can close before that date.
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`: an upstream gsd-core defect, monitor-only by the 2026-08-22 operator decision. It matched on keywords only.

</deferred>

---

*Phase: 128-address-tech-debt-v6-0-review-residuals*
*Context gathered: 2026-10-22*
