# Phase 119: Residuals Paydown - Context

**Gathered:** 2026-10-08
**Status:** Ready for planning

<domain>
## Phase Boundary

Close four named residuals carried out of v5.6 to v5.8, each against its own evidence:

- **OPS-20:** prove a fresh `scripts/bootstrap-gcp.sh` on a throwaway GCP project brings Cloud SQL up with
  automated backups enabled, then delete the project.
- **DOC-26:** make README's frontend verification command say how it relates to CI's `test-frontend` job.
- **ROST-17:** give the roster avatar link a 44×44px tap target with no visual change.
- **ROST-18:** a Get Link dialog closed and reopened mid-request cannot fire a second token POST.

No new capability. Nothing here changes the backend, the CI workflows or the database.

</domain>

<decisions>
## Implementation Decisions

### OPS-20 — throwaway GCP bootstrap
- **D-01:** Claude runs the whole check from the interactive session, using the operator's existing
  `gcloud` login. That covers `gcloud projects create`, linking the operator's billing account,
  `bootstrap-gcp.sh` with `PROJECT_ID` set to the throwaway id, the backup check, and the delete.
  The operator confirms twice: once before the project is created, once before it is deleted.
  This is a `checkpoint:human-verify`-style gate at each of those two points, not a hand-back of
  the commands. — **Reversibility:** one-way — creating a billed project and deleting it are real
  cloud actions on the operator's account; the 30-day purge window is the only undo.
- **D-02:** Bootstrap only. No backend or frontend deploy to the throwaway project. The evidence is
  `gcloud sql instances describe futbold-db --format="yaml(settings.backupConfiguration)"`
  showing `enabled: true`, captured verbatim.
- **D-03:** Deletion proof is `gcloud projects describe <id>` returning
  `lifecycleState: DELETE_REQUESTED` after `gcloud projects delete`, captured verbatim. A separate
  billing-unlink check was offered and not chosen.
- **D-04:** The project id is a fresh, obviously throwaway name, for example
  `futbold-ops20-<yymmdd>`. Never reuse or target the prod project. Bootstrap's other required
  inputs (`GITHUB_REPO`, `APEX_DOMAIN`) get values that cannot be confused with prod trust
  boundaries. The planner should pick them so the WIF trust binding on the throwaway project is
  harmless (it is deleted anyway).
- **D-05:** `bootstrap-gcp.sh` runs `gcloud config set project "${PROJECT_ID}"`, which changes the
  operator's global gcloud default. Record the active project with
  `gcloud config get-value project` before the run, and restore it after the delete. Then confirm
  `gcloud config get-value project` reads the original value again. Without this, later `gcloud`
  commands would quietly target a deleted project.
- **D-06:** Doc portability (standing project rule): any runbook or SUMMARY text uses a placeholder
  for project ids and billing account ids, never the operator's real values.

### DOC-26 — README vs CI
- **D-07:** Keep README's `(cd frontend && npm run lint && npm run test && npm run build)`. It is
  stricter than CI and matches CLAUDE.md's frontend test gate. Add one clause saying CI's
  `test-frontend` job runs `tsc -b`, lint and unit tests only, and that the Vite production bundle
  is built only inside the deploy job's Docker image build. So `build` locally catches bundle
  errors before a deploy would. Don't change either CI workflow.
- **D-08:** Before writing, re-check the claim against both `.github/workflows/ci-cloudrun.yml`
  and `.github/workflows/ci-railway.yml` (the job set is meant to be identical) and the frontend
  `Dockerfile`, so the sentence is true of both deploy paths. The doc-link gate must pass in a
  clean throwaway worktree (CLAUDE.md close procedure step 4).

### ROST-18 — Get Link reopen mid-request
- **D-09:** When the dialog reopens for the same player while that player's token request is
  still in flight, the Generate button shows "Generating..." and stays disabled. When the first
  request settles, the dialog shows that request's link. Exactly one POST.
- **D-10:** The guard is per player. Reopening for a different player while another player's
  request is in flight leaves that player's Generate enabled.
- **D-11:** The fix must keep the Phase 111 guarantees in `GetLinkDialog.tsx`:
  - the WR-02 dialog-generation supersession (a stale result never writes into a later session's
    state);
  - stale QR and copy feedback reset on close;
  - invalidation by the pinned `playerId`.
  It changes what "pending" means across a close, not those resets.
- **D-12:** The regression test must be red-checked against the unfixed component: revert the
  fix, see the expected failure, restore. The assertion is "one token-generation POST", counted
  at the API mock. A bare `act()` around a resolved React Query promise does not flush it (see
  memory note `regression-test-red-check-rq-act-flush.md`), so drive the test with
  `findBy*`/`waitFor`.

### ROST-17 — avatar tap target
- **D-13:** Put the hit-area extension inside `PlayerAvatarLink`, so both call sites get it:
  - the phone card stack (`PlayerTable.tsx`, `size="sm"`, 36px);
  - the desktop table (`columns.tsx`, default `md`, 40px).
  Use an invisible extension of the link's hit box to at least 44×44px, for example a positioned
  pseudo-element. The avatar's rendered size, the row or card height and the spacing must not
  change. Don't enlarge the avatar.
- **D-14:** Keep everything Phase 112 fixed:
  - `aria-hidden="true"` and `tabIndex={-1}` (a pointer-only duplicate, one tab stop per player);
  - the hover ring colour shift and its no-size-change rule;
  - deactivated rows getting no anchor;
  - the extension must not overlap or steal taps from the name link next to it, or from the row
    actions.
- **D-15:** Proof is a Claude-in-Chrome measurement on `/roster` at 360 and 390px:
  - the link's hit box is at least 44×44, checked with `getBoundingClientRect` on the extended
    area and `elementFromPoint` at its edges;
  - row and card heights are identical before and after;
  - Tab order still skips the avatar;
  - the name link stays tappable at its own bounds.
  Record the numbers in the verification report. jsdom cannot observe layout, so a vitest class
  assertion is not proof. If there is a unit test, assert structure (for example, that the
  extension element exists), not size.

### Gate
- **D-16:** CLAUDE.md frontend test gate: `cd frontend && npm run lint && npm run test && npm run build`
  must be green before any plan touching `frontend/` closes. Use `--no-file-parallelism` for the
  true vitest result on this box.

### Claude's Discretion
- The exact technique for the invisible hit area, and how the per-player in-flight state is held:
  for example, a mutation keyed per player, `useIsMutating` with a `mutationKey`, or a ref map
  that survives the close.
- Plan breakdown and ordering. OPS-20 needs the operator present for its two confirmations, so it
  is a natural standalone plan.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements and roadmap
- `.planning/ROADMAP.md` § "Phase 119: Residuals Paydown" — the five success criteria
- `.planning/REQUIREMENTS.md` § Residuals — OPS-20, DOC-26, ROST-17, ROST-18

### OPS-20
- `scripts/bootstrap-gcp.sh` — the script under test; `--backup-start-time` block (OPS-19) and `gcloud config set project`
- `.planning/milestones/v5.8-phases/114-cloud-sql-backups-in-bootstrap-setup-doc/` — Phase 114, where OPS-19 added backups (`114-01-SUMMARY.md`, `114-REVIEW.md`, `114-VALIDATION.md`)
- `docs/CLOUD-RUN-SETUP.md` — the setup runbook that cites bootstrap

### DOC-26
- `README.md` — the "These are the suites CI runs" testing block (frontend command)
- `.github/workflows/ci-cloudrun.yml`, `.github/workflows/ci-railway.yml` — `test-frontend` job steps
- `frontend/Dockerfile` — where the Vite build actually runs in CI
- `.planning/milestones/v5.7-MILESTONE-AUDIT.md` — origin of the residual (WR-01 and item 4)
- `.planning/milestones/v5.8-phases/115-frontend-test-type-checking-ci-proof/` — Phase 115, which moved CI's type-check to `tsc -b`

### ROST-18
- `frontend/src/features/roster/GetLinkDialog.tsx`, `frontend/src/features/roster/GetLinkDialog.test.tsx`
- `.planning/milestones/v5.6-phases/111-copy-link-feedback/111-REVIEW.md` — IN-07 (origin), WR-01/WR-02/IN-06 guards that must survive
- `.planning/milestones/v5.6-phases/111-copy-link-feedback/111-CONTEXT.md` — dialog decisions D-01..D-08

### ROST-17
- `frontend/src/features/roster/PlayerAvatarLink.tsx`, `PlayerAvatar.tsx`, `PlayerTable.tsx` (card stack), `columns.tsx` (table)
- `.planning/milestones/v5.7-phases/112-roster-avatar-link/112-CONTEXT.md`, `112-UI-SPEC.md`, `112-REVIEW.md` — origin of the tap-target residual and the pointer-only decisions
- CLAUDE.md § UI Components — jsdom cannot observe layout; prove sizing in a real browser

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PlayerAvatarLink`: one wrapper used by both roster views, so a single change covers both.
- `GetLinkDialog`'s `dialogGenRef` and `copyAttemptRef` supersession counters: the established pattern for "a result from a superseded session is dropped".

### Established Patterns
- `PlayerAvatar` sizes: `md: size-10` (40px), `sm: size-9` (36px).
- Card row: `flex items-center gap-2.5` (10px gap) inside `p-3` (12px padding), so an extension of 4px per side fits without touching neighbours.
- The close effect calls `resetGenerate()`, which clears the mutation observer's `isPending`. That is why Generate re-enables on reopen. The first request's `onSuccess` still invalidates `queryKeys.players.token(playerId)`, so the shown link self-corrects. The extra POST is the defect.

### Integration Points
- `RosterPage.tsx` opens `GetLinkDialog` and owns the selected player.
- `playerViewApi.generateToken(playerId)` is the POST to count in the regression test.

</code_context>

<specifics>
## Specific Ideas

- The operator asked what the "throwaway GCP project" was. It does not exist yet: the phase creates
  it, uses it once and deletes it. Say so plainly at the OPS-20 checkpoint, and before asking for
  the create confirmation show the exact id, region and billing account placeholder.
- gsd-core defect 2 was re-checked during this discussion (2026-10-08): `query progress` at tag
  `v5.8` still returns `milestone_name: null` on 1.16.0, which is the latest version on npm.

</specifics>

<deferred>
## Deferred Ideas

- Adding `npm run build` to CI's `test-frontend` job. Offered for DOC-26 and not chosen: it changes
  both workflows, which is outside a doc requirement.

### Reviewed Todos (not folded)
- `2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md` (gsd-core defect 2, the
  `milestone_name` read path). Matched by keyword only. It is the standing upstream monitor, not
  fixable in this repo. Confirmed still present on 1.16.0 during this discussion.

</deferred>

---

*Phase: 119-residuals-paydown*
*Context gathered: 2026-10-08*
