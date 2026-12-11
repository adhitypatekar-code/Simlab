from fastapi import APIRouter
from app.api.routes import (
    health_router,
    progress_router,
    analytics_router,
    auth_router,
    bookmarks_router,
    settings_router,
    dashboard_router,
    admin_router,
)

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(progress_router)
api_router.include_router(analytics_router)
api_router.include_router(auth_router)
api_router.include_router(bookmarks_router)
api_router.include_router(settings_router)
api_router.include_router(dashboard_router)
api_router.include_router(admin_router)
