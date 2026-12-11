from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.constants import CORE_TOPICS
from app.models.analytics import LearningActivity, QuizAttempt
from app.models.progress import TopicProgress
from app.models.user import User
from app.schemas.analytics import QuizAttemptCreate


def _topic_catalogue_item(topic_id: str) -> dict:
    item = next((topic for topic in CORE_TOPICS if topic["topic_id"] == topic_id), None)
    if item is None:
        raise HTTPException(status_code=404, detail="Topic not found")
    return item


def calculate_topic_completion(
    *,
    is_opened: bool,
    lesson_completed: bool,
    best_quiz_score: float,
) -> int:
    lesson_contribution = 50 if lesson_completed else (20 if is_opened else 0)
    quiz_contribution = (
        50 if best_quiz_score >= 70 else int(best_quiz_score * 0.5)
    )
    return min(100, lesson_contribution + quiz_contribution)


def get_or_create_topic_progress(
    db: Session,
    user: User,
    topic_id: str,
) -> TopicProgress:
    item = _topic_catalogue_item(topic_id)
    topic = (
        db.query(TopicProgress)
        .filter(
            TopicProgress.user_id == user.id,
            TopicProgress.topic_id == topic_id,
        )
        .with_for_update()
        .first()
    )
    if topic:
        return topic

    topic = TopicProgress(
        user_id=user.id,
        topic_id=topic_id,
        title=item["title"],
        is_opened=False,
        lesson_completed=False,
        quizzes_attempted=0,
        best_quiz_score=0.0,
        last_quiz_score=0.0,
        completion_percentage=0,
    )
    try:
        with db.begin_nested():
            db.add(topic)
            db.flush()
    except IntegrityError:
        topic = (
            db.query(TopicProgress)
            .filter(
                TopicProgress.user_id == user.id,
                TopicProgress.topic_id == topic_id,
            )
            .with_for_update()
            .one_or_none()
        )
        if topic is None:
            raise
    return topic


def record_quiz_submission(
    db: Session,
    user: User,
    payload: QuizAttemptCreate,
) -> tuple[QuizAttempt, TopicProgress]:
    _topic_catalogue_item(payload.topic_id)
    existing = (
        db.query(QuizAttempt)
        .filter(
            QuizAttempt.user_id == user.id,
            QuizAttempt.submission_id == payload.submission_id,
        )
        .one_or_none()
    )
    if existing:
        if (
            existing.topic_id != payload.topic_id
            or existing.score != payload.score
            or existing.total_questions != payload.total_questions
            or existing.correct_answers != payload.correct_answers
            or existing.incorrect_answers != payload.incorrect_answers
            or existing.difficulty != payload.difficulty
        ):
            raise HTTPException(
                status_code=409,
                detail="This submission ID has already been used for a different quiz result.",
            )
        topic = get_or_create_topic_progress(db, user, payload.topic_id)
        return existing, topic

    topic = get_or_create_topic_progress(db, user, payload.topic_id)
    topic.is_opened = True
    topic.quizzes_attempted = (topic.quizzes_attempted or 0) + 1
    topic.last_quiz_score = payload.score
    topic.best_quiz_score = max(topic.best_quiz_score or 0.0, payload.score)
    topic.completion_percentage = calculate_topic_completion(
        is_opened=topic.is_opened,
        lesson_completed=topic.lesson_completed,
        best_quiz_score=topic.best_quiz_score,
    )

    attempt = QuizAttempt(
        user_id=user.id,
        submission_id=payload.submission_id,
        topic_id=payload.topic_id,
        topic_title=payload.topic_title or topic.title,
        difficulty=payload.difficulty,
        score=payload.score,
        total_questions=payload.total_questions,
        correct_answers=payload.correct_answers,
        incorrect_answers=payload.incorrect_answers,
        completed=payload.completed,
    )
    db.add(attempt)
    db.add(
        LearningActivity(
            user_id=user.id,
            event_type="quiz_completed",
            topic_id=payload.topic_id,
            title=f"Completed quiz: {topic.title}",
            description=f"Scored {payload.score:g}% on a {payload.difficulty} quiz.",
        )
    )
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        duplicate = (
            db.query(QuizAttempt)
            .filter(
                QuizAttempt.user_id == user.id,
                QuizAttempt.submission_id == payload.submission_id,
            )
            .one_or_none()
        )
        if duplicate is None:
            raise
        if (
            duplicate.topic_id != payload.topic_id
            or duplicate.score != payload.score
            or duplicate.total_questions != payload.total_questions
            or duplicate.correct_answers != payload.correct_answers
            or duplicate.incorrect_answers != payload.incorrect_answers
            or duplicate.difficulty != payload.difficulty
        ):
            raise HTTPException(
                status_code=409,
                detail="This submission ID has already been used for a different quiz result.",
            )
        topic = (
            db.query(TopicProgress)
            .filter(
                TopicProgress.user_id == user.id,
                TopicProgress.topic_id == payload.topic_id,
            )
            .one()
        )
        return duplicate, topic

    db.refresh(attempt)
    db.refresh(topic)
    return attempt, topic
