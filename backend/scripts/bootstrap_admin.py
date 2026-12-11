"""Promote an existing account to administrator using the configured database."""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import func

from app.db.session import SessionLocal
from app.models.user import User


def promote_existing_user(db, email: str) -> User:
    normalized_email = email.strip().lower()
    user = (
        db.query(User)
        .filter(func.lower(User.email) == normalized_email)
        .one_or_none()
    )
    if user is None:
        raise ValueError("No existing account matches that email.")
    if user.role != "admin":
        user.role = "admin"
        db.commit()
        db.refresh(user)
    return user


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Grant administrator access to an existing SimuLab account."
    )
    parser.add_argument("--email", required=True, help="Email of an existing account")
    parser.add_argument(
        "--confirm",
        action="store_true",
        help="Confirm this account should receive administrator privileges",
    )
    args = parser.parse_args()
    if not args.email.strip():
        parser.error("--email cannot be blank")
    if not args.confirm:
        parser.error("Pass --confirm to grant administrator privileges")

    with SessionLocal() as db:
        try:
            user = promote_existing_user(db, args.email)
        except ValueError:
            parser.error("No existing account matches that email")
        print(f"Administrator access granted to {user.email}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
