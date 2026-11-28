# Bookmarks and Settings

## Product rationale

SimuLab is organized around short, repeatable learning sessions: learners discover a subject, open a simulation or lesson, experiment, and return later to continue. A personal bookmark shelf supports that loop by saving both simulations and lessons instead of only links. Preferences belong to the signed-in learner and can later inform progress views and a localized interface.

## Bookmarks

The sidebar bookmark route opens a saved-items page. Learners can bookmark a simulation from its card or a lesson from its topic page. Each item shows its type, subject, title, description, and a direct action to reopen it. The API persists a resource type and slug with a display snapshot, and enforces uniqueness per learner and resource. Every read/delete query is scoped to the authenticated user.

Current supported resource types are `simulation` and `topic`. A bookmark is not a copy of the lesson content; it points back to the current app route. If a resource is removed or renamed in a future catalog, the page may need a stale-link state.

## Settings

Preferences are saved in a one-row-per-user `user_settings` table. The first settings page offers:

- **Preferred language:** English, Spanish, Hindi, French, or German. The selected preference is persisted, but the app has not yet been translated and remains English.
- **Weekly study goal:** a selectable weekly target from 2 to 15 hours. This is stored for future progress-goal visuals.
- **Reduced motion:** immediately affects application animation/transition CSS and persists across sessions.
- **Learning reminders:** saves the learner's opt-in preference. There is no email or push delivery service yet, so the setting does not send reminders today.

Defaults are English, five hours per week, normal motion, and reminders off. The API validates the allowed languages and study-goal range rather than trusting the browser form.

## API and storage

The feature uses the existing FastAPI router, Pydantic schemas, SQLAlchemy engine, and SQLite/PostgreSQL configuration. `GET/POST/DELETE /api/v1/bookmarks` and `GET/PUT /api/v1/settings` require the same bearer authentication used by `/api/v1/auth/me`. The tables reference `users.id`, and endpoint queries include the authenticated user's ID.

The backend currently creates missing tables via SQLAlchemy `create_all()`. Existing installations should use a versioned migration workflow when adopting schema changes in a production environment; `create_all()` does not modify existing table definitions.
