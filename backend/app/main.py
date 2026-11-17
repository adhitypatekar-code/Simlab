from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import api_router
from app.core.config import settings
from app.db.session import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: safely initialize database metadata
    init_db()
    yield
    # Shutdown logic if needed in the future


app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    description="SimuLab - Interactive Computer Science Simulation and Learning Platform API",
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
    docs_url="/docs" if settings.APP_ENV != "production" else None,
    redoc_url="/redoc" if settings.APP_ENV != "production" else None,
    lifespan=lifespan,
)

# Parse allowed CORS origins from configuration
origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
if settings.FRONTEND_ORIGIN and settings.FRONTEND_ORIGIN not in origins:
    origins.append(settings.FRONTEND_ORIGIN)

if settings.APP_ENV == "development":
    for local_origin in ["http://localhost:5173", "http://127.0.0.1:5173"]:
        if local_origin not in origins:
            origins.append(local_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 router
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to SimuLab API",
        "docs": "/docs" if settings.APP_ENV != "production" else "disabled in production",
        "health": f"{settings.API_V1_PREFIX}/health",
        "environment": settings.APP_ENV,
    }
