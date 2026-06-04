from pydantic import BaseModel


class PlaygroundRequest(BaseModel):
    credential_id: int
    method: str
    url: str
    headers: dict[str, str] = {}
    body: dict[str, object] | None = None


class PlaygroundResponse(BaseModel):
    status_code: int
    headers: dict[str, str]
    body: str
    elapsed_ms: float
