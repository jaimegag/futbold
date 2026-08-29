# Phase 86: Deploy Path Consistency - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-08-29
**Phase:** 86-deploy-path-consistency
**Areas discussed:** Query-string rejection scope (OPS-18), Backend origin (OPS-17), min-instances sharing (RUN-06), Criterion 4 closure

---

## Query-string rejection scope (OPS-18)

| Option | Description | Selected |
|--------|-------------|----------|
| Reject only connection-overriding params | Reject host/hostaddr/port/dbname/service; allow sslmode etc. Targets the real risk, keeps prod TLS working, preserves 3 pinned test cases. Diverges from criterion 2's wording. | ✓ |
| Blanket-reject any query string | Literal parity with seed-demo's `guard_url()`. Simplest rule, but breaks confirm-target.test.sh cases 2/3/10 and rejects `?sslmode=require`. | |
| Blanket-reject with an explicit opt-out | Reject by default with an env override for sslmode. Adds a bypass flag to a prod safety guard. | |

**User's choice:** Reject only connection-overriding parameters.
**Notes:** Scout finding that drove this: `seed-demo.sh`'s `guard_url()` fronts a **local throwaway**
database where no connection params are needed; the importers front **production**, where
`?sslmode=require` is legitimate and often mandatory. Criterion 2's "exactly as guard_url" wording
was written without that distinction. Also established that OPS-13/D-03 already hardened the
*derivation* path — the remaining gap is that libpq still honours `?host=` at **connect** time.

### Follow-up: which parameters?

| Option | Description | Selected |
|--------|-------------|----------|
| host, hostaddr, port, dbname, service | The five libpq params that redirect a connection; `service` included because pg_service.conf can set the others indirectly. Case-insensitive. | ✓ |
| host, hostaddr, dbname only | The three named in existing comments. Leaves `port` and `service` open. | |
| Allowlist — permit only sslmode + application_name | Fails closed against unknown params, but rejects legitimate ones until widened. | |

**User's choice:** The five-parameter reject list.

---

## Backend origin (OPS-17)

| Option | Description | Selected |
|--------|-------------|----------|
| Extend the Phase 80 gate | Leave the two names; make `ci-verify-backend-origin.sh` a genuine cross-path check. Criterion 1 permits this route. | ✓ |
| Rename to one canonical name | Cleanest conceptually; touches deploy script, workflow, gate, docs, and a configured GitHub repo variable. | |
| Both — rename and keep the gate | Most thorough, most churn; gate becomes partly redundant. | |

**User's choice:** Extend the gate; do not rename.
**Notes:** Scout finding: `deploy-cloudrun.sh:65` already derives `VITE_API_URL` from `BACKEND_URL`,
so the local path is already single-source. The folded todo's "two names" framing describes a real
risk (silent divergence) but the rename is not the only fix for it.

### Follow-up: should the gate run locally too?

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — deploy-cloudrun.sh calls it too | Criterion 1 asks for the mismatch to be caught on both paths before any build/gcloud call. Today CI-only, leaving the hand-run local path unguarded. | ✓ |
| No — keep it CI-only, just harden it | Less work; leaves the path you actually run by hand uncovered. | |

**User's choice:** Yes — the local deploy path invokes the gate too.

---

## min-instances sharing (RUN-06)

| Option | Description | Selected |
|--------|-------------|----------|
| Consistency test asserting both files agree | Cheapest; no cross-language config plumbing; mirrors Phase 80's D-13 gate. Satisfies "can't drift" but not criterion 3's literal "one parameterized source". | ✓ |
| Shared shell config both read | True single source, satisfies criterion 3 literally. Adds a file the workflow must source before every gcloud call. | |
| GitHub repo variables | Fits how VITE_API_URL works, but the local script can't read repo vars — reintroduces two sources. | |

**User's choice:** Consistency test.

### Follow-up: which services?

| Option | Description | Selected |
|--------|-------------|----------|
| Both services | All four literals — backend `=1` and frontend `=0`, in both files. Frontend scale-to-zero is equally deliberate and documented. | ✓ |
| Backend only | Literal reading of criterion 3; leaves the frontend's `=0` duplicated. | |

**User's choice:** Both services, all four literals.

---

## Criterion 4 closure

| Option | Description | Selected |
|--------|-------------|----------|
| Stubbed gcloud proof | Reuse Phase 79's byte-identical stub-capture harness. Deterministic, no production deploy. Criterion 4 explicitly allows "stubbed". | ✓ |
| Live dispatch required to close | Strongest evidence; would also give Phase 85's suites their first CI run — but gates phase closure on a production deploy. | |
| Stub to close, live dispatch tracked separately | Close on the stub; record the dispatch as a follow-up. | |

**User's choice:** Stubbed gcloud proof.
**Notes:** Phase 85's twelve suites still await their first CI run (last dispatch `32923081416`,
2026-08-26, pre-Phase-85). Recorded in CONTEXT.md as a deferred item, explicitly **not** a blocker
for this phase.

---

## Criteria amendment

| Option | Description | Selected |
|--------|-------------|----------|
| Amend criteria 2 and 3 in-phase | Phase 85's D-11 precedent: rewrite to state the property, record why the original wording was wrong, cite evidence. | ✓ |
| Leave criteria, note divergence in CONTEXT.md only | Less ROADMAP churn, but the phase would close against criteria it doesn't literally satisfy. | |

**User's choice:** Amend criteria 2 and 3 in-phase. Criteria 1 and 4 unchanged.

---

## Claude's Discretion

- Where the five-parameter check physically lives inside `confirm-target.sh` (new function vs.
  extension of `_parse_db_url`).
- How the min-instances assertion extracts values from the workflow YAML — subject to Phase 84's
  D-08 rule (parse with `yq`, never text-match).
- Which suite hosts the RUN-06 assertion, subject to Phase 85's D-09 line budget
  (`scripts/__tests__/` is at 5,997 of 6,019 lines, so prefer extending a suite over adding a file).

## Deferred Ideas

- Renaming `BACKEND_URL`/`VITE_API_URL` to one canonical name — declined (D-05); revisit if a future
  phase touches these files heavily anyway.
- A shared bash/YAML config source for deploy constants — declined for RUN-06 (D-07); revisit if a
  third consumer appears.
- A live Cloud Run / Railway dispatch — not required (D-10), but Phase 85's suites await their first
  CI run; worth doing whenever a deploy is wanted anyway.
