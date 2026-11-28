# SimuLab Project Summary

## What the project does

SimuLab is an interactive computer science learning platform. It helps learners explore concepts through visual, step-by-step simulations, lessons, quizzes, progress tracking, and learning analytics. The current implementation includes data structure and algorithm visualizers, learning modules, a dashboard, and progress/analytics views. Broader operating systems, object-oriented programming, and networking simulations are part of the stated product direction; check the in-app catalog for what is currently available.

## Technology used

| Area | Current implementation |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, Tailwind CSS, Framer Motion, Lucide icons, Zustand dependency |
| Backend | Python FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2 |
| Database | SQLite by default for local development; PostgreSQL for production (Render PostgreSQL is declared in `render.yaml`) |
| API connection | Versioned JSON REST API under `/api/v1`; frontend URL configured with `VITE_API_URL` or `VITE_API_BASE_URL` |
| Deployment | Vercel configuration is present for the frontend; Render configuration is present for the API and PostgreSQL database |

The frontend simulation engine runs in the browser. The API currently handles health checks, learning progress, analytics, and the newly added authentication endpoints. The database uses SQLAlchemy models for progress and analytics; account identity is now stored in a `users` table.

## Authentication added

- Registration accepts email, password, and re-entered password. Passwords must be at least 8 characters and both entries must match.
- Login accepts email and password.
- The backend hashes passwords with PBKDF2-SHA256 and returns a signed, expiring bearer token.
- `/login` and `/register` are public routes. Dashboard and application routes require an authenticated session.
- The production deployment configuration generates an `AUTH_SECRET_KEY`.

## Bookmarks and learner settings

The signed-in application now includes a bookmark shelf for lessons and simulations and a settings page. Both use account-scoped SQLAlchemy tables and authenticated API routes. Settings include a preferred language, weekly study goal, reduced motion, and reminder opt-in. The language selection is stored but does not translate the current English-only interface; reminder delivery is not connected to email/push yet. See [docs/BOOKMARKS_SETTINGS.md](docs/BOOKMARKS_SETTINGS.md).

## How to run

Run the frontend from `frontend/` with `npm install` and `npm run dev`. Run the backend from `backend/` after installing `requirements.txt`, configuring environment variables, and starting `uvicorn app.main:app --reload --port 8000`. The frontend defaults to `http://localhost:8000/api/v1` when no API URL is configured.

## Current scope and limits

The existing progress and analytics records are global rather than owned by a user. Login gates the web application and the authentication API verifies identity, but the progress/analytics endpoints have not yet been migrated to account-scoped data. This is a single-user/demo implementation of authentication; do not treat it as complete multi-user privacy until that migration and the production hardening steps in [improvement.md](improvement.md) are complete.
