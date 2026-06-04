from typing import TYPE_CHECKING

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from fastapi_demo.models.credential import Credential


class PredefinedEndpoint(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    credential_id: int = Field(foreign_key="credential.id", index=True)
    name: str = Field(max_length=100)
    method: str = Field(max_length=10)
    path: str
    default_headers: str = Field(default="{}")
    default_body: str | None = Field(default=None)

    credential: "Credential" = Relationship(back_populates="predefined_endpoints")
