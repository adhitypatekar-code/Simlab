from fastapi import APIRouter
from app.api.routes import health_router, progress_router, analytics_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(progress_router)
api_router.include_router(analytics_router)
