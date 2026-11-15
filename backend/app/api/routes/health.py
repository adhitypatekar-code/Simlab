from fastapi import APIRouter
from app.core.config import settings
from app.schemas.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["Health"])
def get_health() -> HealthResponse:
    """
    Health check endpoint returning system status and application name.
    """
    return HealthResponse(
        status="healthy",
        application=settings.APP_NAME,
    )

