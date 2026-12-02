"""merge_fork_head_with_upstream_migrations

Revision ID: 2f04217b25c5
Revises: 9121c937df59, e23ae9ca4a36
Create Date: 2026-12-02 16:33:50.991991
"""

from collections.abc import Sequence

# revision identifiers, used by Alembic.
revision: str = "2f04217b25c5"
down_revision: str | tuple[str, ...] | None = ("9121c937df59", "e23ae9ca4a36")
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
