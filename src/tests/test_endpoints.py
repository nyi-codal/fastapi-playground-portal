from fastapi.testclient import TestClient


def _create_credential(client: TestClient, headers: dict[str, str]) -> int:
    resp = client.post(
        "/credentials",
        json={
            "name": "EP Test API",
            "api_key": "k",
            "base_url": "https://api.example.com",
            "scope": "admin",
        },
        headers=headers,
    )
    return int(resp.json()["id"])


def _create_endpoint(
    client: TestClient, headers: dict[str, str], credential_id: int
) -> dict[str, object]:
    resp = client.post(
        "/endpoints",
        json={
            "credential_id": credential_id,
            "name": "List Users",
            "method": "GET",
            "path": "/users",
            "default_headers": {"Accept": "application/json"},
        },
        headers=headers,
    )
    assert resp.status_code == 201
    return resp.json()  # type: ignore[no-any-return]


def test_create_and_list(client: TestClient, auth_headers: dict[str, str]) -> None:
    cred_id = _create_credential(client, auth_headers)
    _create_endpoint(client, auth_headers, cred_id)
    resp = client.get("/endpoints", headers=auth_headers)
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


def test_headers_round_trip(client: TestClient, auth_headers: dict[str, str]) -> None:
    cred_id = _create_credential(client, auth_headers)
    ep = _create_endpoint(client, auth_headers, cred_id)
    assert ep["default_headers"] == {"Accept": "application/json"}


def test_create_against_other_users_credential(
    client: TestClient,
    auth_headers: dict[str, str],
    second_auth_headers: dict[str, str],
) -> None:
    cred_id = _create_credential(client, auth_headers)
    resp = client.post(
        "/endpoints",
        json={"credential_id": cred_id, "name": "Steal", "method": "GET", "path": "/"},
        headers=second_auth_headers,
    )
    assert resp.status_code == 404


def test_delete_endpoint(client: TestClient, auth_headers: dict[str, str]) -> None:
    cred_id = _create_credential(client, auth_headers)
    ep = _create_endpoint(client, auth_headers, cred_id)
    resp = client.delete(f"/endpoints/{ep['id']}", headers=auth_headers)
    assert resp.status_code == 204
