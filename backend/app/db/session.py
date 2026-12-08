from collections.abc import Generator
import logging
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker, Session
import app.core.dns_fallback
from app.core.config import settings
from app.db.base import Base

logger = logging.getLogger(__name__)

# Normalize DATABASE_URL for PostgreSQL cloud providers (Render/Heroku/Supabase/Neon)
database_url = settings.DATABASE_URL
if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql://", 1)

# Enforce PostgreSQL in production environment
if settings.APP_ENV == "production" and database_url.startswith("sqlite"):
    raise ValueError(
        "Production environment (APP_ENV=production) requires a PostgreSQL DATABASE_URL. "
        "SQLite is strictly restricted to local development (APP_ENV=development)."
    )

# For Neon serverless PostgreSQL, ensure SSL mode is active
if "neon.tech" in database_url and "sslmode=" not in database_url:
    delimiter = "&" if "?" in database_url else "?"
    database_url = f"{database_url}{delimiter}sslmode=require"

# Configure engine kwargs based on dialect (PostgreSQL gets pooling; SQLite gets check_same_thread)
engine_kwargs = {
    "echo": False,
    "pool_pre_ping": True,  # Actively tests connections before issuing queries (vital for Neon serverless resume)
}

if database_url.startswith("sqlite"):
    engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    # PostgreSQL production pooling settings
    engine_kwargs["pool_size"] = settings.DB_POOL_SIZE
    engine_kwargs["max_overflow"] = settings.DB_MAX_OVERFLOW
    engine_kwargs["pool_timeout"] = settings.DB_POOL_TIMEOUT
    engine_kwargs["pool_recycle"] = settings.DB_POOL_RECYCLE

engine = create_engine(database_url, **engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def _ensure_user_profile_columns() -> None:
    """Add profile columns to existing databases without recreating or deleting records."""
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return
    existing = {column["name"] for column in inspector.get_columns("users")}
    additions = [
        ("full_name", "VARCHAR(200)"),
        ("college", "VARCHAR(200)"),
        ("course", "VARCHAR(200)"),
        ("year_of_study", "VARCHAR(50)"),
    ]
    with engine.begin() as connection:
        for column_name, column_type in additions:
            if column_name not in existing:
                connection.execute(text(f'ALTER TABLE users ADD COLUMN "{column_name}" {column_type}'))


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency yielding a SQLAlchemy database session.
    Automatically rolls back uncommitted transactions on error and closes cleanly.
    """
    db = SessionLocal()
    try:
        yield db
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def init_db() -> None:
    """
    Initialize database schema.
    Safe execution: failure does not block server startup.
    """
    try:
        Base.metadata.create_all(bind=engine)
        _ensure_user_profile_columns()
        logger.info("Database initialized successfully.")
    except Exception as exc:
        logger.warning("Database initialization skipped or encountered error: %s", exc)
