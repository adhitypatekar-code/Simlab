# SimuLab M8.3 — Frontend Production Readiness & Vercel Configuration Report

**Milestone:** M8.3 — Frontend Production Readiness & Vercel Configuration  
**Status:** Completed  
**Completion Verdict:** `READY FOR M8.4`  
**Engineer:** Senior DevOps & Full-Stack Deployment Engineer  
**Date:** November 18, 2026  

---

## 1. Executive Summary

In Milestone **M8.3**, the SimuLab frontend platform was hardened for production deployment on **Vercel** and integration with the cloud-hosted backend on **Render**.

The frontend configuration now features:
- A unified, centralized API configuration strategy with canonical environment variable resolution (`VITE_API_URL`), automated trailing-slash stripping, and automatic `/api/v1` path normalization.
- A production-grade `vercel.json` incorporating SPA fallback routing, immutable caching headers for hashed static assets, and strict security headers including Content-Security-Policy (CSP), HSTS, and X-Content-Type-Options without breaking dynamic assets or map/chart integrations.
- Free-tier backend cold-start resilience with bounded retries, exponential backoff, request timeouts, and connection state visualizers (`API Live`, `Waking API...`, and `Local Persistence`).
- An accessible, responsive Toast notification system (`ToastProvider` / `useToast`) with ARIA live regions.
- Optimized bundle splitting with vendor chunk isolation yielding a fast, lightweight production build (all chunks under 365 kB; 85 kB gzipped index bundle).

---

## 2. Frontend Architecture Audit Findings

| Component / Area | Pre-M8.3 Audit Finding | Resolution in M8.3 |
| :--- | :--- | :--- |
| **API Configuration** | `API_BASE_URL` was a basic raw string lookup without trailing slash stripping or `/api/v1` normalization. | Replaced with `normalizeApiUrl()`, canonical `VITE_API_URL` variable, and automatic path correction. |
| **Footer Links** | Hardcoded `http://localhost:8000/docs` in `HomePage.tsx`. | Replaced with dynamic `API_DOCS_URL` derived from the normalized backend host. |
| **Vercel Routing** | Generic `/(.*) -> /` rewrite rule without static asset caching or asset 404 isolation. | Replaced with regex-scoped rewrite excluding asset paths, plus `cleanUrls: true`. |
| **Security Headers** | No security headers or CSP defined in `vercel.json`. | Configured comprehensive HTTP headers: HSTS, X-Content-Type-Options, CSP, Referrer-Policy, and Permissions-Policy. |
| **Render Cold Starts** | Single health probe on load; immediate failure if Render backend was sleeping. | Upgraded `TopNav` with cold-start detection (`waking` status), auto-retry, and persistent localStorage fallback. |
| **User Feedback** | No global Toast notification system for transient backend status changes. | Implemented `ToastProvider` with WCAG AA-accessible toasts and auto-dismissal. |

---

## 3. Centralized API Environment Configuration Strategy

### 3.1 Canonical Variable Resolution & Precedence
The application resolves the backend URL following a strict hierarchy:
1. `import.meta.env.VITE_API_URL` (Canonical Vercel standard)
2. `import.meta.env.VITE_API_BASE_URL` (Legacy / local `.env` standard)
3. Default Fallback: `http://localhost:8000/api/v1` (Local development FastAPI server)

### 3.2 URL Normalization (`frontend/src/services/api.ts`)
The `normalizeApiUrl()` utility guarantees:
- Leading and trailing whitespace is trimmed.
- Redundant trailing slashes (`/`) are stripped.
- Path endings are normalized:
  - `https://simulab-api.onrender.com` $\to$ `https://simulab-api.onrender.com/api/v1`
  - `https://simulab-api.onrender.com/` $\to$ `https://simulab-api.onrender.com/api/v1`
  - `https://simulab-api.onrender.com/api/v1/` $\to$ `https://simulab-api.onrender.com/api/v1`
  - Duplication like `/api/v1/api/v1` is strictly prevented.
- Dynamic extraction of backend root (`extractBackendRootUrl()`) powers links to documentation (`/docs`).

---

## 4. Vercel Configuration & Routing (`vercel.json`)

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "cleanUrls": true,
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    },
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' http://localhost:8000 http://127.0.0.1:8000 https://*.onrender.com https://*.vercel.app ws: wss:; worker-src 'self' blob:; frame-ancestors 'none';"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/((?!assets/|favicon\\.ico|robots\\.txt|.*\\.[a-zA-Z0-9]+$).*)",
      "destination": "/index.html"
    }
  ]
}
```

### Routing Validation:
- `/` $\to$ Serves `index.html` (Landing Page).
- `/analytics` $\to$ Rewritten to `index.html` (React Router loads Analytics Dashboard).
- `/simulations/:simulationId` $\to$ Rewritten to `index.html` (React Router loads Workspace).
- `/learn/:topicId` $\to$ Rewritten to `index.html` (React Router loads Learning Module).
- Non-existent routes $\to$ Rewritten to `index.html` (React Router triggers `NotFoundPage`).
- Static assets (`/assets/*.js`, `/assets/*.css`) $\to$ Served directly with immutable caching; 404 assets return proper 404 status rather than falling back to HTML.

---

## 5. Build & Asset Optimization Results

The production bundle was compiled using `tsc -b && vite build`:

| Output Asset | Raw Size | Gzip Size | Cache Policy |
| :--- | :--- | :--- | :--- |
| `dist/index.html` | 1.18 kB | 0.58 kB | No-cache / ETag |
| `dist/assets/index-*.css` | 55.52 kB | 9.61 kB | 1 year immutable |
| `dist/assets/vendor-icons-*.js` | 30.51 kB | 6.40 kB | 1 year immutable |
| `dist/assets/vendor-motion-*.js` | 115.26 kB | 38.24 kB | 1 year immutable |
| `dist/assets/vendor-react-*.js` | 180.70 kB | 59.39 kB | 1 year immutable |
| `dist/assets/index-*.js` (App code) | 361.92 kB | 85.80 kB | 1 year immutable |

- **Total Production JS:** ~688 kB uncompressed (189 kB gzipped).
- **Build Warnings:** 0 (all chunks well below the 600 kB threshold).
- **Source Maps:** Disabled (`sourcemap: false`) to safeguard source code from inspection.

---

## 6. Backend Resilience & Cold-Start Strategy

Render free instances spin down after 15 minutes of inactivity, resulting in a 30–50 second cold start on the next request.

### Mitigations Implemented:
1. **Bounded Retry Fetcher (`fetchWithRetry`):**
   - Applies timeout (10,000ms) with `AbortController`.
   - On network timeout or HTTP 503, performs bounded retry with exponential backoff (up to 2 retries).
2. **Cold-Start Indicator in TopNav:**
   - Detects initial connection delays and transitions state to `waking` (`"Waking API..."`).
   - Alerts the student via tooltip that the free backend instance is spinning up.
3. **Graceful Degradation & Local Persistence:**
   - `useLearningProgress` and `useLearningAnalytics` store all progress, quiz history, and active sessions in `localStorage`.
   - If the backend is waking or offline, all student interactions remain fully interactive and persistent locally.
   - When connection is re-established, records synchronize cleanly without duplicating data.
4. **Error Boundary Protection:**
   - Both the root application and individual pages in `AppLayout` are enclosed in React ErrorBoundaries to prevent cascading UI crashes.

---

## 7. Verification Test Suite Results

All automated test suites were executed on the production-ready code:

| Test Suite / Command | Scope | Result | Status |
| :--- | :--- | :--- | :--- |
| `backend/venv/Scripts/python.exe backend/tests/test_health.py` | Health endpoint probe & credential protection | 2/2 tests passed | **PASS** |
| `node frontend/scripts/test-engine.js` | 6 interactive simulation stepping state machines | All 6 passed | **PASS** |
| `node frontend/scripts/test-m5.js` | Learning lessons, question banks & progress formulas | All 6 topics passed | **PASS** |
| `node frontend/scripts/test-m6.js` | Analytics aggregation, timers & recommendations | All 5 checks passed | **PASS** |
| `node frontend/scripts/test-m7.js` | Routing, catalogs, storage invariants & chunking | All 5 checks passed | **PASS** |
| `npm --prefix frontend run build` | Full TypeScript type check (`tsc -b`) & Vite build | Built in 10.27s (0 errors) | **PASS** |

---

## 8. Vercel Deployment Instructions

When deploying the frontend to Vercel in Milestone M8.4:

1. **Root Directory:** Set Root Directory to `frontend`.
2. **Framework Preset:** Select `Vite`.
3. **Build Command:** `npm run build` (`tsc -b && vite build`).
4. **Output Directory:** `dist`.
5. **Environment Variables:**
   - Key: `VITE_API_URL`
   - Value: `https://<your-backend-app-name>.onrender.com` (e.g., `https://simulab-api.onrender.com`)
6. **Deploy:** Push branch to GitHub or trigger deployment via Vercel CLI / Dashboard.

---

## 9. Known Limitations

1. **Browser LocalStorage Quota:**
   - In offline/degraded mode, history is capped at the 100 most recent items to avoid exceeding standard 5 MB browser storage limits.
2. **First Cold-Start Latency:**
   - On the very first request to a sleeping Render backend, students will see the `"Waking API..."` indicator for approximately 30–40 seconds while Render spins up the container.

---

## 10. Conclusion and Next Milestone

The SimuLab frontend is production-ready, fully resilient to cloud network conditions and backend cold starts, and configured with optimal Vercel caching and security headers.

**Final Verdict:** `READY FOR M8.4` (Cloud Deployment & Live Verification).

