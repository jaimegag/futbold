# Phase 62 — UI Review

**Audited:** 2026-07-05
**Baseline:** No UI-SPEC.md for this phase (UI-phase step deliberately skipped) — audited against abstract 6-pillar standards, grounded in CLAUDE.md UI Components conventions and the locked Phase 62 decisions (D-01..D-07 in `62-CONTEXT.md`).
**Screenshots:** Captured — live dev server (`localhost:5173` + backend on `:8080`) driven with a scripted Playwright session (login → Roster → Get Link → generate/regenerate → download). Screenshots stored under `.planning/ui-reviews/62-20260705-170259/` (gitignored).

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | "Download QR" / "Preparing..." / "Couldn't download — try again" are specific and mirror the Phase 61 export-copy pattern exactly. |
| 2. Visuals | 3/4 | QR renders and reads correctly, but the left-aligned QR/button column sits inside the dialog's full `sm:max-w-lg` width, leaving ~280px of dead whitespace to its right — unbalanced composition. |
| 3. Color | 4/4 | Accent usage is minimal and correct (`text-destructive` only on errors, `border-primary` only on the reused spinner); the hardcoded `#ffffff`/`#000000` QR colors are an explicit, justified design decision (D-04), not system drift. |
| 4. Typography | 4/4 | New markup uses a single font size (`text-sm`) and introduces no new font-weight utility — well inside scale. |
| 5. Spacing | 4/4 | All spacing is standard Tailwind scale (`space-y-2/3/4`, `gap-2`, `px-3`, `py-1`); zero arbitrary bracket values. |
| 6. Experience Design | 2/4 | **The shipped QR has a zero-module quiet zone** (`marginSize`/`includeMargin` never set on `QRCodeSVG`, confirmed via rendered `viewBox="0 0 37 37"` with black modules starting at `M0,0`) — the downloaded PNG (the feature's actual purpose, per D-02/D-03 "printing on a team sheet") has QR modules touching all four edges, which risks scan failures once the asset sits next to other print elements. State coverage (loading/disabled/error/reset) is otherwise solid. |

**Overall: 21/24**

---

## Top 3 Priority Fixes

1. **QR has no quiet zone in the printed asset — the core "printable, scannable" promise of the feature is at risk.** User impact: a manager prints `{slug}-qr.png` for a team sheet; because the PNG has zero white margin baked in (canvas `drawImage` fills the full `QR_SIZE*scale` with no border), any adjacent print element (borders, other players' codes, text) can crowd the quiet zone a scanner needs to lock onto the finder patterns, causing intermittent scan failures — precisely the "print on a team sheet" scenario D-02 calls out. Concrete fix: add `marginSize={2}` (or `includeMargin`) to `QRCodeSVG` in `frontend/src/features/roster/GetLinkDialog.tsx:227-235`, and grow the canvas by the same margin in `handleDownloadQr` (or simply let the increased SVG size carry through, since `QR_SIZE` already drives both the on-screen render and the rasterization source). Verify by re-inspecting the rendered `<svg>`'s `viewBox` — the outer ring should show `0` matrix cells before the first finder-pattern module.

2. **Dialog composition is unbalanced once the QR is present.** User impact: the token-exists state now shows a 180px QR and two small buttons pinned to the left of a 512px-wide (`sm:max-w-lg`) dialog, leaving a large blank void on the right — reads as unfinished/broken layout rather than intentional design. Concrete fix: either center the QR+button column with a `mx-auto` wrapper inside the token-exists branch, or reduce the dialog's `DialogContent` width for this specific dialog instance (e.g. `className="sm:max-w-sm"` on `<DialogContent>` in `GetLinkDialog.tsx:156`) so the whitespace disappears. Screenshot evidence: `.planning/ui-reviews/62-20260705-170259/dialog-only.png`.

3. **No `aria-live`/`aria-busy` signal on the Download QR button while its label swaps to "Preparing..."** User impact: a screen-reader user who activates the button gets no announcement that the app is working or has finished — the button's inner text changes but plain buttons aren't implicit live regions. Concrete fix: add `aria-busy={qrDownloading}` to the `<Button>` at `GetLinkDialog.tsx:236-249`, or wrap the label span in a visually-hidden `aria-live="polite"` region announcing "Preparing download" / "Download ready".

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)
- `GetLinkDialog.tsx:248` — `"Preparing..."` swap label is specific to the action (not a generic "Loading..."), matching the file's existing `"Generating..."` / `"Regenerating..."` precedent at lines 179/197.
- `GetLinkDialog.tsx:147` — `"Couldn't download — try again"` is a direct, deliberate mirror of Phase 61's `"Couldn't export — try again"` (per 62-02-SUMMARY.md and 62-02-PLAN.md interfaces section) — consistent voice across sibling share features.
- Button label `"Download QR"` (line 248) is unambiguous and task-specific; no generic "Submit"/"OK"/"Click Here" patterns were introduced by this phase (the file's one pre-existing `"Cancel"` at line 204 belongs to the regenerate-confirm branch, out of this phase's scope).
- No empty-state or error-pattern grep hits beyond the one reviewed above; nothing generic slipped in.

### Pillar 2: Visuals (3/4)
- `aria-label` is present on the QR svg (`GetLinkDialog.tsx:234`, confirmed live: `role="img"` + `aria-label="QR code for {name}'s share link"`) and the Copy button pairs an icon with `sr-only` text + a `title` — consistent with the file's existing a11y pattern.
- Focus-visible ring on "Download QR" was verified by keyboard `Tab` (screenshot `btn-focus-zoom.png` vs `btn-unfocused-zoom.png`) — present and consistent with the Copy/Regenerate buttons; no regression here.
- **Gap:** the QR + Download QR + (implicit) whitespace occupies only the left ~45% of the dialog's content width; screenshot `dialog-only.png` shows a clean, unused right-hand void from roughly x=200 to x=480 in the 512px-wide `DialogContent`. This wasn't a problem before Phase 62 because the URL input row spans the full width — the new QR block is the first element in this dialog that doesn't, and nothing rebalances the composition around it.
- Visual hierarchy is otherwise appropriate: the QR is legitimately the largest, darkest element and correctly reads as the dialog's focal point once a token exists, matching its purpose (this is the reason the dialog is opened).

### Pillar 3: Color (4/4)
- `border-primary` (`GetLinkDialog.tsx:244`) appears exactly once, on the reused spinner — matches the identical spinner markup in `PlayerTradingCard.tsx:612` verbatim (Phase 61 precedent), not a one-off accent addition.
- `text-destructive` appears 3× in the file (lines 185, 251, 269) — all three are genuine error/warning states (regenerate-confirm warning, QR download error, token-generation error). No decorative or non-semantic accent usage.
- Hardcoded `bgColor="#ffffff"` / `fgColor="#000000"` (lines 232-233) and the canvas `fillStyle = '#ffffff'` (line 125) bypass the Tailwind/CSS-variable color system, but this is a locked, explicit design decision (D-04: "Plain black-on-white QR — no team logo, no brand-color tint... maximum scan reliability on any printer") rather than accidental drift — correctly implemented per the contract, not counted against the score.

### Pillar 4: Typography (4/4)
- Grep of the modified file shows a single font-size utility in the new/touched markup: `text-sm` (7 occurrences, all pre-existing pattern reuse — the QR-specific additions introduce zero new sizes).
- Only one font-weight utility (`font-medium`, line 185) exists anywhere in the file, and it predates this phase (regenerate-confirm warning). The QR/Download markup adds no new weight.
- `DialogTitle`/`DialogDescription` sizing comes from the shared `ui/dialog.tsx` primitives, unmodified by this phase.

### Pillar 5: Spacing (4/4)
- All spacing classes found in the file are standard Tailwind scale values: `space-y-4`, `space-y-2`, `space-y-3` (×2), `gap-2` (×3), `px-3`, `py-1` — no arbitrary bracket values (`grep '\[.*px\]\|\[.*rem\]'` returned nothing).
- The new QR group's `flex flex-col items-start gap-2` (line 226) is consistent with the file's existing `flex gap-2` row pattern (line 211) — same spacing unit reused, not a new one-off value.

### Pillar 6: Experience Design (2/4)
- **State coverage is otherwise strong:** `qrDownloading` disables both the Download QR button and the Regenerate button during an in-flight download (lines 240, 260) — correctly prevents regenerating the token mid-download, which would silently invalidate the QR being rasterized. `qrError` clears on dialog close, on successful regenerate, and is scoped with `role="alert"` (line 251) for correct screen-reader announcement of the error itself. A 10s rasterize timeout (`QR_RASTERIZE_TIMEOUT_MS`, line 22) guards against a spinner that never clears if the offscreen `<img>` never fires `load`/`error`. Verified live: forcing `canvas.toBlob` to return `null` correctly surfaces `"Couldn't download — try again"` in `text-destructive` and re-enables Regenerate (screenshot `dialog-error-state.png`).
- **Primary defect:** `QRCodeSVG` is rendered with no `marginSize`/`includeMargin` prop (defaults are `marginSize: 0`, `includeMargin: false` per `qrcode.react`'s own type declarations). Live DOM inspection confirms the rendered `<svg>` has `viewBox="0 0 37 37"` with the first finder-pattern module beginning at `M0,0` — i.e., a literal zero-pixel quiet zone. Because `handleDownloadQr`'s canvas is exactly `QR_SIZE * scale` and the source image is drawn to fill that canvas edge-to-edge (`ctx.drawImage(img, 0, 0, canvas.width, canvas.height)`, line 127), the downloaded PNG inherits the same zero-margin composition — the actual print artifact this feature exists to produce (D-02/D-03) has no built-in quiet zone. This is a functional defect, not a cosmetic one: the ISO/IEC 18004 QR spec calls for a 4-module quiet zone specifically because scanners use it to lock onto the finder patterns, and the intended use case (printing next to other content on a team sheet) is exactly the scenario where a missing quiet zone causes real scan failures.
- Minor gap: no `aria-busy`/`aria-live` on the Download QR button during the "Preparing..." label swap (see Priority Fix #3) — a smaller but genuine screen-reader gap.
- The 5 automated tests (per `62-02-SUMMARY.md`) validate encoded value, visibility-per-state, download filename, and the inline-error path, but none assert on `marginSize`/quiet zone — this is a real gap in the test suite's coverage of the QR's actual scannability, not just its presence.

---

## Files Audited
- `frontend/src/features/roster/GetLinkDialog.tsx` (audit target — read in full)
- `frontend/src/components/ui/dialog.tsx` (DialogContent/DialogTitle/DialogDescription defaults, for width and typography baseline)
- `frontend/node_modules/qrcode.react/lib/index.d.ts` (confirmed `marginSize`/`includeMargin` defaults)
- `frontend/src/features/player-detail/PlayerTradingCard.tsx` (Phase 61 spinner + download-tail precedent, lines ~55-135, 612)
- `.planning/phases/62-shareable-qr-code/62-02-SUMMARY.md`, `62-01-SUMMARY.md`, `62-02-PLAN.md`, `62-CONTEXT.md`
- `CLAUDE.md` (project UI conventions)
- `.claude/skills/sketch-findings-futbold/SKILL.md` (confirmed out of scope for this dialog — trading-card palette, not applicable to shadcn dialog surfaces)
- Live screenshots captured via a scripted Playwright session against `localhost:5173` (backend `localhost:8080`), stored at `.planning/ui-reviews/62-20260705-170259/`: `dialog-only.png`, `dialog-error-state.png`, `dialog-downloading.png`, `dialog2-token-exists.png`, `btn-focus-zoom.png`, `btn-unfocused-zoom.png`, `qr-only-2x.png`, plus roster-page context shots.

Registry audit: `components.json` exists (shadcn initialized) but no `UI-SPEC.md` exists for this phase to enumerate third-party registries — registry safety audit skipped per the auditor's own gating rule.
