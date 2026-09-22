# Phase 101: Validation Backfill & Planning Hygiene - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-09-21
**Phase:** 101-validation-backfill-planning-hygiene
**Areas discussed:** Audit mechanism & depth, What counts as a real gap, Audit outcome artifact, Seed archival & CLAUDE.md table (plus todo cross-reference and folded-todo scope)

---

## Area selection

| Option | Description | Selected |
|--------|-------------|----------|
| Audit mechanism & depth | How the 10 phases get audited — per-phase `/gsd-validate-phase`, one sweep, or triage-first | ✓ |
| What counts as a real gap | Narrow zero-coverage bar vs. also counting vacuous coverage | ✓ |
| Audit outcome artifact | Full VALIDATION.md, short note, or consolidated ledger — and where | ✓ |
| Seed archival & CLAUDE.md table | SEED-002 destination and the dormant/resolved table shape | ✓ |

**User's choice:** all four.
**Notes:** Presented alongside four measured findings — the 10-phase gap set confirmed on disk, the already-corrected stale note, the vacuous criterion 4, and the `archive-policy.test.sh` group-2 constraint.

---

## Todo cross-reference

| Option | Description | Selected |
|--------|-------------|----------|
| None — record as reviewed (Recommended) | v5.2 scope fixed at 5 requirements; Phases 96/98/99/100 recorded the same disposition | |
| CLAUDE.md 1.14.0 staleness | CLAUDE.md hygiene like DOC-17; STATE.md schedules it for the v5.2 close or next `/gsd-update` | ✓ |
| WR-02 card effect ordering | Dormant frontend defect filed this session; unrelated to TEST-22/DOC-17 | |
| gsd-core monitor (defect 2) | Named in REQUIREMENTS § Out of Scope for v5.2 | |

**User's choice:** fold the CLAUDE.md 1.14.0 staleness todo — **against the stated recommendation**.
**Notes:** Defensible pairing (both are CLAUDE.md hygiene), but it makes Phase 101 a three-deliverable phase. Its boundary was pinned immediately afterwards rather than left to planning.

---

## Audit mechanism & depth

| Option | Description | Selected |
|--------|-------------|----------|
| Triage all 10, deep-dive only what flags (Recommended) | One cheap pass over all ten; full audit only where triage flags. Matches REQUIREMENTS' measurement-first instruction | ✓ |
| `/gsd-validate-phase` per phase (×10) | Built-in path, 10 `gsd-nyquist-auditor` spawns. Most thorough, highest cost, generates tests by design | |
| One manual sweep, single ledger | Cheapest, no spawns, least structured | |

**User's choice:** triage-first.
**Notes:** Annotated with the v4.0 precedent (substance found in 2 of 5 phases) and the gsd-core 1.12.0 fix that makes `/gsd-validate-phase` work on archived phases at all.

### Follow-up — the triage screen

| Option | Description | Selected |
|--------|-------------|----------|
| Mapping exists and runs (Recommended) | Named test file + command, exists today, passes. Mechanical; no test bodies opened | ✓ |
| Mapping + non-vacuity spot-check | Also asks whether each mapped test could fail — catches the CR-01 class, reads bodies across all ten | |
| Re-derive from requirement text | Most thorough, but collapses triage into a mini-audit per phase | |

**User's choice:** mapping exists and runs.
**Notes:** Framed explicitly as the *screen*, not the verdict — the gap bar was settled separately.

### Follow-up — who runs the deep pass

| Option | Description | Selected |
|--------|-------------|----------|
| Route on the measured flag count (Recommended) | Rule fixed now: ≤3 flagged → inline; >3 → `/gsd-validate-phase` per flagged phase | ✓ |
| `gsd-nyquist-auditor` on every flagged phase | Canonical artifacts, cost scales with flag count | |
| Inline by the orchestrator | No spawn overhead, but hand-rolled artifacts and unchecked judgment | |

**User's choice:** route on the measured flag count.
**Notes:** Chosen because the flag count is genuinely unknown (0–10 all plausible).

---

## What counts as a real gap

| Option | Description | Selected |
|--------|-------------|----------|
| Zero automated coverage (Recommended) | A requirement with no test exercising it at all | ✓ |
| Zero coverage + vacuity check on tests triage opened | Also counts tests that cannot fail — where this project's real defects came from | |
| Risk-weighted — behavior that can break something | Exempts doc/CI-config requirements, which is most of phases 79/83/85/95 | |

**User's choice:** zero automated coverage.
**Notes:** The narrower bar, consistent with CLAUDE.md's calibration rules.

### Follow-up — disposition of below-the-bar findings

| Option | Description | Selected |
|--------|-------------|----------|
| Named residual in the audit outcome (Recommended) | Recorded with a stated reason per success criterion 2; does not expand the round | ✓ |
| Filed as pending todos | More durable, but makes the phase a todo-generator and grows a 3-item queue | |
| Not recorded — the bar excludes them | Cleanest boundary, discards a free measurement | |

**User's choice:** named residuals.

---

## Audit outcome artifact

| Option | Description | Selected |
|--------|-------------|----------|
| Hybrid — VALIDATION.md where a gap was found, ledger row otherwise (Recommended) | Literally what success criterion 1 offers; work scales with findings | ✓ |
| Per-phase VALIDATION.md for all ten | Matches convention and the audit-milestone lifecycle, but 8–9 files may say only "already sufficient" | |
| One consolidated ledger for all ten | Cheapest; archived dirs still read as never audited | |

**User's choice:** hybrid.

### Follow-up — where the ledger lives

| Option | Description | Selected |
|--------|-------------|----------|
| Inside the phase dir (Recommended) | No new top-level `.planning/` entry; archives with the phase | ✓ |
| Top-level live file | More discoverable, but reds `archive-policy.test.sh` group 2 until CLAUDE.md gains a row — and that suite gates `deploy` in both workflows | |
| Append into STATE.md | No new file, but STATE.md is machine-written by `state.record-session` | |

**User's choice:** inside the phase dir.

---

## Seed archival & CLAUDE.md table

| Option | Description | Selected |
|--------|-------------|----------|
| `.planning/milestones/seeds/` — unversioned (Recommended) | Mirrors the `quick/` precedent; frontmatter already records provenance; v5.0 resolved it but v5.2 archives it, so no prefix is correct | ✓ |
| `.planning/milestones/v5.0-seeds/` | Versioned by the resolving milestone; matches the dominant convention | |
| `.planning/milestones/v5.2-seeds/` | Versioned by archival date, the `v4.4-sketches/` precedent | |

**User's choice:** unversioned `.planning/milestones/seeds/`.

### Follow-up — CLAUDE.md table shape

| Option | Description | Selected |
|--------|-------------|----------|
| Two rows — dormant and resolved (Recommended) | One verdict per row, as every other row in the closed-enumeration table reads | ✓ |
| One row, both verdicts in the Why cell | Smallest diff; makes the Verdict column non-atomic | |
| One row plus a footnote | Matches CLAUDE.md's own footnote-for-nuance precedent | |

**User's choice:** two rows.
**Notes:** All three were safe for `archive-policy.test.sh` — it greps only the backtick-quoted entry path, never the Verdict text — so this was decided on readability alone.

---

## Folded-todo scope

| Option | Description | Selected |
|--------|-------------|----------|
| Mechanical rows + sweep, rest as residual (Recommended) | Run the audit-count sweep, enum allowlist, hook hashes, `init.phase-op`; add the `--files-removed` note; prose rows named as residuals | ✓ |
| All ten rows — close the todo fully | Leaves no stale citation, but is the largest of the three deliverables | |
| Sweep + defect-2 count only | Smallest honest change | |

**User's choice:** mechanical rows + sweep.
**Notes:** Carries a hard constraint — nothing unverified may be restamped as 1.14.0-verified.

---

## Wrap-up

| Option | Description | Selected |
|--------|-------------|----------|
| I'm ready for context (Recommended) | Record the three loose ends as decisions: `MILESTONES.md:126`, the vacuous criterion 4, and the no-row-needed destination | ✓ |
| Explore more gray areas | Most likely candidate: make criterion 4 non-vacuous by citing the new path from a scanned doc | |

**User's choice:** ready for context.

---

## Claude's Discretion

- Triage output format, and whether it is scratch or folded into the ledger
- Ledger row shape and column set (new file, parsed by nothing)
- Test names, placement and framework for any gap actually closed
- Triage ordering across the v4.2/v4.3 and v5.0 groups (no dependency)
- Exact wording of the two CLAUDE.md seed rows

## Deferred Ideas

- Making criterion 4 non-vacuous by citing the archived path from a scanned doc — offered, declined
- Vacuity findings surfaced by triage — named residuals, not closed this round
- TEST-F1 — the per-phase VALIDATION.md habit going forward; not a gate installed here
- The prose/line-number half of the folded todo — stays in `pending/`
