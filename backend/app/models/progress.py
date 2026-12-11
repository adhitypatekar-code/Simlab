from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from app.db.base import Base


def utc_now():
    return datetime.now(timezone.utc)


class TopicProgress(Base):
    __tablename__ = "topic_progress"
    __table_args__ = (
        UniqueConstraint("user_id", "topic_id", name="uq_topic_progress_user_topic"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    topic_id = Column(String, index=True, nullable=False)
    title = Column(String, nullable=True)
    is_opened = Column(Boolean, default=True)
    lesson_completed = Column(Boolean, default=False)
    quizzes_attempted = Column(Integer, default=0)
    best_quiz_score = Column(Float, default=0.0)
    last_quiz_score = Column(Float, default=0.0)
    completion_percentage = Column(Integer, default=0)
    simulation_completed = Column(Boolean, default=False)
    simulation_current_step = Column(Integer, default=0)
    simulation_total_steps = Column(Integer, default=0)
    simulation_input = Column(JSON, nullable=True)
    simulation_updated_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="topic_progress")
