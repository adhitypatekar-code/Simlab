from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field, ConfigDict


class TopicProgressBase(BaseModel):
    topic_id: str
    title: str | None = None
    is_opened: bool = True
    lesson_completed: bool = False
    quizzes_attempted: int = 0
    best_quiz_score: float = 0.0
    last_quiz_score: float = 0.0
    completion_percentage: int = 0


class TopicProgressResponse(TopicProgressBase):
    id: int | None = None
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class SimulationProgressResponse(BaseModel):
    simulation_id: str
    current_step: int = 0
    total_steps: int = 0
    input_state: Any | None = None
    completed: bool = False
    updated_at: datetime | None = None


class SimulationProgressUpdate(BaseModel):
    current_step: int = Field(default=0, ge=0)
    total_steps: int = Field(default=0, ge=0)
    input_state: Any | None = None
    completed: bool = False


class LessonCompletionRequest(BaseModel):
    topic_id: str
    title: str | None = None


class QuizAttemptRequest(BaseModel):
    topic_id: str
    submission_id: str = Field(..., min_length=1, max_length=64)
    score: float = Field(..., ge=0.0, le=100.0, description="Score percentage between 0 and 100")
    total_questions: int = Field(default=10, ge=1)
    correct_answers: int = Field(default=0, ge=0)
    difficulty: str = Field(default="all")


class OverallProgressSummary(BaseModel):
    total_topics: int = 0
    topics_opened: int = 0
    lessons_completed: int = 0
    quizzes_attempted: int = 0
    average_quiz_score: float = 0.0
    overall_completion_percentage: int = 0
    topics: list[TopicProgressResponse] = Field(default_factory=list)
