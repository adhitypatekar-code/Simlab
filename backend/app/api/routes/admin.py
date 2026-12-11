from collections import defaultdict
from datetime import date, datetime, time, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.core.auth import get_current_admin
from app.core.catalogue import AVAILABLE_SIMULATIONS
from app.core.constants import CORE_TOPICS
from app.db.session import get_db
from app.models.analytics import LearningActivity, LearningSession, QuizAttempt
from app.models.progress import TopicProgress
from app.models.user import User
from app.schemas.admin import (
    AdminActivityRecord,
    AdminAnalyticsResponse,
    AdminLearningSessionRecord,
    AdminOverviewResponse,
    AdminQuizRecord,
    AdminRecentActivity,
    AdminSessionResponse,
    AdminSessionUser,
    AdminSimulationTrend,
    AdminSimulationUsage,
    AdminSimulationsResponse,
    AdminStudentDetail,
    AdminStudentListItem,
    AdminStudentPage,
    AdminTopicAnalytics,
    AdminTopicProgress,
    AdminTopicUsage,
    AdminTrendPoint,
)
from app.services.learning import calculate_topic_completion

router = APIRouter(prefix="/admin", tags=["Administration"])
_MAX_PERIOD_DAYS = 365
_MAX_PAGE_SIZE = 100


def _period(
    start_date: date | None,
    end_date: date | None,
) -> tuple[date, date, datetime, datetime]:
    today = datetime.now(timezone.utc).date()
    period_end = end_date or today
    period_start = start_date or period_end - timedelta(days=29)
    if period_start > period_end:
        raise HTTPException(
            status_code=422,
            detail="start_date must be on or before end_date.",
        )
    if (period_end - period_start).days >= _MAX_PERIOD_DAYS:
        raise HTTPException(
            status_code=422,
            detail=f"Date range cannot exceed {_MAX_PERIOD_DAYS} days.",
        )
    start_at = datetime.combine(period_start, time.min)
    end_before = datetime.combine(period_end + timedelta(days=1), time.min)
    return period_start, period_end, start_at, end_before


def _student_records(db: Session, model):
    return (
        db.query(model)
        .join(User, model.user_id == User.id)
        .filter(User.role == "student", model.user_id.isnot(None))
    )


def _count_in_period(
    db: Session,
    model,
    timestamp_column,
    start_at: datetime,
    end_before: datetime,
) -> int:
    return (
        _student_records(db, model)
        .filter(
            timestamp_column >= start_at,
            timestamp_column < end_before,
        )
        .with_entities(func.count(model.id))
        .scalar()
        or 0
    )


def _as_date(value) -> date:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    return date.fromisoformat(str(value))


def _date_series(
    start: date,
    end: date,
    counts: dict[date, int],
) -> list[AdminTrendPoint]:
    result = []
    current = start
    while current <= end:
        result.append(AdminTrendPoint(date=current, count=counts.get(current, 0)))
        current += timedelta(days=1)
    return result


def _registration_counts(
    db: Session,
    start_at: datetime,
    end_before: datetime,
) -> dict[date, int]:
    rows = (
        db.query(func.date(User.created_at), func.count(User.id))
        .filter(
            User.role == "student",
            User.created_at >= start_at,
            User.created_at < end_before,
        )
        .group_by(func.date(User.created_at))
        .all()
    )
    return {_as_date(day): count for day, count in rows}


def _daily_active_users(
    db: Session,
    start_at: datetime,
    end_before: datetime,
) -> dict[date, int]:
    daily_users: dict[date, set[int]] = defaultdict(set)
    for model, timestamp_column in (
        (LearningActivity, LearningActivity.timestamp),
        (LearningSession, LearningSession.created_at),
        (QuizAttempt, QuizAttempt.created_at),
    ):
        rows = (
            db.query(func.date(timestamp_column), model.user_id)
            .join(User, model.user_id == User.id)
            .filter(
                User.role == "student",
                model.user_id.isnot(None),
                timestamp_column >= start_at,
                timestamp_column < end_before,
            )
            .distinct()
            .all()
        )
        for day, user_id in rows:
            daily_users[_as_date(day)].add(user_id)
    return {day: len(user_ids) for day, user_ids in daily_users.items()}


def _daily_activity_counts(
    db: Session,
    start_at: datetime,
    end_before: datetime,
) -> dict[date, int]:
    rows = (
        _student_records(db, LearningActivity)
        .filter(
            LearningActivity.timestamp >= start_at,
            LearningActivity.timestamp < end_before,
        )
        .with_entities(
            func.date(LearningActivity.timestamp),
            func.count(LearningActivity.id),
        )
        .group_by(func.date(LearningActivity.timestamp))
        .all()
    )
    return {_as_date(day): count for day, count in rows}


def _catalogue_maps():
    by_identifier = {
        identifier: simulation
        for simulation in AVAILABLE_SIMULATIONS
        for identifier in (simulation["id"], simulation["slug"])
    }
    by_topic = {item["topic_id"]: item["title"] for item in CORE_TOPICS}
    return by_identifier, by_topic


def _simulation_usage(
    db: Session,
    start_at: datetime,
    end_before: datetime,
) -> dict[str, dict]:
    by_identifier, _ = _catalogue_maps()
    usage = {
        simulation["id"]: {
            "simulation_id": simulation["id"],
            "title": simulation["title"],
            "subject_id": simulation["subjectId"],
            "launches": 0,
            "completions": 0,
            "students": set(),
            "learning_sessions": 0,
            "active_seconds": 0,
        }
        for simulation in AVAILABLE_SIMULATIONS
    }

    activity_groups = (
        ("simulation_opened", "launches"),
        ("simulation_completed", "completions"),
    )
    for event_type, count_key in activity_groups:
        rows = (
            _student_records(db, LearningActivity)
            .filter(
                LearningActivity.event_type == event_type,
                LearningActivity.topic_id.in_(by_identifier),
                LearningActivity.timestamp >= start_at,
                LearningActivity.timestamp < end_before,
            )
            .with_entities(
                LearningActivity.topic_id,
                func.count(LearningActivity.id),
            )
            .group_by(LearningActivity.topic_id)
            .all()
        )
        for topic_id, count in rows:
            canonical_id = by_identifier[topic_id]["id"]
            usage[canonical_id][count_key] += count

    launch_users = (
        _student_records(db, LearningActivity)
        .filter(
            LearningActivity.event_type.in_(("simulation_opened", "simulation_completed")),
            LearningActivity.topic_id.in_(by_identifier),
            LearningActivity.timestamp >= start_at,
            LearningActivity.timestamp < end_before,
        )
        .with_entities(LearningActivity.topic_id, LearningActivity.user_id)
        .distinct()
        .all()
    )
    for topic_id, user_id in launch_users:
        usage[by_identifier[topic_id]["id"]]["students"].add(user_id)

    session_groups = (
        _student_records(db, LearningSession)
        .filter(
            LearningSession.topic_id.in_(by_identifier),
            LearningSession.created_at >= start_at,
            LearningSession.created_at < end_before,
        )
        .with_entities(
            LearningSession.topic_id,
            func.count(LearningSession.id),
            func.sum(LearningSession.duration_seconds),
        )
        .group_by(LearningSession.topic_id)
        .all()
    )
    for topic_id, count, active_seconds in session_groups:
        canonical_id = by_identifier[topic_id]["id"]
        usage[canonical_id]["learning_sessions"] += count
        usage[canonical_id]["active_seconds"] += active_seconds or 0

    session_users = (
        _student_records(db, LearningSession)
        .filter(
            LearningSession.topic_id.in_(by_identifier),
            LearningSession.created_at >= start_at,
            LearningSession.created_at < end_before,
        )
        .with_entities(LearningSession.topic_id, LearningSession.user_id)
        .distinct()
        .all()
    )
    for topic_id, user_id in session_users:
        usage[by_identifier[topic_id]["id"]]["students"].add(user_id)

    return usage


def _simulation_trends(
    db: Session,
    start_at: datetime,
    end_before: datetime,
    period_start: date,
    period_end: date,
) -> list[AdminSimulationTrend]:
    by_identifier, _ = _catalogue_maps()
    launch_rows = (
        _student_records(db, LearningActivity)
        .filter(
            LearningActivity.event_type == "simulation_opened",
            LearningActivity.topic_id.in_(by_identifier),
            LearningActivity.timestamp >= start_at,
            LearningActivity.timestamp < end_before,
        )
        .with_entities(
            func.date(LearningActivity.timestamp),
            func.count(LearningActivity.id),
        )
        .group_by(func.date(LearningActivity.timestamp))
        .all()
    )
    session_rows = (
        _student_records(db, LearningSession)
        .filter(
            LearningSession.topic_id.in_(by_identifier),
            LearningSession.created_at >= start_at,
            LearningSession.created_at < end_before,
        )
        .with_entities(
            func.date(LearningSession.created_at),
            func.count(LearningSession.id),
        )
        .group_by(func.date(LearningSession.created_at))
        .all()
    )
    launches = {_as_date(day): count for day, count in launch_rows}
    sessions = {_as_date(day): count for day, count in session_rows}
    return [
        AdminSimulationTrend(
            date=point.date,
            launches=launches.get(point.date, 0),
            learning_sessions=sessions.get(point.date, 0),
        )
        for point in _date_series(period_start, period_end, {})
    ]


def _latest_timestamp(*values: datetime | None) -> datetime | None:
    present = [value for value in values if value is not None]
    if not present:
        return None

    def timestamp_key(value: datetime) -> float:
        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)
        return value.timestamp()

    return max(present, key=timestamp_key)


def _last_active_by_user(db: Session, user_ids: list[int]) -> dict[int, datetime | None]:
    if not user_ids:
        return {}
    timestamps: dict[int, list[datetime]] = defaultdict(list)
    for model, timestamp_column in (
        (LearningActivity, LearningActivity.timestamp),
        (LearningSession, LearningSession.created_at),
        (QuizAttempt, QuizAttempt.created_at),
    ):
        rows = (
            db.query(model.user_id, func.max(timestamp_column))
            .filter(model.user_id.in_(user_ids))
            .group_by(model.user_id)
            .all()
        )
        for user_id, latest in rows:
            if latest is not None:
                timestamps[user_id].append(latest)
    return {
        user_id: _latest_timestamp(*timestamps.get(user_id, []))
        for user_id in user_ids
    }


def _completion_by_user(db: Session, user_ids: list[int]) -> dict[int, int]:
    if not user_ids:
        return {}
    progress_by_user: dict[int, dict[str, TopicProgress]] = defaultdict(dict)
    for progress in (
        db.query(TopicProgress)
        .filter(TopicProgress.user_id.in_(user_ids))
        .all()
    ):
        progress_by_user[progress.user_id][progress.topic_id] = progress

    best_scores: dict[tuple[int, str], float] = {}
    for user_id, topic_id, best_score in (
        db.query(
            QuizAttempt.user_id,
            QuizAttempt.topic_id,
            func.max(QuizAttempt.score),
        )
        .filter(QuizAttempt.user_id.in_(user_ids))
        .group_by(QuizAttempt.user_id, QuizAttempt.topic_id)
        .all()
    ):
        best_scores[(user_id, topic_id)] = best_score or 0.0

    completion = {}
    for user_id in user_ids:
        percentages = []
        for item in CORE_TOPICS:
            topic_id = item["topic_id"]
            progress = progress_by_user[user_id].get(topic_id)
            stored_best = (progress.best_quiz_score or 0.0) if progress else 0.0
            best_score = max(best_scores.get((user_id, topic_id), 0.0), stored_best)
            percentages.append(
                calculate_topic_completion(
                    is_opened=progress.is_opened if progress else False,
                    lesson_completed=progress.lesson_completed if progress else False,
                    best_quiz_score=best_score,
                )
            )
        completion[user_id] = round(sum(percentages) / len(percentages)) if percentages else 0
    return completion


def _topic_completion_percentages(db: Session, user_ids: list[int]) -> dict[str, int]:
    result = {item["topic_id"]: 0 for item in CORE_TOPICS}
    if not user_ids:
        return result

    progress_by_user: dict[int, dict[str, TopicProgress]] = defaultdict(dict)
    for progress in (
        db.query(TopicProgress)
        .filter(TopicProgress.user_id.in_(user_ids))
        .all()
    ):
        progress_by_user[progress.user_id][progress.topic_id] = progress

    best_scores = {
        (user_id, topic_id): score or 0.0
        for user_id, topic_id, score in (
            db.query(
                QuizAttempt.user_id,
                QuizAttempt.topic_id,
                func.max(QuizAttempt.score),
            )
            .filter(QuizAttempt.user_id.in_(user_ids))
            .group_by(QuizAttempt.user_id, QuizAttempt.topic_id)
            .all()
        )
    }

    for item in CORE_TOPICS:
        topic_id = item["topic_id"]
        percentages = []
        for user_id in user_ids:
            progress = progress_by_user[user_id].get(topic_id)
            stored_best = (progress.best_quiz_score or 0.0) if progress else 0.0
            best_score = max(
                best_scores.get((user_id, topic_id), 0.0),
                stored_best,
            )
            percentages.append(
                calculate_topic_completion(
                    is_opened=progress.is_opened if progress else False,
                    lesson_completed=progress.lesson_completed if progress else False,
                    best_quiz_score=best_score,
                )
            )
        result[topic_id] = round(sum(percentages) / len(percentages))
    return result


@router.get("/session", response_model=AdminSessionResponse)
def get_admin_session(
    current_admin: User = Depends(get_current_admin),
):
    return AdminSessionResponse(
        user=AdminSessionUser(
            id=current_admin.id,
            email=current_admin.email,
            full_name=current_admin.full_name,
        )
    )


@router.get("/overview", response_model=AdminOverviewResponse)
def get_admin_overview(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    period_start, period_end, start_at, end_before = _period(start_date, end_date)
    total_students = (
        db.query(func.count(User.id))
        .filter(User.role == "student")
        .scalar()
        or 0
    )
    student_ids = [
        user_id
        for (user_id,) in db.query(User.id).filter(User.role == "student").all()
    ]
    completion_by_user = _completion_by_user(db, student_ids)
    overall_completion = (
        round(sum(completion_by_user.values()) / len(completion_by_user))
        if completion_by_user
        else 0
    )
    new_registrations = (
        db.query(func.count(User.id))
        .filter(
            User.role == "student",
            User.created_at >= start_at,
            User.created_at < end_before,
        )
        .scalar()
        or 0
    )
    active_user_ids = set()
    for model, timestamp_column in (
        (LearningActivity, LearningActivity.timestamp),
        (LearningSession, LearningSession.created_at),
        (QuizAttempt, QuizAttempt.created_at),
    ):
        active_user_ids.update(
            user_id
            for (user_id,) in (
                _student_records(db, model)
                .filter(
                    timestamp_column >= start_at,
                    timestamp_column < end_before,
                )
                .with_entities(model.user_id)
                .distinct()
                .all()
            )
        )
    usage = _simulation_usage(db, start_at, end_before)
    total_learning_time = (
        _student_records(db, LearningSession)
        .filter(
            LearningSession.created_at >= start_at,
            LearningSession.created_at < end_before,
        )
        .with_entities(func.coalesce(func.sum(LearningSession.duration_seconds), 0))
        .scalar()
        or 0
    )
    recent_rows = (
        db.query(LearningActivity, User.full_name)
        .join(User, LearningActivity.user_id == User.id)
        .filter(
            User.role == "student",
            LearningActivity.timestamp >= start_at,
            LearningActivity.timestamp < end_before,
        )
        .order_by(LearningActivity.timestamp.desc(), LearningActivity.id.desc())
        .limit(10)
        .all()
    )
    return AdminOverviewResponse(
        period_start=period_start,
        period_end=period_end,
        total_students=total_students,
        new_registrations=new_registrations,
        active_students=len(active_user_ids),
        inactive_students=max(0, total_students - len(active_user_ids)),
        total_topics=len(CORE_TOPICS),
        overall_completion_percentage=overall_completion,
        total_learning_time_seconds=total_learning_time,
        total_learning_sessions=_count_in_period(
            db, LearningSession, LearningSession.created_at, start_at, end_before
        ),
        total_quiz_attempts=_count_in_period(
            db, QuizAttempt, QuizAttempt.created_at, start_at, end_before
        ),
        total_simulation_launches=sum(item["launches"] for item in usage.values()),
        recent_activities=[
            AdminRecentActivity(
                id=activity.id,
                student_id=activity.user_id,
                student_name=full_name,
                event_type=activity.event_type,
                topic_id=activity.topic_id,
                title=activity.title,
                timestamp=activity.timestamp,
            )
            for activity, full_name in recent_rows
        ],
    )


def _topic_analytics(
    db: Session,
    start_at: datetime,
    end_before: datetime,
) -> list[AdminTopicAnalytics]:
    topic_ids = [item["topic_id"] for item in CORE_TOPICS]
    student_ids = [
        user_id
        for (user_id,) in db.query(User.id).filter(User.role == "student").all()
    ]
    completion = _topic_completion_percentages(db, student_ids)

    activity_counts = dict(
        _student_records(db, LearningActivity)
        .filter(
            LearningActivity.topic_id.in_(topic_ids),
            LearningActivity.timestamp >= start_at,
            LearningActivity.timestamp < end_before,
        )
        .with_entities(
            LearningActivity.topic_id,
            func.count(LearningActivity.id),
        )
        .group_by(LearningActivity.topic_id)
        .all()
    )
    session_rows = (
        _student_records(db, LearningSession)
        .filter(
            LearningSession.topic_id.in_(topic_ids),
            LearningSession.created_at >= start_at,
            LearningSession.created_at < end_before,
        )
        .with_entities(
            LearningSession.topic_id,
            func.count(LearningSession.id),
            func.coalesce(func.sum(LearningSession.duration_seconds), 0),
        )
        .group_by(LearningSession.topic_id)
        .all()
    )
    sessions = {
        topic_id: (count, duration or 0)
        for topic_id, count, duration in session_rows
    }
    quiz_rows = (
        _student_records(db, QuizAttempt)
        .filter(
            QuizAttempt.topic_id.in_(topic_ids),
            QuizAttempt.created_at >= start_at,
            QuizAttempt.created_at < end_before,
        )
        .with_entities(
            QuizAttempt.topic_id,
            func.count(QuizAttempt.id),
            func.avg(QuizAttempt.score),
        )
        .group_by(QuizAttempt.topic_id)
        .all()
    )
    quizzes = {
        topic_id: (count, average)
        for topic_id, count, average in quiz_rows
    }

    students_by_topic: dict[str, set[int]] = defaultdict(set)
    for model, timestamp_column in (
        (LearningActivity, LearningActivity.timestamp),
        (LearningSession, LearningSession.created_at),
        (QuizAttempt, QuizAttempt.created_at),
    ):
        rows = (
            _student_records(db, model)
            .filter(
                model.topic_id.in_(topic_ids),
                timestamp_column >= start_at,
                timestamp_column < end_before,
            )
            .with_entities(model.topic_id, model.user_id)
            .distinct()
            .all()
        )
        for topic_id, user_id in rows:
            students_by_topic[topic_id].add(user_id)

    return [
        AdminTopicAnalytics(
            topic_id=item["topic_id"],
            title=item["title"],
            students=len(students_by_topic[item["topic_id"]]),
            activity_count=activity_counts.get(item["topic_id"], 0),
            learning_sessions=sessions.get(item["topic_id"], (0, 0))[0],
            learning_time_seconds=sessions.get(item["topic_id"], (0, 0))[1],
            completion_percentage=completion[item["topic_id"]],
            quiz_attempts=quizzes.get(item["topic_id"], (0, None))[0],
            average_quiz_score=(
                round(quizzes[item["topic_id"]][1], 1)
                if quizzes.get(item["topic_id"], (0, None))[1] is not None
                else None
            ),
        )
        for item in CORE_TOPICS
    ]


@router.get("/analytics", response_model=AdminAnalyticsResponse)
def get_admin_analytics(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    period_start, period_end, start_at, end_before = _period(start_date, end_date)
    registration_counts = _registration_counts(db, start_at, end_before)
    active_counts = _daily_active_users(db, start_at, end_before)
    activity_counts = _daily_activity_counts(db, start_at, end_before)
    usage = _simulation_usage(db, start_at, end_before)
    most_used = sorted(
        (
            AdminTopicUsage(
                topic_id=entry["simulation_id"],
                title=entry["title"],
                attempts=entry["launches"],
                students=len(entry["students"]),
            )
            for entry in usage.values()
            if entry["launches"] > 0
        ),
        key=lambda item: (-item.attempts, item.title),
    )[:5]

    _, titles = _catalogue_maps()
    quiz_rows = (
        _student_records(db, QuizAttempt)
        .filter(
            QuizAttempt.created_at >= start_at,
            QuizAttempt.created_at < end_before,
        )
        .with_entities(
            QuizAttempt.topic_id,
            func.count(QuizAttempt.id),
            func.count(func.distinct(QuizAttempt.user_id)),
        )
        .group_by(QuizAttempt.topic_id)
        .all()
    )
    most_attempted = sorted(
        (
            AdminTopicUsage(
                topic_id=topic_id,
                title=titles.get(topic_id, topic_id),
                attempts=count,
                students=student_count,
            )
            for topic_id, count, student_count in quiz_rows
        ),
        key=lambda item: (-item.attempts, item.title),
    )[:5]
    return AdminAnalyticsResponse(
        period_start=period_start,
        period_end=period_end,
        registrations=_date_series(period_start, period_end, registration_counts),
        daily_active_students=_date_series(period_start, period_end, active_counts),
        learning_activities=_date_series(period_start, period_end, activity_counts),
        most_used_simulations=most_used,
        most_attempted_quizzes=most_attempted,
        topics=_topic_analytics(db, start_at, end_before),
    )


@router.get("/users", response_model=AdminStudentPage)
def list_admin_students(
    search: str | None = Query(default=None, max_length=200),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=_MAX_PAGE_SIZE),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    query = db.query(User).filter(User.role == "student")
    cleaned_search = search.strip() if search else ""
    if cleaned_search:
        pattern = f"%{cleaned_search}%"
        query = query.filter(
            or_(
                User.email.ilike(pattern),
                func.coalesce(User.full_name, "").ilike(pattern),
            )
        )
    total = query.count()
    students = (
        query.order_by(User.created_at.desc(), User.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    user_ids = [student.id for student in students]
    if not user_ids:
        return AdminStudentPage(items=[], total=total, page=page, page_size=page_size)

    def counts_by_user(model) -> dict[int, int]:
        return dict(
            db.query(model.user_id, func.count(model.id))
            .filter(model.user_id.in_(user_ids))
            .group_by(model.user_id)
            .all()
        )

    activity_counts = counts_by_user(LearningActivity)
    session_counts = counts_by_user(LearningSession)
    quiz_counts = counts_by_user(QuizAttempt)
    last_active = _last_active_by_user(db, user_ids)
    completions = _completion_by_user(db, user_ids)
    return AdminStudentPage(
        total=total,
        page=page,
        page_size=page_size,
        items=[
            AdminStudentListItem(
                id=student.id,
                full_name=student.full_name,
                email=student.email,
                registered_at=student.created_at,
                last_active_at=last_active.get(student.id),
                learning_activity_count=activity_counts.get(student.id, 0),
                learning_session_count=session_counts.get(student.id, 0),
                quiz_attempt_count=quiz_counts.get(student.id, 0),
                overall_completion_percentage=completions.get(student.id, 0),
            )
            for student in students
        ],
    )


@router.get("/users/{user_id}", response_model=AdminStudentDetail)
def get_admin_student(
    user_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    student = (
        db.query(User)
        .filter(User.id == user_id, User.role == "student")
        .one_or_none()
    )
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found.")

    activities = (
        db.query(LearningActivity)
        .filter(LearningActivity.user_id == student.id)
        .order_by(LearningActivity.timestamp.desc(), LearningActivity.id.desc())
        .limit(50)
        .all()
    )
    quizzes = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.user_id == student.id)
        .order_by(QuizAttempt.created_at.desc(), QuizAttempt.id.desc())
        .limit(50)
        .all()
    )
    sessions = (
        db.query(LearningSession)
        .filter(LearningSession.user_id == student.id)
        .order_by(LearningSession.created_at.desc(), LearningSession.id.desc())
        .limit(50)
        .all()
    )
    progress_rows = (
        db.query(TopicProgress)
        .filter(TopicProgress.user_id == student.id)
        .all()
    )
    progress_by_topic = {item.topic_id: item for item in progress_rows}
    quiz_stats = (
        db.query(
            QuizAttempt.topic_id,
            func.count(QuizAttempt.id),
            func.max(QuizAttempt.score),
            func.avg(QuizAttempt.score),
        )
        .filter(QuizAttempt.user_id == student.id)
        .group_by(QuizAttempt.topic_id)
        .all()
    )
    quiz_stats_by_topic = {
        topic_id: (attempts, best_score or 0.0, average_score or 0.0)
        for topic_id, attempts, best_score, average_score in quiz_stats
    }
    topic_progress = []
    strong_topics = []
    weak_topics = []
    overall_scores = []
    for item in CORE_TOPICS:
        topic_id = item["topic_id"]
        progress = progress_by_topic.get(topic_id)
        attempts, attempt_best, average_score = quiz_stats_by_topic.get(
            topic_id, (0, 0.0, 0.0)
        )
        best_score = max(
            attempt_best,
            (progress.best_quiz_score or 0.0) if progress else 0.0,
        )
        completion = calculate_topic_completion(
            is_opened=progress.is_opened if progress else False,
            lesson_completed=progress.lesson_completed if progress else False,
            best_quiz_score=best_score,
        )
        overall_scores.append(completion)
        if attempts and best_score >= 85:
            strong_topics.append(item["title"])
        if attempts and best_score < 70:
            weak_topics.append(item["title"])
        topic_progress.append(
            AdminTopicProgress(
                topic_id=topic_id,
                title=progress.title if progress and progress.title else item["title"],
                is_opened=progress.is_opened if progress else False,
                lesson_completed=progress.lesson_completed if progress else False,
                quizzes_attempted=attempts,
                best_quiz_score=best_score,
                average_quiz_score=round(average_score, 1),
                completion_percentage=completion,
            )
        )

    last_active = _latest_timestamp(
        max((item.timestamp for item in activities), default=None),
        max((item.created_at for item in quizzes), default=None),
        max((item.created_at for item in sessions), default=None),
    )
    simulation_activities = [
        item
        for item in activities
        if item.event_type in ("simulation_opened", "simulation_completed")
    ]
    return AdminStudentDetail(
        id=student.id,
        full_name=student.full_name,
        email=student.email,
        registered_at=student.created_at,
        last_active_at=last_active,
        learning_activity_count=(
            db.query(func.count(LearningActivity.id))
            .filter(LearningActivity.user_id == student.id)
            .scalar()
            or 0
        ),
        learning_session_count=(
            db.query(func.count(LearningSession.id))
            .filter(LearningSession.user_id == student.id)
            .scalar()
            or 0
        ),
        quiz_attempt_count=(
            db.query(func.count(QuizAttempt.id))
            .filter(QuizAttempt.user_id == student.id)
            .scalar()
            or 0
        ),
        overall_completion_percentage=(
            round(sum(overall_scores) / len(overall_scores)) if overall_scores else 0
        ),
        topics=topic_progress,
        strong_topics=strong_topics,
        weak_topics=weak_topics,
        simulation_activities=[
            AdminActivityRecord.model_validate(item) for item in simulation_activities
        ],
        recent_activities=[
            AdminActivityRecord.model_validate(item) for item in activities
        ],
        quiz_attempts=[AdminQuizRecord.model_validate(item) for item in quizzes],
        learning_sessions=[
            AdminLearningSessionRecord.model_validate(item) for item in sessions
        ],
    )


@router.get("/simulations", response_model=AdminSimulationsResponse)
def get_admin_simulations(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_admin),
):
    period_start, period_end, start_at, end_before = _period(start_date, end_date)
    usage = _simulation_usage(db, start_at, end_before)
    simulations = [
        AdminSimulationUsage(
            simulation_id=entry["simulation_id"],
            title=entry["title"],
            subject_id=entry["subject_id"],
            launches=entry["launches"],
            completions=entry["completions"],
            students_used=len(entry["students"]),
            learning_sessions=entry["learning_sessions"],
            active_seconds=entry["active_seconds"],
        )
        for entry in usage.values()
    ]
    simulations.sort(key=lambda item: (-item.launches, item.title))
    return AdminSimulationsResponse(
        period_start=period_start,
        period_end=period_end,
        total_launches=sum(item.launches for item in simulations),
        total_learning_sessions=sum(item.learning_sessions for item in simulations),
        simulations=simulations,
        usage_trends=_simulation_trends(
            db,
            start_at,
            end_before,
            period_start,
            period_end,
        ),
    )
