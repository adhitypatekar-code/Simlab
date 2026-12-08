import sys
import os
from uuid import uuid4

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal, init_db
from app.models.user import User
from app.schemas.auth import RegistrationPayload
from app.api.routes.auth import register, update_profile
from app.schemas.auth import ProfileUpdate


def test_registration_and_profile_update_preserve_profile_fields():
    init_db()
    db = SessionLocal()
    email = f"profile-{uuid4().hex}@example.com"
    try:
        created = register(
            RegistrationPayload(
                email=email,
                password="TestPass123!",
                full_name="Ada Lovelace",
                college="Analytical University",
                course="Computer Science",
                year_of_study="2nd Year",
            ),
            db,
        )
        assert created.user.full_name == "Ada Lovelace"
        assert created.user.college == "Analytical University"

        user = db.query(User).filter(User.email == email).first()
        updated = update_profile(
            ProfileUpdate(
                full_name="Ada Byron",
                college="Royal College",
                course="Mathematics",
                year_of_study="3rd Year",
            ),
            user,
            db,
        )
        assert updated.full_name == "Ada Byron"
        assert updated.course == "Mathematics"
        assert db.query(User).filter(User.email == email).first().year_of_study == "3rd Year"
    finally:
        db.rollback()
        db.query(User).filter(User.email == email).delete(synchronize_session=False)
        db.commit()
        db.close()
