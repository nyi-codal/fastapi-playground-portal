import json

from fastapi import APIRouter, HTTPException
from sqlmodel import select

from fastapi_demo.deps import CurrentUser, SessionDep
from fastapi_demo.models.credential import Credential
from fastapi_demo.models.endpoint import PredefinedEndpoint
from fastapi_demo.schemas.playground import PlaygroundRequest, PlaygroundResponse
from fastapi_demo.services import http_client as http_client_service
from fastapi_demo.services.scope import enforce_scope

router = APIRouter()


def _get_owned_credential(credential_id: int, user_id: int, session: SessionDep) -> Credential:
    credential = session.exec(
        select(Credential).where(Credential.id == credential_id, Credential.owner_id == user_id)
    ).first()
    if credential is None:
        raise HTTPException(status_code=404, detail="Credential not found")
    return credential


@router.post("/run", response_model=PlaygroundResponse)
async def run_request(
    payload: PlaygroundRequest, current_user: CurrentUser, session: SessionDep
) -> PlaygroundResponse:
    assert current_user.id is not None
    credential = _get_owned_credential(payload.credential_id, current_user.id, session)
    enforce_scope(credential.scope, payload.method)

    status_code, headers, body, elapsed_ms = await http_client_service.fire_request(
        method=payload.method,
        url=payload.url,
        headers=payload.headers,
        body=payload.body,
    )
    return PlaygroundResponse(
        status_code=status_code,
        headers=headers,
        body=body,
        elapsed_ms=elapsed_ms,
    )


@router.post("/predefined/{endpoint_id}", response_model=PlaygroundResponse)
async def run_predefined(
    endpoint_id: int, current_user: CurrentUser, session: SessionDep
) -> PlaygroundResponse:
    assert current_user.id is not None
    endpoint = session.exec(
        select(PredefinedEndpoint)
        .join(Credential)
        .where(PredefinedEndpoint.id == endpoint_id, Credential.owner_id == current_user.id)
    ).first()
    if endpoint is None:
        raise HTTPException(status_code=404, detail="Endpoint not found")

    credential = endpoint.credential
    enforce_scope(credential.scope, endpoint.method)

    base_url = credential.base_url or ""
    url = base_url.rstrip("/") + "/" + endpoint.path.lstrip("/")
    headers: dict[str, str] = json.loads(endpoint.default_headers)
    body: dict[str, object] | None = (
        json.loads(endpoint.default_body) if endpoint.default_body else None
    )

    status_code, resp_headers, resp_body, elapsed_ms = await http_client_service.fire_request(
        method=endpoint.method,
        url=url,
        headers=headers,
        body=body,
    )
    return PlaygroundResponse(
        status_code=status_code,
        headers=resp_headers,
        body=resp_body,
        elapsed_ms=elapsed_ms,
    )
