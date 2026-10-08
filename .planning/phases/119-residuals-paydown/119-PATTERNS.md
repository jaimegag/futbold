# Phase 119: Residuals Paydown - Pattern Map

**Mapped:** 2026-10-08
**Files analyzed:** 5 (2 code, 1 test, 1 doc, 1 evidence-only)
**Analogs found:** 5 / 5 (all tracked in git; no mirror paths)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `frontend/src/features/roster/PlayerAvatarLink.tsx` | component | request-response (navigation link) | itself (Phase 112); sizing precedent in CLAUDE.md UI rules | exact (in-place edit) |
| `frontend/src/features/roster/GetLinkDialog.tsx` | component | CRUD (mutation + query) | itself: `dialogGenRef` / `copyAttemptRef` supersession pattern | exact (in-place edit) |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | test | request-response, deferred promise | its own C8 (L552-604) and C14 (L711+) | exact |
| `README.md` (Testing, L131-139) | doc | n/a | the existing sentence at L139 | exact |
| OPS-20 run evidence (no code file) | evidence | batch | Phase 114 `114-VERIFICATION.md` L28-33; `scripts/bootstrap-gcp.sh` is read-only input | role-match |

No `useIsMutating` or `mutationKey` usage exists anywhere under `frontend/src` (grepped). There is no in-repo analog for the per-player in-flight state; see "No Analog Found".

## Pattern Assignments

### `frontend/src/features/roster/PlayerAvatarLink.tsx` (component, ROST-17)

**Analog:** itself, 21 lines. Edit only the `className`; add `relative` plus the centered 44px `before:` pseudo-element. Keep every other class and attribute. The UI-SPEC reference shape is `relative before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2`. A Tailwind v4 `before:` utility also needs `before:content-['']` (v4 emits `content: var(--tw-content)` automatically, but verify in the browser that the box exists).

**Current code to extend** (lines 10-20):
```tsx
export function PlayerAvatarLink(props: ComponentProps<typeof PlayerAvatar>) {
  return (
    <Link
      to={`/players/${props.id}`}
      aria-hidden="true"
      tabIndex={-1}
      className="inline-flex shrink-0 rounded-full align-middle cursor-pointer hover:[&_[data-slot=avatar]]:ring-[#8b1c1c] [&_[data-slot=avatar]]:transition-[box-shadow] [&_[data-slot=avatar]]:duration-150 [&_[data-slot=avatar]]:ease-out motion-reduce:[&_[data-slot=avatar]]:transition-none"
    >
      <PlayerAvatar {...props} />
    </Link>
  );
}
```

Keep: `aria-hidden`, `tabIndex={-1}`, `rounded-full`, `shrink-0`, `align-middle`, `cursor-pointer`, and the hover-ring child selectors. The component has no unit test file today. If one is added, assert structure only (`aria-hidden="true"`, `tabindex="-1"`). Never assert size (jsdom cannot lay out).

**Proof:** Claude-in-Chrome on `/roster` at 360, 390 and 1280px, per the UI-SPEC "Proof" table. Prior real-browser evidence format to copy: `.planning/milestones/v5.7-phases/112-roster-avatar-link/112-VERIFICATION.md` and `112-UAT.md`. The Clipping check (an ancestor with `overflow` clipping the pseudo-element) is the main risk; `elementFromPoint` at the four edges detects it.

---

### `frontend/src/features/roster/GetLinkDialog.tsx` (component, ROST-18)

**Analog:** itself. Established supersession pattern to extend, not replace:

**Counters** (lines 47-56):
```tsx
const copyAttemptRef = React.useRef(0);
const dialogGenRef = React.useRef(0);
```

**Mutation** (lines 90-109): `useMutation({ mutationFn: ({playerId, gen}) => playerViewApi.generateToken(playerId), onSuccess: (data, {playerId, gen}) => { queryClient.invalidateQueries({ queryKey: queryKeys.players.token(playerId) }); if (gen !== dialogGenRef.current) return; setGeneratedToken(data.token); ... } })`.

**Defect site** (lines 111-132): the close branch calls `resetGenerate()` (line 127), which clears `generateMutation.isPending`. So on reopen the button at lines 273-278 (`disabled={generateMutation.isPending}`) and 290-296 (Regenerate) re-enable and a second POST can fire. The first request's `onSuccess` still invalidates by pinned `playerId`, so the link self-corrects.

**Buttons to drive from the new per-player flag** (lines 273-278, 290-296):
```tsx
<Button
  onClick={() => generateMutation.mutate({ playerId: player!.id, gen: dialogGenRef.current })}
  disabled={generateMutation.isPending}
>
  {generateMutation.isPending ? 'Generating...' : 'Generate Link'}
</Button>
```

**Design options (Claude's discretion under D-09..D-11):**
- Option 1: a `mutationKey: ['generateToken', playerId]` plus `useIsMutating({ mutationKey: [...] })` for the open player. Cache-level state survives the observer `reset()`. Caveat: the mutationKey is fixed at `useMutation` call time, but `playerId` is a per-call variable, and `useIsMutating` can filter on `predicate`/`variables` instead. This is new to the repo (no precedent).
- Option 2: a `useRef<Set<number>>` of in-flight player ids, add in `mutationFn`, delete in `onSettled`, plus a state tick to re-render. This stays closest to the existing ref-counter style in this file.
- Whichever is chosen: `pending = <per-player in-flight> ` replaces `generateMutation.isPending` at the three `disabled`/label sites (L275/277, L293/295, L300). Do not change the close-effect resets (L119-127) other than as needed; `resetGenerate()` may stay. Keep the `gen !== dialogGenRef.current` guard in `onSuccess`. On same-player reopen the first request's result must still show the link, via the invalidation refetch (the `existingTokenQuery.data` effect at L128-131) since the `gen` guard drops the direct `setGeneratedToken`.
- Error path: the in-flight flag must clear on failure (use `onSettled`), so Generate re-enables.

---

### `frontend/src/features/roster/GetLinkDialog.test.tsx` (test, ROST-18 regression)

**Analog:** C8 (lines 552-604) and C14 (lines 711-760) in the same file. 821 lines; add the new cases next to C8/C14 in the `SHARE-03` describe block, or in a new `describe` at the end.

**Mock setup, already in file** (lines 37-49): `vi.mock('@/api/playerView', () => ({ playerViewApi: { getExistingToken: vi.fn(), generateToken: vi.fn() } }))`, with `mockPlayerViewApi` typed casts. `beforeEach` runs `vi.clearAllMocks()` (L83-96).

**Deferred promise + controllable open/player rerender** (copy from C8, lines 557-587):
```tsx
let resolveGenerate: ((value: { token: string }) => void) | null = null;
mockPlayerViewApi.generateToken.mockImplementation(
  () => new Promise<{ token: string }>((resolve) => { resolveGenerate = resolve; }),
);
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const result = render(
  <QueryClientProvider client={client}>
    <GetLinkDialog player={PLAYER} open onOpenChange={() => {}} />
  </QueryClientProvider>,
);
const setProps = (player: Player | null, open: boolean) =>
  result.rerender(
    <QueryClientProvider client={client}>
      <GetLinkDialog player={player} open={open} onOpenChange={() => {}} />
    </QueryClientProvider>,
  );
fireEvent.click(await screen.findByRole('button', { name: /generate link/i }));
await waitFor(() => expect(mockPlayerViewApi.generateToken).toHaveBeenCalledWith(PLAYER.id));
await act(async () => { setProps(null, false); });   // close, RosterPage also nulls player
```

**Assertions for the new test:**
- Reopen with `setProps(PLAYER, true)`; assert `screen.getByRole('button', { name: /generating/i })` is `disabled`; `expect(mockPlayerViewApi.generateToken).toHaveBeenCalledTimes(1)`.
- Settle: `await act(async () => { resolveGenerate?.({ token: 'tok' }); })` then drive with `findBy*`/`waitFor`. For the link to show, the `getExistingToken` mock must return the token after invalidation (`mockResolvedValueOnce(null)` first, then `{ token: 'tok' }`). `await screen.findByRole('textbox')`, the URL input, or `findByRole('button', { name: /^copy$/i })`. Do not rely on a bare `act()` flush (memory note `regression-test-red-check-rq-act-flush.md`).
- Second case: reopen with `PLAYER_B` (`{ id: 2, ... }`, as defined in C8 L553) mid-request; assert `findByRole('button', { name: /generate link/i })` is enabled.
- Red-check is mandatory (D-12): revert the `GetLinkDialog.tsx` change, confirm the new test fails (second POST or enabled button), restore.

---

### `README.md` (doc, DOC-26)

**Analog:** the existing sentence, lines 133-139. Edit line 139 only; D-07 keeps the command at L136.

```md
(cd frontend && npm run lint && npm run test && npm run build)
```
`build` runs `tsc -b` (the same type-check as CI's Type-check step) and then the Vite production build, and `test` is a one-shot Vitest run.

Add one clause: CI's `test-frontend` job runs `tsc -b`, lint and unit tests only; the Vite production bundle is built only inside the deploy job's Docker image build, so `build` locally catches bundle errors before a deploy. Note L131 says "These are the suites CI runs"; the new clause must be consistent with it (the local command is a superset). Before writing, verify the claim in `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml` and `frontend/Dockerfile` (D-08). Gate: `bash scripts/__tests__/doc-links.test.sh` in a clean throwaway worktree.

---

### OPS-20 evidence (no code file)

**Input (read-only):** `scripts/bootstrap-gcp.sh`. Required env at lines 7-9: `PROJECT_ID`, `GITHUB_REPO`, `APEX_DOMAIN`. Line 27 `gcloud config set project "${PROJECT_ID}"` changes the global default (D-05: record before, restore after). The OPS-19 `--backup-start-time` block starts at line 119.

**Evidence-format analog:** `.planning/milestones/v5.8-phases/114-cloud-sql-backups-in-bootstrap-setup-doc/114-VERIFICATION.md` lines 28-33. It already names this exact test: run bootstrap on a throwaway project, then
`gcloud sql instances describe futbold-db --format="yaml(settings.backupConfiguration)" --project="${PROJECT_ID}"`,
expected `enabled: true`, `startTime: '10:00'`, `retainedBackups: 7`. The expected excerpt shape is documented in `docs/CLOUD-RUN-SETUP.md` (Phase 114 "Verify automated backups" block). Capture output verbatim in the SUMMARY with placeholder ids (D-06). Deletion proof per D-03: `gcloud projects describe <id>` showing `lifecycleState: DELETE_REQUESTED`.

## Shared Patterns

### Frontend test gate
**Apply to:** the ROST-17 and ROST-18 plans.
`cd frontend && npm run lint && npm run test -- --no-file-parallelism && npm run build` (D-16, CLAUDE.md). Run explicitly; do not assume.

### Supersession-by-counter
**Source:** `frontend/src/features/roster/GetLinkDialog.tsx` L47-56, L100, L121, L151.
**Apply to:** any new async state in `GetLinkDialog`: tag at start, compare in the settle handler, bump on close.

### Real-browser proof for layout claims
**Source:** CLAUDE.md "UI Components" (truncate sections) and Phase 112 UAT/VERIFICATION.
**Apply to:** ROST-17 only. jsdom assertions on classes are not evidence.

## No Analog Found

| File / concern | Role | Data Flow | Reason |
|---|---|---|---|
| Per-player in-flight mutation state across dialog close (ROST-18) | state | event-driven | No `useIsMutating` or `mutationKey` usage exists under `frontend/src`; planner chooses between the cache-level option and the ref-set option above. Option 2 matches this file's existing ref style. |
| Tailwind `before:` pseudo-element hit area (ROST-17) | style | n/a | Not used elsewhere in the repo (not grepped exhaustively); follow the UI-SPEC reference shape and verify in a real browser. |

## Metadata

**Analog search scope:** `frontend/src/features/roster/`, `frontend/src` grep for `useIsMutating|mutationKey`, `README.md`, `scripts/bootstrap-gcp.sh`, archived phases 112 and 114.
**Files scanned:** about 12 read or grepped.
**Pattern extraction date:** 2026-10-08
