from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(..., description="System operational status", json_schema_extra={"example": "healthy"})
    application: str = Field(..., description="Application name", json_schema_extra={"example": "SimuLab API"})
