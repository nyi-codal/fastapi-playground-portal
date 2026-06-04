import pytest
from fastapi import HTTPException

from fastapi_demo.models.credential import CredentialScope
from fastapi_demo.services.scope import enforce_scope


@pytest.mark.parametrize("method", ["GET"])
def test_read_only_allows_get(method: str) -> None:
    enforce_scope(CredentialScope.read_only, method)  # should not raise


@pytest.mark.parametrize("method", ["POST", "PUT", "PATCH", "DELETE"])
def test_read_only_blocks_writes(method: str) -> None:
    with pytest.raises(HTTPException) as exc_info:
        enforce_scope(CredentialScope.read_only, method)
    assert exc_info.value.status_code == 403


@pytest.mark.parametrize("method", ["GET", "POST", "PUT", "PATCH"])
def test_read_write_allows(method: str) -> None:
    enforce_scope(CredentialScope.read_write, method)  # should not raise


@pytest.mark.parametrize("method", ["DELETE"])
def test_read_write_blocks_delete(method: str) -> None:
    with pytest.raises(HTTPException) as exc_info:
        enforce_scope(CredentialScope.read_write, method)
    assert exc_info.value.status_code == 403


@pytest.mark.parametrize("method", ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"])
def test_admin_allows_all(method: str) -> None:
    enforce_scope(CredentialScope.admin, method)  # should not raise


def test_method_is_case_insensitive() -> None:
    enforce_scope(CredentialScope.admin, "get")
    enforce_scope(CredentialScope.admin, "Delete")
