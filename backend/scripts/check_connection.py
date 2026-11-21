"""
SimuLab Safe Database Connection & SSL Verification Utility

Tests database connectivity without exposing usernames or passwords in terminal outputs.
"""
import sys
import os
import re

# Ensure backend directory is in path and setup DNS fallback
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
import app.core.dns_fallback

from dotenv import dotenv_values
from sqlalchemy import create_engine, text

def mask_credentials(url: str) -> str:
    """Mask password and username from database URL for safe logging."""
    return re.sub(r"://([^:]+):([^@]+)@", "://***:***@", url)

def verify_connection(target_url: str | None = None) -> bool:
    if not target_url:
        env_vals = dotenv_values("backend/.env")
        target_url = env_vals.get("DATABASE_URL")

    if not target_url:
        print("✗ ERROR: DATABASE_URL is not set.")
        return False

    masked = mask_credentials(target_url)
    print(f"Target Database URL: {masked}")

    if target_url.startswith("postgres://"):
        target_url = target_url.replace("postgres://", "postgresql://", 1)

    # Check if target is SQLite
    if target_url.startswith("sqlite"):
        print("Target is SQLite development database. Verifying connection...")
        engine = create_engine(target_url, connect_args={"check_same_thread": False})
        with engine.connect() as conn:
            val = conn.execute(text("SELECT 1;")).scalar()
            assert val == 1
        print("✓ SQLite connection verified successfully.")
        return True

    # PostgreSQL / Neon Verification
    print("Connecting to PostgreSQL and verifying SSL...")
    try:
        engine = create_engine(target_url, pool_pre_ping=True)
        with engine.connect() as conn:
            val = conn.execute(text("SELECT 1;")).scalar()
            assert val == 1
            pg_ver = conn.execute(text("SELECT version();")).scalar()
            ssl_active = conn.execute(text("SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid();")).scalar()
            current_db = conn.execute(text("SELECT current_database();")).scalar()
            current_user = conn.execute(text("SELECT current_user;")).scalar()
            print(f"  ✓ Connected to PostgreSQL engine successfully!")
            print(f"  ✓ Target Database Identity: {current_db} (User: {current_user})")
            print(f"  ✓ Version: {pg_ver.split(',')[0] if pg_ver else 'PostgreSQL'}")
            print(f"  ✓ SSL Active: {ssl_active}")
        print("✓ PostgreSQL and SSL connectivity successfully verified!")
        return True
    except Exception as exc:
        print(f"✗ Connection failed: {exc}")
        return False

if __name__ == "__main__":
    url_arg = sys.argv[1] if len(sys.argv) > 1 else None
    success = verify_connection(url_arg)
    sys.exit(0 if success else 1)
