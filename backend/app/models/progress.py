from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime
from app.db.base import Base


def utc_now():
    return datetime.now(timezone.utc)


class TopicProgress(Base):
    __tablename__ = "topic_progress"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(String, unique=True, index=True, nullable=False)
    title = Column(String, nullable=True)
    is_opened = Column(Boolean, default=True)
    lesson_completed = Column(Boolean, default=False)
    quizzes_attempted = Column(Integer, default=0)
    best_quiz_score = Column(Float, default=0.0)
    last_quiz_score = Column(Float, default=0.0)
    completion_percentage = Column(Integer, default=0)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)
