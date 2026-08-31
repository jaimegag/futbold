---
phase: 86
reviewers: [claude]
reviewed_at: 2026-08-30T02:16:07Z
plans_reviewed: [86-01-PLAN.md, 86-02-PLAN.md, 86-03-PLAN.md]
models:
  claude: "opus"
model_sources:
  claude: "cli-flag"
lane_caveats:
  claude: "same-adapter — no independent CLI (gemini/codex/opencode/qwen/cursor/agy) or local model server is installed on this host, so the workflow's SELF_CLI independence skip left zero external reviewers. Run as a separate zero-context headless session with repo read access, at the operator's explicit direction. Not full-weight cross-model consensus."
---

# Cross-AI Plan Review — Phase 86

> **Single-reviewer run.** Only one lane was available (see `lane_caveats`). There is no
> second opinion to cross-check against, so the "Consensus Summary" below is a
> single-reviewer digest, not consensus. Four of its concrete claims were independently
> re-verified against source by the orchestrating session before this file was written —
> those are marked **[verified]**; the rest are unconfirmed single-source findings.

## Claude Review

# Cross-AI Plan Review — Phase 86: Deploy Path Consistency

Reviewed against the live repo at `/Users/jaime/workspace/futbold`. All source claims below were checked by opening the cited files; baselines were re-run.

---

## 1. Summary

These three plans are unusually well-grounded — nearly every file/line citation I spot-checked resolves exactly (`deploy-cloudrun.sh:65`, `:82`, `:86`; `ci-verify-backend-origin.sh:26-29,77,81`; `ci-wiring.test.sh:26-31,42-43,305-309,317-343`; `README.md:100,145,421,435`; `docs/DB-MIGRATION.md:196`; `REQUIREMENTS.md:47-56`), the yq selector 86-03 specifies genuinely resolves against the live workflow, and the three assertion baselines (124 / 39 / 40) and the 5,997-line directory total are all correct as stated. The "observe RED first, then fix" discipline is real, not ceremonial. **But 86-02 has two concrete defects that will surface during execution**: the change breaks two existing assertions in `deploy-cloudrun-resolution.test.sh` in a way the plan does not anticipate, and it makes the documented first-deploy bootstrap path (`docs/CLOUD-RUN-SETUP.md` §A-7) unusable while explicitly prohibiting the executor from conditionalising the gate. Separately, 86-03's mandated `yq` route is over-engineered against this project's own calibration rules, and the aggregate line budget (+62 against 22 lines of headroom) is only put to the operator *after* all the lines are written.

---

## 2. Strengths

- **Citations are verified, not decorative.** `deploy-cloudrun.sh` section boundaries (preflight 47-58, `VITE_API_URL` derivation at 65, echo 71-80, `gcloud config set project` at 82, first `docker build` at 86) match byte-for-byte; the min-instances literals really are at `:111` (backend `=1`) and `:127` (frontend `=0`). `ci-cloudrun.yml` step names `Deploy backend to Cloud Run` / `Deploy frontend to Cloud Run` exist at `:210` / `:227` with the flags at `:220` / `:235`.
- **The yq selector was evidently tested, not guessed.** I ran it: `yq -r '.jobs.deploy.steps[] | select(.name == "Deploy backend to Cloud Run") | .run' .github/workflows/ci-cloudrun.yml` returns the block containing `--min-instances=1` on mikefarah v4.53.6. The "select the named step, not a whole-file count" framing is the right distinction.
- **86-02's Step A is a genuinely clever free proof.** Adding the gate before fixing the stub *must* go red, because `make_stub_dir`'s stub (`deploy-cloudrun-resolution.test.sh:79-89`) exits 0 with empty stdout, so `ci-verify-backend-origin.sh:94-121` assembles zero candidates and hits `exit 1`. That red run is direct evidence the gate is fail-closed on an unresolvable origin, obtained at no cost. The plan spotted this coupling and called it "the single highest-risk part of the plan" — correct.
- **The D-02 divergence rationale is load-bearing and correct.** Blanket `guard_url()` parity would break `confirm-target.test.sh:104-107` (sanitize case 3), `:155-157` (derive case 2) and `:155` (derive case 3, `?a=1&b=2`) — I confirmed all three depend on query strings surviving. Rejecting only the five connection-overriding keywords is the right call, and `service` belongs on the list.
- **The D-11 self-correction is exemplary process.** `86-CONTEXT.md:135-139` records that an earlier revision got criterion 4 wrong by reading only its "real or stubbed" clause, and preserves the error rather than overwriting it. 86-03's `<decision_id_disambiguation>` block (Phase 86 D-11 vs `confirm-target.sh`'s own D-11; Phase 86 D-08 vs Phase 84 D-08) prevents a real conflation hazard.
- **Bash-3.2 discipline is right.** The box is `GNU bash 3.2.57(1)-release`, so 86-01's rejection of `${var,,}` and of `shopt -s nocasematch` (global state a *sourced* library must not mutate in the importer's shell) in favour of per-character bracket globs is correct, and matches `confirm-target.sh`'s own "no external text tool" invariant at `:45-46`.
- **Docker is actually up right now**, so criterion 4's `db-migration.integration.test.sh` leg can be genuinely run rather than deferred to the "CI covers it" fallback — which would be weak evidence, since per D-10 the last dispatch (`32923081416`, 2026-08-26) predates Phase 85 and no bash suite has run in CI since.

---

## 3. Concerns

### HIGH — 86-02 breaks the `[D-03]` precedence assertions, and doesn't know it

`deploy-cloudrun-resolution.test.sh:207-210` builds an isolated tree and copies **only the subject**:

```bash
mkdir -p "${PRECEDENCE_ROOT}/scripts" "${PRECEDENCE_ROOT}/local"
cp "${SUBJECT}" "${PRECEDENCE_ROOT}/scripts/deploy-cloudrun.sh"
```

The gate call the plan mandates is `bash "${SCRIPT_DIR}/ci-verify-backend-origin.sh"`, and `SCRIPT_DIR` in that copy resolves to `${PRECEDENCE_ROOT}/scripts` — where the gate **does not exist**. `bash` exits 127, `set -euo pipefail` (line 2) aborts, and both `D-03 (a): config-file-only run exits 0` (`:228`) and `D-03 (b): shell-export-plus-config-file run exits 0` (`:238`) go red.

86-02 Task 1 Step C.3 addresses these two invocations only by adding `STUB_BACKEND_ORIGIN`; nothing copies the gate script, and no acceptance criterion mentions it. **Fix:** add `cp "${REPO_ROOT}/scripts/ci-verify-backend-origin.sh" "${PRECEDENCE_ROOT}/scripts/"` alongside line 209, and say in the plan *why* (the gate is `SCRIPT_DIR`-relative by design, per 86-PATTERNS' own "works from any working directory" rationale).

### HIGH — the gate makes the documented first-deploy path impossible, and the plan forbids fixing it

`docs/CLOUD-RUN-SETUP.md:213-220`:

> ### A-7. First deploy
> The very first deploy uses the local script (the GitHub Actions workflow isn't usable until its repository Variables/Secrets are set in A-8).
> `bash scripts/deploy-cloudrun.sh`

At that moment the backend Cloud Run service does not exist yet. `ci-verify-backend-origin.sh:81` runs `gcloud run services describe "${BACKEND_SERVICE}"`, which fails on a nonexistent service, taking `abort_lookup "Backend service describe"` (`:82`) → `exit 1` (`:74`). The deploy aborts before `gcloud config set project`, and the script can never create the service it is being blocked on. Same for `gcloud beta run domain-mappings list` on a fresh project.

86-02's prohibitions rule out the obvious mitigations outright: *"Do not put the gate behind a flag, an environment toggle, a `|| true`, an `if` on an opt-in variable, or any conditional."* An executor following the plan literally cannot resolve this.

This is not a sabotage scenario — it is the documented disaster-recovery / new-environment path. It needs an explicit operator decision before execution: (a) accept it and amend A-7 to say "create the services once via `gcloud run deploy` directly, then use the script", (b) allow one narrow bootstrap escape (e.g. the gate treats *service-not-found on both lookups* as a distinct bootstrap case), or (c) restrict the gate call to the frontend build path only, which is the one that actually bakes `VITE_API_URL`. Note (c) is arguably the most precise fix: the stale-origin hazard is entirely about the frontend image, and the gate placed just before the frontend `docker build` (line 93) still precedes every build that could bake a wrong origin.

Also undocumented: the gate adds a `gcloud beta` component and a `run.domainmappings.list` permission requirement to the **local** deploy path. Task 3 documents the gate but not this prerequisite.

### MEDIUM — 86-01's guard still permits one connection with the unvalidated URL

The plan's threat register asserts T-86-01 is closed because the branch "rejects both keys **before any display or connection**." That is not true as scoped. In `db-import-railway.sh`:

```
:18   TABLES=$(psql "${RAILWAY_DATABASE_URL}" -t -A -c ...)   # ← first real connection
:27   DISPLAY_TARGET="$(sanitize_db_url "${RAILWAY_DATABASE_URL}")"
:43   TARGET_DB="$(derive_target_db ...)"
:44   confirm_target_db "${RAILWAY_DATABASE_URL}"
:55   psql ... TRUNCATE ...
```

Same shape in `db-import-cloudsql.sh` (`psql` at `:48`, `sanitize_db_url` at `:58`). A `?host=`-crafted URL would have already sent the credentials to the redirected host before `_parse_db_url` ever runs. The destructive `TRUNCATE` is genuinely protected — the objective is met — but the register's claim overstates it, and the plan's prohibition ("no importer is edited") blocks the one-line fix (hoist a `derive_target_db` call above the table listing). Either close it or name it as a residual; don't leave the register claiming a property the code doesn't have.

### MEDIUM — the line-budget checkpoint fires after the money is spent

Measured: `cat scripts/__tests__/*.sh | wc -l` = **5,997** against CLAUDE.md's 6,019 ceiling → 22 lines of headroom. The three plans budget **+22 / +20 / +20 net = +62**, roughly 3× the headroom, and the operator decision (86-03 Task 3, `checkpoint:decision`) only runs in wave 3 after all three suites have grown. CLAUDE.md rule 3 says "must not grow; prefer deleting a rule to adding one." The decision should be raised in wave 1, with the plans' budgets set from the answer — otherwise the only real option at the checkpoint is "amend the ceiling," which makes the checkpoint decorative.

### MEDIUM — 86-03's yq route is over-engineered for what it guards

`ci-wiring.test.sh` currently contains **zero** yq references and decides every one of its 40 assertions by text-matching, including four assertions over the same workflow (`assert_grep_regex '^      PROJECT_ID:'` etc. at `:294-297`), two `grep -c` literal counts at `:305-309`, and the `line_of` ordering proof at `:317-343`. 86-03 introduces yq for four values, which then requires a version-banner assertion (because the python `kislyuk/yq` would silently give wrong answers), which then requires a non-vacuity assertion (because a parse failure returns empty), which then requires two-to-three adversarial mutation rounds to prove the non-vacuity assertion isn't itself vacuous. That is the "checker for the checker" chain calibration rule 5 exists to stop.

Concrete costs, not stylistic: CLAUDE.md already names *"`yq` v5 would break this suite everywhere… Known, not fixed"* as an accepted residual scoped to `failsafe-binding.test.sh`. This doubles that blast radius into a second CI-gating suite. And Phase 84's D-08 was written for the TEST-08 guard specifically — `86-CONTEXT.md` generalises it to "any YAML value read," a scope expansion the phase inherited rather than decided.

The property RUN-06 actually needs — *these four literals agree* — is four `grep`/`awk` lines with no new dependency, inside budget, in the exact idiom the suite already uses. Recommend putting this to the operator as an explicit decision rather than executing the yq route by default.

### MEDIUM — predicted assertion counts contradict the plans' own behavior lists

Both plans instruct "HALT if the observed figure is neither `<prediction>` nor accountable line-by-line," which is the right discipline — but the predictions are wrong against the plans' own specs:

- **86-01** predicts **144** (124 + 19 + 1). Its `<behavior>` block enumerates: 5 keys × (rc + message) = 10; 3 case variants = 3; percent-encoded key = 1; five passthroughs = 5; no-query control = 1; `?sslmode=require&host=evil` = 1; `?host=a&host=b` = 1 → **22 new**, plus case 10's +1 → **147**.
- **86-02** predicts **42** (39 + 3). Task 1 adds the ordering assertion (1); Task 2's stale-origin case names three (rc, no `docker build`, message) plus the empty-`BACKEND_URL` case → **43–45**.

An executor who trusts the number halts spuriously; one who doesn't learns to wave discrepancies through — the opposite of the Phase 85 lesson these plans are invoking.

### LOW — factual slips

- **86-03 key_links**: *"`.planning/ROADMAP.md` and `.planning/REQUIREMENTS.md` are both inside `doc-links.test.sh`'s `SCAN_FILES` set."* `REQUIREMENTS.md` is **not** — `doc-links.test.sh:104-111` builds the set from `CLAUDE.md README.md .planning/ROADMAP.md .planning/STATE.md`, `docs/*.md`, `.planning/todos/pending/*.md`, `.planning/seeds/*.md`, `.planning/quick/*.md`. Paths cited in the amended requirement descriptions are not gated.
- **86-03's subsumption claim isn't total.** The removed `MININSTANCES1_COUNT` (`ci-wiring.test.sh:308-309`) also asserted `--min-instances=1` occurs **at most once** file-wide. The replacement takes "the first `--min-instances` after the step anchor," so a frontend step carrying `--min-instances=0 ... --min-instances=1` would still read `0` and pass. Extract all occurrences within the selected step, or keep a count assertion.
- **86-01's abort message echoes the raw query key.** A crafted key can carry terminal escape bytes into an operator's terminal. The plan is otherwise strict about not echoing values or the URL — name the matched *canonical keyword* (`host`, `service`, …) rather than the raw key, or reject non-`[A-Za-z0-9_]` keys wholesale.
- **86-02 Task 2's verify has dead code:** `r=$(grep -oE "\*\*[0-9]+ assertions\.\*\*" … | sed -n "4p" | …)` is computed and never compared, and the positional `4p` index shifts if any README suite section is added.
- **Off-by-one placements:** 86-02 says `PROJECT_ID` is required "at line 51" — it's `deploy-cloudrun.sh:50` (51 is `RUNTIME_SA`). 86-PATTERNS says `REGION` at 60 / `BACKEND_SERVICE` at 61 — actually 61 / 62.

### LOW — criterion 1 is satisfied transitively, and nobody says so

Worth stating explicitly in the SUMMARY and in `CLOUD-RUN-SETUP.md`: nothing compares the local `BACKEND_URL` against CI's `vars.VITE_API_URL` directly — the local path can't read a GitHub repo variable and CI can't read `local/deploy.env`. What the design achieves is that *each path independently compares its own value against gcloud*, so they are transitively consistent. That is a sound answer to criterion 1, and it is the actual reason the no-rename decision (D-05) is safe — but it's a different claim from "cross-path consistency check," and the folded todo is being retired on it.

### LOW — wave serialization is stricter than the dependencies

86-02 `depends_on: ["86-01"]` with no logical dependency; the only overlap is `scripts/__tests__/README.md` (different sections). 86-03-after-86-02 is genuinely justified (`CLOUD-RUN-SETUP.md`, and criterion 2's amendment cites 86-01's evidence). Harmless for a solo sequential run — noting only that the wave graph implies more coupling than exists.

---

## 4. Suggestions

1. **Before executing 86-02, resolve the bootstrap question with the operator.** My recommendation: move the gate call to immediately before the *frontend* `docker build` (`deploy-cloudrun.sh:93`). It still precedes every build that can bake a stale origin, still has no flag or conditional, and stops blocking service creation on a service-describe of a service that doesn't exist. If the operator prefers the pre-everything placement, amend `CLOUD-RUN-SETUP.md` §A-7 in the same plan with the bootstrap workaround.
2. **Add the gate `cp` to the precedence tree** in 86-02 Task 1 Step C, with an acceptance criterion that both `[D-03]` assertions still pass, and a one-line comment explaining the `SCRIPT_DIR`-relative coupling.
3. **Pull 86-03 Task 3's line-budget decision to the front of the phase** (or make it a wave-1 checkpoint), so the answer sizes the plans rather than the plans presenting a fait accompli.
4. **Offer the operator the grep alternative for RUN-06** alongside the yq route, with the concrete trade-off: 4 lines and no new dependency vs. ~20 lines, a second suite hard-pinned to `yq v4`, and two meta-assertions. Phase 84 D-08 was scoped to the TEST-08 guard; extending it here is a decision worth making explicitly.
5. **Recompute both assertion predictions from the behavior lists** (147 and 43–45) before execution, or drop the numeric prediction and keep only the "observed figure must be accountable assertion-by-assertion" rule.
6. **Hoist validation above the table-listing `psql`** in both importers (one line each), or add a named residual to 86-01 recording that the guard rejects before `TRUNCATE` but after one read-only connect — and soften T-86-01/T-86-02's "before any connection" wording to match.
7. **Correct 86-03's `SCAN_FILES` claim** and, if a path citation in the amended REQUIREMENTS descriptions matters, spot-check it by hand since `doc-links.test.sh` won't.
8. **Docker is currently up** — run `db-migration.integration.test.sh` for real in 86-01 Task 2 and 86-03 Task 3 rather than exercising the "CI covers it" branch, which would be citing a CI leg that hasn't executed since 2026-08-26.

---

## 5. Risk Assessment

**MEDIUM.**

The phase is well-researched and the OPS-18 work in particular is a real, correctly-diagnosed security improvement to a script that can drop a production database — it earns its lines. Risk is concentrated in 86-02: one defect (the precedence-tree copy) will simply fail loudly during execution and cost a cycle, but the other (blocking the documented first-deploy path, with a prohibition that forbids the executor from fixing it) is the kind of thing that ships quietly and is discovered during a disaster-recovery attempt, which is the worst possible moment. Both are cheap to resolve before execution and neither requires re-planning the phase.

The secondary risk is calibration drift: +62 test lines against 22 of headroom, a second suite pinned to `yq v4`, and a three-layer non-vacuity chain to guard four config literals in a repo whose own CLAUDE.md says a guard may not outgrow what it guards. That's not a correctness risk, but it is the exact pattern rules 3 and 5 were written after Phase 84 to stop, and the plans invoke those rules while running against them.

---

## Consensus Summary

*(Single reviewer — see the caveat at the top. Read this as a prioritised digest, not consensus.)*

The phase is well-researched and its citations are unusually accurate; the OPS-18 work
(86-01) is a real, correctly-diagnosed security fix to a script that can drop a production
database. Risk concentrates in **86-02**, which carries two execution-blocking defects, and
in a **calibration drift** running across all three plans that contradicts CLAUDE.md's own
solo-project rules.

### Must resolve before execution

1. **[verified] 86-02 breaks the two `[D-03]` precedence assertions.**
   `scripts/__tests__/deploy-cloudrun-resolution.test.sh:209` copies *only* the subject into
   `${PRECEDENCE_ROOT}/scripts/`. The mandated gate call is `SCRIPT_DIR`-relative, so
   `bash "${SCRIPT_DIR}/ci-verify-backend-origin.sh"` hits a nonexistent file, `set -euo
   pipefail` aborts, and `D-03 (a)` (`:228`) and `D-03 (b)` (`:238`) both go red. No task
   step or acceptance criterion copies the gate. Fix: `cp` the gate alongside line 209.

2. **[verified] The gate makes the documented first-deploy path impossible, and 86-02
   forbids fixing it.** `docs/CLOUD-RUN-SETUP.md` §A-7 says the very first deploy runs
   `bash scripts/deploy-cloudrun.sh`. On a fresh project the backend service does not exist,
   so `scripts/ci-verify-backend-origin.sh:81`'s `gcloud run services describe` fails →
   `abort_lookup` → `exit 1`, before `gcloud config set project`. The script can never create
   the service it is blocked on. 86-02 explicitly prohibits a flag, toggle, `|| true`, or any
   conditional, so an executor following the plan literally cannot resolve it. This is the
   disaster-recovery / new-environment path, not a sabotage scenario. **Needs an operator
   decision.** Reviewer's recommendation: move the gate to immediately before the *frontend*
   `docker build` (`deploy-cloudrun.sh:93`) — it still precedes every build that can bake a
   stale origin, needs no conditional, and stops blocking service creation.
   Undocumented side effect either way: the gate adds a `gcloud beta` component and a
   `run.domainmappings.list` permission requirement to the **local** deploy path.

### Calibration concerns (CLAUDE.md rules 3 and 5)

3. **[verified] The line budget is 3× over headroom, and the checkpoint fires last.**
   `cat scripts/__tests__/*.sh | wc -l` = **5,997** against the 6,019 ceiling → **22 lines of
   headroom**. The three plans budget **+62 net**. The operator decision (86-03 Task 3) only
   runs in wave 3, after all three suites have grown — at which point the only live option is
   "amend the ceiling," making the checkpoint decorative. Raise it in wave 1 and size the
   plans from the answer.

4. **[verified] 86-03's yq route is over-engineered for what it guards.**
   `ci-wiring.test.sh` contains **zero** yq references today and decides all 40 assertions by
   text-matching. Introducing yq for four values pulls in a version-banner assertion, then a
   non-vacuity assertion, then adversarial rounds proving the non-vacuity assertion isn't
   itself vacuous — the "checker for the checker" chain rule 5 exists to stop. It also doubles
   the blast radius of CLAUDE.md's already-accepted `yq v5` residual into a second CI-gating
   suite. Phase 84's D-08 was scoped to the TEST-08 guard; `86-CONTEXT.md` generalised it to
   "any YAML value read" — an inherited scope expansion, not a decided one. The property
   RUN-06 needs (*these four literals agree*) is ~4 grep/awk lines in the suite's existing
   idiom. Put both routes to the operator.

### Should fix, cheap

5. **Assertion-count predictions contradict the plans' own behavior lists.** 86-01 predicts
   144; its `<behavior>` block enumerates 147. 86-02 predicts 42; its tasks enumerate 43–45.
   Both plans say "HALT if the observed figure is neither `<prediction>` nor accountable
   line-by-line" — a wrong prediction either halts spuriously or trains the executor to wave
   discrepancies through, which is the inverse of the Phase 85 lesson being invoked.
   Recompute, or drop the number and keep only the accountability rule.

6. **86-01's threat register overstates T-86-01.** Both importers connect once with the
   unvalidated URL before the guard runs (`db-import-railway.sh:18` `psql` vs
   `confirm_target_db` at `:44`; `db-import-cloudsql.sh:48` vs `:58`). The destructive
   `TRUNCATE` *is* protected and the objective is met, but "rejects before any display or
   connection" is not true as scoped, and the plan's "no importer is edited" prohibition
   blocks the one-line hoist. Either close it or name it as a residual and soften the wording.

7. **[verified] 86-03's `SCAN_FILES` claim is wrong.** `.planning/REQUIREMENTS.md` is **not**
   in `doc-links.test.sh`'s scan set — `doc-links.test.sh:104-111` builds it from
   `CLAUDE.md README.md .planning/ROADMAP.md .planning/STATE.md`, `docs/*.md`, and the
   `todos/pending`, `seeds`, `quick` globs. Path citations added to the amended REQUIREMENTS
   descriptions are ungated; spot-check them by hand.

8. **86-03's subsumption claim isn't total.** The removed `MININSTANCES1_COUNT`
   (`ci-wiring.test.sh:308-309`) also asserted `--min-instances=1` occurs at most once
   file-wide. The replacement reads the *first* `--min-instances` after the step anchor, so a
   frontend step carrying `--min-instances=0 ... --min-instances=1` would still pass. Extract
   all occurrences within the selected step, or keep a count assertion.

9. **Minor:** 86-01's abort message echoes the raw query key (terminal-escape vector — name
   the canonical keyword instead, or reject non-`[A-Za-z0-9_]` keys); 86-02 Task 2's verify
   computes an unused `r=$(... sed -n "4p" ...)` whose positional index shifts if a README
   suite section is added; off-by-one placements (`PROJECT_ID` is `deploy-cloudrun.sh:50` not
   51; `REGION`/`BACKEND_SERVICE` are 61/62 not 60/61).

10. **Criterion 1 is satisfied transitively — say so.** Nothing compares local `BACKEND_URL`
    against CI's `vars.VITE_API_URL` directly (neither path can read the other's source).
    Each path independently compares its own value against gcloud, so they are *transitively*
    consistent. That is a sound answer, and it is why the no-rename decision (D-05) is safe —
    but it is a different claim from "cross-path consistency check," and the folded todo is
    being retired on it. State it in the SUMMARY and in `CLOUD-RUN-SETUP.md`.

### Noted, no action needed

- Wave serialization is stricter than the dependency graph: 86-02 `depends_on: ["86-01"]`
  has no logical dependency (only a `scripts/__tests__/README.md` section overlap).
  86-03-after-86-02 *is* justified. Harmless for a solo sequential run.
- Docker is up right now, so 86-01 Task 2 / 86-03 Task 3 can run
  `db-migration.integration.test.sh` for real rather than taking the "CI covers it" branch —
  which would cite a CI leg that hasn't executed since 2026-08-26 (run `32923081416`).

### Divergent Views

None — single reviewer.

### Risk Assessment

**MEDIUM.** Both 86-02 defects are cheap to fix pre-execution and neither requires
re-planning. The precedence-tree defect fails loudly and costs a cycle; the bootstrap defect
ships quietly and surfaces during disaster recovery, which is the worst moment. The secondary
risk is calibration drift — +62 test lines against 22 of headroom, a second suite pinned to
`yq v4`, and a three-layer non-vacuity chain guarding four config literals — in a repo whose
CLAUDE.md says a guard may not outgrow what it guards.
