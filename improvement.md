# SimuLab Improvement Plan

These suggestions preserve the current React + FastAPI + SQLAlchemy architecture and focus on incremental changes.

## Highest priority

1. **Make progress private per account.** Add `user_id` foreign keys to topic progress, quiz attempts, learning activities, and learning sessions. Pass the authenticated user from a shared FastAPI dependency into each progress/analytics route and filter every read, update, delete, and aggregate by that user. Add a migration and a safe policy for existing global/demo data before rollout. Until then, the current progress and analytics API is shared and should not be treated as multi-user private data.
2. **Harden browser sessions.** The first implementation stores its short-lived bearer token in local storage. Move to secure, HttpOnly, SameSite cookies with CSRF protection and a refresh/logout lifecycle when production account security is required. Keep HTTPS enforced at the deployed edge.
3. **Add account recovery and verification.** Provide email verification, password reset with single-use expiring links, and generic login/reset responses that avoid exposing whether an email is registered. Add rate limits to registration and login.
4. **Use versioned database migrations.** `create_all()` can create missing tables but does not evolve existing tables. Add Alembic migrations for the users table and later user ownership columns; avoid making startup silently continue when a required production schema is unavailable.

## API connection improvements

- Keep the frontend base URL in `VITE_API_URL` for deployment; do not put backend secrets in frontend environment variables.
- Keep backend CORS origins explicit and limited to deployed frontend origins. Confirm the deployed Vercel URL matches Render's `CORS_ORIGINS`.
- Add consistent error response schemas and request IDs so API failures can be correlated with backend logs.
- Add request timeouts and user-friendly handling to auth requests; avoid retrying credential-changing POST requests automatically.
- Attach bearer authorization centrally in the API client for endpoints that require identity, and clear the session on `401` responses.
- Add integration checks for registration, duplicate email, invalid credentials, expired/invalid tokens, and account-scoped progress after data isolation is implemented.

## Product and code quality improvements

- Separate roadmap claims in the README from the simulations that are currently available in the UI.
- Add an account profile and clear sign-out/session-expiry feedback.
- Improve accessible form error summaries, keyboard behavior, and automated contrast checks.
- Add pagination for long quiz/activity histories and indexes for user/time queries once data is account scoped.
- Add database backup/restore procedures and structured deployment health alerts.
- Review the existing API reset endpoints before production; unrestricted reset operations should be disabled outside development or protected by an administrator role.

## Suggested sequence

1. Implement and migrate user ownership for all progress and analytics models.
2. Require verified identity for private API operations and authorize reset operations.
3. Move tokens to secure cookies; add verification, recovery, and rate limiting.
4. Add migration, API integration, and end-to-end coverage in CI.
5. Use real learner feedback to prioritize more simulations and improve recommendations.
