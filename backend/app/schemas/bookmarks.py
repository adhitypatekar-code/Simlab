from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class BookmarkCreate(BaseModel):
    resource_type: Literal["simulation", "topic"]
    resource_id: str = Field(min_length=1, max_length=120, pattern=r"^[a-z0-9-]+$")
    title: str = Field(min_length=1, max_length=180)
    href: str = Field(min_length=1, max_length=200)
    subject: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=500)

    @field_validator("href")
    @classmethod
    def validate_internal_href(cls, value: str, info):
        allowed_prefix = "/simulations/" if info.data.get("resource_type") == "simulation" else "/learn/"
        expected_href = f"{allowed_prefix}{info.data.get('resource_id', '')}"
        if value != expected_href:
            raise ValueError("Bookmark links must be internal SimuLab routes.")
        return value


class BookmarkResponse(BookmarkCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}
