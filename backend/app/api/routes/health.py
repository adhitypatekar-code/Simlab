from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from sqlalchemy import text
import logging

from app.db.session import get_db
from app.core.config import settings
from app.schemas.health import HealthResponse

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["Health"])
def get_health(db: Session = Depends(get_db)):
    """
    Health check endpoint returning system status and verifying database connectivity.
    Guarantees no sensitive database information or credentials are leaked.
    """
    db_status = "connected"
    system_status = "healthy"
    status_code = status.HTTP_200_OK

    try:
        # Lightweight universal ping (ANSI SQL SELECT 1)
        db.execute(text("SELECT 1"))
    except Exception as exc:
        logger.error("Health check database probe failed: %s", exc)
        db_status = "unavailable"
        system_status = "degraded"
        status_code = status.HTTP_503_SERVICE_UNAVAILABLE

    content = {
        "status": system_status,
        "application": settings.APP_NAME,
        "database": db_status,
        "environment": settings.APP_ENV,
    }
    return JSONResponse(status_code=status_code, content=content)
