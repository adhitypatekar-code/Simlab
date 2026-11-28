# SimuLab Project Explanation

## Aim and goals

SimuLab aims to make computer science concepts easier to understand by letting learners see and manipulate the steps behind them. Instead of relying only on static explanations, it combines interactive visual simulations with lessons and quizzes.

The project goals are to:

- Show how algorithms and computer science systems progress step by step.
- Let learners experiment with inputs and observe outcomes.
- Organize learning by subject and topic.
- Track lesson completion, quiz results, time spent, and learning activity.
- Provide recommendations and analytics that help learners decide what to study next.

The README describes DSA, operating systems, OOP, and computer networks as product areas. The application contains a growing subset of those ideas, so the README roadmap should not be read as a claim that every planned simulation is already implemented.

## Architecture

The repository keeps the browser application and API in separate folders. The React application renders pages and visualizations; TypeScript simulation executors calculate step states locally for immediate interaction. The frontend's `services/api.ts` normalizes the backend URL and makes HTTP requests. FastAPI exposes versioned JSON routes, uses Pydantic for request/response validation, and SQLAlchemy for database access. SQLAlchemy connects to SQLite locally by default and PostgreSQL when `DATABASE_URL` is configured for production.

The main API areas are:

- `GET /api/v1/health` for service and database health.
- `/api/v1/progress` for topic completion and quiz progress.
- `/api/v1/analytics` for quiz history, learning sessions, activities, and summary data.
- `/api/v1/auth` for account registration, login, and the current authenticated identity.

The frontend uses Vite for development and production builds. The project includes Vercel and Render deployment configuration. Environment settings connect the two services: `VITE_API_URL` (or its legacy alias `VITE_API_BASE_URL`) selects the API URL; backend `DATABASE_URL`, CORS settings, and `AUTH_SECRET_KEY` configure the API and database.

## Authentication flow

1. A learner opens `/register` and submits an email, password, and matching confirmation, or opens `/login` and submits an email and password.
2. The browser sends the credentials over HTTPS in production to the FastAPI auth route.
3. The backend validates the email, hashes the password before storage, and checks credentials against the existing SQLAlchemy database.
4. On success, the backend returns a signed bearer token with a 12-hour expiry. The browser stores it and checks it with `/auth/me` before showing protected app routes.
5. API calls that need identity can send `Authorization: Bearer <token>`. Sign-out removes the browser token.

## Bookmarks and preferences

The bookmark shelf is designed around SimuLab's learning cycle. Learners can save a lesson or simulation while viewing it and return directly from `/bookmarks`. The API stores a resource type/slug and display snapshot under the authenticated user. `/settings` stores each learner's preferred language, weekly study goal, reduced-motion choice, and reminder preference. Reduced motion is applied to animation styles. Language translation and email/push reminder delivery are future capabilities; the page labels those limits clearly.

The registration UI checks that the password and confirmation match before it sends the request. The backend independently validates email and password length; the UI is not the security boundary.

## Current authentication boundary

This addition establishes account creation, credential verification, signed identity, and frontend route gating without replacing the application's architecture. Existing progress and analytics data are not yet associated with user IDs, and those endpoints are not yet protected by the bearer token. Consequently, the new flow should be treated as an initial account/login feature, not a completed multi-user data privacy system. The improvement plan describes how to close that gap.

## Project suggestions

Prioritize account-scoped progress storage and API authorization before inviting multiple learners to use persistent accounts. Then add account recovery and email verification, improve token storage, introduce schema migrations, and strengthen deployment/monitoring. See [improvement.md](improvement.md) for a phased plan and API connection details.
