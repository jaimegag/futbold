# Requirements: Futbold

**Defined:** 2026-10-24
**Core Value:** A manager can run their entire team — roster to results — in one place, with stats flowing in automatically from SubTime CSV exports and available to players without extra work.

## v6.1 Requirements

Milestone v6.1 Security Posture & Dependency Upgrades. Each maps to one roadmap phase.

### Security

- [x] **SEC-01**: A baseline trivy scan covers backend dependencies, frontend dependencies and both built container images (`eclipse-temurin:21-jre-alpine` runtime, `nginx:alpine` runtime); every finding is recorded and triaged as fix (naming DEP-01, DEP-02 or DEP-03), not-affected with a written reason, or no-fix-upstream (no fixed-in version; rechecked on rescan)
- [x] **SEC-02**: A trivy job in `ci-cloudrun.yml` runs on every deploy run and `deploy` needs it; it fails at a threshold settled in discuss (e.g. HIGH/CRITICAL with a fix available); Railway workflow parity decided in discuss
- [x] **SEC-03**: The milestone-close procedure includes a scan step, and each milestone's MILESTONES.md entry records its security posture
- [x] **SEC-04**: SEED-001 assessed: every GCP identity value inventoried in HEAD and in history (per value, per path), scrub options compared on cost and reversibility, and a go/no-go written; no history rewrite

### Dependencies

- [x] **DEP-01**: Backend runs the latest Spring Boot 3.5.x; `mvn -B verify` is green with all ten ITs passing
- [x] **DEP-02**: Backend dependencies and base image bumped so a rescan shows no untriaged fixable HIGH/CRITICAL findings
- [x] **DEP-03**: Frontend dependencies and base image bumped (within current majors unless a CVE requires one) so a rescan shows no untriaged fixable HIGH/CRITICAL findings; `npm run lint`, `npm run test` and `npm run build` green

### Docs

- [x] **DOC-31**: README's Node.js prerequisite leads with 24 and lists 20.19+ / 22.13+ as also supported (21 and 23 not)
- [x] **DOC-32**: CLAUDE.md calibration rule 2 split: the one-round limit still bounds new guards/hardening; found defects (WR/IN, UAT issues) are fixed in the current plan by default, and carrying one needs a written reason

### Debt

- [x] **DEBT-01**: Every residual carried forward in PROJECT.md is re-checked against current code and either fixed or closed with a reason; the list ends empty

## Future Requirements

- Spring Boot 4.0 / Spring Framework 7 upgrade
- Executing a SEED-001 scrub (history rewrite or fresh repo), if SEC-04's go/no-go says go
- Making the repository public

## Out of Scope

| Feature | Reason |
|---------|--------|
| Railway billing check (todo `2026-10-28-confirm-railway-billing-shows-no-plan.md`) | Manual operator check dated 2026-10-28; v6.1 is expected to close first |
| gsd-core monitor todo | gsd-core was just upgraded; nothing to re-probe |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SEC-01 | Phase 129 | Complete |
| SEC-02 | Phase 132 | Complete |
| SEC-03 | Phase 132 | Complete |
| SEC-04 | Phase 129 | Complete |
| DEP-01 | Phase 130 | Complete |
| DEP-02 | Phase 130 | Complete |
| DEP-03 | Phase 131 | Complete |
| DOC-31 | Phase 131 | Complete |
| DOC-32 | Phase 129 | Complete |
| DEBT-01 | Phase 133 | Complete |

**Coverage:**
- v6.1 requirements: 10 total
- Mapped to phases: 10
- Unmapped: 0

---
*Requirements defined: 2026-10-24*
*Last updated: 2026-10-24 after roadmap creation (traceability mapped, Phases 129–133)*
