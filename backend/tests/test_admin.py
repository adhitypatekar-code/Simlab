import importlib.util
from pathlib import Path
from datetime import datetime, timezone

import pytest
from alembic.migration import MigrationContext
from alembic.operations import Operations
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker

from app.core.auth import create_access_token, get_current_user, hash_password
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models.analytics import LearningActivity, LearningSession, QuizAttempt
from app.models.progress import TopicProgress
from app.models.user import User
from scripts.bootstrap_admin import promote_existing_user


@pytest.fixture()
def admin_app(tmp_path):
    engine = create_engine(
        f"sqlite:///{tmp_path / 'admin-test.db'}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(engine)
    test_sessions = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    db = test_sessions()

    admin = User(
        email="admin@example.com",
        hashed_password="not-used-by-token-auth",
        full_name="SimuLab Admin",
        role="admin",
    )
    student_a = User(
        email="student-a@example.com",
        hashed_password="not-used-by-token-auth",
        full_name="Student A",
    )
    student_b = User(
        email="student-b@example.com",
        hashed_password="not-used-by-token-auth",
        full_name="Student B",
    )
    db.add_all([admin, student_a, student_b])
    db.commit()
    db.refresh(admin)
    db.refresh(student_a)
    db.refresh(student_b)

    def override_db():
        session = test_sessions()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides.pop(get_current_user, None)
    yield {
        "client": TestClient(app),
        "session": test_sessions,
        "engine": engine,
        "admin": admin,
        "student_a": student_a,
        "student_b": student_b,
        "admin_headers": {
            "Authorization": f"Bearer {create_access_token(admin.id)}"
        },
        "student_headers": {
            "Authorization": f"Bearer {create_access_token(student_a.id)}"
        },
    }

    app.dependency_overrides.clear()
    db.close()
    engine.dispose()


def test_every_admin_endpoint_requires_admin_role(admin_app):
    client = admin_app["client"]
    student_id = admin_app["student_a"].id
    paths = (
        "/api/v1/admin/session",
        "/api/v1/admin/overview",
        "/api/v1/admin/analytics",
        "/api/v1/admin/users",
        f"/api/v1/admin/users/{student_id}",
        "/api/v1/admin/simulations",
    )
    for path in paths:
        assert client.get(path).status_code == 401
        assert (
            client.get(path, headers=admin_app["student_headers"]).status_code
            == 403
        )

    session = client.get(
        "/api/v1/admin/session",
        headers=admin_app["admin_headers"],
    )
    assert session.status_code == 200
    assert session.json()["authorized"] is True
    assert "hashed_password" not in session.json()["user"]

    with admin_app["session"]() as db:
        admin = db.get(User, admin_app["admin"].id)
        admin.role = "student"
        db.commit()
    assert (
        client.get(
            "/api/v1/admin/overview",
            headers=admin_app["admin_headers"],
        ).status_code
        == 403
    )


def test_admin_login_rejects_invalid_credentials_and_returns_admin_session(admin_app):
    with admin_app["session"]() as db:
        admin = db.get(User, admin_app["admin"].id)
        admin.hashed_password = hash_password("valid-admin-test-password")
        db.commit()

    client = admin_app["client"]
    invalid = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@example.com", "password": "invalid-password"},
    )
    assert invalid.status_code == 401

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "admin@example.com",
            "password": "valid-admin-test-password",
        },
    )
    assert login.status_code == 200
    session = client.get(
        "/api/v1/admin/session",
        headers={"Authorization": f"Bearer {login.json()['access_token']}"},
    )
    assert session.status_code == 200
    assert session.json()["user"]["email"] == "admin@example.com"


def test_admin_analytics_and_student_details_are_scoped(admin_app):
    client = admin_app["client"]
    admin = admin_app["admin"]
    student_a = admin_app["student_a"]
    student_b = admin_app["student_b"]
    now = datetime.now(timezone.utc)
    today = now.date().isoformat()
    with admin_app["session"]() as db:
        db.add_all(
            [
                LearningActivity(
                    user_id=student_a.id,
                    event_type="simulation_opened",
                    topic_id="bubble-sort",
                    title="Opened Bubble Sort",
                    timestamp=now,
                ),
                LearningActivity(
                    user_id=student_a.id,
                    event_type="simulation_completed",
                    topic_id="bubble-sort",
                    title="Completed Bubble Sort",
                    timestamp=now,
                ),
                LearningActivity(
                    user_id=student_b.id,
                    event_type="simulation_opened",
                    topic_id="selection-sort",
                    title="Opened Selection Sort",
                    timestamp=now,
                ),
                LearningActivity(
                    user_id=admin.id,
                    event_type="simulation_opened",
                    topic_id="binary-search",
                    title="Admin activity should be excluded",
                    timestamp=now,
                ),
                LearningActivity(
                    user_id=None,
                    event_type="simulation_opened",
                    topic_id="queue-operations",
                    title="Unowned legacy activity should be excluded",
                    timestamp=now,
                ),
                LearningSession(
                    user_id=student_a.id,
                    topic_id="bubble-sort",
                    duration_seconds=90,
                    session_date=today,
                    created_at=now,
                ),
                LearningSession(
                    user_id=student_b.id,
                    topic_id="selection-sort",
                    duration_seconds=120,
                    session_date=today,
                    created_at=now,
                ),
                QuizAttempt(
                    user_id=student_a.id,
                    topic_id="bubble-sort",
                    topic_title="Bubble Sort",
                    difficulty="medium",
                    score=90,
                    total_questions=5,
                    correct_answers=4,
                    incorrect_answers=1,
                    created_at=now,
                ),
                QuizAttempt(
                    user_id=student_a.id,
                    topic_id="bubble-sort",
                    topic_title="Bubble Sort",
                    difficulty="hard",
                    score=85,
                    total_questions=5,
                    correct_answers=4,
                    incorrect_answers=1,
                    created_at=now,
                ),
                QuizAttempt(
                    user_id=student_b.id,
                    topic_id="queue-operations",
                    topic_title="Queue Operations",
                    difficulty="medium",
                    score=50,
                    total_questions=5,
                    correct_answers=2,
                    incorrect_answers=3,
                    created_at=now,
                ),
                TopicProgress(
                    user_id=student_a.id,
                    topic_id="bubble-sort",
                    title="Bubble Sort",
                    is_opened=True,
                    lesson_completed=False,
                    best_quiz_score=90,
                    completion_percentage=70,
                ),
                TopicProgress(
                    user_id=student_b.id,
                    topic_id="queue-operations",
                    title="Queue Operations",
                    is_opened=True,
                    lesson_completed=False,
                    best_quiz_score=50,
                    completion_percentage=45,
                ),
            ]
        )
        db.commit()

    headers = admin_app["admin_headers"]
    overview = client.get(
        f"/api/v1/admin/overview?start_date={today}&end_date={today}",
        headers=headers,
    )
    assert overview.status_code == 200
    assert overview.json()["total_students"] == 2
    assert overview.json()["new_registrations"] == 2
    assert overview.json()["active_students"] == 2
    assert overview.json()["total_topics"] > 0
    assert 0 <= overview.json()["overall_completion_percentage"] <= 100
    assert overview.json()["total_learning_time_seconds"] == 210
    assert overview.json()["total_learning_sessions"] == 2
    assert overview.json()["total_quiz_attempts"] == 3
    assert overview.json()["total_simulation_launches"] == 2
    assert all(
        activity["student_id"] in {student_a.id, student_b.id}
        for activity in overview.json()["recent_activities"]
    )

    search = client.get(
        "/api/v1/admin/users?search=student-a&page=1&page_size=1",
        headers=headers,
    )
    assert search.status_code == 200
    assert search.json()["total"] == 1
    assert search.json()["items"][0]["email"] == student_a.email
    assert search.json()["items"][0]["overall_completion_percentage"] > 0
    assert "hashed_password" not in search.json()["items"][0]

    detail = client.get(
        f"/api/v1/admin/users/{student_a.id}",
        headers=headers,
    )
    assert detail.status_code == 200
    detail_body = detail.json()
    assert {item["topic_id"] for item in detail_body["topics"] if item["quizzes_attempted"]} == {
        "bubble-sort"
    }
    assert detail_body["strong_topics"] == ["Bubble Sort Algorithm"]
    assert all(item["topic_id"] == "bubble-sort" for item in detail_body["quiz_attempts"])
    assert all(
        item["topic_id"] == "bubble-sort"
        for item in detail_body["learning_sessions"]
    )
    assert "hashed_password" not in detail_body
    assert client.get(
        f"/api/v1/admin/users/{admin.id}",
        headers=headers,
    ).status_code == 404

    analytics = client.get(
        f"/api/v1/admin/analytics?start_date={today}&end_date={today}",
        headers=headers,
    )
    assert analytics.status_code == 200
    analytics_body = analytics.json()
    assert analytics_body["daily_active_students"][-1]["count"] == 2
    assert analytics_body["most_attempted_quizzes"][0]["topic_id"] == "bubble-sort"
    assert analytics_body["most_attempted_quizzes"][0]["attempts"] == 2
    bubble_analytics = next(
        topic for topic in analytics_body["topics"] if topic["topic_id"] == "bubble-sort"
    )
    assert bubble_analytics["students"] == 1
    assert bubble_analytics["activity_count"] == 2
    assert bubble_analytics["learning_sessions"] == 1
    assert bubble_analytics["learning_time_seconds"] == 90
    assert bubble_analytics["quiz_attempts"] == 2
    assert bubble_analytics["average_quiz_score"] == 87.5

    simulations = client.get(
        f"/api/v1/admin/simulations?start_date={today}&end_date={today}",
        headers=headers,
    )
    assert simulations.status_code == 200
    bubble = next(
        item
        for item in simulations.json()["simulations"]
        if item["simulation_id"] == "bubble-sort"
    )
    assert bubble["launches"] == 1
    assert bubble["completions"] == 1
    assert bubble["students_used"] == 1
    assert bubble["learning_sessions"] == 1
    assert bubble["active_seconds"] == 90
    assert simulations.json()["total_launches"] == 2


def test_public_registration_cannot_assign_admin_role(admin_app):
    response = admin_app["client"].post(
        "/api/v1/auth/register",
        json={
            "email": "new-student@example.com",
            "password": "simulab-test-password",
            "full_name": "New Student",
            "role": "admin",
        },
    )
    assert response.status_code == 201
    with admin_app["session"]() as db:
        user = (
            db.query(User)
            .filter(User.email == "new-student@example.com")
            .one()
        )
        assert user.role == "student"


def test_cli_bootstrap_promotes_only_an_existing_account(admin_app):
    with admin_app["session"]() as db:
        student = db.get(User, admin_app["student_b"].id)
        promoted = promote_existing_user(db, student.email.upper())
        assert promoted.id == student.id
        assert promoted.role == "admin"
        with pytest.raises(ValueError, match="No existing account"):
            promote_existing_user(db, "missing@example.com")


def test_admin_role_migration_preserves_existing_user_data(tmp_path):
    migration_path = (
        Path(__file__).resolve().parents[1]
        / "alembic"
        / "versions"
        / "20261211_02_admin_roles.py"
    )
    spec = importlib.util.spec_from_file_location(
        "admin_role_migration",
        migration_path,
    )
    migration = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(migration)

    engine = create_engine(f"sqlite:///{tmp_path / 'legacy-users.db'}")
    with engine.begin() as connection:
        connection.execute(
            text(
                "CREATE TABLE users ("
                "id INTEGER PRIMARY KEY, "
                "email VARCHAR(320) NOT NULL, "
                "hashed_password VARCHAR(256) NOT NULL, "
                "full_name VARCHAR(200), "
                "created_at DATETIME NOT NULL)"
            )
        )
        connection.execute(
            text(
                "INSERT INTO users (id, email, hashed_password, full_name, created_at) "
                "VALUES (1, 'student@example.com', 'preserve-this-hash', "
                "'Existing Student', '2026-12-11 12:00:00')"
            )
        )
        context = MigrationContext.configure(connection)
        with Operations.context(context):
            migration.upgrade()

        row = connection.execute(
            text(
                "SELECT id, email, hashed_password, full_name, role "
                "FROM users WHERE id = 1"
            )
        ).one()
        assert tuple(row) == (
            1,
            "student@example.com",
            "preserve-this-hash",
            "Existing Student",
            "student",
        )
        assert "ix_users_role" in {
            index["name"] for index in inspect(connection).get_indexes("users")
        }

    engine.dispose()
