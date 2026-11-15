# SimuLab Architecture

## 1. System Overview

**SimuLab** is an interactive, visual Computer Science simulation and learning platform designed to make complex computing concepts intuitive, observable, and manipulable.

The platform is architected as a decoupled, modern full-stack web application with clear separation of concerns between client-side simulation rendering, user interaction, state orchestration, and backend persistence, authentication, and analysis.

```
┌────────────────────────────────────────────────────────┐
│                   Frontend Client                      │
│   React + TypeScript + Vite + Tailwind CSS             │
│                                                        │
│  ┌───────────────┐ ┌────────────────┐ ┌─────────────┐  │
│  │ UI & Layout   │ │ State (Zustand)│ │ Simulation  │  │
│  │ Components    │ │ & Local Cache  │ │ Visualizers │  │
│  └───────┬───────┘ └───────┬────────┘ └──────┬──────┘  │
└──────────┼─────────────────┼─────────────────┼─────────┘
           │                 │                 │
           ▼                 ▼                 ▼
        REST API Calls (JSON / HTTPS) / Future WebSockets
           │                 │                 │
┌──────────┼─────────────────┼─────────────────┼─────────┐
│          ▼                 ▼                 ▼         │
│                 FastAPI Backend Service                │
│                                                        │
│  ┌───────────────┐ ┌────────────────┐ ┌─────────────┐  │
│  │ API Routers   │ │ Core & Config  │ │ Services    │  │
│  │ (/api/v1/...) │ │ (Pydantic)     │ │ Logic       │  │
│  └───────┬───────┘ └────────────────┘ └──────┬──────┘  │
│          │                                   │         │
│          ▼                                   ▼         │
│  ┌──────────────────────────────────────────────────┐  │
│  │           SQLAlchemy ORM & Session Layer         │  │
│  └──────────────────────────┬───────────────────────┘  │
└─────────────────────────────┼──────────────────────────┘
                              │
                              ▼
                 Database (SQLite Dev / PostgreSQL Prod)
```

---

## 2. Frontend Responsibilities

- **Interactive Canvas & Simulation Rendering**:
  - High-performance, reactive UI updating at up to 60fps for visual step-throughs, animations, and transitions.
  - Interactive controls (Play, Pause, Step Forward, Step Backward, Speed Slider, Reset, Input Generator).
- **State Management & Local Cache**:
  - Zustand manages lightweight, decoupled simulation state machines (step histories, execution pointers, speed controls).
- **Design System Consistency**:
  - Built with Tailwind CSS and locked brand design tokens (`#3563E9` Primary Brand, `#14B8A6` Secondary Brand, `#202938` Text, `#FFFFFF` Backgrounds).
- **Decoupled API Client**:
  - Communicates asynchronously via standard fetch/REST clients with configurable base URLs (`VITE_API_BASE_URL`).

---

## 3. Backend Responsibilities

- **API Routing & Versioning**:
  - Modular FastAPI routing under `/api/v1` namespace.
  - Automatic OpenAPI / Swagger docs generated at `/docs` and `/redoc`.
- **Configuration & Security**:
  - Environment-based configuration powered by Pydantic Settings (`SettingsConfigDict`).
  - CORS middleware configured to restrict access to trusted frontend origins.
- **Data Persistence & Integrity**:
  - SQLAlchemy 2.0 ORM base and scoped session lifecycle management.
  - Dialect-agnostic connection handling allowing SQLite for local zero-setup development and PostgreSQL for production.
- **Stateless Services Layer**:
  - Domain business logic encapsulated within `app/services/`, ensuring endpoints remain thin and testable.

---

## 4. Simulation Engine's Future Role

SimuLab will provide dedicated simulation modules covering four core pillars:
1. **Data Structures and Algorithms (DSA)**:
   - Sorting algorithms, tree traversals, graph searches (Dijkstra, A*), dynamic programming matrix visualizations.
2. **Operating Systems (OS)**:
   - CPU scheduling algorithms (Round Robin, FCFS, Priority), memory management (paging, segmentation, LRU replacement), deadlocks (Banker's Algorithm).
3. **Object-Oriented Programming (OOP)**:
   - Class inheritance graphs, polymorphism dispatch tables, memory layout (stack vs. heap allocation, reference counters).
4. **Computer Networks (CN)**:
   - OSI 7-layer packet flow, subnetting calculators, sliding window protocols (Go-Back-N, Selective Repeat), routing algorithms (Bellman-Ford, Dijkstra).

### Client-Side vs. Server-Side Execution Model:
- **Interactive Visual Stepping (Client-Side)**: Real-time scrubbing, stepping, and visual animation runs client-side in TypeScript/React to guarantee zero latency and instant feedback.
- **Code Execution & Validation (Server-Side)**: User-submitted algorithmic code or network scenario evaluations will execute in sandboxed backend environments for automated grading and verification.

---

## 5. API Communication

- **Protocols**: RESTful JSON over HTTP/1.1 (compatible with HTTP/2).
- **Standard Envelope**: Consistent JSON schemas for success and error states.
- **Versioning**: Explicit URL version prefix `/api/v1/` ensures backwards compatibility as endpoints evolve.
- **CORS Policy**: Configurable through `FRONTEND_ORIGIN` environment variable.

---

## 6. Modular Architecture & Directory Separation

Both applications are completely decoupled and located in dedicated root directories:
- `/frontend`: Self-contained React + Vite + TypeScript web client.
- `/backend`: Self-contained FastAPI + SQLAlchemy service.
- `/docs`: Comprehensive architecture, database, API, and design system specifications.

Each application maintains its own dependency manifests, environment configurations, and build/run lifecycles, enabling independent deployment (e.g., Vercel/Netlify for frontend and Docker/Railway/AWS for backend).

---

## 7. Future Scalability

- **EdTech SaaS Readiness**: The architecture is structured to support future multi-tenant authentication (OAuth2 / JWT), learner progress tracking, instructor course assignments, and analytics.
- **Caching & High Concurrency**: Backend is fully async-ready; Redis can be introduced for session tokens and simulation template caching.
- **Microservices or Serverless Migration**: Domain routes (`/api/v1/dsa`, `/api/v1/os`, `/api/v1/users`) can be factored into microservices if user load demands distributed scaling.

