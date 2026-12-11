from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class AdminSessionUser(BaseModel):
    id: int
    email: str
    full_name: str | None = None


class AdminSessionResponse(BaseModel):
    authorized: bool = True
    user: AdminSessionUser


class AdminRecentActivity(BaseModel):
    id: int
    student_id: int
    student_name: str | None = None
    event_type: str
    topic_id: str | None = None
    title: str
    timestamp: datetime


class AdminOverviewResponse(BaseModel):
    period_start: date
    period_end: date
    total_students: int
    new_registrations: int
    active_students: int
    inactive_students: int
    total_topics: int
    overall_completion_percentage: int
    total_learning_time_seconds: int
    total_learning_sessions: int
    total_quiz_attempts: int
    total_simulation_launches: int
    recent_activities: list[AdminRecentActivity]


class AdminTrendPoint(BaseModel):
    date: date
    count: int


class AdminTopicUsage(BaseModel):
    topic_id: str
    title: str
    attempts: int
    students: int


class AdminTopicAnalytics(BaseModel):
    topic_id: str
    title: str
    students: int
    activity_count: int
    learning_sessions: int
    learning_time_seconds: int
    completion_percentage: int
    quiz_attempts: int
    average_quiz_score: float | None = None


class AdminAnalyticsResponse(BaseModel):
    period_start: date
    period_end: date
    registrations: list[AdminTrendPoint]
    daily_active_students: list[AdminTrendPoint]
    learning_activities: list[AdminTrendPoint]
    most_used_simulations: list[AdminTopicUsage]
    most_attempted_quizzes: list[AdminTopicUsage]
    topics: list[AdminTopicAnalytics]


class AdminStudentListItem(BaseModel):
    id: int
    full_name: str | None = None
    email: str
    registered_at: datetime
    last_active_at: datetime | None = None
    learning_activity_count: int
    learning_session_count: int
    quiz_attempt_count: int
    overall_completion_percentage: int


class AdminStudentPage(BaseModel):
    items: list[AdminStudentListItem]
    total: int
    page: int
    page_size: int


class AdminTopicProgress(BaseModel):
    topic_id: str
    title: str
    is_opened: bool
    lesson_completed: bool
    quizzes_attempted: int
    best_quiz_score: float
    average_quiz_score: float
    completion_percentage: int


class AdminActivityRecord(BaseModel):
    id: int
    event_type: str
    topic_id: str | None = None
    title: str
    description: str | None = None
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminQuizRecord(BaseModel):
    id: int
    topic_id: str
    topic_title: str | None = None
    difficulty: str
    score: float
    total_questions: int
    correct_answers: int
    incorrect_answers: int
    completed: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminLearningSessionRecord(BaseModel):
    id: int
    topic_id: str | None = None
    duration_seconds: int
    session_date: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminStudentDetail(BaseModel):
    id: int
    full_name: str | None = None
    email: str
    registered_at: datetime
    last_active_at: datetime | None = None
    learning_activity_count: int
    learning_session_count: int
    quiz_attempt_count: int
    overall_completion_percentage: int
    topics: list[AdminTopicProgress]
    strong_topics: list[str]
    weak_topics: list[str]
    simulation_activities: list[AdminActivityRecord]
    recent_activities: list[AdminActivityRecord]
    quiz_attempts: list[AdminQuizRecord]
    learning_sessions: list[AdminLearningSessionRecord]


class AdminSimulationUsage(BaseModel):
    simulation_id: str
    title: str
    subject_id: str
    launches: int
    completions: int
    students_used: int
    learning_sessions: int
    active_seconds: int


class AdminSimulationTrend(BaseModel):
    date: date
    launches: int
    learning_sessions: int


class AdminSimulationsResponse(BaseModel):
    period_start: date
    period_end: date
    total_launches: int
    total_learning_sessions: int
    simulations: list[AdminSimulationUsage]
    usage_trends: list[AdminSimulationTrend]
