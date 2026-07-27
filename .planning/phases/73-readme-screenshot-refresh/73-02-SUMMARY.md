---
phase: 73-readme-screenshot-refresh
plan: 02
status: complete
completed: 2026-07-25
requirements: [DOC-10, DOC-11, DOC-12]
requirements-completed: [DOC-10, DOC-11, DOC-12]
---

# Plan 73-02 Summary — Recapture all four README screenshots

All four `docs/images/*.png` app screenshots were recaptured against the shipped v4.0 UI running
on the synthetic `futbold_demo` dataset under the fabricated `Riverbend FC` identity. Every file
matches its original retina dimensions exactly. **The four PNGs are left uncommitted and unstaged**
for the Plan 73-03 user pre-approval gate (D-07).

## Deliverables

| File | Dimensions | Route | Subject |
|------|-----------|-------|---------|
| `docs/images/roster.png` | 2748×1664 | `/roster` | P71 roster, 12 active · 1 inactive, Preferred vs Actual Positions |
| `docs/images/global-stats.png` | 2056×1906 | `/stats` | By Tournament → Northgate Spring League, aggregate + Top Performers + Actual Positions |
| `docs/images/player-card.png` | 754×986 | `/cards` | **DOC-12 anonymous card** — Jasper Quinn #10 (D-09) |
| `docs/images/match-view.png` | 2722×1890 | `/matches/2` | P72 `MatchScoreboard` — `1 (3) : 1 (2)`, green Win badge |

## Per-image capture parameters (reproduction)

Content origin inside a window-targeted capture is `(0, (outerHeight − innerHeight) × 2)` device px
— with the bookmarks bar hidden this was **device row 286** (chrome = 143 CSS px) for every shot.
Device pixel ratio was **2** throughout (`window.devicePixelRatio === 2`).

| Image | CSS viewport | Window outer | scrollY | Capture recipe |
|-------|-------------|--------------|---------|----------------|
| `roster.png` | 1374×832 | 1374×1009 | 0 | single pass, crop `286:1664` |
| `player-card.png` | 1374×832 | 1374×1009 | 1631 | element region: card shell at `x=135.16, y=268`, 357×476 → captured 377×493 CSS (10 px L/R, 8 px top / 9 px bottom) |
| `match-view.png` | 1361×941 | 1361×1084 | 0 then 4 | 2-pass stitch: `A[286:1882] + B[2160:8]` |
| `global-stats.png` | 1028×941 | 1028×1084 | 0 then 12 | 2-pass stitch: `A[286:1882] + B[2144:24]` |

Branding at capture time (D-06), supplied **purely by shell environment** — no file was edited:

```
VITE_TEAM_NAME='Riverbend FC' VITE_TEAM_LOGO_URL='' VITE_CARD_TEMPLATE_URL='' \
VITE_API_URL='http://localhost:8080' npm run dev -- --port 5173 --strictPort
```

`md5 -q frontend/.env.local` = `16f326f1a3698158bb7e85b78268cbb2` — identical before and after.

## Deviations from the plan

1. **Basic-auth verification replaced with session auth.** The plan's acceptance criteria used
   `curl -u admin:admin`, but the backend uses session auth (JSESSIONID) per CLAUDE.md, so basic
   auth returns 401. Verified instead with a cookie jar:
   `curl -c cj -X POST /api/auth/login -d '{"username":"admin","password":"admin"}'` → 200, then
   `curl -b cj /api/players` → the 13 synthetic players, and `/api/matches/2` →
   `goalsFor:1, goalsAgainst:1, penaltyFor:3, penaltyAgainst:2, result:"W", status:"COMPLETED"`.

2. **Capture mechanism: `screencapture -l <CGWindowID>`, not the extension screenshot.**
   Claude-in-Chrome's screenshot returns a **1× CSS-pixel JPEG** (1374×832), which cannot produce
   the required 2× retina PNGs; upscaling would have visibly degraded the README. Native macOS
   capture at dpr 2 was used instead. Screen-*region* capture (`-R`) proved unsafe — it races with
   window stacking and twice captured the wrong window (once the terminal, once an unrelated app),
   so all final captures use **window-targeted** capture, which reads the window's own buffer and
   is immune to occlusion and window position. The target window is disambiguated by temporarily
   setting `document.title` to a unique sentinel (restored afterwards).

3. **Two-pass stitching for the two tall images.** Chrome's chrome (tab strip + toolbar) leaves
   only 941 CSS px of viewport on this 1117 px display, but `match-view.png` needs 945 and
   `global-stats.png` needs 953. Rather than pad or upscale, each was captured twice — once at
   `scrollY=0` and once scrolled by the shortfall — and the exact missing bottom strip was
   concatenated. The sticky nav sits at viewport top, so the appended strip is pure page content
   and the seam is lossless. Verified visually: no duplication, no discontinuity.
   *Operator action:* the user hid Chrome's bookmarks bar (`Cmd+Shift+B`) to free 34 CSS px;
   **this should be restored** with the same shortcut.

4. **Extension UI overlays suppressed during capture.** Claude-in-Chrome injects
   `#claude-phantom-cursor` (a fake cursor) and `#claude-agent-glow-border` (a glow around the
   viewport). Both appeared in early captures. A temporary stylesheet hid them for the duration of
   the capture; it was removed afterwards. No application code or style was touched.

## Verification

- `sips -g pixelWidth -g pixelHeight` on all four files reports the exact D-08 targets. ✅
- `git status --porcelain docs/images/` lists exactly the four app screenshots as ` M` (modified,
  **unstaged**); `git diff --cached --name-only -- docs/images/` is empty. ✅
- `git status --porcelain docs/images/arch-*.png` is empty — the three architecture diagrams are
  untouched (D-02). ✅
- `git status --porcelain frontend/ backend/ README.md .github/` is empty — no source, README, or
  CI change. ✅
- `md5 -q frontend/.env.local` unchanged (D-06). ✅
- All four files are `format: png`. ✅
- T-73-02-01: no `/players/:id?token=` URL was ever opened and the Get Link dialog was never
  used; the demo DB has zero `player_access_tokens` rows. ✅
- T-73-02-04: window-targeted capture excludes all OS/browser chrome — no URL bar, no tab strip,
  no extension popover appears in any image. ✅

## Self-Check: PASSED

## Next Phase Readiness

The four PNGs await the Plan 73-03 approval gate. The demo stack is still running: backend on
:8080 against `futbold_demo`, Vite dev server on :5173 (background shell `br57k53x0`). Both should
be stopped during 73-03 teardown, and the operator's bookmarks bar restored.
