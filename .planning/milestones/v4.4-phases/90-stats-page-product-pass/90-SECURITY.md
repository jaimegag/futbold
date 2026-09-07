---
phase: "90"
slug: "stats-page-product-pass"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
security_block_on: high
created: "2026-09-06"
register_authored_at_plan_time: true
reconstructed_from: artifacts   # State B — no SECURITY.md existed; register consolidated from the 7 plans' <threat_model> blocks
---

# Phase 90 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
>
> **Consolidated retroactively.** Every threat below was authored at plan time inside a plan's own
> `<threat_model>` block — this document merges the seven registers, verifies each mitigation
> against the shipped implementation, and records the result. No threat was invented here.
>
> **Verification depth: ASVS L1 (grep depth), the configured level.** With `threats_open: 0` and
> the register authored at plan time, the workflow's short-circuit applies and no auditor subagent
> was spawned — L1 grep-depth verification is sufficient and was performed inline. Two findings
> below (F-1, F-2) came out of that pass and are recorded rather than smoothed over.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| manager → `/stats` | Authenticated manager reads their own team's data behind `ProtectedRoute` | Player names, minutes, goals/assists — a single manager's own roster |
| manager-entered player name → rendered text | Names are typed by the same manager who reads them; React escapes by default | Names of minors (real data in dev/prod) |
| repository → developer/deployed database | The V14 migration executes against the operator's local Postgres and, later, the deployed database | Stored position codes |
| seed script → demo database | `scripts/seed-demo.sql` writes fabricated data used for manual verification | Fabricated "Riverbend FC" data only |
| local browser session → live-browser verification | Phone-width checks drive a running app against a datasource chosen by shell environment | Whatever the running backend is pointed at — the sharpest boundary in this phase |

**Right-sizing (CLAUDE.md calibration rule 4), restated at phase level.** Phase 90 is a read-only
presentational rewrite plus one no-op vocabulary migration. It adds no endpoint, no route, no form,
no storage and no dependency, and takes **no untrusted external input**. The register below is a
short list of realistic failure modes, not a STRIDE enumeration for completeness. The genuinely
sharp hazard in this phase is not an attacker — it is **a verification session accidentally pointing
a browser at the real database and putting minors' names on screen or into git history**. Five of
the twenty-four rows address exactly that, which is the correct weighting for this application.

---

## Threat Register

Threat IDs are namespaced by originating plan where the plans collided — see F-1 below.

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-90-01 (90-01) | Information Disclosure | `AggregateStatsTable` card stack | low | accept | Renders the same names the desktop table already renders, in the same `ProtectedRoute` subtree; no route or link added | closed |
| T-90-02 (90-01) | Tampering | `#8b1c1c` maroon definition | low | mitigate | Accent reached only via `BrandTable`. **Now a standing test**, not a one-time grep: `brandColorSingleSource.test.ts` (added 2026-09-06, mutation-proven) | closed |
| T-90-03 (90-02) | Information Disclosure | Top Performers card row | low | accept | Names players already named by the aggregate table on the same page, same `ProtectedRoute` subtree | closed |
| T-90-04 (90-02) | Tampering | accent `#8b1c1c` definition | medium | mitigate | `BRAND_ACCENT_TEXT_CLASS` imported; same standing test as T-90-02 | closed |
| T-90-05 (90-02) | Denial of Service | `initials()` on a blank name | low | accept | `initials()` returns `'?'` for blank/whitespace-only (IN-03); pinned by `PlayerAvatar.test.ts` | closed |
| T-90-06 (90-03) | Denial of Service | `PitchView` `PITCH` lookup | medium | mitigate | `isPitchPosition()` membership check at `PositionBreakdownTable.tsx:148` precedes the coordinate read at `:149` — an unrecognised code degrades to matrix-only instead of throwing | closed |
| T-90-07 (90-03) | Denial of Service | per-row divisor | medium | mitigate | `:126` `const denom = rowMaxPct > 0 ? rowMaxPct : 1` feeds `size` at `:150` (and, before D-15, the fill alpha). Matrix path uses a short-circuit instead — see **F-2** | closed |
| T-90-08 (90-03) | Tampering | accent `#8b1c1c` definition | medium | mitigate | `BRAND_ACCENT_ACTIVE_CLASS` imported; same standing test as T-90-02 | closed |
| T-90-09 (90-03) | Information Disclosure | pitch card `title` tooltips | low | accept | Tooltips restate values already visible on the same card, same `ProtectedRoute` subtree | closed |
| T-90-10 (90-04) | Information Disclosure | committed screenshots | **high** | mitigate | Three layers: `checkpoint:decision` with `gate="blocking-human"`; `seed-demo.sh`'s `guard_url()` (`scripts/seed-demo.sh:26-49`) refusing any non-local non-`futbold_demo` target; `ps eww` on the live process. **Verified objectively:** `git log --diff-filter=A` over all image types across Phase 90 returns nothing — no image was committed | closed |
| T-90-11 (90-04) | Spoofing | `SPRING_DATASOURCE_URL` / `VITE_*` shell overrides | medium | mitigate | One-shot prefixes only, never `export`; live process inspected with `ps eww` because file inspection provably cannot see this (CLAUDE.md, 2026-07-29 branding-drift incident). Evidence: `90-04-SUMMARY.md:66`, `90-07-SUMMARY.md:129,188` | closed |
| T-90-12 (90-04) | Tampering | `.planning/ROADMAP.md` whole-file overwrite | medium | mitigate | Scoped `Edit` calls; both GSD-parsed table headers intact — `ROADMAP.md:283` reads `\| Phase \| Plans Complete \| Status \| Completed \|` byte-for-byte | closed |
| T-90-13 (90-04) | Denial of Service (tooling) | REQUIREMENTS.md Status enum | low | mitigate | Status cells hold only `Complete` / `Gaps Found` / `Pending`; no free text, no fourth column (uniform field count across the table). Header at `:145` matches `markdown-table.cjs`'s declared schema | closed |
| T-90-11 (90-05) | Tampering | `V14__rename_wing_back_to_winger_positions.sql` | medium | mitigate | D-14's zero-row finding **re-measured live** rather than inherited: `0/0` in both tables (`90-05-SUMMARY.md:59,186`). `mvn -B verify` proves it applies cleanly on a fresh schema | closed |
| T-90-12 (90-05) | Information Disclosure | `scripts/seed-demo.sql`, task 3's DB probe | **high** | mitigate | CI-wired `seed-demo.test.sh` asserts the exact fabricated 13-player roster and 5-opponent set, so a swap toward real data trips it (55/55 green). Probe selects `count(*)` only; no row pasted into any SUMMARY; no screenshot captured | closed |
| T-90-13 (90-05) | Denial of Service | `PositionBreakdownTable.tsx` | medium | mitigate | `isPitchPosition` guard preserved unchanged; unmapped-code test green in the full frontend run | closed |
| T-90-21 (90-06) | Denial of Service | `COLUMN_RANK` / `columnRank` | medium | mitigate | `:45-47` returns sentinel `99` rather than `undefined` — the comparator cannot produce `NaN`; unmapped-code test asserts the column still renders, and renders last | closed |
| T-90-22 (90-06) | Denial of Service | `dotFill` / `POSITION_GROUP` lookup | medium | mitigate | `:62-64` `POSITION_GROUP[position] ?? 'mid'` — the same explicit fallback `PositionBadge` uses; no `rgba(undefined, …)` can reach a style attribute | closed |
| T-90-23 (90-06) | Tampering | matrix heat ramp | low | accept | Accepted, not newly guarded: the per-row denominator test already pins the exact ramp value and goes red on a unifying edit. A second guard would duplicate it (calibration rule 5) | closed |
| T-90-31 (90-07) | Information Disclosure | the live-browser re-verification | **high** | mitigate | Three layers before any page is viewed: one-shot datasource prefix in a throwaway terminal; `ps eww` proving the live PID carries `futbold_demo`; privacy gate re-run as an explicit human-check step. Recorded PASS — every name fabricated Riverbend FC data (`90-07-SUMMARY.md:242`) | closed |
| T-90-32 (90-07) | Repudiation | phase evidence | medium | mitigate | SUMMARY required to describe what was *observed* per gap, never restate the expectation; no vitest assertion may be cited as visual evidence. **Demonstrably enforced:** 90-07 declined to run `mark-complete` for STAT-12/13/14 precisely because it could not produce the evidence (`90-07-SUMMARY.md:43`) — see F-3 | closed |
| T-90-33 (90-07) | Information Disclosure | committed screenshots | **high** | mitigate | Hazard removed rather than managed — this plan captures no image; evidence is written observation. Verified by the same `git log --diff-filter=A` sweep as T-90-10 | closed |
| T-90-34 (90-07) | Elevation of Privilege | mobile card button role | low | accept | `role="button"` + `tabIndex` call the same callback with the same arguments into the same read-only dialog behind existing route protection — reachable behaviour set unchanged | closed |
| T-90-SC / -1SC / -2SC / -3SC | Tampering (supply chain) | npm install surface | low | accept | No package-manager install anywhere in Phase 90. **Verified objectively:** `git log` shows no Phase 90 commit touching `package.json` or `package-lock.json`. Package Legitimacy Gate never fires | closed |

*Status: open · closed · open — below `high` threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above `security_block_on: high` count toward `threats_open`*

**24 rows, 0 open.** Five carry severity `high`, all Information Disclosure, all concerning the same
hazard: a name of a minor reaching a screen or git history during verification.

---

## Findings from this audit

These came out of verifying the register against the implementation. None is an open threat; all are
recorded so the register is not rubber-stamped.

**F-1 — Threat ID collision between the build round and the gap-closure round.** `T-90-11`,
`T-90-12` and `T-90-13` were each assigned **twice** with different content: once in `90-04-PLAN.md`
(shell-override spoofing / ROADMAP overwrite / REQUIREMENTS enum) and again in `90-05-PLAN.md`
(V14 migration / seed-demo probe / PitchView DoS). The two `T-90-12`s differ in both category and
severity (`medium` Tampering vs `high` Information Disclosure). Plans 90-06 and 90-07 avoided this
by switching to `T-90-2x` / `T-90-3x` banding; 90-05 reused 90-04's band. Both readings are
carried above, namespaced by plan. **No security consequence** — every colliding row verified closed
on its own evidence — but an unqualified "T-90-12" is ambiguous in this phase, so cite the plan.

**F-2 — T-90-07's mitigation text describes only one of the two code paths.** The register says
"the divisor is clamped to 1". That is literally true in the **pitch view** (`:110`, feeding
`width`/`height`/`rgba()` — the three sinks the mitigation names). The **matrix** path has no clamp:
`maxPct = Math.max(0, …)` at `:278` is unclamped. The security property (no `NaN` reaches a style
attribute) **holds on both paths**; the register's description is incomplete, not wrong.

> **Amended 2026-09-06 (quick task `260906-eey`) — this finding was overstated and the correction
> matters.** As first written, F-2 said the matrix's safety rested on a *non-local* `pct === 0`
> short-circuit that no test pinned, and a fix was scoped to clamp the divisor and add an
> all-zero-row test. Both were written; the mutation proof then refused to go red, which unwound
> the finding. Two verified reasons:
>
> 1. **The matrix was never at risk.** `maxPct` is the row *maximum*, so `pct > 0` implies
>    `maxPct >= pct > 0`. `bgStyle`'s own `pct > 0` guard is arithmetically sufficient **at the
>    point of use** — a local invariant, not the distant guard F-2 described. A NaN is computable
>    on an all-zero row but structurally unreachable in any consumed value.
> 2. **The cited assertion cannot fail for this defect class.** With every guard removed the
>    component does emit `rgba(239, 68, 68, NaN)` — and jsdom's CSSOM rejects the invalid
>    declaration and drops it, so `document.body.innerHTML` never contains the string. Test D's
>    `not.toContain('NaN')` is decorative for style values.
>
> **The regression is already pinned — by Test A, not by the NaN assertion.**
> `renders the literal 0% with no background for a zero cell` asserts
> `zeroCell.style.backgroundColor === ''` and was the only test to go red under the full mutation.
> Both trial changes were reverted: the clamp guarded nothing, and the new test could not fail.
> T-90-07 remains **closed** — only the explanation of why was wrong. See
> `.planning/quick/260906-eey-SUMMARY.md` for the full mutation table.

**F-3 — T-90-32's mitigation worked, and has now left a stale artifact.** 90-07 correctly refused to
mark STAT-12/13/14 `Complete` without live-browser evidence. That evidence has since been produced
(90-07 Addendum) and `90-VERIFICATION.md` passed 16/16 on 2026-09-05 — but the traceability table
still reads `Gaps Found` for all three. The control did its job; the follow-up write is outstanding.
Not a security issue. Flagged so it is not mistaken for one, and so it is not left to rot.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-90-01 | T-90-01, T-90-03, T-90-09 | Re-presenting data the same authenticated manager already sees on the same page, inside the same `ProtectedRoute` subtree, is not new exposure | Plan-time threat model (90-01, 90-02, 90-03) | 2026-09-05 |
| AR-90-02 | T-90-05 | `initials()`'s existing `'?'` fallback is reused unchanged and is pinned by an existing test | Plan-time threat model (90-02) | 2026-09-05 |
| AR-90-03 | T-90-23 | A second guard on the matrix heat ramp would duplicate the per-row denominator test that already goes red on the same edit — CLAUDE.md calibration rule 5 | Plan-time threat model (90-06) | 2026-09-05 |
| AR-90-04 | T-90-34 | The keyboard path calls the same callback with the same arguments into the same read-only dialog behind existing route protection — the reachable behaviour set is unchanged | Plan-time threat model (90-07) | 2026-09-05 |
| AR-90-05 | T-90-SC / -1SC / -2SC / -3SC | No package-manager install occurs anywhere in Phase 90; verified against git history, not just asserted | Plan-time threat model (all 7 plans) | 2026-09-05 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-09-06 | 24 | 24 | 0 | `/gsd-secure-phase 90` (orchestrator, ASVS L1 short-circuit — no auditor subagent spawned) |
| 2026-09-06 (delta) | 24 | 24 | 0 | Plan 90-08 (D-15) landed after the audit above. **No new threat.** It replaces a computed alpha argument with a module constant in `dotFill`'s caller; `dotFill`'s own `?? 'mid'` unknown-code fallback — the mitigation for T-90-22 — is untouched, and a constant argument narrows that surface rather than widening it. No other register row is in scope: no endpoint, route, storage, dependency or data path changed. |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer) — 14 mitigate, 10 accept, 0 transfer
- [x] Accepted risks documented in Accepted Risks Log (AR-90-01 … AR-90-05)
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-09-06
