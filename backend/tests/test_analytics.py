"""
Unit tests for SimuLab M6 Learning Analytics and Progress Tracking.
"""
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal, init_db
from app.api.routes.analytics import (
    get_analytics_summary,
    record_quiz_attempt,
    get_quiz_history,
    record_learning_session,
    get_learning_sessions,
    log_learning_activity,
    get_activity_history,
    reset_all_analytics,
)
from app.api.routes.progress import reset_progress
from app.schemas.analytics import (
    QuizAttemptCreate,
    LearningSessionCreate,
    LearningActivityCreate,
)


def run_analytics_tests():
    print("Running Analytics API tests...")
    init_db()
    db = SessionLocal()
    try:
        # Reset state
        reset_all_analytics(db)
        reset_progress(db)

        # 1. Test Summary Initial State
        summary = get_analytics_summary(db)
        assert summary.total_topics == 10, f"Expected 10 topics, got {summary.total_topics}"
        assert summary.topics_not_started == 10
        assert summary.topics_completed == 0
        assert summary.total_quizzes_attempted == 0
        assert summary.total_learning_time_seconds == 0
        assert len(summary.topic_analytics) == 10
        assert len(summary.daily_activity_trends) == 7
        assert len(summary.recommendations) > 0
        print("  ✓ Analytics summary returns valid initial state")

        # 2. Record Multiple Quiz Attempts
        attempt1 = record_quiz_attempt(
            QuizAttemptCreate(
                topic_id="bubble-sort",
                topic_title="Bubble Sort",
                difficulty="easy",
                score=60.0,
                total_questions=5,
                correct_answers=3,
                incorrect_answers=2,
            ),
            db,
        )
        assert attempt1.score == 60.0
        assert attempt1.id is not None

        attempt2 = record_quiz_attempt(
            QuizAttemptCreate(
                topic_id="bubble-sort",
                topic_title="Bubble Sort",
                difficulty="medium",
                score=100.0,
                total_questions=5,
                correct_answers=5,
                incorrect_answers=0,
            ),
            db,
        )
        assert attempt2.score == 100.0

        # Retrieve quiz history (newest first)
        history = get_quiz_history(topic_id="bubble-sort", limit=10, db=db)
        assert len(history) == 2, f"Expected 2 attempts, got {len(history)}"
        assert history[0].score == 100.0, "Latest attempt should be first"
        assert history[1].score == 60.0, "Previous attempt must not be overwritten"
        print("  ✓ Multiple quiz attempts preserved chronologically without overwriting")

        # 3. Learning Session Time Tracking
        session = record_learning_session(
            LearningSessionCreate(
                topic_id="binary-search",
                duration_seconds=300,
            ),
            db,
        )
        assert session.duration_seconds == 300
        assert session.id is not None

        sessions = get_learning_sessions(limit=10, db=db)
        assert len(sessions) >= 1

        summary2 = get_analytics_summary(db)
        assert summary2.total_learning_time_seconds == 300
        assert summary2.daily_learning_time_seconds == 300
        assert summary2.weekly_learning_time_seconds == 300
        assert summary2.average_session_duration_seconds == 300
        print("  ✓ Active learning sessions aggregate total, daily, and weekly times")

        # 4. Duplicate Activity Event Prevention
        act1 = log_learning_activity(
            LearningActivityCreate(
                event_type="topic_opened",
                topic_id="stack-operations",
                title="Opened Stack Topic",
                description="Navigated to Stack theory",
            ),
            db,
        )
        act2 = log_learning_activity(
            LearningActivityCreate(
                event_type="topic_opened",
                topic_id="stack-operations",
                title="Opened Stack Topic",
                description="Navigated to Stack theory",
            ),
            db,
        )
        assert act1.id == act2.id, "Immediate duplicate activity should be deduplicated"
        print("  ✓ Duplicate event prevention works reliably")

        # 5. Rule-Based Recommendations Logic
        # Record a low score on Queue
        record_quiz_attempt(
            QuizAttemptCreate(
                topic_id="queue-operations",
                topic_title="Queue (FIFO)",
                difficulty="medium",
                score=40.0,
                total_questions=5,
                correct_answers=2,
                incorrect_answers=3,
            ),
            db,
        )
        summary3 = get_analytics_summary(db)
        recs = summary3.recommendations
        queue_rec = next((r for r in recs if r.topic_id == "queue-operations" and r.type == "review_theory"), None)
        assert queue_rec is not None, "Low score should generate a 'review_theory' recommendation"
        assert queue_rec.priority == "high"
        print("  ✓ Recommendation engine dynamically highlights weak topics")

        print("test_analytics.py: All tests passed!")
    finally:
        db.close()


if __name__ == "__main__":
    run_analytics_tests()
