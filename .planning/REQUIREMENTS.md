# Requirements: Futbold

**Defined:** 2026-10-05
**Milestone:** v5.9 Position Roles, Formation Import & gsd-core 1.16
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v5.9 Requirements

### Positions

- [x] **POS-09**: LW and RW display as forwards — fwd group colour and grouping everywhere position groups drive display — and the forward line reads LW, ST, RW wherever positions are ordered.
- [x] **POS-10**: Existing match history (`player_match_position_minutes`) reads LCB/RCB where it read LB/RB, for every format, via Flyway V16. Preferred Positions are unchanged, and LB/RB stay in the vocabulary. CLAUDE.md's "V16 is next" figure moves to V17.
- [x] **POS-11**: Existing match history in 9v9 tournaments (`tournaments.squad_size` 9) reads CDM where it read CM. 7v7 history keeps CM.

### Import

- [x] **IMPT-15**: A SubTime import into a 7v7 or 9v9 match records LB/RB minutes as LCB/RCB.
- [x] **IMPT-16**: A SubTime import into a 9v9 match records CM minutes as CDM; a 7v7 import keeps CM.
- [x] **IMPT-17**: The options for a formation-aware import are assessed — a formation picker vs alternatives, and where translation applies given that create mode parses the CSV before a tournament is picked — and the operator picks one before any build.
- [x] **IMPT-18**: When importing a 9v9 match, the manager can choose the formation, and SubTime labels translate per that formation's role map with no hand-editing of the CSV. 1-2-1-2-2-1 is the default and keeps SubTime LF/RF → LCM/RCM (D-96-04's behaviour); 1-3-2-3 translates LF/RF → LW/RW, plus any other label differences pinned down in discuss-phase.

### Toolchain & Docs

- [x] **TOOL-03**: gsd-core is upgraded 1.15.0 → 1.16.0 with the installer output captured, and the standing regression probes are re-run and recorded: the audit-count sweep, the `init.phase-op 87` probe, and the 33-hook manifest hash check.
- [x] **TOOL-04**: gsd-core defect 2 (`milestone_name` read path) is re-probed on 1.16.0 in a between-milestones state (a throwaway worktree at the v5.8 close commit, since it only reproduces there); the standing monitor todo is closed if it is fixed, re-stamped if not.
- [x] **DOC-25**: Every CLAUDE.md section and memory note touched by the 1.16.0 changelog is re-verified, then updated, shrunk or retired, with its version stamp refreshed — including a probe of whether `gates.confirm_transition: false` removes the phase-completion wall. The doc-link gate passes in a clean worktree.

### Residuals

- [ ] **OPS-20**: A fresh `scripts/bootstrap-gcp.sh` run on a throwaway GCP project brings Cloud SQL up with automated backups enabled, and the throwaway project is deleted afterwards (v5.8 residual).
- [ ] **DOC-26**: README's frontend verification command matches what CI's `test-frontend` job runs, or says what the extra `vite build` adds (v5.7 residual).
- [ ] **ROST-17**: The roster avatar link offers a tap target of at least 44×44px at phone width, with no visual layout change (v5.7 Phase 112 residual).
- [ ] **ROST-18**: Closing and reopening the Get Link dialog while a token request is in flight cannot fire a second token-generation POST (v5.6 Phase 111 IN-07).

## Future Requirements

- **11v11 forward line** — 11v11 may need an attack of LW–LF–RF–RW, which the current vocabulary and LF/RF translation cannot express. Solve when 11v11 exists.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Rewriting players' Preferred Positions | Operator decision: match history only; preferred positions are not tied to a format |
| Removing LB, RB or CM from the vocabulary | Still valid roles for 11v11 later |
| Re-labelling history Phase 96 already translated LF/RF → LCM/RCM | Those matches were played in 1-2-1-2-2-1, where LCM/RCM is the correct role |
| Changing 7v7 LF/RF translation | Not requested; 7v7 keeps today's behaviour |
| SEED-001 GCP identity history scrub | Dormant; fires only if the repo leaves private |
| New guards around the toolchain upgrade | CLAUDE.md calibration rules 1 and 5 — docs and probes only |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| POS-09 | Phase 116 | Complete |
| POS-10 | Phase 116 | Complete |
| POS-11 | Phase 116 | Complete |
| IMPT-15 | Phase 116 | Complete |
| IMPT-16 | Phase 116 | Complete |
| IMPT-17 | Phase 117 | Complete |
| IMPT-18 | Phase 117 | Complete |
| TOOL-03 | Phase 118 | Complete |
| TOOL-04 | Phase 118 | Complete |
| DOC-25 | Phase 118 | Complete |
| OPS-20 | Phase 119 | Pending |
| DOC-26 | Phase 119 | Gaps Found |
| ROST-17 | Phase 119 | Gaps Found |
| ROST-18 | Phase 119 | Gaps Found |

**Coverage:**
- v5.9 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0

---
*Requirements defined: 2026-10-05*
*Last updated: 2026-10-05 after roadmap creation (14/14 requirements mapped to phases 116-119)*
