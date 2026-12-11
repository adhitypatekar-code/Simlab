from datetime import datetime, timezone, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.core.auth import get_current_user
from app.db.session import get_db
from app.models.progress import TopicProgress
from app.models.analytics import QuizAttempt, LearningActivity, LearningSession
from app.core.constants import CORE_TOPICS
from app.models.user import User
from app.services.learning import (
    calculate_topic_completion,
    get_or_create_topic_progress,
    record_quiz_submission,
)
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


def utc_now():
    return datetime.now(timezone.utc)


# ---------------------------------------------------------------------------
# GET /analytics/summary
# ---------------------------------------------------------------------------
@router.get("/summary", response_model=AnalyticsSummaryResponse)
def get_analytics_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    # 1. Topic Progress Records
    topics = (
        db.query(TopicProgress)
        .filter(TopicProgress.user_id == current_user.id)
        .all()
    )
    progress_by_topic = {topic.topic_id: topic for topic in topics}
    total_topics = len(CORE_TOPICS)

    # 2. Quiz Attempts
    quiz_attempts = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.user_id == current_user.id)
        .order_by(desc(QuizAttempt.created_at))
        .all()
    )
    best_scores_by_topic: dict[str, float] = {}
    for attempt in quiz_attempts:
        best_scores_by_topic[attempt.topic_id] = max(
            best_scores_by_topic.get(attempt.topic_id, 0.0),
            attempt.score,
        )
    completion_by_topic: dict[str, int] = {}
    for item in CORE_TOPICS:
        progress = progress_by_topic.get(item["topic_id"])
        stored_best_score = (
            (progress.best_quiz_score or 0.0) if progress else 0.0
        )
        best_score = max(
            best_scores_by_topic.get(item["topic_id"], 0.0),
            stored_best_score,
        )
        completion_by_topic[item["topic_id"]] = calculate_topic_completion(
            is_opened=progress.is_opened if progress else False,
            lesson_completed=progress.lesson_completed if progress else False,
            best_quiz_score=best_score,
        )
    topics_completed = sum(
        1 for percentage in completion_by_topic.values() if percentage >= 100
    )
    topics_in_progress = sum(
        1 for percentage in completion_by_topic.values() if 0 < percentage < 100
    )
    topics_not_started = total_topics - topics_completed - topics_in_progress
    overall_completion = (
        round(sum(completion_by_topic.values()) / total_topics)
        if total_topics > 0
        else 0
    )
    total_quizzes = len(quiz_attempts)
    avg_quiz_score = (
        round(sum(q.score for q in quiz_attempts) / total_quizzes, 1) if total_quizzes > 0 else 0.0
    )
    highest_quiz_score = (
        round(max(q.score for q in quiz_attempts), 1) if total_quizzes > 0 else 0.0
    )

    # 3. Learning Sessions (Optimized SQL Time Tracking Aggregations)
    now = utc_now()
    today_str = now.strftime("%Y-%m-%d")
    seven_days_ago = now - timedelta(days=7)

    session_query = db.query(LearningSession).filter(
        LearningSession.user_id == current_user.id
    )
    total_time_seconds = session_query.with_entities(
        func.coalesce(func.sum(LearningSession.duration_seconds), 0)
    ).scalar() or 0
    daily_time_seconds = db.query(func.coalesce(func.sum(LearningSession.duration_seconds), 0)).filter(
        LearningSession.user_id == current_user.id,
        LearningSession.session_date == today_str
    ).scalar() or 0
    weekly_time_seconds = db.query(func.coalesce(func.sum(LearningSession.duration_seconds), 0)).filter(
        LearningSession.user_id == current_user.id,
        LearningSession.created_at >= seven_days_ago
    ).scalar() or 0
    sessions_count = session_query.with_entities(func.count(LearningSession.id)).scalar() or 0
    avg_session_duration = round(total_time_seconds / sessions_count) if sessions_count > 0 else 0

    # 4. Topic-wise Performance Analytics
    topic_analytics: List[TopicAnalyticsItem] = []
    strongest_topic = None
    weakest_topic = None
    highest_topic_rating = -1.0
    lowest_topic_rating = 999.0
    strong_topics: List[str] = []
    focus_areas: List[str] = []
    has_learning_evidence = bool(
        quiz_attempts
        or any(
            topic.is_opened
            or topic.lesson_completed
            or topic.completion_percentage > 0
            for topic in topics
        )
    )
    insufficient_data = total_quizzes == 0 and not has_learning_evidence

    for item in CORE_TOPICS:
        t_id = item["topic_id"]
        t_prog = progress_by_topic.get(t_id)
        t_quizzes = [q for q in quiz_attempts if q.topic_id == t_id]
        t_avg_score = (
            round(sum(q.score for q in t_quizzes) / len(t_quizzes), 1) if t_quizzes else 0.0
        )
        stored_best_score = (
            (t_prog.best_quiz_score or 0.0) if t_prog else 0.0
        )
        t_best_score = max(
            max((q.score for q in t_quizzes), default=0.0),
            stored_best_score,
        )
        t_diff = t_quizzes[0].difficulty if t_quizzes else "medium"
        last_act = t_quizzes[0].created_at if t_quizzes else (t_prog.updated_at if t_prog else None)

        completion = completion_by_topic[t_id]
        lesson_done = t_prog.lesson_completed if t_prog else False

        # Topic composite score for strongest / weakest identification
        composite_score = (completion * 0.4) + (t_best_score * 0.6)
        if composite_score > highest_topic_rating and (
            t_quizzes
            or completion >= 100
        ):
            highest_topic_rating = composite_score
            strongest_topic = item["title"]
        if t_quizzes and t_best_score >= 85:
            strong_topics.append(item["title"])
        if t_quizzes and t_best_score < 70:
            focus_areas.append(item["title"])
        elif t_quizzes and t_avg_score < 70:
            focus_areas.append(item["title"])

        if composite_score < lowest_topic_rating and (
            t_quizzes
            or completion >= 100
            or completion > 0
        ):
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
    all_activities = (
        db.query(LearningActivity)
        .filter(LearningActivity.user_id == current_user.id)
        .order_by(desc(LearningActivity.timestamp))
        .all()
    )

    for i in range(6, -1, -1):
        target_date = now - timedelta(days=i)
        date_str = target_date.strftime("%Y-%m-%d")
        day_name = target_date.strftime("%a")

        day_seconds = db.query(func.coalesce(func.sum(LearningSession.duration_seconds), 0)).filter(
            LearningSession.user_id == current_user.id,
            LearningSession.session_date == date_str
        ).scalar() or 0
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

    if insufficient_data:
        recommendations = []
    else:
        # Check low quiz scores first: these are direct focus-area evidence.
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

        # Incomplete or unattempted topics are recommendations only when the
        # student already has learning evidence elsewhere.
        for ta in topic_analytics:
            if ta.completion_percentage == 0:
                recommendations.append(
                    RecommendationItem(
                        id=f"rec-start-{ta.topic_id}",
                        topic_id=ta.topic_id,
                        type="start_topic",
                        title=f"Start Learning {ta.title}",
                        reason="This topic has not been started. Begin with the lesson and then attempt a concept quiz.",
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
                        reason="Finish the lesson before attempting the next assessment.",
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
                        reason="You finished the lesson. Take a quiz to establish your comprehension score.",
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
                        reason=f"Strong quiz evidence ({ta.best_quiz_score}%) is available. Try the hard tier to validate mastery.",
                        action_label="Try Hard Quiz",
                        action_path=f"/learn/{ta.topic_id}",
                        priority="low",
                    )
                )

        for ta in topic_analytics:
            if ta.completion_percentage >= 50:
                recommendations.append(
                    RecommendationItem(
                        id=f"rec-sim-{ta.topic_id}",
                        topic_id=ta.topic_id,
                        type="launch_simulation",
                        title=f"Visualize in Workspace: {ta.title}",
                        reason="Use the simulator to reinforce this topic with live state changes.",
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
        strong_topics=strong_topics,
        focus_areas=focus_areas,
        insufficient_data=insufficient_data,
        insufficient_data_message=(
            "Not enough learning data yet. Start a topic and complete a few assessments to receive personalized recommendations."
            if insufficient_data
            else None
        ),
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
    current_user: User = Depends(get_current_user),
):
    query = db.query(QuizAttempt).filter(QuizAttempt.user_id == current_user.id)
    if topic_id:
        query = query.filter(QuizAttempt.topic_id == topic_id)
    return query.order_by(desc(QuizAttempt.created_at)).limit(limit).all()


@router.post("/quizzes", response_model=QuizAttemptResponse)
def record_quiz_attempt(
    payload: QuizAttemptCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempt, _ = record_quiz_submission(db, current_user, payload)
    return attempt


# ---------------------------------------------------------------------------
# Activity History Endpoints
# ---------------------------------------------------------------------------
@router.get("/activities", response_model=List[LearningActivityResponse])
def get_activity_history(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(LearningActivity)
        .filter(LearningActivity.user_id == current_user.id)
        .order_by(desc(LearningActivity.timestamp))
        .limit(limit)
        .all()
    )


@router.post("/activities", response_model=LearningActivityResponse)
def log_learning_activity(
    payload: LearningActivityCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Prevent duplicate identical activities within 5 seconds
    cutoff = utc_now() - timedelta(seconds=5)
    recent_dup = (
        db.query(LearningActivity)
        .filter(
            LearningActivity.event_type == payload.event_type,
            LearningActivity.user_id == current_user.id,
            LearningActivity.topic_id == payload.topic_id,
            LearningActivity.timestamp >= cutoff,
        )
        .first()
    )
    if recent_dup:
        return recent_dup

    activity = LearningActivity(
        user_id=current_user.id,
        event_type=payload.event_type,
        topic_id=payload.topic_id,
        title=payload.title,
        description=payload.description,
    )
    if payload.event_type in {
        "topic_opened",
        "simulation_opened",
        "lesson_completed",
        "simulation_completed",
    } and payload.topic_id:
        topic = get_or_create_topic_progress(
            db,
            current_user,
            payload.topic_id,
        )
        topic.is_opened = True
        if payload.event_type == "lesson_completed":
            topic.lesson_completed = True
        elif payload.event_type == "simulation_completed":
            topic.simulation_completed = True
        topic.completion_percentage = calculate_topic_completion(
            is_opened=topic.is_opened,
            lesson_completed=topic.lesson_completed,
            best_quiz_score=topic.best_quiz_score or 0.0,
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
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(LearningSession)
        .filter(LearningSession.user_id == current_user.id)
        .order_by(desc(LearningSession.created_at))
        .limit(limit)
        .all()
    )


@router.post("/sessions", response_model=LearningSessionResponse)
def record_learning_session(
    payload: LearningSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    session_date = payload.session_date or utc_now().strftime("%Y-%m-%d")

    session_rec = LearningSession(
        user_id=current_user.id,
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
            user_id=current_user.id,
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
def reset_all_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(QuizAttempt).filter(QuizAttempt.user_id == current_user.id).delete(
        synchronize_session=False
    )
    db.query(LearningActivity).filter(
        LearningActivity.user_id == current_user.id
    ).delete(synchronize_session=False)
    db.query(LearningSession).filter(
        LearningSession.user_id == current_user.id
    ).delete(synchronize_session=False)
    db.query(TopicProgress).filter(TopicProgress.user_id == current_user.id).delete(
        synchronize_session=False
    )
    db.commit()
    return {"message": "Your learning analytics and progress have been reset."}
