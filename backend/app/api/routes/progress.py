from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.progress import TopicProgress
from app.schemas.progress import (
    TopicProgressResponse,
    LessonCompletionRequest,
    QuizAttemptRequest,
    OverallProgressSummary,
)

router = APIRouter(prefix="/progress", tags=["Learning Progress"])

CORE_TOPICS = [
    ("bubble-sort", "Bubble Sort"),
    ("selection-sort", "Selection Sort"),
    ("binary-search", "Binary Search"),
    ("stack-operations", "Stack (LIFO)"),
    ("queue-operations", "Queue (FIFO)"),
    ("fcfs-scheduling", "FCFS CPU Scheduling"),
]


def ensure_all_topics_exist(db: Session):
    for topic_id, title in CORE_TOPICS:
        existing = db.query(TopicProgress).filter(TopicProgress.topic_id == topic_id).first()
        if not existing:
            new_topic = TopicProgress(
                topic_id=topic_id,
                title=title,
                is_opened=False,
                lesson_completed=False,
                quizzes_attempted=0,
                best_quiz_score=0.0,
                last_quiz_score=0.0,
                completion_percentage=0,
            )
            db.add(new_topic)
    db.commit()


@router.get("", response_model=OverallProgressSummary)
def get_progress(db: Session = Depends(get_db)):
    """Retrieve full learning progress for all six topics and overall stats."""
    ensure_all_topics_exist(db)
    topics = db.query(TopicProgress).all()

    topics_opened = sum(1 for t in topics if t.is_opened)
    lessons_completed = sum(1 for t in topics if t.lesson_completed)
    quizzes_attempted = sum(t.quizzes_attempted for t in topics)
    scored_quizzes = [t.best_quiz_score for t in topics if t.quizzes_attempted > 0]
    avg_score = round(sum(scored_quizzes) / len(scored_quizzes), 1) if scored_quizzes else 0.0

    # Calculate overall completion percentage: 50% for lesson, 50% for scoring >= 70% on quiz
    overall_pct = (
        round(sum(t.completion_percentage for t in topics) / (len(CORE_TOPICS) * 100) * 100)
        if topics
        else 0
    )

    return OverallProgressSummary(
        total_topics=len(CORE_TOPICS),
        topics_opened=topics_opened,
        lessons_completed=lessons_completed,
        quizzes_attempted=quizzes_attempted,
        average_quiz_score=avg_score,
        overall_completion_percentage=overall_pct,
        topics=[TopicProgressResponse.from_orm(t) for t in topics],
    )


@router.post("/topic/{topic_id}/open", response_model=TopicProgressResponse)
def open_topic(topic_id: str, db: Session = Depends(get_db)):
    """Record that a student has opened/visited a topic."""
    ensure_all_topics_exist(db)
    topic = db.query(TopicProgress).filter(TopicProgress.topic_id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    topic.is_opened = True
    if topic.completion_percentage == 0:
        topic.completion_percentage = 20  # initial visit progress
    db.commit()
    db.refresh(topic)
    return TopicProgressResponse.from_orm(topic)


@router.post("/lesson", response_model=TopicProgressResponse)
def complete_lesson(req: LessonCompletionRequest, db: Session = Depends(get_db)):
    """Mark a theory lesson as completed."""
    ensure_all_topics_exist(db)
    topic = db.query(TopicProgress).filter(TopicProgress.topic_id == req.topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    topic.is_opened = True
    topic.lesson_completed = True
    if req.title:
        topic.title = req.title

    # Update completion percentage
    base_progress = 50  # 50% for reading the lesson
    quiz_contrib = 50 if topic.best_quiz_score >= 70 else int(topic.best_quiz_score * 0.5)
    topic.completion_percentage = min(100, base_progress + quiz_contrib)

    db.commit()
    db.refresh(topic)
    return TopicProgressResponse.from_orm(topic)


@router.post("/quiz", response_model=TopicProgressResponse)
def record_quiz_attempt(req: QuizAttemptRequest, db: Session = Depends(get_db)):
    """Record a completed quiz attempt with score."""
    ensure_all_topics_exist(db)
    topic = db.query(TopicProgress).filter(TopicProgress.topic_id == req.topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")

    topic.is_opened = True
    topic.quizzes_attempted += 1
    topic.last_quiz_score = req.score
    if req.score > topic.best_quiz_score:
        topic.best_quiz_score = req.score

    # Re-evaluate completion percentage
    lesson_contrib = 50 if topic.lesson_completed else 20
    quiz_contrib = 50 if topic.best_quiz_score >= 70 else int(topic.best_quiz_score * 0.5)
    topic.completion_percentage = min(100, lesson_contrib + quiz_contrib)

    db.commit()
    db.refresh(topic)
    return TopicProgressResponse.from_orm(topic)


@router.post("/reset", status_code=status.HTTP_200_OK)
def reset_progress(db: Session = Depends(get_db)):
    """Reset all progress back to zero for testing/retakes."""
    db.query(TopicProgress).delete()
    ensure_all_topics_exist(db)
    return {"message": "All learning progress has been reset successfully."}

