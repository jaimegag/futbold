---
phase: 132-pre-deploy-scan-gate-close-step
reviewed: 2026-10-29T20:30:51Z
depth: standard
files_reviewed: 8
files_reviewed_list:
  - .github/workflows/ci-cloudrun.yml
  - .github/workflows/ci-railway.yml
  - .trivyignore.yaml
  - CLAUDE.md
  - README.md
  - docs/RAILWAY-SETUP.md
  - scripts/__tests__/failsafe-binding.test.sh
  - scripts/security-scan.sh
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
status: issues_found
---

# Phase 132: Code Review Report

**Reviewed:** 2026-10-29T20:30:51Z
**Depth:** standard
**Files Reviewed:** 8
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

Scope was the diff `878acbe9..HEAD`. The main new file is `scripts/security-scan.sh`. The rest of the diff is the new
`security-scan` job in both workflows, `.trivyignore.yaml`, the corpus update in `failsafe-binding.test.sh`, and doc
wording.

**Checked and holding up:**

- **Trap and verdict plumbing.** The ERR, EXIT and signal traps behave as claimed on macOS `/bin/bash` 3.2, the shell a
  local `bash scripts/security-scan.sh` actually gets. A failing pipeline inside `$(...)` gives exactly one `COULD NOT RUN`
  banner and exit 2. This was reproduced with a scratch script.
- **Unset variables.** An unbound-variable abort reaches the `VERDICT=none` path in the EXIT trap and exits 2.
- **Ignore-file statements.** `backend/src` has no `XsltView`, `SseEmitter`, `FragmentsRendering` or `ServerSentEvent`.
  `node_modules/shadcn/node_modules/zod` is 3.25.76 with `"dev": true`, and the top-level zod is 4.6.7.
- **Corpus update.** Both corpus ids in `failsafe-binding.test.sh` were updated to the four-job `needs:` line. The suite
  passes locally: `Results: 31 passed, 0 failed`.
- **Docs.** No live doc still names the old three-job set.
- **Silent-pass routes.** A missing `.trivyignore.yaml` makes trivy treat it as empty, so the scan fails loud. A malformed
  lockfile or pom breaks `npm ci` or `mvn dependency:resolve` first. A partial pom resolution would still leave the runtime
  jars covered by the backend image scan of `app.jar`.

**Found:**

- One exit-code collision in the script: a trivy crash is reported as a vulnerability finding.
- One known-wrong sentence in CLAUDE.md about the script's output.
- Two small info items.

No blocker. Every defect found fails toward red, never toward a false `PASSED`.

## Warnings

### WR-01: A trivy crash (Go panic or runtime fatal error) exits 2 and is reported as `FOUND`, not `COULD NOT RUN`

**File:** `scripts/security-scan.sh:171-173, 200` (contract also stated at lines 24-26)
**Issue:** The gate passes `--exit-code 2` to trivy and maps `rc=2` to `FOUND`. The comments at lines 24-26 and 171 say
trivy exits "1 on every fatal error". That holds for trivy's own `log.Fatal` path. It does not hold for a Go runtime
failure:

- An unrecovered `panic` exits with status **2**.
- A runtime `fatal error`, such as `fatal error: runtime: out of memory` or `concurrent map writes`, also exits with
  status **2**.

So a trivy crash on one target prints `-- <label>: FOUND`, then `SECURITY SCAN: FOUND - HIGH/CRITICAL vulnerabilities
with a fix available (tables above)` with exit 1, and there are no tables above. This is an accident-class event, for
example memory pressure while scanning an image on a shared runner, or a trivy bug on a new input shape. The deploy is
still blocked, so this is not a silent pass. But the three-way contract (D-08: a scanner error is "NOT a vulnerability
finding") is broken on exactly the input it exists to classify. The operator is sent to chase or triage a finding that does
not exist, and could add a bogus `.trivyignore.yaml` entry.

**Fix:** Pick a findings exit code that no Go or trivy failure mode uses, and update the two comments to match:

```bash
# trivy exits 0 clean, 10 on findings (--exit-code 10), 1 on a trivy fatal error and 2 on a Go
# panic/runtime fatal error; everything other than 0 and 10 is a scanner error.
COMMON=(--scanners vuln --severity "${SEVERITY}" --ignore-unfixed --ignorefile "${IGNOREFILE}"
        --skip-db-update --skip-java-db-update --cache-dir "${CACHE}" --exit-code 10)
...
    10) FOUND=1; echo "-- ${label}: FOUND" ;;
```

The script's own exit codes (0, 1, 2) are unaffected. Only the internal trivy-to-verdict mapping changes.

### WR-02: CLAUDE.md says the script's last line names the outcome, but for FOUND and COULD NOT RUN it does not

**File:** `CLAUDE.md:210`
**Issue:** The new bullet reads: "Its last line says which of three things happened: `SECURITY SCAN: PASSED` (exit 0),
`FOUND` (exit 1 ...) or `COULD NOT RUN` (exit 2 ...)". Only the PASSED path ends on the banner:

- **FOUND:** `scripts/security-scan.sh:226-227` prints the banner, then `Fix the finding, or triage it not-affected into
  .trivyignore.yaml with a reason.`
- **COULD NOT RUN:** `scripts/security-scan.sh:63-64` prints the banner, then `This is a scanner, database or setup
  error, NOT a vulnerability finding. Nothing was verified.`

Anyone who acts on the documented contract, for example by checking `tail -1` of a CI log or a close-step capture for
`SECURITY SCAN:`, gets no outcome on exactly the two red paths. Under CLAUDE.md rule 2(b), a known-wrong sentence is a
defect to fix. This one is a cheap prose fix, or a one-line reorder in the script.

**Fix:** Correct the sentence, for example: "It ends with one `SECURITY SCAN:` banner line (followed on the red paths by
one line of advice) saying which of three things happened: ...". Or keep the docs and move the advice line above the
banner at `security-scan.sh:63-64` and `226-227`, so that the banner really is the last line. The script's header says
"printed as one final banner" (line 20), so either way the two should agree.

## Info

### IN-01: Close procedure step 0 names Docker as the only prerequisite; the script also needs `mvn`, `jq`, `curl` and a Darwin-arm64 or Linux-x86_64 host

**File:** `CLAUDE.md:247`
**Issue:** "From the repo root, with Docker running: `bash scripts/security-scan.sh --posture`." The script also needs the
following, and each one becomes a `COULD NOT RUN` only after the work before it has been done:

- `mvn` on PATH (`security-scan.sh:144-146`), checked after the trivy download and both DB downloads.
- `jq` (`:100-102`, `--posture` only), checked up front.
- `curl`.
- A pinned build for the host: only Darwin-arm64 and Linux-x86_64 have one (`:108-112`).

The project's runbook rule is to list every external prerequisite.
**Fix:** Extend the sentence to "with Docker running and `mvn`, `jq` and `curl` on PATH (Apple-silicon macOS or x86_64
Linux)". Optionally, move the `mvn` and `docker` PATH checks up next to the `jq` check, so a missing tool fails before
about 2 GB of downloads.

### IN-02: The posture ignore-entry check is spelling-sensitive, so a quoted id reads as "matched nothing"

**File:** `scripts/security-scan.sh:241, 247`
**Issue:** `ENTRIES` is taken with `sed -n 's/^  - id: *//p'`. If an entry is written `- id: "CVE-..."`, or carries a
trailing comment or a CR, the extracted id keeps the quotes or trailing text. trivy itself parses the YAML correctly, so
the gate is unaffected. But the exact `grep -qx` match against the `MATCHED` ids fails, and the close step prints
`ignore entry ...: matched nothing on this database` for an entry that is actively suppressing a live finding. Step 0 then
tells the operator to remove entries whose fix is reachable. That is a misleading input, though removing the entry fails
loud on the next scan, not silent. The ignore file's header comment asks for the bare form, so this is recorded for
awareness only.
**Fix (optional):** Strip surrounding quotes, comments and whitespace in the `sed` expression, for example:
`sed -n -E 's/^  - id:[[:space:]]*"?([A-Za-z0-9._-]+)"?.*$/\1/p'`.

---

_Reviewed: 2026-10-29T20:30:51Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
