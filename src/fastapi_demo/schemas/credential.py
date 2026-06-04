from datetime import datetime

from pydantic import BaseModel

from fastapi_demo.models.credential import CredentialScope


class CredentialCreate(BaseModel):
    name: str
    api_key: str
    api_secret: str | None = None
    base_url: str | None = None
    scope: CredentialScope = CredentialScope.read_only


class CredentialRead(BaseModel):
    id: int
    name: str
    base_url: str | None
    scope: CredentialScope
    created_at: datetime


class CredentialUpdate(BaseModel):
    name: str | None = None
    api_key: str | None = None
    api_secret: str | None = None
    base_url: str | None = None
    scope: CredentialScope | None = None
