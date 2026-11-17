from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime
from app.db.base import Base


def utc_now():
    return datetime.now(timezone.utc)


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(String, index=True, nullable=False)
    topic_title = Column(String, nullable=True)
    difficulty = Column(String, nullable=False, default="medium")
    score = Column(Float, nullable=False)
    total_questions = Column(Integer, nullable=False)
    correct_answers = Column(Integer, nullable=False)
    incorrect_answers = Column(Integer, nullable=False)
    completed = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now, index=True)


class LearningActivity(Base):
    __tablename__ = "learning_activities"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String, nullable=False, index=True)
    topic_id = Column(String, nullable=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    timestamp = Column(DateTime, default=utc_now, index=True)


class LearningSession(Base):
    __tablename__ = "learning_sessions"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(String, nullable=True, index=True)
    duration_seconds = Column(Integer, nullable=False)
    session_date = Column(String, nullable=False, index=True)  # YYYY-MM-DD
    created_at = Column(DateTime, default=utc_now, index=True)
