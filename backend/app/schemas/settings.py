from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class SettingsUpdate(BaseModel):
    language: Literal["en", "es", "hi", "fr", "de"] = "en"
    weekly_study_goal_minutes: int = Field(default=300, ge=60, le=1200)
    reduced_motion: bool = False
    learning_reminders: bool = False


class SettingsResponse(SettingsUpdate):
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}
