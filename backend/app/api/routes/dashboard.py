from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.catalogue import AVAILABLE_SIMULATIONS, SUBJECTS
from app.core.constants import CORE_TOPICS
from app.db.session import get_db
from app.models.analytics import LearningActivity, LearningSession, QuizAttempt
from app.models.progress import TopicProgress
from app.models.user import User
from app.services.learning import calculate_topic_completion
from app.schemas.dashboard import (
    ContinueLearningItem,
    DashboardSummaryResponse,
    RecentActivityItem,
)

router = APIRouter(prefix="/dashboard", tags=["Student Dashboard"])


@router.get("/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic_rows = (
        db.query(TopicProgress)
        .filter(TopicProgress.user_id == current_user.id)
        .all()
    )
    progress_by_topic = {topic.topic_id: topic for topic in topic_rows}
    best_scores_by_topic = dict(
        db.query(QuizAttempt.topic_id, func.max(QuizAttempt.score))
        .filter(QuizAttempt.user_id == current_user.id)
        .group_by(QuizAttempt.topic_id)
        .all()
    )
    completion_by_topic: dict[str, int] = {}
    for item in CORE_TOPICS:
        progress = progress_by_topic.get(item["topic_id"])
        stored_best_score = (
            (progress.best_quiz_score or 0.0) if progress else 0.0
        )
        best_score = max(
            best_scores_by_topic.get(item["topic_id"], 0.0) or 0.0,
            stored_best_score,
        )
        completion_by_topic[item["topic_id"]] = calculate_topic_completion(
            is_opened=progress.is_opened if progress else False,
            lesson_completed=progress.lesson_completed if progress else False,
            best_quiz_score=best_score,
        )
    topic_count = len(CORE_TOPICS)
    overall_progress_percentage = (
        round(
            sum(
                completion_by_topic[item["topic_id"]]
                for item in CORE_TOPICS
            )
            / topic_count
        )
        if topic_count
        else 0
    )

    quiz_count, correct_answers, total_questions = (
        db.query(
            func.count(QuizAttempt.id),
            func.coalesce(func.sum(QuizAttempt.correct_answers), 0),
            func.coalesce(func.sum(QuizAttempt.total_questions), 0),
        )
        .filter(QuizAttempt.user_id == current_user.id)
        .one()
    )
    accuracy = (
        round(100 * correct_answers / total_questions, 1)
        if total_questions
        else 0.0
    )

    simulation_by_identifier = {
        identifier: simulation
        for simulation in AVAILABLE_SIMULATIONS
        for identifier in (simulation["id"], simulation["slug"])
    }
    completed_resource_ids = (
        db.query(LearningActivity.topic_id)
        .filter(
            LearningActivity.user_id == current_user.id,
            LearningActivity.event_type == "simulation_completed",
            LearningActivity.topic_id.in_(simulation_by_identifier),
        )
        .distinct()
        .all()
    )
    completed_simulation_ids = {
        simulation_by_identifier[resource_id].get("id")
        for (resource_id,) in completed_resource_ids
    }
    completed_state_rows = (
        db.query(TopicProgress.topic_id)
        .filter(
            TopicProgress.user_id == current_user.id,
            TopicProgress.simulation_completed.is_(True),
            TopicProgress.topic_id.in_(simulation_by_identifier),
        )
        .all()
    )
    completed_simulation_ids.update(
        simulation_by_identifier[topic_id].get("id")
        for (topic_id,) in completed_state_rows
    )
    completed_simulations = len(completed_simulation_ids)

    total_learning_time = (
        db.query(func.coalesce(func.sum(LearningSession.duration_seconds), 0))
        .filter(LearningSession.user_id == current_user.id)
        .scalar()
        or 0
    )
    total_sessions = (
        db.query(func.count(LearningSession.id))
        .filter(LearningSession.user_id == current_user.id)
        .scalar()
        or 0
    )

    recent_rows = (
        db.query(LearningActivity)
        .filter(LearningActivity.user_id == current_user.id)
        .order_by(LearningActivity.timestamp.desc(), LearningActivity.id.desc())
        .limit(10)
        .all()
    )
    recent_activities = [
        RecentActivityItem(
            id=activity.id,
            event_type=activity.event_type,
            topic_id=activity.topic_id,
            title=activity.title,
            description=activity.description,
            timestamp=activity.timestamp,
        )
        for activity in recent_rows
    ]

    subject_by_id = {item["id"]: item for item in SUBJECTS}
    topic_by_identifier = {
        item["topic_id"]: item
        for item in CORE_TOPICS
    }
    access_rows = (
        db.query(LearningActivity)
        .filter(
            LearningActivity.user_id == current_user.id,
            LearningActivity.topic_id.isnot(None),
            LearningActivity.event_type.in_(
                (
                    "topic_opened",
                    "simulation_opened",
                    "lesson_completed",
                )
            ),
        )
        .order_by(LearningActivity.timestamp.desc(), LearningActivity.id.desc())
        .limit(50)
        .all()
    )
    continue_by_resource: dict[str, ContinueLearningItem] = {}

    def add_continue_learning(item: ContinueLearningItem) -> None:
        existing = continue_by_resource.get(item.resource_id)
        if existing is None or item.last_accessed >= existing.last_accessed:
            continue_by_resource[item.resource_id] = item

    state_rows = (
        db.query(TopicProgress)
        .filter(
            TopicProgress.user_id == current_user.id,
            TopicProgress.topic_id.in_(simulation_by_identifier),
            TopicProgress.simulation_completed.is_(False),
            TopicProgress.simulation_updated_at.isnot(None),
        )
        .order_by(
            TopicProgress.simulation_updated_at.desc(),
            TopicProgress.updated_at.desc(),
        )
        .limit(5)
        .all()
    )
    for topic in state_rows:
        simulation = simulation_by_identifier.get(topic.topic_id)
        if simulation is None:
            continue
        canonical_id = simulation["id"]
        if canonical_id in completed_simulation_ids:
            continue
        current_step = topic.simulation_current_step or 0
        total_steps = topic.simulation_total_steps or 0
        if topic.simulation_completed:
            progress_percentage = 100
        elif total_steps > 0:
            progress_percentage = min(
                99,
                round((current_step + 1) * 100 / total_steps),
            )
        else:
            progress_percentage = completion_by_topic.get(
                topic.topic_id,
                topic.completion_percentage or 0,
            )
        subject_id = simulation["subjectId"]
        subject = subject_by_id.get(subject_id, {})
        add_continue_learning(
            ContinueLearningItem(
                resource_id=canonical_id,
                title=simulation["title"],
                subject_id=subject_id,
                subject_name=subject.get("name", ""),
                last_accessed=topic.simulation_updated_at,
                progress_percentage=progress_percentage,
                navigation_path=f"/simulations/{simulation['slug']}",
                resource_type="simulation",
                current_step=current_step,
                total_steps=total_steps,
                completed=False,
            )
        )

    session_rows = (
        db.query(LearningSession)
        .filter(
            LearningSession.user_id == current_user.id,
            LearningSession.topic_id.in_(simulation_by_identifier),
        )
        .order_by(LearningSession.created_at.desc(), LearningSession.id.desc())
        .limit(25)
        .all()
    )
    for session in session_rows:
        simulation = simulation_by_identifier.get(session.topic_id)
        if simulation is None:
            continue
        canonical_id = simulation["id"]
        topic_progress = (
            progress_by_topic.get(canonical_id)
            or progress_by_topic.get(session.topic_id)
        )
        if canonical_id in completed_simulation_ids or (
            topic_progress and topic_progress.simulation_completed
        ):
            continue
        subject_id = simulation["subjectId"]
        subject = subject_by_id.get(subject_id, {})
        current_step = topic_progress.simulation_current_step if topic_progress else 0
        total_steps = topic_progress.simulation_total_steps if topic_progress else 0
        progress_percentage = (
            min(99, round((current_step + 1) * 100 / total_steps))
            if total_steps
            else completion_by_topic.get(
                topic_progress.topic_id,
                topic_progress.completion_percentage or 0,
            ) if topic_progress else 0
        )
        add_continue_learning(
            ContinueLearningItem(
                resource_id=canonical_id,
                title=simulation["title"],
                subject_id=subject_id,
                subject_name=subject.get("name", ""),
                last_accessed=session.created_at,
                progress_percentage=progress_percentage,
                navigation_path=f"/simulations/{simulation['slug']}",
                resource_type="simulation",
                current_step=current_step,
                total_steps=total_steps,
                completed=False,
            )
        )
    for activity in access_rows:
        resource_id = activity.topic_id
        if activity.event_type == "simulation_opened":
            simulation = simulation_by_identifier.get(resource_id)
            if simulation is None:
                continue
            canonical_id = simulation["id"]
            topic_progress = (
                progress_by_topic.get(canonical_id)
                or progress_by_topic.get(resource_id)
            )
            if canonical_id in completed_simulation_ids or (
                topic_progress and topic_progress.simulation_completed
            ):
                continue
            subject_id = simulation["subjectId"]
            title = simulation["title"]
            navigation_path = f"/simulations/{simulation['slug']}"
            resource_type = "simulation"
        else:
            topic = topic_by_identifier.get(resource_id)
            if topic is None:
                continue
            canonical_id = topic["topic_id"]
            topic_progress = progress_by_topic.get(canonical_id)
            if completion_by_topic.get(canonical_id, 0) >= 100:
                continue
            subject_id = ""
            title = topic["title"]
            navigation_path = f"/learn/{canonical_id}"
            resource_type = "topic"
        subject = subject_by_id.get(subject_id, {})
        current_step = (
            topic_progress.simulation_current_step or 0
            if resource_type == "simulation" and topic_progress
            else 0
        )
        total_steps = (
            topic_progress.simulation_total_steps or 0
            if resource_type == "simulation" and topic_progress
            else 0
        )
        if resource_type == "simulation" and total_steps:
            progress_percentage = min(
                99,
                round((current_step + 1) * 100 / total_steps),
            )
        else:
            progress_percentage = (
                completion_by_topic.get(canonical_id, 0)
                if resource_type == "topic"
                else 0
            )
        add_continue_learning(
            ContinueLearningItem(
                resource_id=canonical_id,
                title=title,
                subject_id=subject_id,
                subject_name=subject.get("name", ""),
                last_accessed=activity.timestamp,
                progress_percentage=progress_percentage,
                navigation_path=navigation_path,
                resource_type=resource_type,
                current_step=current_step,
                total_steps=total_steps,
            )
        )
    continue_learning = sorted(
        continue_by_resource.values(),
        key=lambda item: item.last_accessed,
        reverse=True,
    )[:5]

    return DashboardSummaryResponse(
        user_name=current_user.full_name or "Learner",
        subjects_available=len(SUBJECTS),
        simulations_completed=completed_simulations,
        total_simulations=len(AVAILABLE_SIMULATIONS),
        learning_progress_percentage=overall_progress_percentage,
        quiz_accuracy_percentage=accuracy,
        total_quizzes_attempted=quiz_count,
        total_learning_time_seconds=total_learning_time,
        total_learning_sessions=total_sessions,
        recent_activities=recent_activities,
        continue_learning=continue_learning,
    )
