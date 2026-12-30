---
phase: 156-settings-first-public-deploy-live-checks
reviewed: 2026-12-30T01:26:56Z
depth: standard
files_reviewed: 1
files_reviewed_list:
  - docs/CLOUD-RUN-SETUP.md
findings:
  critical: 0
  warning: 2
  info: 0
  total: 2
  necessity: 0
status: issues_found
---

# Phase 156: Code Review Report

**Reviewed:** 2026-12-30T01:26:56Z
**Depth:** standard
**Files Reviewed:** 1
**Status:** issues_found

## Summary

Reviewed the change of commit `f00c80c6` to `docs/CLOUD-RUN-SETUP.md` against 156-CONTEXT.md D-04,
156-01-PLAN.md Task 2, `.github/workflows/ci-cloudrun.yml` and `scripts/deploy-cloudrun.sh`.

The hidden-prompt line does what the text says. It was run in interactive zsh and bash on a
pseudo-terminal, with a stubbed `gcloud`. In both shells a value holding `$`, `!`, quotes, backslashes, a
backtick command and leading and trailing spaces reached `gcloud` byte for byte. It was not echoed and was
not in the saved history, and `PW` was unset afterwards. An empty answer added no version. The three
copies (A-4 twice, C-2) are identical except for the secret name. The `:latest` and `:1` statements match
both deploy files, and no other doc describes the old template.

Both findings are in how the database password moves through `PW`. Each one stores a wrong
`DATABASE_JDBC_URL` while `gcloud` reports a created version. Neither exposes a secret, and neither
affects the `MANAGER_PASSWORD` or `VIEWER_PASSWORD` rotation.

## Narrative Findings (AI reviewer)

## Warnings

### WR-01: A-4 sends first-time setup to the C-1 Step 3 command, which stores a wrong password there

**Classification:** WARNING
**File:** `docs/CLOUD-RUN-SETUP.md:187-188` (with lines 128, 164 and 587-592)
**Issue:** The A-4 note says that for `DATABASE_JDBC_URL` you can "use the command of C-1 Step 3". Before
this commit that command held a `<url-encoded-new-password>` placeholder. It now reads `${PW}`, which is
right only straight after C-1 Step 1. In first-time setup `PW` is wrong in either case:

- If the A-4 template has already been used for any secret, it ended with `unset PW`, so the URL is stored
  with an empty `password=`.
- If it has not, `PW` still holds the A-3 password, which is plain base64 and not URL-safe. The A-3 note
  (line 149) says a `+` in it decodes to a space. About 48% of generated values contain a `+` (measured
  over 20,000 samples). C-1 Step 3 also says no URL-encoding is needed, which is true only of the C-1 form.

Both were reproduced with a stubbed `gcloud` in zsh and bash. The backend then cannot log in to the
database. Both deploy files pin this secret to version `:1`, so adding a corrected version is not enough:
the pin has to be edited too.
**Fix:** Say how to set `PW` before using that command. Replace the last sentence of the note with:

```markdown
> `${SQL_INSTANCE_CONN}` is not filled in: for `DATABASE_JDBC_URL`, put the resolved value in by hand
> before pasting. Or set `PW` to the URL-encoded A-3 password with
> `printf 'Value (hidden): '; IFS= read -rs PW; echo`, then run the command of C-1 Step 3. Do not skip
> setting it: the template above clears `PW`, and the A-3 password is not URL-safe as generated.
```

### WR-02: C-1 Step 3 clears `PW` even when the add fails, so a retry stores an empty password

**Classification:** WARNING
**File:** `docs/CLOUD-RUN-SETUP.md:590-592`
**Issue:** `unset PW` runs whether or not `gcloud secrets versions add` succeeded. If the add fails (for
example on an expired login), running the block again builds the URL with `password=` empty, and that
version is created without an error. This was reproduced with a stub that fails once. Step 4 then pins that
version, and Step 2 has already changed the database password, so the next deploy cannot connect. The same
happens if Step 3 is run in a new shell. The A-4 and C-2 line refuses an empty value, and this command does
not.
**Fix:** Refuse an empty value, and clear the variable only after a successful add. Checked with a stub in
zsh and bash: after a failure `PW` is kept, after a success it is unset, and an empty `PW` adds nothing.

```bash
[ -n "$PW" ] && echo -n "jdbc:postgresql:///<database>?cloudSqlInstance=${SQL_INSTANCE_CONN}&socketFactory=com.google.cloud.sql.postgres.SocketFactory&user=futbold&password=${PW}" \
  | gcloud secrets versions add DATABASE_JDBC_URL --data-file=- && unset PW
```

---

_Reviewed: 2026-12-30T01:26:56Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
