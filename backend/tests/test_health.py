"""
Health check route unit, database connectivity, and schema verification.
"""
import sys
import os
import json

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.schemas.health import HealthResponse
from app.api.routes.health import get_health
from app.core.config import settings
from app.db.session import SessionLocal, init_db


def test_health_schema():
    resp = HealthResponse(
        status="healthy",
        application="SimuLab API",
        database="connected",
        environment="development",
    )
    assert resp.status == "healthy"
    assert resp.application == "SimuLab API"
    assert resp.database == "connected"
    assert resp.environment == "development"
    print("  ✓ HealthResponse schema validates correctly")


def test_health_endpoint_function():
    init_db()
    db = SessionLocal()
    try:
        response = get_health(db=db)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = json.loads(response.body.decode())
        assert data["status"] == "healthy"
        assert data["application"] == settings.APP_NAME
        assert data["database"] == "connected"
        assert data["environment"] == settings.APP_ENV
        # Ensure no sensitive database credentials or hostnames are leaked
        assert "password" not in response.body.decode().lower()
        assert "sqlite" not in data["database"].lower()  # Only says 'connected'
        print("  ✓ get_health verifies database connectivity without leaking credentials")
    finally:
        db.close()


if __name__ == "__main__":
    print("Running Health API tests...")
    test_health_schema()
    test_health_endpoint_function()
    print("test_health.py: All tests passed!")
