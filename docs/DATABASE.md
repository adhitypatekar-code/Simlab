# SimuLab Database Architecture & Configuration

## 1. Overview

SimuLab uses **SQLAlchemy 2.0** as its Object Relational Mapper (ORM).
The database configuration is completely decoupled from any single database engine via environment-driven connection URLs (`DATABASE_URL`).

- **Development Environment**: SQLite (local single-file database for zero-friction local setup).
- **Production / SaaS Target**: PostgreSQL (for high concurrency, ACID compliance, and advanced JSONB operations).

---

## 2. Configuration & Engine Initialization

The database layer is housed under `backend/app/db/`:
- `backend/app/db/base.py`: Declares the base ORM metadata class using modern `DeclarativeBase`.
- `backend/app/db/session.py`: Handles engine creation, thread-safety configurations, sessionmaker factory, and dependency injection helpers.

```python
# SQLite requires check_same_thread=False for multi-threaded FastAPI workers
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
    echo=False,
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
```

---

## 3. Session Management

Database sessions are injected into FastAPI route handlers using the standard generator dependency `get_db()`:

```python
def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

### Safety and Non-Blocking Startup
To prevent database connection drops or initial file access issues from blocking server launch, `init_db()` is invoked asynchronously in the FastAPI `lifespan` handler. Any transient initialization warning is logged without crashing the API process.

---

## 4. PostgreSQL Migration Strategy

Transitioning SimuLab from SQLite in development to PostgreSQL in production requires **zero code changes** to application models, schemas, or routes:

1. **Environment Configuration**:
   Update `DATABASE_URL` in `.env`:
   ```bash
   # From:
   # DATABASE_URL=sqlite:///./simulab.db
   # To:
   DATABASE_URL=postgresql+psycopg://user:password@localhost:5432/simulab_db
   ```
2. **Driver Installation**:
   Add `psycopg` (recommended for SQLAlchemy 2.0) or `psycopg2-binary` to `requirements.txt`:
   ```bash
   pip install psycopg[binary]
   ```
3. **Dialect Detection**:
   The engine logic in `session.py` checks `DATABASE_URL.startswith("sqlite")` before applying `check_same_thread=False`. When connecting to PostgreSQL, standard connection pooling (`pool_size`, `max_overflow`, `pool_pre_ping`) takes effect seamlessly.
4. **Schema Migrations via Alembic**:
   Alembic can be integrated to handle versioned schema migrations against PostgreSQL:
   ```bash
   alembic init alembic
   alembic revision --autogenerate -m "Initial schema"
   alembic upgrade head
   ```

---

## 5. Planned Future Entities (Roadmap)

In accordance with M1 milestone constraints, no domain tables are created yet. The planned domain entities include:

### 1. User & Authentication (`users`)
- `id`: UUID (Primary Key)
- `email`: String, unique, indexed
- `hashed_password`: String
- `full_name`: String
- `role`: Enum (`student`, `instructor`, `admin`)
- `created_at`, `updated_at`: Timestamps

### 2. Simulation Modules (`simulations`)
- `id`: UUID (Primary Key)
- `category`: Enum (`dsa`, `os`, `oop`, `cn`)
- `slug`: String, unique (e.g., `dijkstra-graph`, `round-robin-cpu`)
- `title`: String
- `description`: Text
- `difficulty`: Enum (`beginner`, `intermediate`, `advanced`)
- `configuration_schema`: JSON

### 3. User Progress & History (`user_progress`)
- `id`: UUID (Primary Key)
- `user_id`: Foreign Key (`users.id`)
- `simulation_id`: Foreign Key (`simulations.id`)
- `completed`: Boolean
- `score`: Float
- `attempts`: Integer
- `last_state`: JSON (persisted simulation state for resuming)
- `completed_at`: Timestamp

### 4. Code Submissions & Benchmarks (`submissions`)
- `id`: UUID (Primary Key)
- `user_id`: Foreign Key (`users.id`)
- `simulation_id`: Foreign Key (`simulations.id`)
- `source_code`: Text
- `language`: String (`python`, `javascript`, `cpp`)
- `execution_time_ms`: Float
- `memory_used_kb`: Float
- `status`: Enum (`passed`, `failed`, `timeout`)

