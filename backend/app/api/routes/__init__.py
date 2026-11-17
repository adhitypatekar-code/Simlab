from app.api.routes.health import router as health_router
from app.api.routes.progress import router as progress_router
from app.api.routes.analytics import router as analytics_router

__all__ = ["health_router", "progress_router", "analytics_router"]
