---
phase: 61
slug: card-image-export
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-07-03
---

# Phase 61 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Extracted from `61-RESEARCH.md §Validation Architecture`.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + @testing-library/react 16.3.2, jsdom environment |
| **Config file** | `frontend/vitest.config.ts` (environment: jsdom, globals: true) |
| **Quick run command** | `cd frontend && npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx` |
| **Full suite command** | `cd frontend && npm run test` (`vitest run`, one-shot non-watch per CLAUDE.md) |
| **Estimated runtime** | ~3 seconds (quick) / ~5 seconds (full suite) |

---

## Sampling Rate

- **After every task commit:** Run `cd frontend && npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx`
- **After every plan wave:** Run the full CLAUDE.md frontend gate `cd frontend && npm run lint && npm run test && npm run build`
- **Before `/gsd:verify-work`:** Full suite must be green (CLAUDE.md "run it, don't assume it ran")
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 61-02-01 | 02 | 1 | SHARE-01 (CORS) | T-61-02 | R2 CORS policy documented; no secret/token in doc | doc/manual | `test -f docs/CLOUDFLARE-R2-SETUP.md` | ✅ | ⬜ pending |
| 61-02-02 | 02 | 1 | SHARE-01 (CORS) | T-61-02 | Cross-origin R2 fetch returns `Access-Control-Allow-Origin`; canvas not tainted | manual-only | `curl -I -H "Origin: <app-origin>" <prod-r2-url>` | ✅ | ⬜ pending |
| 61-01-01 | 01 | 2 | SHARE-01 | — | dependency install, no runtime behavior | build | `cd frontend && npm run build` | ✅ | ⬜ pending |
| 61-01-02 | 01 | 2 | SHARE-01 | T-61-01 | throwaway spike harness (reverted) | build | `cd frontend && npm run build` | ✅ | ⬜ pending |
| 61-01-03 | 01 | 2 | SHARE-01 | T-61-01 | pixelRatio/warm-up/fidelity locked; harness reverted; CORS confirmed live first | manual + gate | `cd frontend && npm run lint && npm run test && npm run build` | ✅ | ⬜ pending |
| 61-03-01 | 03 | 3 | SHARE-01 | — | slug matches `{slug}-card.png` for spaces/diacritics (D-04) | unit (tdd) | `cd frontend && npx vitest run src/lib/slugify.test.ts` | ❌ W0 | ⬜ pending |
| 61-03-02 | 03 | 3 | SHARE-01 | T-61-03 | share payload = image File only, no title/URL (D-06); AbortError swallowed (D-07); adaptive label (D-02); filename (D-04) | unit (tdd) | `cd frontend && npx vitest run src/features/player-detail/PlayerTradingCard.test.tsx -t "export"` | ❌ W0 | ⬜ pending |
| 61-03-03 | 03 | 3 | SHARE-01 | T-61-03 | disabled while `isEmptySelection\|\|isLoading`, enabled on zero-stats (D-05); inline error on failure (D-07) | unit + gate | `cd frontend && npm run lint && npm run test && npm run build` | ❌ W0 | ⬜ pending |
| 61-04-01 | 04 | 4 | SHARE-01 | T-61-04 | real-device export succeeds against prod R2 (no taint), manager+token, desktop download + mobile share | manual-only | real-device checkpoint (no jsdom equivalent) | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` — add top-of-file `vi.mock('html-to-image', () => ({ toBlob: vi.fn() }))` (**required** — jsdom cannot rasterize `<canvas>`; without the mock all export-path tests fail/hang).
- [ ] `frontend/src/features/player-detail/PlayerTradingCard.test.tsx` — `vi.stubGlobal('navigator', { ...navigator, share: vi.fn(), canShare: vi.fn() })` per test + `afterEach(() => vi.unstubAllGlobals())`. No existing test in the repo stubs `navigator` — new (but standard) infra.
- [ ] `frontend/src/lib/slugify.test.ts` — new stubs for the D-04 filename slug (or inline in the export test file if `slugify` stays a local helper).
- [ ] `URL.createObjectURL` / `document.createElement('a')` spies for the desktop-download assertion (jsdom returns non-functional blob URLs; spy only when asserting the exact call).

*No new test framework or config changes needed — extends the existing `PlayerTradingCard.test.tsx` harness and adds one small `slugify.test.ts`.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Cross-origin R2 images don't taint the canvas | SHARE-01 (SC#3) | Real browser CORS enforcement cannot be replicated in jsdom (no network/CORS layer) | `curl -I -H "Origin: <app-origin>" <prod-r2-url>` shows `Access-Control-Allow-Origin`; then export a card in a real browser against the prod `pub-<hash>.r2.dev` URL — no `SecurityError` |
| Spike decisions (pixelRatio, warm-up, fidelity gap) | SHARE-01 | Visual/perceptual judgement against the real component; no automated oracle | 61-01-03 checkpoint: run the harness after CORS is live, inspect the exported PNG, record pixelRatio + whether a warm-up double-call is needed |
| End-to-end device export (manager + token, desktop download + mobile share sheet) | SHARE-01 (SC#1,#4) | Web Share sheet + native download are OS/browser UI, not testable in jsdom | 61-04-01 checkpoint: on desktop confirm PNG download named `{slug}-card.png`; on a supported mobile browser confirm the share sheet offers the image file only |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies (manual-only tasks justified above)
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify (build/gate checks interleave the manual spike/CORS tasks)
- [ ] Wave 0 covers all MISSING references (html-to-image mock, navigator stub, slugify.test.ts)
- [ ] No watch-mode flags (all commands use `vitest run`, not watch)
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter (flips after Wave 0 completes during execution)

**Approval:** pending
