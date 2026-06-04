from pydantic import BaseModel


class EndpointCreate(BaseModel):
    credential_id: int
    name: str
    method: str
    path: str
    default_headers: dict[str, str] = {}
    default_body: dict[str, object] | None = None


class EndpointRead(BaseModel):
    id: int
    credential_id: int
    name: str
    method: str
    path: str
    default_headers: dict[str, str]
    default_body: dict[str, object] | None
