
import os

import pytest
from sqlalchemy.orm import sessionmaker


os.environ["SECRET_KEY"] = (
    "eventhub-test-only-secret-key-not-for-production"
)

from app.main import app
from app.database import (
    Base,
    get_db,
    create_database_engine
)


@pytest.fixture(autouse=True)
def test_database(tmp_path):
    database_path = tmp_path / "test_eventhub.db"

    database_url = f"sqlite:///{database_path}"

    engine = create_database_engine(
        database_url
    )

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine
    )

    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()

        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = (
        override_get_db
    )

    try:
        yield
    finally:
        app.dependency_overrides.clear()
        engine.dispose()

