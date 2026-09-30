# Requirements: Futbold — v5.6 Player Page Responsive Polish

**Defined:** 2026-09-27
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.6 Requirements

### Player View

- [x] **VIEW-16**: On `/players/{id}` (manager, viewer and token layouts), a user at a viewport narrower than 360px can open the Tournament filter dropdown and see the whole menu, not cropped on the right. At narrow widths the filter moves onto its own row, the way `/matches` already does. Verified in a real browser at 360px, not jsdom
- [x] **VIEW-17**: On `/players/{id}` with Pitch selected, at viewports 640px and wider, the position bubbles and their labels are sized relative to the pitch's own width, keeping the proportions they already have below 640px. (The `/stats` pitch is VIEW-18.)
- [x] **VIEW-18**: On `/stats` with Pitch selected, at viewports 640px and wider, each pitch card's position bubbles, labels and values are sized relative to that card's own width, keeping the proportions they have below 640px, with no switch to the fixed-px sizing at 640px. Added at Phase 110 UAT (2026-09-27): the fixed-px desktop labels read smaller and lighter than the phone ones

### Sharing

- [x] **SHARE-03**: In the Player link / QR dialog, clicking Copy gives visible confirmation: the icon becomes a checkmark with a "Copied" label for about 2 seconds, then returns to normal. If the clipboard write fails, the user sees an error message instead of nothing. No toast library is added

## Future Requirements

- **Toast notification system** — deferred; the inline checkmark and "Copied" label (SHARE-03) covers the only current need. Revisit if a second feature needs transient notifications.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Dropdown changes on `/cards`, `/stats`, `/matches` | Operator verified none of them crop; `/matches` already wraps the filter and is the model for VIEW-16 |
| Toast library (e.g. shadcn sonner) for copy feedback | Operator chose inline confirmation; a new dependency for one message is not warranted |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| VIEW-16 | Phase 110 | Complete |
| VIEW-17 | Phase 110 | Complete |
| VIEW-18 | Phase 110 | Complete |
| SHARE-03 | Phase 111 | Complete |

**Coverage:**
- v5.6 requirements: 4 total
- Mapped to phases: 4
- Unmapped: 0

---
*Requirements defined: 2026-09-27*
*Last updated: 2026-09-30 — coverage count corrected to 4 (VIEW-18 was added at Phase 110 UAT)*
