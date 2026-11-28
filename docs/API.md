# SimuLab API Documentation

## 1. Overview & Architecture

The SimuLab API is a high-performance RESTful web service built with **FastAPI**.
All application endpoints follow strict API versioning, standard HTTP response conventions, and automated OpenAPI documentation.

- **Base URL (Local Development)**: `http://localhost:8000`
- **Current API Version**: `v1`
- **API Root Prefix**: `/api/v1`
- **Interactive OpenAPI Documentation (Swagger UI)**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Alternative ReDoc Documentation**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **Raw OpenAPI Specification JSON**: [http://localhost:8000/api/v1/openapi.json](http://localhost:8000/api/v1/openapi.json)

---

## 2. API Versioning Strategy

All endpoints are versioned through the URL path prefix `/api/v1`.
This ensures future backwards compatibility when introducing major revisions (e.g. `/api/v2`) without breaking existing web or client consumers.

Internal router modularity:
```
backend/app/
├── api/
│   ├── routes/
│   │   ├── health.py        --> /api/v1/health
│   │   ├── (future: dsa.py) --> /api/v1/simulations/dsa
│   │   ├── (future: os.py)  --> /api/v1/simulations/os
│   │   └── (future: auth.py)--> /api/v1/auth
│   └── api.py               --> Aggregates all routers
```

---

## 3. Endpoints

### 3.1 Health Check

Verifies backend service operational status and application metadata.

- **URL**: `/api/v1/health`
- **Method**: `GET`
- **Authentication**: None required
- **Tags**: `Health`

#### Response:
- **Status Code**: `200 OK`
- **Content-Type**: `application/json`

```json
{
  "status": "healthy",
  "application": "SimuLab API"
}
```

#### Schema:
| Field | Type | Description |
|---|---|---|
| `status` | string | Health indicator (e.g. `"healthy"`) |
| `application` | string | Name of the API application |

---

### 3.2 Root Status

Provides an entrypoint with hyperlinks to API docs and health endpoint.

- **URL**: `/`
- **Method**: `GET`
- **Authentication**: None required
- **Response**:
```json
{
  "message": "Welcome to SimuLab API",
  "docs": "/docs",
  "health": "/api/v1/health"
}
```

### 3.3 Authentication

Authentication uses the existing FastAPI + SQLAlchemy service. Passwords are stored as PBKDF2-SHA256 hashes; successful register/login requests return a signed bearer token with a 12-hour expiry. The frontend sends it in the `Authorization: Bearer <token>` header to `/auth/me`.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Create an account from an email and password (minimum 8 characters). Returns `409` when the email is already registered. |
| `POST` | `/api/v1/auth/login` | Verify credentials and issue an access token. |
| `GET` | `/api/v1/auth/me` | Return the signed-in user's id and email; requires a valid bearer token. |

Set `AUTH_SECRET_KEY` to a unique random value of at least 32 characters in production. Render is configured to generate this value. The frontend stores the short-lived access token in browser local storage; production hardening should move this to secure, HttpOnly cookies.

The current progress and analytics endpoints are still shared and do not require authentication. This first auth milestone protects the frontend routes and provides verified identity, but does not yet make progress records private per account. See [improvement.md](../improvement.md) for the data isolation migration recommendation.

### 3.4 Bookmarks and account settings

These endpoints require a valid bearer token and operate only on the current account.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/bookmarks` | List the signed-in user's saved lessons and simulations. |
| `POST` | `/api/v1/bookmarks` | Save an item identified by type and slug, with its display label and internal app route. Repeated requests for an already-saved item return the existing record. |
| `DELETE` | `/api/v1/bookmarks/{id}` | Remove one of the signed-in user's saved items. |
| `GET` | `/api/v1/settings` | Read saved preferences or server defaults. |
| `PUT` | `/api/v1/settings` | Save language, weekly study goal, reduced motion, and learning reminder preferences. |

Bookmarks and preferences are scoped to `user_id` in the existing SQLAlchemy database. Supported language values are `en`, `es`, `hi`, `fr`, and `de`; the current frontend itself is English-only. Reminder preferences are stored, but email/push delivery is not implemented.

---

## 4. Planned Future API Organization

As SimuLab expands into subsequent milestones, endpoints will be organized into domain-specific modules under `/api/v1`:

### Authentication & Users (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Create student or instructor account
- `POST /api/v1/auth/login` — OAuth2 password flow with JWT token issuance
- `GET /api/v1/auth/me` — Retrieve current authenticated profile

### Simulations Catalog (`/api/v1/simulations`)
- `GET /api/v1/simulations` — List simulation catalog filtered by subject (`dsa`, `os`, `oop`, `cn`)
- `GET /api/v1/simulations/{slug}` — Retrieve metadata, preset configurations, and guided tasks

### Code Execution & Validation (`/api/v1/runner`)
- `POST /api/v1/runner/evaluate` — Submit algorithmic code for sandboxed execution against test cases
- `POST /api/v1/runner/benchmark` — Performance profiling (time/space complexity metrics)

### Progress Tracking (`/api/v1/progress`)
- `GET /api/v1/progress` — User mastery and simulation history
- `POST /api/v1/progress/{simulation_id}` — Save checkpoint and completion score

