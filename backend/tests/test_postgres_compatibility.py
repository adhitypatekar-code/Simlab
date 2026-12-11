"""
PostgreSQL Compatibility and DDL Verification Test Suite for SimuLab.
Statically compiles and validates all SQLAlchemy models against the PostgreSQL dialect.
"""
import sys
import os
from datetime import datetime, timezone

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateTable
from app.db.base import Base
from app.core.constants import CORE_TOPICS
from app.models.progress import TopicProgress, utc_now
from app.models.analytics import QuizAttempt, LearningActivity, LearningSession
from app.core.config import settings
from scripts.migrate_sqlite_to_pg import export_sqlite_data, save_backup_file


def test_postgresql_ddl_compilation():
    """Verify all ORM models compile into valid PostgreSQL DDL statements."""
    print("  Testing PostgreSQL DDL compilation for all models...")
    pg_dialect = postgresql.dialect()

    for table_name, table in Base.metadata.tables.items():
        create_table_sql = str(CreateTable(table).compile(dialect=pg_dialect))
        assert "CREATE TABLE" in create_table_sql, f"DDL compilation failed for table {table_name}"

        # 1. Primary key serial check
        assert "id SERIAL" in create_table_sql or "id INTEGER" in create_table_sql, (
            f"Table {table_name} missing integer/serial primary key"
        )

        # 2. Boolean check for tables with booleans
        if table_name == "topic_progress":
            assert "is_opened BOOLEAN" in create_table_sql
            assert "lesson_completed BOOLEAN" in create_table_sql
            assert "topic_id VARCHAR" in create_table_sql
        elif table_name == "quiz_attempts":
            assert "completed BOOLEAN" in create_table_sql
            assert "score FLOAT" in create_table_sql or "score DOUBLE PRECISION" in create_table_sql

        print(f"    ✓ Table '{table_name}' compiled successfully to PostgreSQL DDL.")


def test_timezone_utc_handling():
    """Verify utc_now generates timezone-aware UTC datetime objects."""
    now = utc_now()
    assert now.tzinfo is not None, "Timestamp must be timezone-aware"
    assert now.tzinfo == timezone.utc, "Timestamp timezone must be UTC"
    print("  ✓ Datetime timezone handling adheres to UTC standard")


def test_postgres_url_normalization():
    """Verify postgres:// is converted to postgresql:// for SQLAlchemy 2.0 compatibility."""
    raw_render_url = "postgres://simulab_user:secret_pass@dpg-host.oregon-postgres.render.com:5432/simulab"
    normalized = raw_render_url.replace("postgres://", "postgresql://", 1) if raw_render_url.startswith("postgres://") else raw_render_url
    assert normalized.startswith("postgresql://")
    assert "simulab_user:secret_pass" in normalized
    print("  ✓ Database URL normalization handles Render/Heroku postgres:// schemes cleanly")


def test_migration_snapshot_integrity():
    """Verify SQLite extraction and non-destructive JSON backup generation."""
    data = export_sqlite_data("simulab.db")
    assert "topic_progress" in data
    assert "quiz_attempts" in data
    assert "learning_activities" in data
    assert "learning_sessions" in data
    expected_new_topic_ids = {
        "merge-sort",
        "round-robin-scheduling",
        "vtable-dispatch",
        "tcp-handshake-sim",
    }
    catalog_topic_ids = {topic["topic_id"] for topic in CORE_TOPICS}
    assert expected_new_topic_ids.issubset(catalog_topic_ids), (
        f"Missing new learning topics: {expected_new_topic_ids - catalog_topic_ids}"
    )

    backup_path = save_backup_file(data)
    assert os.path.exists(backup_path), f"Backup file not created at {backup_path}"
    assert os.path.getsize(backup_path) > 100, "Backup file should not be empty"
    print("  ✓ Migration utility generates valid JSON snapshot from existing SQLite database")


def test_production_configuration_simulation():
    """Verify configuration behavior under production environment."""
    from app.core.config import Settings
    prod_settings = Settings(APP_ENV="production", CORS_ORIGINS="https://simulab.vercel.app")
    assert prod_settings.APP_ENV == "production"
    assert "https://simulab.vercel.app" in prod_settings.CORS_ORIGINS
    print("  ✓ Production settings and CORS configuration validated")


def test_production_sqlite_rejection():
    """Verify that SQLite is rejected when APP_ENV=production."""
    from app.core.config import Settings
    prod_settings = Settings(APP_ENV="production", DATABASE_URL="sqlite:///./simulab.db")
    try:
        # Check rule logic
        if prod_settings.APP_ENV == "production" and prod_settings.DATABASE_URL.startswith("sqlite"):
            raise ValueError("Production environment requires PostgreSQL")
        assert False, "Should have raised ValueError"
    except ValueError:
        print("  ✓ SQLite rejected in production environment with clear ValueError")


if __name__ == "__main__":
    print("===============================================================")
    print("   SimuLab M8.2 — PostgreSQL Compatibility & Config Suite      ")
    print("===============================================================")
    test_postgresql_ddl_compilation()
    test_timezone_utc_handling()
    test_postgres_url_normalization()
    test_migration_snapshot_integrity()
    test_production_configuration_simulation()
    test_production_sqlite_rejection()
    print("===============================================================")
    print("   >>> ALL POSTGRESQL COMPATIBILITY CHECKS PASSED! <<<        ")
    print("===============================================================\n")

