from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = Field(..., description="System operational status", json_schema_extra={"example": "healthy"})
    application: str = Field(..., description="Application name", json_schema_extra={"example": "SimuLab API"})
    database: str = Field(default="connected", description="Database connectivity status", json_schema_extra={"example": "connected"})
    environment: str = Field(default="development", description="Runtime environment", json_schema_extra={"example": "development"})
