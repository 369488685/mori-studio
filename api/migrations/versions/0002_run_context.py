"""Keep unfinished plans and run results."""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("runs", sa.Column("context", sa.JSON(), nullable=True))
    op.create_index("ix_project_run_created", "runs", ["project_id", "created"])


def downgrade():
    op.drop_index("ix_project_run_created", table_name="runs")
    op.drop_column("runs", "context")
