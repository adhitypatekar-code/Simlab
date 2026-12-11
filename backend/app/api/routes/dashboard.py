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
    topic_count = len(CORE_TOPICS)
    overall_progress_percentage = (
        round(
            sum(
                progress_by_topic.get(item["topic_id"]).completion_percentage
                if progress_by_topic.get(item["topic_id"])
                else 0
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
    completed_simulations = len({
        simulation_by_identifier[resource_id].get("id")
        for (resource_id,) in completed_resource_ids
    })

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
            progress_percentage = topic.completion_percentage or 0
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
        topic_progress = progress_by_topic.get(canonical_id)
        if topic_progress and topic_progress.simulation_completed:
            continue
        subject_id = simulation["subjectId"]
        subject = subject_by_id.get(subject_id, {})
        current_step = topic_progress.simulation_current_step if topic_progress else 0
        total_steps = topic_progress.simulation_total_steps if topic_progress else 0
        progress_percentage = (
            min(99, round((current_step + 1) * 100 / total_steps))
            if total_steps
            else topic_progress.completion_percentage if topic_progress else 0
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
        simulation = simulation_by_identifier.get(resource_id)
        if simulation:
            canonical_id = simulation["id"]
            topic_progress = progress_by_topic.get(canonical_id)
            if topic_progress and topic_progress.simulation_completed:
                continue
            subject_id = simulation["subjectId"]
            title = simulation["title"]
            navigation_path = f"/simulations/{simulation['slug']}"
            resource_type = "simulation"
        else:
            canonical_id = resource_id
            topic_progress = progress_by_topic.get(canonical_id)
            if topic_progress and topic_progress.completion_percentage >= 100:
                continue
            subject_id = ""
            title = activity.title
            navigation_path = f"/learn/{canonical_id}"
            resource_type = "topic"
        subject = subject_by_id.get(subject_id, {})
        topic_progress = progress_by_topic.get(canonical_id)
        add_continue_learning(
            ContinueLearningItem(
                resource_id=canonical_id,
                title=title,
                subject_id=subject_id,
                subject_name=subject.get("name", ""),
                last_accessed=activity.timestamp,
                progress_percentage=(
                    topic_progress.completion_percentage if topic_progress else 0
                ),
                navigation_path=navigation_path,
                resource_type=resource_type,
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
