---
phase: 62-shareable-qr-code
verified: 2026-07-05T20:10:00Z
status: passed
score: 9/9 automated must-haves verified; the physical-device QR-scan round-trip (success criterion #2) was confirmed by human UAT (62-UAT.md, test 2 pass, 2026-07-05)
overrides_applied: 0
human_verification:
  - test: "Open the Get Link dialog for a player with an existing token, scan the rendered QR with a phone camera / QR scanner app, and confirm it opens the player's token view at /players/:id?token=... in a mobile browser."
    expected: "The scanned link opens the working token-authenticated player view (stats visible, no login prompt) — the token round-trips correctly through the printed/scanned QR."
    why_human: "Physical camera scan → OS QR handler → mobile browser navigation cannot be exercised by grep/unit tests. The automated proxy (GetLinkDialog.test.tsx asserting the QR's encoded data-value equals the exact shareUrl string) is in place and passing, but an actual scan-and-load round-trip needs a human with a device (ROADMAP success criterion #2)."
---

# Phase 62: Shareable QR Code Verification Report

**Phase Goal:** The player-link surface offers a QR code of the existing share URL so it can be shared or printed without copying the long link — no shortener, no token leaves the app
**Verified:** 2026-07-05
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The "Get Link" surface displays a QR encoding the exact existing `/players/:id?token=` URL (ROADMAP SC1) | ✓ VERIFIED | `GetLinkDialog.tsx:227-235` renders `<QRCodeSVG value={shareUrl ?? ''} .../>`; `shareUrl` (line 76-78) is the same string used for the Copy button and the visible URL input. Test `GetLinkDialog.test.tsx:93-106` asserts the QR's encoded value equals `${window.location.origin}/players/1?token=abc123` exactly. |
| 2 | Scanning the QR opens the working token player view — valid token round-trips (ROADMAP SC2) | ? UNCERTAIN → human_verification | Route `frontend/src/App.tsx:41` confirms `/players/:id` is the live route (matches the URL the QR encodes and matches the up-to-date player-view route format, not the stale `/p/:token` form). Automated proxy (exact-value test) passes, but an actual phone-camera scan → OS handler → mobile browser load cannot be exercised in CI. Routed to human verification per explicit note in the assignment. |
| 3 | The QR is rendered fully client-side; the token is never sent to any third-party service (ROADMAP SC3) | ✓ VERIFIED | `grep` for `fetch(`, `XMLHttpRequest`, `axios`, `http://`/`https://` in `GetLinkDialog.tsx` returns zero matches. The download path uses only `XMLSerializer`, an in-memory `Blob`, `URL.createObjectURL`, an off-screen `<canvas>`, and `canvas.toBlob` — no network call of any kind touches the QR/token value. `qrcode.react`'s `QRCodeSVG` renders synchronously to an in-DOM `<svg>` (no async fetch). |
| 4 | Frontend gate green: `cd frontend && npm run lint && npm run test && npm run build` (ROADMAP SC4) | ✓ VERIFIED | Re-ran independently: `npm run lint` clean; `npm run test` → 18 files, 143 tests passed (incl. 7 in `GetLinkDialog.test.tsx`, one more than the SUMMARY's "5" — extra coverage added post-review for IN-02 and WR-01); `npm run build` → `tsc -b && vite build` exits 0. |
| 5 | QR renders ONLY in the token-exists block; absent in no-token (generate) and regenerate-confirm states (D-01) | ✓ VERIFIED | Source: QR markup (`GetLinkDialog.tsx:226-255`) sits inside the token-exists `else` branch (line 208 onward), structurally excluded from the `!generatedToken` branch (169-181) and the `confirmRegenerate` branch (182-207). Tests `GetLinkDialog.test.tsx:108-117` and `:119-131` assert `screen.queryByTestId('share-qr')` is null in both other states. |
| 6 | Clicking Download QR saves a PNG named `{slug}-qr.png`; no browser Print action exists (D-02, D-03) | ✓ VERIFIED | `handleDownloadQr` (`GetLinkDialog.tsx:89-152`) builds `filename = \`${slugify(player.name)}-qr.png\`` (line 134) and drives the anchor-download tail. Test `GetLinkDialog.test.tsx:133-148` asserts `anchor.download === 'test-player-qr.png'`. `grep -n "print\|window.print"` in the component returns no matches — no Print action present. |
| 7 | QR uses qrcode.react SVG mode, plain black-on-white, ~180px, ECC level M, PNG produced by serializing SVG→canvas (D-04, D-05, D-06) | ✓ VERIFIED | `QRCodeSVG` import from `qrcode.react` (line 4); render props `size={QR_SIZE}` (`QR_SIZE = 180`, line 20), `level="M"`, `bgColor="#ffffff"`, `fgColor="#000000"` (lines 230-233, no logo/tint). Download handler serializes the `<svg>` via `XMLSerializer`, draws to an offscreen `<canvas>` sized `QR_SIZE * scale`, then `canvas.toBlob(..., 'image/png')` (lines 95-131). `QR_SIZE` constant is shared between render and canvas sizing (review IN-01 fix applied — no duplicated magic number). |
| 8 | Download failures surface as inline `text-destructive` message (no toast); button spins/disables while producing the file (D-07) | ✓ VERIFIED | `qrError`/`qrDownloading` local state (lines 38-39); inline `<p role="alert" className="text-sm text-destructive">` (lines 250-254); spinner span + "Preparing..." label swap while `qrDownloading` (lines 243-249). No `toast`/`sonner` import anywhere in the file (grep confirmed). Tests at lines 150-172 (canvas-null failure) and 174-192 (`img.onerror` failure, review IN-02 gap closed) both assert the inline message and that the button re-enables. |
| 9 | qrcode.react is vetted legitimate, installed, resolvable, and exports a `QRCodeSVG` component rendering fully in-browser (Plan 62-01 must-haves) | ✓ VERIFIED | `frontend/package.json` `dependencies["qrcode.react"] = "^4.2.0"`; `frontend/package-lock.json` has a locked `node_modules/qrcode.react` resolution at `4.2.0` from the real npm registry. `cd frontend && node -e "require.resolve('qrcode.react'); ...QRCodeSVG..."` re-run independently: resolves, exports `QRCodeCanvas,QRCodeSVG`. |

**Score:** 9/9 automated truths verified. 1 additional ROADMAP success criterion (SC2, physical scan round-trip) requires human hardware verification — not a code gap, but not automatable either.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `frontend/package.json` | `qrcode.react` pinned in `dependencies` | ✓ VERIFIED | `"qrcode.react": "^4.2.0"` present in dependencies block (not devDependencies). |
| `frontend/package-lock.json` | Locked resolution for `qrcode.react` | ✓ VERIFIED | `node_modules/qrcode.react` entry resolved to `qrcode.react-4.2.0.tgz` from `registry.npmjs.org`. |
| `frontend/src/features/roster/GetLinkDialog.tsx` | QR render (`QRCodeSVG`) + Download QR button + `handleDownloadQr` in the token-exists block | ✓ VERIFIED | Import + render + handler all present and wired as described in truths 1, 5-8 above. |
| `frontend/src/features/roster/GetLinkDialog.test.tsx` | Test suite: QR visibility per state, encoded value, download filename, inline error | ✓ VERIFIED | 7 tests covering all required cases plus two extra (WR-01 stale-error-clear regression test, IN-02 `img.onerror` branch) added after code review. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `GetLinkDialog.tsx` | `shareUrl` | `QRCodeSVG value` prop | ✓ WIRED | `value={shareUrl ?? ''}` (line 229), same `shareUrl` computed at lines 76-78 and used by the Copy button / URL input. |
| `GetLinkDialog.tsx` | `frontend/src/lib/slugify.ts` | filename construction | ✓ WIRED | `import { slugify } from '@/lib/slugify'` (line 15); `` `${slugify(player.name)}-qr.png` `` (line 134). |
| `frontend/package.json` | `node_modules/qrcode.react` | `npm install` | ✓ WIRED | Confirmed via `require.resolve` + lockfile resolution (re-run independently, see above). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| `QRCodeSVG` in `GetLinkDialog.tsx` | `shareUrl` | `generatedToken` (from `existingTokenQuery` / `generateMutation`, both real API calls to `playerViewApi`) + `player.id` + `window.location.origin` | Yes — `shareUrl` is null only when no token exists (QR correctly absent then); once a real token resolves from the backend, the string is live and matches the URL rendered in the copy input. | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| qrcode.react resolves and exports `QRCodeSVG` | `cd frontend && node -e "require.resolve('qrcode.react'); const m=require('qrcode.react'); ...QRCodeSVG..."` | `qrcode.react OK QRCodeCanvas,QRCodeSVG` | ✓ PASS |
| No network call in `GetLinkDialog.tsx` for QR/download path | `grep -n "fetch(\|XMLHttpRequest\|axios\|http://\|https://" GetLinkDialog.tsx` | no matches | ✓ PASS |
| Frontend gate (lint + test + build) | `cd frontend && npm run lint && npm run test && npm run build` | lint clean; 18 files / 143 tests passed; build exit 0 | ✓ PASS |

### Probe Execution

No `scripts/*/tests/probe-*.sh` conventions or PLAN/SUMMARY-declared probes found for this phase. Step 7c: SKIPPED (no runnable probes declared or discovered).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|--------------|--------|----------|
| SHARE-02 | 62-01-PLAN.md, 62-02-PLAN.md | Get Link surface displays a QR encoding the existing `/players/:id?token=` URL; client-side only, no shortener, no backend, token never leaves the app | ✓ SATISFIED (pending human round-trip check) | Truths 1, 3, 5-9 above. No orphaned requirements — SHARE-02 is the only ID mapped to Phase 62 in `.planning/REQUIREMENTS.md`'s traceability table and it is claimed by both plans' frontmatter. |

**Note on REQUIREMENTS.md state:** `.planning/REQUIREMENTS.md` still shows SHARE-02 as `[ ]` unchecked with traceability status "Pending." This matches the project's established workflow (confirmed by inspecting Phase 61's git history) — the requirement checkbox and traceability status are flipped to `[x]`/"Complete" at the "mark phase complete" step, which happens *after* this verification and any UAT, not before. This is expected at this point in the pipeline, not a gap.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers found in either modified file | — | None |
| `.planning/ROADMAP.md` | line 17 (diff in commit `ccd021b`) | ROADMAP Phase 62 checkbox was flipped to `[x]` ("completed 2026-07-05") in the same commit as the 62-02 plan summary, i.e. **before** this verification/UAT ran | ⚠️ WARNING (process) | This is the exact recurring anti-pattern already flagged in project memory (`feedback_executor_premature_phase_complete.md`): the executor marks the phase complete before verification confirms the goal. Not a code defect — the QR feature itself is sound — but the checkbox should be reverted to pending (or left to this verification pipeline to correct) until the human round-trip check (see Human Verification) and any UAT pass. Recommend correcting the ROADMAP entry alongside acting on this report. |

### Human Verification Required

### 1. Physical-device QR scan round-trip

**Test:** Open the Get Link dialog for a player with an existing token in a real browser session. Scan the rendered QR code with a phone's camera or a dedicated QR-scanner app. Follow the resulting link.
**Expected:** The link opens `/players/:id?token=...` in a mobile browser and successfully loads the player's token-authenticated view (stats visible, no login prompt, no error).
**Why human:** This exercises camera optics, the OS's QR-to-URL handoff, and a real mobile browser navigation — none of which can be driven from a unit test or grep. The automated proxy already in place (`GetLinkDialog.test.tsx` asserting the QR's encoded value is byte-for-byte the same `shareUrl` used by the working Copy-link button) gives high confidence the encoded data is correct, but the end-to-end scan is unverified until a human performs it.

### Gaps Summary

No code-level gaps. All 9 automated must-haves (from the ROADMAP success criteria plus both plans' frontmatter truths) are verified against the actual codebase: the dependency is genuinely installed and resolvable, the QR renders only in the correct dialog state and encodes the exact live share URL, the download path produces a correctly-named PNG with zero network egress of the token, inline error/spinner feedback matches D-07, and the mandatory frontend gate (lint + test + build) is independently confirmed green (143/143 tests, build exit 0). Code review findings (2 warnings, 3 info) were all confirmed applied in the current source (timeout guard, stale-state clearing on regenerate, disabled Regenerate during download, extracted `QR_SIZE` constant, added `img.onerror` test coverage).

The only open item is ROADMAP success criterion #2 (scan round-trip on a physical device), which per the assignment's explicit guidance is routed to human verification rather than treated as a failed automated gap — the exact-value unit test is the accepted automated proxy. A secondary, non-blocking process observation: the ROADMAP.md phase-62 checkbox was already flipped to complete before this verification ran, mirroring a previously logged recurring issue; recommend it be corrected to reflect this report's `human_needed` status until the scan check is performed.

---

_Verified: 2026-07-05_
_Verifier: Claude (gsd-verifier)_
