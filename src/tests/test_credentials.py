from fastapi.testclient import TestClient


def _create_credential(
    client: TestClient, headers: dict[str, str], scope: str = "read_only"
) -> dict[str, object]:
    resp = client.post(
        "/credentials",
        json={
            "name": "Test API",
            "api_key": "key-abc",
            "base_url": "https://api.example.com",
            "scope": scope,
        },
        headers=headers,
    )
    assert resp.status_code == 201
    return resp.json()  # type: ignore[no-any-return]


def test_create_and_list(client: TestClient, auth_headers: dict[str, str]) -> None:
    _create_credential(client, auth_headers)
    resp = client.get("/credentials", headers=auth_headers)
    assert resp.status_code == 200
    items = resp.json()
    assert len(items) >= 1
    # api_key must not be exposed
    assert "api_key" not in items[0]


def test_get_single(client: TestClient, auth_headers: dict[str, str]) -> None:
    cred = _create_credential(client, auth_headers)
    resp = client.get(f"/credentials/{cred['id']}", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.json()["id"] == cred["id"]


def test_update(client: TestClient, auth_headers: dict[str, str]) -> None:
    cred = _create_credential(client, auth_headers)
    resp = client.patch(
        f"/credentials/{cred['id']}",
        json={"scope": "read_write"},
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["scope"] == "read_write"


def test_delete(client: TestClient, auth_headers: dict[str, str]) -> None:
    cred = _create_credential(client, auth_headers)
    resp = client.delete(f"/credentials/{cred['id']}", headers=auth_headers)
    assert resp.status_code == 204
    resp = client.get(f"/credentials/{cred['id']}", headers=auth_headers)
    assert resp.status_code == 404


def test_ownership_isolation(
    client: TestClient,
    auth_headers: dict[str, str],
    second_auth_headers: dict[str, str],
) -> None:
    cred = _create_credential(client, auth_headers)
    # Other user should get 404, not the actual credential
    resp = client.get(f"/credentials/{cred['id']}", headers=second_auth_headers)
    assert resp.status_code == 404
