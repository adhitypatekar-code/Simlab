"""Add student ownership and quiz idempotency without assigning legacy records.

Revision ID: 20261209_01
Revises:
Create Date: 2026-12-09
"""
from alembic import op
import sqlalchemy as sa

revision = "20261209_01"
down_revision = None
branch_labels = None
depends_on = None

_TABLES = (
    "topic_progress",
    "quiz_attempts",
    "learning_activities",
    "learning_sessions",
)
_NAMING_CONVENTION = {"uq": "uq_%(table_name)s_%(column_0_name)s"}


def _table_state(table_name):
    inspector = sa.inspect(op.get_bind())
    if table_name not in inspector.get_table_names():
        return None
    return {
        "columns": {column["name"] for column in inspector.get_columns(table_name)},
        "foreign_keys": inspector.get_foreign_keys(table_name),
        "indexes": {index["name"] for index in inspector.get_indexes(table_name)},
        "unique_constraints": inspector.get_unique_constraints(table_name),
    }


def _upgrade_table(table_name, add_submission_id=False):
    bind = op.get_bind()
    if bind.__class__.__name__ == "MockConnection":
        offline_dialect = getattr(bind.dialect, "name", "")
        op.add_column(table_name, sa.Column("user_id", sa.Integer(), nullable=True))
        op.create_index(f"ix_{table_name}_user_id", table_name, ["user_id"], unique=False)
        if offline_dialect != "sqlite":
            op.create_foreign_key(
                f"fk_{table_name}_user_id_users",
                table_name,
                "users",
                ["user_id"],
                ["id"],
            )
        if table_name == "quiz_attempts":
            op.add_column(
                table_name,
                sa.Column("submission_id", sa.String(length=64), nullable=True),
            )
            if offline_dialect != "sqlite":
                op.create_unique_constraint(
                    "uq_quiz_attempts_user_submission",
                    table_name,
                    ["user_id", "submission_id"],
                )
            op.create_index(
                "ix_quiz_attempts_user_created_at",
                table_name,
                ["user_id", "created_at"],
                unique=False,
            )
        elif table_name == "learning_activities":
            op.create_index(
                "ix_learning_activities_user_timestamp",
                table_name,
                ["user_id", "timestamp"],
                unique=False,
            )
        elif table_name == "learning_sessions":
            op.create_index(
                "ix_learning_sessions_user_created_at",
                table_name,
                ["user_id", "created_at"],
                unique=False,
            )
        elif table_name == "topic_progress":
            op.add_column(table_name, sa.Column("simulation_completed", sa.Boolean(), nullable=True))
            op.add_column(table_name, sa.Column("simulation_current_step", sa.Integer(), nullable=True))
            op.add_column(table_name, sa.Column("simulation_total_steps", sa.Integer(), nullable=True))
            op.add_column(table_name, sa.Column("simulation_input", sa.JSON(), nullable=True))
            op.add_column(table_name, sa.Column("simulation_updated_at", sa.DateTime(), nullable=True))
            if offline_dialect != "sqlite":
                op.drop_constraint(
                    "uq_topic_progress_topic_id",
                    table_name,
                    type_="unique",
                )
                op.create_unique_constraint(
                    "uq_topic_progress_user_topic",
                    table_name,
                    ["user_id", "topic_id"],
                )
        return

    state = _table_state(table_name)
    if state is None:
        return

    columns = state["columns"]
    foreign_keys = state["foreign_keys"]
    indexes = state["indexes"]
    unique_constraints = state["unique_constraints"]
    topic_unique = table_name == "topic_progress"
    has_topic_unique = any(
        constraint.get("column_names") == ["topic_id"]
        for constraint in unique_constraints
    )
    has_topic_owner_unique = any(
        constraint.get("name") == "uq_topic_progress_user_topic"
        for constraint in unique_constraints
    )
    has_submission_unique = any(
        constraint.get("name") == "uq_quiz_attempts_user_submission"
        for constraint in unique_constraints
    )
    has_user_fk = any(
        foreign_key.get("constrained_columns") == ["user_id"]
        and foreign_key.get("referred_table") == "users"
        for foreign_key in foreign_keys
    )
    scoped_index = {
        "quiz_attempts": "ix_quiz_attempts_user_created_at",
        "learning_activities": "ix_learning_activities_user_timestamp",
        "learning_sessions": "ix_learning_sessions_user_created_at",
    }.get(table_name)

    changes_needed = (
        "user_id" not in columns
        or not has_user_fk
        or f"ix_{table_name}_user_id" not in indexes
        or (scoped_index is not None and scoped_index not in indexes)
        or (add_submission_id and "submission_id" not in columns)
        or (topic_unique and (has_topic_unique or not has_topic_owner_unique))
        or (add_submission_id and not has_submission_unique)
    )
    if not changes_needed:
        return

    with op.batch_alter_table(
        table_name,
        recreate="always" if op.get_bind().dialect.name == "sqlite" else "auto",
        naming_convention=_NAMING_CONVENTION,
    ) as batch:
        if "user_id" not in columns:
            batch.add_column(sa.Column("user_id", sa.Integer(), nullable=True))
        if topic_unique:
            topic_columns = state["columns"]
            if "simulation_completed" not in topic_columns:
                batch.add_column(sa.Column("simulation_completed", sa.Boolean(), nullable=True))
            if "simulation_current_step" not in topic_columns:
                batch.add_column(sa.Column("simulation_current_step", sa.Integer(), nullable=True))
            if "simulation_total_steps" not in topic_columns:
                batch.add_column(sa.Column("simulation_total_steps", sa.Integer(), nullable=True))
            if "simulation_input" not in topic_columns:
                batch.add_column(sa.Column("simulation_input", sa.JSON(), nullable=True))
            if "simulation_updated_at" not in topic_columns:
                batch.add_column(sa.Column("simulation_updated_at", sa.DateTime(), nullable=True))
        if add_submission_id and "submission_id" not in columns:
            batch.add_column(sa.Column("submission_id", sa.String(length=64), nullable=True))
        if not has_user_fk:
            batch.create_foreign_key(
                f"fk_{table_name}_user_id_users",
                "users",
                ["user_id"],
                ["id"],
            )
        if f"ix_{table_name}_user_id" not in indexes:
            batch.create_index(f"ix_{table_name}_user_id", ["user_id"], unique=False)

        if topic_unique:
            for constraint in unique_constraints:
                if constraint.get("column_names") == ["topic_id"]:
                    name = constraint.get("name") or "uq_topic_progress_topic_id"
                    batch.drop_constraint(name, type_="unique")
            if not has_topic_owner_unique:
                batch.create_unique_constraint(
                    "uq_topic_progress_user_topic",
                    ["user_id", "topic_id"],
                )

        if add_submission_id and not has_submission_unique:
            batch.create_unique_constraint(
                "uq_quiz_attempts_user_submission",
                ["user_id", "submission_id"],
            )

        if table_name == "quiz_attempts" and "ix_quiz_attempts_user_created_at" not in indexes:
            batch.create_index(
                "ix_quiz_attempts_user_created_at",
                ["user_id", "created_at"],
                unique=False,
            )
        elif table_name == "learning_activities" and "ix_learning_activities_user_timestamp" not in indexes:
            batch.create_index(
                "ix_learning_activities_user_timestamp",
                ["user_id", "timestamp"],
                unique=False,
            )
        elif table_name == "learning_sessions" and "ix_learning_sessions_user_created_at" not in indexes:
            batch.create_index(
                "ix_learning_sessions_user_created_at",
                ["user_id", "created_at"],
                unique=False,
            )


def upgrade() -> None:
    for table_name in _TABLES:
        _upgrade_table(
            table_name,
            add_submission_id=table_name == "quiz_attempts",
        )


def _assert_no_owned_records() -> None:
    bind = op.get_bind()
    for table_name in _TABLES:
        state = _table_state(table_name)
        if state is None or "user_id" not in state["columns"]:
            continue
        owned_count = bind.execute(
            sa.text(f'SELECT COUNT(*) FROM "{table_name}" WHERE user_id IS NOT NULL')
        ).scalar_one()
        if owned_count:
            raise RuntimeError(
                "Refusing to downgrade student-owned learning data; "
                f"{table_name} contains {owned_count} owned records."
            )

    state = _table_state("quiz_attempts")
    if state is not None and "submission_id" in state["columns"]:
        keyed_count = bind.execute(
            sa.text(
                'SELECT COUNT(*) FROM "quiz_attempts" WHERE submission_id IS NOT NULL'
            )
        ).scalar_one()
        if keyed_count:
            raise RuntimeError(
                "Refusing to downgrade while quiz submission identifiers are present."
            )


def _downgrade_table(table_name, restore_topic_unique=False, drop_submission_id=False):
    state = _table_state(table_name)
    if state is None:
        return
    columns = state["columns"]
    indexes = state["indexes"]
    foreign_keys = state["foreign_keys"]
    foreign_key_name = next(
        (
            foreign_key.get("name")
            for foreign_key in foreign_keys
            if foreign_key.get("constrained_columns") == ["user_id"]
            and foreign_key.get("referred_table") == "users"
        ),
        None,
    )

    with op.batch_alter_table(
        table_name,
        recreate="always" if op.get_bind().dialect.name == "sqlite" else "auto",
        naming_convention=_NAMING_CONVENTION,
    ) as batch:
        if restore_topic_unique:
            batch.drop_constraint("uq_topic_progress_user_topic", type_="unique")
            batch.create_unique_constraint(
                "uq_topic_progress_topic_id",
                ["topic_id"],
            )
        if drop_submission_id and "uq_quiz_attempts_user_submission" in {
            constraint.get("name") for constraint in state["unique_constraints"]
        }:
            batch.drop_constraint(
                "uq_quiz_attempts_user_submission",
                type_="unique",
            )
        if foreign_key_name:
            batch.drop_constraint(foreign_key_name, type_="foreignkey")
        for index_name in (
            f"ix_{table_name}_user_id",
            "ix_quiz_attempts_user_created_at",
            "ix_learning_activities_user_timestamp",
            "ix_learning_sessions_user_created_at",
        ):
            if index_name in indexes:
                batch.drop_index(index_name)
        if drop_submission_id and "submission_id" in columns:
            batch.drop_column("submission_id")
        if restore_topic_unique:
            for column_name in (
                "simulation_completed",
                "simulation_current_step",
                "simulation_total_steps",
                "simulation_input",
                "simulation_updated_at",
            ):
                if column_name in columns:
                    batch.drop_column(column_name)
        if "user_id" in columns:
            batch.drop_column("user_id")


def downgrade() -> None:
    _assert_no_owned_records()
    for table_name in reversed(_TABLES):
        _downgrade_table(
            table_name,
            restore_topic_unique=table_name == "topic_progress",
            drop_submission_id=table_name == "quiz_attempts",
        )
