---
created: 2026-09-21
resolves_phase: null
source: 100-REVIEW.md (WR-02) — carried forward from .planning/todos/completed/2026-09-21-card-filter-tab-override-cr-01.md (commit 0b404a4b)
severity: warning
audit_acknowledged:
  milestone: v5.2
  at: 2026-09-22
---

# Guard-reset effect is declared after the seed effects it is meant to unblock (WR-02)

`frontend/src/features/player-detail/PlayerTradingCard.tsx` — the reset effect at **216-220**
(`}, [token, playerId]);`) sits *below* the three one-shot seed effects at **170**, **178** and
**192**.

React runs effects in declaration order, so on a `playerId` change where the new player's data is
already cached, the three seed effects run **first**, see the previous player's still-`true` guard
refs, and skip re-seeding. The reset then clears the refs — one render too late. The dropdowns
silently keep the prior player's defaults.

**Filed separately because the parent todo is closed.** WR-02 was deliberately recorded-not-fixed
alongside CR-01/WR-01; that file has moved to `completed/`, so this is WR-02's only live home.

## Why it is dormant — the precise reason, re-verified 2026-09-21

The Phase 100 review's wording ("`App.tsx` has no player-to-player link, so there is always an
intervening unmount") is right in outcome but imprecise about the mechanism, and the imprecision
matters for what would break it. Verified against the three render sites:

- **`CardsPage.tsx:187` is immune twice over.** Each card is keyed `key={player.id}`
  (`CardsPage.tsx:186`), *and* it passes `controlledTab` / `controlledSeasons`, so `isControlled`
  is true and all three seed effects are gated off by `!isControlled` before the refs matter at
  all. Neither fact alone is load-bearing; both hold.
- **`PlayerDetailPage.tsx:211,252` is the only uncontrolled site**, and it does **not** unmount on
  a `:id` change — `/players/:id` is one route element, so `playerId` (from `useParams`) mutates in
  place. The unmount that actually saves us is incidental: the page gates the card on
  `statsQuery.data`, so a param change to an *uncached* player drops to a loading branch and
  remounts the card. Cached data skips that branch — which is exactly the WR-02 trigger condition.

So the real reason it is dormant is narrower: **no navigation exists that moves player→player while
PlayerDetailPage stays mounted.** Roster→player unmounts (different route). Back/forward would
qualify, but reaching two consecutive `/players/:id` entries in the history stack itself requires a
player→player navigation. Editing the URL bar is a full page load.

**What would make it live, with no other code change:** a "next/previous player" control on the
card or detail page, a player→player link anywhere, or removing the `statsQuery.data` loading gate.
The first is a plausible feature request — treat this as latent, not theoretical.

## The fix

Move the reset effect **above** the three seed effects. That is the whole change — no logic edit.
Keep its `[token, playerId]` deps and its comment.

Watch the interaction with CR-01 (commit `0b404a4b`): `seededEmptyTournamentFallback` is now
consumed whenever an empty tournament list is *observed*, not only when the All-Time override is
applied. That ref is reset by this same effect, so the ordering defect applies to it identically —
a second player with a non-empty list could be stranded on the first player's All-Time tab.

## Testing — the parent todo called this untestable; that is true only end-to-end

No *user* path reaches it, but a unit test can: render with `playerId={1}`, pre-seed the
`playerId={2}` queries into the same `QueryClient` so the second player's data is already cached,
then `rerender` the same element with `playerId={2}` and assert the dropdowns re-seed to player 2's
defaults. Untried — the cache pre-seeding is the fiddly part (see the `queryKeys.players.*` shapes
and the existing `renderCard` helper in `PlayerTradingCard.test.tsx`).

**Red-check it.** A test written against the current ordering may well pass either way — that trap
bit the CR-01 test in the parent todo. Revert the effect move, confirm the test fails with the
expected message, restore.

## Before marking done

- `cd frontend && npm run lint && npm run test && npm run build` — mandatory per CLAUDE.md for
  anything touching `frontend/`.
- Line numbers above are as of commit `0b404a4b`; re-derive with `grep -n "useRef(false)"` rather
  than trusting them.

## Related

**IN-01 / CARD-F1:** the seeding scaffolding is triplicated across `CardsPage.tsx`,
`PlayerTradingCard.tsx` and `StatsPage.tsx`. CARD-F1 (deferred out of v5.2, tracked in
REQUIREMENTS.md) collapses it — doing that first would likely delete this defect rather than fix
it. Check CARD-F1's status before spending effort here.
