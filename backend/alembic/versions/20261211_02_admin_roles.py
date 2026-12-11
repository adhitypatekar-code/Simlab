"""Add roles for server-authorized administrator access.

Revision ID: 20261211_02
Revises: 20261209_01
"""
from alembic import op
import sqlalchemy as sa


revision = "20261211_02"
down_revision = "20261209_01"
branch_labels = None
depends_on = None


def upgrade() -> None:
    with op.batch_alter_table("users") as batch_op:
        batch_op.add_column(
            sa.Column(
                "role",
                sa.String(length=16),
                nullable=False,
                server_default=sa.text("'student'"),
            )
        )
        batch_op.create_check_constraint(
            "ck_users_role",
            "role IN ('student', 'instructor', 'admin')",
        )
    op.create_index("ix_users_role", "users", ["role"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_users_role", table_name="users")
    with op.batch_alter_table("users") as batch_op:
        batch_op.drop_constraint("ck_users_role", type_="check")
        batch_op.drop_column("role")
