from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """
    Base declarative class for all SQLAlchemy ORM models.
    Compatible with SQLAlchemy 2.0+ and ready for future schema migrations.
    """
    pass

