import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker

from app.core.auth import get_current_user
from app.db.base import Base
from app.db.session import get_db, _ensure_topic_progress_is_user_scoped
from app.main import app
from app.models.user import User


def test_legacy_global_topic_index_is_migrated_without_losing_rows(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'legacy-progress.db'}")
    with engine.begin() as connection:
        connection.execute(
            text("CREATE TABLE topic_progress (id INTEGER PRIMARY KEY, topic_id VARCHAR NOT NULL)")
        )
        connection.execute(
            text("CREATE UNIQUE INDEX ix_topic_progress_topic_id ON topic_progress (topic_id)")
        )
        connection.execute(text("INSERT INTO topic_progress (topic_id) VALUES ('bubble-sort')"))

    _ensure_topic_progress_is_user_scoped(engine)
    _ensure_topic_progress_is_user_scoped(engine)

    topic_index = next(
        index
        for index in inspect(engine).get_indexes("topic_progress")
        if index["column_names"] == ["topic_id"]
    )
    assert not topic_index["unique"]
    with engine.begin() as connection:
        connection.execute(text("INSERT INTO topic_progress (topic_id) VALUES ('bubble-sort')"))
        assert connection.execute(text("SELECT COUNT(*) FROM topic_progress")).scalar_one() == 2
    engine.dispose()


@pytest.fixture()
def isolated_progress_client(tmp_path):
    engine = create_engine(
        f"sqlite:///{tmp_path / 'progress.db'}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(engine)
    testing_session = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    db = testing_session()
    student_a = User(
        email="progress-a@example.com",
        hashed_password="test",
        full_name="Progress A",
    )
    student_b = User(
        email="progress-b@example.com",
        hashed_password="test",
        full_name="Progress B",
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
    yield TestClient(app), current, student_a, student_b
    app.dependency_overrides.clear()
    db.close()
    engine.dispose()


def test_progress_lesson_and_quiz_data_persist_per_student(isolated_progress_client):
    client, current, student_a, student_b = isolated_progress_client
    selection_id = "selection-sort"

    initial = client.get("/api/v1/progress").json()
    assert initial["overall_completion_percentage"] == 0
    assert initial["quizzes_attempted"] == 0

    opened = client.post(f"/api/v1/progress/topic/{selection_id}/open")
    assert opened.status_code == 200
    lesson = client.post(
        "/api/v1/progress/lesson",
        json={"topic_id": selection_id, "title": "Selection Sort"},
    )
    assert lesson.status_code == 200

    quiz = client.post(
        "/api/v1/analytics/quizzes",
        json={
            "topic_id": selection_id,
            "submission_id": "progress-test-attempt",
            "topic_title": "Selection Sort",
            "difficulty": "medium",
            "score": 90,
            "total_questions": 10,
            "correct_answers": 9,
            "incorrect_answers": 1,
            "completed": True,
        },
    )
    assert quiz.status_code == 200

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
    history = client.get("/api/v1/analytics/quizzes").json()

    assert selection_progress["lesson_completed"] is True
    assert selection_progress["quizzes_attempted"] == 1
    assert selection_progress["best_quiz_score"] == 90
    assert selection_progress["completion_percentage"] == 100
    assert progress["average_quiz_score"] == 90
    assert selection_analytics["completion_percentage"] == 100
    assert analytics["average_quiz_score"] == 90
    assert dashboard["total_quizzes_attempted"] == 1
    assert len(history) == 1
    assert history[0]["score"] == 90

    current["user"] = student_b
    progress_b = client.get("/api/v1/progress").json()
    history_b = client.get("/api/v1/analytics/quizzes").json()
    assert progress_b["overall_completion_percentage"] == 0
    assert progress_b["quizzes_attempted"] == 0
    assert history_b == []

    current["user"] = student_a
    progress_a_after_switch = client.get("/api/v1/progress").json()
    selection_after_switch = next(
        topic
        for topic in progress_a_after_switch["topics"]
        if topic["topic_id"] == selection_id
    )
    assert selection_after_switch["completion_percentage"] == 100
    assert progress_a_after_switch["quizzes_attempted"] == 1
