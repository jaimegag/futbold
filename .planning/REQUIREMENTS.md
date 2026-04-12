# Requirements: v2.1 Fixes & Polish

## Milestone Goal

Fix post-launch issues and polish key UX rough edges in the live app.

---

## v1 Requirements

### CI/CD

- [ ] **CI-01**: GitHub Actions workflows target Node.js 24 — `actions/checkout`, `actions/setup-java`, and `actions/setup-node` produce no Node.js deprecation warnings

### Bug Fixes

- [ ] **BUG-01**: Tournament bracket refreshes immediately after adding a round without requiring a browser reload

### Top Performers

- [ ] **PERF-01**: Top performers section shows all tied players when multiple players share the top scorer or top assister stat value

### Match View UX

- [ ] **MATCH-01**: Audit identifies exactly which fields are editable in the match detail view vs the edit form, and documents the current inconsistency
- [ ] **MATCH-02**: A clear editing model (inline, separate form, or hybrid) is chosen based on audit findings
- [ ] **MATCH-03**: The chosen editing model is implemented consistently across the match view

---

## Future Requirements

*(none identified)*

---

## Out of Scope

- New features — this milestone is fixes and polish only
- Stats or tournament data model changes

---

## Traceability

| REQ-ID   | Phase | Status  |
|----------|-------|---------|
| CI-01    | —     | Pending |
| BUG-01   | —     | Pending |
| PERF-01  | —     | Pending |
| MATCH-01 | —     | Pending |
| MATCH-02 | —     | Pending |
| MATCH-03 | —     | Pending |
