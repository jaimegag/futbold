# Phase 66: Deploy Repositioning - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-12
**Phase:** 66-deploy-repositioning
**Areas discussed:** Top badge treatment, README reword depth, Cross-ref update breadth, Rename & no-deploy verification

---

## Top Badge Treatment

| Option | Description | Selected |
|--------|-------------|----------|
| Both, Cloud Run first | Add a Cloud Run badge before the Railway badge — dual-deploy, Cloud Run primary | ✓ |
| Cloud Run only | Replace the Railway badge with a Cloud Run badge | |
| Keep Railway badge only | Leave badge as-is; convey primary/secondary in prose only | |

**User's choice:** Both, Cloud Run first
**Notes:** Reflects the maintained-secondary reality — Railway is not being retired, so its badge stays.

---

## README Reword Depth

| Option | Description | Selected |
|--------|-------------|----------|
| Surgical: reorder + relabel + destale | Reorder Cloud Run first, flip primary/alternative labels, fix stale "push to main" wording | |
| Deeper rewrite | Also rewrite deploy intros and add a short "which platform / why" note | ✓ |

**User's choice:** Deeper rewrite
**Notes:** Full section reorder + rewritten intros + a brief orienting "which platform / why" note. Stale "deploy on push to main" wording must be corrected to manual `workflow_dispatch`.

---

## Cross-Ref Update Breadth

| Option | Description | Selected |
|--------|-------------|----------|
| All stale prose incl. CLAUDE.md | Fix RAILWAY-SETUP.md, backend/README.md, CLAUDE.md line 17, README | ✓ |
| Docs + README, leave CLAUDE.md | Update docs + README but leave CLAUDE.md rationale as-is | |
| Path renames only | Only fix ci.yml → ci-railway.yml filename refs; leave auto-deploy prose | |

**User's choice:** All stale prose incl. CLAUDE.md
**Notes:** Nothing may point at the old `ci.yml` path or claim Railway auto-deploys after this phase. CLAUDE.md's core test-gate rule stays intact — only the "auto-deploy" wording changes.

---

## Rename & No-Deploy Verification

| Option | Description | Selected |
|--------|-------------|----------|
| git mv + YAML inspection | Rename via git mv (preserves history); verify via static YAML assertion; no live deploy | ✓ |
| Also live workflow_dispatch test | Additionally trigger a real dispatch — performs an actual Railway prod deploy | |

**User's choice:** git mv + YAML inspection
**Notes:** No live push and no live dispatch — a real dispatch would deploy to Railway production. Static assertion (`on:` = `workflow_dispatch` only, no `push`) + optional `gh workflow list` registration check is sufficient.

---

## Claude's Discretion

- Exact shields.io badge color/logo slug for the Cloud Run badge (match existing flat badge style).
- Precise wording of the "which platform / why" note and where it sits (shared heading vs. per-section intros).

## Deferred Ideas

None — discussion stayed within phase scope. Reverse DB copy → Phase 67; architecture diagrams → Phase 68.
