from datetime import datetime, timezone
from enum import Enum
from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from fastapi_demo.models.endpoint import PredefinedEndpoint
    from fastapi_demo.models.user import User


class CredentialScope(str, Enum):
    read_only = "read_only"
    read_write = "read_write"
    admin = "admin"


class Credential(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    owner_id: int = Field(foreign_key="user.id", index=True)
    name: str = Field(max_length=100)
    api_key: str
    api_secret: str | None = Field(default=None)
    base_url: str | None = Field(default=None)
    scope: CredentialScope = Field(default=CredentialScope.read_only)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    owner: "User" = Relationship(back_populates="credentials")
    predefined_endpoints: list["PredefinedEndpoint"] = Relationship(back_populates="credential")
