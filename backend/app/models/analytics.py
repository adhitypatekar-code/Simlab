from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from app.db.base import Base


def utc_now():
    return datetime.now(timezone.utc)


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"
    __table_args__ = (
        UniqueConstraint("user_id", "submission_id", name="uq_quiz_attempts_user_submission"),
        Index("ix_quiz_attempts_user_created_at", "user_id", "created_at"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    submission_id = Column(String(64), nullable=True)
    topic_id = Column(String, index=True, nullable=False)
    topic_title = Column(String, nullable=True)
    difficulty = Column(String, nullable=False, default="medium")
    score = Column(Float, nullable=False)
    total_questions = Column(Integer, nullable=False)
    correct_answers = Column(Integer, nullable=False)
    incorrect_answers = Column(Integer, nullable=False)
    completed = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now, index=True)

    user = relationship("User", back_populates="quiz_attempts")


class LearningActivity(Base):
    __tablename__ = "learning_activities"
    __table_args__ = (
        Index("ix_learning_activities_user_timestamp", "user_id", "timestamp"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    event_type = Column(String, nullable=False, index=True)
    topic_id = Column(String, nullable=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    timestamp = Column(DateTime, default=utc_now, index=True)

    user = relationship("User", back_populates="learning_activities")


class LearningSession(Base):
    __tablename__ = "learning_sessions"
    __table_args__ = (
        Index("ix_learning_sessions_user_created_at", "user_id", "created_at"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    topic_id = Column(String, nullable=True, index=True)
    duration_seconds = Column(Integer, nullable=False)
    session_date = Column(String, nullable=False, index=True)  # YYYY-MM-DD
    created_at = Column(DateTime, default=utc_now, index=True)

    user = relationship("User", back_populates="learning_sessions")
