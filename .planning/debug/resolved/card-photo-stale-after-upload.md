---
status: resolved
trigger: "card-photo-stale-after-upload: After a photo upload from the player card, the card shows the new photo without a browser refresh (UAT 147 test 1, gap G-147-1)"
created: 2026-12-13T21:00:00Z
updated: 2026-12-13T21:45:00Z
resolved: 2026-12-13
resolved_by: "Phase 147 plan 147-03 (commits 353cbf58, 8bfb5e93): invalidatePlayerQueries refreshes players.all, detail(id) and detailStats(id) after upload, update, deactivate and reactivate; regression test G-147-1 in PlayerDetailPage.test.tsx red-checked against the 7bf5bdfe hooks (tightened by 5733eb13, review WR-01). Real-browser re-test is UAT 147 test 1."
goal: find_root_cause_only
symptoms_prefilled: true
---

## Current Focus

hypothesis: CONFIRMED (H1) - the photo upload (PlayerForm -> useUploadPhoto) invalidates only queryKeys.players.all = ['players'], but the card on /players/:id renders player.photoUrl from statsQuery keyed ['player-detail','stats',id] (and the page header from the same query), which is not a prefix match, so it is never refetched
test: done - read TanStack partialMatchKey + queryKeys + PlayerDetailPage; reproduced with real @tanstack/query-core 5.105.0 in a scratch script (scratchpad, deleted after the run)
expecting: met - invalidateQueries(['players']) refetched only ['players']; ['player-detail','stats',7] kept the old URL; invalidating detailStats (control) delivered the new URL
next_action: none for the debugger (find_root_cause_only). Caller plans the fix: invalidate/update the per-player detail keys (see Resolution.suggested_fix_direction).
bug_class: Bohrbug (deterministic, same result every run; SBFL skipped, no per-test coverage needed, cause found by direct reading plus a deterministic repro)
reasoning_checkpoint:
  hypothesis: "The card photo stays stale because useUploadPhoto.onSuccess invalidates only ['players'], which prefix-matches none of the per-player queries (['player-detail','stats',id], ['player',id], ['player-detail','matches',id]) that the detail page reads, and the card's photoUrl prop comes from the first of them."
  confirming_evidence:
    - "TanStack partialMatchKey (query-core 5.105.0 utils.js:132-143) compares array elements positionally; 'players' != 'player-detail' and 'players' != 'player'"
    - "Scratch repro with the real library and verbatim keys: after invalidate(['players']) only 'all' refetched (fetches 2, new URL); detailStats/detail/detailMatches stayed at fetches=1 and the old URL; invalidating detailStats then delivered the new URL"
    - "PlayerDetailPage.tsx:298 passes statsQuery.data.player to the card; PlayerTradingCard.tsx:370-375 renders <img src={player.photoUrl}> straight from that prop"
  falsification_test: "If a real mounted PlayerDetailPage, after PlayerForm's upload resolves, showed the new <img src> without a reload, this hypothesis would be wrong. (Not run in a browser; the library-level repro plus the code read is the evidence.)"
  fix_rationale: "n/a (diagnose only). Direction: refresh the keys the detail page reads (or write the upload response into the cache), not the storage layer."
  blind_spots: "No live browser/Cloud Run reproduction was done (production untouched by instruction). An unmounted/remounted detail page after the 60s staleTime would refetch, which is why a later refresh or revisit looks fixed."
  candidate_causes:
    - "code (frontend cache keys): upload invalidates ['players'] but the card reads ['player-detail','stats',id] - CONFIRMED"
    - "data/environment: R2 serves identical URL/key per upload so <img> is browser-cached - ELIMINATED (UUID filename per upload)"
    - "config: R2 public-bucket Cache-Control / CDN caching of an old object - ELIMINATED (new object key, never requested before, nothing to cache)"
  and_gate: "no - one condition is sufficient: the missing invalidation alone produces the symptom; the 60s staleTime only lengthens how long the stale value persists"

## Symptoms

expected: Uploading a player photo from the player card immediately shows the new photo on that card.
actual: "Right after the photo upload, which I triggered from the player card, the player card photo is not refreshed; a browser refresh does reveal the new photo"
errors: None reported
reproduction: UAT 147 Test 1 on production Cloud Run (revision futbold-backend-00060-qsl), photos stored in Cloudflare R2 via R2StorageService; upload succeeded and object landed in the bucket
started: Discovered during Phase 147 UAT on 2026-12-13. Phase 147 changed backend config binding only.

## Eliminated

- hypothesis: R2 returns the same object key / public URL on every upload, so <img src> never changes and the browser serves the cached image
  evidence: PlayerService.uploadPhoto (backend/src/main/java/com/futbold/player/PlayerService.java:110) builds filename = id + "_" + UUID.randomUUID() + "." + ext, so every upload yields a distinct key and URL. R2StorageService.store returns publicUrl + "/" + filename. The URL differs per upload.
  timestamp: 2026-12-13T21:00:00Z

- hypothesis: specific to R2 (versus the local storage path)
  evidence: LocalStorageService.store uses the same per-upload UUID filename and returns /api/files/photos/<filename>. The stale-card defect lives in the frontend cache layer, upstream of whichever StorageService returned the URL.
  timestamp: 2026-12-13T21:00:00Z

- hypothesis: introduced by Phase 147
  evidence: Phase 147 touched no frontend code (git log --since=2026-12-01 -- frontend shows only frontend/Dockerfile and package-lock.json, both Phase 146). The mismatched keys date to Phase 19 (048999d1, 2026-03-30: PlayerDetailPage used ['player-detail','stats',id] while mutations from Phase 1 ab621091 invalidated ['players']); Phase 60 (392ce165, 2026-07-02) only renamed them into the queryKeys factory with identical values.
  timestamp: 2026-12-13T21:00:00Z

## Evidence

- timestamp: 2026-12-13T21:00:00Z
  checked: frontend/src/features/roster/usePlayerMutations.ts
  found: useUploadPhoto.onSuccess (and useUpdatePlayer/useCreatePlayer/useDeactivatePlayer/useReactivatePlayer/useDeletePlayer) call invalidateQueries({ queryKey: queryKeys.players.all }) and nothing else. It ignores the Player response returned by the upload (which carries the new photoUrl).
  implication: the only cache entries refreshed after an upload are those whose key starts with 'players'.

- timestamp: 2026-12-13T21:00:00Z
  checked: frontend/src/lib/queryKeys.ts
  found: players.all = ['players']; players.detail(id) = ['player', id]; players.detailStats(id) = ['player-detail','stats',id]; players.detailMatches(id) = ['player-detail','matches',id]; players.cardStats = ['player-detail','card-stats',...]. Only players.all begins with 'players'.
  implication: none of the three per-player keys the detail page reads is a prefix-match of ['players'].

- timestamp: 2026-12-13T21:00:00Z
  checked: node_modules/@tanstack/query-core 5.105.0 utils.js partialMatchKey (line 132-143)
  found: arrays are compared element by element: a[i] vs b[i] for i < b.length; 'players' !== 'player-detail' and 'players' !== 'player'.
  implication: invalidateQueries(['players']) cannot touch the detail page's queries.

- timestamp: 2026-12-13T21:00:00Z
  checked: frontend/src/features/player-detail/PlayerDetailPage.tsx lines 55-65, 250-303, 311-317
  found: the manager layout renders <PlayerTradingCard player={statsQuery.data.player}> (line 298) and the header avatar from the same statsQuery.data.player.photoUrl (line 256-262); statsQuery.queryKey = queryKeys.players.detailStats(playerId). The Edit button opens <PlayerForm editingPlayer={playerQuery.data}> (line 313), whose submit runs update then useUploadPhoto.mutateAsync (PlayerForm.tsx:62-71). Upload is therefore only reachable on this page via the Edit dialog, which is the "triggered from the player card" path.
  implication: the card's photo prop comes from a query the upload never invalidates; PlayerForm closes (onClose) and the card keeps the old photoUrl until a full reload refetches statsQuery.

- timestamp: 2026-12-13T21:00:00Z
  checked: PlayerTradingCard.tsx line 370-375
  found: card renders <img src={player.photoUrl}> straight from its prop; it has no query of its own for the player's photo (its own queries are seasons/tournaments/cardStats, none carry photoUrl).
  implication: the card is a pure view of the parent's cached statsQuery data.

- timestamp: 2026-12-13T21:00:00Z
  checked: other consumers of the same mutation
  found: /roster (RosterPage) and /cards (CardsPage) read queryKeys.players.all via playersApi.getAll, which IS invalidated, so the roster table avatar and the /cards grid refresh correctly. Upload is only reachable from RosterPage and PlayerDetailPage (grep of <PlayerForm).
  implication: the defect is confined to the per-player detail page (card view, header avatar); same class affects name/jersey edits made from that page (useUpdatePlayer invalidates the same ['players'] key), so the card name/jersey also go stale after Edit.

- timestamp: 2026-12-13T21:15:00Z
  checked: deterministic repro, scratch script using the repo's real @tanstack/query-core 5.105.0 with the verbatim keys from queryKeys.ts (observers mounted on ['players'], ['player',7], ['player-detail','stats',7], ['player-detail','matches',7]; server flips photoUrl old->new; then invalidateQueries({queryKey:['players']}) exactly as useUploadPhoto does)
  found: |
    after invalidate(["players"]):
      all            fetches=2 photoUrl=NEW
      detail         fetches=1 photoUrl=OLD
      detailStats    fetches=1 photoUrl=OLD
      detailMatches  fetches=1 photoUrl=OLD
    control, after invalidate(detailStats): detailStats fetches=2 photoUrl=NEW
  implication: reproduces the defect deterministically at the cache layer; the missing invalidation is both necessary and sufficient.

- timestamp: 2026-12-13T21:15:00Z
  checked: frontend/src/lib/queryClient.ts and grep for setQueryData
  found: global default staleTime = 60s; no setQueryData anywhere in non-test code (no optimistic/response-seeded update path).
  implication: after the upload the detail query is still "fresh", so nothing refetches it on dialog close; it only refetches on a full reload, or on a later mount/refocus once 60s have passed. Matches "a browser refresh does reveal the new photo".

- timestamp: 2026-12-13T21:15:00Z
  checked: test coverage, grep for uploadPhoto/useUploadPhoto in tests
  found: no test references uploadPhoto/useUploadPhoto; PlayerDetailPage.test.tsx and PlayerForm.test.tsx (create/update only) do not assert that the detail-page card refreshes after an edit/upload. There is no test file for usePlayerMutations at all (only RosterPage.tsx and PlayerForm.tsx import it), so the invalidation key set is unpinned.
  implication: this is why no existing gate caught it (no gate existed for this class).

## Resolution

root_cause: |
  Pre-existing frontend cache-invalidation key mismatch, not R2 and not Phase 147.
  PlayerForm (opened from the Edit button on PlayerDetailPage, the only upload path on the player page) uploads via useUploadPhoto, whose onSuccess invalidates only queryKeys.players.all = ['players'] and discards the upload response (which already carries the new photoUrl). The card and the page-header avatar on /players/:id take player.photoUrl from statsQuery.data.player, keyed queryKeys.players.detailStats(id) = ['player-detail','stats',id]. TanStack's prefix match cannot map ['players'] onto ['player-detail', ...] or ['player', id], so those entries are never invalidated, and with the global staleTime of 60s they keep serving the old photoUrl until a full reload (or a later remount/refocus after 60s). The roster table and /cards grid read ['players'], so they refresh correctly, which is why only the detail-page card looks broken.
  Not R2-specific: backend names each upload id_<random UUID>.<ext> (PlayerService.java:110) so the URL always changes, for both R2StorageService and LocalStorageService; browser image caching is not involved.
  Introduced: Phase 19 (048999d1, 2026-03-30) when PlayerDetailPage + PlayerForm were wired to the Phase 1 mutations (ab621091); Phase 60 (392ce165) only moved the same key values into the queryKeys factory. Phase 147 touched no frontend code.
  Same defect class: useUpdatePlayer (name/jersey edit from the same dialog) and deactivate/reactivate also invalidate only ['players'], so the card name, jersey number and header on the detail page go stale the same way.
fix: (not applied - find_root_cause_only)
verification: root cause confirmed by deterministic query-core repro (see Evidence); no fix attempted, no production access
suggested_fix_direction: |
  Make the per-player mutations also refresh the keys the detail page reads: invalidate queryKeys.players.detailStats(id) and queryKeys.players.detail(id) (and optionally detailMatches) in useUploadPhoto/useUpdatePlayer onSuccess, or write the returned Player's photoUrl into those caches via setQueryData. Prefer a shared helper in usePlayerMutations.ts so all five mutations stay in sync, and a possible prefix-based layout (e.g. a common 'player' root) is a bigger refactor that queryKeys.ts D-02 currently forbids. Add a regression test (red-check it per the memory note: revert the fix and confirm it fails) that mounts PlayerDetailPage, runs the upload, and asserts the card <img src> changes.
files_changed: []
files_involved:
  - frontend/src/features/roster/usePlayerMutations.ts (onSuccess invalidates only queryKeys.players.all; ignores the upload response)
  - frontend/src/lib/queryKeys.ts (players.all ['players'] is not a prefix of detailStats/detail/detailMatches)
  - frontend/src/features/player-detail/PlayerDetailPage.tsx (card and header read statsQuery.data.player, key detailStats)
  - frontend/src/features/roster/PlayerForm.tsx (the upload trigger, lines 62-71)
specialist_hint: typescript (react / TanStack Query)
severity_note: minor, matches UAT severity; self-heals on reload
