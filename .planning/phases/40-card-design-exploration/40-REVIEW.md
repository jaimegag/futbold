---
phase: 40-card-design-exploration
reviewed: 2026-06-07T00:00:00Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - mockup/card-design-phase40.html
findings:
  critical: 0
  warning: 4
  info: 4
  total: 8
status: issues_found
---

# Phase 40: Code Review Report

**Reviewed:** 2026-06-07
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

Single self-contained HTML/CSS mockup for the PlayerTradingCard redesign (dark maroon + platinum silver palette, full-card background image bleed, frosted-glass stats panel). The file renders two side-by-side states as required by the UI-SPEC. No JavaScript, no external dependencies — structurally correct.

Four warnings surface contract violations that will cause bugs when the mockup is ported to React in Phase 41: a missing `line-height` on the player name, three color tokens declared but never consumed via `var()`, a missing `object-fit` rule for the photo zone's `<img>` slot, and redundant/misleading `background-size`/`background-position` declarations that will silently fail on real image backgrounds. Four info items cover dead `:root` variables, redundant `aspect-ratio`, missing locked overflow rules, and exact SVG duplication.

---

## Warnings

### WR-01: `line-height` missing on `.player-name` — spec contract broken

**File:** `mockup/card-design-phase40.html:179`
**Issue:** The UI-SPEC typography table (40-UI-SPEC.md line 57) specifies `text-prominent` as `20px / 700 / line-height: 1.2` for the player name. The `.player-name` rule has no `line-height` declaration. The browser default (`normal`, ≈ 1.2 for most system fonts) may accidentally match, but when this CSS is ported to React/Tailwind in Phase 41, the missing declaration means implementors will not add it. A name that wraps to two lines (triggered at >24 chars, per constraint #3) will get incorrect line spacing.
**Fix:**
```css
.player-name {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;   /* add this — text-prominent spec value */
  text-align: center;
  color: #fff;
  margin-bottom: 7px;
  text-shadow: 0 1px 8px rgba(0,0,0,0.85);
}
```

---

### WR-02: Color CSS variables declared but never consumed — maintenance trap

**File:** `mockup/card-design-phase40.html:11-14`
**Issue:** `:root` defines `--maroon-base`, `--maroon-light`, and `--silver-platinum` but none are consumed via `var()` anywhere in the stylesheet. Every usage hardcodes the literal values instead:
- `#b8b8c8` appears 7 times as a literal (lines 73, 139, 221, 228, 288, 303, plus 6 SVG `stroke=` attributes)
- `#8b1c1c` appears as a literal (line 203, 432)
- `rgba(69,10,10,0.65)` hardcodes the maroon base (line 176)

When this mockup is the reference for Phase 41 implementation, developers will copy the literal values and miss the token layer entirely. A single palette update would require hunting down every hardcoded instance. The structural tokens (`--radius-xl`, `--radius-lg`, `--shadow-card`, `--font-sans`) are correctly consumed via `var()` — the color tokens should follow the same pattern.
**Fix:** Replace hardcoded literals with `var()` references throughout the CSS and inline SVG attributes:
```css
/* In .card */
border: 4px solid var(--silver-platinum);

/* In .jersey-number */
color: var(--silver-platinum);

/* In .badge-primary */
background: var(--maroon-light);

/* In .name-block */
background: rgba(69,10,10,0.65);  /* rgba() can't use var() for channel values in CSS level 3;
                                      acceptable to keep as literal or add --maroon-base-rgb: 69,10,10
                                      and use rgba(var(--maroon-base-rgb), 0.65) */

/* In SVG stroke attributes, switch to CSS via currentColor or a class rule */
```

---

### WR-03: Missing `object-fit: cover; object-position: top center` rule for photo zone images

**File:** `mockup/card-design-phase40.html:152`
**Issue:** The UI-SPEC photo zone contract (40-UI-SPEC.md line 178) specifies `object-fit: cover; object-position: top center` for when a real `<img>` is placed inside `.photo-zone`. The CSS has no rule for `.photo-zone img`. The mockup currently renders an initials `<span>` fallback so the omission is invisible — but this is the reference file for Phase 41, and the missing rule will cause portrait photos to letterbox or clip incorrectly (defaulting to `object-fit: fill` which stretches images).
**Fix:** Add to the `<style>` block:
```css
.photo-zone img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top center;
}
```

---

### WR-04: `background-size: cover` and `background-position: center` are no-ops on CSS gradients — creates false confidence about real-image behavior

**File:** `mockup/card-design-phase40.html:325-326`
**Issue:** The left card's `.card-bg` inline style appends `background-size: cover; background-position: center` after a multi-gradient `background:` shorthand. Two problems:
1. CSS gradients are inherently full-size; `background-size: cover` has no effect on them. The properties are silently ignored by the browser.
2. When Phase 41 replaces the gradient with a real `url(var(--card-template-url))` image, these properties must instead be placed on the element's CSS rule (not inline), and the `background` shorthand must include them in the correct syntax. The current inline style pattern will not translate cleanly — a developer copying this pattern with a real URL would produce an unstretched tiled image unless they know to check.

The correct CSS pattern for the real-image case is:
```css
/* Either as a shorthand with size/position included: */
background: url(var(--card-template-url)) center/cover no-repeat;

/* Or as separate properties, which the current inline style approximates — but
   the background shorthand at line 319 resets background-size to 'auto auto',
   and the subsequent background-size: cover on line 325 overrides it back.
   This does work in inline styles due to declaration order, but is fragile. */
```
**Fix:** Move background properties to the `.card-bg` rule and comment the real-image transition pattern:
```css
/* Left card's card-bg in CSS rule: */
.card-bg--image {
  /* background-size: cover and background-position: center are no-ops for CSS
     gradients but required for the real image in Phase 41.
     When wiring up VITE_CARD_TEMPLATE_URL, use:
       background: url(...) center/cover no-repeat;
     or set background-image, background-size, background-position separately. */
  background-size: cover;
  background-position: center;
}
```

---

## Info

### IN-01: `--maroon-dark` and `--maroon-dark` CSS variable defined but entirely unused

**File:** `mockup/card-design-phase40.html:13`
**Issue:** `--maroon-dark: #2d0606` is declared in `:root` but never referenced anywhere. The fallback gradient hardcodes `#2d0606` at line 432 but does not call `var(--maroon-dark)`. Dead declaration that adds noise to the token set and misleads future readers into thinking the dark edge color is managed separately.
**Fix:** Either consume it in the fallback gradient (`radial-gradient(... var(--maroon-dark) 66% ...`) or remove the declaration.

---

### IN-02: `aspect-ratio: 3/4` is redundant with explicit `width: 357px; height: 476px`

**File:** `mockup/card-design-phase40.html:68`
**Issue:** When both `width` and `height` are explicitly set, the browser ignores `aspect-ratio` (the ratio is already fully determined). The property does no harm but adds a false signal that the ratio is enforced intrinsically — in reality, if `height` is ever removed, the ratio takes over correctly; but as written it is inert.
**Fix:** Either remove `aspect-ratio: 3/4` (since fixed dimensions fully constrain the card) or remove the explicit `height: 476px` and let `aspect-ratio` derive it from `width: 357px`. The UI-SPEC locks height at 476px, so keeping the explicit height and removing `aspect-ratio` is the cleaner choice:
```css
.card {
  width: 357px;
  height: 476px;        /* fixed — per UI-SPEC constraint #2 */
  /* aspect-ratio removed — redundant when both dimensions are explicit */
  ...
}
```

---

### IN-03: Locked overflow rules from implementation constraints not represented in CSS

**File:** `mockup/card-design-phase40.html:179` and `mockup/card-design-phase40.html:293`
**Issue:** The UI-SPEC and PATTERNS both mark two rules as "LOCKED — do not deviate":
1. Player name >24 chars: `font-size: 15px; white-space: normal; word-break: break-word` (constraint #3)
2. Stat value ≥3 digits: reduce from 25px to 19px (constraint #4)

Neither rule appears anywhere in the CSS — not as a class, not as a comment. The mockup uses static data ("Marco Rossi", 10 chars; single/double-digit stats) that never triggers them. Phase 41 implementors reading this mockup as their reference will miss both rules entirely unless they separately consult the UI-SPEC.
**Fix:** Add commented stubs so the constraints survive into the implementation reference:
```css
/* Constraint #3 (LOCKED): player name >24 chars */
/* .player-name--long {
  font-size: 15px;
  line-height: 1.3;
  white-space: normal;
  word-break: break-word;
} */

/* Constraint #4 (LOCKED): stat value ≥3 digits */
/* .stat-value--triple-digit {
  font-size: 19px;
} */
```

---

### IN-04: Identical SVG icon blocks duplicated across both cards — no shared definition

**File:** `mockup/card-design-phase40.html:379-411` and `mockup/card-design-phase40.html:486-519`
**Issue:** All three SVG icons (soccer ball for GLS, bolt for AST, person silhouette for GP) are copy-pasted verbatim between the left and right cards — 6 SVG elements total for 3 unique icons. In a vanilla HTML file this is expected, but the mockup has no `<defs>/<use>` mechanism to define them once. Since Phase 41 will port to React components, this duplication reinforces an incorrect mental model (each card instance re-declaring its own icons) rather than the correct React pattern (icons as shared components). No functional bug, but increases future porting friction.
**Fix:** No change required in the static mockup. Note for Phase 41: these SVGs become shared `<Icon>` components or Lucide icons — do not port as inline duplicates.

---

_Reviewed: 2026-06-07_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
