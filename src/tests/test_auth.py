from fastapi.testclient import TestClient


def test_register_success(client: TestClient) -> None:
    resp = client.post(
        "/auth/register",
        json={"email": "new@example.com", "password": "password123"},
    )
    assert resp.status_code == 201
    data = resp.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_register_duplicate_email(client: TestClient) -> None:
    client.post("/auth/register", json={"email": "dupe@example.com", "password": "password123"})
    resp = client.post(
        "/auth/register",
        json={"email": "dupe@example.com", "password": "password123"},
    )
    assert resp.status_code == 409


def test_login_success(client: TestClient, auth_headers: dict[str, str]) -> None:
    resp = client.post(
        "/auth/login",
        json={"email": "testuser@example.com", "password": "securepass123"},
    )
    assert resp.status_code == 200
    assert "access_token" in resp.json()


def test_login_wrong_password(client: TestClient, auth_headers: dict[str, str]) -> None:
    resp = client.post(
        "/auth/login",
        json={"email": "testuser@example.com", "password": "wrongpassword"},
    )
    assert resp.status_code == 401


def test_login_unknown_email(client: TestClient) -> None:
    resp = client.post(
        "/auth/login",
        json={"email": "nobody@example.com", "password": "password123"},
    )
    assert resp.status_code == 401


def test_short_password_rejected(client: TestClient) -> None:
    resp = client.post(
        "/auth/register",
        json={"email": "short@example.com", "password": "abc"},
    )
    assert resp.status_code == 422
