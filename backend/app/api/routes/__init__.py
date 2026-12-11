from app.api.routes.health import router as health_router
from app.api.routes.progress import router as progress_router
from app.api.routes.analytics import router as analytics_router
from app.api.routes.auth import router as auth_router
from app.api.routes.bookmarks import router as bookmarks_router
from app.api.routes.settings import router as settings_router
from app.api.routes.dashboard import router as dashboard_router
from app.api.routes.admin import router as admin_router

__all__ = [
    "health_router",
    "progress_router",
    "analytics_router",
    "auth_router",
    "bookmarks_router",
    "settings_router",
    "dashboard_router",
    "admin_router",
]
