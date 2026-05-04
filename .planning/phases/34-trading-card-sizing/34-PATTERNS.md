# Phase 34: Trading Card Sizing - Pattern Map

**Mapped:** 2026-05-04
**Files analyzed:** 1 (single component modification)
**Analogs found:** 1 / 1 (the file itself is the sole source of truth)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `frontend/src/features/player-detail/PlayerTradingCard.tsx` | component | request-response | itself (in-place resize) | exact |

## Pattern Assignments

### `frontend/src/features/player-detail/PlayerTradingCard.tsx` (component, request-response)

**Analog:** Same file — this phase is a targeted resize of existing markup only. No new files, no structural refactor.

---

#### BEFORE: Photo div (line 173)

```tsx
<div className="w-36 h-36 rounded-xl overflow-hidden border-2 border-red-300 mt-4 flex-shrink-0">
```

#### AFTER: Photo div (D-01)

```tsx
<div className="w-44 h-44 rounded-xl overflow-hidden border-2 border-red-300 mt-4 flex-shrink-0">
```

`w-36 h-36` → `w-44 h-44` (144px → 176px). All other classes stay identical.

---

#### BEFORE: Initials fallback text size (line 182)

```tsx
<span className="text-2xl font-bold text-white">{initials(player.name)}</span>
```

#### AFTER: Initials fallback text size (discretionary, matches larger avatar)

```tsx
<span className="text-3xl font-bold text-white">{initials(player.name)}</span>
```

Increase from `text-2xl` to `text-3xl` so the initials fill the larger 176px circle proportionally.

---

#### BEFORE: Stats section — stat box and label sizes (lines 258–298)

```tsx
{/* GLS icon */}
<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <circle cx="8" cy="8" r="5.5"/>
  <polygon points="8,5.5 10,6.8 9.2,9 6.8,9 6,6.8" strokeWidth="1"/>
  <line x1="8" y1="2.5" x2="8" y2="5.5"/>
  <line x1="13.5" y1="8" x2="10" y2="6.8"/>
  <line x1="11.2" y1="12.8" x2="9.2" y2="9"/>
  <line x1="4.8" y1="12.8" x2="6.8" y2="9"/>
  <line x1="2.5" y1="8" x2="6" y2="6.8"/>
</svg>

{/* AST icon */}
<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path d="M9 2L5 8h4l-2 6 6-8H9l2-4z"/>
</svg>

{/* GP icon */}
<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <circle cx="8" cy="5" r="2.5"/>
  <path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5"/>
</svg>

{/* stat number */}
<span className="text-xl font-bold text-white leading-none">{stat.value}</span>

{/* stat box */}
<div
  className="flex flex-col items-center justify-center rounded-lg px-4 py-1.5 gap-0.5 min-w-[54px]"
  style={{ border: '2px solid rgb(234,179,8)' }}
>

{/* stat label */}
<span className="text-xs font-bold uppercase tracking-wide" style={{ color: 'rgb(234,179,8)' }}>{stat.label}</span>
```

#### AFTER: Stats section — stat box and label sizes (D-04, D-05)

```tsx
{/* GLS icon — width/height 13 → 20 on all three SVGs */}
<svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  {/* paths unchanged — viewBox stays 0 0 16 16; only width/height attributes change */}
</svg>

{/* AST icon */}
<svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path d="M9 2L5 8h4l-2 6 6-8H9l2-4z"/>
</svg>

{/* GP icon */}
<svg viewBox="0 0 16 16" width="20" height="20" fill="none" stroke="rgb(234,179,8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <circle cx="8" cy="5" r="2.5"/>
  <path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5"/>
</svg>

{/* stat number — text-xl → text-3xl */}
<span className="text-3xl font-bold text-white leading-none">{stat.value}</span>

{/* stat box — py-1.5 → py-3; min-w tunable at Claude's discretion */}
<div
  className="flex flex-col items-center justify-center rounded-lg px-4 py-3 gap-0.5 min-w-[54px]"
  style={{ border: '2px solid rgb(234,179,8)' }}
>

{/* stat label — text-xs → text-sm */}
<span className="text-sm font-bold uppercase tracking-wide" style={{ color: 'rgb(234,179,8)' }}>{stat.label}</span>
```

**Change summary per D-04 / D-05:**
- All three `<svg>` `width` and `height` attributes: `13` → `20` (viewBox and paths unchanged; `preserveAspectRatio` default handles scaling)
- Stat number: `text-xl` → `text-3xl`
- Stat label: `text-xs` → `text-sm`
- Stat box: `py-1.5` → `py-3` (exact value tunable: `py-3` or `py-4`)

---

#### Unchanged — do not touch

| Element | Current value | Reason |
|---------|---------------|--------|
| Card container | `aspect-[3/4]` `max-w-[357px]` | D-03: card dimensions fixed |
| Wave `<svg>` | `viewBox="0 0 320 24"` `height: 24` | not in scope |
| Stats wrapper | `mt-auto` | D-06: keeps stats pinned to bottom |
| Stats row | `flex justify-around px-2 py-3` | layout unchanged |
| Team logo | `h-14 w-14` | not in scope |
| Jersey number | `text-lg` | not in scope |
| Info block | `px-1 py-2 flex flex-col gap-1 rounded-xl` | not in scope |
| Position badges | all | not in scope |

---

## Shared Patterns

Not applicable — this phase touches a single self-contained component. No cross-cutting auth, error handling, or validation changes.

## No Analog Found

Not applicable — all changes are in-place edits to existing markup.

## Metadata

**Analog search scope:** `frontend/src/features/player-detail/`
**Files scanned:** 1
**Pattern extraction date:** 2026-05-04
