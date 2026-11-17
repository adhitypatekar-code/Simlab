from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.db.session import get_db
from app.models.progress import TopicProgress
from app.models.analytics import QuizAttempt, LearningActivity, LearningSession
from app.schemas.analytics import (
    QuizAttemptCreate,
    QuizAttemptResponse,
    LearningActivityCreate,
    LearningActivityResponse,
    LearningSessionCreate,
    LearningSessionResponse,
    TopicAnalyticsItem,
    DailyActivityItem,
    RecommendationItem,
    AnalyticsSummaryResponse,
)

router = APIRouter(prefix="/analytics", tags=["Learning Analytics"])

CORE_TOPICS = [
    {"topic_id": "bubble-sort", "title": "Bubble Sort"},
    {"topic_id": "selection-sort", "title": "Selection Sort"},
    {"topic_id": "binary-search", "title": "Binary Search"},
    {"topic_id": "stack-operations", "title": "Stack (LIFO)"},
    {"topic_id": "queue-operations", "title": "Queue (FIFO)"},
    {"topic_id": "fcfs-scheduling", "title": "FCFS CPU Scheduling"},
]


def ensure_topics_initialized(db: Session):
    for item in CORE_TOPICS:
        existing = db.query(TopicProgress).filter(TopicProgress.topic_id == item["topic_id"]).first()
        if not existing:
            new_prog = TopicProgress(
                topic_id=item["topic_id"],
                title=item["title"],
                is_opened=False,
                lesson_completed=False,
                quizzes_attempted=0,
                best_quiz_score=0.0,
                last_quiz_score=0.0,
                completion_percentage=0,
            )
            db.add(new_prog)
    db.commit()


# ---------------------------------------------------------------------------
# GET /analytics/summary
# ---------------------------------------------------------------------------
@router.get("/summary", response_model=AnalyticsSummaryResponse)
def get_analytics_summary(db: Session = Depends(get_db)):
    ensure_topics_initialized(db)

    # 1. Topic Progress Records
    topics = db.query(TopicProgress).all()
    total_topics = len(CORE_TOPICS)
    topics_completed = sum(1 for t in topics if t.completion_percentage >= 100)
    topics_in_progress = sum(1 for t in topics if 0 < t.completion_percentage < 100)
    topics_not_started = sum(1 for t in topics if t.completion_percentage == 0)

    overall_completion = (
        round(sum(t.completion_percentage for t in topics) / total_topics) if total_topics > 0 else 0
    )

    # 2. Quiz Attempts
    quiz_attempts = db.query(QuizAttempt).order_by(desc(QuizAttempt.created_at)).all()
    total_quizzes = len(quiz_attempts)
    avg_quiz_score = (
        round(sum(q.score for q in quiz_attempts) / total_quizzes, 1) if total_quizzes > 0 else 0.0
    )
    highest_quiz_score = (
        round(max(q.score for q in quiz_attempts), 1) if total_quizzes > 0 else 0.0
    )

    # 3. Learning Sessions (Time Tracking)
    now = datetime.utcnow()
    today_str = now.strftime("%Y-%m-%d")
    seven_days_ago = now - timedelta(days=7)

    all_sessions = db.query(LearningSession).all()
    total_time_seconds = sum(s.duration_seconds for s in all_sessions)
    daily_time_seconds = sum(s.duration_seconds for s in all_sessions if s.session_date == today_str)

    weekly_sessions = [s for s in all_sessions if s.created_at >= seven_days_ago]
    weekly_time_seconds = sum(s.duration_seconds for s in weekly_sessions)

    avg_session_duration = (
        round(total_time_seconds / len(all_sessions)) if len(all_sessions) > 0 else 0
    )

    # 4. Topic-wise Performance Analytics
    topic_analytics: List[TopicAnalyticsItem] = []
    strongest_topic = None
    weakest_topic = None
    highest_topic_rating = -1.0
    lowest_topic_rating = 999.0

    for item in CORE_TOPICS:
        t_id = item["topic_id"]
        t_prog = next((t for t in topics if t.topic_id == t_id), None)
        t_quizzes = [q for q in quiz_attempts if q.topic_id == t_id]
        t_avg_score = (
            round(sum(q.score for q in t_quizzes) / len(t_quizzes), 1) if t_quizzes else 0.0
        )
        t_best_score = max([q.score for q in t_quizzes], default=0.0)
        t_diff = t_quizzes[0].difficulty if t_quizzes else "medium"
        last_act = t_quizzes[0].created_at if t_quizzes else (t_prog.updated_at if t_prog else None)

        completion = t_prog.completion_percentage if t_prog else 0
        lesson_done = t_prog.lesson_completed if t_prog else False

        # Topic composite score for strongest / weakest identification
        composite_score = (completion * 0.4) + (t_best_score * 0.6)
        if composite_score > highest_topic_rating and (completion > 0 or t_quizzes):
            highest_topic_rating = composite_score
            strongest_topic = item["title"]

        if composite_score < lowest_topic_rating:
            lowest_topic_rating = composite_score
            weakest_topic = item["title"]

        topic_analytics.append(
            TopicAnalyticsItem(
                topic_id=t_id,
                title=item["title"],
                completion_percentage=completion,
                lesson_completed=lesson_done,
                quizzes_attempted=len(t_quizzes),
                best_quiz_score=t_best_score,
                average_quiz_score=t_avg_score,
                current_difficulty=t_diff,
                last_activity=last_act,
            )
        )

    # 5. Daily Activity Trends (Past 7 days)
    daily_trends: List[DailyActivityItem] = []
    all_activities = db.query(LearningActivity).order_by(desc(LearningActivity.timestamp)).all()

    for i in range(6, -1, -1):
        target_date = now - timedelta(days=i)
        date_str = target_date.strftime("%Y-%m-%d")
        day_name = target_date.strftime("%a")

        day_seconds = sum(s.duration_seconds for s in all_sessions if s.session_date == date_str)
        day_acts = sum(1 for a in all_activities if a.timestamp.strftime("%Y-%m-%d") == date_str)

        daily_trends.append(
            DailyActivityItem(
                date=date_str,
                day_name=day_name,
                duration_minutes=round(day_seconds / 60),
                activities_count=day_acts,
            )
        )

    # 6. Rule-based Recommendations
    recommendations: List[RecommendationItem] = []

    # Check for low quiz scores
    for ta in topic_analytics:
        if ta.quizzes_attempted > 0 and ta.best_quiz_score < 70:
            recommendations.append(
                RecommendationItem(
                    id=f"rec-theory-{ta.topic_id}",
                    topic_id=ta.topic_id,
                    type="review_theory",
                    title=f"Review {ta.title} Theory",
                    reason=f"Your best quiz score is {ta.best_quiz_score}%. Reviewing core concepts and dry-runs will solidify your understanding.",
                    action_label="Review Lesson",
                    action_path=f"/learn/{ta.topic_id}",
                    priority="high",
                )
            )

    # Check for unstarted or incomplete topics
    for ta in topic_analytics:
        if ta.completion_percentage == 0:
            recommendations.append(
                RecommendationItem(
                    id=f"rec-start-{ta.topic_id}",
                    topic_id=ta.topic_id,
                    type="start_topic",
                    title=f"Start Learning {ta.title}",
                    reason="This core topic has not been started yet. Begin with fundamental concepts.",
                    action_label="Start Topic",
                    action_path=f"/learn/{ta.topic_id}",
                    priority="medium",
                )
            )
        elif not ta.lesson_completed:
            recommendations.append(
                RecommendationItem(
                    id=f"rec-lesson-{ta.topic_id}",
                    topic_id=ta.topic_id,
                    type="start_topic",
                    title=f"Complete {ta.title} Lesson",
                    reason="Finish reading the working principles and dry-runs to unlock full mastery.",
                    action_label="Continue Lesson",
                    action_path=f"/learn/{ta.topic_id}",
                    priority="medium",
                )
            )
        elif ta.quizzes_attempted == 0:
            recommendations.append(
                RecommendationItem(
                    id=f"rec-quiz-{ta.topic_id}",
                    topic_id=ta.topic_id,
                    type="take_quiz",
                    title=f"Test Knowledge: {ta.title}",
                    reason="You finished the lesson! Take your first quiz to validate your retention.",
                    action_label="Take Quiz",
                    action_path=f"/learn/{ta.topic_id}",
                    priority="high",
                )
            )
        elif ta.best_quiz_score >= 85 and ta.current_difficulty != "hard":
            recommendations.append(
                RecommendationItem(
                    id=f"rec-hard-{ta.topic_id}",
                    topic_id=ta.topic_id,
                    type="try_harder",
                    title=f"Challenge: {ta.title} (Hard)",
                    reason=f"Outstanding score of {ta.best_quiz_score}%! Attempt the Hard quiz tier to test deep edge cases.",
                    action_label="Try Hard Quiz",
                    action_path=f"/learn/{ta.topic_id}",
                    priority="low",
                )
            )

    # Always suggest interactive simulator if topic completed
    for ta in topic_analytics:
        if ta.completion_percentage >= 50:
            recommendations.append(
                RecommendationItem(
                    id=f"rec-sim-{ta.topic_id}",
                    topic_id=ta.topic_id,
                    type="launch_simulation",
                    title=f"Visualize in Workspace: {ta.title}",
                    reason="Experiment with custom inputs and step through live execution in the interactive simulator.",
                    action_label="Open Simulator",
                    action_path=f"/workspace/{ta.topic_id}",
                    priority="low",
                )
            )

    # Sort recommendations by priority (high > medium > low) and limit to top 5
    priority_order = {"high": 0, "medium": 1, "low": 2}
    recommendations.sort(key=lambda r: priority_order.get(r.priority, 3))
    recommendations = recommendations[:5]

    return AnalyticsSummaryResponse(
        total_topics=total_topics,
        topics_completed=topics_completed,
        topics_in_progress=topics_in_progress,
        topics_not_started=topics_not_started,
        total_quizzes_attempted=total_quizzes,
        average_quiz_score=avg_quiz_score,
        highest_quiz_score=highest_quiz_score,
        overall_completion_percentage=overall_completion,
        total_learning_time_seconds=total_time_seconds,
        daily_learning_time_seconds=daily_time_seconds,
        weekly_learning_time_seconds=weekly_time_seconds,
        average_session_duration_seconds=avg_session_duration,
        strongest_topic=strongest_topic,
        weakest_topic=weakest_topic,
        topic_analytics=topic_analytics,
        daily_activity_trends=daily_trends,
        recent_activities=all_activities[:15],
        recent_quizzes=quiz_attempts[:15],
        recommendations=recommendations,
    )


# ---------------------------------------------------------------------------
# Quiz History Endpoints
# ---------------------------------------------------------------------------
@router.get("/quizzes", response_model=List[QuizAttemptResponse])
def get_quiz_history(
    topic_id: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(QuizAttempt)
    if topic_id:
        query = query.filter(QuizAttempt.topic_id == topic_id)
    return query.order_by(desc(QuizAttempt.created_at)).limit(limit).all()


@router.post("/quizzes", response_model=QuizAttemptResponse)
def record_quiz_attempt(payload: QuizAttemptCreate, db: Session = Depends(get_db)):
    ensure_topics_initialized(db)

    # Determine topic title if omitted
    topic_title = payload.topic_title
    if not topic_title:
        matched = next((item["title"] for item in CORE_TOPICS if item["topic_id"] == payload.topic_id), payload.topic_id)
        topic_title = matched

    # 1. Insert Quiz Attempt Record
    attempt = QuizAttempt(
        topic_id=payload.topic_id,
        topic_title=topic_title,
        difficulty=payload.difficulty,
        score=payload.score,
        total_questions=payload.total_questions,
        correct_answers=payload.correct_answers,
        incorrect_answers=payload.incorrect_answers,
        completed=payload.completed,
    )
    db.add(attempt)

    # 2. Update TopicProgress
    prog = db.query(TopicProgress).filter(TopicProgress.topic_id == payload.topic_id).first()
    if prog:
        prog.is_opened = True
        prog.quizzes_attempted += 1
        prog.last_quiz_score = payload.score
        if payload.score > prog.best_quiz_score:
            prog.best_quiz_score = payload.score

        lesson_contrib = 50 if prog.lesson_completed else 20
        quiz_contrib = 50 if prog.best_quiz_score >= 70 else round(prog.best_quiz_score * 0.5)
        prog.completion_percentage = min(100, lesson_contrib + quiz_contrib)
        prog.updated_at = datetime.utcnow()

    # 3. Log Learning Activity
    activity = LearningActivity(
        event_type="quiz_completed",
        topic_id=payload.topic_id,
        title=f"Completed {topic_title} Quiz",
        description=f"Scored {round(payload.score)}% ({payload.correct_answers}/{payload.total_questions} correct) on {payload.difficulty.capitalize()} tier.",
    )
    db.add(activity)

    db.commit()
    db.refresh(attempt)
    return attempt


# ---------------------------------------------------------------------------
# Activity History Endpoints
# ---------------------------------------------------------------------------
@router.get("/activities", response_model=List[LearningActivityResponse])
def get_activity_history(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    return (
        db.query(LearningActivity)
        .order_by(desc(LearningActivity.timestamp))
        .limit(limit)
        .all()
    )


@router.post("/activities", response_model=LearningActivityResponse)
def log_learning_activity(payload: LearningActivityCreate, db: Session = Depends(get_db)):
    # Prevent duplicate identical activities within 5 seconds
    cutoff = datetime.utcnow() - timedelta(seconds=5)
    recent_dup = (
        db.query(LearningActivity)
        .filter(
            LearningActivity.event_type == payload.event_type,
            LearningActivity.topic_id == payload.topic_id,
            LearningActivity.timestamp >= cutoff,
        )
        .first()
    )
    if recent_dup:
        return recent_dup

    activity = LearningActivity(
        event_type=payload.event_type,
        topic_id=payload.topic_id,
        title=payload.title,
        description=payload.description,
    )
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return activity


# ---------------------------------------------------------------------------
# Learning Session (Time Tracking) Endpoints
# ---------------------------------------------------------------------------
@router.get("/sessions", response_model=List[LearningSessionResponse])
def get_learning_sessions(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    return (
        db.query(LearningSession)
        .order_by(desc(LearningSession.created_at))
        .limit(limit)
        .all()
    )


@router.post("/sessions", response_model=LearningSessionResponse)
def record_learning_session(payload: LearningSessionCreate, db: Session = Depends(get_db)):
    session_date = payload.session_date or datetime.utcnow().strftime("%Y-%m-%d")

    session_rec = LearningSession(
        topic_id=payload.topic_id,
        duration_seconds=payload.duration_seconds,
        session_date=session_date,
    )
    db.add(session_rec)

    # If significant session (> 90 seconds), record activity event
    if payload.duration_seconds >= 90:
        mins = round(payload.duration_seconds / 60)
        topic_label = ""
        if payload.topic_id:
            matched = next((item["title"] for item in CORE_TOPICS if item["topic_id"] == payload.topic_id), payload.topic_id)
            topic_label = f" on {matched}"

        activity = LearningActivity(
            event_type="learning_session_completed",
            topic_id=payload.topic_id,
            title=f"Active Learning Session{topic_label}",
            description=f"Completed {mins} minutes of active learning.",
        )
        db.add(activity)

    db.commit()
    db.refresh(session_rec)
    return session_rec


# ---------------------------------------------------------------------------
# Reset Analytics Endpoint (for testing and fresh start)
# ---------------------------------------------------------------------------
@router.post("/reset")
def reset_all_analytics(db: Session = Depends(get_db)):
    db.query(QuizAttempt).delete()
    db.query(LearningActivity).delete()
    db.query(LearningSession).delete()
    db.commit()
    return {"message": "All analytics, quizzes, activities, and sessions successfully reset."}
