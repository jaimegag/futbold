---
phase: 76
slug: match-events-timeline
status: verified
threats_open: 0
asvs_level: 1
created: 2026-08-02
---

# Phase 76 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|----------------|
| repo -> git history (76-01) | Throwaway sketch HTML + markdown design contract committed permanently under `.planning/`. | Fabricated sample data only; no app code. |
| token viewer -> match events read path (76-02, 76-03) | A public token viewer renders `MatchEventTimeline`, which deliberately shows MORE than the old read-only table (assists, sub-off, own/opponent goals) per MATCH-08. | `MatchEvent[]` — no new field, no new endpoint. |
| client mode state -> write surface (76-03, 76-04) | A client-side `mode` flag decides whether the edit grid renders. Client state is attacker-controlled in principle; the real authorization gate must remain server-side. | UI affordance only — no new authorization decision made client-side. |
| unsaved local grid state -> user data (76-03, 76-04) | The edit grid holds a whole match's event entry in local row state until "Save events"; an accidental mode switch or a long mobile scroll could destroy or strand unsaved work. | Local React state only, pre-save. |
| manager input -> bulk-replace mutation (76-04) | The new mobile card layout collects the same event data the desktop table does and feeds the same unchanged `useBulkReplaceEvents` save path. | `MatchEventRequest[]` via `POST /api/matches/{id}/events`. |

---

## Threat Register

| Threat ID | Category | Component | Disposition | Mitigation | Status |
|-----------|----------|-----------|-------------|------------|--------|
| T-76-01-01 | Information Disclosure | Sketch sample data committed to git | mitigate | Fabricated names only in both sketch files (verified: Marco Ruiz, Tom Vance, Jae Kim, Sam Oduya, Andres Vela, Christopher Diaz, Sebastian Ortiz — no match to any real roster convention) | closed |
| T-76-01-02 | Tampering | Sketch HTML loading remote assets | mitigate | `grep -c 'src="http\|href="http\|@import'` returns 0 for both `timeline-desktop.html` and `timeline-mobile.html` | closed |
| T-76-01-03 | Tampering | npm/pip/cargo installs | accept | No package installs in 76-01; verified in Accepted Risks Log | closed |
| T-76-01-04 | Elevation of Privilege | Design contract omitting the `useCanWrite()` gate on "Edit events" | mitigate | `APPROVED-SKETCH.md:120-125` explicit No-Regress line: `useCanWrite()` gates every write affordance, "Edit events" never rendered for a viewer, visibility prop may only remove capability | closed |
| T-76-01-05 | Information Disclosure | Contract under-specifying what the timeline exposes | mitigate | `APPROVED-SKETCH.md:134-138` states the timeline renders only fields already on `MatchEvent` the endpoint already returns — no new field/endpoint/join | closed |
| T-76-02-01 | Information Disclosure | Timeline exposing more event data to token viewers | mitigate | `MatchEventTimeline.tsx:225-233` queries with the exact existing `queryKeys.matches.events(matchId)` / `matchesApi.getEvents`; `git diff --stat` on `src/api/` and `src/lib/queryKeys.ts` across the 76-02 commit range (`44d2abb~1..885427f`) is empty | closed |
| T-76-02-02 | Information Disclosure | Fabricated vs real names in test fixture | mitigate | `MatchEventTimeline.test.tsx` fixtures use fabricated names only (Marco Ruiz, Tom Vance, Jae Kim, Andres Vela, Carlos Medina, Emil Radcliffe, Marisol Andrade, Tobias Kessler, plus generic "Guest Player"/"Test Scorer" placeholders) | closed |
| T-76-02-03 | Elevation of Privilege | A read component acquiring a write affordance | mitigate | `MatchEventTimeline.tsx` has zero occurrences of `useMutation`/`Mutation` and renders no button (verified by grep against the full file) | closed |
| T-76-02-04 | Denial of Service | Unbounded event list rendering | accept | Bounded by a single match's hand-entered event count; verified in Accepted Risks Log | closed |
| T-76-02-05 | Tampering | npm/pip/cargo installs | accept | `package.json`/`package-lock.json` unchanged across the entire phase commit range (`3101719~1..HEAD`); verified in Accepted Risks Log | closed |
| T-76-02-06 | Repudiation | Silent query failure hiding a broken read path | mitigate | `MatchEventTimeline.tsx:235-248` — `useEffect` keyed on `error` calls `console.error`; `isError` branch renders a visible `text-destructive` failure message | closed |
| T-76-03-01 | Elevation of Privilege | "Edit events" control exposed to a token viewer | mitigate | `MatchEventsSection.tsx:43,69` — button rendered only `{canWrite && (...)}`, effective mode computed as `canWrite && mode === 'edit' ? 'edit' : 'timeline'`; `MatchEventTable.tsx:462-464` returns `null` when `!canWrite` (defence in depth, guard precedes both layout branches); covered by `MatchEventsSection.test.tsx` viewer-gating test | closed |
| T-76-03-02 | Elevation of Privilege | Client-side mode flag treated as authorization | mitigate | Verified server-side: `SecurityConfig.java:69` gates all `POST /api/**` (including `MatchController.bulkReplaceEvents` at `POST /{id}/events`) behind `hasRole("MANAGER")`, independent of any client state; `GET /{id}/events` requires only `authenticated()`. No client-side authorization decision the server does not already enforce | closed |
| T-76-03-03 | Information Disclosure | Timeline now shown to viewers where a stripped table used to be | mitigate | `MatchEventsSection.tsx` renders `MatchEventTimeline` as the default/only read path for every `canWrite` value; `MatchDetailPage.test.tsx` includes a viewer (`mockCanWrite=false`) test proving the section renders; only fields already on `MatchEvent` are shown (see T-76-02-01) | closed |
| T-76-03-04 | Denial of Service / data loss | Silent discard of a dirty grid on mode switch | mitigate | `MatchEventsSection.tsx:45-63` — `window.confirm` with a message naming what is lost; declining leaves `mode`/`gridDirty` untouched; 3 tests in `MatchEventsSection.test.tsx` cover clean (not called), dirty-declined, dirty-accepted | closed |
| T-76-03-05 | Tampering | Deleting the wrong line range from MatchEventTable | mitigate | Current file has exactly one `Type</th>` header (`grep -c` = 1, was 2 before); `npm run build` passes; no orphaned/broken JSX | closed |
| T-76-03-06 | Repudiation | Grid save/validation behaviour silently altered while restructuring | mitigate | `git diff 9414ba9~1..a2fb177 -- MatchEventTable.tsx` shows zero logic changes to `handleSave`, `validate`, `rowToRequest`, `useBulkReplaceEvents` — only comment additions and a JSX re-indentation of the same `onClick={handleSave}` call | closed |
| T-76-03-07 | Tampering | npm/pip/cargo installs | accept | `package.json`/`package-lock.json` unchanged; verified in Accepted Risks Log | closed |
| T-76-04-01 | Elevation of Privilege | Mobile card stack rendering write controls outside the canWrite gate | mitigate | `MatchEventTable.tsx:462-464` — single `if (!canWrite) return null` guard precedes BOTH the desktop table branch and the `md:hidden` card stack branch; only mounted by `MatchEventsSection` under `canWrite && mode === 'edit'` | closed |
| T-76-04-02 | Tampering | Two renderings of the same controls drifting apart | mitigate | Single definitions confirmed: `EventTypeSelect`, `EventPlayerField`, `EventMinuteInput`, `EventConditionalField`, `RemoveEventButton` each defined once and called from both the table and the card stack with only `fullWidth` differing; `aria-label="Remove event"` count = 1, `Save events` count = 1 (both grep-verified) | closed |
| T-76-04-03 | Denial of Service / data loss | Save unreachable on a long event list on mobile | mitigate | `MatchEventTable.tsx:585` — action row is `sticky bottom-0 z-10` below `md`, resets via `md:static md:z-auto`; file contains zero occurrences of `top-16`, `z-20`, `z-50` (verified ladder: nav=20, control bars=10, overlays=50) | closed |
| T-76-04-04 | Repudiation | Validation/save behaviour silently altered during render-tree refactor | mitigate | Same `git diff` evidence as T-76-03-06, extended through `a2fb177` — no logic change to `handleSave`/`validate`/`rowToRequest`/`useBulkReplaceEvents`; `MatchEventTable.test.tsx` asserts the substitution validation message still appears | closed |
| T-76-04-05 | Information Disclosure | Fabricated vs real names in new test fixture | mitigate | `MatchEventTable.test.tsx` fixtures use fabricated names only (Marco Ruiz, Diego Fernandez) | closed |
| T-76-04-06 | Tampering | npm/pip/cargo installs | accept | `package.json`/`package-lock.json` unchanged; verified in Accepted Risks Log | closed |

*Status: open · closed*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|--------------|------|
| AR-76-01 | T-76-01-03 | No package installs in the 76-01 sketch plan; `package.json`/lockfile unchanged (confirmed unchanged across the full phase commit range `3101719~1..HEAD`) | gsd-security-auditor (phase-authored disposition) | 2026-08-02 |
| AR-76-02 | T-76-02-04 | Match events are bounded by a single match's hand-entered event count (tens at most, via the bulk-replace grid); no pagination/virtualization warranted | gsd-security-auditor (phase-authored disposition) | 2026-08-02 |
| AR-76-03 | T-76-02-05 | `lucide-react`, `@tanstack/react-query`, `vitest` already dependencies; no new install in 76-02 | gsd-security-auditor (phase-authored disposition) | 2026-08-02 |
| AR-76-04 | T-76-03-07 | No package installs in 76-03 | gsd-security-auditor (phase-authored disposition) | 2026-08-02 |
| AR-76-05 | T-76-04-06 | No package installs in 76-04 | gsd-security-auditor (phase-authored disposition) | 2026-08-02 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|----------------|--------|------|--------|
| 2026-08-02 | 24 | 24 | 0 | gsd-security-auditor |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-08-02
