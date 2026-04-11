# Futbold

A web application for a soccer team manager to run their entire team — roster, tournaments, matches, stats, and standings — in one place. Stats flow in automatically from [SubTime](https://www.subtime.app/) CSV exports. Players can view their own stats via a private read-only link.

![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Railway](https://img.shields.io/badge/Deployed_on-Railway-0B0D0E?logo=railway&logoColor=white)

## Architecture

![Architecture diagram](docs/images/futbold-arch.png)

The backend is a Spring Boot 3 REST API backed by PostgreSQL 16. The frontend is a React 19 SPA served by Nginx. Both run as Docker containers — locally via `docker-compose`, in production on Railway behind custom domains.

## Screenshots

| Roster | Global Stats |
|--------|-------------|
| ![Roster](docs/images/roster.png) | ![Global Stats](docs/images/global-stats.png) |

| Player Card | Match View |
|-------------|------------|
| ![Player Card](docs/images/player-card.png) | ![Match View](docs/images/match-view.png) |

## Prerequisites

- **Java 21** — [sdkman](https://sdkman.io/) or [Adoptium](https://adoptium.net/)
- **Node.js 18+** — [nvm](https://github.com/nvm-sh/nvm) or direct install
- **Docker Desktop** — required for the full stack via `docker-compose`
- **Maven** — for running backend outside Docker (`mvn`)

> For local development without Docker, you also need **PostgreSQL 16** (e.g. via Homebrew: `brew install postgresql@16`).

## Run Locally

### Option A — Full stack with Docker Compose (recommended)

1. Clone the repo:
   ```bash
   git clone <repo-url>
   cd futbold
   ```

2. Create `frontend/.env.local` to configure team branding:
   ```bash
   VITE_TEAM_NAME=My Team Name
   VITE_TEAM_LOGO_URL=/logo.jpeg   # place your logo at frontend/public/logo.jpeg
   ```

3. Start everything:
   ```bash
   docker compose up --build
   ```

4. Open [http://localhost](http://localhost) in your browser.

The stack starts in order: Postgres → backend (port 8080) → frontend (port 80). The database schema is applied automatically via Flyway on first boot.

### Option B — Backend + frontend separately (dev mode)

1. Start Postgres (Homebrew):
   ```bash
   brew services start postgresql@16
   ```

2. Run the backend with the `local` profile:
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=local
   ```

3. Run the frontend dev server:
   ```bash
   cd frontend
   cp .env.local.example .env.local   # then edit VITE_TEAM_NAME and VITE_TEAM_LOGO_URL
   npm install
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173).

### First Login

The default manager credentials are `admin` / `admin`. To change them, set `MANAGER_USERNAME` and `MANAGER_PASSWORD` environment variables before starting (or edit `docker-compose.yml` for local use).

## CSV Import

Futbold imports match stats directly from SubTime CSV exports — one file per match. After creating a match, go to **Import** on the match detail page, upload the CSV, review the player mapping preview, and confirm. Stats (goals, assists, minutes per position) are populated automatically.

## Deploy to Railway

See **[docs/RAILWAY-SETUP.md](docs/RAILWAY-SETUP.md)** for the full step-by-step runbook covering:
- Creating the Railway project and Postgres plugin
- Configuring backend and frontend services with environment variables
- Setting up custom domains (frontend + `api.*`)
- Connecting GitHub Actions for CI/CD (automated test → deploy on push to `main`)

## Built with GSD

This project was designed and built end-to-end using the [GSD](https://github.com/jameshounshell/get-shit-done) AI-assisted workflow. The `.planning/` folder (included in the repo) contains the full project definition, milestone roadmap, phase plans, and architectural decision log for anyone curious about how the app was conceived and built.
