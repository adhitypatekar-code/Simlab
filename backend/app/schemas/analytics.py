from datetime import datetime
from typing import Optional, List, Literal
from uuid import uuid4
from pydantic import BaseModel, Field, ConfigDict, model_validator


# ---------------------------------------------------------------------------
# Quiz Attempt Schemas
# ---------------------------------------------------------------------------
class QuizAttemptCreate(BaseModel):
    topic_id: str
    submission_id: str = Field(default_factory=lambda: str(uuid4()), min_length=1, max_length=64)
    topic_title: Optional[str] = None
    difficulty: str = "medium"
    score: float = Field(ge=0, le=100)
    total_questions: int = Field(gt=0)
    correct_answers: int = Field(ge=0)
    incorrect_answers: int = Field(ge=0)
    completed: bool = True

    @model_validator(mode="after")
    def validate_answer_counts(self):
        if self.correct_answers + self.incorrect_answers != self.total_questions:
            raise ValueError("Correct and incorrect answers must add up to total questions.")
        return self


class QuizAttemptResponse(BaseModel):
    id: int
    topic_id: str
    topic_title: Optional[str] = None
    difficulty: str
    score: float
    total_questions: int
    correct_answers: int
    incorrect_answers: int
    completed: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Learning Activity Schemas
# ---------------------------------------------------------------------------
class LearningActivityCreate(BaseModel):
    event_type: Literal[
        "topic_opened",
        "simulation_opened",
        "lesson_completed",
        "simulation_completed",
        "quiz_started",
        "quiz_completed",
        "learning_session_completed",
    ]
    topic_id: Optional[str] = None
    title: str
    description: Optional[str] = None


class LearningActivityResponse(BaseModel):
    id: int
    event_type: str
    topic_id: Optional[str] = None
    title: str
    description: Optional[str] = None
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Learning Session Schemas
# ---------------------------------------------------------------------------
class LearningSessionCreate(BaseModel):
    topic_id: Optional[str] = None
    duration_seconds: int = Field(gt=0)
    session_date: Optional[str] = None  # YYYY-MM-DD; defaults to today if omitted


class LearningSessionResponse(BaseModel):
    id: int
    topic_id: Optional[str] = None
    duration_seconds: int
    session_date: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Analytics Aggregation & Recommendation Schemas
# ---------------------------------------------------------------------------
class TopicAnalyticsItem(BaseModel):
    topic_id: str
    title: str
    completion_percentage: int
    lesson_completed: bool
    quizzes_attempted: int
    best_quiz_score: float
    average_quiz_score: float
    current_difficulty: str
    last_activity: Optional[datetime] = None


class DailyActivityItem(BaseModel):
    date: str  # YYYY-MM-DD
    day_name: str  # Mon, Tue, etc.
    duration_minutes: int
    activities_count: int


class RecommendationItem(BaseModel):
    id: str
    topic_id: str
    type: str  # 'review_theory', 'take_quiz', 'try_harder', 'start_topic', 'launch_simulation'
    title: str
    reason: str
    action_label: str
    action_path: str
    priority: str  # 'high', 'medium', 'low'


class AnalyticsSummaryResponse(BaseModel):
    total_topics: int = 6
    topics_completed: int = 0
    topics_in_progress: int = 0
    topics_not_started: int = 6
    total_quizzes_attempted: int = 0
    average_quiz_score: float = 0.0
    highest_quiz_score: float = 0.0
    overall_completion_percentage: int = 0
    total_learning_time_seconds: int = 0
    daily_learning_time_seconds: int = 0
    weekly_learning_time_seconds: int = 0
    average_session_duration_seconds: int = 0
    strongest_topic: Optional[str] = None
    weakest_topic: Optional[str] = None
    strong_topics: List[str] = Field(default_factory=list)
    focus_areas: List[str] = Field(default_factory=list)
    insufficient_data: bool = False
    insufficient_data_message: Optional[str] = None
    topic_analytics: List[TopicAnalyticsItem] = Field(default_factory=list)
    daily_activity_trends: List[DailyActivityItem] = Field(default_factory=list)
    recent_activities: List[LearningActivityResponse] = Field(default_factory=list)
    recent_quizzes: List[QuizAttemptResponse] = Field(default_factory=list)
    recommendations: List[RecommendationItem] = Field(default_factory=list)
