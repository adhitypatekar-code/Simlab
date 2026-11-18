# M8.1 — Production Architecture & Deployment Planning

**Project:** SimuLab — Interactive Computer Science Simulation and Learning Platform  
**Author:** Senior DevOps Engineer, Cloud Architect & Full-Stack Deployment Engineer  
**Date:** November 17, 2026  
**Milestone:** M8.1 (Production Architecture & Deployment Planning)  
**Readiness Verdict:** **READY FOR M8.2**

---

## 1. Production Architecture Overview

SimuLab's production deployment decouples the presentation layer from the application and persistence tiers, utilizing modern serverless edge hosting for the frontend and containerized cloud hosting with managed relational persistence for the backend.

### Architecture Diagram

```
                              ┌────────────────────────────────────────┐
                              │            STUDENT CLIENT              │
                              │     (Browser: Chrome, Safari, Edge)    │
                              └────────────────────┬───────────────────┘
                                                   │
                         HTTPS (Port 443)          │         HTTPS (Port 443)
                         Static Assets & SPA       │         REST API / JSON
                                                   │
                    ┌──────────────────────────────┴──────────────────────────────┐
                    │                                                             │
                    ▼                                                             ▼
       ┌─────────────────────────┐                                   ┌─────────────────────────┐
       │      VERCEL EDGE        │                                   │       RENDER CLOUD      │
       │   (Global Edge CDN)     │                                   │   (FastAPI Web Service) │
       │                         │                                   │                         │
       │  • React 18 SPA         │                                   │  • Uvicorn ASGI Server  │
       │  • Vite Production Dist │                                   │  • FastAPI REST Engine  │
       │  • Chunked Bundles      │                                   │  • Pydantic v2 Schemas  │
       │  • vercel.json Rewrite  │                                   │  • CORS Middleware      │
       └─────────────────────────┘                                   └────────────┬────────────┘
                                                                                  │
                                                                 TCP / TLS (5432) │
                                                                 SQLAlchemy 2.0   │
                                                                                  ▼
                                                                     ┌─────────────────────────┐
                                                                     │   MANAGED POSTGRESQL    │
                                                                     │  (Render / Supabase DB) │
                                                                     │                         │
                                                                     │  • topic_progress       │
                                                                     │  • quiz_attempts        │
                                                                     │  • learning_activities  │
                                                                     │  • learning_sessions    │
                                                                     │  • Automated Backups    │
                                                                     └─────────────────────────┘
```

### Core Architecture Components

| Tier | Provider / Technology | Responsibility | Configuration |
| :--- | :--- | :--- | :--- |
| **Frontend Tier** | **Vercel** (Global Edge Network) | Static asset distribution, client-side routing, instant CDN caching | Root: `frontend`, Build: `npm run build`, Output: `dist`, Rewrite: `vercel.json` |
| **Backend Tier** | **Render** (Native Python Web Service) | REST API endpoints, computational metrics, event logging, business logic | Root: `backend`, Build: `pip install -r requirements.txt`, Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| **Database Tier** | **Managed PostgreSQL** (Render / Neon / Supabase) | Persistent relational store for progress, quiz attempts, sessions, and audit events | Connection: `postgresql://`, SSL: Required, Auto-backups |
| **Version Control & CI** | **GitHub** | Monorepo branch management, webhook-triggered atomic deployments, automated testing | Branch: `master` |

---

## 2. Deployment Workflow & CI/CD Pipeline

SimuLab utilizes a git-driven GitOps workflow. Every merge into the production branch (`master`) automatically triggers verified CI checks and subsequent atomic deployment:

```
                  ┌──────────────────────┐
                  │ Developer Git Push   │
                  │ (git push origin)    │
                  └──────────┬───────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │   GitHub Webhook     │
                  └──────┬────────┬──────┘
                         │        │
           Trigger Build │        │ Trigger Build
                         ▼        ▼
       ┌───────────────────┐    ┌───────────────────┐
       │    Vercel CI      │    │    Render CI      │
       │                   │    │                   │
       │ 1. npm ci         │    │ 1. pip install -r │
       │ 2. tsc -b         │    │ 2. Schema check   │
       │ 3. vite build     │    │ 3. Uvicorn launch │
       │ 4. CDN Deployment │    │ 4. Zero-downtime  │
       └───────────────────┘    └───────────────────┘
```

### Step-by-Step Production Release Sequence
1. **Pre-flight Testing:** Run local backend regression (`test_integration.py`) and frontend regression (`npm run build`).
2. **Database Schema Sync:** Render triggers `init_db()` upon container boot, applying `Base.metadata.create_all()` to the target PostgreSQL cluster.
3. **Backend Service Promotion:** Render compiles dependencies (`requirements.txt`), binds to the injected `$PORT`, and exposes the live API endpoint.
4. **Frontend Service Promotion:** Vercel pulls the latest code, executes `tsc -b && vite build`, uploads minified chunks to global edge nodes, and maps the custom domain.
5. **Post-Deployment Verification:** Execute health check probe against `https://<backend-domain>/api/v1/health` and verify HTTP 200 response.

---

## 3. Hosting Recommendations & Feasibility Analysis

### A. Frontend: Vercel
- **Verdict:** **Highly Recommended (Ideal Match)**
- **Advantages:**
  - Zero-configuration build for Vite + React.
  - Global edge CDN provides sub-50ms static asset delivery worldwide.
  - Automatic SSL/TLS certificates via Let's Encrypt.
  - Preview deployments for pull requests.
- **Constraints & Mitigations:**
  - *Constraint:* Direct URL navigation (e.g. `/learn/bubble-sort`) returns HTTP 404 without rewrite rules.
  - *Mitigation:* Created `frontend/vercel.json` with universal SPA rewrite rule `[{"source": "/(.*)", "destination": "/"}]`.

### B. Backend: Render
- **Verdict:** **Recommended with Operational Considerations**
- **Advantages:**
  - Native Python/ASGI environment with automatic process manager.
  - Native integration with Render Managed PostgreSQL.
  - Infrastructure-as-code support via root `render.yaml`.
  - Automatic HTTPS on `*.onrender.com`.
- **Constraints & Mitigations:**
  - *Constraint (Free Tier):* Web services spin down after 15 minutes of idle traffic, resulting in a **~45–50 second cold start delay** upon the first subsequent request.
  - *Mitigation Options:*
    1. Upgrade backend to Render Individual ($7/mo) to keep the instance warm 24/7.
    2. Alternatively, configure a free external uptime monitor (e.g., UptimeRobot) pinging `/api/v1/health` every 10 minutes to prevent container sleep.

### C. Database: PostgreSQL (Render Managed vs. Supabase / Neon)
- **Verdict:** **PostgreSQL is 100% Compatible with SimuLab's SQLAlchemy 2.0 ORM**
- **Evaluation:**
  - *Render PostgreSQL:* Easy one-click pairing with Render web service in `render.yaml`. Free tier expires after 90 days or allows 1GB.
  - *Supabase / Neon (Serverless Postgres):* Generous perpetual free tiers (Neon: 0.5GB compute free, Supabase: 500MB free). Excellent alternatives if long-term free hosting is mandatory.

---

## 4. Database Migration Plan (SQLite &rarr; PostgreSQL)

### A. Current Schema Analysis
SimuLab's existing data model consists of four core tables:
1. `topic_progress` (6 records representing core learning tracks)
2. `quiz_attempts` (Historical log of all submitted assessments)
3. `learning_activities` (Audit trail of platform milestones)
4. `learning_sessions` (Active time tracking telemetry)

All column types (`Integer`, `String`, `Boolean`, `Float`, `DateTime`) are generic cross-platform types natively supported by PostgreSQL. Zero SQLite-specific SQL syntax or triggers are used.

### B. Safe Migration Strategy (Zero Data Loss)
The migration workflow is structured to guarantee that local SQLite records are preserved intact:

```
   ┌───────────────────────┐
   │ Local SQLite Database │
   │     (simulab.db)      │
   └──────────┬────────────┘
              │
              │ migrate_sqlite_to_pg.py (Extract & Snapshot)
              ▼
   ┌───────────────────────┐
   │ Timestamped JSON File │  <-- Non-destructive local backup
   │ (simulab_backup_*.json│
   └──────────┬────────────┘
              │
              │ Automated Insert & Deduplication
              ▼
   ┌───────────────────────┐
   │ Production PostgreSQL │
   │ (Render / Supabase)   │
   └───────────────────────┘
```

### C. Migration Execution Steps
1. **Create Backup Snapshot:**
   ```powershell
   $env:PYTHONPATH='backend'
   .\backend\venv\Scripts\python.exe backend/scripts/migrate_sqlite_to_pg.py
   ```
   *Generates timestamped snapshot in `backend/backups/simulab_backup_YYYYMMDD_HHMMSS.json`.*

2. **Migrate into Live Cloud PostgreSQL:**
   ```powershell
   .\backend\venv\Scripts\python.exe backend/scripts/migrate_sqlite_to_pg.py --target-db "postgresql://USER:PASSWORD@HOST:5432/DATABASE"
   ```
   *Connects to PostgreSQL, executes `Base.metadata.create_all()`, idempotently transfers records, and verifies parity.*

3. **Database Dialect Normalization:**
   Render and Heroku supply database URLs prefixed with `postgres://`. SQLAlchemy 2.0 strictly requires `postgresql://`. The connection logic in [backend/app/db/session.py](file:///c:/Users/adhit/OneDrive/Desktop/Mini%20project%20-%20Simlab/backend/app/db/session.py) automatically sanitizes this prefix at runtime.

---

## 5. Environment Configuration & Variable Mapping

### A. Frontend Environment Variables (`frontend/.env`)

| Variable Name | Environment | Sample Value | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Local Dev | `http://localhost:8000/api/v1` | Local FastAPI backend endpoint |
| `VITE_API_BASE_URL` | Production (Vercel) | `https://simulab-api.onrender.com/api/v1` | Production cloud backend API endpoint |

### B. Backend Environment Variables (`backend/.env`)

| Variable Name | Environment | Sample Value | Description |
| :--- | :--- | :--- | :--- |
| `APP_NAME` | All | `SimuLab API` | Application display name |
| `APP_ENV` | Local Dev | `development` | Enables interactive Swagger `/docs` and ReDoc |
| `APP_ENV` | Production | `production` | Disables public `/docs` indexing for security |
| `DATABASE_URL` | Local Dev | `sqlite:///./simulab.db` | Local SQLite database file |
| `DATABASE_URL` | Production | `postgresql://user:pass@host:5432/db` | Production PostgreSQL connection string |
| `CORS_ORIGINS` | Local Dev | `http://localhost:5173,http://127.0.0.1:5173` | Local development origins |
| `CORS_ORIGINS` | Production | `https://simulab.vercel.app,http://localhost:5173` | Comma-separated allowed web domains |
| `API_V1_PREFIX` | All | `/api/v1` | API version routing prefix |

> [!IMPORTANT]
> **Secret Management Policy:**
> - Neither `backend/.env` nor `frontend/.env` should ever be committed to git.
> - Root `.gitignore` has been audited to guarantee `.env`, `*.env`, and `backend/backups/` are strictly excluded from source control.
> - Only sanitized `.env.example` templates exist in the repository.

---

## 6. Production Security Audit Findings

| Audit Check | Status | Current Implementation | Production Requirement |
| :--- | :---: | :--- | :--- |
| **CORS Origins** | **RESOLVED** | Dynamically parsed from `CORS_ORIGINS` in `main.py` | Must contain exact Vercel frontend domain; wildcards (`*`) forbidden for credentialed origins |
| **API Documentation** | **RESOLVED** | Swagger `/docs` automatically disabled when `APP_ENV=production` | Prevents public enumeration of endpoints in production |
| **Input Validation** | **VERIFIED** | Pydantic v2 strict models (`ge=0`, `le=100`, `gt=0`) | Enforced on all incoming POST payloads |
| **SQL Injection** | **VERIFIED** | 100% SQLAlchemy ORM parameterized queries; 0 raw SQL | Complete protection against SQL injection vectors |
| **Credential Storage** | **VERIFIED** | `.gitignore` verified; no database passwords in repository | Injected exclusively via Render/Vercel dashboard environment settings |
| **Error Boundaries** | **VERIFIED** | Global React `ErrorBoundary` in `App.tsx` and `AppLayout.tsx` | Traps uncaught runtime client crashes with user recovery UI |

---

## 7. Estimated Operational Costs

SimuLab's architecture is engineered to run either entirely free of charge for demonstration/academic evaluation, or on low-cost enterprise tiers:

| Tier | Component | Provider & Plan | Monthly Cost | Operational Constraints |
| :--- | :--- | :--- | :---: | :--- |
| **Free / Academic** | Frontend | Vercel Hobby | **$0.00** | 100 GB bandwidth / month (more than sufficient) |
| | Backend | Render Free Web Service | **$0.00** | 50s cold start after 15m inactivity |
| | Database | Supabase / Neon Free Tier | **$0.00** | 500 MB storage (thousands of quiz sessions) |
| | **Total Free** | | **$0.00 / month** | Suitable for portfolios, capstone demos, and coursework |
| **Production Starter** | Frontend | Vercel Hobby | **$0.00** | Custom domain supported |
| | Backend | Render Starter Instance | **$7.00** | Always-on, 512 MB RAM, 0s cold start |
| | Database | Render Managed PostgreSQL | **$7.00** | Daily backups, persistent disk |
| | **Total Production** | | **$14.00 / month** | Zero latency, production reliability |

---

## 8. Deployment Prerequisites

Before initiating Milestone M8.2 live cloud deployment:

1. **GitHub Repository:** Code must be pushed to a public or private GitHub repository.
2. **Vercel Account:** Linked to GitHub for automatic repository import.
3. **Render Account:** Linked to GitHub for Blueprint (`render.yaml`) deployment.
4. **Target PostgreSQL Instance:** Provisioned on Render, Neon, or Supabase.
5. **Initial Data Snapshot:** Run `backend/scripts/migrate_sqlite_to_pg.py` to produce a fresh snapshot before cutover.

---

## 9. Potential Deployment Risks & Mitigation Strategies

| Risk | Probability | Impact | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **Render Cold Starts (Free Tier)** | High | Medium | Implement UptimeRobot health ping every 10 minutes or upgrade to $7/mo Starter plan. |
| **Vercel 404 on Page Refresh** | High (if unconfigured) | High | **Pre-resolved:** `frontend/vercel.json` rewrite configuration deployed. |
| **PostgreSQL Dialect Collision** | Medium | High | **Pre-resolved:** Connection string sanitization (`postgres://` &rarr; `postgresql://`) active in `session.py`. |
| **CORS Handshake Rejection** | Medium | High | **Pre-resolved:** Configurable `CORS_ORIGINS` environment variable actively wired to CORS middleware. |

---

## 10. Final Architecture Verdict

```
========================================================================
                      MILESTONE M8.1 VERDICT:
                          READY FOR M8.2
========================================================================
```

The production deployment architecture has been modeled, configuration files and migration utilities have been implemented without destructive modifications to existing M1–M7 code, and the platform is prepared for live cloud provisioning in Milestone M8.2.

