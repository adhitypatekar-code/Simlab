from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(..., description="System operational status", example="healthy")
    application: str = Field(..., description="Application name", example="SimuLab API")

