# STATE Archive

Pruned entries from STATE.md. Recoverable but no longer loaded into agent context.

## Pruned 2026-11-22 (phases 1-137, kept recent 3)

### Decisions

- [Phase 84]: 84-04: Operator approved Railway CI/CD dispatch only (not Cloud Run) for the live cold-runner proof; run 32923081416 green end-to-end — Smaller blast radius for a real production deploy; both test-backend job blocks are byte-identical so one cold run evidences both criterion-4 files
- [Phase 84]: 84-04: D-01 threshold set at +180s delta on test-backend job wall clock; observed +78s (30s->108s) is well under it, refactor not justified — Cold-CI measurement only, per D-02; re-check if a future IT addition pushes the delta near 180s
- [Phase 84]: 84-05: Rejected 84-REVIEW.md's CR-01 fix code (unanchored /<pluginManagement>/ match broke on a comment); wrote strip_xml_comments()+extract_build_plugins() with whole-line anchoring instead
- [Phase 84]: 84-05: Overturned WR-01's recommendation to delete the redundant local Failsafe execution; kept it as deliberate insurance and guarded the real hazard (execution-level <configuration> breaking Surefire's dedup) instead
- [Phase 84]: 84-06: ledger_offenders() extracted so the D-03 quarantine ledger's live check and a mktemp-scoped synthetic fixture harness share the exact enforcement path; both discrimination directions (stub-always-0, stub-always-1) proven and reverted — Discharges 84-VERIFICATION.md's only behavior_unverified item (IN-01) with an automated, repeatable proof instead of a manual one-off repro
- [Phase 84]: 84-07: Adopted 84-REVIEW.md's suggested INFRA_PATTERN/ASSERT_PATTERN replacement text largely verbatim for WR-02/WR-03, but only after independently verifying each against a real fixture run rather than trusting it by citation, since the review's own CR-01 fix code (closed in 84-05) was already proven broken once this phase.
- [Phase 84]: 84-07: sanitise_evidence() neutralises only the LEADING '::' marker (anchored to line start after optional whitespace), not every '::' occurrence in a line, since GitHub Actions only recognises a workflow command at the start of a line.
- [Phase 84]: 84-08: Enumerated-shapes list scoped to the five mutations 84-05/84-06 actually proved (excludes bookkeeping-only findings WR-05/WR-06/WR-07); Task 2 sweep ran no maven and dispatched no workflow since this set changed no maven behavior and Criteria 1/3/4 already hold on Railway run 32923081416
- [Phase 84]: 84-09: D-08 parser spine (tracer) — pom_binding_offenders/workflow_gate_offenders take an optional pre-parsed-JSON second arg to avoid a double yq invocation on the live path while staying path-parameterized for 84-11's fixture corpus; only the ONE assertion each function's rule replaces was migrated, leaving the rest on text-based extraction until 84-10
- [Phase 84]: 84-10: pom_binding_offenders/workflow_gate_offenders now carry the full rule set (10 pom + 11 workflow offender codes), collapsing 50 assertions to 19 with zero coverage lost via aggregate offender-count assertions
- [Phase 84]: 84-10: shipped a self-discipline assertion enforcing D-08 in code (zero text-matching invocations against pom/workflow path variables in the suite's own comment-stripped source)
- [Phase 84]: literal_replace() uses perl's index()/substr() rather than bash's ${var/pattern/replacement} — the bash form measured 2-4s on patterns containing regex-special characters like () and ==, a glob-engine pathology that would have made the 32-fixture corpus take over a minute
- [Phase 84]: Every wf-* bypass/healthy corpus id mutates a copy of ci-railway.yml only (never ci-cloudrun.yml) since workflow_gate_offenders() is path-parameterized and already proven against both files live
- [Phase 84]: 84-12: Diverged from review-suggested INFRA_PATTERN/ASSERT_PATTERN text (subsumed alternative; order-dependent match) — re-derived and verified both against real captured logs instead.
- [Phase 84]: 84-13: deleted the old five-item enumerated guard-shape list wholesale, replacing it with the D-08 parsed-verdict + bypass/healthy corpus framing, since the corpus now subsumes all five shapes
- [Phase 84]: 84-13: declined to extend ci-wiring.test.sh's [D-11] README-coverage check to require block containment — out of files_modified scope, deferred as a follow-up
- [Phase 84]: 84-14: closed the deploy-gate job graph as a set-equality property (WF-DEPLOY-NEEDS-CLOSED) plus a no-condition companion rule (WF-DEPLOY-UNCONDITIONAL), using a subtract-then-length scalar reduction since yq v4.53.6 does not deep-compare sequences with ==; did not touch REQUIREMENTS.md/ROADMAP per plan prohibition
- [Phase 84]: 84-15: Whole-body/whole-value PROPERTY pins (WF-RUN-BODY, WF-ENV-CLOSED, classifier pins) replace per-fact rules for the maven step's shell program, env, and classifier — closing round-4 laundering, env-cascade, and classifier-containment findings by construction rather than by enumerated spelling.
- [Phase 84]: 84-16: closed the Failsafe element's key sets at all three levels (plugin, configuration, execution) as allow-sets rather than a two-key read, plus a whole-document skip-shape rule for the maven-property/different-plugin route those closed sets cannot see; both reproduced knobs and two adversarial unnamed parameters close by construction
- [Phase 84]: 84-17: deleted CLAUDE.md's third consecutive falsified guard claim rather than softening it, narrowed the self-discipline assertion's label to its actual name-shaped regex, and named seven round-4 residuals (including container.env and image-baked ENV by name) so the next review can tell a decision from an oversight. — D-09/D-13 standard applied a third time: an unbacked or overclaiming documentation sentence is deleted, not reworded into something vaguer that could still be falsified next round.
- [Phase 85]: 85-01: In-process self-count mechanism (D-01/D-02/D-03) landed in _helpers.sh, tracer-proven on identity-scrub.test.sh — Followed CONTEXT.md decisions exactly; tracer checkpoint auto-approved since its verify is a pure CLI check with no human-judgment component
- [Phase 85]: 85-02: Followed CONTEXT.md D-03/D-04/D-05/D-06 exactly — full [D-14] deletion, no compensating central check, bare README number, no pinned literal re-added; observed count (40) matched the corrected D-03 prediction exactly, no third-value halt needed
- [Phase 85]: 85-03: wired all nine remaining DB-free suites to the shared self-check across all three tail shapes (uniform, inlined-Results, diagnostic-echo fallthrough) — Followed the plan's per-file placement/bracket-fold prescriptions exactly; no bracket-style normalization, no print_results conversion for csv-cleanup/db-import-local; all nine unchanged counts (29/124/39/48/13/4/23/6/33) reconfirmed live
- [Phase 85]: [Phase 85]: 85-05: Adversarially proved TEST-10/TEST-11 by mutation (unwired probe suite, stripped exec bit) rather than inheriting REQUIREMENTS.md's already-satisfied claim — both mutations reverted, tree clean, D-08 non-strengthening reconfirmed
- [Phase 85]: [Phase 85]: 85-06: Rewrote ROADMAP criteria 3/4 in-phase (D-11) with provenance recorded (0.29s vs ~16s cost estimate, [D-14] loop deletion), retired both folded todos on 85-05's adversarial evidence rather than an inherited claim, and enforced D-09's line-budget gates (355<453, 5996<=6019) with a full green 12-suite sweep -- zero gap-closure rounds run (D-10)
- [Phase 86]: 86-01: _parse_db_url rejects exactly five libpq connection-overriding keys (host, hostaddr, port, dbname, service, case-insensitive, plus any percent-encoded key) rather than a blanket query rejection (D-01/D-02); both prod importers' existing derive_target_db call relocated (not duplicated) above their first psql call, closing review finding 3; abort message names only the matched canonical keyword, never the raw key (review finding 9); confirm-target.test.sh grew by exactly +11 lines (124->141 assertions), full budget used with zero headroom rolled forward
- [Phase 86]: [Phase 86]: 86-02: OPS-17 origin gate placed in new section 5b immediately before the frontend docker build (D-12 as locked, scope-corrected); PROJECT_ID/REGION/BACKEND_SERVICE/VITE_API_URL explicitly exported for the gate's child-process invocation (Rule 3 fix, found by Step A's own RED run); deploy-cloudrun-resolution.test.sh delta landed at exactly +8, the plan's full D-14 allocation
- [Phase 87]: 87-01: max-w-[12rem] literal used as planned with a title attribute added at implementer discretion; window.scrollTo stubbed by direct assignment (primary path worked, vi.spyOn fallback unused); ScrollToTop keys on location.key + navigationType, never pathname — No deviations from plan; both tasks' full acceptance criteria and gate passed on first attempt
- [Phase 87]: 87-02: both import tables restyled in place (D-03/D-04) via BRAND_TABLE_HEADER_CLASS/BRAND_TABLE_ROW_CLASS, never a BrandTable swap; ROADMAP criterion 3 and UX-13 restated in-phase (D-05) to the property actually delivered — BrandTable is hidden md:block and would remove each table on phones; for the preview it would also drop the max-h-72 cap that keeps the dialog's Confirm/Cancel buttons on screen
- [Phase 88]: Kept the mikefarah-identity grep byte-unchanged, replaced only the version-substring operand with a capability probe over three constructs (xml-to-json attribute parse, recursive map-node select, yq -e exit-code semantics) per D-88-01/D-88-02
- [Phase 88]: Accepted a +16-line total-repo exceedance of CLAUDE.md's 6,027-line ceiling (now 6,043, under the D-88-09 +18 budget) with no funding deletion from any guard suite; R-88-01 (probe's own load-bearingness against a lying parser) recorded as an open named residual per operator decline
- [Phase 88]: 88-02: swept all six doc surfaces (CLAUDE.md, README.md, both CI workflows, STATE.md, pending todo) that 88-01's capability-probe widening falsified; reworded (not retired) the WR-10 residual clause as R-88-01, and removed CLAUDE.md limitation item 4 and the STATE.md gap entry outright rather than leaving rewritten stubs
- [Phase 89]: 89-01: expected_offenders() measured (never predicted) the 48-id-to-offender mapping in a mktemp sandbox; 48 ids -> 26 distinct rule signatures, matching the origin todo exactly and reconciling its 17-ids/3-rules sub-claim as the three largest clusters, not a disagreement
- [Phase 89]: Phase 89 Plan 02: retired 22 duplicate-signature BYPASS_CORPUS ids (48->26), operator-approved 'as measured' with no amendments. — D-89-06's mechanical predicate over Plan 01's measured mapping; zero rule-signature coverage lost (mechanically proven).
- [Phase 89]: Phase 89 Plan 03: rewrote CLAUDE.md calibration rule 3 as per-suite proportionality with no number, naming failsafe-binding.test.sh by name (2,134 lines) with reason and paydown direction; removed both operator-approved exceedance narratives outright; reconciled STATE/MILESTONES/PROJECT.md against the retired global ceiling and NR-87-01's actual (already-closed) status; closed TEST-19 via requirements mark-complete with nuance in a footnote.
- [Phase 90]: D-07 executed: AggregateStatsTable adopts BrandTable in full (not in-place restyle), deleting the hand-rolled sortable header block
- [Phase 90]: 90-02: TopPerformersTable rewritten as a stat-card row (44px tabular-nums figure per category); ties stacked as individual avatar rows replacing the join(', ') defect; rendered empty state added; BRAND_ACCENT_TEXT_CLASS/BRAND_ACCENT_ACTIVE_CLASS added to brand-table.tsx as the maroon accent's non-table-header home.
- [Phase 90]: PositionBreakdownTable: PITCH typed Record<Position, readonly [number,number]> is the sole drift guard for the 14-code vocabulary; the per-row denominator (Math.max over pctByPos) is byte-preserved from production, confirmed via a scratch-copy fixed-100 edit that made Test B go red (0.4 vs 0.7), then restored.
- [Phase 90]: Phase 90: 90-04 task-1 checkpoint answered A (capture against fabricated futbold_demo seed); live browser capture deferred to phase-end UAT — this executor's context has no mcp__claude-in-chrome__* tool access, demo backend+frontend left running for the human-check — D-04/D-10 forbid substituting a scratch page or vitest assertion as phone-width proof; plan's own contingency text authorizes deferring the human-check rather than fabricating evidence
- [Phase 90]: 90-05: D-14 executed exactly as recorded — LWB/RWB retired in-place (preserving PlayerTradingCard's indexOf sort), LW/RW added as midfielders (green) with new attacking-third pitch coordinates; CR-01 closed as a rider on the same seed edit; no new seed-demo.test.sh assertion added per calibration rules 3/5
- [Phase 90]: 90-06: D-13 executed exactly as recorded (static COLUMN_RANK, presentPositions Set replacing minutes-derived sort); G-90-3b's GROUP_RGB imported via POSITION_GROUP (single mapping); G-90-3c narrowed to the muted-foreground class only; Test F asserts rgb-triple substrings, not an rgba( prefix, since jsdom normalizes alpha=1 to rgb(...).
- [Phase 90]: 90-07: WR-01/IN-01/IN-02/WR-02 closed (avatarColorClass single definition, single-read nullable cells, documented 4-cell mobile cap, keyboard-reachable mobile stat card via role/tabIndex/onKeyDown never a <button> tag)
- [Phase 90]: 90-07: Task 3's live-browser re-verification of G-90-3a/b/c/d could not be performed (no mcp__claude-in-chrome__* tool access in this executor context, confirmed by invoking the skill directly); demo environment reseeded and verified pointed at futbold_demo and left running; STAT-12/13/14 deliberately NOT marked Complete in REQUIREMENTS.md pending a human/browser-capable session completing the deferred human-check
- [Phase 91]: 91-01: Grouped 11 loose top-level .planning/ files into one 'stays live' table row per CONTEXT.md discretion; used angle-bracket vX.Y placeholder form for versioned archive paths (F-2); included .planning/milestone.lock in the loose-files bucket since it now exists on disk
- [Phase 91]: Human approved deletion of .planning/ui-reviews/ (21 files, 1.0 MB, untracked) verbatim as 'approve', no salvage location
- [Phase 91]: Fixed a mid-execution commit-splitting defect (gsd_run commit --files scoped to explicit paths, leaving git rm/mv-staged deletions uncommitted) via git commit --amend --no-edit, preserving DOC-16's one-commit requirement
- [Phase 92]: 92-01: Tournament.active field named per Player.active precedent (not isActive) to avoid Jackson boolean-bean accessor collision; TournamentService.activate uses saveAndFlush on the cleared row (Rule 1 fix) since Hibernate's default flush order does not guarantee the clear commits before the set against the V15 partial unique index
- [Phase 92]: D-09 diagnosis confirmed (not falsified): staged season absent from stat-sourced query, present in tournament-sourced query; proceeded to D-10 source swap — Live dev data before staging could not demonstrate the defect (both queries agreed) — staging one tournament with a real season and zero stat rows discriminated the two sources
- [Phase 92]: 92-03: defaultTournamentSelection seeds By Tournament from Tournament.isActive with today's tournaments[0] fallback; eslint-disable-next-line react-refresh/only-export-components scoped to the one export since the plan keeps the helper in StatsPage.tsx rather than a new file — D-06/D-07/D-08/D-12 followed exactly; seed-once guard and By Season rule byte-unchanged
- [Phase 92]: Phase 92 Plan 04: Tasks 1-2 complete (D-13/D-14/D-15 shipped in PlayerMatchBreakdownDialog.tsx, frontend gate green). Task 3 (D-16 live-browser proof at 360px/390px) explicitly deferred to the orchestrator's Chrome-capable session per this run's spawn instructions; UX-14 not yet marked complete pending that proof.
- [Phase 93]: 93-01: player-scoped tournaments list ships D-01..D-14 exactly as recorded; AppNav restored on TournamentPage's loading/error states (not just body) to avoid a D-11-introduced chrome regression
- [Phase 93]: 93-02: four token GETs mirrored under /api/player/{token}/tournaments/{id} (detail/standings/bracket/matches), detail and standings/bracket deliberately unscoped (D-08), matches read returns the tournament's full fixture list (D-09); TournamentDetailPage rebuilt dual-auth with self-rendered chrome at every state, fixing a chrome regression Plan 01's route move left behind
- [Phase 93]: [Phase 93]: 93-03: disableNavigation threaded as an explicit prop on MatchTable/CupBracketSection (never the write-capability hook), computed once at TournamentDetailPage as !isManager; whole-page cross-site vitest case un-stubs CupBracketSection to catch a missed thread between page and children
- [Phase 94]: 94-01: Gated the Season filter row on sortedRealSeasons.length>0 (not raw seasonOptions.length) so a lone — No season option never renders an inert filter control (D-09/E1-empty).
- [Phase 94-matches-view-rework]: Tournament filter axis added beside Season on /matches, ANDed together, options constrained to the season slice by construction (E3/empty), impossible selections pruned from the URL on season change (E3/partial). — Completes UX-15 success criterion 2 (find matches by season or tournament) inside /matches per D-15/D-16; also fixes the shared MultiSelectDropdown trigger truncation trap (min-w-0).
- [Phase 94]: [Phase 94]: 94-03: isFilteredEmpty fires only when filtersAvailable AND an active selection on either axis AND zero filteredMatches (D-17); Tournament axis cannot independently trigger it by 94-02's own D-16/E3-empty construction, so both reachable-zero tests exploit resolveSeasonSelection treating NO_SEASON_VALUE as unconditionally known — live-browser proof of UX-15 deferred (no Chrome tool access in this executor), staged futbold_demo/backend/frontend left running for a follow-up session per 90-04/90-07 precedent
- [Phase 95]: Phase 95 plan 01: proved the table-driven corpus collapse mechanism end-to-end on a 3-id thin slice (D-01/D-02/D-03/D-04); recovered task ordering after a prior pass applied task 3's edits before task 2's D-12/D-11 instruments
- [Phase 95]: Phase 95 plan 02: converted the remaining 39 corpus ids onto the table-driven record (16 after-line, 6 before-line, 7 replace-in-line, 3 delete-line, 10 bespoke — matching the final op vocabulary exactly), merged apply_bypass_mutation()/apply_healthy_mutation() into a single apply_corpus_mutation() dispatcher, and removed the `legacy` scaffold entirely; all three D-11 regions measurably smaller than baseline (454/181/126 vs 513/203/130), file total 2,136->2,051; D-12 byte-identical capture diff held across every task boundary; CLAUDE.md + README.md landed in the same commit as the final code change (D-14). 95-03-PLAN.md remains, requiring developer-authorized CI push to discharge D-13.
- [Phase 95]: Phase 95 plan 03: D-13 discharged by real CI run (workflow_dispatch 34917989419) against pushed commit 5b29df6 — developer chose Route A (fix doc-links ALLOW_ABSENT, then push+dispatch), test-scripts and Failsafe-binding step both green (31 passed, 0 failed), deploy also ran as accepted consequence.
- [Phase 96]: Phase 96 Plan 01: D-96-01 through D-96-08 implemented exactly as locked - 16-code vocabulary (LCM/RCM flank CAM), POSITION_CODE_TRANSLATION two-entry map at the matchNames DTO-build loop, CsvParser.java and the write site untouched
- [Phase 96]: Phase 96 Plan 01: gsd-tools check tdd-red-evidence is Node-TAP-specific and cannot classify Maven Surefire output; Task 2's RED phase was verified manually against the full mvn test log instead (3/5 tests failed on real assertion mismatches, documented in the SUMMARY's TDD Gate Compliance section)
- [Phase 96]: Phase 96 Plan 02 Task 2 checkpoint: developer selected Option A ("Refresh, and add a requirement line") for the test-game.csv fixture refresh 96-CONTEXT.md's D-96-09 SCOPE NOTE left open - TEST-21 added to REQUIREMENTS.md mapped to Phase 96 and marked Complete alongside IMPT-13.
- [Phase 97]: [Phase 97]: 97-01 Task 2: pinned both sides of the D-97-07 grammar boundary in CsvParserTest.java (repointed missingInSeparatorThrowsIllegalArgument, added outOnlySubstitutionParsesWithNullPlayerIn and inOnlySubstitutionStillThrowsIllegalArgument); full backend/frontend gates green including all seven Testcontainers ITs; developer-resolved tracer checkpoint deferred UC-3/UC-4/D-97-04 real-browser proof to end-of-phase UAT (logged in WINDOWS.md)
- [Phase 97]: Phase 97 Plan 02: D-97-05/D-97-06 implemented exactly as locked — deleted the hasPlayerOn branch in MatchEventTable.validate() so a SUBSTITUTION row requires only a player-off (matching MatchService.java:216-221), and added placeholder="None" to the On: select mirroring the Assist select's existing pattern
- [Phase 98]: Phase 98 Plan 01: Task 1 (tracer) pulled forward Task 2's test-file inversion into its own commit (00719b55), since Task 1's own full-frontend-suite verify gate could not pass with the 3 tests the manager-arm change broke; Task 2's acceptance criteria were independently re-verified against the resulting state with no separate commit needed.
- [Phase 98]: Phase 98 Plan 01: D-98-01/D-98-02 implemented exactly as locked — new GET /api/players/{playerId}/view/tournaments delegates to tournamentService.findByPlayerId with zero new service/repository code, proven identical to the token route via a direct id-list-equality IT.
- [Phase 98]: Phase 98 Plan 02: D-98-06/D-98-08 implemented exactly as locked — viewport matchMedia gate (never container width) for phone-only cqw pitch dot sizing, separate numeric variables per branch to avoid string/number coercion; D-98-10/D-98-11/D-98-12 implemented exactly as locked — only columns.tsx's header property changed to a right-aligning render function, PlayerRowActions/SortableHeader/MatchTable/TournamentTable all provably untouched
- [Phase 98]: Phase 98 real-browser verification + code review (orchestrator session, 2026-09-19): ROST-10 CLOSED — verified at 900px (header and rightmost action button both end at 861px, delta 0px; aligning element is a `div.text-right` inside the `th`, not the bare cell), and ROADMAP criterion 3 amended from "On a phone" to ">=768px" because the roster table is `hidden md:block` and renders nothing at 360/390px, so the criterion as written was unsatisfiable. STAT-17 NOT closed — container-relative sizing works (dots hold 11.8–26.8% of pitch-card width at both 360px and 390px vs the ~14% collapse it fixed, and 1280px is provably unchanged so D-98-08 holds), but at 390px the two-column grid yields a 144px card whose smallest label floors at 5.11px, down from 7px pre-phase: an absolute-legibility regression at a width the requirement names. Root cause is WR-03 — `Math.max(3.4, dotSizeCqw * 0.3)` is dead code since `dotSizeCqw` is bounded to [12,27]. WR-01 independently confirmed (not taken on the reviewer's word): `viewTournamentsManager` appears in exactly 2 places repo-wide and in 0 of 45 `invalidateQueries` call sites, `useUpdateSquad` invalidates only `matches.squad(matchId)`, global `staleTime` is 60s, and the key it replaced (`tournaments.all`) had 5 invalidations — so squad changes leave the By Tournament list stale. Operator decisions: open a gap plan for STAT-17; fold WR-01/WR-02/WR-03 into that same plan; keep CARD-20 Complete because its requirement text (correct list contents, both auth modes, pinned by a test) is met and WR-01 is staleness, not a wrong list. The `LCM`/`RCM` clause of criterion 2 remains unverified — neither the dev DB (7 codes, 0 rows) nor `seed-demo.sh` carries those codes, so rows were seeded into a throwaway `futbold_demo` with a separate stack on :8081/:5174, pending an operator login. The real `futbold` database was never written to (re-confirmed: 0 LCM/RCM rows).
- [Phase 98]: Phase 98: 98-03 STAT-17 gap closure — phone pitch dot base raised 12->17cqw (span 15->10, max held at 27cqw), value-print threshold re-derived 19.6->22.1cqw; smallest label 5.11px->7.23px measured in a real browser at the 142px structural pitch-card minimum (reproduced via Chrome's 500px window-width clamp, not a literal 390px render). Dead unreachable label floor (WR-03) deleted. — The minimum label is now dot base times label ratio with no separate floor constant, pinned by a unit test that fails if the base is tuned back down. jsdom cannot observe layout; the real-browser check is the only proof.
- [Phase 98]: Phase 98: 98-03 WR-01/WR-02 — useUpdateSquad now invalidates queryKeys.players.viewTournamentsManager(playerId) for every player in a saved squad (never a broad player-view prefix), closing the CARD-20 cache-staleness finding; queryKeys.test.ts gained a pinned-shape + cache-isolation guard for viewTournamentsManager. — Squad-removal and the token-side viewTournaments(token) key keep the same theoretical staleness gap; recorded as named residuals in WINDOWS.md (id 3) rather than fixed, per this project's proportionality rule.
- [Phase 99]: 99-01: Applied D-99-01 canonical pitch order to POSITIONS and Position enum identically; both drift guards' EXPECTED lists kept byte-for-byte identical.
- [Phase 99]: 99-01: Recorded D-96-07 supersession in 96-CONTEXT.md as an append-only pointer (D-99-09), leaving original decision text intact per project documentation-drift norm.
- [Phase 99]: D-99-06 applied: columnRank() derives from POSITIONS.indexOf() instead of a hand-maintained COLUMN_RANK map, so the matrix and picker cannot disagree by construction — ROADMAP criterion 2; accepted cost is losing the Record<Position,number> compile-time exhaustiveness prompt PITCH still has
- [Phase 99]: D-99-07 applied: Test E re-fixtured on the three codes that actually flip (CDM/LM, RM/LCM, ST/RW), proven RED against the pre-phase order via a transient revert-and-restore — the prior four fixtures ranked identically under both orders and proved nothing about the reorder
- [Phase 99]: Task 2's TDD RED evidence captured manually (transient mutation + revert) rather than via gsd_run check tdd-red-evidence, since that verb's TAP/Node-test parser cannot classify Maven Surefire/Failsafe output — Tooling-format gap, not a shortcut; mirrors 99-02's precedent for a JS-side fail-first proof in the same phase
- [Phase 100]: D-100-01/02: adopted By Tournament, By Season, All Time order + by-tournament default (overrides as-written CARD-21/22), matching StatsPage.tsx
- [Phase 100]: D-100-03/04/06: reused defaultTournamentSelection cross-feature from StatsPage.tsx rather than relocating or re-deriving; extracted only the ordered option list into a new shared module
- [Phase 100]: D-100-05: All-Time empty-list fallback implemented as isSuccess-gated one-shot effects in both CardsPage.tsx and PlayerTradingCard.tsx (third WR-01 ref in the latter)
- [Phase 100]: ROST-11 grouping mechanism: a real hidden 'active' column (columnVisibility:false) composed ahead of the user's SortingState, not a wrapped onSortingChange alone — TanStack v8 drops a SortingState entry whose id has no matching column def, so a real (hidden) column is required regardless of mechanism choice
- [Phase 100]: Discovered: jerseyNumber's TanStack auto-detected first sort direction is descending (numeric column); one click from the app's manually-pinned ascending default removes the sort rather than reversing it, a second click reaches descending — RowSorting.ts getAutoSortDir returns 'desc' for non-string values; confirmed empirically against the live component per the task's own instruction, not assumed
- [Phase 101]: D-101-03 route confirmed by operator: inline (measured flag count 1 <= 3; plan 101-04 audits Phase 83/TOOL-02 itself, no /gsd-validate-phase dispatch needed)
- [Phase 101]: 101-02: CLAUDE.md's seeds row split into dormant (stays live) and resolved (archive) verdicts; SEED-002 archived to .planning/milestones/seeds/ unversioned
- [Phase 101]: 101-03: Corrected a genuine REQUIREMENTS Status allowlist overclaim (milestone.cjs accepts Pending/Gaps Found only, phase.cjs also accepts In Progress) rather than restamping it; marked five D-101-14 out-list residuals inline as not-re-checked against 1.14.0 instead of leaving them looking current
- [Phase 101]: Phase 83/TOOL-02 judged RESIDUAL, not GAP: a one-time process/decision-discipline property over a closed, archived phase has no forward accident path and no automated check beyond a checker-for-the-checker; recorded with full reasoning in 101-VALIDATION-LEDGER.md's Deep-Pass Outcome section instead of a synthetic test. — CLAUDE.md calibration rules 1 and 5: guard accidents/regressions not sabotage, and don't build a checker for the checker.
- [Phase 103]: One useStatsFilterDefaults hook (resetKey-keyed one-shot refs, render-phase reset) replaces the three duplicated stats-filter seeding blocks in CardsPage/StatsPage/PlayerTradingCard (D-01/D-05/D-07)
- [Phase 103]: WR-02/CARD-24 test harness deferred player 1's tournament data behind a promise (separate commit from mount) rather than pre-seeding synchronously, since synchronous pre-seed masked the defect — the pre-fix WR-01 reset effect also fires on mount and immediately re-clears the guard
- [Phase 104]: Phase 104 Plan 01: checkbox/filter live in MatchEventTimeline (owns the events query); showSubstitutions state lives in MatchEventsSection (D-06); D-08 copy uses a literal apostrophe to match the plan's exact grep
- [Phase 104]: [Phase 104]: 104-02: D-12 applied for ROST-12 — all six D-11 real-browser data-state readings show closed once same-tick pre-React-commit A0 artifacts are excluded (React 18 batching, not a defect); todo closed with evidence in completed/, no frontend source changed
- [Phase 105]: 105-01: podium toggle aria-label locks in the requirement's exact wording (D-01/D-03), knowingly accepts the WCAG 2.5.3 label-in-name gap (D-04), and drops the dead PerformerRank.place field with no new render test since STAT-18 already proves 1st/2nd/3rd rendering (D-06)
- [Phase 106]: [Phase 106]: 106-01: TimelineMessage sub-component collapses the empty/hidden-only messages onto one render path (D-01..D-04); a present-but-empty sr-only aria-live=polite span inside checkboxRow announces '{N} substitutions hidden' reading the existing substitutionCount, proven to stay the same DOM node across the toggle via a red-first test and a branch-dependent key mutation red-check (D-03, D-05..D-08)
- [Phase 107]: Phase 107: used a throwaway completion-record + verification-status fixture inside the D-02 probe worktree to unblock query phase.complete 107 (Phase 107 has no SUMMARY yet), producing real behavioral JSON for C3a and C4a instead of falling back to source-read-only proof
- [Phase 107]: Phase 107: split two CLAUDE.md overclaims into accurate multi-writer attributions (the persisted 'ready to plan Phase X+1' string; quick-tasks-migrate's /gsd-fast vs /gsd-quick behavior) and deleted the stale 'five archived milestone buckets' figure without a replacement number
- [Phase 107]: Re-ran every 107-01 installed-tree anchor read-only rather than trusting its ledger conclusions, since all four verification gaps traced to verdict prose written from conclusions instead of the source's matching semantics
- [Phase 107]: Named WR-03, IN-01, IN-03, IN-04 and the IN-05 unwrapped-lines/718-line-figure remainder as residuals rather than fixing them, per CLAUDE.md calibration rule 2 (one gap-closure round)
- [Phase 108]: Phase 108 Plan 01: asPageHeading prop (108 D-02) selects h1 vs p with one shared class string, keeping exactly one h1 per token page; nav control moved to the player row for both emphases (D-03/D-07); team-name row loses truncation and wraps (D-08)
- [Phase 109]: 109-01: page-level shared filter (usePlayerStatsFilter) drives Card and Pitch through one cardStats cache key; placeholderData guarded on player.id to prevent cross-player leakage on an in-app switch (P7/M3a red-check).
- [Phase 109]: 109-02: Stats view now reads the shared filtered state (usePlayerStatsFilter) instead of the page's unfiltered statsQuery — statsQuery keeps its job as the header/loading/error gate (D-04)
- [Phase 109]: 109-02: A JSX ternary branch requiring the literal text {statsView} wraps the variable in a Fragment (<>{statsView}</>) rather than a bare reference, since a bare {statsView} inside a parenthesized branch parses as an object-literal shorthand, not a JSX expression container
- [Phase 110]: Option A (fluid everywhere) then delete the now-dead viewport gate, sizing prop and desktop px formula, rather than leave them as unreachable code (VIEW-18, D-06/D-07)
- [Phase 110]: IN-01 (idle matchMedia listener under fluid sizing) is recorded as dissolved, not just fixed — the whole viewport hook that produced it no longer exists
- [Phase 111]: SHARE-03: Copy button always labelled (Copy/Copied visible text, not sr-only); failure shows a persistent role=alert message and auto-selects the link; D-09 resets on dialog close and successful Regenerate
- [Phase 112]: 112-01: PlayerAvatarLink takes PlayerAvatar's props and renders only the link form; active/deactivated branch lives at each call site; wrapper carries align-middle
- [Phase 113]: 113-02: README Features kept as one flat 10-bullet list; runbook links placed once in Deploy overview; CLAUDE.md Public routes not widened (tournaments routes residual)
- [Phase 114]: Kept --backup-start-time=10:00 as the only backup flag; Cloud SQL default 7 retained applies; patch command lives only in the Troubleshooting row
- [Phase 115]: tsconfig.test.json extends the app config and lists CupBracketSection.test.tsx literally (TypeScript drops same-basename .tsx from wildcard include); no guard, named residual
- [Phase 116]: D-116-01/02: SubTime labels parse verbatim; PositionLabelTranslator translates once at confirm by the final tournament squadSize (LB/RB->LCB/RCB at 7/9, CM->CDM at 9, LF/RF->LCM/RCM always)
- [Phase 116]: D-116-05: two non-zero labels translating to one code is a 400 (zero-minute entries never collide); confirm stays @Transactional
- [Phase 116]: D-116-09/10/11: LW/RW join the forward group, pitch y 18, canonical order ends LW, ST, RW
- [Phase 116]: D-116-04 gate passed (collisions=0, null_squad_size=0, 2026-10-06): V16 plain UPDATEs, LB/RB to LCB/RCB for squad_size 7/9 (NULL as 7), CM to CDM for 9v9; Preferred Positions untouched
- [Phase 117]: 117-01: matches.formation stored as the formation string in VARCHAR(16) with CHECK matches_formation_check; held as plain String on Match; V17 backfills 9v9 matches only; no prod pre-check gate
- [Phase 117]: 117-03: one showFormation predicate renders the import Formation picker and gates the confirm payload; value derived at render (pick, else attach-mode stored, else default)
- [Phase 117]: 117-02: formation constants live in PositionLabelTranslator; non-9v9 confirm stores NULL formation; LM+RM carve-out fires at most once per code under 9v9 1-3-2-3
- [Phase 117]: 117-04: no scroll fix needed; picker fits at 360/390 in both modes (footer bottom 535/640)
- [Phase 117]: D-117-14 check only refuses a 9v9 confirm whose CSV columns contradict the chosen formation; it never infers or switches the formation
- [Phase 117]: IN-01: squad size leaving 9 clears the tournament's match formations (9 to not-9 only); IN-02 fixed by the D-117-14 check with no message change
- [Phase 118]: 118-01: defect 2 not fixed on gsd-core 1.16.0 (null vs Backups & Test Types at tag v5.8); monitor todo stays pending, restamped eighth version
- [Phase 118]: 118-01: gsd-core 1.16.0 installer printed no local-patches notice; CLAUDE.md prediction replaced with observed outcome
- [Phase 118]: 118-02: adopted gates.confirm_transition=false in config.json (mode stays interactive); checkbox grep kept because verify-work's 'marked complete' line is still unconditional; stale-report route is execute-phase, not gsd-verifier
- [Phase 118]: No memory note retired in 118-03: each D-18 duplicate was shrunk to a hook plus a CLAUDE.md pointer because it keeps a memory-only fact or is the target of [[wikilinks]] from out-of-scope notes
- [Phase 118]: On gsd-core 1.16.0, roadmap update-plan-progress no longer flips the phase checkbox before verification passes (#2022 gate); feedback-executor-premature-phase-complete updated accordingly
- [Phase 118]: 118-04: Route A block is the only place that acts on next-phase CONTEXT.md under interactive mode with confirm_transition false; verify-work's /gsd-plan-phase {next} list must be overridden by the discuss-first ls check
- [Phase 119]: 119-04: confirm-step gate is per-player isRegenerating (regenerate rides in mutation variables), not isGenerating, so a first Generate's refetch window still shows its valid link
- [Phase 119]: 119-05: bootstrap-gcp.sh waits for IAM readiness with a bounded read-only list probe (30 x 10s) before the WIF pool create; creates are never retried
- [Phase 120]: D-120: 9v9 signature is non-zero LF/RF minutes; guard is 7v7 only (11v11 unguarded), read via effectiveSquadSize, runs before first write
- [Phase 121]: Tiers computed after the 6-badge cap (unchanged tier code reads the capped list); no D-06 spacing tightening needed, headroom 5px on macOS system-ui (A-04 residual)
- [Phase 122]: Pass-through doc names the CF to ST exception: a CF column in a 7v7 match is stored as ST, not verbatim
- [Phase 124]: 124-01: lastAppeared counts only stats rows with minutes_played > 0; joinedSeason is MIN(season) over any squad (SCHEDULED included), null seasons ignored; both computed in two aggregate queries and carried on every PlayerResponse path; no migration (V19 free)
- [Phase 124]: 124-02: new nullable roster columns set sortDescFirst explicitly, sortUndefined 'last' and sortingFn 'basic'; accessors map null to undefined
- [Phase 124]: Plan 03: pills are Button xs with h-7 px-3 rounded-full overrides; whitespace-normal on the pill container, not the Actions TableCell (BrandTable has no per-column cell class API)
- [Phase 124]: Plan 03: deactivated player name is a plain span in both renderers; PositionBadge is the roster's only badge, ActualRoleBadge deleted
- [Phase 125]: No Railway teardown script or test: dashboard project delete plus gh secret delete RAILWAY_TOKEN (D-01, D-02)
- [Phase 125]: ci-railway.yml gets a PAUSED comment header only; name, triggers, jobs and steps byte-identical (D-05)
- [Phase 125]: SC4 recorded as cancelled-and-lapsing: Railway plan cancelled, paid through 2026-10-28; confirm billing page shows no plan after that date (residual)
- [Phase 126]: 126-01: a stored NULL squad size counts as 7 in the MATCH-16 lock check (D-116-07), so NULL to 7 with matches is accepted and NULL to 9 is refused 409
- [Phase 126]: 126-01: formation-gate ITs moved onto direct repository writes standing in for hand-written SQL; MatchService read-time gate unchanged (D-126-08)
- [Phase 126]: 126-02: attach-mode 7v7 refusal passes existing != null as a boolean into reject9v9ColumnsInA7v7Tournament; create text and predicate unchanged
- [Phase 126]: 126-03: card tiers rank by rounded pct, then raw minutes, then pitch order (CARD-27); TEST-28 R7 is test-only, GetLinkDialog.tsx unchanged
- [Phase 126]: 126-04: Squad Size lock is strict editingTournament?.hasMatches === true; note via FormDescription; stale-form 409 shown through the existing root error (no new error UI)
- [Phase 126]: 126-05: DOC-30 key is requirements-completed (operator option-a, commit ee467626), not requirements; 119-05 stays a named residual
- [Phase 127]: Reused StatsDto.PositionMinuteResponse for lastSeasonPositionMinutes; HAVING SUM(minutes)>0 so a zero-minute newest season is never a last season
- [Phase 127]: [127-02] Player.lastSeasonPositionMinutes required; RosterPage memo uses ?? [] so an API without the field renders empty cells; all-time breakdown query removed from /roster
- [Phase 128]: useCreateMatch invalidates tournaments.all unconditionally (first match flips hasMatches); players.all added to 7 mutations incl. useUpdateTournament; score/status/events hooks excluded (128-01)
- [Phase 128]: 128-02: activity-column accessors return null (not undefined) so nullsLastSortingFn runs; TanStack's default sortUndefined=1 bypasses and negates for desc
- [Phase 128]: 128-02: jersey tiebreak is a hidden pinned trailing key, withheld from TanStack's toggle updater so the third header click still clears the sort
- [Phase 128]: D-128-10 applied: lock note and 409 message keep the trailing period, byte-identical, keep-in-sync comments at both ends
- [Phase 129]: 129-01: SQL_INSTANCE, WIF_POOL and WIF_PROVIDER kept as bare complete identifiers in the values file; false reject beats false accept on a one-way door
- [Phase 129]: Netty findings not-affected: only netty-nio-client brings netty; StorageConfig builds a sync S3Client on UrlConnectionHttpClient, no S3AsyncClient or io.netty use in backend/src
- [Phase 129]: Tomcat/Spring Security findings are not-affected only where the advisory names a feature the repo does not configure; all else on Boot-managed packages is fix (DEP-01), DEP-02 empty at baseline
- [Phase 129]: Frontend: 150 dev findings not-affected by the build-time rule, 11 of 13 runtime findings not-affected (client-only BrowserRouter SPA); DEP-03 = zod 4.3.6 and react-router CVE-2026-53669
- [Phase 129]: brotli-libs CVE-2026-111497 stays fix (DEP-02 backend base, DEP-03 nginx base), not not-affected: no verified evidence the base brotli library is unused
- [Phase 129]: backend-image jar findings identical to backend-deps; rows carry same disposition and reason with Layer jar
- [Phase 129]: SEED-001 go/no-go: NO-GO, going public is fine as-is for the 13 identifiers; seven preconditions to check before the visibility flip (129-SEED-001-ASSESSMENT.md)
- [Phase 130]: 130-01: parent is spring-boot-starter-parent 3.5.16 (highest 3.5.x in Maven Central metadata 2026-10-26); effective Failsafe 3.5.6; IT-count prose dropped rather than updated
- [Phase 130]: 130-02: testcontainers-bom import dropped (Boot 3.5.16 BOM manages 1.21.4 = latest 1.x); six BOM property overrides (tomcat, jackson-bom, postgresql, log4j2, httpcore5, httpclient5) each with CVE + drop-condition comment; netty-nio-client excluded
- [Phase 130]: D-02: fix brotli-libs CVE-2026-111497 in the phase via RUN apk upgrade --no-cache brotli-libs in the backend runtime stage; floating tags stay unpinned (D-08); drop when base ships >= 1.2.1-r0
- [Phase 131]: Plan 01 baseline: vitest 53 files / 673 tests green pre-upgrade; token view captured via iframe from read-only GET /api/player/{id}/token (Plan 04 repeats); /matches/17 at 390px overflows pre-existing (scrollWidth 407)
- [Phase 131]: 131-02: tree refreshed with npm 11.21.1 via npx because npm 11.5.1 crashes (edgesOut) on any vitest 4.1.x install; lockfileVersion unchanged
- [Phase 131]: Plan 03 Task 2 (user): fix-in-phase, RUN apk upgrade --no-cache brotli-libs in frontend/Dockerfile runtime stage for CVE-2026-111497
- [Phase 131]: Plan 03: curl/libcurl 8.22.0-r0 image findings triaged not-affected (R2, curl never run); user to confirm or widen apk line
- [Phase 132]: 132-01: trivy is always the pinned sha256-verified tarball, never a PATH binary, so a local close-step pass equals a CI pass
- [Phase 132]: Close-procedure security scan is step 0 so steps 1-7 keep their cited numbers
- [Phase 134]: 134-01: value gate counts every needle per file against HEAD (not added-line grep); --last-commit checks the commit only
- [Phase 134]: 134-01: measurement, apply and gate share one Python re bytes engine reading the filter-repo-syntax list; SELF-LEAK scan on every output
- [Phase 134]: Plan 02: team form names FULL/WORDS/SLUG/ABBR; NARROW before X = two fixed-width look-behinds; exclusions path-scoped, subtract HEAD/worktree counts only
- [Phase 134]: 134-03: TEAM_SLUG is real (production custom-domain host), no NARROW rule; 0 of 39 TEAM_SLUG HEAD files behavior-bearing
- [Phase 134]: 134-03: TEAM_ABBR matches 12 HEAD binary files and package-lock.json; Phase 135 must decide binary handling for --replace-text
- [Phase 134]: TEAM_ABBR HEAD residue (lockfile integrity coincidence + 12 binaries) carried to Phase 135; NAME reads 0 at HEAD
- [Phase 135]: D-02 fakes: project id example-project-000000, project number 000000000000, host hash example000; D-08 verdict: older test-game-9v9.csv already fabricated, stays out of the substitution map
- [Phase 135]: 135-02: single filter-repo run (410s) rewrote 3708 commits and 43 tags from a proven mirror backup; HEAD tree equals prediction; operator go recorded
- [Phase 135]: 135-05: .planning/seeds/ allow-listed in doc-links ALLOW_ABSENT; the emptied directory read dead in a clean checkout
- [Phase 136]: D-04 force-push of main + 43 tags run after operator go; pushed 7b7cbbfe; remote equals 44 local refs (forced=36 same=0 new=8)
- [Phase 136]: 136-06: PG16 client step in test-scripts (not runner pin) and libxslt apk upgrade fix the two CI defects; pushed 196d3957 as an ordinary fast-forward after operator go
- [Phase 136]: OPS-28 met on its written-down branch: 105 of 105 sampled pre-rewrite commits ever on GitHub still served by SHA; Support purge filed 2026-11-13 (pending); going public blocked on Support confirmation plus a 0-fetchable full commit-map sweep
- [Phase 136]: 136-04: Phase 135 backup deleted at the operator's go (2026-11-13); .git/filter-repo removed, reflog expired, unreachable pruned; all 26,771 objects measured at 0 (OPS-24, OPS-26)
- [Phase 136]: The done-docs push for DOC-34 was an ordinary fast-forward run from the interactive session after the operator's go; only the D-04 push was forced
- [Phase 136]: CLAUDE.md records the v6.2 rewrite in one section, Git history: rewritten in v6.2, before Design Findings
- [Phase 137]: RANK_ORDINALS extended in place to five entries; no other production change (D-02/D-03/D-05 untouched)

## Hand-trimmed 2026-11-22 (quick task 261122-wwu, moved verbatim from STATE.md)

### Milestone History and Open Gaps (hand-written at the v4.3, v4.4 and v5.1 closes)

## Milestone History — v5.1 (closed 2026-09-19)

Full record: `.planning/milestones/v5.1-ROADMAP.md`, `v5.1-REQUIREMENTS.md`,
`v5.1-MILESTONE-AUDIT.md`, and the per-phase directories under `v5.1-phases/`. MILESTONES.md
carries the shipped summary, stats, known gaps and the closeout note.

4 phases (96–99), 11 plans, 25 tasks, 8/8 requirements, continuing numbering from v5.0's Phase 95.
`config.json` sets `granularity: "coarse"` (2–4 phases). No research pass ran for this milestone.
Phase 99 was added mid-milestone out of Phase 96's UAT, not at initial scoping. Closeout
`override_closeout`: 0 newly acknowledged, 2 carried forward. All four phases read
`verification: stale` at close — diagnosed as shared-`covered_files` digest drift, not unverified
work; all four `VERIFICATION.md` files read `status: passed`. Milestone audit **tech_debt with 0
blockers**.

The phase table below is the **as-scoped** record, kept verbatim. Where it names an open decision
or a "likely Flyway V16", read the archived REQUIREMENTS.md for how it actually resolved — D-96-02
made the translation forward-only with no backfill and no migration, so **V16 remains free**.

| Phase | Requirements | Note |
|-------|--------------|------|
| 96 — Position Vocabulary & Import Translation | POS-07, IMPT-13 | `LCM`/`RCM` added as advanced midfielders beside CAM, across both vocabulary sources (`Position.java`, `types/player.ts`), both drift guards, `POSITION_GROUP`, `PITCH` coordinates, and `COLUMN_RANK`; SubTime `LF`/`RF` import rows translate to `LCM`/`RCM`, `LM`/`RM` unchanged. Likely Flyway **V16**, following the V14 `LW`/`RW` precedent. **Open decision, not yet resolved:** whether to backfill existing production `LF`/`RF` rows in `player_match_position_minutes` or translate only new imports going forward — settle in `/gsd-discuss-phase 96` (see REQUIREMENTS.md scope notes). |
| 97 — CSV Import — OUT-only Substitution | IMPT-14 | Independent of Phase 96 — no shared vocabulary, coordinate, or file overlap. A `Sub:` line with only an outgoing player (e.g. `Archie OUT`) imports as a player-off event instead of failing with `missing ' IN '`; minutes already come from the CSV stats rows, so this is event-model + timeline rendering only, not minute accounting. |
| 98 — Player Card & Mobile Polish | CARD-20, STAT-17, ROST-10 | Sequenced after Phase 96 — STAT-17 verifies the pitch diagram Phase 96 adds `LCM`/`RCM` dots to. CARD-20 closes `.planning/todos/pending/2026-09-14-tradingcard-tournament-filter-auth-divergence.md` (option 2, converge both auth modes on played-in tournaments). STAT-17 and ROST-10 are layout fixes requiring real-browser verification at 360px/390px — jsdom cannot observe layout. |
| 99 — Position Vocabulary Reorder | POS-08 | Added mid-milestone from Phase 96's UAT, not at initial scoping. One pitch-faithful order — `GK, LB, LCB, CB, RCB, RB, CDM, LM, CM, RM, LCM, CAM, RCM, LW, RW, ST` — applied to BOTH `POSITIONS`/`Position.java` and `COLUMN_RANK`, which are separate maps today. Order verified against live `PITCH` coordinates (y descending, then x ascending, back line as one band), so it is derivable from geometry rather than preference. Also changes three surfaces Phase 96 asserts it did not touch: `PlayerTradingCard`'s `indexOf` sort, `PlayerStatsTable`'s chips, and player-view badge order via enum ordinal — all need real-browser checks. Amends or supersedes D-96-07. |

Phase 97 has no ordering dependency on Phase 96 or 98; Phase 98 depends on Phase 96 for STAT-17
only; Phase 99 depends on Phase 96 for the 16-code vocabulary it reorders. Full detail (goals,
success criteria): `.planning/milestones/v5.1-ROADMAP.md`.

## Milestone History — v4.4 (closed 2026-09-07)

Full record: `.planning/milestones/v4.4-ROADMAP.md`, `v4.4-REQUIREMENTS.md`,
`v4.4-MILESTONE-AUDIT.md`, the per-phase directories under `v4.4-phases/`, and the sketches under
`v4.4-sketches/`. MILESTONES.md carries the shipped summary, known gaps, and process outcomes.

4 phases (88–91), 15 plans, 40 tasks, 12/12 requirements. Closeout `verified_closeout`:
0 newly acknowledged, 3 carried forward from the v4.3 close. Milestone audit **passed** — 4/4
phases verified, integration clean, 0 broken flows. First milestone where all four phases carry a
`VALIDATION.md`, though three record `nyquist_compliant: false` deliberately under the calibration
rules. v4.4 ran without its own research pass, like v4.1–v4.3; scope was the operator's
"everything except the SEEDs" — the stats work v4.3 held back, widened into a product pass, plus
the four debt items carried out of the v4.3 close.

**This close archived `.planning/sketches/` for the first time**, executing the classification
table Phase 91 wrote. Sketches 001–009 → `.planning/milestones/v4.4-sketches/`; the version prefix
records when the directory was archived, not each sketch's own milestone.

<details>
<summary>v4.3 (closed 2026-08-31)</summary>

4 phases (84–87), 28 plans, 77 tasks, 12/12 mapped requirements (+2 satisfied before start).
Closeout `override_closeout`: 3 items acknowledged, 2 carried forward from the v4.2 close.
v4.3 ran **without its own research pass** (`research_enabled: false`) — an internal debt-paydown
milestone with no new domain. Scope came from `.planning/todos/pending/`, three deferred candidates
promoted from PROJECT.md, and one Phase 80 residual. Same posture as v4.1 and v4.2.

</details>

## Open Gaps Carried Forward

- **`.planning/todos/pending/` holds five todos.** The full scrub of real players' (minors') names
  and the real team name from HEAD and all history
  (`2026-11-03-scrub-minors-names-from-head-and-history.md`) was closed by Phase 136 (DOC-34) into
  `todos/completed/`. Also pending: the stale archived verification reports, the Postgres 18 upgrade
  exploration and the post-close `local/` scratch review (done 2026-11-15, now in `todos/completed/`); those three (with the make-public todo
  below) were acknowledged at the v6.2 close (see Deferred Items). New 2026-11-05: making the repo
  public with a license (`2026-11-05-make-repo-public-with-license.md`, operator call: a later
  milestone, after v6.2). The gsd-core monitor
  (`2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md`), `resolves_phase: null` and
  tooling-only, carried as an acknowledged item. The dated operator check
  `2026-10-28-confirm-railway-billing-shows-no-plan.md` (Phase 125 named residual) was closed on
  2026-11-01 during the v6.1 audit: the 2026-10-28 billing read $0.00, and the todo is in
  `todos/completed/`. The CLAUDE.md version-staleness todo was closed
  by v5.4 Phase 107, and the `MultiSelectDropdown` crop todo by v5.6 Phase 110 (VIEW-16). Both are
  in `todos/completed/`. The gsd-core monitor todo is also where gsd-core's `milestone_name` read-path defect stays under test until upstream fixes it (Phase 133, D-10).


### Carried Forward (roadmap-scoping notes for shipped milestones, and standing facts now kept in CLAUDE.md)


- **v6.2 roadmap (created 2026-11-05).** Three phases, 11/11 requirements mapped, no research pass.
  `config.json` says `granularity: coarse` (2–4 phases), and the order follows the work: measure and
  scrub HEAD, rewrite history locally, then publish. Phase 134 (PRIV-01, PRIV-02) builds the
  counts-only measurement in `local/` and replaces the real player names and team name in HEAD with
  the synthetic Riverbend FC set from `scripts/seed-demo.sql` as ordinary commits, with the frontend
  gate, `mvn -B verify` and every `scripts/__tests__` suite green. Phase 135 (PRIV-03, SEC-05, DOC-33)
  takes a mirror backup, rewrites history with git filter-repo (names, team name, the 13 GCP identity
  values, the old screenshot and CSV blobs, commit messages), re-measures to 0, repoints the tracked
  SHA citations from filter-repo's commit-map and archives SEED-001. Phase 136 (OPS-24 to OPS-28,
  DOC-34) is the force-push of `main` and the 43 tags with explicit operator approval at that step,
  one Cloud Run dispatch, the GitHub-side residue question, backup deletion, local cleanup and the
  done-docs. OPS-24 maps to Phase 136, not 135: the backup is made in 135 but only deleted once the
  publish is verified, so the requirement is true only then. Nothing is pushed before Phase 136, and
  visibility stays private. Standing rule for all three phases: no real player name, real team name
  or GCP identity value in any tracked file, commit message or planning artifact; counts, paths and
  labels only. No phase has a `CONTEXT.md` yet, so the next step for each is `/gsd-discuss-phase`,
  not `/gsd-plan-phase`. No phase carries a `**UI hint**: yes`. The make-the-repo-public todo is
  out of scope by operator call.

- **v6.1 roadmap (created 2026-10-24).** Five phases, 10/10 requirements mapped, no research pass.
  `config.json` says `granularity: coarse` (2–4 phases); five is the floor the operator's constraints
  leave (baseline, backend, frontend, gate, residuals), so SEC-04 and DOC-32 are folded into Phase 129
  and DOC-31 into Phase 131 instead of getting phases of their own. Phase 129 (SEC-01, SEC-04, DOC-32)
  is the "know" phase and writes documents only: the trivy baseline of the backend and frontend
  dependencies and both runtime images with every finding triaged, the SEED-001 identity inventory
  with a go/no-go and no history rewrite, and the CLAUDE.md rule 2 split, which lands first so it
  governs every later review. Phases 130 (DEP-01, DEP-02: Spring Boot 3.4.3 to the latest 3.5.x,
  `mvn -B verify` with all ten ITs) and 131 (DEP-03, DOC-31: `npm run lint && npm run test && npm run build`
  plus a real-browser pass) both depend only on 129 and are separate stacks, each deployed and
  revertible alone. Phase 132 (SEC-02, SEC-03) follows both so the trivy gate starts green: a job in
  the Cloud Run workflow that `deploy` needs, plus a scan step in the CLAUDE.md close procedure. The
  failsafe-binding guard already requires `deploy`'s `needs` to equal every other job. Phase 133
  (DEBT-01) sweeps PROJECT.md's carried-forward residuals to empty. No phase has a `CONTEXT.md` yet,
  so the next step for each is `/gsd-discuss-phase`, not `/gsd-plan-phase`. No phase carries a
  `**UI hint**: yes`. The README Node todo is DOC-31; the Railway billing todo and the gsd-core
  monitor todo are out of scope by operator call.

- **v6.0 roadmap (shipped 2026-10-23; Phase 128 added from the first audit).** Four phases at scoping, 19/19 requirements mapped; Phase 127 (ROST-25) added later from the Phase 124 UAT follow-up,
  `granularity: coarse`. Phase 123 (POS-12, POS-13, POS-14) removes preferred positions end to end
  and drops `player_positions` in Flyway **V18** after an operator export to an untracked local file,
  so **V19** is next once it lands. The table is not only app code: `scripts/__tests__/db-migration.integration.test.sh`
  hard-codes 12 application tables and a `player_positions` row count (and its assertion count is
  self-checked against `scripts/__tests__/README.md`), and `scripts/seed-demo.sql` truncates and
  inserts into it, so both change with V18, as does CLAUDE.md's Database section. Phase 124
  (ROST-19 to ROST-24) depends on 123: group colors move to Actual Positions, row actions become text
  pills under a centered header, plus Last appeared, a season tag, and a deactivated name that is not
  focusable. The data source for Last appeared and the season tag (new API fields or derived
  client-side) is a discuss-phase decision. Phase 125 (OPS-21 to OPS-23) is the Railway teardown:
  runbook, type-the-name-guarded script, paused docs, and an operator-run teardown on the live
  project. `ci-railway.yml` is pinned by the CI guard suites, so "paused" is a comment or description
  edit only. The new runbook and script paths stay un-backticked in ROADMAP.md and STATE.md until
  they exist, because the doc-links gate scans both files. Phase 126 (IMPT-21, TEST-27, CARD-27,
  MATCH-16, TEST-28, DOC-29, DOC-30) is the residuals paydown. Phases 123, 124 and 126 carry
  `**UI hint**: yes` and need the CLAUDE.md frontend gate plus a real-browser check (jsdom cannot
  observe layout); 123 and 126 also need `mvn -B verify`. Phase 125 carries `**UI hint**: no`.
  Phases 125 and 126 are independent of 123/124 and of each other. No phase has a `CONTEXT.md` yet,
  so the next step for each is `/gsd-discuss-phase`, not `/gsd-plan-phase`; for 123, 124 and 126
  `/gsd-ui-phase` then sits between discuss and plan.

- **v5.9 roadmap (shipped 2026-10-09).** Four phases, 14/14 requirements mapped, `granularity: coarse`.
  Phase 116 (POS-09, POS-10, POS-11, IMPT-15, IMPT-16): LW/RW move to the fwd group and the forward
  line orders LW, ST, RW, which re-opens Phase 99's pitch-faithful order (it lives in `Position.java`
  / `POSITIONS`, `COLUMN_RANK`, the card `indexOf` sort and the enum-ordinal badge order, so all
  need a real-browser check). Flyway **V16** rewrites `player_match_position_minutes` LB to LCB and
  RB to RCB for every format, and CM to CDM only where the match's tournament has
  `squad_size` 9 (7v7 CM stays; Preferred Positions untouched). Imports translate the same way.
  Today's translation is the `POSITION_CODE_TRANSLATION` constant in `CsvImportService.parse()`
  (LF/RF to LCM/RCM, D-96-04), but create mode parses before a tournament is picked, so the
  format-aware part must apply once the tournament is known (attach mode already knows it at parse).
  Phase 117 (IMPT-17, IMPT-18) depends on 116: an options assessment, an operator decision gate
  (formation picker vs alternatives), then the build; a persisted formation would need V17. Phase
  118 (TOOL-03, TOOL-04, DOC-25) is the gsd-core 1.15.0 to 1.16.0 upgrade on its own, Phase 107 as
  the worked example, from pending todo
  `2026-10-05-upgrade-gsd-core-to-1-16-0-and-re-check-claude-md-claims.md`; docs and probes only
  (calibration rules 1 and 5). Phase 119 (OPS-20, DOC-26, ROST-17, ROST-18) is the four residuals;
  OPS-20 is an operator-run checkpoint on a throwaway GCP project. Phases 116, 117 and 119 carry
  `**UI hint**: yes` and need the CLAUDE.md frontend gate plus a real-browser check (jsdom cannot
  observe layout); 116 and 117 also need `mvn -B verify`. Phase 118 carries `**UI hint**: no`.
  Phases 118 and 119 are independent of 116/117 and of each other. No phase has a `CONTEXT.md` yet,
  so the next step for each is `/gsd-discuss-phase`, not `/gsd-plan-phase`; for 116, 117 and 119
  `/gsd-ui-phase` then sits between discuss and plan.

- **v5.8 roadmap (shipped 2026-10-04).** Two independent phases, 5/5 requirements mapped,
  `granularity: coarse` (paydown only: no product, backend or schema change, V16 still free).
  Phase 114 (OPS-19, DOC-24) edits `scripts/bootstrap-gcp.sh` (add `--backup-start-time=10:00` to
  the section 7 `gcloud sql instances create`) and `docs/CLOUD-RUN-SETUP.md` (an A-2 note plus a
  verify step, and the same flag in the troubleshooting-table `create` command). There is no test or
  guard over the script (calibration rule 1), and the live instance was already patched by the
  operator on 2026-10-04 (`enabled: true`). Phase 115 (TEST-24, TEST-25, TEST-26) adds
  a new `tsconfig.test.json` as a third reference in `frontend/tsconfig.json` so `tsc -b` covers
  the test files with no workflow edit, fixes the latent errors (27 in 8 files at the 2026-10-02
  probe; re-count at execution), and ends with an operator-run push plus `workflow_dispatch` of the
  Cloud Run workflow (TEST-26). That proof must come after TEST-24 and TEST-25 land, and a green run
  also deploys. Both phases carry `**UI hint**: no`. Phase 115 needs the CLAUDE.md frontend gate
  (`npm run lint && npm run test && npm run build`). Neither phase has a `CONTEXT.md` yet, so the
  next step for each is `/gsd-discuss-phase`, not `/gsd-plan-phase`.

- **v5.7 roadmap (shipped 2026-10-02).** Two sequential phases, 9/9 requirements mapped,
  `granularity: coarse` (frontend plus docs only, no schema change, V16 still free). Phase 112
  (ROST-13, ROST-14, ROST-15, ROST-16) touches `frontend/src/features/roster/` only: a new
  `PlayerAvatarLink` used at the two call sites (`columns.tsx` photo cell, `PlayerTable.tsx` card
  row), with `PlayerAvatar.tsx` untouched because other screens reuse it. The avatar link is a
  pointer-only duplicate of the name link (`aria-hidden` + `tabIndex={-1}`), and a deactivated
  player's avatar renders bare, with no link. Needs a real-browser check at 1280px and 360-390px
  (jsdom cannot observe layout). Phase 113 (DOC-19, DOC-20, DOC-21, DOC-22, DOC-23) edits
  README.md, CLAUDE.md and `docs/images/*.png`, and depends on 112 so the roster screenshot shows
  the final UI. It ends by dropping `futbold_demo` (on disk now) and running `doc-links.test.sh`
  in a clean worktree. Phase 112 carries a `**UI hint**: yes`. Neither phase has a `CONTEXT.md`
  yet, so the next step for each is `/gsd-discuss-phase`, not `/gsd-plan-phase`.

- **v5.5 roadmap (shipped 2026-09-27).** Two phases, 5/5 requirements mapped, `granularity: coarse`
  (frontend-only, no schema change, V16 still free). Phase 108 (VIEW-10, VIEW-11) touches
  `frontend/src/features/player-view/PlayerViewHeader.tsx` only — h1 player name + jersey, and
  moving the Tournaments button onto the player row so the team name never clips at 360/390px
  (real-browser check required, jsdom cannot observe truncation). Phase 109 (VIEW-12, VIEW-13,
  VIEW-14) touches `frontend/src/features/player-detail/PlayerDetailPage.tsx`'s `activeView` state
  (extend `'stats' | 'card'` to include `'pitch'`) plus the pitch diagram currently embedded in
  `PositionBreakdownTable.tsx`'s `PitchView` (per-player grid, `/stats`-only today) and the shared
  `useStatsFilterDefaults` / `STATS_FILTER_OPTIONS` (`frontend/src/lib/statsFilterOptions.ts`) —
  `playerViewApi.getStats(token, params)` / `getManagerStats(playerId, params)` already return
  `positionBreakdown`, so no backend change is needed. Independent of Phase 108 (different files).
  Both phases require the CLAUDE.md frontend gate (`npm run lint && npm run test && npm run
  build`); Phase 108 additionally requires a real-browser 360px/390px check. Neither phase has a
  `CONTEXT.md` yet — the next step for each is `/gsd-discuss-phase`, not `/gsd-plan-phase`.

- **v5.4 roadmap (shipped 2026-09-26).** Three phases, 7/7 requirements mapped, `granularity: coarse`.
  Phase 105 (STAT-20, STAT-21, TEST-23) touches `TopPerformersTable`/`rankPlayers`/`PerformerRank`
  only. Phase 106 (MATCH-13, MATCH-14, MATCH-15) touches `MatchEventTimeline` only — the MATCH-15
  refactor is sequenced before/with MATCH-13 so the new `aria-live` span lands on the refactored
  message structure rather than being bolted onto the early-return shape it replaces; MATCH-14's
  real-browser check comes after both are implemented. Phase 107 (DOC-18) is docs-only and
  independent of the other two. Phases 105 and 106 both require the CLAUDE.md frontend gate
  (`npm run lint && npm run test && npm run build`) and phase 106 additionally requires a real
  browser check (jsdom cannot observe the substitutions-hidden layout). No phase has a
  `CONTEXT.md` yet — the next step for each is `/gsd-discuss-phase`, not `/gsd-plan-phase`.

- **The deploy gates now gate (v4.3).** `mvn --batch-mode verify` — what both CI workflows run —
  executes all seven `*IT.java` Testcontainers classes and fails the build when one fails, with
  `failIfNoTests=true` so a zero-IT run fails loudly instead of reporting a silent green. All seven
  green, zero quarantined. Proven cold on Railway CI/CD run
  [32923081416](https://github.com/jaimegag/futbold/actions/runs/32923081416): `test-backend` 108s
  against a 30s pre-phase baseline — a **+78s delta**, well under the +180s shared-container
  refactor bar, so that refactor is **not** justified today. `mvn -B test` stays the fast unit-only
  path (`*Test.java`, no Docker). See CLAUDE.md § Testing & Verification for the by-name IT state.

- **Bash suite posture (v4.3 close):** **12** suites on disk, every one invoked by the
  `test-scripts` job of both `ci-cloudrun.yml` and `ci-railway.yml`, every one executable, and every
  one self-checking its **runtime** assertion count against `scripts/__tests__/README.md` via
  `verify_own_assertion_count`. The central `[D-14]` re-run loop is deleted; the property is now
  composed per suite. Proven adversarially in 85-05, not just observed.

- **`scripts/__tests__/` proportionality is per-suite, not a shared ceiling (Phase 89, D-89-11).**
  CLAUDE.md calibration rule 3 carries no repository-wide number; `failsafe-binding.test.sh` is
  named there as the one plainly disproportionate suite (2,134 lines, re-derive with `wc -l` before
  trusting any figure), not brought under a threshold. **v5.0 Phase 95 (TEST-20) is the paydown
  attempt** — corpus machinery only, verdict functions untouched.

- **Deploy-path duplication is closed (v4.3, Phase 86).** `scripts/deploy-cloudrun.sh` now runs the
  same `ci-verify-backend-origin.sh` fail-closed gate CI runs, unconditionally, immediately before
  the frontend Docker build; `_parse_db_url` refuses `host`/`hostaddr`/`port`/`dbname`/`service`
  query parameters case-insensitively **before** either prod importer opens a connection; and
  `ci-wiring.test.sh`'s `[RUN-06]` block proves backend/frontend `--min-instances` cannot drift
  between `scripts/deploy-cloudrun.sh` and `ci-cloudrun.yml`. `BACKEND_URL` and `VITE_API_URL`
  deliberately keep their names.

- **Backend hygiene** (v4.2 BACK-02/BACK-03, reconfirmed at v4.3 scoping): zero
  `@MockBean`/`@SpyBean` in `backend/src` (guarded by `NoDeprecatedMockAnnotationsTest`);
  `Player.java` carries `@Builder.Default` on both `positions` and `active` (guarded by
  `PlayerBuilderDefaultsTest`).

- **Frontend test posture (v4.3 close):** 36 test files / 329 tests. Run the full suite with
  `--no-file-parallelism` — the default parallel run is flaky on this box. `npm run build`
  (`tsc -b && vite build`) is the deterministic type-check signal, green at 2,375 modules. The
  CLAUDE.md gate is mandatory for any plan touching `frontend/`:
  `cd frontend && npm run lint && npm run test && npm run build`. **Both v5.4 Phase 105 and Phase
  106 touch `frontend/` — the gate applies to each.**

- **Backend runs always-warm** on Cloud Run (`min-instances=1`, Scenario D, v3.5); frontend stays
  scale-to-zero. Both platforms deploy **manually only** (`workflow_dispatch`), and both gate
  `deploy` on an identical `test-backend` / `test-frontend` / `test-scripts` job set.

- Migration scripts: `db-export-railway.sh` / `db-export-cloudsql.sh` (exporters);
  `db-import-cloudsql.sh` / `db-import-railway.sh` / `db-import-local.sh` (importers). Both prod
  importers source the single shared guard `scripts/lib/confirm-target.sh` (Phase 77, hardened
  Phase 78, query-string rejection added Phase 86).

- **15 Flyway migrations applied (V1–V15); next is V16.** No schema work in v5.1 or v5.2; **v5.4
  has no schema change in scope either — V16 stays free.** **v5.9 Phase 116 takes V16 (the
  match-history backfill); V17 is next after it.**

- **Shared frontend components:** `BrandTable` (`components/ui/brand-table.tsx`) and `PageShell`
  (`components/layout/PageShell.tsx`) own the table treatment and page shell; all seven manager
  pages consume them. `ImportHistoryTable`/`ImportPreviewTable` consume the shared *constants*
  in place rather than swapping in `BrandTable`, which is `hidden md:block` and would remove them
  on phones (v4.3 UX-13, following the `LeagueStandingsTable` precedent).

- **Two rules v4.3 wrote into CLAUDE.md, both learned the expensive way:** the five
  **test/guard calibration rules** (guard accidents, never owner sabotage; one gap-closure round
  then named residuals; a guard may not outgrow what it guards; threat registers scale to the app;
  don't build a checker for the checker), and the **computed-`display`** rule — check computed
  `display`, not the tag, before bounding text on any element, and assert the **negative** in the
  test.

- **`useCanWrite()` and `TournamentDetailPage`'s read-only threading already exist** (v4.0/v4.2).
  `useCanWrite()` returns true only for `role === 'MANAGER'` (fail-safe), and standings/matches/
  bracket already honour it. **v5.0 Phase 93 (VIEW-07/08) is a reachability fix, not new read-only
  UI** — the blockers are `ProtectedRoute` wrapping both routes and `/api/tournaments` not being
  token-reachable. The `/api/player/{token}/**` prefix is already `permitAll` + interceptor-guarded
  and already serves a tournaments list (Phase 50/v3.0), so there's an established pattern to
  extend.

- **CARD-F1** (two duplicate three-way stats-filter implementations) was closed in v5.3 Phase 103
  via the single `useStatsFilterDefaults` hook — no longer open debt.

- **v5.2 ROST-11 is a sort-precedence change in TanStack Table's `getSortedRowModel`**
  (`PlayerTable.tsx`), not a styling change — the existing deactivated-row styling
  (`opacity-60`, `bg-muted/30`, struck-through name) stays as-is. A fix applied to the row array
  before the table would be defeated by the first header click; the fix must live in the sort
  itself so both the desktop table and the `md:hidden` card stack (same `table.getRowModel().rows`)
  inherit it.


### Performance Metrics rows (phases 78-137)

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 78 P01 | 25min | 3 tasks | 4 files |
| Phase 78 P02 | 30min | 3 tasks | 2 files |
| Phase 78 P03 | ~20min | 3 tasks | 1 files |
| Phase 79 P01 | 35min | 2 tasks | 2 files |
| Phase 79 P02 | ~15min | 2 tasks | 3 files |
| Phase 79 P03 | 15min | 2 tasks | 3 files |
| Phase 79 P04 | 10min | 2 tasks | 1 files |
| Phase 79 P05 | ~7min (+ operator checkpoint window) | 5 tasks | 5 files |
| Phase 80 P01 | 9min | 2 tasks | 6 files |
| Phase 80 P02 | 28min | 3 tasks | 8 files |
| Phase 80 P03 | ~14min active (+ operator checkpoint window) | 4 tasks | 8 files |
| Phase 81 P01 | 13min | 2 tasks | 2 files |
| Phase 81 P02 | 5min | 2 tasks | 2 files |
| Phase 82 P01 | 18min | 2 tasks | 3 files |
| Phase 82 P02 | ~15min | 3 tasks | 9 files |
| Phase 83 P01 | ~35min | 3 tasks | 1 files |
| Phase 83 P02 | ~10min | 3 tasks | 5 files |
| Phase 83 P03 | 15min | 3 tasks | 3 files |
| Phase 84 P04 | 32min | 3 tasks | 6 files |
| Phase 84 P05 | ~25min | 3 tasks | 5 files |
| Phase 84 P06 | ~20min | 2 tasks | 2 files |
| Phase 84 P07 | ~15min | 3 tasks | 3 files |
| Phase 84 P08 | ~15min | 2 tasks | 1 files |
| Phase 84 P09 | ~25min | 3 tasks | 4 files |
| Phase 84 P10 | 28min | 3 tasks | 2 files |
| Phase 84 P11 | 15min | 3 tasks | 2 files |
| Phase 84 P12 | ~25min | 3 tasks | 4 files |
| Phase 84 P13 | 35min | 2 tasks | 2 files |
| Phase 84 P14 | ~40min | 3 tasks | 2 files |
| Phase 84-failsafe-binding-it-quarantine P15 | ~110min | 3 tasks | 1 files |
| Phase 84-failsafe-binding-it-quarantine P16 | ~95min | 3 tasks | 1 files |
| Phase 84 P17 | 55min | 2 tasks | 3 files |
| Phase 85 P01 | ~15min | 3 tasks | 2 files |
| Phase 85 P02 | 10min | 2 tasks | 2 files |
| Phase 85 P03 | ~5min | 3 tasks | 9 files |
| Phase 85 P05 | ~15min | 2 tasks | 0 files |
| Phase 85 P06 | ~13min | 3 tasks | 3 files |
| Phase 86 P01 | ~25min | 3 tasks | 6 files |
| Phase 86 P02 | ~35min | 3 tasks | 8 files |
| Phase 87 P01 | ~15min | 2 tasks | 5 files |
| Phase 87 P02 | ~20min | 3 tasks | 6 files |
| Phase 88 P01 | 25min | 2 tasks | 2 files |
| Phase 88 P02 | ~20min | 3 tasks | 6 files |
| Phase 89 P01 | 27min | 3 tasks | 2 files |
| Phase 89 P02 | 35min | 2 tasks | 2 files |
| Phase 89 P03 | ~33min | 3 tasks | 5 files |
| Phase 90 P01 | 40min | 2 tasks | 2 files |
| Phase 90 P02 | 15min | 2 tasks | 3 files |
| Phase 90 P03 | 50min | 3 tasks | 2 files |
| Phase 90 P04 | 35min | 3 tasks | 2 files |
| Phase 90 P05 | 30min | 3 tasks | 9 files |
| Phase 90 P06 | ~35min | 3 tasks | 2 files |
| Phase 90 P07 | ~40min | 3 tasks | 4 files |
| Phase 91 P01 | 20min | 2 tasks | 3 files |
| Phase 91 P02 | 25min | 3 tasks | 11 files |
| Phase 92 P01 | ~50min | 3 tasks | 14 files |
| Phase 92 P02 | 30 min | 3 tasks | 4 files |
| Phase 92 P03 | ~20min | 2 tasks | 2 files |
| Phase 93 P01 | ~45min | 3 tasks | 11 files |
| Phase 93 P02 | ~35min | 3 tasks | 10 files |
| Phase 93 P03 | ~30min | 3 tasks | 6 files |
| Phase 94 P01 | ~40m | 2 tasks | 7 files |
| Phase 94-matches-view-rework P02 | ~15 min | 2 tasks | 4 files |
| Phase 94 P03 | ~35min (Tasks 1-2) + ~15min (Task 3 staging) | 3 tasks | 2 files |
| Phase 95 P01 | 55min | 3 tasks | 1 files |
| Phase 95 P02 | 95min | 3 tasks | 3 files |
| Phase 95 P03 | 25min | 3 tasks | 0 files |
| Phase 96 P01 | 9min | 2 tasks | 9 files |
| Phase 96 P02 | ~28min | 3 tasks | 4 files |
| Phase 97 P01 | ~65min (Task 2 active ~25min) | 2 tasks | 6 files |
| Phase 97 P02 | ~12min | 2 tasks | 2 files |
| Phase 98 P01 | 20min | 3 tasks | 7 files |
| Phase 98 P02 | 8min | 2 tasks | 4 files |
| Phase 98 P03 | 40min | 2 tasks | 5 files |
| Phase 99 P01 | ~15min | 2 tasks | 5 files |
| Phase 99 P02 | ~15min | 2 tasks | 2 files |
| Phase 99 P03 | ~15min | 2 tasks | 3 files |
| Phase 100 P01 | 19min | 3 tasks | 5 files |
| Phase 100 P02 | ~10min | 2 tasks | 3 files |
| Phase 101 P01 | ~25min | 3 tasks | 1 files |
| Phase 101 P02 | ~10min | 2 tasks | 2 files |
| Phase 101 P03 | ~20min | 2 tasks | 2 files |
| Phase 101 P04 | ~35min | 3 tasks | 2 files |
| Phase 102 P01 | ~50min | 2 tasks | 2 files |
| Phase 103 P01 | ~25min | 3 tasks | 9 files |
| Phase 104 P01 | 45min | 3 tasks | 4 files |
| Phase 104 P104-02 | ~25min+checkpoint+~20min | 3 tasks | 1 files |
| Phase 105 P01 | ~10min | 2 tasks | 2 files |
| Phase 106 P01 | ~10min | 2 tasks | 2 files |
| Phase 107 P01 | ~55min | 3 tasks | 2 files |
| Phase 107 P02 | ~30min | 2 tasks | 1 files |
| Phase 108 P01 | ~20min | 2 tasks | 4 files |
| Phase 109 P01 | 55min | 3 tasks | 6 files |
| Phase 109 P02 | ~15min | 2 tasks | 4 files |
| Phase 110 P03 | ~20min | 2 tasks | 5 files |
| Phase 111 P01 | ~10min | 3 tasks | 2 files |
| Phase 112 P01 | 4 min | 2 tasks | 4 files |
| Phase 113 P02 | 12min | 3 tasks | 2 files |
| Phase 114 P01 | 1 min | 3 tasks | 2 files |
| Phase 115 P01 | 82 min | 3 tasks | 10 files |
| Phase 115 P02 | 10min | 2 tasks | 0 files |
| Phase 116 P02 | 4 min | 3 tasks | 5 files |
| Phase 116 P03 | 8 min | 2 tasks | 7 files |
| Phase 116 P01 | ~45min | 3 tasks | 4 files |
| Phase 117 P01 | 4 min | 2 tasks | 7 files |
| Phase 117 P03 | 12 min | 2 tasks | 4 files |
| Phase 117 P02 | 20 min | 3 tasks | 6 files |
| Phase 117 P04 | 25min | 3 tasks | 0 files |
| Phase 117 P05 | 14 min | 4 tasks | 7 files |
| Phase 118 P01 | 20min | 3 tasks | 3 files |
| Phase 118 P02 | single session | 2 tasks | 3 files |
| Phase 118 P03 | 35min | 3 tasks | 2 files |
| Phase 118 P04 | 10min | 2 tasks | 2 files |
| Phase 119 P01 | 6min | 3 tasks | 3 files |
| Phase 119 P02 | 0min | 1 tasks | 1 files |
| Phase 119 P03 | 27min | 3 tasks | 0 files |
| Phase 119 P04 | 6 min | 3 tasks | 4 files |
| Phase 119 P05 | 10h19m wall (operator-gated) | 3 tasks | 2 files |
| Phase 120 P01 | single session | 2 tasks | 2 files |
| Phase 121 P01 | 8min | 3 tasks | 4 files |
| Phase 122 P01 | 5 min | 3 tasks | 2 files |
| Phase 123 P01 | 6 min | 3 tasks | 20 files |
| Phase 124 P01 | 5 min | 2 tasks | 4 files |
| Phase 124 P02 | 3 min | 2 tasks | 8 files |
| Phase 124 P03 | 5 min | 3 tasks | 9 files |
| Phase 125 P01 | 30min | 3 tasks | 9 files |
| Phase 125 P02 | operator-gated | 3 tasks | 0 files |
| Phase 126 P01 | 5 min | 2 tasks | 5 files |
| Phase 126 P02 | 2 min | 2 tasks | 2 files |
| Phase 126 P03 | 4 min | 2 tasks | 3 files |
| Phase 126 P04 | 3 min | 3 tasks | 13 files |
| Phase 126 P05 | 8 min | 3 tasks | 7 files |
| Phase 127 P01 | 25min | 2 tasks | 5 files |
| Phase 127 P02 | 10min | 2 tasks | 8 files |
| Phase 128 P01 | 5 min | 3 tasks | 8 files |
| Phase 128 P02 | 9 min | 2 tasks | 5 files |
| Phase 128 P03 | 5 min | 3 tasks | 6 files |
| Phase 128 P04 | n/a | 3 tasks | 6 files |
| Phase 129 P01 | 5 min | 2 tasks | 1 files |
| Phase 129 P02 | 9 min | 2 tasks | 4 files |
| Phase 129 P03 | 12min | 2 tasks | 3 files |
| Phase 129 P04 | 25 min | 3 tasks | 2 files |
| Phase 129 P05 | 1 session | 3 tasks | 3 files |
| Phase 130 P01 | 6min | 3 tasks | 5 files |
| Phase 130 P02 | 8min | 2 tasks | 1 files |
| Phase 130 P03 | 60min | 3 tasks | 4 files |
| Phase 130 P04 | one session + operator check | 3 tasks | 1 files |
| Phase 131 P01 | 60min | 2 tasks | 1 files |
| Phase 131 P02 | 26 min | 2 tasks | 2 files |
| Phase 131 P03 | 34 min | 3 tasks | 4 files |
| Phase 131 P04 | 10 min | 3 tasks | 2 files |
| Phase 132 P01 | 25min | 3 tasks | 5 files |
| Phase 132 P02 | 8min | 2 tasks | 4 files |
| Phase 134 P01 | 1 session | 2 tasks | 7 files |
| Phase 134 P02 | 30 min | 2 tasks | 2 files |
| Phase 134 P03 | 35min | 3 tasks | 1 files |
| Phase 134 P04 | 20min | 2 tasks | 3 files |
| Phase 134 P05 | 25min | 2 tasks | 85 files |
| Phase 134 P06 | 25min | 2 tasks | 2 files |
| Phase 135 P01 | 25 min | 2 tasks | 1 files |
| Phase 135 P02 | 40min | 3 tasks | 1 files |
| Phase 135 P03 | n/a | 3 tasks | 2 files |
| Phase 135 P04 | 17min | 3 tasks | 788 files |
| Phase 135 P05 | ~1h | 3 tasks | 5 files |
| Phase 136 P01 | multi-session | 3 tasks | 2 files |
| Phase 136 P06 | multi-session | 6 tasks | 6 files |
| Phase 136 P02 | multi-session | 3 tasks | 1 files |
| Phase 136 P03 | multi-session | 3 tasks | 2 files |
| Phase 136 P04 | multi-session | 3 tasks | 1 files |
| Phase 136 P05 | 20 min | 3 tasks | 6 files |
| Phase 137 P01 | 2min | 2 tasks | 2 files |

### Decisions with no phase number (Phases 78-80; state prune skips them)

- [Phase ?]: Sentinel assignments in confirm-target.sh are plain global (never local) per RESEARCH Pitfall 1; danger-site check duplicated in both importers, not centralized (D-09); T-78-06 caller-pre-sets-sentinel residual recorded as accepted, not closed
- [Phase ?]: 78-02: _parse_db_url implemented as pure bash parameter expansion (zero sed invocations), copied verbatim from RESEARCH's empirically-verified body — eliminates BSD/GNU sed parity risk entirely
- [Phase ?]: 78-03: Residual sentinel/library-edit limitation stated plainly in docs/DB-MIGRATION.md itself (not only 77-SECURITY.md); AR-01 enforcement-route decision (runtime sentinel over BASHPID/shfmt) recorded operator-facing per ROADMAP criterion 4
- [Phase ?]: 78-03: Two stale cross-references (67-assertion count, pre-archival 77-SECURITY.md path) fixed as in-scope accuracy corrections while rewriting the same Test Coverage section for D-13
- [Phase ?]: Phase 79 Plan 01: MANAGED_VARS save/restore around optional source gives shell-exported values precedence over local/deploy.env (D-03); REPO derived from REGION+PROJECT_ID+AR_REPO_NAME at use time instead of stored (D-06); byte-identical stub-capture harness proves deploy-cloudrun.sh rewrite is behavior-preserving (D-08)
- [Phase ?]: Phase 79 Plan 02: AR-78-05 closed via a two-way message discriminator inside _parse_db_url's existing userinfo-slash branch (whether a '/' remains after the last '@' in before_query) — D-04 raw-slash message unchanged when a path still follows, new D-09 %40 message when it does not; userinfo/host boundary rule and all 107 pre-existing assertions unchanged, suite now 124/124
- [Phase ?]: bootstrap-gcp.sh's RUNTIME_SA/DEPLOYER_SA renamed to RUNTIME_SA_NAME/DEPLOYER_SA_NAME (T-79-15) to remove a cross-script naming collision with deploy-cloudrun.sh's full-address RUNTIME_SA variable
- [Phase ?]: Importer's SQL_INSTANCE_CONN preflight ordered after the pinned CLOUDSQL_DATABASE_URL/SQL_FILE checks per plan's ordering_constraint, preserving confirm-target.test.sh's four pinned pre-proxy assertions
- [Phase ?]: GITHUB_REPO and a new APEX_DOMAIN variable required (not defaulted) in bootstrap-gcp.sh, per the plan's scope_note: both gate GCP trust boundaries or are committed identity hits
- [Phase ?]: 79-04: Cloud Run deploy workflow now resolves identity from secrets.*/vars.* per D-05, closes the double Cloud SQL instance hardcode to one source, and fails fast via a preflight step before any build when repository config is incomplete
- [Phase ?]: Phase 79 Plan 05: scrub gate scoped to nine deployment-facing files, excluding the phase's own two regression suites which legitimately embed synthetic literal-shaped test fixtures; A-8 setup gate found and fixed three genuine runbook defects (restated preamble values, silent branding-var overwrite risk, undocumented gh CLI prerequisite) before the operator's live deploy proved the workflow end-to-end
- [Phase ?]: 80-01: D-05/D-06 relocate static CI-wiring assertions into new DB-free ci-wiring.test.sh (out from behind db-migration.integration.test.sh's Docker preflight); anti-circularity backstop in db-migration.integration.test.sh asserts ci-wiring.test.sh is itself invoked by both workflows
- [Phase ?]: 80-01: D-08 sha256 byte-pin on db-migration.integration.test.sh (from Phase 78/79) deliberately expires and is not re-pinned; new hash b4405a46... is expected, not a violation
- [Phase ?]: 80-02: mktemp-generated tmpdir paths in csv-cleanup.sh's own stdout are inherent nondeterminism (confirmed via self-diff of unmodified script), normalized before the D-09 byte-identical golden-capture comparison — not a retrofit regression
- [Phase ?]: 80-02: ci-wiring.test.sh's new [D-11] README-coverage block reuses the existing SUITES_ON_DISK enumeration (D-07(1)) rather than re-walking the directory, inheriting its non-vacuity guard
- [Phase ?]: 80-02: REQUIREMENTS.md/ROADMAP.md amended count-free per D-02 except TEST-05's five suites, named as a closed historical set with observed assertion counts (26/124/13/4/57/39/45/48 across all 8 on-disk suites)
- [Phase ?]: 80-03: D-13 gate extracted to scripts/ci-verify-backend-origin.sh (not inline YAML) so its fail-closed path is provable locally against a stubbed gcloud; both BACKEND_URL and VITE_API_URL stay, no rename
- [Phase ?]: 80-03: first live dispatch (run 31648752519) failed on PERMISSION_DENIED for run.domainmappings.list — roles/run.developer lacks it, roles/run.viewer has it; bootstrap-gcp.sh now grants roles/run.viewer, gate classifies IAM denials distinctly without changing abort behavior; second dispatch (run 31678208007) succeeded, all four jobs green
- [Phase ?]: 80-03: two Rule-1 bugs found and fixed in ci-wiring.test.sh before commit — step_name_for crashed under set -e/pipefail on an unwired suite (masking the D-11 assertion), and the four new [D-13] env-key assertions were vacuous due to a CHECK_*-prefix substring collision, fixed with anchored regex
- [Phase ?]: 81-01: D-01 rung 1 (straight @MockitoBean swap) sufficient — no @TestConfiguration fallback needed; teeth-proven scanner (NoDeprecatedMockAnnotationsTest) uses fully-qualified inline annotation reference for the apply-then-revert reintroduction, avoiding import churn
- [Phase ?]: 81-02: Added @Builder.Default to Player.positions and Player.active; teeth-proven by observed apply-then-revert FAILs (D-05).
- [Phase ?]: 81-02: PlayerMatchStat.positionMinutes audited — already correct since bf91bf7, zero entity diff, closure evidenced by regression assertion (D-04).
- [Phase ?]: 82-01: canWrite-as-prop gating closes VIEW-06 — LeagueStandingsTable now honours useCanWrite() on both control groups (actions cell, add-team block); tracer checkpoint deferred to UAT per plan's own non-blocking verification framing
- [Phase ?]: 82-02: resolveBackTarget derives back-link label from resolved destination (D-04 adjacency), accepts only in-app absolute paths, rejects protocol-relative/absolute-URL origins
- [Phase ?]: 82-02: ImportDialog origin applies generic D-03 rule with no hardcoded literal — accepted consequence is back-from-imported-match returns to /import, not the tournament
- [Phase ?]: 82-02: D-01 tournament-card long-name proof test passed unmodified against current TournamentTable.tsx — no D-02 treatment needed there, confirming D-09's prediction
- [Phase ?]: 83-01: Defect 1 (audit-open count cap) routed to file upstream + local patch (unreported, blocking complete-milestone); defects 2/3 have no capturable before-state on installed 1.10.0, so no local patch authorized for either — resolved via direct source inspection, not date adjacency
- [Phase ?]: 83-02: countReal fix confined to the reduce accumulator (typeof _remainder_count === 'number' guard, not truthiness); display cap/sentinel push/renderer left provably untouched
- [Phase ?]: 83-02: detect-custom-files cannot detect this patch (path-membership check, not content-hash) — durability proven instead via direct inspection of the real installer's saveLocalPatches, which does hash-compare and will back up the file on the next /gsd-update
- [Phase ?]: 83-03: operator selected file-none (2026-08-20) — deferred both remaining upstream defects, drafts preserved in 83-TRIAGE.md for later filing
- [Phase ?]: 83-03: todo kept in pending/ — defect 2's re-test obligation only becomes actionable at the v4.2-close between-milestones window

### Deferred Items: closes v4.2 through v6.2, and the gsd-core todo note

**v6.2 close (2026-11-15):** **4 items newly acknowledged**, all pending todos for later
milestones, none a v6.2 deliverable. All four stay in `todos/pending/`. 1 previously acknowledged
item is still suppressed and carried forward. The `override_closeout` verdict comes **only** from
these four acknowledgements. Verification freshness was clean: all three phases (134–136) read
`passed` in `init.manager`.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-11-05-fix-stale-archived-verification-reports.md | (presence-only) | 2026-11-15 | v6.2 |
| todos | 2026-11-05-make-repo-public-with-license.md | (presence-only) | 2026-11-15 | v6.2 |
| todos | 2026-11-12-explore-coordinated-postgres-18-upgrade.md | (presence-only) | 2026-11-15 | v6.2 |
| todos | 2026-11-13-review-local-scratch-after-v6-2-close.md | (presence-only); runs after this close | 2026-11-15 | v6.2 |

**v6.0 close (2026-10-23):** **1 item newly acknowledged**, the Phase 125 named residual that the
v6.0 audit carried as its one tech-debt item: confirm on or after 2026-10-28 that Railway billing
shows no plan. It is an operator check that cannot be done before that date. The todo stays in
`todos/pending/`. 2 previously acknowledged items are still suppressed and carried forward. The
`override_closeout` verdict comes **only** from this one acknowledgement. Verification freshness
was clean: all six phases (123–128) read `passed` in `init.manager`.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-10-28-confirm-railway-billing-shows-no-plan.md | dated operator check (125 named residual); not code, due on or after 2026-10-28 | 2026-10-23 | v6.0 |

**v5.10 close (2026-10-16):** **0 items newly acknowledged** — `audit-open` was clear, and all
three phases (120–122) read `passed`. 2 previously acknowledged items are still suppressed and
carried forward. Closeout: `verified_closeout`.

**v5.9 close (2026-10-09):** **0 items newly acknowledged** — `audit-open` was clear, and all four
phases read `passed` (116/117/118 re-verified after the audit cleanup, `69299759`). The scan first
crashed: gsd-core 1.16.0 rejects a VERIFICATION `status:` outside `passed | gaps_found |
human_needed`, and archived Phases 61 and 75 read `verified`; both were normalized to `passed`
with operator approval (`57886748`). 2 previously acknowledged items are still suppressed and
carried forward. Closeout: `verified_closeout`.

**v5.8 close (2026-10-04):** **0 items newly acknowledged** — `audit-open` was clear, and both
phases read `passed` (115 re-verified after quick task 261004-5ta changed source files). 2
previously acknowledged items are still suppressed and carried forward. Closeout:
`verified_closeout`.

**v5.7 close (2026-10-02):** **1 item newly acknowledged**, a pending todo filed after the v5.7
audit with `resolves_phase: null`. It is a next-milestone candidate, not a v5.7 deliverable. 2
previously acknowledged items are still suppressed and carried forward. The `override_closeout`
verdict comes **only** from this one acknowledgement. Verification freshness: 113 had gone `stale`
because quick task 261002-0rt edited README.md/CLAUDE.md after verification. It was re-verified
(5/5, `766adf0f`), not just re-fingerprinted, so 112 and 113 both read `passed`. The todo was edited
once during the close (a dead path citation reddened doc-links) and re-acknowledged.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-10-02-frontend-test-files-never-type-checked.md | test files excluded from every tsc run; 27 latent errors in 8 files, mostly stale fixtures; found after the v5.7 audit | 2026-10-02 | v5.7 |

**v5.5 close (2026-09-27):** **1 item newly acknowledged**, a pending todo filed during Phase 109
UAT with `resolves_phase: null`. It predates v5.5 and is not a deliverable of it. 2 previously
acknowledged items are still suppressed and carried forward. The `override_closeout` verdict comes
**only** from this one acknowledgement. Verification freshness was clean: 108 and 109 both read
`passed` in `init.manager`, and both tech-debt items on 108 were resolved before close (re-verified
14/14, and WR-01 fixed in `fa05a1de`).

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-09-27-tournament-dropdown-cropped-below-360px.md | pre-existing; `MultiSelectDropdown` popover cropped on the right below 360px; found in 109 UAT, not a 109 regression | 2026-09-27 | v5.5 |

**v5.4 close (2026-09-26):** **0 items newly acknowledged. This was a `verified_closeout`.** The
pre-close audit found two pending todos: `2026-09-25-match-event-timeline-comment-fixes.md` and
`2026-09-26-claude-md-gsd-notes-107-residuals.md`. The operator chose to resolve them rather than
acknowledge them. Both were fixed (`e1c4a147`, `512746cb`) and closed (`739ed396`), and the
106/107 verifications were re-run and re-fingerprinted (all three phases read `passed`).
2 previously acknowledged items are still suppressed and carried forward. No table rows were added
this close.

**v5.3 close (2026-09-24):** **6 items newly acknowledged**, all pending todos, all captured from
the v5.3 milestone audit's info-level tech debt (commit `8d03f66c`). 3 previously acknowledged items
are still suppressed and carried forward. The `override_closeout` verdict comes **only** from these
six acknowledgements. Verification freshness was clean: 102–104 all read `passed` after
`14f84866` dropped the milestone-wide `REQUIREMENTS.md` from their `covered_files`. That makes this
the first close since v4.4 that was not forced to override by staleness. **All six of these residuals
were taken into v5.4 scope** (Phases 105–106; see `.planning/milestones/v5.4-REQUIREMENTS.md`) and
all shipped there.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-09-24-podium-more-button-accessible-name.md | info; 102 IN-02 / UI-REVIEW Pillar 6 | 2026-09-24 | v5.3 |
| todos | 2026-09-24-performer-rank-place-unused-field.md | info; 102 IN-03 | 2026-09-24 | v5.3 |
| todos | 2026-09-24-topperformers-test-title-case-insensitive.md | info; 102 IN-01 wording nit | 2026-09-24 | v5.3 |
| todos | 2026-09-24-show-substitutions-aria-live-count.md | info; 104 UI-REVIEW #1 | 2026-09-24 | v5.3 |
| todos | 2026-09-24-hidden-only-substitutions-branch-browser-check.md | info; 104 UI-REVIEW #2, vitest-only | 2026-09-24 | v5.3 |
| todos | 2026-09-24-match-event-timeline-return-paths.md | info; 104-REVIEW maintainability note | 2026-09-24 | v5.3 |

**v5.2 close (2026-09-22):** **3 items newly acknowledged**, all pending todos, all
`resolves_phase: null` — none of them a v5.2 deliverable. 2 previously acknowledged items still
suppressed and carried forward (the gsd-core monitor todo, which is also one of the three, and
dormant `SEED-001`). The `override_closeout` verdict was driven by **verification freshness, not**
by any unresolved artifact: `audit-open` read *all artifact types clear* after the three
acknowledgements. See MILESTONES.md for the staleness diagnosis and why re-verification was
declined.

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-09-20-claude-md-gsd-core-notes-pinned-to-1-13-0.md | partially discharged by Phase 101-03; remainder is named residual D-101-14 — **now in v5.4 scope as DOC-18 / Phase 107** | 2026-09-22 | v5.2 |
| todos | 2026-09-21-tradingcard-guard-reset-effect-order-wr-02.md | warning; dormant — no navigation moves player→player while PlayerDetailPage stays mounted | 2026-09-22 | v5.2 |
| todos | 2026-09-22-playerform-dialog-remains-mounted-after-close.md | unknown severity; filed at this close so the finding survives 100-03-SUMMARY's archival | 2026-09-22 | v5.2 |

**v5.1 close (2026-09-19):** 0 items newly acknowledged. The pre-close artifact audit reported
**all artifact types clear**, with 2 previously acknowledged items still suppressed and carried
forward — the gsd-core monitor todo and dormant `SEED-001`. The `override_closeout` verdict was
driven by verification freshness, **not** by an unresolved artifact; see MILESTONES.md for the
diagnosis and why re-verification was declined.

**v4.4 close (2026-09-07):** 0 items newly acknowledged — the close was `verified_closeout`. The 3
rows below still carrying suppression are the two v4.3 todos (both since resolved by Phases 89 and
91) and the two dormant seeds; only the gsd-core monitor todo and SEED-001 remain genuinely open —
**SEED-002 was promoted into v5.0 (Phase 94) at 2026-09-07 scoping and is no longer dormant.**

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| todos | 2026-08-31-archive-all-finished-artifacts-under-milestones.md | (presence-only) | 2026-08-31 | v4.3 |
| todos | 2026-08-31-failsafe-guard-outgrew-what-it-guards.md | (presence-only) | 2026-08-31 | v4.3 |
| seeds | SEED-002-global-matches-view-rework | promoted → v5.0 Phase 94 | 2026-08-31 | v4.3 |
| seeds | SEED-001-gcp-identity-history-scrub | dormant | 2026-08-22 | v4.2 |
| todos | 2026-08-02-orphaned-bash-test-files-not-in-ci.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-03-gsd-core-audit-open-count-cap-and-milestone-name.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-03-migrate-mockbean-to-mockitobean.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-03-player-builder-default-annotations.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-07-backend-origin-named-twice-across-deploy-paths.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-08-new-test-suites-missing-exec-bit.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-17-no-failsafe-binding-its-never-run-in-ci.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-18-match-detail-tournament-badge-clips-mid-word.md | (presence-only) | 2026-08-22 | v4.2 |
| todos | 2026-08-18-no-scroll-reset-on-route-navigation.md | (presence-only) | 2026-08-22 | v4.2 |

**Note on the gsd-core todo:** kept deliberately open rather than resolved — defect 2
(`milestone_name` read path) can only be reproduced in the between-milestones window this close
creates. **Done 2026-08-22: re-tested in that window and it reproduced** (`milestone_name: null`
against a correct `STATE.md`; root cause unchanged on 1.11.0, symptom milder than the `'milestone'`
literal seen on 1.9.1/1.10.0). Evidence in the todo; `83-TRIAGE.md`'s Draft 2 amended to match.
The todo stays open for the unfiled upstream report only — no longer window-bound, so it does not
gate starting v4.3. **Superseded 2026-08-22 (later same day):** operator decided both remaining
gsd-core defects (1 and 2) will NOT be filed upstream — the todo is now a standing monitor, not an
obligation; re-check periodically whether upstream fixes either. See the todo's own front matter
for the current authoritative status.


### Roadmap Evolution and Blockers (v5.0-v6.0)

### Roadmap Evolution

- Phase 128 added (2026-10-22): Address tech debt: v6.0 review residuals, from the v6.0 milestone audit (status tech_debt; 126 WR-01, untriaged info findings, stale 123/124/126 verifications)
- Phase 127 added (2026-10-19): Roster Actual Positions by Last Season (ROST-25), from Phase 124 UAT — each player's own last season played, not all time

### Blockers

No other blockers. (The Phase 94 UX-15 live-browser-proof blocker was resolved before the v5.0 close — UX-15 is `Complete` in `.planning/milestones/v5.0-REQUIREMENTS.md` and the milestone audit passed; line removed 2026-09-15.)

## Pruned 2026-11-24 (phases 1-139, kept recent 3)

### Decisions

- [Phase 138]: Phone cards and table share one PlayerSelect/rowOptions over one resolvedOverrides entry; closed label truncates on an inner block span; MATCHED rows keep their matched player option after Skip/Guest (rule 2(b))
- [Phase 139]: Omitted <distribution> from the pom licenses block (artifact never published to a Maven repository)
- [Phase 139]: Hand-inserted the lockfile root license line instead of running npm, which would drop unrelated libc lines

## Pruned 2026-11-27 (phases 1-141, kept recent 3)

### Decisions

- [Phase 141]: D-05 reset shipped as a guarded setState during render (lint accepts it), not an effect
- [Phase 141]: D-06 nulls-last via sortUndefined last on null-to-undefined accessors, no custom sortingFn
- [Phase 141]: enableSortingRemoval and enableMultiSort set only on AggregateStatsTable's own useReactTable call

## Pruned 2026-11-29 (phases 1-142, kept recent 3)

### Decisions

- [Phase 142]: 142-01: token top-performers rows reuse getAggregateStats (no active filter, no query edit) so token and manager modes count identically; deactivated scorers pinned by two red-checked ITs
- [Phase 142]: 142-02: both tournament modes feed TopPerformersTable one TopPerformerRow shape through rankPlayers; manager reuses the /stats By Tournament query key; the section variant renders nothing while pending or failed and logs console.error on failure

## Pruned 2026-12-13 (phases 1-144, kept recent 3)

### Decisions

- [Phase 143]: 143-02: collapsed +N more toggle aria-label starts with its visible text (STAT-29, reverses 105 D-04); expanded form unchanged
- [Phase 143]: STAT-28 (D-01..D-03): StatsPage owns the /stats SortingState (page-life only, no URL or storage); AggregateStatsTable is controlled, derives effectiveSorting at render and resets a gone column via an effect
- [Phase 144]: 144-01: one exists check (match_squads only) covers both unknown and not-yours tournaments, so both give the identical 404 (D-01/D-02)

## Pruned 2026-12-14 (phases 1-145, kept recent 3)

### Decisions

- [Phase 145]: PG_EXPECTED_MAJOR=16 is written once, unconditionally at file scope in scripts/lib/pg-major.sh; the importers refuse a too-new or pre-V18 dump before any database or proxy contact, with digits-only messages and no bypass
- [Phase 145]: Client-major check is exact equality (a 15 client is refused too); the importers never call it (D-05)
- [Phase 145]: doc-links gitignored skip also tries the directory form so a directory-only rule matches an absent directory

## Pruned 2026-12-20 (phases 1-148, kept recent 3)

### Decisions

- [Phase 147]: UploadProperties.dir defaults to uploads/photos via @DefaultValue; WebConfig enables UploadProperties itself for @WebMvcTest slices
- [Phase 147]: Prod app.r2 block deleted in the same commit as the app.r2 binding (research pitfall 5)
- [Phase 147]: D-01 check is a compact-constructor helper (RequiredProperty), not @Validated: the binder keeps unresolved placeholders as literal text and jakarta messages echo values
- [Phase 147]: ViewerProperties carries no check and no placeholder test (D-02): no yml can produce an unresolved viewer value
- [Phase 147]: G-147-1: per-player mutation hooks invalidate players.all, detail(id) and detailStats(id) through one module-private invalidatePlayerQueries helper; queryKeys.ts unchanged; create and delete stay on players.all only
- [Phase 147]: 147-04: queryKeys.players.detailAll prefix root invalidated by nine match/stats/import hooks beside players.all (G-147-4)
- [Phase 147]: 147-05: only the match-delete path has a behavioural test; tournament-edit, player-rename and import paths are verified by presence/count checks (rules 2(b), 5)
- [Phase 147]: 147-05: nine <reader>All prefix roots in queryKeys.ts; tournament hooks keep returning the tournaments.all promise so mutateAsync still waits for the list refetch
- [Phase 148]: PERF-01: player-view match history fixed (3 statements for any player, was 2 + M); no count assertion committed (D-12)
- [Phase 148]: D-02/D-03: prod count 0|0 on 2026-12-14 (operator-run); D-03 not triggered, 148-03 may delete the getStats lazy-init branch
- [Phase 148]: 148-03: ImportLogService owns import-log read-only transaction; getStats read-only with lazy-init branch deleted (prod count 0|0)

## Pruned 2026-12-23 (phases 1-150, kept recent 3)

### Decisions

- [Phase 150]: 150-01: sweep 200 control is the remote main tip read at run time; category and PROBE-REMOTE split dropped (D-02); PUB-01 met, 0 of 3600 fetchable
- [Phase 150]: Categories 1, 2 and 3 fix with default methods, category 4 keep; six Trivy dumps the one named category 3 exception
- [Phase 150]: Non-contact email-shaped matches (coordinates, noreply trailer, github SSH, placeholders) classified out of scope in the scan, not exceptions
- [Phase 150]: Operator commit author email accepted as public with history; no author-email rewrite
- [Phase 150]: 150-03: the four VITE branding values are repository secrets; a Mask Cloud Run service hosts step masks every Cloud Run host before the origin gate
- [Phase 150]: 150-05: SEED-001 precondition 7 recorded at HEAD b4e75499, preconditions 1-5 pass; two Google-managed system WIF pools noted as counts (left in place, operator decision 2026-12-20)

## Pruned 2026-12-27 (phases 1-152, kept recent 3)

### Decisions

- [Phase 151]: Phase 151: new test-backend check step omits shell: bash because failsafe-binding's wf-drop-shell-bash mutation deletes the first literal shell: bash line in the file
- [Phase 152]: SECURITY.md reporting link is an absolute advisories URL plus the click path in words; Scope links README.md#try-it, a heading Plan 152-03 must add
- [Phase 152]: README opening is self-hosted/single-team/manager-run with SubTime optional; First Login viewer sentence rewritten to match application-local.yml; docker-compose.yml viewer comment then fixed by review WR-03 (02f1869a) and accepted at UAT
- [Phase 152]: Try It seeds Compose Postgres via the unchanged seed script run inside the container (option-a); host psql creates/drops futbold_demo

## Pruned 2026-12-27 (phases 1-153, kept recent 3)

### Decisions

- [Phase 153]: D-02 approved by the operator on 2026-12-24 for 4 runs; all pre-flip workflow runs deleted, recount 0; D-01 reads 0 in 42 of 42 SCOPE rows at the recorded HEAD
- [Phase 153]: D-03: operator answered yes on 2026-12-24; repository made public once at FLIP-HEAD 90234628 (D-01 0 in 42 of 42, 0 runs); executor flip call denied by auto-mode classifier, operator ran the command; PUB-04 read back public by owner API, logged-out HTML 200 and logged-out API
- [Phase 153]: D-12: force-push and deletion block on main evidenced by ruleset read-back only (no scratch-branch test); D-13 Actions stays allowed_actions all; D-15 allow_forking stays true; D-18 SECURITY.md route matches public Security tab, unchanged
- [Phase 153]: 153-04: the todo move and repoints landed in one commit, Phases 150 and 151 were re-verified (not re-fingerprinted) and read passed, and the ordinary push of main was accepted with the ruleset active (OPS-33).
- [Phase 153]: 153-04: a wrong Phase 150 sweep date (2026-12-20, actually 2026-12-19) found by re-verification was fixed in-phase as cheap prose under rule 2(b).
