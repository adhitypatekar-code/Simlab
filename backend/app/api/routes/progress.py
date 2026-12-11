from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime, timezone

from app.core.auth import get_current_user
from app.core.constants import CORE_TOPICS
from app.db.session import get_db
from app.models.progress import TopicProgress
from app.models.analytics import QuizAttempt
from app.models.user import User
from app.schemas.analytics import QuizAttemptCreate
from app.schemas.progress import (
    LessonCompletionRequest,
    OverallProgressSummary,
    QuizAttemptRequest,
    TopicProgressResponse,
    SimulationProgressResponse,
    SimulationProgressUpdate,
)
from app.services.learning import (
    calculate_topic_completion,
    get_or_create_topic_progress,
    record_quiz_submission,
)

router = APIRouter(prefix="/progress", tags=["Learning Progress"])


def _topic_response(item: dict, progress: TopicProgress | None) -> TopicProgressResponse:
    if progress is not None:
        return TopicProgressResponse.model_validate(progress)
    return TopicProgressResponse(topic_id=item["topic_id"], title=item["title"])


@router.get("", response_model=OverallProgressSummary)
def get_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topics = (
        db.query(TopicProgress)
        .filter(TopicProgress.user_id == current_user.id)
        .all()
    )
    progress_by_topic = {topic.topic_id: topic for topic in topics}
    quiz_attempts = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.user_id == current_user.id)
        .order_by(desc(QuizAttempt.created_at))
        .all()
    )
    topic_responses = []
    for item in CORE_TOPICS:
        progress = progress_by_topic.get(item["topic_id"])
        topic_quizzes = [
            attempt for attempt in quiz_attempts
            if attempt.topic_id == item["topic_id"]
        ]
        best_score = max(
            max((attempt.score for attempt in topic_quizzes), default=0.0),
            progress.best_quiz_score or 0.0 if progress else 0.0,
        )
        last_score = (
            topic_quizzes[0].score
            if topic_quizzes
            else (progress.last_quiz_score if progress else 0.0)
        )
        if progress:
            is_opened = progress.is_opened
            lesson_completed = progress.lesson_completed
        else:
            is_opened = False
            lesson_completed = False
        completion_percentage = calculate_topic_completion(
            is_opened=is_opened,
            lesson_completed=lesson_completed,
            best_quiz_score=best_score,
        )
        topic_responses.append(
            TopicProgressResponse(
                topic_id=item["topic_id"],
                title=progress.title if progress and progress.title else item["title"],
                is_opened=is_opened,
                lesson_completed=lesson_completed,
                quizzes_attempted=len(topic_quizzes),
                best_quiz_score=round(best_score, 1),
                last_quiz_score=round(last_score, 1),
                completion_percentage=completion_percentage,
                id=progress.id if progress else None,
                updated_at=progress.updated_at if progress else None,
            )
        )
    opened_count = sum(1 for topic in topic_responses if topic.is_opened)
    lesson_count = sum(1 for topic in topic_responses if topic.lesson_completed)
    quiz_count = sum(topic.quizzes_attempted for topic in topic_responses)
    average_score = (
        round(sum(attempt.score for attempt in quiz_attempts) / len(quiz_attempts), 1)
        if quiz_attempts
        else 0.0
    )
    overall_percentage = (
        round(
            sum(topic.completion_percentage for topic in topic_responses)
            / len(CORE_TOPICS)
        )
        if CORE_TOPICS
        else 0
    )

    return OverallProgressSummary(
        total_topics=len(CORE_TOPICS),
        topics_opened=opened_count,
        lessons_completed=lesson_count,
        quizzes_attempted=quiz_count,
        average_quiz_score=average_score,
        overall_completion_percentage=overall_percentage,
        topics=topic_responses,
    )


@router.post("/topic/{topic_id}/open", response_model=TopicProgressResponse)
def open_topic(
    topic_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic = get_or_create_topic_progress(db, current_user, topic_id)
    topic.is_opened = True
    topic.completion_percentage = calculate_topic_completion(
        is_opened=topic.is_opened,
        lesson_completed=topic.lesson_completed,
        best_quiz_score=topic.best_quiz_score or 0.0,
    )
    db.commit()
    db.refresh(topic)
    return TopicProgressResponse.model_validate(topic)


@router.post("/lesson", response_model=TopicProgressResponse)
def complete_lesson(
    req: LessonCompletionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic = get_or_create_topic_progress(db, current_user, req.topic_id)
    topic.is_opened = True
    topic.lesson_completed = True
    if req.title:
        topic.title = req.title

    topic.completion_percentage = calculate_topic_completion(
        is_opened=topic.is_opened,
        lesson_completed=topic.lesson_completed,
        best_quiz_score=topic.best_quiz_score or 0.0,
    )
    db.commit()
    db.refresh(topic)
    return TopicProgressResponse.model_validate(topic)


@router.post("/quiz", response_model=TopicProgressResponse)
def record_quiz_attempt(
    req: QuizAttemptRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if req.correct_answers > req.total_questions:
        raise HTTPException(
            status_code=422,
            detail="Correct answers cannot exceed the total number of questions.",
        )
    payload = QuizAttemptCreate(
        topic_id=req.topic_id,
        submission_id=req.submission_id,
        difficulty=req.difficulty,
        score=req.score,
        total_questions=req.total_questions,
        correct_answers=req.correct_answers,
        incorrect_answers=req.total_questions - req.correct_answers,
    )
    _, topic = record_quiz_submission(db, current_user, payload)
    return TopicProgressResponse.model_validate(topic)


@router.post("/reset", status_code=status.HTTP_200_OK)
def reset_progress(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    db.query(TopicProgress).filter(TopicProgress.user_id == current_user.id).delete(
        synchronize_session=False
    )
    db.commit()
    return {"message": "Your learning progress has been reset successfully."}


@router.get("/simulation/{simulation_id}", response_model=SimulationProgressResponse)
def get_simulation_progress(
    simulation_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic = (
        db.query(TopicProgress)
        .filter(
            TopicProgress.user_id == current_user.id,
            TopicProgress.topic_id == simulation_id,
        )
        .first()
    )
    if topic is None:
        return SimulationProgressResponse(
            simulation_id=simulation_id,
            current_step=0,
            total_steps=0,
            input_state=None,
            completed=False,
        )
    return SimulationProgressResponse(
        simulation_id=simulation_id,
        current_step=topic.simulation_current_step or 0,
        total_steps=topic.simulation_total_steps or 0,
        input_state=topic.simulation_input,
        completed=topic.simulation_completed or False,
        updated_at=topic.simulation_updated_at,
    )


@router.put("/simulation/{simulation_id}", response_model=SimulationProgressResponse)
def save_simulation_progress(
    simulation_id: str,
    payload: SimulationProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    topic = get_or_create_topic_progress(db, current_user, simulation_id)
    topic.is_opened = True
    topic.completion_percentage = calculate_topic_completion(
        is_opened=topic.is_opened,
        lesson_completed=topic.lesson_completed,
        best_quiz_score=topic.best_quiz_score or 0.0,
    )
    topic.simulation_completed = payload.completed
    topic.simulation_current_step = payload.current_step
    topic.simulation_total_steps = payload.total_steps
    topic.simulation_input = payload.input_state
    topic.simulation_updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(topic)
    return SimulationProgressResponse(
        simulation_id=simulation_id,
        current_step=topic.simulation_current_step or 0,
        total_steps=topic.simulation_total_steps or 0,
        input_state=topic.simulation_input,
        completed=topic.simulation_completed or False,
        updated_at=topic.simulation_updated_at,
    )
