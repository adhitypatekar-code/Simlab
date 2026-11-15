"""
Health check route unit and schema verification.
"""
import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.schemas.health import HealthResponse
from app.api.routes.health import get_health
from app.core.config import settings


def test_health_schema():
    resp = HealthResponse(status="healthy", application="SimuLab API")
    assert resp.status == "healthy"
    assert resp.application == "SimuLab API"


def test_health_endpoint_function():
    result = get_health()
    assert result.status == "healthy"
    assert result.application == settings.APP_NAME


if __name__ == "__main__":
    test_health_schema()
    test_health_endpoint_function()
    print("test_health.py: All tests passed!")
