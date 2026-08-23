---
quick_id: 260809-0rz
slug: runbook-region-literals
subsystem: docs
# Where this sits in phase order. Quick tasks carry no phase number, so this is the only
# thing that places them on the timeline relative to phases.
after_phase: 79
milestone_context: v4.2 in flight (phases 78-83); ran the day phase 79 closed
tags: [gcp, cloud-run, runbook, region, jdbc]

# Dependency graph
requires:
  - phase: 79 (cloud-identity-de-hardcoding)
    provides: D-06 (fill-in-once export preamble style), D-02 (region as a defaulted, not identity, value)
provides:
  - "All 8 remaining us-central1 command-block literals in docs/CLOUD-RUN-SETUP.md converted to ${REGION} / ${SQL_INSTANCE_CONN}, completing the D-06 style across the full runbook"
affects: [docs/CLOUD-RUN-SETUP.md, future Cloud Run runbook edits]

actuals:
  tokens: 1125
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns: ["${REGION}/${SQL_INSTANCE_CONN} shell-variable references in place of restated region/instance literals in copy-pasteable gcloud command blocks"]

key-files:
  created: []
  modified:
    - docs/CLOUD-RUN-SETUP.md

key-decisions:
  - "C-1 Step 3's echo command switched from single to double outer quoting (the only quoting change) so ${SQL_INSTANCE_CONN} actually expands at paste time instead of writing the literal string into a Secret Manager version"
  - "A-4 line 127's generic echo -n '<value>' secret template intentionally left single-quoted (protects arbitrary secrets like MANAGER_PASSWORD from shell expansion) — a new blockquote note explains the seam instead of changing that quoting"
  - "9 out-of-scope us-central1 references (Identifiers list, A-1/B-1 preambles, bootstrap/A-5 prose, troubleshooting table) left byte-for-byte untouched per D-02 (region is a defaulted, not identity, value)"

patterns-established: []

requirements-completed: []

duration: ~8min
completed: 2026-08-08
status: complete
---

# Quick Task 260809-0rz: Cloud Run Runbook Region Literals Summary

**Replaced all 8 remaining hardcoded `us-central1` command-block literals in `docs/CLOUD-RUN-SETUP.md` with `${REGION}`/`${SQL_INSTANCE_CONN}` references, and fixed a single-quoting defect in C-1's password-rotation command that would have written a literal, non-expanded variable name into Secret Manager.**

## Performance

- **Duration:** ~8 min
- **Completed:** 2026-08-08
- **Tasks:** 2 completed
- **Files modified:** 1 (`docs/CLOUD-RUN-SETUP.md`)

## Accomplishments

- Six `--region`/Docker-host command-block literals (A-5, A-6 ×2, B-2 ×2, B-3) now reference
  `${REGION}`, completing Phase 79's D-06 fill-in-once preamble style across the whole runbook —
  previously only the preamble and § A-8 followed it.
- Both JDBC-URL `us-central1:futbold-db` restatements (A-4's `DATABASE_JDBC_URL` table row and C-1
  Step 3's rotation command) now reference `${SQL_INSTANCE_CONN}`, closing the same
  placeholder-beside-literal defect shape the operator found in § A-8 during Phase 79.
- Fixed C-1 Step 3's outer quoting from single to double — the one command in the whole document
  where a naive text substitution would have silently broken database auth by writing the literal
  string `${SQL_INSTANCE_CONN}` into a new Secret Manager version instead of the resolved value.
- Added a blockquote note after the A-4 secrets table explaining why the generic `echo -n '<value>'`
  template stays single-quoted (protects human-chosen passphrases like `MANAGER_PASSWORD` from shell
  expansion) and pointing readers at C-1's double-quoted form as the way to paste the
  `DATABASE_JDBC_URL` value correctly.
- Verified all 9 out-of-scope `us-central1` references (Identifiers list, A-1/B-1 export preambles,
  bootstrap-script and A-5 prose, troubleshooting table) remain byte-for-byte unchanged, per D-02's
  rule that region is a defaulted value, not an identity value.

## Task Commits

Each task was committed atomically:

1. **Task 1: Replace the six region-flag and registry-host literals with ${REGION}** - `12d39b1` (docs)
2. **Task 2: Replace both JDBC instance literals with ${SQL_INSTANCE_CONN} and fix C-1's quoting** - `ab86716` (docs)

## Deviations from Plan

None — plan executed exactly as written, including the one quoting-scope adjustment: the plan's
`<action>` for Task 2 flagged that the inserted blockquote note must not contain the literal
substring `echo -n '<value>'` (it would double-count against the automated verification, which
expects that exact string to appear only once, in A-4's own template). The note was phrased as
`` `echo -n` template ... `<value>` placeholder `` instead of `` `echo -n '<value>'` `` to keep the
verification's intent (A-4's template line is the sole holder of that exact string) while still
naming both pieces. This is a wording choice within the plan's own instructions, not a functional
deviation — logged here per Rule 1 (fixing a verification-script/content collision the plan's prose
didn't anticipate) for traceability.

## Verification

All plan-specified checks run and passed after both tasks:

```
TASK1 OK
TASK2 OK
```

Combined plan-level gate (post Task 2):
- `grep -cF 'us-central1' docs/CLOUD-RUN-SETUP.md` → 9 (expected 9)
- `grep -cE -- '--region[= ]us-central1'` → 1 (expected 1, the out-of-scope troubleshooting row)
- `grep -cF 'cloudSqlInstance=<your-project-id>'` → 0 (expected 0)
- `grep -cF -- '--region="${REGION}"'` → 4 (expected 4)
- `grep -cF -- '--region "${REGION}"'` → 2 (expected 2)
- `grep -cF '"${REGION}-docker.pkg.dev"'` → 1 (expected 1)
- `grep -cF 'cloudSqlInstance=${SQL_INSTANCE_CONN}'` → 2 (expected 2)
- C-1 expansion proof: extracting the double-quoted `echo -n "jdbc:postgresql…"` line and running it
  with `SQL_INSTANCE_CONN` set produces a URL containing the resolved value, not the literal
  `${SQL_INSTANCE_CONN}` — passes (fails red against the pre-edit file, so this is genuine evidence).
- `bash scripts/__tests__/identity-scrub.test.sh` → **45 passed, 0 failed** (unchanged from baseline).
- `git diff --name-only` → exactly `docs/CLOUD-RUN-SETUP.md` (blast radius confirmed).

No frontend or backend suite required — this change touches neither `frontend/` nor `backend/`, so
CLAUDE.md's frontend test gate does not apply.

## Known Stubs

None.

## Threat Flags

None — documentation-only readability change; no new network endpoints, auth paths, file access
patterns, or schema changes introduced.

## Self-Check: PASSED

- `docs/CLOUD-RUN-SETUP.md` — FOUND (modified, present on disk).
- Commit `12d39b1` — FOUND in `git log --oneline --all`.
- Commit `ab86716` — FOUND in `git log --oneline --all`.
