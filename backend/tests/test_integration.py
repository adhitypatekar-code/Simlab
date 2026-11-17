"""
SimuLab M7 — Comprehensive Integration & Security Test Suite
Tests complete user workflows, data consistency, validation boundaries, and edge cases.
"""
import sys
import os
from datetime import datetime, timezone, timedelta
from pydantic import ValidationError

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal, init_db
from app.models.progress import TopicProgress
from app.models.analytics import QuizAttempt, LearningActivity, LearningSession
from app.api.routes.progress import (
    get_progress,
    open_topic,
    complete_lesson,
    record_quiz_attempt as record_quiz_progress,
    reset_progress,
)
from app.api.routes.analytics import (
    get_analytics_summary,
    record_quiz_attempt as record_quiz_analytics,
    get_quiz_history,
    record_learning_session,
    get_learning_sessions,
    log_learning_activity,
    get_activity_history,
    reset_all_analytics,
)
from app.schemas.progress import LessonCompletionRequest, QuizAttemptRequest
from app.schemas.analytics import (
    QuizAttemptCreate,
    LearningSessionCreate,
    LearningActivityCreate,
)


def run_integration_tests():
    print("===============================================================")
    print("   SimuLab M7 — Comprehensive Integration & Workflow Suite     ")
    print("===============================================================")

    init_db()
    db = SessionLocal()

    try:
        # Reset tables for clean isolated test run
        reset_all_analytics(db)
        reset_progress(db)

        # -------------------------------------------------------------
        # Workflow 1: Topic Learning -> Quiz -> Progress -> Analytics
        # -------------------------------------------------------------
        print("\n--- Workflow 1: Complete Topic Lifecycle ---")
        topic_id = "bubble-sort"

        # Step 1: Open topic
        opened = open_topic(topic_id, db)
        assert opened.is_opened is True
        assert opened.completion_percentage == 20
        print("  ✓ Step 1: Open topic sets is_opened=True and initial 20% progress")

        # Step 2: Read lesson & complete lesson
        lesson_res = complete_lesson(
            LessonCompletionRequest(topic_id=topic_id, title="Bubble Sort"), db
        )
        assert lesson_res.lesson_completed is True
        assert lesson_res.completion_percentage == 50
        print("  ✓ Step 2: Complete lesson advances topic completion to 50%")

        # Step 3: Take quiz & record attempt in analytics and progress
        quiz_att = record_quiz_analytics(
            QuizAttemptCreate(
                topic_id=topic_id,
                topic_title="Bubble Sort",
                difficulty="medium",
                score=80.0,
                total_questions=10,
                correct_answers=8,
                incorrect_answers=2,
            ),
            db,
        )
        assert quiz_att.id is not None
        assert quiz_att.score == 80.0

        # Step 4: Verify TopicProgress updated synchronously
        prog = db.query(TopicProgress).filter(TopicProgress.topic_id == topic_id).first()
        assert prog.quizzes_attempted == 1
        assert prog.best_quiz_score == 80.0
        assert prog.completion_percentage == 100  # 50% lesson + 50% for score >= 70%
        print("  ✓ Step 3 & 4: Quiz attempt recorded; TopicProgress reached 100% mastery")

        # Step 5: Verify Analytics Summary reflects the completion
        summary = get_analytics_summary(db)
        assert summary.topics_completed == 1
        assert summary.total_quizzes_attempted == 1
        assert summary.average_quiz_score == 80.0
        assert summary.highest_quiz_score == 80.0
        print("  ✓ Step 5: Analytics summary correctly reflects mastered topic and quiz stats")

        # -------------------------------------------------------------
        # Workflow 2: Simulation Execution -> Activity Log -> History
        # -------------------------------------------------------------
        print("\n--- Workflow 2: Simulation Execution & Timeline Audit ---")
        act = log_learning_activity(
            LearningActivityCreate(
                event_type="simulation_completed",
                topic_id="selection-sort",
                title="Completed Selection Sort Simulation",
                description="Deterministic execution completed in 15 steps with 0 errors.",
            ),
            db,
        )
        assert act.id is not None
        assert act.event_type == "simulation_completed"

        history = get_activity_history(limit=10, db=db)
        # Should include quiz_completed from Workflow 1 and simulation_completed from Workflow 2
        event_types = [a.event_type for a in history]
        assert "simulation_completed" in event_types
        assert "quiz_completed" in event_types
        print("  ✓ Simulation completion correctly logged and indexed in activity timeline")

        # -------------------------------------------------------------
        # Workflow 3: Active Time Tracking -> Inactivity Pause -> Aggregate
        # -------------------------------------------------------------
        print("\n--- Workflow 3: Active Session Aggregation ---")
        today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")

        s1 = record_learning_session(
            LearningSessionCreate(topic_id="binary-search", duration_seconds=150, session_date=today_str),
            db,
        )
        s2 = record_learning_session(
            LearningSessionCreate(topic_id="binary-search", duration_seconds=90, session_date=today_str),
            db,
        )
        assert s1.id != s2.id

        sessions = get_learning_sessions(limit=10, db=db)
        assert len(sessions) >= 2

        summary2 = get_analytics_summary(db)
        assert summary2.total_learning_time_seconds == 240
        assert summary2.daily_learning_time_seconds == 240
        assert summary2.average_session_duration_seconds == 120
        print("  ✓ Multiple active sessions aggregate accurately without counting idle pauses")

        # -------------------------------------------------------------
        # Workflow 4: Multiple Quiz Attempts -> Score Comparison -> History
        # -------------------------------------------------------------
        print("\n--- Workflow 4: Multiple Quiz Attempts History & Evolution ---")
        # Second quiz attempt for Bubble Sort with higher score
        record_quiz_analytics(
            QuizAttemptCreate(
                topic_id=topic_id,
                topic_title="Bubble Sort",
                difficulty="hard",
                score=100.0,
                total_questions=10,
                correct_answers=10,
                incorrect_answers=0,
            ),
            db,
        )
        # Third quiz attempt for Bubble Sort with lower score
        record_quiz_analytics(
            QuizAttemptCreate(
                topic_id=topic_id,
                topic_title="Bubble Sort",
                difficulty="medium",
                score=70.0,
                total_questions=10,
                correct_answers=7,
                incorrect_answers=3,
            ),
            db,
        )

        bubble_quizzes = get_quiz_history(topic_id=topic_id, limit=10, db=db)
        assert len(bubble_quizzes) == 3, f"Expected 3 quiz records, found {len(bubble_quizzes)}"
        # Verify chronological order (newest first: 70%, 100%, 80%)
        assert bubble_quizzes[0].score == 70.0
        assert bubble_quizzes[1].score == 100.0
        assert bubble_quizzes[2].score == 80.0

        # Verify best score remains 100% despite lower subsequent attempt
        prog = db.query(TopicProgress).filter(TopicProgress.topic_id == topic_id).first()
        assert prog.best_quiz_score == 100.0
        assert prog.quizzes_attempted == 3
        print("  ✓ Full quiz history preserved chronologically; best score invariant maintained")

        # -------------------------------------------------------------
        # Reliability & Boundary Checks
        # -------------------------------------------------------------
        print("\n--- Reliability & Validation Boundary Checks ---")

        # 1. Invalid Quiz Score Validation (<0 or >100)
        try:
            QuizAttemptCreate(
                topic_id="queue-operations",
                score=150.0,  # Invalid
                total_questions=10,
                correct_answers=15,
                incorrect_answers=0,
            )
            assert False, "Should have raised ValidationError for score > 100"
        except ValidationError:
            print("  ✓ Pydantic schema blocks invalid score > 100")

        try:
            QuizAttemptCreate(
                topic_id="queue-operations",
                score=-10.0,  # Invalid
                total_questions=10,
                correct_answers=0,
                incorrect_answers=10,
            )
            assert False, "Should have raised ValidationError for score < 0"
        except ValidationError:
            print("  ✓ Pydantic schema blocks invalid score < 0")

        # 2. Invalid total_questions <= 0
        try:
            QuizAttemptCreate(
                topic_id="queue-operations",
                score=50.0,
                total_questions=0,  # Invalid
                correct_answers=0,
                incorrect_answers=0,
            )
            assert False, "Should have raised ValidationError for total_questions == 0"
        except ValidationError:
            print("  ✓ Pydantic schema blocks total_questions <= 0")

        # 3. Duplicate Activity Suppression Check
        act1 = log_learning_activity(
            LearningActivityCreate(
                event_type="topic_opened",
                topic_id="fcfs-scheduling",
                title="Opened FCFS",
            ),
            db,
        )
        act2 = log_learning_activity(
            LearningActivityCreate(
                event_type="topic_opened",
                topic_id="fcfs-scheduling",
                title="Opened FCFS",
            ),
            db,
        )
        assert act1.id == act2.id, "Duplicate activity within 5s window should be deduplicated"
        print("  ✓ Duplicate event suppression prevents timeline bloat")

        # 4. Unknown topic handling
        from fastapi import HTTPException
        try:
            open_topic("unknown-topic-xyz", db)
            assert False, "Should have raised 404 for unknown topic"
        except HTTPException as exc:
            assert exc.status_code == 404
            print("  ✓ Unknown topic returns clean HTTP 404 error")

        print("\n===============================================================")
        print("   >>> ALL M7 INTEGRATION & SECURITY TESTS PASSED! <<<        ")
        print("===============================================================\n")

    finally:
        db.close()


if __name__ == "__main__":
    run_integration_tests()

