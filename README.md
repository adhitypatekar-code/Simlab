# SimuLab — Interactive Computer Science Simulation Platform

SimuLab is an interactive, visual learning platform designed to make abstract and complex computer science concepts intuitive, tangible, and engaging.

SimuLab will provide interactive visual simulations for:
- **Data Structures and Algorithms (DSA)**: Sorting, tree traversals, graph algorithms, dynamic programming.
- **Operating Systems (OS)**: Process scheduling, memory paging & replacement, concurrency, deadlock avoidance.
- **Object-Oriented Programming (OOP)**: Memory model, virtual method dispatch tables, inheritance graphs.
- **Computer Networks (CN)**: Packet lifecycle, subnetting, sliding window protocols, routing.

---

## 1. Technology Stack

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS with custom design tokens
- **Animations & Icons**: Framer Motion, Lucide React
- **State Management**: Zustand

### Backend
- **Framework**: FastAPI (modular architecture)
- **Server**: Uvicorn ASGI
- **Language**: Python 3.10+ (compatible with Python 3.13)
- **ORM**: SQLAlchemy 2.0
- **Database**: SQLite (Development) / PostgreSQL (Production target)
- **Settings & Validation**: Pydantic v2 & Pydantic Settings

---

## 2. Repository Structure

```
SimuLab/
│
├── frontend/                     # React + Vite + TypeScript web application
│   ├── public/                   # Static assets & SVG icons
│   ├── src/
│   │   ├── assets/               # Media & graphical resources
│   │   ├── components/           # Reusable atomic UI components
│   │   ├── features/             # Domain-specific simulation features
│   │   ├── layouts/              # Page framing and navigation shells
│   │   ├── pages/                # View routes
│   │   ├── hooks/                # Custom React hooks
│   │   ├── services/             # API client services
│   │   ├── store/                # Zustand global state stores
│   │   ├── types/                # TypeScript interfaces and type definitions
│   │   ├── utils/                # Utility and helper functions
│   │   ├── styles/               # Global CSS & Tailwind theme layers
│   │   ├── App.tsx               # Root application component
│   │   └── main.tsx              # Application entry point
│   ├── .env.example              # Frontend environment template
│   ├── package.json              # Frontend dependencies and npm scripts
│   ├── tsconfig.json             # TypeScript configuration
│   └── vite.config.ts            # Vite build configuration & path aliases
│
├── backend/                      # FastAPI Python service
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/           # Versioned endpoint handlers (health, etc.)
│   │   │       ├── __init__.py
│   │   │       └── health.py
│   │   │   ├── __init__.py
│   │   │   └── api.py            # API router aggregator
│   │   ├── core/                 # Configuration & settings (Pydantic)
│   │   │   ├── __init__.py
│   │   │   └── config.py
│   │   ├── db/                   # Database engine, session, & Base class
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   └── session.py
│   │   ├── models/               # SQLAlchemy ORM models
│   │   ├── schemas/              # Pydantic validation schemas
│   │   ├── services/             # Core business & simulation services
│   │   ├── utils/                # Backend utilities
│   │   └── main.py               # FastAPI entry point & lifespan
│   ├── tests/                    # Backend unit & integration tests
│   ├── .env.example              # Backend environment template
│   └── requirements.txt          # Python pip dependencies
│
├── docs/                         # Technical documentation
│   ├── ARCHITECTURE.md           # System design & execution model
│   ├── DATABASE.md               # SQLAlchemy configuration & schema roadmap
│   ├── API.md                    # API versioning & endpoint specifications
│   └── DESIGN_SYSTEM.md          # Design tokens, typography & WCAG rules
│
├── .gitignore                    # Git exclusions
└── README.md                     # Project guide
```

---

## 3. Prerequisites

Before running the applications, ensure you have the following installed:
- **Node.js**: `v18.x` or higher (tested with `v24.x`)
- **npm**: `v9.x` or higher
- **Python**: `3.10` to `3.13`
- **Git**

---

## 4. Quick Start (VS Code Compatible)

Both frontend and backend are completely decoupled and can be launched independently.

### 4.1 Backend Setup & Execution

1. Open a terminal in the project root directory and navigate to `backend/`:
   ```bash
   cd backend
   ```

2. Create a Python virtual environment:
   ```bash
   python -m venv venv
   ```
   *(On Windows systems where Python 3 is installed under Python launcher, use `py -m venv venv` or specify the full Python path).*

3. Activate the virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **Windows (CMD)**:
     ```cmd
     venv\Scripts\activate.bat
     ```
   - **macOS / Linux**:
     ```bash
     source venv/bin/activate
     ```

4. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Configure environment variables:
   ```bash
   # Copy example environment
   cp .env.example .env
   ```

6. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

7. Verify backend execution:
   - Health check: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)
   - Swagger UI: [http://localhost:8000/docs](http://localhost:8000/docs)
   - ReDoc UI: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

### 4.2 Frontend Setup & Execution

1. Open a second terminal and navigate to `frontend/`:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   # Copy example environment
   cp .env.example .env
   ```

4. Start Vite development server:
   ```bash
   npm run dev
   ```

5. Access the web interface in your browser:
   - [http://localhost:5173](http://localhost:5173)

6. Run production build & type checking:
   ```bash
   npm run build
   ```

---

## 5. Environment Variables

### Frontend (`frontend/.env.example`)
| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | Root URL for backend REST API |

### Backend (`backend/.env.example`)
| Variable | Default Value | Description |
|---|---|---|
| `APP_NAME` | `SimuLab API` | Application display name |
| `APP_ENV` | `development` | Runtime environment (`development`, `staging`, `production`) |
| `DATABASE_URL` | `sqlite:///./simulab.db` | SQLAlchemy connection string |
| `FRONTEND_ORIGIN` | `http://localhost:5173` | Allowed CORS origin for the React client |

---

## 6. API Documentation

Interactive API documentation is generated automatically by FastAPI:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
- **Specification**: [http://localhost:8000/api/v1/openapi.json](http://localhost:8000/api/v1/openapi.json)

---

## 7. Troubleshooting

### 1. Windows Execution Policy when activating Python `venv`
If you encounter `cannot be loaded because running scripts is disabled on this system`:
Run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```
Or run directly using the environment's python binary:
```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

### 2. Windows App Execution Alias
If typing `python` redirects to the Microsoft Store:
- Navigate to: **Windows Settings > Apps > Advanced app settings > App execution aliases**.
- Toggle OFF **App Installer (python.exe)** and **App Installer (python3.exe)**.
- Or use `py` / specify the installed Python path.

### 3. CORS / Network Connection Issues
If the frontend indicates backend offline:
- Ensure the FastAPI server is running on port 8000.
- Verify `FRONTEND_ORIGIN=http://localhost:5173` is set in `backend/.env`.
- Verify `VITE_API_BASE_URL=http://localhost:8000/api/v1` is set in `frontend/.env`.

---

## 8. License & Status

**Milestone 1 Complete**: Architecture, project foundation, design system tokens, database abstraction, and health verification operational.

