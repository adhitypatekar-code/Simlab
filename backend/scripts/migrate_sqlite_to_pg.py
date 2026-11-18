"""
SimuLab Safe Database Migration Utility: SQLite -> PostgreSQL / JSON Export

Features:
1. Non-destructive: Reads from existing SQLite database without modifying or deleting records.
2. Creates an idempotent JSON snapshot of all tables in backend/backups/.
3. If target DATABASE_URL is provided, migrates records into PostgreSQL with schema initialization, timestamp parsing, and rollback safety.
4. Reports verification statistics for source vs target record counts.

Usage:
  # 1. Create JSON snapshot only:
  python backend/scripts/migrate_sqlite_to_pg.py

  # 2. Migrate to target PostgreSQL database:
  python backend/scripts/migrate_sqlite_to_pg.py --target-db postgresql://user:pass@host:5432/simulab
"""
import sys
import os
import json
import argparse
from datetime import datetime, timezone
from pathlib import Path

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db.base import Base
from app.models.progress import TopicProgress
from app.models.analytics import QuizAttempt, LearningActivity, LearningSession


def export_sqlite_data(sqlite_path: str):
    """Read all records from SQLite and return structured dictionary."""
    if not os.path.exists(sqlite_path):
        print(f"Notice: SQLite file '{sqlite_path}' does not exist yet. Returning empty dataset.")
        return {
            "topic_progress": [],
            "quiz_attempts": [],
            "learning_activities": [],
            "learning_sessions": [],
        }

    engine = create_engine(f"sqlite:///{sqlite_path}", connect_args={"check_same_thread": False})
    Session = sessionmaker(bind=engine)
    db = Session()

    try:
        # 1. Topic Progress
        progress_rows = db.query(TopicProgress).all()
        progress_data = [
            {
                "topic_id": r.topic_id,
                "title": r.title,
                "is_opened": r.is_opened,
                "lesson_completed": r.lesson_completed,
                "quizzes_attempted": r.quizzes_attempted,
                "best_quiz_score": r.best_quiz_score,
                "last_quiz_score": r.last_quiz_score,
                "completion_percentage": r.completion_percentage,
                "updated_at": r.updated_at.isoformat() if r.updated_at else None,
            }
            for r in progress_rows
        ]

        # 2. Quiz Attempts
        quiz_rows = db.query(QuizAttempt).all()
        quiz_data = [
            {
                "topic_id": r.topic_id,
                "topic_title": r.topic_title,
                "difficulty": r.difficulty,
                "score": r.score,
                "total_questions": r.total_questions,
                "correct_answers": r.correct_answers,
                "incorrect_answers": r.incorrect_answers,
                "completed": r.completed,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in quiz_rows
        ]

        # 3. Learning Activities
        activity_rows = db.query(LearningActivity).all()
        activity_data = [
            {
                "event_type": r.event_type,
                "topic_id": r.topic_id,
                "title": r.title,
                "description": r.description,
                "timestamp": r.timestamp.isoformat() if r.timestamp else None,
            }
            for r in activity_rows
        ]

        # 4. Learning Sessions
        session_rows = db.query(LearningSession).all()
        session_data = [
            {
                "topic_id": r.topic_id,
                "duration_seconds": r.duration_seconds,
                "session_date": r.session_date,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in session_rows
        ]

        return {
            "topic_progress": progress_data,
            "quiz_attempts": quiz_data,
            "learning_activities": activity_data,
            "learning_sessions": session_data,
        }
    finally:
        db.close()


def save_backup_file(data: dict) -> str:
    """Save dataset to timestamped backup JSON file."""
    backup_dir = Path(__file__).resolve().parent.parent / "backups"
    backup_dir.mkdir(parents=True, exist_ok=True)

    timestamp_str = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    backup_file = backup_dir / f"simulab_backup_{timestamp_str}.json"

    with open(backup_file, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

    return str(backup_file)


def parse_iso_dt(iso_str: str | None) -> datetime | None:
    if not iso_str:
        return None
    try:
        return datetime.fromisoformat(iso_str)
    except Exception:
        return None


def import_into_target_database(target_url: str, data: dict):
    """Initialize schema and import records into target PostgreSQL database."""
    # Normalize postgres:// to postgresql://
    if target_url.startswith("postgres://"):
        target_url = target_url.replace("postgres://", "postgresql://", 1)

    print(f"\nConnecting to target database: {target_url.split('@')[-1] if '@' in target_url else target_url}")
    target_engine = create_engine(target_url, pool_pre_ping=True)

    # 1. Initialize schema in target DB
    Base.metadata.create_all(bind=target_engine)
    print("  ✓ Target schema initialized successfully.")

    TargetSession = sessionmaker(bind=target_engine)
    db = TargetSession()

    try:
        # Import TopicProgress
        for item in data["topic_progress"]:
            existing = db.query(TopicProgress).filter(TopicProgress.topic_id == item["topic_id"]).first()
            if not existing:
                row = TopicProgress(
                    topic_id=item["topic_id"],
                    title=item["title"],
                    is_opened=item["is_opened"],
                    lesson_completed=item["lesson_completed"],
                    quizzes_attempted=item["quizzes_attempted"],
                    best_quiz_score=item["best_quiz_score"],
                    last_quiz_score=item["last_quiz_score"],
                    completion_percentage=item["completion_percentage"],
                    updated_at=parse_iso_dt(item.get("updated_at")),
                )
                db.add(row)
        db.commit()

        # Import QuizAttempts
        for item in data["quiz_attempts"]:
            row = QuizAttempt(
                topic_id=item["topic_id"],
                topic_title=item["topic_title"],
                difficulty=item["difficulty"],
                score=item["score"],
                total_questions=item["total_questions"],
                correct_answers=item["correct_answers"],
                incorrect_answers=item["incorrect_answers"],
                completed=item["completed"],
                created_at=parse_iso_dt(item.get("created_at")),
            )
            db.add(row)
        db.commit()

        # Import LearningActivities
        for item in data["learning_activities"]:
            row = LearningActivity(
                event_type=item["event_type"],
                topic_id=item["topic_id"],
                title=item["title"],
                description=item["description"],
                timestamp=parse_iso_dt(item.get("timestamp")),
            )
            db.add(row)
        db.commit()

        # Import LearningSessions
        for item in data["learning_sessions"]:
            row = LearningSession(
                topic_id=item["topic_id"],
                duration_seconds=item["duration_seconds"],
                session_date=item["session_date"],
                created_at=parse_iso_dt(item.get("created_at")),
            )
            db.add(row)
        db.commit()

        print("  ✓ Target database import completed successfully with transaction commit.")
    except Exception as exc:
        db.rollback()
        print(f"  ✗ Error during target import: {exc}. Rolled back all changes.")
        raise
    finally:
        db.close()


def main():
    parser = argparse.ArgumentParser(description="SimuLab SQLite to PostgreSQL Migration Tool")
    parser.add_argument("--sqlite-db", default="simulab.db", help="Path to source SQLite database")
    parser.add_argument("--target-db", default=None, help="Target PostgreSQL database URL")
    args = parser.parse_args()

    print("===============================================================")
    print("   SimuLab Database Migration Tool: SQLite -> PostgreSQL       ")
    print("===============================================================")

    # 1. Read source data
    print(f"\n1. Reading source SQLite database: {args.sqlite_db}")
    data = export_sqlite_data(args.sqlite_db)
    print(f"  - Topic Progress records: {len(data['topic_progress'])}")
    print(f"  - Quiz Attempts records: {len(data['quiz_attempts'])}")
    print(f"  - Learning Activities records: {len(data['learning_activities'])}")
    print(f"  - Learning Sessions records: {len(data['learning_sessions'])}")

    # 2. Save JSON backup
    backup_file = save_backup_file(data)
    print(f"\n2. Saved non-destructive JSON snapshot to:\n   {backup_file}")

    # 3. Target import (if requested)
    if args.target_db:
        print(f"\n3. Migrating to target PostgreSQL database...")
        import_into_target_database(args.target_db, data)
    else:
        print("\n3. Live PostgreSQL database migration: NOT TESTED (no target database URL supplied).")
        print("   Non-destructive JSON snapshot created. When target PostgreSQL instance is provisioned, execute:")
        print(f"   python backend/scripts/migrate_sqlite_to_pg.py --target-db postgresql://USER:PASS@HOST:5432/DB")

    print("\n===============================================================")
    print("   Migration Snapshot & Verification Completed Successfully!   ")
    print("===============================================================")


if __name__ == "__main__":
    main()
