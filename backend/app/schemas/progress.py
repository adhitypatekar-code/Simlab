from datetime import datetime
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
    id: int
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class LessonCompletionRequest(BaseModel):
    topic_id: str
    title: str | None = None


class QuizAttemptRequest(BaseModel):
    topic_id: str
    score: float = Field(..., ge=0.0, le=100.0, description="Score percentage between 0 and 100")
    total_questions: int = Field(default=10, ge=1)
    correct_answers: int = Field(default=0, ge=0)
    difficulty: str = Field(default="all")


class OverallProgressSummary(BaseModel):
    total_topics: int = 6
    topics_opened: int = 0
    lessons_completed: int = 0
    quizzes_attempted: int = 0
    average_quiz_score: float = 0.0
    overall_completion_percentage: int = 0
    topics: list[TopicProgressResponse] = []
