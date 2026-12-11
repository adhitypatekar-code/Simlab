from datetime import datetime
from pydantic import BaseModel


class RecentActivityItem(BaseModel):
    id: int
    event_type: str
    topic_id: str | None = None
    title: str
    description: str | None = None
    timestamp: datetime


class ContinueLearningItem(BaseModel):
    resource_id: str
    title: str
    subject_id: str
    subject_name: str
    last_accessed: datetime
    progress_percentage: int
    navigation_path: str
    resource_type: str
    current_step: int = 0
    total_steps: int = 0
    completed: bool = False


class DashboardSummaryResponse(BaseModel):
    user_name: str
    subjects_available: int
    simulations_completed: int
    total_simulations: int
    learning_progress_percentage: int
    quiz_accuracy_percentage: float
    total_quizzes_attempted: int
    total_learning_time_seconds: int
    total_learning_sessions: int
    recent_activities: list[RecentActivityItem]
    continue_learning: list[ContinueLearningItem]
