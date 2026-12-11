from datetime import datetime, timezone
from sqlalchemy import CheckConstraint, Column, DateTime, Index, Integer, String
from sqlalchemy.orm import relationship
from app.db.base import Base


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint(
            "role IN ('student', 'instructor', 'admin')",
            name="ck_users_role",
        ),
        Index("ix_users_role", "role"),
    )

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(320), unique=True, index=True, nullable=False)
    hashed_password = Column(String(256), nullable=False)
    full_name = Column(String(200), nullable=True)
    college = Column(String(200), nullable=True)
    course = Column(String(200), nullable=True)
    year_of_study = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    role = Column(String(16), nullable=False, default="student", server_default="student")

    topic_progress = relationship("TopicProgress", back_populates="user")
    quiz_attempts = relationship("QuizAttempt", back_populates="user")
    learning_activities = relationship("LearningActivity", back_populates="user")
    learning_sessions = relationship("LearningSession", back_populates="user")
