# Requirements: Futbold — Milestone v3.1 Deployment Doc Fixes

**Defined:** 2026-06-24
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v1 Requirements

Requirements for milestone v3.1. Each maps to a roadmap phase.

### Viewer Env Var Documentation

- [x] **VDOC-01**: `backend/README.md` env-var table lists `VIEWER_USERNAME` and `VIEWER_PASSWORD` as **optional** rows, stating the read-only viewer account activates only when both vars are set non-blank (opt-in; `SecurityConfig`), on both Railway and Cloud Run
- [x] **VDOC-02**: `docs/RAILWAY-SETUP.md` lists the viewer vars as optional backend Variables alongside the manager credentials, with the same opt-in note
- [x] **VDOC-03**: `docs/CLOUD-RUN-SETUP.md` lists the viewer secrets in its secrets table and gives explicit "enable viewer access" steps (create the Secret Manager secret, then reference it in `--set-secrets`), including the caveat that a `:latest` reference to an absent secret fails the deploy
- [x] **VDOC-04**: `README.md` and `docker-compose.yml` mention the viewer credentials so a local/dev reader discovers the optional read-only account

### Cloud Run Deploy Pipeline

- [x] **PIPE-01**: `scripts/deploy-cloudrun.sh` and `.github/workflows/ci-cloudrun.yml` include `VIEWER_USERNAME` and `VIEWER_PASSWORD` in the backend `--set-secrets` argument, with the documented prerequisite that both GCP secrets must be created first (otherwise the deploy fails on the absent-secret reference)

### Cloud Run Cost Doc

- [x] **COST-01**: `docs/CLOUD-RUN-COST.md` presents the scenarios in order A → B → C → D (Scenario C currently appears after Scenario D); section numbers, headings, and any cross-references are updated to stay consistent
- [x] **COST-02**: The "Enable warm (GCP Console)" steps in `docs/CLOUD-RUN-COST.md` no longer reference a nonexistent "CPU allocation and pricing" entry; they reflect the actual UI where the only relevant control in that area is the "Startup CPU boost" checkbox, while preserving the intent (measure Scenario D warm+throttled, not Scenario B always-allocated)

## v2 Requirements

(None — this milestone is scoped to documentation/wiring fixes only.)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Changing the viewer auth model (e.g. DB-backed accounts, multiple viewers) | Opt-in env-var account is sufficient; this milestone only documents/wires the existing Phase 50 design |
| Defaulting the viewer account on in production | Account is intentionally opt-in; enabling it is the operator's choice, not a doc-milestone decision |
| Re-measuring or revising the Scenario D cost numbers | RUN-04 measured-cost experiment is a separate deferred item; v3.1 only fixes ordering and UI-step accuracy |

## Traceability

Which phases cover which requirements. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| VDOC-01 | Phase 53 | Complete |
| VDOC-02 | Phase 53 | Complete |
| VDOC-03 | Phase 53 | Complete |
| VDOC-04 | Phase 53 | Complete |
| PIPE-01 | Phase 53 | Complete |
| COST-01 | Phase 54 | Complete |
| COST-02 | Phase 54 | Complete |

**Coverage:**
- v1 requirements: 7 total
- Mapped to phases: 7 (Phase 53: 5, Phase 54: 2)
- Unmapped: 0 ✓

---
*Requirements defined: 2026-06-24*
*Last updated: 2026-06-24 — traceability filled after roadmap creation*
