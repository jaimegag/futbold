---
phase: 135-history-rewrite-reference-repoint
plan: 04
subsystem: privacy
tags: [sha-repoint, commit-map, doc-33, d-16, counts-only]
status: complete

requires:
  - phase: 135-03
    provides: operator approval of the 15 distinct images (checkpoint 2) before any repoint commit
provides:
  - every SHA citation in tracked docs that named a rewritten commit now names its rewritten counterpart (4,650 occurrences, 788 files)
  - untracked tool local/135-repoint.py and the frozen map local/135/repoint-map.tsv (1,451 tokens)
  - phase 134 verification report re-fingerprinted (not re-verified) under the CLAUDE.md v6.2 carve-out
  - SHA repoint record and D-16 line in 135-MEASUREMENT.md
affects: [135-05, 136]

actuals:
  tokens: 170728
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Prefix-lookup repoint over the filter-repo commit-map with a frozen map, a per-commit byte proof (recompute from the parent through the map) and a residual-zero check"

key-files:
  created:
    - .planning/phases/135-history-rewrite-reference-repoint/135-04-SUMMARY.md
  modified:
    - CLAUDE.md
    - .planning/phases/135-history-rewrite-reference-repoint/135-MEASUREMENT.md
    - .planning/phases/134-head-scrub-counts-only-measurement/134-VERIFICATION.md

key-decisions:
  - "Counts in the REPOINT-DRY line are occurrences; distinct tokens are on the DISTINCT line (4,804 tokens, 1,451 changed, 583 unresolved)"
  - "Only the phase 134 report is eligible for the D-16 carve-out: it alone was not stale before the rewrite"
  - "The 581 dead-citation tokens are left alone: no object in this repo or the backup (mostly commit ids of other repositories, plus a few digit runs and the synthetic all-zero project number)"

requirements-completed: [DOC-33]

plan_head_before: 10e8bff40eb942e8b4e0c911444d490b16adead6
plan_head_after: c34f43e750a55953aff65ec4cb59709b8ef06ccb
commits: 3
---

# Phase 135 Plan 04: SHA repoint through the commit-map Summary

All 4,650 SHA citations of rewritten commits in tracked docs now name their rewritten counterparts, proven token-only
per commit, with zero moved old tokens left and the product gates identical to the Phase 134 baseline.

## What was done

- **Task 1 (tracer, commit 1fc79182):** wrote `local/135-repoint.py` (dry run, apply, residual, verify,
  replacement-only proofs, `--verify-commit`, `--messages`). Dry run and messages check, then a 10-occurrence
  spot-check, then CLAUDE.md end to end: 7 replacements, `--verify-replacement-only` against the rewritten HEAD ok,
  `--verify CLAUDE.md` `new_tokens_resolved=7 stale_old=0`, `archive-policy.test.sh` 11 passed / 0 failed,
  `doc-links.test.sh` 6 passed / 0 failed. `T1-CLAUDE-REPOINT-OK`.
- **Task 2 (commit f4851412):** `--apply` over all tracked files: 4,643 replacements in 787 files. Both repoint commits
  pass `--verify-commit` (`files=1` and `files=787`); `--verify` over all tracked files:
  `REPOINT-VERIFY: ok files=2297 new_tokens_resolved=1451 stale_old=0`; `--residual`:
  `occurrences=0 files=0`. Gates: lint and build green; serial vitest `Test Files  53 passed (53)`,
  `Tests  675 passed (675)`; `mvn -B verify` Tests run 201 and 119, Failures 0, Errors 0, Skipped 0; all 13
  `scripts/__tests__` SUITE lines and the per-file test counts equal the baselines. First run each, no flake.
  `T2-REPOINT-OK`, `T2-APP-GATES-OK`, `T2-SUITES-OK`.
- **Task 3 (commit c34f43e7):** D-16: of 43 fingerprinted reports, 42 were stale before the rewrite (ineligible), all
  43 are stale after the repoint, one is eligible: phase 134. 16 of its 20 covered files moved since the rewritten
  HEAD; all 16 pass the replacement-only proof, none is in the rewrite's expected-changed list. Re-fingerprinted
  through `verification.fingerprint`, `covered_files_note:` citing Phase 135 added, status now `passed`. The other 42
  `covered_digest:` lines are byte-identical to the rewritten HEAD. `## SHA repoint` and
  `## Verification fingerprints (D-16)` appended to `135-MEASUREMENT.md`. `T3-D16-RECORD-OK`.

## Counts

`REPOINT-DRY: files_scanned=2311 tokens=12294 occurrences_to_change=4650 files_to_change=788 resolved_changed=4648 resolved_unchanged=85 tag_objects=2 already_new=28 lengthened=0 ambiguous_old=0 collisions=0 deleted_branch=7 dead=1250 non_commit_objects=0 not_git_ids=6274 nokeyword=868`

`DISTINCT: tokens=4804 changed_tokens=1451 unresolved_tokens=583`

| Area | Occurrences | Files |
|---|---|---|
| `.planning/milestones/` | 4,402 | 741 |
| other `.planning/` | 237 | 43 |
| `CLAUDE.md` | 7 | 1 |
| `docs/` | 2 | 1 |
| `frontend/` | 2 | 2 |

- Lengthened prefixes 0, ambiguous 0, collisions 0.
- Spot-check (Pitfall 6): 10 of the 868 no-keyword occurrences (272 files), drawn evenly across paths: 10 real
  citations, 0 removed from the map.
- `MESSAGES: tokens=150 resolving=105 stale_old=0 unresolved=45` (filter-repo translated commit messages itself;
  stale_old is 0, so no residual).
- D-16: `Fingerprinted reports: 43; stale before the rewrite: 42; stale after the repoint: 43; eligible and re-fingerprinted: 1.` Eligible: phase 134.
- Files modified: 788 distinct tracked files (net diff of `plan_head_before..plan_head_after`: CLAUDE.md, 787
  in the bulk repoint commit, and the record and 134 report edits inside that set). This SUMMARY, STATE.md and
  ROADMAP.md follow in the final docs commit.

## Never-resolved citations (D-11)

Two reasons only. `deleted-branch-commit`: 2 tokens, 7 occurrences, commits that exist only on the two deleted
unmerged branches (the backup holds them). `dead-citation`: 581 tokens, 1,250 occurrences, hex next to a
commit, sha or hash word or a backtick that is an object neither in this repo nor in the backup. By length: 484 tokens
of 40 characters (510 of the 581 have their first path in the v6.1 phases, which cite upstream tooling, so most are
probably commit ids of other repositories), 62 of 7 or 8 characters, 35 of 10 to 32 characters (digit runs, ids from
outside git, and the synthetic all-zero project number). None of them is touched by the repoint. Full machine list:
`local/135/repoint-unresolved.tsv` (token, reason, occurrences, first path).

### deleted-branch-commit (2 tokens)

Format: first path, then its tokens; `xN` = N occurrences (no suffix = 1). Paths shorten `.planning/milestones/` to `M/`.

```
M/v1.4-phases/13-cup-round-capacity/13-04-SUMMARY.md: 23355c2x2
M/v1.6-phases/20-trading-card-view/20-02-SUMMARY.md: 467e387x5
```

### dead-citation (581 tokens)

Format: first path, then its tokens; `xN` = N occurrences (no suffix = 1). Paths shorten `.planning/milestones/` to `M/`.

```
.planning/MILESTONES.md: 32923081416x21 37257715183x9
.planning/PROJECT.md: 37254892608x10 40947481551x5
.planning/RETROSPECTIVE.md: 34917989419x9
.planning/STATE.md: 000000000000x25 b4405a46
M/v1.3-phases/09-backend-connection-pool-fix/09-RESEARCH.md: 3600000
M/v2.2-phases/27-r2-photo-storage/27-RESEARCH.md: cc180cc85540
M/v2.3-phases/31-mobile-layout-fixes/31-01-SUMMARY.md: 48d483cx2 af48682bf4e10cb7f c9b3c9cx3 d8dfc7dx4
M/v2.5-RESEARCH-SUMMARY.md: 1234567890
M/v2.5-phases/36-gcp-bootstrap/36-02-SUMMARY.md: 5099b89d
M/v2.5-phases/38-custom-domains-ci-cd/38-02-SUMMARY.md: 26702326691
M/v2.7-phases/42-db-data-migration/42-CONTEXT.md: 20260610
M/v3.3-phases/56-token-card-view-auth-fix/56-SECURITY.md: 123e4567x2
M/v3.4-phases/60-centralize-frontend-query-keys/60-02-SUMMARY.md: 24919d3
M/v3.4-phases/61-card-image-export/61-02-SUMMARY.md: b2efc63c41b14459ad21a8b946c1bf24x3
M/v3.4-phases/62-shareable-qr-code/62-UI-REVIEW.md: 20260705x6
M/v4.0-phases/73-readme-screenshot-refresh/73-02-SUMMARY.md: 16f326f1a3698158bb7e85b78268cbb2x4
M/v4.0-phases/74-db-migration-ephemeral-postgres-test/74-04-SUMMARY.md: 20260611x2 20260619x5
M/v4.2-phases/78-import-guard-hardening/78-01-PLAN.md: 504216b0x5
M/v4.2-phases/79-cloud-identity-de-hardcoding/79-05-SUMMARY.md: 31260616734x11
M/v4.2-phases/80-ci-test-coverage-documentation/80-03-SUMMARY.md: 31648752519x9 31678208007x8
M/v4.2-phases/83-gsd-core-tooling-defects/83-02-SUMMARY.md: 18b792aax8 488cc69ex9 a78857a30883db8ex2
M/v4.2-phases/83-gsd-core-tooling-defects/83-UAT.md: c62952a3 e2918894
M/v4.3-phases/84-failsafe-binding-it-quarantine/84-04-SUMMARY.md: 32642872440x2
M/v4.4-phases/91-planning-hygiene-archive-policy-execution/91-02-PLAN.md: 20260427x3 20260623x6
M/v5.0-phases/94-matches-view-rework/94-VERIFICATION.md: 7cb41660 85fc1db0
M/v5.0-phases/95-failsafe-corpus-paydown/95-02-SUMMARY.md: 121d120
M/v5.0-phases/95-failsafe-corpus-paydown/95-UAT.md: 1c313f2503abx2 4468c76f840fx2 fdb2123b827fx2
M/v5.1-phases/97-csv-import-out-only-substitution/97-01-PLAN.md: 09132026x4
M/v5.10-phases/120-import-guard-for-non-9v9-tournaments/120-CONTEXT.md: 20260919x2
M/v5.2-phases/100-filter-defaults-roster-ordering/100-03-SUMMARY.md: 37665ce9
M/v5.2-phases/101-validation-backfill-planning-hygiene/101-02-SUMMARY.md: cf0fd7d7
M/v5.2-phases/101-validation-backfill-planning-hygiene/101-03-SUMMARY.md: bc09828b81cb d91a24e5x3 dd27144fx3
M/v5.5-phases/108-token-view-header/108-SECURITY.md: c0611ff7x2
M/v5.5-phases/108-token-view-header/108-UAT.md: c0611ff7f9be838eceeb380d14a2e3be77cfa9bc
M/v5.8-MILESTONE-AUDIT.md: e031499f
M/v5.8-REQUIREMENTS.md: 20261004x3
M/v5.9-phases/116-position-roles-format-aware-translation/116-04-SUMMARY.md: 1791337720950 1791337788313
M/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-01-SUMMARY.md: a37d8227x2
M/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-02-SUMMARY.md: 74cd5c80x2
M/v5.9-phases/118-gsd-core-1-16-0-upgrade-notes-refresh/118-PATTERNS.md: f10dbf81
M/v6.0-phases/123-preferred-positions-removal/123-01-SUMMARY.md: 989e0c49
M/v6.0-phases/123-preferred-positions-removal/123-03-SUMMARY.md: 20261017x2 39093237727x6
M/v6.0-phases/125-railway-teardown-paused-docs/125-VERIFICATION.md: eaaeab5b
M/v6.0-phases/128-address-tech-debt-v6-0-review-residuals/128-04-PLAN.md: abc1234
M/v6.1-phases/129-security-baseline-review-policy/129-SECURITY.md: 60d9bbcf
M/v6.1-phases/129-security-baseline-review-policy/129-VERIFICATION.md: 36d7e6624a71 f20ac28dx2
M/v6.1-phases/129-security-baseline-review-policy/129-trivy-backend-deps.json: 01d1692c8d0ed03e51a0e3c4f8a9e6908e4931e5x2 050b429804dce2a7e08f0be1b0b4c3d040fdb9cdx2 066bf6b6a15a4e7e0941d4acf096841165b97098x2 0e1b0b211f7a53baa62ba2f4c9bd006c7bf4d5fax2 0f01966eb60015d975525019e12a087f05ebf01ax4 10d048e16034ddf12055e0cede0da05b15c823b8x2 12b44f2545a1bec6150c7a05e66092c732597a94x2 130d36d8492ef9e4eb22952c17c92423cb35fd06x4 138d7f5cfaae683078948303333c080e6faa75d2x4 152c14885d45f5e0a8b59bd9f93c289cfe20ce30x2 163772775036c4146815a5266874278c6f45f047x2 169d725788ea6aec217ecac70fe4161c837ba423x2 175dc75fc428930034a6c93fb52f830d955d8e64x2 17dacd9aa48628da2eba37a9ab743c0b6c71685cx2 1829b42b9c45e780c268dd17863d9198d62154d3x2 19edb23e162d6c728a8c2221a240037d389ed300x2 19f17a257797e8d139b33ff9c88d362a273be148x2 1b586d6aa8ae65726da5fa8799427b5d4718478ax2 1b5abc6443b63726c72cdd285af2feb7ddbb8ff7x4 1c70480466572c9192ed412ebefcd43fc63137fdx2 1cdf5f730ede75a0759492f179ac21ca4ff68e06x4 1e71441a15972f56e661b0b549fb9e5d838b83bbx2 1eef1dc459c45f1e421d8bd25ef340fc1cc34edcx2 1f5a1037b1e9e05920e755cb35f198bcd46667e4x2 1f97ae1844b1be8486e4e9cade98d7123d3eded5x2 211cf2c5d91abbec38067f37efc1363cd4e88ee3x2 238d2aa54b99f91d1111467e2237d2244c64e558x4 24529da29fdf46ff94ca38de9ebf31cd188f5e8ex2 258a591b61f8cf5c22109e21e5a2a38b63454fd2x2 276087d9c7abbcecc6c4fb4e4b08cf64780c6e36x2 2870d1d6dc1b7e1c07ee11dd5b04ab71cddbb577x2 2a2476460e823789f530a22207873ea8cd6eff3bx2 2aa6261276ebe50b99276953591e3a2be7898bdbx4 2b0ab14fb55d4edc896e5f1817f2ab76f714ae5ex4 2c18c33ce0f89bf718c184190cfb7ed49b4276fbx2 2c6800111e7d8d8d5403c07978ea9bff3db5a5a5x4 2cb06c34f661ca42f7570bbcc21e99806184bcc5x2 2fc7bd9057dd051d7dea0e5fcad89822d0fa5ebdx2 301bc6efbf72feb14dacfdfa3f50372182736150x2 32f0c38526b4e655ff0c17cd97afedefc624fe43x2 37ad9b81712cbb9fb62c2d2c1813593252a24b67x2 3915fd27e6810b14ccd21e3d900bd8faef44d3dfx2 3aaec987651cf82fd4ed7e0ed9b3deddcdf58853x4 3d45a1e4e8eb99144f716e54be5ac57e525fa7cax2 3d4d3fae07a6cd9c2eb193c5491001740ec64448x2 40ae788c2e64d018b4e58cd4210bb96434d0100dx2 4187af38b251fc97fdf9949f7869618111e6e261x2 4218bd76e934e5cf9e3fd3997c67b8a6b0d0c111x2 434772930f362145516dd60681134e7f0cf8115bx4 434d6c511de7fdd9872f29157aafb6162d12d8d5x4 46f0dc6dfc8402cd556c598fdf2d31f9d46cdbf3x2 4a90d3fa93988c447cd5bb7482f76ff70d7f15c2x2 4cdd529749da396cc7edf6d4a2aad41d47902641x2 5053fa82a1b2b52756810601227984a8b71888a4x2 57c2b3bfd62792631e1df24cf4237b990a0b36fax2 58123aa468a20e2a079b7e0c68a4009e2475c098x2 5a3db092982c0c58d4855304167ee757fe5e79bbx4 5b68c61f37aa4a3045cba624cbea239655c9003bx8 5eff2a773b8b728083e5195b3183df1b9e12a03dx2 61f6a2544f36b3016e0efd434ee21f19269f1df7x2 6462ef9a11980e168c21d90bbc7245c728fd1a7ax2 6565a6cb6499e56fe2f34457cec99f9d1c4f39e9x2 692dbc9160de3b5de50ccedeee014716d0cedb7bx4 6cbe274592ef2d11607b5b188e1df649de52f8d5x2 6d478dbe18b7c4bb671c30fedf130309b0dab77cx2 6d710d482a6785b069e35022e81758953afc21ffx2 6dd75beb55bd42fc5f78e929596b25018cd17717x2 731e794f62623aa0d86ced52490166be903fbb1dx2 73c04a10395774bda71a0b37802cf983662ce255x4 75554da2fc5574862510ae6f0d7b3d78937f1d40x2 7617b9c247bc77ed0444dd69adcd8aa48777886cx4 76a36dfd707cddbe7118a81c2e055b36501d2cffx2 77df98e4e66c12936ded3478a0954f6f580bad99x2 77e81f1e5944d98b3acf887d3aa443b252752e94x2 7add5243b9db13a9f8e765c8ab8545c8e8fe606bx2 7dc7a17x4 83f3e51df7b87f5f6e626951c575ded1a512e8efx2 8621e4c6ba2c916a41eb34cb0f781171ead33fb6x4 86d99790dbaa8ce6bb1087ef92844d0abfdab015x2 8bafd79a3b54684e80e9cb1bafd4746aede7d3f5x2 8cb95ff03221067c511b3fa66d4f745bc4b0a605x4 8cc3b8fb3f2d8d4d6a757e014f19d1fafa948a60x2 8df00018a252baa9497615d6420fb6c10466fa74x4 90306d971bb8b8393336d893644124fb2ca11d21x4 9217ed16cb2918ab1b6b9258ae97e6ede244d8a0x2 9276b5e783c8cd5b3fe2bb716306b65004bdd940x2 927d66fbc294cb65242102b817a45fd80834e040x4 933dcdbf2515972280002929e7e597dead2e9ffax2 9418e3ff9f1f4c006b4661311ae9376c52d162b9x4 96e9475b963218bb702959524187342671f6b080x2 972f9a5e2a07674d92610c478aac1b205d60724ex2 9c3673ba04009377cb0c81ccb6cf5078aec1aa95x4 9d804c54ce962408ae6418255a83a13924f7145dx4 9e0519239108a69b7e9bbc5e9182ee139a0d7961x4 a03cabf3a36a42d27d8d997ed31f034f50ba6cd5x4 a102a2a157868ca51d83eaf5a119ccd9976a113ex2 a1826b725c29fbb175fa7b4fc005aa3d78c32015x2 a4aa74232e826028cd2f7ba0445caf8a8b52c509x2 a4f893b66c18c70f2b22f29a2b55097b73c89941x2 a51e4bedccfafd35b7cdd0ee3e22267dee9f90dbx4 a96fffd18487a29c0a30d36f00cb2b2d91f6d42cx2 a99b7e74c8928f43f6975773a8c862c8316178bdx2 a99c355e8199adbfd67c9a1fffbd85b810b196cdx2 af6e9181620304c0d818121c29c074e1330610d0x4 afa422bd7ca1eef0f507259c682fd876494d9c3bx4 b0c428e6f993e1b5ece5c1c3cb2523e887cd52cfx2 b2c56ec8f20c66773a1a813034ffcdb60841f1cfx2 b3d1c1c239142e806be0b7329d304b94a58913edx2 b5042622b8b78340ae65403c55dcb9c7416924dfx4 b7674782679e1514a0d154166b1d04d38aaac4a9x2 b79752d2a8578d94743e2a95c50af297f780c0dfx2 b7b173694d588ddcfa432f079baf763cbbbaa5c4x2 b98e74f517b36929f4208506e5adad22cb767baax2 baa2cdf5ca2b2717fbb88d91955d69d8651df3e4x2 bb2ff68a1fb71cb4b0eb9a9e17b66c52aff680c6x8 be53dc3c9acd9af2e20d0c3c07cd77115a594cf1x2 be8f330f83ceddaf3baeed57522e571572b6b99bx4 bf2aaa1b1830e534ba651d422545ac08a115151bx2 c2925554c677da57390f940d856871e18daaacabx2 c56456cda8151c9504dfb7985700824559d769a7x2 c5941e5aae7fd5aeac55d66933cfb82b9aabeef8x2 c621317382682206fb58ab92ebd3e1b6fdd10ce9x2 c628b357ed143d8492756d5c1458cfb9fbeb29edx2 c7c678360624da5bc7eed2152789fa522880db9dx2 c972de5369a1261ab674a3f5e3a80e8ce3e8cdfbx2 cba1a0fe1289ee7f5dd46c61c38d1e1ac5437bffx2 cc6756b61ed90b6b9227f670e0408d5d9bd48551x2 cdde8e655bc1c5c60a07efd216251d77c52fd7f6x4 ce26eda3481cd796f76ba4c53ffe1da23b53f166x2 cf9452443bcbf3b1a4b435ef7d624364f1b65ca3x2 d0f93fa6d8338149943ae640c53db07de827867fx2 d35d9d23263c8e4af561f615c960c91697ff200ex2 d627a8a86fcb062429282f79f3f256f181ed2c7bx2 d94bb632becfe0ba96926b9909ab06d1f87aad6dx2 d94bd36fb7eb32e790dae0339bc249069649a637x4 db6138b168699736a6463c367e12ad0a4c36a25ex2 db919ff9912b4d61d1b702a1342b8bde39270031x2 dc2e1af2dab8ef81cd4edd25b56a2babeaab8cf9x2 dea7eb466e98cc226c4ac65587581fb49926820cx2 ded0285b96b4d3f5560dfc8856ad5ec4a9b50ba9x2 e0e07812224d327a321babb554f5a5758d30cc49x2 e5694ac7b5e4394b920c6cab48b7bfbd871f84bdx2 e5cef9618c3f4fd31bd6fb1e83f0f18022280dacx2 e7acd64cc99bd346704423dc2bfea1ab0a08ddffx2 e8f10244e3859e8bb5b6be3823c9bbea2c130573x2 eb3b7fc0f9c0d27f471550ac3316b17d1987388fx2 edb55fd8e0a3bcbd85881e423464f585183d1284x2 edfcc6ffb188e4614ec9b212e3208b666981851cx2 ee3ab548e92345eca0cbd1f01649eb36c6f29454x2 ee62701f5634e904e42e218baad142cea2bcd332x2 ee8042ffce4cb9324dfd79efda5984f37bbb6910x4 f07df938d00f7419b40fa65aa912966d0efac522x2 f0e7b42704e6b33958f242d91bd690d6ef7ada9cx2 f362c8eb3b8ec5b7f312f7f5610731c0fb299a06x4 f36b8a4eea4ce8a0bc035079e1d259d29f5eb7bfx4 f593292a082e5ef9336a8db2b4b522f7f3e36976x2 f619e6a05029538886d5a9d987925d573b5bb8c2x2 f72a6174ab1f0f5a053435f80448b4f6837fe6d7x2 fab7247d2f0e3a29d5daef565f829f383e10e5e2x4 fbecc915a10c5a3d634c5e2c6ced4ff479ce9953x2 fc42bbccb9041fafd194fbfdf3eab1d44cb5c45cx4 fd68ea6fcbf94fc1d38bfefd3692fe094652ab3dx2 fde1a8235fb73125217bd41e162aa0a113f33552x2 feadf8eb0b4acb6ddfa4c0ab2bbc6d88b8e12d82x2 fec06c610ed7466b401e29cc567a58aee5ed826ax4
M/v6.1-phases/129-security-baseline-review-policy/129-trivy-backend-image.json: 0487ea5601c944a84c43e78cd4b4d4625636e2afx4 04a438887f774779937fe151141077d0011e1506x2 0c9cebf596c8a65f2cd734a898435617a3104443x2 11f39e6c92ad589c04f7b3bc4da8ebed186efbcax4 1617a9ded96a9c7a8501f3568022a68831769219x2 1b61224b9348dfa64c8db1423bf2749390f87256x2 2e10b24c2ac93c1eeca5ba9df5d6ce5853ed1422x2 2f159d022523c7a6b78729a6632985cb7714fbe6x4 3337c83d21c8eb114e0d4bb275e561dd3493bdb8x4 390e0c88c2c002a534d1106fad85dc1f7870e180x4 3954e440038616cfc4fb8de305248522d82a1400x2 396b29ff3a4cc61853e001323fc3fecc8b3c83e5x2 3f647a9e2d06f9600a7bfefdecb2a29af94eacd1x2 4107c3f70dda302e0c3ed46299419245a8a280b4x4 411c59abac766b94c3f2fbcd3d51860957514066x2 4611ac476eb4670af114d05c867d9fecc8b9ed26x2 46face2356d44aa7294b2953722f216fbd833a17x2 472e0dab8bac78aa14d3ad6c4737cf6048651974x4 4b4b6a275d5e37bd490ab87b283817a32f2afafdx2 4cb582aeb09306d63e19151120817e0b2850f826x2 52b18513a07bf2bb0d0634688681f7edce36b9cax4 5a5ab66801c95d7da4230d08e9bbc6eb76b6c8f8x2 5d83634aa3bce1c74c3209d80090c0c72ecec2e9x2 5e92857fcca99fb8354fb048b9cf76710051734cx2 63a2b8e18b9ee005406b7f05be46d70e50d0fc1cx2 6440d281ac88714d96ea12641cc6ab93cdec1b8cx4 64ae5f8dae8a663935e22b0ed5b903d1f768a1eex4 6a00ac2fb58c84e0423f677e59488d86356d4970x2 6b1f7722a3e7bb97d04e8ef906fd72c0667ba5d0x4 6ed520f836d1fb6c0dff740e9b7b7d3ce5b4ba2ax2 71cffc2981f2d54b3937c25be2f5169b3fb04532x4 73100f1dca285f4b6aaf945bd7742017946c4901x2 77ace60ce1afe3f0ea9aecc56bb6172fbcf5c7a5x2 7cfbe098b63ab1c212dfb5ad1bc57e5770263cb6x4 89076557eca547817f2a05a1438c57ad7be9ab56x4 8c727744254977a7d038d1aa27fb9f2a0792daf5x2 8cfdc97165598834c9e85a2f84b0a1f0cf10b752x4 8ead4b39dbeaeb6c2877bf17e1d653cf629e257ex2 9067250c16711b535cad71ad86ba407c3af922d2x2 99685bc7c0c31a48840cb438884401572eba7b73x2 9a119bd6c4b6995447cf0eb77b80bf31fb2c32f3x2 9dddc367ab91bffbca7fe2388c610220c0548accx4 9eedd2f59bb3a8d0a839986a04b4f3117ca11e13x2 9f8b83dc12823eb91d3d82af705de979019c2fb3x2 a60cb759ef0690d74dcc0092508d7ce514ac6a48x2 a6ef95d903a909d82579946e87aa64be29f3b363x4 a8ccb1b2b42a302fd1a4125df12f4696e148b0c7x2 aa6ac512e2db55ec263ba2ebb51b42d15a763443x2 b12caefa01bbe46cc9014a4c7cfb35f3b155ce64x2 b6085d2de4114796eff48a127ca2513bdd6b2387x4 baaa3a1f7a8c6582f59bdb3ea5dcea090978af40x2 bcb791eb8b6a2fa81e00699fdb5e35d1cccf2bf2x4 c0d979fa47a4d4cdd511695c5e5f0ce3e8cf1ea2x4 c38121afffd1f2dd7681f7ac66058a3cd723d030x4 c9ff992bd4edf50fc593a94076982ee8f002246dx2 cb61a66120d91e281004d64c88c0f0d720a69da4x2 cef8a58ad0c65f18ce1685da1bc6492ac4ab09e3x4 d4759144417c1e52c22841c8576316329e0c423dx2 d53ced4643e66fc2388cab5ea6b4ac688bb7296fx4 d81ee5ab7499566012090e4613cc5298d9fdd0abx2 d83ef7553557e0c13683b1205966fdddbc88016ex4 da6b8158c857a3dd084850eac96f5385d654dbe2x2 dc8c1ca6362d648f03640184baf8914b62b643fbx4 e20378c58b772b570ae6c2e2d1b2051b71e000f4x2 e90c1f29e930c6df6953901622c4e068f783a6a1x2 ee136ac0b23287c5e1f0dfd89a7a78477b002ba4x2 ee13a18ee7e29d75872017403d59c0484dacd963x4 f1fd914fe77acf38e679b0172a405d8701b18ee9x2 f76a05ce85d3f6f3f1b641db96da979fa019e3b0x2 f8c0fdb6d8c9abba1d23431dff89933eef6f3ec4x2 f9a159c3997e6c1da5573bfba3a8a7bb95cd5eafx4 fb102670f3c39367ab79377b184dcdabc4365af8x4 fcccc512533b4dff6f44ad36b06f9b43e8848d1fx4
M/v6.1-phases/129-security-baseline-review-policy/129-trivy-frontend-image.json: 1518aecb2e63a1d346b1268a3f8e9762b352a770x2 15e7acfae870cac0fdcd359855538d5d66f14020x2 168d040db4da450eed3e2eea2499250a15baa33ex2 17bdee99ec6bee07d5b2bcb7f1f127f5de88f1c1x2 19265fe5d4bb277cd1809a57a368675e22884562x2 1d5e72df9d5686b8097c10dd011e514c82331bddx2 1fc94b0c28626c54e8a8228865f495aa24e5ab67x2 24b50bfb674c67e129581a1a22c1c3ed523b6d48x2 2bd2998305b57d2a423cc414a00eade0c7a29e2bx2 2ca32642a70a736e3e1f146da43a55e33f5210c6x2 36c7d635d1ae05ba1f39f47fa7291eb075b52debx2 423ba63407703be499b656a29679be5117dfddd0x2 44be9087b8138559ee748f340b21c8c07d277b59x2 4d170b7f5bafdf63f3b624e1622df7481505b4f1x2 4ddba9d26d88e1cd3a73eeb4a1023c0cdd2af00fx2 4f8208923f08ce723551747296945275f99db5d9x2 5ea424050a6d20efe6f2120e7307386cae320275x2 650a5493a6b03e8d0dc3b7b1f097e99d77415861x2 673c1743e144f254179f1bec513b2e5a7623e3e1x2 786921bd8e2d8884a2433d6ee2f9d0f8224403b6x2 81c4925e824923a8d1517eac432b9936ca7b45b0x2 893e617636f201599fa29f84812beabac8c517b9x2 9b6b3204dce63c08ddb9c0640d691d0c1cddf560x2 9cd8ef88082ae6010b82ebf925f13421ed50e714x2 a1389f5e6ee2e69dce6ae4d25f52fd647b2de358x2 a4c1c8c36c10fa79e7b5d10a1fb6bdce7157f59dx2 b03d565d58a5395460aeea2c52d13757c074a5d3x2 b5741980670194e08031897e5c8a5a60221d2719x2 c1c5d1eef38fc6bca4e6259e47e02c47abf28c3cx2 c24a770882be0c1cc5595a04bc26bcd4da430ccc c9ca54183a86207a6a288af3e4a260609b0bfc12x2 d1ee539ba0630a4408992f63bb96866237807eeex2 d7f5fc17a5a0a0ca52409a667a05e29b57683cd7x2 dc3d8d0cb2b1c144808828f7f7e16f0330d3c034x2 deb7f382502fcf6800c65eb9842f3e218de8c96cx2 e4464895a59b8986d7d9784a1880ef1552481e68x2 e62a6cad1ec6d6b5556be900ca6645802a58e759x2 e71cbbcff80122d4d5c164ca6d32e2bc7d3fd59fx2 e93dc4db249a56c5c5ea5bc61852beb15a143708 e9659a34219ef24567e259306ffdc31a8e8ecaa6x2 ea5e9b75d58d858b8096c04017db2c1a9408b2b8x2 f0ac6566932dab0460792138c9d91e6a35ae24c7x2
M/v6.1-phases/129-security-baseline-review-policy/129-trivy-frontend-lockfile.json: 0160a719063fb0a77f4fdf9500b9166b91e14329 01db48010f594b98f7b323be18b393791c66ed1d 025c30f55d589ddbe6048b151d77e904f67a8cc2 048bbd0a252971be86d6579f0dfc87f8de5b9c47 0542a216860fd70c062a4730e620576f62ded057 07ded4941b1e72afec862958c3b8ddf468f3b429 09e6020d1950e54f361f7ad00938ecd4dde60929 0bcbfc0a5928c3073d48f42999d1ce4fc1c42fbcx2 0c180a4 0c45036d6b0ddf42ab2fa44639dc8710825d5c0f 10d93fc332f2c8c161982dec3833201de29891b5 1257787x2 1260c3845f54502a05a87594f09a334786bb34d7 1325a87dfb3492f8e87e6b0a84b3bda4e82e3436 1343629d57fea413644a5c9d41ff1e59619f3f28 139d015104e71433ad52a41d19467c48ecbb2c7dx4 14e53888cdfd1b9798faf5b634c4206409e27fc4 15cc006aa9f8683dc5f7e895d011fa7dc751ce35 170b92791421bcd484f7325936d989a82d6bd4aa 1858656ebb1e919311c1f31613dfd581b7214349 18bc8a1e09d15bc45815154a289dcf6fd5254d00 1b5a5312c3a7d7a30c31bf0d000b39a8a2531e1c 1e30c930238d7162802d88a94189182def178dacx2 1efee7c397c191da6287a78ec19512476a966a7bx2 20e00ef7808de6d330c5e2fda530f686e08f1c8d 21693f406f0142f3504192e9f9b022dcf84782ae 21ea1f9d70495c931f55dff893a8fa38f4f2e6bd 21f80b3 21f80b33e5c8b3f7eba1034fff0da4a4a37a1d41 22bbaa4487a3e6c1197ca619840de4615d0c3404 2322e111cc321413ec2b7b76d01be533d3de9d7d 24f13e79ee1343a7e30bd6f6c9d9cdbf0ac9b2b7 299162740d5f39120092277e70efacb4d151c1c6 2a6d357a18a68e6d812824379fd3388a1ae50d05 2af0faf88b906d3127a360c3ac75164c0f95e5a5 2b3f749336d356bbbc50192f87f6cf7bc714721a 2b8ed402cdab6dfc5e829b480806dcd8db94161e 2be07bf97b3022e0324142d31f99f6e019d815e3 2c7d7e1227043c644c4c32cfd1e276f4fd4fcb11 2d50fbabc80e4d0884fe0f6a98fe118ce6faa353 30bfe5139f4b0825c90cd725f9a7e3f9af5e120d 311ac0d54994158c0a384e286a7d6cbb17ee8ed5x2 316359e6019c39b3254c8ba8e25dc586a480652cx2 33928bc24f742ea8422ed90d17f2e0cc83e4d09d 33a5ef17b8d800bbfa8c52b14c39043b6aac1a96x2 3485bc06ff8a0251505f44a00414d90df2466639 3492672eee593d5c158f239b6e9115498a5dbeac 3728465caacef4b16bc84b7d14760f1c8fe41595 37f3417c82994279656854f83ce938acd81c3862 39933a1f1422986f14e2d844f552238feb40f5d4 39e6493c1356f30a0084171627eb266786e1620e 3a67f7f3997e1437d108f7bcba2dbcee2df69221 3bf91ddb493e853957f3a58e155326a668ab8aef 3c2f9bf2ff8fe63d056a8f9cc52d825b66ca79fc 3c6726599cea8646384dde846c97d630da472a74 40f8f4e229d963cd7fd2890bda2aeebe7005299a 433eb413dc305ebeb93b8ebcde0095a8fc0d5fa0 44ae0c8cc4d5ab2bed529127a4ac72e1483ad073 4516eb521f13a46b2fe1a1d2c9ef6b20ddc0e903x2 455015be1697dd89974a68b70350ea7b2d126d2e 45c0e3392a298626955a0ab93a8e51232daac721 469ead1231b4cc059f2150c626e1e0c2895c0134 48fa2233bc092f650119f42df043050737cabf39 4a9dafb16ff43880cf590e6d9c2aeee25fbff6d7 4c4b23dx2 4f7ef6806e53 4f7ef6806e532ab9e29ccd6229b1b9d241e1b1f0 4fd5a0c61e627f928b7003adc4ffe1e55ec63420 4fe5bc5fefe5ac81a200fc8e1cf84b8bf8464451 5171e681c0922b7ae8bfaf9a331e309107be6edcx2 51edf2b072902aec6d30c90ebaafd8f121c6f9d8x2 52774a5c35df36b0bbe439cd4c12c3dc0e50e3b9 531e9c5a3ae058d10de33f643055bd4009a87178 5463db2735476959b8af67756f4e513f4fe19115 56368cb3d66c73ba0ee9b6b834fd31b22c2fd71e 59423c6f8cdc78742ac00e25a4dd39ef16b702e4 597f254c86d151568511eeb9a1df761fd12520b3 59811921d3c7d599077b8cadccdcd65a233165e0 5a0724d14cf34a27a3b070224d2996cdd611df9f 5a1867390b91b8836f49af76c45427279f513325 5bc698cef66f8abd12610dc623e5d67cbc0f869d 5dabb86732aa2a7655e258719970e61e12b6b4d1 5eceecd27543b8e056b9307d69e105ea03618a7dx2 607bfbe953f28a14c2e06ae64aff38c81ca2937f 62b191792df0a0bc56062e5a875bc74aae2a51cd 6615e0175e9b635bcd2e3e87a47daa82f6f5b728 662d0ea671fe64139e79533c913fce412765e1d7 66e12816064cf3068f63bd134748b7fc4e779bad 6735c94873ca570bcdd6a0690033bdd3126379d3x2 688a99eeaab02627c2b89ba8ba4821fecfa659cfx2 6a0607a929d888893f0c91d92dce2fcfdb3662a3 6a8e05f9a485188ed730ac81e81ae221352ef480 6cbb025ff87fca1a3d00d0ccca0eaf3a6385c3f1 6ccc67bbaba71d3d77a21d9b636f4171a268ce49 6d583124e7cf60b640097d64144ed633cc450584 6d8dbc6cb590edf766fcb66b636ca6b654e99c37 6ea54ef8c4051e95bb68c89d4a5c9274fe6fbb4b 7087969281cab8ba8ae3babf1894e819068b3bb4 720b566290793d4358bf39843adcb7cf4da4548f 727075b5bbeb77fbea22041b36b72a73042160fa 740a0b7c173cb4a83a5b693e96e8f3a116cfc400 780911d84d18e2c5fa008ed0c0d387631ec11965 789ef26461c 789ef26461c648480433846607154f52d74ec9ab 79f002f2286c03c88c7b74c511c7f9fc6dc46694 7a71c728ad116bd78699a258b2014ce9585729f5 7aac7f12f757844763c8b8f1ab6e305e80d55838 7beca139e70f9075c6b19700fcb00dd8033e5da8 7c19f8b97ec51f1f20b4e3d9d5820cb8d5176058 7d3cf924c262c486bc77f951348f4e5c847b7b42 7dafd8e56f152403a3230608fa4005273c2e9e17 7eb65d857e1a40de11c47461cdbc8541449f0606 7fd684f89fdde3549563d0a6522226a9189472a2x2 820e8478dd7da3d09f187bfaf35d50b71f67b8b4 821dfed7b5db7f88e92f56c60eef32c8135077c3 835d6be91201122d9adffb0c0c8c094189ace265x2 85a240551c9feb8b8a0ecc56c84b2b3015add8a9 8859c37 8859c37470e11b42b547b275e4e9bd0bc8cc5464 885ddcc33cf9657caf38c57c7be45ae1c5272802 8b34a21e0839b37c094066816fb2c2c48a2adcf5 8ebd5df9932854547963e3255c8454e62430e05d 8f5868fbdbc8f1146dfc1bcd1f2d117790141390 8ff9b9a9efca7c6cfd5243569440de8d7a33aec4x2 905aedbc20661e0e2fa378783a7ec44a5c3df43d 9161eded1ff55fad9d9714c6ad6c0f0283547799 935d78f32f335b2ff76578e5c5e877d31ae9888cx2 93fc250d8b4df58ea542cb945171de8013d5e6d5 9438266d6a7ded688c8bc7c4ba506da17f44a17b 95663d3eb7ba26f4854dd19d3b4f4425760cf56c 9aff14bd727f8b0435c963363fd803260e7b8e3c 9c28d724c5a7fb086ebaa812fdc1ad6e957c63bc 9d22943fd46c8ae4b08236425fa3549e10e9ad1a 9eb8759a9825c046f57f7f695f1944bc39b88abd a0ebf970f2d752e5f58527cd2942ff48be4f46bdx3 a1bd33999ea75262c4749fff3bbb0d1372bd07b5x2 a586cd72e3f6122792e631ecf1817e5cabb803ec a941e626411f576f8d90883231e57b6c9d0ff98b a9a3df299378d9cbc5f069e3536a369f8188c8ff a9b8d67353630aab053cd727cf629023dd018d2b aa921770d09bc35970362d5a2630a878f6d982fd aaec7b78b3ce2792585b4b300ef1bd5dd5b3e8ad acc5c5d60c4209571789496e1732468911c7e12a af7484043ee075a6f216da0ad77e1dac55199235 af88b1f5d82844a4761ea9a977156c98e2b14ca8 b0036ed60dc9facd7f1191a50dfb3076500202ac b110a3571c37dfcf9d1c72ce2e2e178c78d1a424 b470278920fffcfd6d76002755d6db53db827679 b5084c7dc239 b5084c7dc239172d75c336b1cd51ddac023938a5 b61d9432bac7caac51273ad209862e4c0bf935ae b6c5a00252c37da9dd2db9bead053bb843e1f988 b825313243dc55757e8d7c0f9e7a792135e13473 b9cacd9e55e7a1fa588fe4b7bb1159d52f1d902ax2 bdff773f98e5988616b7039cc9b508df5d640b22x2 c0b095bdc52bc4c36dc88deddbadabc49f8371e5 c3e06f92e969952466b4e2f5801e85e1e00cd905 c43b23fdc6b37e1283d4347408bb16800f867d9e c55e67d8d8b1c56a2474afff15c2891166b2d364x2 c64b7488d2731dfa16213739b42c34faf5a9eba3 c6a74bfd9d8c6b0df5362b3c7ae88d8021cb1e39 c7e33ec13ac1a684c116720843ce24e208611754x2 c831020fb1fa2e929d222f6c84e1abfe013e512b cb105d7c79069150982fa11acada0dd94a60dbbc cb3626d0f3342fdf179cd425fd9c4fbb92c7d0e7 cb4b9e47cc2ec777c14b2b4492fb431a56f6a031x4 cb75bbb34224a968b4ad80cab8b7aba5e0b3b28a cba3a52ac2e7abcc4e656d82af8579ea82c2bb9e cc067c85592415cb1880ad3c61ed923472452ec0 cd076e117cfe4cb8d31f9eb11d2e8f38a6cb8faf cd3f6f7194f0e5c9d4b26ae0cf232018d0f388fc cd8af90b38ae33c2838d54a2d629774122effe95 ce31bc824b578008faae5d3350da66c1b5f71548 ce596e823f0d7b883a433af1d5a839a8b9fe0242 cf7658058ceeaa8619d5ae0ec90be6905209d016 d03e960c7cc3179ef25c8a44b4f94dd499625546 d13ff455a58b0d56704f0111e3c2a0b16ceb06ebx2 d74e63030c012e3b7ae81657b8d665619cd51b95x2 d77f6b1 d90b6612a5a84385bdcb556c44578eac76dc0f6b de733e2d8959559f7bb255d5927f3afcb6f31589 de84f144e9816f30e25fc8179e2e1249ab6df0dbx2 e06a510x3 e10f8d40ce9d1ab47f66d65a16b48086432730d0 e11a68ed4ff345c79402476f7a00d473443e318d e37c5b0b785b165e27508d2489fdec8e0f18b10a e570d8d016096b5f8f6f09808376ca6cf73f27d0 e60e716f41d1d73717e2d803d20b68d2c6d20a0f e835c9b71eab832bc6106944bdd26ea96cf2c66d e83d321 e83d321ffafb38cf210683ac31714fce6ce1c6c6 e905b5b87e6953bcc542af90557b2fee5b7b5974 ea28e66926460656815cee9b7f2dfaa872513a8c ec80fcd5d7b97defecfd39717d782a9f9f8b89dd edd12e282620ebf770d67316f19cf91d4112a1bd ef902257e0beacbb83d2a9549b3b83e03514a6fe f02d9fde0b195afe3ea2944414186962fbbe41e0 f0d76c7da13d5e794807b82f0b86c1931a8438e3 f13cd835d4b8e860b1d4d080ad8a490cc2463679 f2931a3ff2a3a31abf84ef01a7400b270aad6405 f3c6c905f47831007490f466c5945012e905cc52 f4123ed9ea3c7c52380cc99a079a4d773838846e f690157d728508652fef14673630c71515123e96 f6e6701bb1f16f2dd242b321374f1b6cca6eb6d4 f7075eae3a84c3473ab4bf0a777da28db208e916 f70e2c31684387b3231cc38512a31df6ca76a1c7 f9914ad9effc865ccc27d816255625890b31ca51 f9d13f150847d117877adee3460a46eceb0cf49b fab3b13639339cbd5ba1166a5b23d9ac30c5f64f fd26801b3b387742fe24a90ed4b275dd6072209f fe5a11d3ceac5ec10d6d7d21a46d4caca132c48fx2 ffdfa3e3806bed17c0874b8f1439b084de354a7ex2
M/v6.1-phases/130-backend-upgrade/130-03-SUMMARY.md: 2ac8cace b48e02e0
M/v6.1-phases/130-backend-upgrade/130-SECURITY.md: 40271157275x2
M/v6.1-phases/130-backend-upgrade/130-VERIFICATION.md: 38921799678 40697017846x4 40950956351x8
M/v6.1-phases/130-backend-upgrade/130-trivy-backend-deps.json: c0099988x3
M/v6.1-phases/130-backend-upgrade/130-trivy-backend-image.json: ac7aa2665345ebbf3f7765af704c7948b98de63bx2
M/v6.1-phases/131-frontend-upgrade-node-wording/131-03-SUMMARY.md: 4ac8f977 e4eb834c
M/v6.1-phases/131-frontend-upgrade-node-wording/131-05-SUMMARY.md: 40876143719x3
M/v6.1-phases/131-frontend-upgrade-node-wording/131-REVIEW.md: a3554c0d
M/v6.1-phases/131-frontend-upgrade-node-wording/131-trivy-frontend-image.json: 95ec5421703049326519b1d799ccb340b96e5e41 df549e4ab22a6d83512dfd90ee9d67971330e4ea
M/v6.1-phases/132-pre-deploy-scan-gate-close-step/132-RESEARCH.md: 20261026x2
.planning/phases/134-head-scrub-counts-only-measurement/134-01-PLAN.md: f3837cd386b7x6
.planning/phases/135-history-rewrite-reference-repoint/135-02-PLAN.md: a19f968bx4 a40bce548d2cx5 aff61f90x4
.planning/todos/completed/2026-08-02-migrate-to-opengsd-gsd-core.md: 20260802
CLAUDE.md: 9a78f6aa
frontend/src/App.css: 61dafbaa 646cffaa
```


## Deviations from Plan

None - plan executed exactly as written. One note on the tool: `--verify` skips the tokens listed in
`repoint-unresolved.tsv` when looking for a freshly moved citation, so a spot-check removal (none occurred) would not
read as stale.

## Auth gates

None.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or schema; the plan handles no untrusted external input.

## Notes

- No push was made. The pre-rewrite backup stays in place until Phase 136. `git filter-repo` was not run again.
- The value gate was clean before and after each of the three commits (186 needles, 13 values).
- PRIV-03 and SEC-05 stay unmarked; the phase close marks them.

## Self-Check: PASSED

Commits 1fc79182, f4851412 and c34f43e7 are ancestors of HEAD; `local/135-repoint.py` exists, is untracked and ignored;
all tracked files named above exist.
