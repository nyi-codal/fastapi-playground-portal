from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, create_engine

import fastapi_demo.database as db_module
from fastapi_demo.database import get_session
from fastapi_demo.main import app


@pytest.fixture(name="client")
def client_fixture() -> Generator[TestClient, None, None]:
    # StaticPool ensures all sessions share one in-memory connection,
    # so tables created by the lifespan are visible to request handlers.
    test_engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    # Point the app's engine at the test DB before lifespan runs.
    # This means create_db_tables() inside the lifespan creates tables here.
    db_module._engine = test_engine

    def override_get_session() -> Generator[Session, None, None]:
        with Session(test_engine) as session:
            yield session

    app.dependency_overrides[get_session] = override_get_session

    with TestClient(app, raise_server_exceptions=True) as client:
        yield client

    app.dependency_overrides.clear()
    db_module._engine = None


@pytest.fixture(name="auth_headers")
def auth_headers_fixture(client: TestClient) -> dict[str, str]:
    client.post(
        "/auth/register",
        json={"email": "testuser@example.com", "password": "securepass123"},
    )
    resp = client.post(
        "/auth/login",
        json={"email": "testuser@example.com", "password": "securepass123"},
    )
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


@pytest.fixture(name="second_auth_headers")
def second_auth_headers_fixture(client: TestClient) -> dict[str, str]:
    client.post(
        "/auth/register",
        json={"email": "otheruser@example.com", "password": "otherpass456"},
    )
    resp = client.post(
        "/auth/login",
        json={"email": "otheruser@example.com", "password": "otherpass456"},
    )
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}
