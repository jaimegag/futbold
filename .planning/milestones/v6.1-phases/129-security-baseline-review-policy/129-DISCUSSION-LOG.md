# Phase 129: Security Baseline & Review Policy - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-10-24
**Phase:** 129-security-baseline-review-policy
**Areas discussed:** Triage bar & scanners, Scan record shape, SEED-001 inventory, SEED-001 go/no-go framing

---

## Triage bar & scanners

| Question | Options | Selected |
|----------|---------|----------|
| Severities recorded/triaged | All, triage HIGH+ individually (LOW/MEDIUM grouped) / All, individually / HIGH/CRITICAL only | All, triage HIGH+ ✓ |
| No upstream fix | Third disposition `no-fix-upstream` / Fold into not-affected | Third disposition ✓ |
| Scanners | Vuln only / Vuln + secret / Vuln + secret + misconfig | Vuln only ✓ |
| Not-affected depth | Reachability sketch / Default to fix / You decide | Reachability sketch ✓ |

**Notes:** Third disposition implies a prose edit to SEC-01's requirement text.

---

## Scan record shape

| Question | Options | Selected |
|----------|---------|----------|
| Committed artifacts | Markdown + raw JSON / Markdown only / Markdown + trimmed JSON | Markdown + raw JSON ✓ |
| Layout | Per target, then worklist / One flat table | Per target, then worklist ✓ |
| Image source | Built locally, digest noted / Pull live Cloud Run images | Built locally ✓ |

---

## SEED-001 inventory

| Question | Options | Selected |
|----------|---------|----------|
| Real values in doc? | Labels only (values in untracked `local/` file) / Real values | Labels only ✓ |
| History scope | All refs + tags / main only | All refs + tags ✓ |
| Beyond git | Note, don't measure / Measure via gh / Git only | Note, don't measure ✓ |
| Value set | SEED-001's five + discovered / Five only | Five + discovered ✓ |

---

## SEED-001 go/no-go framing

| Question | Options | Selected |
|----------|---------|----------|
| Decision question | Conditional on going public / Scrub now yes/no | Conditional on going public ✓ |
| Combine options | Yes, ranked combos / Pick exactly one | Ranked combos ✓ |
| Cost axes | Operator effort + breakage (+ reversibility column) / Add dollar cost | Effort + breakage ✓ |

---

## Claude's Discretion

- File names for JSON outputs and the assessment doc; trivy invocation details; LOW/MEDIUM grouping key; optional pointer line in the SEED-001 seed file.
- DOC-32 not discussed — success criterion 5 fully specifies it.

## Deferred Ideas

- Trivy secret/misconfig scanners; measuring GitHub-side surfaces; executing any SEED-001 remedy.
