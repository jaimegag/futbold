---
phase: "110"
slug: "player-page-responsive-layout"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-09-27"
---

# Phase 110 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Calibrated per CLAUDE.md rule 4. The phase takes no untrusted external input: it changes CSS
classes on an existing filter row and picks between two existing sizing branches. The register
lists only realistic failure modes (accidental regressions, browser-check artifacts of a minor's
page), carried from the two plans' `<threat_model>` blocks. Neither SUMMARY raised a threat flag.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| none new | Class changes on an existing filter row (110-01, plus post-review fix de254f77) and a default-off `sizing` prop on an existing pitch card (110-02). No new input, endpoint, route or data flow | none |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-110-01 | Information disclosure (a minor's name, photo and stats) | 110-01 Task 1 checkpoint and Task 2 spot-checks | medium | mitigate | Checkpoint findings recorded as text only (110-01-SUMMARY.md). No image or HTML file in the phase diff (`git diff --name-only d948b87e..HEAD`). Orchestrator browser checks (WR-01 before/after) used size-only JS measurements; screenshots were not saved to disk | closed |
| T-110-02 | Tampering (accidental regression) | shared MultiSelectDropdown | low | mitigate | Branch A taken at the checkpoint: no `narrowColumn` prop exists (`grep -rn narrowColumn frontend/src` is empty). `multi-select-dropdown.tsx`, `features/cards`, `StatsPage.tsx`, `features/matches` byte-identical to d948b87e (`git diff --quiet` exit 0). The WR-01 fix is page-local to PlayerDetailPage.tsx | closed |
| T-110-03 | Tampering (accidental regression) | /stats PitchView default sizing | low | mitigate | `PositionBreakdownTable.tsx:201` defaults `sizing = 'viewport'`; `:206` `phoneSizing = sizing === 'fluid' \|\| isPhone` reduces to `isPhone` by default. Pinned by B-SC4 (`PositionBreakdownTable.test.tsx:290`) and the unchanged STAT-17 tests. Real-browser before/after is UAT item SC-4 | closed |
| T-110-04 | Tampering (working-tree integrity) | temporary base-file swap in UAT step B | low | mitigate | 110-02-PLAN.md step B restores with `git checkout -- frontend/src/features/stats/PositionBreakdownTable.tsx` and requires `git status --porcelain -- frontend` to print nothing (lines 310–386). Procedural control, exercised when UAT SC-4 runs | closed |
| T-110-05 | Information disclosure (a minor's stats) | 110-02 browser checks | low | mitigate | Ratio/capture one-liners read position titles and sizes, never names; findings recorded as text; no captures in the phase diff | closed |
| T-110-SC | Tampering | npm / pip / cargo installs | low | accept | No install task; `package.json` / `package-lock.json` absent from the phase diff | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-110-01 | T-110-SC | Zero new dependencies; nothing to install, so no supply-chain surface this phase | plan-time register (110-01, 110-02) | 2026-09-27 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-27 | 6 | 6 | 0 | /gsd-secure-phase orchestrator (L1 short-circuit: register authored at plan time, asvs_level 1, threats_open 0 — auditor not spawned) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-27
