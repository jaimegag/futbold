# Phase 61: Card Image Export - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-02
**Phase:** 61-card-image-export
**Areas discussed:** Control placement & label, Filename & format, Edge-state behavior, Mobile share & failure UX

---

## Control Placement

| Option | Description | Selected |
|--------|-------------|----------|
| Below the card | Button centered under the 357px card, inside PlayerTradingCard so both views get it; never captured in export | ✓ |
| Floating over card corner | Icon button overlaid on a card corner; sleeker but must be excluded from capture and may overlap jersey number | |
| In the Stats/Card toggle row | Next to Match History button in PlayerDetailPage; but that row also shows in Stats view | |

**User's choice:** Below the card
**Notes:** Keeps the control co-located with the card, works for manager + token viewer with no duplication, and stays outside the capture node.

## Control Label

| Option | Description | Selected |
|--------|-------------|----------|
| Adaptive: Share / Save | 'Share card' + share icon on mobile (Web Share), 'Save card' + download icon on desktop | ✓ |
| Always 'Save card' + download icon | One consistent label; mobile still opens share sheet under the hood | |
| Icon only | Just a glyph, no text — most compact, less discoverable | |

**User's choice:** Adaptive: Share / Save
**Notes:** Label reflects what the button actually does per platform.

---

## Format

| Option | Description | Selected |
|--------|-------------|----------|
| PNG | Lossless — keeps platinum text, badges, borders crisp | ✓ |
| JPEG | Smaller, but softens small text and thin silver borders | |

**User's choice:** PNG

## Filename

| Option | Description | Selected |
|--------|-------------|----------|
| player-name-card.png | Slugified player name, e.g. jane-doe-card.png | ✓ |
| Include jersey number | e.g. jane-doe-10-card.png — disambiguates same names | |
| Include active filter | e.g. jane-doe-2024-card.png — encodes season/tournament | |

**User's choice:** player-name-card.png
**Notes:** Clean and predictable; collisions overwrite harmlessly.

---

## Edge-state Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Disable on '—', allow otherwise | Grey out only while '—' placeholders show (empty filter / loading); allow a real 'No stats' result | ✓ |
| Always enabled | Export whatever's on screen, including '—' | |
| Disable on both '—' and 'No stats' | Only allow when non-zero stats exist | |

**User's choice:** Disable on '—', allow otherwise
**Notes:** A zero-stats card is a legitimate, complete card; only an incomplete/loading selection is blocked. Maps to the card's existing `isEmptySelection || isLoading`.

---

## Mobile Share Payload

| Option | Description | Selected |
|--------|-------------|----------|
| Image file only | Share just the PNG; matches 'download an image', no token leak | ✓ |
| Image + title text | PNG plus player name (no URL) | |
| Image + player share link | Include /players/:id?token= URL — token-leak risk for viewers | |

**User's choice:** Image file only
**Notes:** Avoids a token viewer re-sharing their private access token; link sharing is Phase 62.

## Feedback UX

| Option | Description | Selected |
|--------|-------------|----------|
| Spinner + inline error | Disabled/spinner while rendering; brief inline failure message — matches GetLinkDialog pattern | ✓ |
| Spinner only | No visible error on failure (silent) | |
| Add a toast system | Introduce sonner/toast for success + error | |

**User's choice:** Spinner + inline error
**Notes:** No toast dependency added; a user-cancelled Web Share (AbortError) is swallowed silently, not treated as an error.

---

## Claude's Discretion

- Exact spinner/disabled visual treatment and inline error copy wording.
- The filename slugify implementation (lowercase, spaces/diacritics → hyphens).
- The precise `pixelRatio` value — set by the research spike.

## Deferred Ideas

- Sharing the player link / QR code — Phase 62 (SHARE-02).
- Encoding filter or jersey number into the filename — declined (D-04).
- Title/URL in the Web Share payload — declined for token-leak safety (D-06).
- A toast/notification system — declined this phase (D-07).
