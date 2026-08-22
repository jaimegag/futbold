# Phase 80: CI Test Coverage & Documentation - Pattern Map

**Mapped:** 2026-08-09
**Files analyzed:** 8 (2 created, 6 modified)
**Analogs found:** 8 / 8

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `scripts/__tests__/ci-wiring.test.sh` (new) | test (bash guard suite, DB-free) | file-I/O / static assertion | `scripts/__tests__/identity-scrub.test.sh` (skeleton) + `db-migration.integration.test.sh:83-155` (the assertion blocks being moved) | exact |
| `scripts/__tests__/README.md` (new) | documentation | reference | `docs/DB-MIGRATION.md` § Test Coverage (lines 248-289) | role-match |
| `.github/workflows/ci-cloudrun.yml` (mod) | config (CI workflow) | batch | its own `test-scripts` job, lines 47-60 | exact (self-pattern) |
| `.github/workflows/ci-railway.yml` (mod) | config (CI workflow) | batch | `ci-cloudrun.yml` `test-scripts` job (byte-identical today) | exact |
| `scripts/__tests__/db-migration.integration.test.sh` (mod) | test (integration) | file-I/O + container | itself — GAP-1 block, lines 129-141, is the shape of the new D-06 sibling assertion | exact |
| `scripts/__tests__/csv-cleanup.test.sh` (mod) | test (DB-free) | file-I/O | `scripts/__tests__/seed-demo.test.sh` (already-retrofitted DB-free suite) | exact |
| `scripts/__tests__/db-import-local.test.sh` (mod) | test (DB-free) | file-I/O | `scripts/__tests__/seed-demo.test.sh` | exact |
| `scripts/__tests__/_helpers.sh` (mod) | utility (shared library) | n/a | itself — header comment lines 1-12 | exact |
| `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md` (mod) | documentation | n/a | n/a — prose edits, no code analog | n/a |

---

## CRITICAL FINDING 1 — `_helpers.sh` retrofit is a pure deletion (D-09)

Verified mechanically (function bodies extracted by regex from each file and compared
byte-for-byte against `_helpers.sh`):

| Suite | Local helper | vs `_helpers.sh` |
|---|---|---|
| `csv-cleanup.test.sh` | `assert_eq` (L15) | **identical** |
| `csv-cleanup.test.sh` | `assert_contains` (L28) | **identical** |
| `csv-cleanup.test.sh` | `assert_file_exists` (L41) | **identical** |
| `csv-cleanup.test.sh` | `assert_file_absent` (L52) | **identical** |
| `csv-cleanup.test.sh` | `assert_exit_code` (L63) | **identical** |
| `db-import-local.test.sh` | `assert_exit_code` (L14) | **identical** |
| `db-import-local.test.sh` | `assert_grep` (L31) | **identical** |

**No divergence found in any of the seven local definitions.** All seven bodies —
including every `echo` failure-message string, the `printf '%q'` formatting, and the
`PASS_COUNT`/`FAIL_COUNT` increments — match their `_helpers.sh` counterparts character
for character. D-09's escalation path (divergence → decision) therefore does **not**
trigger. The retrofit is a literal deletion of lines and an inserted `source`.

**Two non-helper details the retrofit must also handle** (these are the only behavioral
risks left, and both are outside the assert bodies):

1. Both suites declare `PASS_COUNT=0` / `FAIL_COUNT=0` locally
   (`csv-cleanup.test.sh:12-13`, `db-import-local.test.sh:11-12`). `_helpers.sh:14-15`
   owns those. Deleting the local pair is required (leaving them is harmless but
   redundant; the `source` must come **before** any assertion runs).
2. **Neither suite calls `print_results`.** Both hand-roll the footer:
   `echo "Results: ${PASS_COUNT} passed, ${FAIL_COUNT} failed"`
   (`csv-cleanup.test.sh:~299`, `db-import-local.test.sh:103`). That literal is
   byte-identical to `print_results`' output (`_helpers.sh:120`), so switching to
   `print_results` preserves the golden output — but the surrounding separator lines
   differ per suite (`csv-cleanup` uses a 48-char `====` rule, `db-import-local` a
   51-char one), so **do not** normalize the separators or the byte-identical capture
   in D-09 will fail. Safest minimal change: leave the footer lines exactly as they are.

---

## CRITICAL FINDING 2 — Per-suite prerequisites and skip behavior (input for the DOC-13 README)

| Suite | Prerequisites | Behavior when prerequisite absent | Assertions |
|---|---|---|---|
| `confirm-target.test.sh` | none — bash only. No `psql`, no `cloud-sql-proxy`, deliberately *not* stubbed on PATH | n/a — always runs | 77 → 124 (doc says 107 in `docs/DB-MIGRATION.md`; **counts disagree across sources — planner should re-count, not copy**) |
| `db-migration.integration.test.sh` | **`psql` + `pg_dump` on PATH** (preflight 1, L50-56); **Docker daemon** (preflight 2, L60-67); **host port 55432 free** (preflight 3, L73-81) | psql/pg_dump missing → **hard error, `exit 1` always** (never skips). Docker missing → `SKIPPED: …` to stderr + `exit 0` locally, but `exit 1` when `CI=true`. Port busy → **hard `exit 1` always** (refuses to proceed because a later `TRUNCATE` targets 127.0.0.1:55432) | 70 |
| `seed-demo.test.sh` | none — DB-free by design (guard rejection happens by string inspection before any `psql`). **But** it reads `README.md` and asserts `docs/images/*.png` referenced there exist on disk | n/a — always runs; a missing image asset is a counted FAIL, not a skip | 48 |
| `csv-cleanup.test.sh` | none — bash only; uses committed fixtures `csv-cleanup-dirty.csv` / `csv-cleanup-dirty_clean.csv` in the same dir | n/a — always runs | 13 |
| `db-import-local.test.sh` | none — every case exits on a guard before any DB connection; sets a dummy `LOCAL_DATABASE_URL` so the file guard trips rather than a connection error | n/a — always runs | 4 |
| `deploy-cloudrun-resolution.test.sh` | none — **no Docker, no network, no `gcloud` binary**; `gcloud` and `docker` are replaced with capture-only stubs prepended to `PATH` | n/a — always runs | 39 |
| `identity-scrub.test.sh` | none — pure regex over committed files | n/a — always runs | 45 |

**Only `db-migration.integration.test.sh` has any skip path at all.** The README's
"local-skip vs `CI=true` hard-fail" section is therefore a one-row story with six
"always runs" rows — say that explicitly rather than implying every suite has a skip mode.

Memory caveat worth repeating in the README (from CLAUDE.md / project memory): a **hung**
Docker daemon and an **absent** one both fail `docker info`, so both print `SKIPPED` and
exit 0 locally — a green local run does not prove the CI leg ran.

---

## Pattern Assignments

### `scripts/__tests__/ci-wiring.test.sh` (test, static assertion, DB-free) — NEW

**Analogs:** `scripts/__tests__/identity-scrub.test.sh` (skeleton) +
`scripts/__tests__/db-migration.integration.test.sh:83-155` (content being moved).

**Skeleton — header + path derivation + source** (copy from `identity-scrub.test.sh:1-2, 54-57`):
```bash
#!/usr/bin/env bash
set -euo pipefail

# ci-wiring.test.sh — <purpose paragraph, in the long-form explanatory style every
# suite in this directory uses: WHY this suite exists, what it deliberately does NOT
# cover, and which decision id it implements>

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"
```

**Workflow-path constants** (copy from `db-migration.integration.test.sh:88-89`):
```bash
readonly CI_RAILWAY="${REPO_ROOT}/.github/workflows/ci-railway.yml"
readonly CI_CLOUDRUN="${REPO_ROOT}/.github/workflows/ci-cloudrun.yml"
```

**`assert_grep_regex` — moves verbatim** from `db-migration.integration.test.sh:91-106`
(D-05). Keep the explanatory comment; it is the rationale for regex-over-fixed-string:
```bash
# assert_grep_regex label pattern file — like assert_grep but for an
# extended-regex pattern. Needed to prove a `needs:` array *includes*
# `test-scripts` regardless of exact array formatting/whitespace/ordering of
# the other entries — a literal fixed-string match (assert_grep) would be
# brittle against reasonable reformatting of the same array.
assert_grep_regex() {
  local label="$1" pattern="$2" file="$3"
  if grep -Eq "${pattern}" "${file}"; then
    echo "  PASS: ${label}"
    PASS_COUNT=$((PASS_COUNT + 1))
  else
    echo "  FAIL: ${label}"
    echo "        regex not found: ${pattern}"
    FAIL_COUNT=$((FAIL_COUNT + 1))
  fi
}
```
Discretion per CONTEXT: it may instead be promoted into `_helpers.sh`. If promoted,
place it directly after `assert_grep` (`_helpers.sh:92`) so the fixed-string/regex
pair reads together.

**Static wiring block — moves verbatim** from `db-migration.integration.test.sh:108-127`
(the `[D-08]` block). Note the existing label convention: a bracketed decision id
prefixes every label. New assertions in this phase should use `[D-07]` / `[D-11]`
rather than re-using `[D-08]`:
```bash
echo ""
echo "[D-08] CI wiring: asserting test-scripts is a real, re-checked gate in both workflows..."
assert_file_exists "[D-08] .github/workflows/ci-railway.yml exists" "${CI_RAILWAY}"
assert_file_exists "[D-08] .github/workflows/ci-cloudrun.yml exists" "${CI_CLOUDRUN}"

assert_grep "[D-08] ci-railway.yml declares a test-scripts job" "test-scripts:" "${CI_RAILWAY}"
assert_grep "[D-08] ci-railway.yml test-scripts job checks psql --version" "psql --version" "${CI_RAILWAY}"
assert_grep "[D-08] ci-railway.yml test-scripts job checks pg_dump --version" "pg_dump --version" "${CI_RAILWAY}"
assert_grep "[D-08] ci-railway.yml test-scripts job invokes the integration test" \
  "bash scripts/__tests__/db-migration.integration.test.sh" "${CI_RAILWAY}"
assert_grep_regex "[D-08] ci-railway.yml deploy job's needs includes test-scripts" \
  'needs:[^]]*test-scripts' "${CI_RAILWAY}"
```
(…and the mirrored five for `${CI_CLOUDRUN}`.)

**GAP-1 sibling-assertion block — moves verbatim** from `db-migration.integration.test.sh:129-141`.
The comment above it is the canonical statement of the anti-circularity rule D-06 reuses;
copy the reasoning, not just the code:
```bash
# This assertion deliberately lives HERE (not inside confirm-target.test.sh itself):
# a suite asserting its own CI presence is circular — if the CI step invoking it
# is deleted, its self-assertion never runs either. Living in this sibling suite
# means deleting the confirm-target CI step causes THIS suite to fail loudly.
assert_grep "[D-08] ci-railway.yml test-scripts job invokes the confirm-target guard test" \
  "bash scripts/__tests__/confirm-target.test.sh" "${CI_RAILWAY}"
assert_grep "[D-08] ci-cloudrun.yml test-scripts job invokes the confirm-target guard test" \
  "bash scripts/__tests__/confirm-target.test.sh" "${CI_CLOUDRUN}"
```

**GAP-2 set-equality — the pattern the D-07(1) enumeration replaces/strengthens**
(`db-migration.integration.test.sh:143-155`). The extraction regex here is the exact
one to reuse for the on-disk enumeration, because it is what defines "invocation line":
```bash
railway_test_invocations="$(grep -oE 'bash scripts/__tests__/[A-Za-z0-9._-]+\.test\.sh' "${CI_RAILWAY}" | sort -u)"
cloudrun_test_invocations="$(grep -oE 'bash scripts/__tests__/[A-Za-z0-9._-]+\.test\.sh' "${CI_CLOUDRUN}" | sort -u)"
assert_eq "[D-08] ci-railway.yml and ci-cloudrun.yml invoke the same set of scripts/__tests__/*.test.sh suites" \
  "${cloudrun_test_invocations}" "${railway_test_invocations}"
```
D-07(1) generalizes this from *set equality between the two workflows* to *set equality
between the on-disk `*.test.sh` listing and each workflow's invocation set*. Keeping
GAP-2 alongside is cheap and still catches ordering-independent parity.

**Directory-walk loop pattern for D-07(2)/(3) and D-11** — closest in-repo analog is
`seed-demo.test.sh`'s broken-README-reference loop (its GAP-3 block, near the tail),
which accumulates a counter and asserts it is `"0"` rather than emitting one FAIL per
item. Copy this shape when a variable number of files is walked:
```bash
BROKEN_REFS=0
while IFS= read -r ref; do
  [[ -z "${ref}" ]] && continue
  if [[ ! -f "${REPO_ROOT}/${ref}" ]]; then
    echo "  Broken reference found: ${ref}"
    BROKEN_REFS=$((BROKEN_REFS + 1))
  fi
done <<< "${README_IMAGE_REFS}"
assert_eq "no README docs/images/*.png reference is broken (file missing on disk)" "0" "${BROKEN_REFS}"
```
Note the two properties worth preserving: the offending item is `echo`ed as it is found
(so the CI log names it), and the aggregate is a single `assert_eq` against `"0"` (so
the assertion count stays stable as suites are added — important because the README and
the roadmap quote assertion counts).

For D-07(3), mode checking has no existing analog in this repo; `stat` is platform-divergent
(`stat -f '%Lp'` on macOS vs `stat -c '%a'` on Linux) and these suites must run on both.
Prefer bash test operators, which are portable:
```bash
[[ -x "${f}" ]]   # D-07(2): every *.test.sh must be executable
[[ ! -x "${SCRIPT_DIR}/_helpers.sh" ]]   # D-07(3): _helpers.sh must NOT be executable
```

**Footer / exit convention** — identical across all seven suites; copy exactly
(`identity-scrub.test.sh` tail, `seed-demo.test.sh` tail, `confirm-target.test.sh` tail,
`deploy-cloudrun-resolution.test.sh` tail are byte-identical here):
```bash
echo ""
echo "==================================================="
print_results
echo ""

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
```
(`db-migration.integration.test.sh` differs slightly — bare `print_results` with no
separator lines. Follow the four-suite majority form above for the new file.)

**Env-hygiene block** — present in `db-migration.integration.test.sh:40-45` and
`seed-demo.test.sh:29-30`. **Not needed** for `ci-wiring.test.sh`: it invokes no
subject script and touches no database. Omitting it is correct; say so in a comment
so a reader does not read the omission as an oversight.

---

### `scripts/__tests__/README.md` (documentation) — NEW

**Analog:** `docs/DB-MIGRATION.md` § Test Coverage, lines 248-289.

That section's structure is the house style for describing test coverage, and it is
organized by *evidence class*, not by file:

```markdown
## Test Coverage

**Directly exercised**

1. `scripts/db-export-railway.sh`, … are directly exercised end-to-end by
   `scripts/__tests__/db-migration.integration.test.sh`, which runs these real,
   unmodified scripts against a throwaway `postgres:16` container on port 55432 —
   never a real dev or prod database. That test asserts: …
2. `scripts/lib/confirm-target.sh`'s shared URL decomposition … — **107 assertions**,
   DB-free, with no stubbed `cloud-sql-proxy` or `psql` on `PATH`. … It runs in the
   `test-scripts` job of both `.github/workflows/ci-cloudrun.yml` and
   `.github/workflows/ci-railway.yml`.

**Covered indirectly**

…

**Manually verified only**

The `cloud-sql-proxy` lifecycle — proxy startup, `127.0.0.1` binding, ADC
authentication, and teardown — …
```

Conventions to carry into the new README:
- Bold-label evidence classes (`**Directly exercised**` / `**Covered indirectly**` /
  `**Manually verified only**`) — the new README's per-suite rows should state which
  class each suite provides.
- Assertion counts written in **bold** (`**107 assertions**`).
- Always name the CI home explicitly as "the `test-scripts` job of both
  `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml`" — this
  exact phrasing recurs in CLAUDE.md too.
- State the *negative* (what is deliberately not covered) inline, not in a footnote.

Per D-10, `docs/DB-MIGRATION.md` § Test Coverage gets a **pointer** to the new README;
its migration-specific prose — especially the `cloud-sql-proxy` manual-only caveat at
lines 285-289 — **stays in place**.

**Content checklist per suite** (DOC-13): coverage, how to run
(`bash scripts/__tests__/<name>.test.sh`), prerequisites, local-skip vs `CI=true`
hard-fail. All four are supplied per suite by the CRITICAL FINDING 2 table above.

**Staleness guard (D-11):** every `*.test.sh` filename must appear literally in this
README, asserted by `ci-wiring.test.sh`. Practical consequence for the writer: write
filenames as plain literals (backticked is fine — the assertion should grep the bare
filename, which backticks do not break). Avoid line-wrapping a filename.

---

### `.github/workflows/ci-cloudrun.yml` and `.github/workflows/ci-railway.yml` (config) — MODIFIED

**Analog:** each file's own `test-scripts` job, lines 47-60. The two are **byte-identical**
in this job today — keep them so.

Current state (identical in both files):
```yaml
  test-scripts:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v5
      - name: Verify psql and pg_dump are on PATH
        run: |
          psql --version
          pg_dump --version
      - name: Run confirm-target guard tests
        run: bash scripts/__tests__/confirm-target.test.sh
      - name: Run DB-migration integration test
        run: bash scripts/__tests__/db-migration.integration.test.sh
```

**The step pattern to replicate five more times** (D-03) is exactly:
```yaml
      - name: Run <human-readable suite description> tests
        run: bash scripts/__tests__/<name>.test.sh
```
Two-space list indent under `steps:`, `name` then `run`, single-line `run` (the
existing `psql --version` step is the only block-scalar `run:` in this job).

**Ordering (D-04):** DB-free suites first, `db-migration.integration.test.sh` last. So the
`Run DB-migration integration test` step **moves to the bottom** of the job; the
`Verify psql and pg_dump are on PATH` step should stay first (it is a cheap PATH check
and `db-migration.integration.test.sh`'s own preflight 1 hard-errors without it, so
failing early there is still the better signal — and the `[D-08]` assertions grep for
`psql --version` / `pg_dump --version` in each file regardless of position).

**Step-name parity (D-07(4)):** whatever `name:` is chosen for a suite must be
character-identical in both files. The existing two names — `Run confirm-target guard
tests`, `Run DB-migration integration test` — already satisfy this and are the naming
precedent (imperative `Run …`, no trailing punctuation, mixed on whether "tests" is
appended — the new assertion will freeze whatever is chosen, so pick deliberately).

**`deploy.needs` (unchanged, line 64 in both):**
```yaml
    needs: [test-backend, test-frontend, test-scripts]
```
This is what `assert_grep_regex … 'needs:[^]]*test-scripts'` matches. Do not reformat
it to a block sequence without checking that regex still matches (it would not — the
`[^]]*` class depends on the flow-sequence form).

**D-13 preflight (folded ops todo)** — the attachment point is
`ci-cloudrun.yml` lines ~81-116, the `Verify required repository configuration` step.
Its shape:
```yaml
      - name: Verify required repository configuration
        env:
          CHECK_VITE_API_URL: ${{ vars.VITE_API_URL }}
          … (12 CHECK_* entries total)
        run: |
          missing=()
          [ -z "${CHECK_VITE_API_URL}" ] && missing+=("VITE_API_URL (variable)")
          …
          if [ "${#missing[@]}" -gt 0 ]; then
            echo "Missing required repository configuration (secrets/variables):"
            printf '  - %s\n' "${missing[@]}"
            exit 1
          fi
          echo "All required repository configuration present."
```
Key ordering fact the planner needs (CONTEXT flags this as unresolved): this step is
step 2 of the `deploy` job, and it runs **before** `Authenticate to GCP` (line 118) and
`Set up Cloud SDK` (line 124). A `gcloud run services describe`-style domain lookup
therefore **cannot** live in this step — no credentials exist yet. The first legal
position for a `gcloud` lookup is immediately after `Set up Cloud SDK` (line 125) and
before `Configure Docker for Artifact Registry` (line 127), which is still before every
`docker build` (first build is line 130). That is the natural home for a **second
fail-closed gate**, preserving "fail before any build" without weakening the existing
pre-auth gate. Copy the `missing=()` / `printf '  - %s\n'` / `exit 1` idiom above for
the new gate so both gates read the same.

**Binding constraints that must survive any edit to this file** (verified present today):
`--port=80` on the frontend deploy (line ~183) and `--min-instances=1` on the backend
deploy (line ~170).

---

### `scripts/__tests__/db-migration.integration.test.sh` (test) — MODIFIED

**Deletions:** lines 83-155 in full — the `readonly CI_RAILWAY/CI_CLOUDRUN` constants,
the inline `assert_grep_regex` definition, the `[D-08]` block, the GAP-1 block, and the
GAP-2 set-equality block. All move to `ci-wiring.test.sh` (D-05).

**Addition — the D-06 sibling assertion.** Pattern it directly on the GAP-1 block it
replaces (same comment-then-two-asserts shape), placed where the deleted block was:
```bash
# Anti-circularity (D-06): ci-wiring.test.sh cannot assert its own CI presence —
# deleting its CI step would silence the self-assertion too. Asserting it from this
# sibling suite means deleting the ci-wiring step makes THIS suite fail loudly.
assert_grep "[D-06] ci-railway.yml test-scripts job invokes the CI-wiring test" \
  "bash scripts/__tests__/ci-wiring.test.sh" "${REPO_ROOT}/.github/workflows/ci-railway.yml"
assert_grep "[D-06] ci-cloudrun.yml test-scripts job invokes the CI-wiring test" \
  "bash scripts/__tests__/ci-cloudrun.test.sh" "${REPO_ROOT}/.github/workflows/ci-cloudrun.yml"
```
⚠️ Note the deliberate typo in the second line above is **not** intended — the planner
must use `bash scripts/__tests__/ci-wiring.test.sh` as the needle in **both** asserts.
Flagging it here because this exact copy-paste slip (needle vs file mismatch) is the
failure mode a two-line mirrored assertion invites.

**Placement caveat that motivated D-05:** these two asserts land *after* the Docker
preflight at lines 60-67, which `exit 0`s locally without Docker. So the D-06 assertion
is CI-effective but locally skippable — that is acceptable (it is the anti-circularity
backstop, not the primary gate) and should be stated in a comment so nobody later
"fixes" it by moving it above the preflight, which would re-create the very structure
D-05 is dismantling.

**Assertion count impact:** the file drops 13 assertions (2 `assert_file_exists`,
8 `assert_grep`, 2 `assert_grep_regex`, 1 `assert_eq`) and gains 2 → net **70 → 59**.
Any doc quoting "70 assertions" for this suite must be updated in the same change.

**D-08 (phase decision):** the sha256 byte-pin
`504216b0a665c2b0503a01d490d09cf78d4704eec3db12ec3cc03c8d27b531d1` from Phase 78/79
**expires here** and is not re-pinned. Record it in the plan so a verifier does not
flag the hash change.

**Local helpers that stay** in this file (unaffected by the move):
`assert_ephemeral_target` (L265), `assert_not_grep` (L328), `assert_nonzero_exit` (L343).

---

### `scripts/__tests__/csv-cleanup.test.sh` and `scripts/__tests__/db-import-local.test.sh` (test) — MODIFIED

**Analog:** `scripts/__tests__/seed-demo.test.sh:21-27` — the canonical already-retrofitted
DB-free suite header:
```bash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
SUBJECT="${REPO_ROOT}/scripts/seed-demo.sh"

source "${SCRIPT_DIR}/_helpers.sh"
```

Both subjects already have identical `SCRIPT_DIR`/`REPO_ROOT`/`SUBJECT` lines
(`csv-cleanup.test.sh:4-8`, `db-import-local.test.sh:4-7`). The edit is therefore:

1. Insert `source "${SCRIPT_DIR}/_helpers.sh"` after the `SUBJECT=` line (blank line
   before it, matching `seed-demo.test.sh`).
2. Delete the `# ── Assertion helpers ──` banner, the local `PASS_COUNT=0`/`FAIL_COUNT=0`,
   and all local `assert_*` definitions —
   `csv-cleanup.test.sh:10-78` and `db-import-local.test.sh:9-41`.
3. Change nothing else. See CRITICAL FINDING 1 for the footer caveat.

**D-09 golden capture — exact commands** (the "prove behavior-preserving, don't assert it"
pattern Phase 79 used):
```bash
bash scripts/__tests__/csv-cleanup.test.sh      > <scratchpad>/csv-before.txt 2>&1
bash scripts/__tests__/db-import-local.test.sh  > <scratchpad>/dbil-before.txt 2>&1
# … make the edits …
diff <scratchpad>/csv-before.txt  <(bash scripts/__tests__/csv-cleanup.test.sh 2>&1)
diff <scratchpad>/dbil-before.txt <(bash scripts/__tests__/db-import-local.test.sh 2>&1)
```
Both diffs must be empty. Write captures to the session scratchpad, never the repo
(CLAUDE.md § "Temp / scratch files").

---

### `scripts/__tests__/_helpers.sh` (utility) — MODIFIED

Only the header comment changes. Lines 9-12 currently assert something this phase
makes false:
```bash
# Existing tests (db-import-local.test.sh, csv-cleanup.test.sh) are NOT
# retrofitted onto this library in this phase (D-11 discretion) — they keep
# their own copy-pasted helpers so D-12's "still passes" evidence stays
# trivially strong and this plan's blast radius stays to two new files.
```
Replace with a statement that **all** suites in `scripts/__tests__/` now source this
library, and preserve the two surviving factual claims from lines 2-7 (it is sourced
never executed; the sourcing test owns its own `set -euo pipefail`). Add the mode note
so the D-07(3) assertion has a documented rationale beside it: `_helpers.sh` is mode
`644` **by design** — it is sourced, never run, and must not be swept up by a bulk
`chmod +x`.

**Do not** `chmod +x` this file (D-12 constraint).

---

## Shared Patterns

### Suite skeleton (applies to `ci-wiring.test.sh`; already present in the two retrofit subjects)
**Source:** `scripts/__tests__/identity-scrub.test.sh:1-2, 54-57`; `seed-demo.test.sh:21-27`
```bash
#!/usr/bin/env bash
set -euo pipefail

# <name>.test.sh — <one-line purpose>
# <multi-paragraph rationale: why this suite exists, what it deliberately does NOT
#  cover and why, which decision ids it implements>

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"

source "${SCRIPT_DIR}/_helpers.sh"
```
The long explanatory header is not optional decoration in this repo — every suite has
one, and each states its own non-coverage explicitly (`identity-scrub.test.sh:41-52`
is the strongest example, spelling out the hostname gap and why it is deliberate).

### Footer + exit code
**Source:** identical tail in `seed-demo.test.sh`, `confirm-target.test.sh`,
`identity-scrub.test.sh`, `deploy-cloudrun-resolution.test.sh`
**Apply to:** `ci-wiring.test.sh`
```bash
echo ""
echo "==================================================="
print_results
echo ""

if [[ "${FAIL_COUNT}" -gt 0 ]]; then
  exit 1
else
  exit 0
fi
```

### Decision-id-prefixed assertion labels
**Source:** `db-migration.integration.test.sh:110-155` (`[D-08] …`),
`db-import-local.test.sh:86-98` (`[OPS-07] …`), `deploy-cloudrun-resolution.test.sh`
(`D-03 (b): …`)
**Apply to:** every new assertion in `ci-wiring.test.sh`
Every assertion label carries the decision or requirement id it enforces, so a CI
failure line points at the governing decision without a lookup. Use `[D-07]`, `[D-11]`,
`[D-06]` for this phase's new assertions; keep `[D-08]` on the moved blocks so their
provenance survives the move.

### Section-banner echo before each block
**Source:** `db-migration.integration.test.sh:108-109`, `db-import-local.test.sh:86-98`
```bash
echo ""
echo "[D-08] CI wiring: asserting test-scripts is a real, re-checked gate in both workflows..."
```

### Env hygiene before invoking a subject
**Source:** `db-migration.integration.test.sh:40-45`
**Apply to:** any suite that invokes a destructive subject — **not** `ci-wiring.test.sh`
```bash
unset RAILWAY_DATABASE_URL LOCAL_DATABASE_URL DATABASE_URL PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD PGSERVICE 2>/dev/null || true
```

### CI step pattern
**Source:** `.github/workflows/ci-cloudrun.yml:56-60` (identical in `ci-railway.yml`)
**Apply to:** both workflow files, five new steps each, byte-identical between files
```yaml
      - name: Run confirm-target guard tests
        run: bash scripts/__tests__/confirm-target.test.sh
```

### Fail-closed preflight gate (for D-13)
**Source:** `.github/workflows/ci-cloudrun.yml:81-116`
```yaml
        run: |
          missing=()
          [ -z "${CHECK_X}" ] && missing+=("X (variable)")
          if [ "${#missing[@]}" -gt 0 ]; then
            echo "Missing required repository configuration (secrets/variables):"
            printf '  - %s\n' "${missing[@]}"
            exit 1
          fi
          echo "All required repository configuration present."
```

---

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `scripts/__tests__/README.md` (structure) | documentation | reference | No per-directory contributor README exists anywhere in this repo. `docs/DB-MIGRATION.md` § Test Coverage supplies prose *style* and the evidence-class organization, but the per-suite table layout is new (and explicitly left to discretion by CONTEXT). |
| File-mode assertion (D-07(2)/(3)) | test | file-I/O | No suite currently asserts a file mode. `stat` flags differ between macOS and Linux; use bash `[[ -x ]]` / `[[ ! -x ]]`, which is portable and has no in-repo precedent to copy. |
| D-13 post-auth `gcloud` domain lookup | config (CI workflow) | request-response | No existing CI step performs a `gcloud` *read* for validation purposes — every current `gcloud` call is a mutation (`auth configure-docker`, `run deploy`). The `missing=()` idiom above supplies the fail-closed *shape*, but the lookup-and-compare body has no analog. CONTEXT explicitly leaves the ordering resolution open for planning. |

---

## Metadata

**Analog search scope:** `scripts/__tests__/`, `.github/workflows/`, `docs/DB-MIGRATION.md`
**Files scanned:** 12 (7 `*.test.sh`, `_helpers.sh`, 2 workflows, `docs/DB-MIGRATION.md`, `80-CONTEXT.md`)
**Helper-divergence check:** mechanical (regex-extracted function bodies compared byte-for-byte) — 7/7 identical
**Pattern extraction date:** 2026-08-09
