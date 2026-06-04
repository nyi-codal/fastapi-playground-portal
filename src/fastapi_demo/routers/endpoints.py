import json

from fastapi import APIRouter, HTTPException
from sqlmodel import select

from fastapi_demo.deps import CurrentUser, SessionDep
from fastapi_demo.models.credential import Credential
from fastapi_demo.models.endpoint import PredefinedEndpoint
from fastapi_demo.schemas.endpoint import EndpointCreate, EndpointRead

router = APIRouter()


def _get_endpoint_or_404(endpoint_id: int, user_id: int, session: SessionDep) -> PredefinedEndpoint:
    endpoint = session.exec(
        select(PredefinedEndpoint)
        .join(Credential)
        .where(PredefinedEndpoint.id == endpoint_id, Credential.owner_id == user_id)
    ).first()
    if endpoint is None:
        raise HTTPException(status_code=404, detail="Endpoint not found")
    return endpoint


def _to_read(ep: PredefinedEndpoint) -> EndpointRead:
    return EndpointRead(
        id=ep.id,  # type: ignore[arg-type]
        credential_id=ep.credential_id,
        name=ep.name,
        method=ep.method,
        path=ep.path,
        default_headers=json.loads(ep.default_headers),
        default_body=json.loads(ep.default_body) if ep.default_body else None,
    )


@router.get("", response_model=list[EndpointRead])
async def list_endpoints(current_user: CurrentUser, session: SessionDep) -> list[EndpointRead]:
    assert current_user.id is not None
    endpoints = session.exec(
        select(PredefinedEndpoint).join(Credential).where(Credential.owner_id == current_user.id)
    ).all()
    return [_to_read(ep) for ep in endpoints]


@router.post("", response_model=EndpointRead, status_code=201)
async def create_endpoint(
    payload: EndpointCreate, current_user: CurrentUser, session: SessionDep
) -> EndpointRead:
    assert current_user.id is not None
    credential = session.exec(
        select(Credential).where(
            Credential.id == payload.credential_id, Credential.owner_id == current_user.id
        )
    ).first()
    if credential is None:
        raise HTTPException(status_code=404, detail="Credential not found")

    endpoint = PredefinedEndpoint(
        credential_id=payload.credential_id,
        name=payload.name,
        method=payload.method,
        path=payload.path,
        default_headers=json.dumps(payload.default_headers),
        default_body=json.dumps(payload.default_body) if payload.default_body is not None else None,
    )
    session.add(endpoint)
    session.commit()
    session.refresh(endpoint)
    return _to_read(endpoint)


@router.get("/{endpoint_id}", response_model=EndpointRead)
async def get_endpoint(
    endpoint_id: int, current_user: CurrentUser, session: SessionDep
) -> EndpointRead:
    assert current_user.id is not None
    endpoint = _get_endpoint_or_404(endpoint_id, current_user.id, session)
    return _to_read(endpoint)


@router.put("/{endpoint_id}", response_model=EndpointRead)
async def update_endpoint(
    endpoint_id: int,
    payload: EndpointCreate,
    current_user: CurrentUser,
    session: SessionDep,
) -> EndpointRead:
    assert current_user.id is not None
    endpoint = _get_endpoint_or_404(endpoint_id, current_user.id, session)
    endpoint.name = payload.name
    endpoint.method = payload.method
    endpoint.path = payload.path
    endpoint.default_headers = json.dumps(payload.default_headers)
    endpoint.default_body = (
        json.dumps(payload.default_body) if payload.default_body is not None else None
    )
    session.add(endpoint)
    session.commit()
    session.refresh(endpoint)
    return _to_read(endpoint)


@router.delete("/{endpoint_id}", status_code=204)
async def delete_endpoint(endpoint_id: int, current_user: CurrentUser, session: SessionDep) -> None:
    assert current_user.id is not None
    endpoint = _get_endpoint_or_404(endpoint_id, current_user.id, session)
    session.delete(endpoint)
    session.commit()
