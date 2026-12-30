# Futbold

Futbold is a self-hosted web app for one soccer team, run by its manager: roster, tournaments, matches, stats and standings in one place. Each deployment serves a single team; it is not a multi-club service. Matches and stats can be entered by hand, and an optional import of [SubTime](https://www.subtimeapp.com/) CSV exports fills them in automatically. Players can view their own stats through a private read-only link with Stats, Card and Pitch views.

Futbold is a personal project, kept up by one person. Issues are welcome; outside pull requests are not expected.

![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Google Cloud Run](https://img.shields.io/badge/Deployed_on-Google_Cloud_Run-4285F4?logo=googlecloud&logoColor=white)

## Features

- **Roster management** — add, edit, deactivate, and reactivate players with name, jersey number and photo; each player's actual positions come from the minutes they played, using a 16-position vocabulary (GK through ST, including LCB/RCB, LCM/RCM and LW/RW)
- **Tournaments** — league format (standings table with W/D/L/GD) and cup format (knockout bracket with 3rd-place match support)
- **Match tracking** — squad selection per match, goal/assist/card/substitution events with minute, full match stats, and penalty shootouts recorded with the final score (shown as `1 (3) : 1 (2)`)
- **Match timeline** — each match page shows its events timeline in minute order (goals with assists, cards, and substitutions), with a toggle to hide substitutions
- **Player stats** — the Stats page totals goals, assists, and minutes per player for one or more tournaments, one or more seasons, or all time, with top scorer and top assister highlights and a per-position minutes breakdown
- **SubTime CSV import** — import a match export from SubTime to populate stats automatically, with a player-mapping preview and conflict handling before committing (see [docs/POSITION-MAPPING.md](docs/POSITION-MAPPING.md) for the position each SubTime column is stored as)
- **Player cards** — a trading card per player with photo, position badges, jersey number, team logo, and a By Tournament / By Season / All Time stats selector, all gathered on the `/cards` page and exportable as an image
- **Private player link** — each player can be given a private read-only link that opens their own Stats / Card / Pitch views without a login
- **Share link** — managers copy a player's private link, or download it as a QR code, from the roster's Get Link dialog
- **Manager & viewer accounts** — username + password session login protects every manager route, and an optional read-only viewer account can browse the app without changing anything

## Architecture

![Futbold logical architecture](docs/images/arch-logical.png)

The backend is a Spring Boot 3 REST API backed by PostgreSQL 16. The frontend is a React 19 SPA served by Nginx. Both run as Docker containers — locally via `docker-compose`, in production on Google Cloud Run behind custom domains. Cloud Run is the only live deploy target; Railway, the former secondary, is paused (see [Railway (paused)](#railway-paused)).

## Screenshots

| Roster | Global Stats |
|--------|-------------|
| ![Roster](docs/images/roster.png) | ![Global Stats](docs/images/global-stats.png) |

| Player Card | Match View |
|-------------|------------|
| ![Player Card](docs/images/player-card.png) | ![Match View](docs/images/match-view.png) |

| Match Timeline | Pitch View |
|----------------|------------|
| ![Match Timeline](docs/images/match-timeline.png) | ![Pitch View](docs/images/pitch-view.png) |

## Try It

This runs Futbold on its own with a made-up club, Riverbend FC, loaded with the same demo data the screenshots above show. You need Docker, Java 21, Node.js and `psql` (versions are in [Prerequisites](#prerequisites)). Stop any Postgres already running on port 5432 first; the backend uses port 8080 and the frontend port 5173. Run every command from the root of your clone; steps 2 and 4 keep running, so each needs its own terminal.

1. Start Postgres through the Compose file and create the demo database:
   ```bash
   docker compose up -d --wait postgres
   psql postgresql://futbold:futbold@localhost:5432/postgres -c "CREATE DATABASE futbold_demo;"
   ```

2. In a second terminal, start the backend against the demo database, so Flyway builds the schema. Wait for `Started FutboldApplication` before the next step:
   ```bash
   (cd backend && SPRING_PROFILES_ACTIVE=local SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/futbold_demo ./mvnw spring-boot:run)
   ```

3. Back in the first terminal, load the demo data. The seed script only accepts a loopback connection, and Docker's port forwarding does not count as one, so it runs inside the Postgres container. Running this step again resets the demo data.
   ```bash
   docker compose cp scripts postgres:/tmp/
   docker compose exec -T postgres bash /tmp/scripts/seed-demo.sh
   ```

4. In a third terminal, start the frontend. No env file is needed: the dev server proxies the API to port 8080.
   ```bash
   (cd frontend && npm install && VITE_TEAM_NAME='Riverbend FC' npm run dev)
   ```

5. Open [http://localhost:5173](http://localhost:5173) and log in with `admin` / `admin` (see [First Login](#first-login)). The roster shows the Riverbend FC players.

To clean up, stop the frontend and the backend first (Postgres will not drop a database that is in use), then drop the demo database and stop Postgres:

```bash
psql postgresql://futbold:futbold@localhost:5432/postgres -c "DROP DATABASE futbold_demo;" && docker compose down
```

## Prerequisites

- **Java 21** — [sdkman](https://sdkman.io/) or [Adoptium](https://adoptium.net/)
- **Node.js 24** — what CI and the frontend Docker image use. Node 20.19+ and 22.13+ are also supported (the toolchain's engine ranges accept them, but CI does not run them, and Node 20 reached end of life in April 2026); Node 21 and 23 are not, because those ranges exclude them; [nvm](https://github.com/nvm-sh/nvm) or direct install
- **Docker Desktop** — required for the full stack via `docker-compose`; Try It uses Docker Compose v2 (`docker compose`, with `--wait` and `compose cp`), which Docker Desktop includes
- **`psql`** — the PostgreSQL client; Try It uses it to create and drop the demo database
- **Maven** — not needed: the backend ships the Maven wrapper (`backend/mvnw`), which downloads the Maven version pinned in `backend/.mvn/wrapper/maven-wrapper.properties` on first run. It needs Java 21 plus `unzip`, `curl` or `wget`, and `sha256sum` or `shasum` (all present on macOS and common Linux images). Without `unzip` it falls back to the `.tar.gz`, which fails the pinned `.zip` checksum with a "might be compromised" message: install `unzip`, it is not tampering.

> For local development without Docker, you also need **PostgreSQL 16** (e.g. via Homebrew: `brew install postgresql@16`).

## Configuration

All local configuration lives in a single file: `frontend/.env.local`. Copy the template and fill in your team's values:

```bash
cp frontend/.env.example frontend/.env.local
```

Then edit `frontend/.env.local`:

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend base URL (default `http://localhost:8080` for local dev; set to your production backend URL for deployments) |
| `VITE_TEAM_NAME` | Display name shown in the app header, login page, and trading cards |
| `VITE_TEAM_LOGO_URL` | Path to your team logo (e.g. `/logo.jpeg` — place the file at `frontend/public/logo.jpeg`) |
| `VITE_CARD_TEMPLATE_URL` | Full URL of a background image for player trading cards. When unset, cards use the maroon radial gradient fallback. |

This same file is used by both local run paths: docker-compose reads it via `--env-file` (Option A), and the Vite dev server reads it natively (Option B).

## Run Locally

### Option A — Full stack with Docker Compose (recommended)

1. Clone the repo:
   ```bash
   git clone <repo-url>
   cd futbold
   ```

2. Set up team branding:
   ```bash
   cp frontend/.env.example frontend/.env.local
   # Edit VITE_TEAM_NAME and VITE_TEAM_LOGO_URL in frontend/.env.local
   ```

3. Start everything:
   ```bash
   docker compose --env-file frontend/.env.local up --build
   ```

4. Open [http://localhost](http://localhost) in your browser.

The stack starts in order: Postgres → backend (port 8080) → frontend (port 80). The database schema is applied automatically via Flyway on first boot.

### Option B — Backend + frontend separately (dev mode)

1. Start Postgres (Homebrew) and create the local database:
   ```bash
   brew services start postgresql@16
   psql postgres -c "CREATE DATABASE futbold;"
   psql postgres -c "CREATE USER futbold WITH PASSWORD 'futbold';"
   psql postgres -c "GRANT ALL ON DATABASE futbold TO futbold;"
   psql futbold -c "GRANT ALL ON SCHEMA public TO futbold;"
   ```

2. Run the backend:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

3. Run the frontend dev server:
   ```bash
   cd frontend
   # copy the template, then edit VITE_TEAM_NAME and VITE_TEAM_LOGO_URL in .env.local
   cp .env.example .env.local
   npm install
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173).

### First Login

The default manager credentials are `admin` / `admin`. To change them, set `MANAGER_USERNAME` and `MANAGER_PASSWORD` environment variables before starting (or edit `docker-compose.yml` for local use). An optional read-only viewer account exists when both `VIEWER_USERNAME` and `VIEWER_PASSWORD` are set. Local runs use the default `local` profile, which sets `viewer` / `viewer` in `backend/src/main/resources/application-local.yml`; the `prod` profile creates no viewer account unless both variables are set.

## Testing

These are the suites CI runs. Run each block from the repository root. CLAUDE.md's "Testing & Verification" section holds the detail.

**Frontend**

```bash
(cd frontend && npm run lint && npm run test && npm run build)
```

`build` runs `tsc -b` (the same type-check as CI's Type-check step) and then the Vite production build, and `test` is a one-shot Vitest run. CI's `test-frontend` job runs only the type-check (`npx tsc -b`), lint and the unit tests. The Vite production bundle is first built at deploy time, when `frontend/Dockerfile` builds the frontend Docker image, so running `build` locally catches a bundle error before a deploy does. The Cloud Run deploy job builds that image with `docker build`. Railway, which is paused, built it with its own builder from the Root Directory and Builder settings of its `frontend` service, which lived in the Railway dashboard; `docs/RAILWAY-SETUP.md` records them for a restart.

**Backend**

```bash
(cd backend && ./mvnw -B test)
(cd backend && ./mvnw -B verify)
```

The first is unit tests only and needs no Docker. The second adds the Testcontainers integration tests and needs Docker running.

**Scripts**

```bash
(rc=0; for t in scripts/__tests__/*.test.sh; do bash "$t" || { echo "FAILED: $t"; rc=1; }; done; exit $rc)
```

The block exits non-zero if any suite fails and prints which one. The DB-migration integration test needs Docker plus `psql` and `pg_dump` (without Docker it prints `SKIPPED` and passes locally; it hard-fails only under `CI=true`), and `failsafe-binding.test.sh` needs mikefarah `yq` (`brew install yq`). Per-suite detail is in [scripts/__tests__/README.md](scripts/__tests__/README.md).

Both deploy workflows run all three suites plus a `security-scan` job (trivy over the backend and frontend dependencies and both images, `scripts/security-scan.sh`), and deploy only when all four jobs pass: `Cloud Run CI/CD`, the live one, and `Railway CI/CD`, which is paused.

## Deploy

Futbold runs on **Google Cloud Run**, the only live deploy target. The backend runs always-warm (`min-instances=1`) for consistent latency, backed by Cloud SQL. It deploys through a manual GitHub Actions workflow (`workflow_dispatch`) only, never on push to `main`. Railway, the former secondary platform, is paused, and costs $0 once its cancelled plan lapses (see [Railway (paused)](#railway-paused)).

Two runbooks cover data copies and photo storage:
- **[docs/DB-MIGRATION.md](docs/DB-MIGRATION.md)** — copy data between Railway and Cloud SQL, or from either into a local Postgres (the Railway directions apply only after a restart)
- **[docs/CLOUDFLARE-R2-SETUP.md](docs/CLOUDFLARE-R2-SETUP.md)** — store uploaded player photos in Cloudflare R2; without it the backend writes photos to its local filesystem, which is fine for local dev, but on Cloud Run (and on Railway, if restarted) that is the container's ephemeral disk, wiped on every redeploy, and the frontend cannot show the photos, so they need R2 there

## Deploy to GCP Cloud Run

![Futbold on Google Cloud Run](docs/images/arch-gcp.png)

Futbold's primary production deployment runs on Google Cloud Run, backed by Cloud SQL (Postgres 16). The frontend serves from Cloud Run, the backend connects to Cloud SQL via the Cloud SQL Auth Proxy, and CI/CD is via a manual GitHub Actions workflow (`.github/workflows/ci-cloudrun.yml`).

See **[docs/CLOUD-RUN-SETUP.md](docs/CLOUD-RUN-SETUP.md)** for the full runbook, **[backend/README.md](backend/README.md)** for backend env vars, and **[frontend/README.md](frontend/README.md)** for frontend env vars. The runbook covers:
- Running `bash scripts/bootstrap-gcp.sh` to provision APIs, service accounts, Workload Identity Federation, Artifact Registry, and a Cloud SQL instance
- Creating Secret Manager secrets and populating them with production values
- Verifying domain ownership and mapping custom domains (`api.*` for the backend, root for the frontend)
- First deploy via `scripts/deploy-cloudrun.sh` and subsequent deploys via the `Cloud Run CI/CD` workflow

## Railway (paused)

Railway was the secondary deployment until October 2026. It is paused: Cloud Run is the only live deploy target, and [docs/RAILWAY-TEARDOWN.md](docs/RAILWAY-TEARDOWN.md) takes Railway to $0 by deleting its project, services and Postgres, removing the `RAILWAY_TOKEN` secret and cancelling its plan. Everything in the repo that a restart needs stays in place: the `Railway CI/CD` workflow (`.github/workflows/ci-railway.yml`), the `scripts/db-export-railway.sh` and `scripts/db-import-railway.sh` data scripts, and the Railway architecture diagram (`docs/diagrams/arch-railway.excalidraw`, rendered as `docs/images/arch-railway.png`).

- **[docs/RAILWAY-TEARDOWN.md](docs/RAILWAY-TEARDOWN.md)** — the teardown steps, and how to restart Railway
- **[docs/RAILWAY-SETUP.md](docs/RAILWAY-SETUP.md)** — the full setup runbook a restart follows

## Built with GSD

This project was designed and built end-to-end using the [GSD Core](https://github.com/open-gsd/gsd-core) AI-assisted workflow (`@opengsd/gsd-core` on npm). The `.planning/` folder (included in the repo) contains the full project definition, milestone roadmap, phase plans, and architectural decision log for anyone curious about how the app was conceived and built.

> **Working on this repo with Claude Code?** Set up a local `.claude/settings.json` permissions allowlist first so GSD's background executor agents can run without stalling on approval prompts. See **CLAUDE.md → "Claude Code / GSD Setup"** for the exact config (it stays local/gitignored — never committed).

## License

Futbold is released under the [MIT License](LICENSE).
