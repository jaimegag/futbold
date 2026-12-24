# Security Policy

Futbold is a personal project with one maintainer. This page says how to report a security problem in it.

## Supported versions

Only `main` is supported. Fixes land on `main`. There are no release branches and no backports.

## Reporting a vulnerability

Report it privately through GitHub: [Report a vulnerability](https://github.com/jaimegag/futbold/security/advisories/new).

If the link does not work for you, open the repository's **Security and quality** tab, then click **Report a vulnerability**.

Please do not open a public issue or pull request for a vulnerability.

## Scope

In scope is the code in this repository: the backend and frontend application, the scripts under `scripts/`, the GitHub Actions workflows under `.github/workflows/`, and the Dockerfiles (`backend/Dockerfile`, `frontend/Dockerfile`).

There is no public demo instance to test against. Please do not test anyone's deployment, including the maintainer's. Run your own copy instead: see [Try It](README.md#try-it).

## What to expect

One person maintains this project, on a best-effort basis. There is no guaranteed response time (no SLA), no bug bounty, and no promise of a CVE or a published advisory.

## Known non-issues

- **Local-development defaults.** The manager login defaults to `admin` / `admin` (`backend/src/main/resources/application.yml` and `docker-compose.yml`). The default `local` profile adds a read-only `viewer` / `viewer` login (`backend/src/main/resources/application-local.yml`). The database credentials are `futbold` / `futbold` (`docker-compose.yml`, `backend/src/main/resources/application-local.yml`). These exist for local use and must be changed in a real deployment. The `prod` profile has no default manager login: startup fails unless `MANAGER_USERNAME` and `MANAGER_PASSWORD` are set. The backend image starts on the `local` profile, so a real deployment must also set `SPRING_PROFILES_ACTIVE=prod` (see `backend/README.md`).
- **The private player link is a bearer token by design.** Anyone holding a player's link can read that player's read-only views without logging in. Those views also show each tournament the player is in: its details, standings, bracket, full fixture list and top performers, including other players' names, goals and assists. Access lasts until the link expires one year after it was created or the manager generates a new one, which replaces it.
- **Scanner-only dependency findings.** Every deploy through the CI workflows runs the `security-scan` job (`scripts/security-scan.sh`); a manual run of `scripts/deploy-cloudrun.sh` does not, so run `bash scripts/security-scan.sh` before one. The job runs trivy over the backend and frontend dependencies and both images, red on any HIGH or CRITICAL finding with a fix available unless `.trivyignore.yaml` records it as not affecting this app, with a reason. A finding only a scanner reports is already handled there. A report showing it is exploitable in Futbold is welcome.
