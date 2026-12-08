"""
Unit tests for Learning Progress routes and models.
"""
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal, init_db
from app.models.progress import TopicProgress
from app.api.routes.progress import (
    ensure_all_topics_exist,
    get_progress,
    open_topic,
    complete_lesson,
    record_quiz_attempt,
    reset_progress,
)
from app.schemas.progress import LessonCompletionRequest, QuizAttemptRequest


def run_progress_tests():
    init_db()
    db = SessionLocal()
    try:
        # 1. Reset progress
        reset_progress(db)

        # 2. Get progress summary
        summary = get_progress(db)
        assert summary.total_topics == 10, f"Expected 10 topics, got {summary.total_topics}"
        assert len(summary.topics) == 10, f"Expected 10 topics in list, got {len(summary.topics)}"
        assert summary.overall_completion_percentage == 0
        print("  ✓ get_progress returns all 10 initialized topics")

        # 3. Open topic
        opened = open_topic("bubble-sort", db)
        assert opened.topic_id == "bubble-sort"
        assert opened.is_opened is True
        assert opened.completion_percentage == 20
        print("  ✓ open_topic records initial visit")

        # 4. Complete lesson
        lesson_resp = complete_lesson(LessonCompletionRequest(topic_id="bubble-sort", title="Bubble Sort"), db)
        assert lesson_resp.lesson_completed is True
        assert lesson_resp.completion_percentage == 50
        print("  ✓ complete_lesson awards 50% completion")

        # 5. Record quiz attempt
        quiz_resp = record_quiz_attempt(
            QuizAttemptRequest(topic_id="bubble-sort", score=90.0, total_questions=10, correct_answers=9, difficulty="medium"),
            db,
        )
        assert quiz_resp.quizzes_attempted == 1
        assert quiz_resp.best_quiz_score == 90.0
        assert quiz_resp.completion_percentage == 100
        print("  ✓ record_quiz_attempt calculates score and hits 100% mastery")

        # 6. Overall summary reflects updates
        summary_after = get_progress(db)
        assert summary_after.topics_opened >= 1
        assert summary_after.lessons_completed == 1
        assert summary_after.quizzes_attempted == 1
        assert summary_after.average_quiz_score == 90.0
        print("  ✓ Overall progress aggregation calculates metrics accurately")

    finally:
        db.close()


if __name__ == "__main__":
    print("Running Progress API tests...")
    run_progress_tests()
    print("test_progress.py: All tests passed!")
