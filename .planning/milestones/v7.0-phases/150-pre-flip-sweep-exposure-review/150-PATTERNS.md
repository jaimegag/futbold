# Phase 150: Pre-Flip Sweep & Exposure Review - Pattern Map

**Mapped:** 2026-12-18
**Files analyzed:** 10 (created or modified)
**Analogs found:** 9 / 10

Privacy: `local/` files were read for structure only. No name, identity value, SHA, project id or email is copied here.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `local/150-sweep.py` (new, untracked) | utility (CLI script) | batch / request-response | `local/136-probe.py` (untracked, do not edit) | exact (D-01 says copy `probe()` and the classification verbatim) |
| `local/150/sweep-raw.tsv`, `local/150/sweep-summary.txt` (outputs) | output files | file-I/O | `local/136/probe-raw.tsv`, `local/136/probe-summary.txt` | exact |
| `.planning/phases/150-*/150-SWEEP.md` (new, tracked record) | doc | counts-only record | `136-MEASUREMENT.md` § "GitHub-side exposure (OPS-28)" | exact |
| `.planning/phases/150-*/150-EXPOSURE-REVIEW.md` (new, tracked record) | doc | counts-only record | `136-MEASUREMENT.md` (format), `129-SEED-001-ASSESSMENT.md` (categories) | role-match |
| `.planning/milestones/seeds/SEED-001-gcp-identity-history-scrub.md` (modify: add precondition 7) | doc | append dated record | its own "Precondition record, 2026-11-03" block, lines 46-99 | exact |
| `.github/workflows/ci-cloudrun.yml` (modify: `vars.VITE_*` to `secrets.`) | config | CI | same file, the `secrets.GCP_*` lines beside the `vars.` lines | exact |
| `docs/CLOUD-RUN-SETUP.md` (modify) | doc | prose | same file, its existing `gh secret set` steps for `GCP_*` | role-match |
| `docs/RAILWAY-TEARDOWN.md` (modify, line 21 area) | doc | prose | same file | exact |
| `docs/RAILWAY-SETUP.md` (modify only if it says "variable" for `VITE_*`) | doc | prose | same file | role-match |
| `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md` (D-05 prose fix) | doc | prose | none needed | n/a |
| `scripts/__tests__/doc-links.test.sh` (modify only if a PUB-03 untrack moves a cited path) | test | script | the `ALLOW_ABSENT` array, lines 121-128 | exact |
| PUB-03 scan scripts and pattern lists (`local/`) | utility | batch | `local/134-measure.py` (not read, only named by CONTEXT) | no analog read |

## Pattern Assignments

### `local/150-sweep.py` (utility, batch request-response)

**Analog:** `local/136-probe.py` (165 lines). Copy these parts verbatim, as D-01 requires.

**Imports and path constants** (lines 8-19): `os, random, re, subprocess, sys, time`. `ROOT` is two `dirname` calls up from `__file__`, `L = ROOT/local`, `OUT = L/136`, `DELAY = 0.15` as the polite gap between requests. For 150, set `OUT = L/150` and drop `random`. Never write to `local/136/`.

**Setup-error exit** (lines 22-24):
```python
def die(msg):
    print("PROBE: setup error (%s)" % msg)
    sys.exit(2)
```

**probe() and classification, copy exactly** (lines 40-49):
```python
def probe(slug, sha):
    r = subprocess.run(
        ["gh", "api", "repos/%s/commits/%s" % (slug, sha), "--silent"],
        capture_output=True, text=True)
    if r.returncode == 0:
        return "200"
    m = re.search(r"HTTP (\d{3})", r.stderr)
    if m and m.group(1) in ("404", "422"):
        return m.group(1)
    return "err"
```

**Slug derivation** (lines 54-58): reads the origin URL from a file and strips the `https://github.com/`, `git@github.com:` and `ssh://git@github.com/` prefixes and the `.git` suffix. It dies if the result has no `/`. The 136 script reads `local/135/origin-url.txt`. Check that this file survived Phase 136's cleanup. If not, derive the slug from `git remote get-url origin`.

**Controls before any count** (lines 61-65):
```python
c1 = probe(slug, head)       # pushed head must be "200"
c2 = probe(slug, "f" * 40)   # all-f id must be 404 or 422
if c1 != "200" or c2 not in ("404", "422"):
    die("controls")
```
`head` comes from `local/136/pushed-head.txt` (read only) or the current `origin/main` (CONTEXT, Claude's discretion). Re-run both controls before the `err` second pass (D-03).

**Input parsing** (lines 68-74): the map file has a header row. Each remaining row is `old new`. Keep the old id when `a != b`. For 150 this is the only input (about 3,600 ids). Add before this step a sha256 check of `local/136-commit-map` against `local/136/commit-map.sha256`. Use `hashlib`, and `die("map checksum")` on a mismatch. The checksum file's format was not read. Open it in the plan to see whether it holds a bare digest or `digest  name`.

**Probe loop and raw rows** (lines 132-138): one row per id, flushed to `sweep-raw.tsv`, then `time.sleep(DELAY)`. Drop the category and remote columns, so the row is `id<TAB>status`.

**Tally** (lines 140-144):
```python
def tally(items):
    ok = sum(1 for s, st in items if st == "200")
    gone = sum(1 for s, st in items if st in ("404", "422"))
    err = sum(1 for s, st in items if st == "err")
    return ok, gone, err
```

**Summary line.** D-02 changes the 136 output format from `PROBE: sampled=... on_remote=...` to `SWEEP: probed=N ok200=N gone=N errors=N controls=ok`. The `PROBE-CAT`, `PROBE-REMOTE` and `PROBE-NAMES` lines are dropped. Write the lines to `sweep-summary.txt` and stdout. Exit 0 only when `ok200 == 0 and errors == 0`. Pick a distinct non-zero exit for a 200 (hard stop) or leftover errors. Keep exit 2 for setup errors.

**Not to copy:** the backup and `git rev-list` logic (lines 54, 76-117), the `134-names.tsv` pickaxe, `--all` and seed sampling. They depend on the deleted backup.

---

### `150-SWEEP.md` and `150-EXPOSURE-REVIEW.md` (tracked records, counts only)

**Analog:** `.planning/milestones/v6.2-phases/136-publish-cleanup-done-docs/136-MEASUREMENT.md` lines 132-178.

Format to copy:
- A "Probe output (`python3 -I local/...py`, untracked; summary in `local/.../...txt`), copied verbatim. Counts only; the per-commit rows stay in untracked `...raw.tsv`." sentence, followed by a fenced `text` block holding the verbatim summary lines.
- A "Controls, run before any count" bullet saying the pushed head read 200 and the all-`f` id read 404/422, and that the counts sum to the total.
- A "Reading" bullet.
- 150 additions required by the decisions: say the category and `PROBE-REMOTE` split was dropped and why (D-02); record both passes' count lines if a second `err` pass ran (D-03); say that PUB-03 fixes apply to HEAD only and history keeps the content (D-06, Specifics).

For the exposure review, each category from D-14 (1 to 4) gets file count, hit count, the operator's disposition (keep/fix/untrack) and any named exceptions. No values, no examples with real text.

---

### `SEED-001-gcp-identity-history-scrub.md` (precondition 7 entry)

**Analog:** the same file, lines 46-75, the "Precondition record, 2026-11-03, HEAD `cda22c36`" block.

Shape to copy:
- A heading `## Precondition record — <date>, HEAD \`<short sha>\`` plus the line "Run read-only from the interactive session; labels and counts only, values stayed in `local/`."
- A numbered list 1-5, each starting `**PASS — <label>.**` and ending with counts. Existing wording: precondition 2 is "trivy ... `--scanners secret` over HEAD and over all N blobs reachable from every ref: 0 findings"; 3 is the WIF `attributeCondition` and the 0 user-managed keys per service account; 4 is `authorizedNetworks: null`; 5 is 0 issues/PRs/releases plus the Actions run counts.
- 1 now also records the D-08 measurement: 0 in all 42 SCOPE rows, from `python3 -I local/134-measure.py --summary --format tsv --list-dir local/135-measure-cfg --values local/135-values-ten.txt --scope objects` (command from CLAUDE.md).
- 5 gains the D-10/D-12 numbers: workflow runs before and after deletion, plus issues, PRs and releases from `gh`.
- Add the heading text "precondition 7" so the seed's line 42 ("record them before flipping visibility (precondition 7)") points at it.

---

### `.github/workflows/ci-cloudrun.yml` (D-11)

**Analog:** the same file. The `secrets.GCP_*` check lines already show the target shape.

Seven `vars.VITE_*` references, from `grep -n`:
- line 169: `VITE_API_URL: ${{ vars.VITE_API_URL }}` (job env)
- lines 185-187: `CHECK_VITE_API_URL`, `CHECK_VITE_TEAM_NAME`, `CHECK_VITE_TEAM_LOGO_URL`
- lines 239-241: `--build-arg VITE_TEAM_NAME`, `VITE_TEAM_LOGO_URL`, `VITE_CARD_TEMPLATE_URL`

Change `vars.` to `secrets.` in each. Also change the three message labels in the presence check (lines 199-201), for example `missing+=("VITE_API_URL (variable)")` becomes `(secret)`. The existing secret entries (lines 190-194) already use the `(secret)` label. The header line 203 already says "(secrets/variables)", so it needs no edit. `ci-railway.yml` has no `VITE_` match and stays unchanged.

Prove it with one dispatched `Cloud Run CI/CD` run after pushing (workflow_dispatch runs the remote file). Run the doc-link gate and the workflow guard `scripts/__tests__/failsafe-binding.test.sh` afterward, since it parses this workflow. That guard pins the deploy `needs`, the maven step and env nodes, not the `VITE_*` lines, but it should be run to confirm.

---

### `docs/CLOUD-RUN-SETUP.md`, `docs/RAILWAY-TEARDOWN.md` (D-11 docs)

**Analog:** the same files.
- `docs/CLOUD-RUN-SETUP.md`: lines 376, 393-395 use `gh variable set VITE_*`, to become `gh secret set` (same flags, `--body` works for secrets). Line 402 says "the `VITE_API_URL` repository variable". Line 428 says "under the **Variables** tab". Line 441 says "repository **Variables** set in A-8". Reword each to secrets. Copy the nearby GCP secret-setting step's wording.
- `docs/RAILWAY-TEARDOWN.md` line 21: `u="$(gh variable get VITE_API_URL)"`. `gh secret get` does not exist, because secret values cannot be read back. This line needs a different approach, such as taking the URL from the operator's own notes or from `gcloud run services describe`. This is a real design point for the planner, not a find-and-replace.
- `docs/RAILWAY-SETUP.md`: grep found no `VITE_*` plus "variable" hit. Re-check before editing and leave it alone if nothing says so.

Keep placeholder project ids and document prerequisites with CLI and browser steps (memory: docs portability).

---

### `scripts/__tests__/doc-links.test.sh` (D-18, conditional)

**Analog:** lines 121-128 (`ALLOW_ABSENT`) and 134-141 (`SCAN_FILES`: `CLAUDE.md`, `README.md`, `ROADMAP.md`, `STATE.md`, `docs/*.md`, pending todos, seeds, quick).

Pattern: when an untrack disposition removes a path that a live doc cites, either repoint the citation or add the path to `ALLOW_ABSENT` first, in the same commit. Its comment says deleting a cited path reds both deploys. Final check is a clean-checkout worktree run (`git worktree add --detach "$(mktemp -d)/check" HEAD`), never the working tree.

---

## Shared Patterns

### Counts-only records
**Source:** `136-MEASUREMENT.md` lines 136-148. **Apply to:** every tracked 150 record and the SEED-001 entry. Copy summary lines verbatim, leave rows, values, names and SHAs in `local/`.

### Irreversible steps need explicit approval
**Source:** Phase 136 D-06 pattern. **Apply to:** `gh run delete` (D-10) and the proof dispatch (D-11). Record the run count before and after.

### Tracked-source gate
All analogs named above were checked for kind. Tracked: the workflow, docs, test script, seed and MEASUREMENT. Untracked by design: `local/*`. That is intended, since those files never enter a plan's tracked change set. The seed path above is the archived `.planning/milestones/seeds/` location, which is tracked.

## No Analog Found

| File | Role | Reason |
|---|---|---|
| D-14 scan patterns and value lists (`local/`) | utility | Their mechanics are the planner's choice. `local/134-measure.py` is the nearest related tool, but I did not read it. The scan must put patterns only in untracked `local/`. |
| `gh run delete` loop | one-off command | No existing script. Use `gh run list --json databaseId` then `gh run delete`, with approval. |

## Metadata

**Analog search scope:** `local/136-probe.py`, `136-MEASUREMENT.md`, SEED-001, `ci-cloudrun.yml`, `ci-railway.yml`, `docs/*SETUP*`, `docs/RAILWAY-TEARDOWN.md`, `doc-links.test.sh`.
**Files scanned:** 8
**Pattern extraction date:** 2026-12-18
