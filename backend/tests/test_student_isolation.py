from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.api.routes.analytics import router as analytics_router
from app.api.routes.dashboard import router as dashboard_router
from app.api.routes.progress import router as progress_router
from app.core.auth import create_access_token, get_current_user, hash_password
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models.analytics import LearningActivity, LearningSession, QuizAttempt
from app.models.progress import TopicProgress
from app.models.user import User
from app.schemas.analytics import QuizAttemptCreate
from app.services.learning import record_quiz_submission


@pytest.fixture()
def isolated_app(tmp_path):
    database_path = tmp_path / "student-isolation.db"
    engine = create_engine(
        f"sqlite:///{database_path}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(engine)
    testing_session = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    db = testing_session()

    student_a = User(
        email="student-a@gmail.com",
        hashed_password="test",
        full_name="Student A",
    )
    student_b = User(
        email="student-b@gmail.com",
        hashed_password="test",
        full_name="Student B",
    )
    db.add_all([student_a, student_b])
    db.commit()
    db.refresh(student_a)
    db.refresh(student_b)

    current = {"user": student_a}

    def override_db():
        session = testing_session()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_current_user] = lambda: current["user"]

    yield {
        "client": TestClient(app),
        "db": db,
        "session": testing_session,
        "engine": engine,
        "student_a": student_a,
        "student_b": student_b,
        "current": current,
    }

    app.dependency_overrides.clear()
    db.close()
    engine.dispose()


def test_new_students_start_independently(isolated_app):
    client = isolated_app["client"]

    summary_a = client.get("/api/v1/dashboard/summary")
    assert summary_a.status_code == 200
    assert summary_a.json()["learning_progress_percentage"] == 0
    assert summary_a.json()["continue_learning"] == []

    isolated_app["current"]["user"] = isolated_app["student_b"]
    summary_b = client.get("/api/v1/dashboard/summary")
    assert summary_b.status_code == 200
    assert summary_b.json()["learning_progress_percentage"] == 0
    assert summary_b.json()["continue_learning"] == []


def test_topic_and_quiz_progress_are_user_scoped(isolated_app):
    client = isolated_app["client"]
    db = isolated_app["session"]()
    student_a = isolated_app["student_a"]
    student_b = isolated_app["student_b"]

    record_quiz_submission(
        db,
        student_a,
        QuizAttemptCreate(
            topic_id="bubble-sort",
            submission_id="student-a-bubble",
            score=90,
            total_questions=5,
            correct_answers=4,
            incorrect_answers=1,
        ),
    )
    record_quiz_submission(
        db,
        student_b,
        QuizAttemptCreate(
            topic_id="bubble-sort",
            submission_id="student-b-bubble",
            score=40,
            total_questions=5,
            correct_answers=2,
            incorrect_answers=3,
        ),
    )
    db.commit()

    isolated_app["current"]["user"] = student_a
    analytics_a = client.get("/api/v1/analytics/summary")
    isolated_app["current"]["user"] = student_b
    analytics_b = client.get("/api/v1/analytics/summary")

    assert analytics_a.status_code == 200
    assert analytics_b.status_code == 200
    assert analytics_a.json()["strongest_topic"] == "Bubble Sort Algorithm"
    assert analytics_b.json()["weakest_topic"] == "Bubble Sort Algorithm"
    assert analytics_a.json()["average_quiz_score"] == 90
    assert analytics_b.json()["average_quiz_score"] == 40
    assert analytics_a.json()["strong_topics"] == ["Bubble Sort Algorithm"]
    assert "Bubble Sort Algorithm" in analytics_b.json()["focus_areas"]

    isolated_app["current"]["user"] = student_a
    progress_a = client.get("/api/v1/progress")
    assert progress_a.status_code == 200
    bubble_a = next(
        topic
        for topic in progress_a.json()["topics"]
        if topic["topic_id"] == "bubble-sort"
    )
    assert bubble_a["quizzes_attempted"] == 1
    assert bubble_a["best_quiz_score"] == 90

    isolated_app["current"]["user"] = student_b
    progress_b = client.get("/api/v1/progress")
    assert progress_b.status_code == 200
    bubble_b = next(
        topic
        for topic in progress_b.json()["topics"]
        if topic["topic_id"] == "bubble-sort"
    )
    assert bubble_b["quizzes_attempted"] == 1
    assert bubble_b["best_quiz_score"] == 40


def test_continue_learning_and_authorization_are_user_scoped(isolated_app):
    client = isolated_app["client"]
    db = isolated_app["session"]()
    student_a = isolated_app["student_a"]
    student_b = isolated_app["student_b"]

    student_a_progress = TopicProgress(
        user_id=student_a.id,
        topic_id="bubble-sort",
        title="Bubble Sort",
        completion_percentage=40,
        simulation_current_step=3,
        simulation_total_steps=10,
        simulation_input={"array": [5, 3, 8]},
        simulation_completed=False,
        simulation_updated_at=datetime.now(timezone.utc),
    )
    student_b_progress = TopicProgress(
        user_id=student_b.id,
        topic_id="binary-search",
        title="Binary Search",
        completion_percentage=25,
        simulation_current_step=2,
        simulation_total_steps=8,
        simulation_input={"array": [1, 2, 3], "target": 2},
        simulation_completed=False,
        simulation_updated_at=datetime.now(timezone.utc),
    )
    completed_progress = TopicProgress(
        user_id=student_a.id,
        topic_id="selection-sort",
        title="Selection Sort",
        is_opened=True,
        lesson_completed=True,
        best_quiz_score=90,
        completion_percentage=0,
    )
    db.add_all(
        [
            student_a_progress,
            student_b_progress,
            completed_progress,
            LearningActivity(
                user_id=student_a.id,
                event_type="topic_opened",
                topic_id="bubble-sort",
                title="Opened Bubble Sort lesson",
                timestamp=datetime.now(timezone.utc),
            ),
            LearningActivity(
                user_id=student_a.id,
                event_type="topic_opened",
                topic_id="deleted/topic",
                title="Stale resource reference",
                timestamp=datetime.now(timezone.utc),
            ),
            LearningActivity(
                user_id=student_a.id,
                event_type="lesson_completed",
                topic_id="selection-sort",
                title="Completed Selection Sort lesson",
                timestamp=datetime.now(timezone.utc),
            ),
        ]
    )
    db.commit()

    isolated_app["current"]["user"] = student_a
    summary_a = client.get("/api/v1/dashboard/summary")
    assert summary_a.status_code == 200
    continue_a = summary_a.json()["continue_learning"]
    assert len(continue_a) == 1
    assert continue_a[0]["resource_id"] == "bubble-sort"
    assert continue_a[0]["resource_type"] == "topic"
    assert continue_a[0]["navigation_path"] == "/learn/bubble-sort"

    isolated_app["current"]["user"] = student_b
    summary_b = client.get("/api/v1/dashboard/summary")
    assert summary_b.status_code == 200
    continue_b = summary_b.json()["continue_learning"]
    assert len(continue_b) == 1
    assert continue_b[0]["resource_id"] == "binary-search"
    assert continue_b[0]["resource_type"] == "simulation"
    assert continue_b[0]["navigation_path"] == "/simulations/binary-search"

    restored = client.get("/api/v1/progress/simulation/binary-search")
    assert restored.status_code == 200
    assert restored.json()["current_step"] == 2
    assert restored.json()["input_state"]["target"] == 2


def test_simulation_and_quiz_progress_match_across_student_endpoints(isolated_app):
    client = isolated_app["client"]
    student_a = isolated_app["student_a"]
    student_b = isolated_app["student_b"]
    selection_id = "selection-sort"

    opened = client.post(
        "/api/v1/analytics/activities",
        json={
            "event_type": "simulation_opened",
            "topic_id": selection_id,
            "title": "Opened Selection Sort",
        },
    )
    assert opened.status_code == 200

    event_only_lesson = client.post(
        "/api/v1/analytics/activities",
        json={
            "event_type": "lesson_completed",
            "topic_id": "bubble-sort",
            "title": "Completed Bubble Sort Lesson",
        },
    )
    assert event_only_lesson.status_code == 200
    with isolated_app["session"]() as db:
        event_only_progress = (
            db.query(TopicProgress)
            .filter(
                TopicProgress.user_id == student_a.id,
                TopicProgress.topic_id == "bubble-sort",
            )
            .one()
        )
        assert event_only_progress.lesson_completed is True
        assert event_only_progress.completion_percentage == 50

    lesson = client.post(
        "/api/v1/progress/lesson",
        json={"topic_id": selection_id, "title": "Selection Sort"},
    )
    assert lesson.status_code == 200
    assert lesson.json()["lesson_completed"] is True

    lesson_event = client.post(
        "/api/v1/analytics/activities",
        json={
            "event_type": "lesson_completed",
            "topic_id": selection_id,
            "title": "Completed Selection Sort Lesson",
        },
    )
    assert lesson_event.status_code == 200

    completion = client.post(
        "/api/v1/analytics/activities",
        json={
            "event_type": "simulation_completed",
            "topic_id": selection_id,
            "title": "Completed Selection Sort",
        },
    )
    assert completion.status_code == 200

    save_state = client.put(
        f"/api/v1/progress/simulation/{selection_id}",
        json={
            "current_step": 8,
            "total_steps": 8,
            "input_state": [1, 2, 3],
            "completed": True,
        },
    )
    assert save_state.status_code == 200
    assert save_state.json()["completed"] is True
    with isolated_app["session"]() as db:
        stored_progress = (
            db.query(TopicProgress)
            .filter(
                TopicProgress.user_id == student_a.id,
                TopicProgress.topic_id == selection_id,
            )
            .one()
        )
        assert stored_progress.completion_percentage == 50

    progress = client.get("/api/v1/progress").json()
    selection_progress = next(
        topic for topic in progress["topics"] if topic["topic_id"] == selection_id
    )
    assert selection_progress["is_opened"] is True
    assert selection_progress["lesson_completed"] is True
    assert selection_progress["completion_percentage"] == 50

    dashboard = client.get("/api/v1/dashboard/summary").json()
    assert dashboard["simulations_completed"] == 1
    assert dashboard["learning_progress_percentage"] == round(
        100 / len(progress["topics"])
    )

    for submission_id, score, correct in (
        ("selection-attempt-1", 40, 2),
        ("selection-attempt-2", 80, 4),
    ):
        response = client.post(
            "/api/v1/analytics/quizzes",
            json={
                "topic_id": selection_id,
                "submission_id": submission_id,
                "topic_title": "Selection Sort",
                "difficulty": "medium",
                "score": score,
                "total_questions": 5,
                "correct_answers": correct,
                "incorrect_answers": 5 - correct,
                "completed": True,
            },
        )
        assert response.status_code == 200

    session = client.post(
        "/api/v1/analytics/sessions",
        json={
            "topic_id": selection_id,
            "duration_seconds": 120,
            "session_date": "2026-12-11",
        },
    )
    assert session.status_code == 200

    with isolated_app["session"]() as db:
        stored_progress = (
            db.query(TopicProgress)
            .filter(
                TopicProgress.user_id == student_a.id,
                TopicProgress.topic_id == selection_id,
            )
            .one()
        )
        assert stored_progress.completion_percentage == 100
        stored_progress.completion_percentage = 0
        db.commit()

    progress = client.get("/api/v1/progress").json()
    selection_progress = next(
        topic for topic in progress["topics"] if topic["topic_id"] == selection_id
    )
    analytics = client.get("/api/v1/analytics/summary").json()
    selection_analytics = next(
        topic
        for topic in analytics["topic_analytics"]
        if topic["topic_id"] == selection_id
    )
    dashboard = client.get("/api/v1/dashboard/summary").json()
    quiz_history = client.get("/api/v1/analytics/quizzes").json()
    activity_history = client.get("/api/v1/analytics/activities").json()
    session_history = client.get("/api/v1/analytics/sessions").json()

    assert selection_progress["quizzes_attempted"] == 2
    assert selection_progress["best_quiz_score"] == 80
    assert selection_progress["lesson_completed"] is True
    assert selection_progress["completion_percentage"] == 100
    assert selection_analytics["completion_percentage"] == 100
    assert selection_analytics["quizzes_attempted"] == 2
    assert selection_analytics["average_quiz_score"] == 60
    assert analytics["average_quiz_score"] == 60
    assert progress["average_quiz_score"] == 60
    assert dashboard["total_quizzes_attempted"] == 2
    assert dashboard["quiz_accuracy_percentage"] == 60
    assert dashboard["learning_progress_percentage"] == round(
        150 / len(progress["topics"])
    )
    assert analytics["overall_completion_percentage"] == round(
        150 / len(progress["topics"])
    )
    assert analytics["topics_completed"] == 1
    assert analytics["topics_in_progress"] == 1
    assert sorted(attempt["score"] for attempt in quiz_history) == [40, 80]
    activity_types = [activity["event_type"] for activity in activity_history]
    assert "simulation_opened" in activity_types
    assert "lesson_completed" in activity_types
    assert "simulation_completed" in activity_types
    assert len(session_history) == 1

    app.dependency_overrides.pop(get_current_user)
    token_a = create_access_token(student_a.id)
    token_b = create_access_token(student_b.id)
    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    progress_a_after_reauth = client.get(
        "/api/v1/progress",
        headers=headers_a,
    ).json()
    history_a_after_reauth = client.get(
        "/api/v1/analytics/quizzes",
        headers=headers_a,
    ).json()
    progress_b = client.get(
        "/api/v1/progress",
        headers=headers_b,
    ).json()
    selection_b = next(
        topic for topic in progress_b["topics"] if topic["topic_id"] == selection_id
    )
    dashboard_b = client.get(
        "/api/v1/dashboard/summary",
        headers=headers_b,
    ).json()
    assert selection_b["completion_percentage"] == 0
    assert selection_b["quizzes_attempted"] == 0
    assert dashboard_b["simulations_completed"] == 0
    assert dashboard_b["total_quizzes_attempted"] == 0
    assert client.get("/api/v1/analytics/quizzes", headers=headers_b).json() == []
    assert client.get("/api/v1/analytics/activities", headers=headers_b).json() == []
    assert client.get("/api/v1/analytics/sessions", headers=headers_b).json() == []
    assert len(history_a_after_reauth) == 2
    selection_a_after_reauth = next(
        topic
        for topic in progress_a_after_reauth["topics"]
        if topic["topic_id"] == selection_id
    )
    assert selection_a_after_reauth["completion_percentage"] == 100


def test_insufficient_data_and_unauthenticated_access(isolated_app):
    client = isolated_app["client"]
    summary = client.get("/api/v1/dashboard/summary")
    assert summary.status_code == 200

    analytics = client.get("/api/v1/analytics/summary")
    assert analytics.status_code == 200
    assert analytics.json()["insufficient_data"] is True
    assert "Not enough learning data yet" in analytics.json()["insufficient_data_message"]
    assert analytics.json()["recommendations"] == []

    app.dependency_overrides.pop(get_current_user)
    assert client.get("/api/v1/dashboard/summary").status_code == 401


def _register_student(client, email):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "simulab-test-password",
            "full_name": email.split("@")[0],
        },
    )
    assert response.status_code == 201
    return response.json()


def _headers(token):
    return {"Authorization": f"Bearer {token}"}


def test_registration_starts_at_zero_and_ignores_legacy_records(isolated_app):
    client = isolated_app["client"]
    db = isolated_app["session"]()
    db.add_all(
        [
            TopicProgress(
                user_id=None,
                topic_id="bubble-sort",
                title="Bubble Sort",
                is_opened=True,
                completion_percentage=70,
                quizzes_attempted=2,
                best_quiz_score=80,
            ),
            TopicProgress(
                user_id=None,
                topic_id="selection-sort",
                title="Selection Sort",
                is_opened=True,
                completion_percentage=32,
            ),
            TopicProgress(
                user_id=None,
                topic_id="queue-operations",
                title="Queue (FIFO)",
                is_opened=True,
                completion_percentage=40,
            ),
            QuizAttempt(
                user_id=None,
                topic_id="bubble-sort",
                topic_title="Bubble Sort",
                difficulty="medium",
                score=80,
                total_questions=5,
                correct_answers=4,
                incorrect_answers=1,
            ),
            LearningActivity(
                user_id=None,
                event_type="topic_opened",
                topic_id="bubble-sort",
                title="Legacy shared activity",
            ),
            LearningSession(
                user_id=None,
                topic_id="bubble-sort",
                duration_seconds=300,
                session_date="2026-12-11",
            ),
        ]
    )
    db.commit()
    app.dependency_overrides.pop(get_current_user)

    auth = _register_student(client, "fresh-student@example.com")
    headers = _headers(auth["access_token"])

    progress_response = client.get("/api/v1/progress", headers=headers)
    assert progress_response.status_code == 200
    progress = progress_response.json()
    assert progress["topics_opened"] == 0
    assert progress["lessons_completed"] == 0
    assert progress["quizzes_attempted"] == 0
    assert progress["average_quiz_score"] == 0
    assert progress["overall_completion_percentage"] == 0
    assert all(topic["completion_percentage"] == 0 for topic in progress["topics"])
    assert all(topic["quizzes_attempted"] == 0 for topic in progress["topics"])
    for topic_id in (
        "bubble-sort",
        "selection-sort",
        "binary-search",
        "stack-operations",
        "queue-operations",
        "fcfs-scheduling",
    ):
        topic = next(item for item in progress["topics"] if item["topic_id"] == topic_id)
        assert topic["completion_percentage"] == 0

    history = client.get("/api/v1/analytics/quizzes", headers=headers)
    activities = client.get("/api/v1/analytics/activities", headers=headers)
    sessions = client.get("/api/v1/analytics/sessions", headers=headers)
    analytics = client.get("/api/v1/analytics/summary", headers=headers)
    dashboard = client.get("/api/v1/dashboard/summary", headers=headers)
    assert history.json() == []
    assert activities.json() == []
    assert sessions.json() == []
    assert analytics.json()["insufficient_data"] is True
    assert analytics.json()["total_quizzes_attempted"] == 0
    assert analytics.json()["overall_completion_percentage"] == 0
    assert analytics.json()["strong_topics"] == []
    assert analytics.json()["focus_areas"] == []
    assert analytics.json()["recommendations"] == []
    assert dashboard.status_code == 200
    assert dashboard.json()["learning_progress_percentage"] == 0
    assert dashboard.json()["total_quizzes_attempted"] == 0
    assert dashboard.json()["continue_learning"] == []

    registered_user_id = auth["user"]["id"]
    assert (
        db.query(TopicProgress)
        .filter(TopicProgress.user_id == registered_user_id)
        .count()
        == 0
    )

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "fresh-student@example.com", "password": "simulab-test-password"},
    )
    assert login.status_code == 200
    db.close()


def test_three_accounts_keep_progress_quizzes_and_simulation_state_separate(isolated_app):
    client = isolated_app["client"]
    db = isolated_app["session"]()
    student_a = isolated_app["student_a"]
    student_b = isolated_app["student_b"]
    student_c = User(
        email="student-c@gmail.com",
        hashed_password="test",
        full_name="Student C",
    )
    db.add(student_c)
    db.commit()
    db.refresh(student_c)
    db.close()
    app.dependency_overrides.pop(get_current_user)

    headers_a = _headers(create_access_token(student_a.id))
    headers_b = _headers(create_access_token(student_b.id))
    headers_c = _headers(create_access_token(student_c.id))

    lesson = client.post(
        "/api/v1/progress/lesson",
        headers=headers_a,
        json={"topic_id": "bubble-sort", "title": "Bubble Sort"},
    )
    assert lesson.status_code == 200

    quiz_submissions = [
        (headers_a, "bubble-sort", "a-bubble", 90, 9),
        (headers_a, "selection-sort", "a-selection", 40, 4),
        (headers_b, "binary-search", "b-binary", 60, 6),
        (headers_c, "queue-operations", "c-queue", 90, 9),
    ]
    for headers, topic_id, submission_id, score, correct in quiz_submissions:
        response = client.post(
            "/api/v1/analytics/quizzes",
            headers=headers,
            json={
                "topic_id": topic_id,
                "submission_id": submission_id,
                "difficulty": "medium",
                "score": score,
                "total_questions": 10,
                "correct_answers": correct,
                "incorrect_answers": 10 - correct,
                "completed": True,
                "user_id": student_a.id,
            },
        )
        assert response.status_code == 200

    for headers, duration, topic_id in (
        (headers_a, 123, "bubble-sort"),
        (headers_c, 45, None),
    ):
        saved_session = client.post(
            "/api/v1/analytics/sessions",
            headers=headers,
            json={"topic_id": topic_id, "duration_seconds": duration},
        )
        assert saved_session.status_code == 200

    simulation_payloads = [
        (headers_a, 4, 10, {"array": [9, 3, 5]}),
        (headers_b, 1, 8, {"array": [8, 2], "target": 2}),
    ]
    for headers, current_step, total_steps, input_state in simulation_payloads:
        saved = client.put(
            "/api/v1/progress/simulation/bubble-sort",
            headers=headers,
            json={
                "current_step": current_step,
                "total_steps": total_steps,
                "input_state": input_state,
                "completed": False,
            },
        )
        assert saved.status_code == 200

    snapshots = []
    for headers in (headers_a, headers_b, headers_c):
        progress = client.get("/api/v1/progress", headers=headers)
        analytics = client.get("/api/v1/analytics/summary", headers=headers)
        quizzes = client.get("/api/v1/analytics/quizzes", headers=headers)
        activities = client.get("/api/v1/analytics/activities", headers=headers)
        dashboard = client.get("/api/v1/dashboard/summary", headers=headers)
        assert all(
            response.status_code == 200
            for response in (progress, analytics, quizzes, activities, dashboard)
        )
        snapshots.append(
            {
                "progress": {
                    item["topic_id"]: item for item in progress.json()["topics"]
                },
                "analytics": analytics.json(),
                "quizzes": quizzes.json(),
                "activities": activities.json(),
                "dashboard": dashboard.json(),
            }
        )

    a, b, c = snapshots
    assert a["progress"]["bubble-sort"]["completion_percentage"] == 100
    assert a["progress"]["selection-sort"]["completion_percentage"] == 40
    assert a["progress"]["binary-search"]["completion_percentage"] == 0
    assert b["progress"]["bubble-sort"]["completion_percentage"] == 20
    assert b["progress"]["bubble-sort"]["lesson_completed"] is False
    assert b["progress"]["bubble-sort"]["quizzes_attempted"] == 0
    assert b["progress"]["binary-search"]["completion_percentage"] == 50
    assert c["progress"]["bubble-sort"]["completion_percentage"] == 0
    assert c["progress"]["queue-operations"]["completion_percentage"] == 70

    assert len(a["quizzes"]) == 2
    assert len(b["quizzes"]) == 1
    assert len(c["quizzes"]) == 1
    assert a["analytics"]["total_quizzes_attempted"] == 2
    assert b["analytics"]["total_quizzes_attempted"] == 1
    assert c["analytics"]["total_quizzes_attempted"] == 1
    assert a["analytics"]["total_learning_time_seconds"] == 123
    assert b["analytics"]["total_learning_time_seconds"] == 0
    assert c["analytics"]["total_learning_time_seconds"] == 45
    assert sorted(activity["topic_id"] for activity in a["activities"]) == sorted([
        "selection-sort",
        "bubble-sort",
        "bubble-sort",
    ])
    assert [activity["topic_id"] for activity in b["activities"]] == [
        "binary-search",
    ]
    assert [activity["topic_id"] for activity in c["activities"]] == [
        "queue-operations",
    ]
    assert a["analytics"]["strong_topics"] == ["Bubble Sort Algorithm"]
    assert a["analytics"]["focus_areas"] == ["Selection Sort Algorithm"]
    assert b["analytics"]["strong_topics"] == []
    assert b["analytics"]["focus_areas"] == ["Binary Search Algorithm"]
    assert c["analytics"]["strong_topics"] == ["Queue Operations (FIFO)"]

    for snapshot, current_step, input_state in (
        (a, 4, {"array": [9, 3, 5]}),
        (b, 1, {"array": [8, 2], "target": 2}),
    ):
        continued = snapshot["dashboard"]["continue_learning"]
        simulation = next(item for item in continued if item["resource_id"] == "bubble-sort")
        assert simulation["current_step"] == current_step
        restored = client.get(
            "/api/v1/progress/simulation/bubble-sort",
            headers=headers_a if snapshot is a else headers_b,
        )
        assert restored.status_code == 200
        assert restored.json()["current_step"] == current_step
        assert restored.json()["input_state"] == input_state
    assert c["dashboard"]["continue_learning"] == []

    a_after_other_accounts = client.get(
        "/api/v1/analytics/quizzes",
        headers=headers_a,
    )
    assert a_after_other_accounts.status_code == 200
    assert len(a_after_other_accounts.json()) == 2
    assert all(item["topic_id"] != "binary-search" for item in a_after_other_accounts.json())

    verification_db = isolated_app["session"]()
    assert (
        verification_db.query(QuizAttempt)
        .filter(QuizAttempt.topic_id == "binary-search")
        .one()
        .user_id
        == student_b.id
    )
    assert (
        verification_db.query(TopicProgress)
        .filter(
            TopicProgress.user_id == student_a.id,
            TopicProgress.topic_id == "bubble-sort",
        )
        .count()
        == 1
    )
    verification_db.close()

    reset_b = client.post("/api/v1/analytics/reset", headers=headers_b)
    assert reset_b.status_code == 200
    assert client.get("/api/v1/analytics/quizzes", headers=headers_b).json() == []
    assert len(client.get("/api/v1/analytics/quizzes", headers=headers_a).json()) == 2
    assert len(client.get("/api/v1/analytics/quizzes", headers=headers_c).json()) == 1


def test_profile_update_persists_and_uses_authenticated_student(isolated_app):
    client = isolated_app["client"]
    student_a = isolated_app["student_a"]
    student_b = isolated_app["student_b"]
    db = isolated_app["session"]()
    stored_student_a = db.query(User).filter(User.id == student_a.id).one()
    stored_student_a.hashed_password = hash_password("profile-test-password")
    stored_student_a.college = "Original College"
    stored_student_a.course = "Original Degree"
    stored_student_a.year_of_study = "First Year"
    db.commit()
    db.close()
    app.dependency_overrides.pop(get_current_user)

    headers_a = _headers(create_access_token(student_a.id))
    updated_profile = {
        "full_name": "Updated Student",
        "college": "Updated College",
        "course": "Updated Degree",
        "year_of_study": "Third Year",
    }
    saved = client.put(
        "/api/v1/auth/profile",
        headers=headers_a,
        json=updated_profile,
    )
    assert saved.status_code == 200
    assert saved.json()["full_name"] == "Updated Student"
    assert saved.json()["college"] == "Updated College"
    assert saved.json()["course"] == "Updated Degree"
    assert saved.json()["year_of_study"] == "Third Year"

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": student_a.email,
            "password": "profile-test-password",
        },
    )
    assert login.status_code == 200
    logged_in_headers = _headers(login.json()["access_token"])
    current_profile = client.get("/api/v1/auth/me", headers=logged_in_headers)
    assert current_profile.status_code == 200
    assert current_profile.json() == saved.json()

    dashboard = client.get(
        "/api/v1/dashboard/summary",
        headers=logged_in_headers,
    )
    assert dashboard.status_code == 200
    assert dashboard.json()["user_name"] == "Updated Student"

    headers_b = _headers(create_access_token(student_b.id))
    other_student_update = client.put(
        "/api/v1/auth/profile",
        headers=headers_b,
        json={
            "full_name": "Student B Updated",
            "college": "B College",
            "course": "B Degree",
            "year_of_study": "Second Year",
            "user_id": student_a.id,
        },
    )
    assert other_student_update.status_code == 200
    assert other_student_update.json()["id"] == student_b.id
    assert other_student_update.json()["full_name"] == "Student B Updated"

    unchanged_profile = client.get("/api/v1/auth/me", headers=logged_in_headers)
    assert unchanged_profile.status_code == 200
    assert unchanged_profile.json() == saved.json()
