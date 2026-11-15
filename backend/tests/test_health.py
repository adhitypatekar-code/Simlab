"""
Health check route unit verification.
"""

def test_health_schema():
    from app.schemas.health import HealthResponse
    resp = HealthResponse(status="healthy", application="SimuLab API")
    assert resp.status == "healthy"
    assert resp.application == "SimuLab API"

