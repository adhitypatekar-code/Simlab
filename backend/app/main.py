import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.api import api_router
from app.core.config import settings
from app.db.session import init_db

# Configure production logging
logging.basicConfig(
    level=settings.LOG_LEVEL,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("simulab.api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: safely initialize database metadata
    logger.info("Initializing SimuLab backend application (%s environment)...", settings.APP_ENV)
    init_db()
    yield
    # Shutdown logic if needed in the future
    logger.info("Shutting down SimuLab backend application.")


app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    description="SimuLab - Interactive Computer Science Simulation and Learning Platform API",
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json" if settings.APP_ENV != "production" else None,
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
    allow_origin_regex=(
        r"https?://(?:localhost|127\.\d{1,3}\.\d{1,3}\.\d{1,3}|"
        r"10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|"
        r"172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}):5173"
        if settings.APP_ENV == "development"
        else None
    ),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """
    Catch-all exception handler to ensure internal server errors log the traceback
    on the server side while returning a clean, non-leaking JSON response to the client.
    """
    logger.error("Unhandled exception processing %s %s: %s", request.method, request.url.path, exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred. Please try again later."},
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
