from collections.abc import Generator
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient


def _register_and_login(client: TestClient, email: str) -> dict[str, str]:
    client.post("/auth/register", json={"email": email, "password": "testpass123"})
    resp = client.post("/auth/login", json={"email": email, "password": "testpass123"})
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}


def _create_credential(client: TestClient, headers: dict[str, str], scope: str) -> int:
    resp = client.post(
        "/credentials",
        json={"name": "PG Cred", "api_key": "k", "base_url": "https://httpbin.org", "scope": scope},
        headers=headers,
    )
    assert resp.status_code == 201
    return int(resp.json()["id"])


MOCK_RESPONSE = (200, {"content-type": "application/json"}, '{"ok": true}', 42.0)


@pytest.fixture(autouse=True)
def mock_fire_request() -> Generator[None, None, None]:
    with patch(
        "fastapi_demo.services.http_client.fire_request",
        new_callable=AsyncMock,
        return_value=MOCK_RESPONSE,
    ):
        yield


def test_free_form_get_with_read_only(client: TestClient) -> None:
    headers = _register_and_login(client, "pg_readonly@example.com")
    cred_id = _create_credential(client, headers, "read_only")
    resp = client.post(
        "/playground/run",
        json={"credential_id": cred_id, "method": "GET", "url": "https://httpbin.org/get"},
        headers=headers,
    )
    assert resp.status_code == 200
    assert resp.json()["status_code"] == 200


def test_free_form_post_blocked_for_read_only(client: TestClient) -> None:
    headers = _register_and_login(client, "pg_ro_post@example.com")
    cred_id = _create_credential(client, headers, "read_only")
    resp = client.post(
        "/playground/run",
        json={"credential_id": cred_id, "method": "POST", "url": "https://httpbin.org/post"},
        headers=headers,
    )
    assert resp.status_code == 403


def test_free_form_post_allowed_for_read_write(client: TestClient) -> None:
    headers = _register_and_login(client, "pg_rw@example.com")
    cred_id = _create_credential(client, headers, "read_write")
    resp = client.post(
        "/playground/run",
        json={"credential_id": cred_id, "method": "POST", "url": "https://httpbin.org/post"},
        headers=headers,
    )
    assert resp.status_code == 200


def test_delete_blocked_for_read_write(client: TestClient) -> None:
    headers = _register_and_login(client, "pg_rw_del@example.com")
    cred_id = _create_credential(client, headers, "read_write")
    resp = client.post(
        "/playground/run",
        json={"credential_id": cred_id, "method": "DELETE", "url": "https://httpbin.org/delete"},
        headers=headers,
    )
    assert resp.status_code == 403


def test_delete_allowed_for_admin(client: TestClient) -> None:
    headers = _register_and_login(client, "pg_admin@example.com")
    cred_id = _create_credential(client, headers, "admin")
    resp = client.post(
        "/playground/run",
        json={"credential_id": cred_id, "method": "DELETE", "url": "https://httpbin.org/delete"},
        headers=headers,
    )
    assert resp.status_code == 200


def test_cannot_use_other_users_credential(
    client: TestClient,
    auth_headers: dict[str, str],
    second_auth_headers: dict[str, str],
) -> None:
    cred_id = _create_credential(client, auth_headers, "admin")
    resp = client.post(
        "/playground/run",
        json={"credential_id": cred_id, "method": "GET", "url": "https://httpbin.org/get"},
        headers=second_auth_headers,
    )
    assert resp.status_code == 404
