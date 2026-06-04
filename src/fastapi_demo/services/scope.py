from fastapi import HTTPException

from fastapi_demo.models.credential import CredentialScope

ALLOWED_METHODS: dict[CredentialScope, frozenset[str]] = {
    CredentialScope.read_only: frozenset({"GET"}),
    CredentialScope.read_write: frozenset({"GET", "POST", "PUT", "PATCH"}),
    CredentialScope.admin: frozenset({"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"}),
}


def enforce_scope(scope: CredentialScope, method: str) -> None:
    if method.upper() not in ALLOWED_METHODS[scope]:
        raise HTTPException(
            status_code=403,
            detail=f"Credential scope '{scope.value}' does not permit {method.upper()} requests.",
        )
