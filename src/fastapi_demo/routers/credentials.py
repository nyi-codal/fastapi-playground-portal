from fastapi import APIRouter, HTTPException
from sqlmodel import select

from fastapi_demo.deps import CurrentUser, SessionDep
from fastapi_demo.models.credential import Credential
from fastapi_demo.schemas.credential import CredentialCreate, CredentialRead, CredentialUpdate

router = APIRouter()


def _get_credential_or_404(credential_id: int, user_id: int, session: SessionDep) -> Credential:
    credential = session.exec(
        select(Credential).where(Credential.id == credential_id, Credential.owner_id == user_id)
    ).first()
    if credential is None:
        raise HTTPException(status_code=404, detail="Credential not found")
    return credential


@router.get("", response_model=list[CredentialRead])
async def list_credentials(current_user: CurrentUser, session: SessionDep) -> list[CredentialRead]:
    credentials = session.exec(
        select(Credential).where(Credential.owner_id == current_user.id)
    ).all()
    return [CredentialRead.model_validate(c, from_attributes=True) for c in credentials]


@router.post("", response_model=CredentialRead, status_code=201)
async def create_credential(
    payload: CredentialCreate, current_user: CurrentUser, session: SessionDep
) -> CredentialRead:
    assert current_user.id is not None
    credential = Credential(**payload.model_dump(), owner_id=current_user.id)
    session.add(credential)
    session.commit()
    session.refresh(credential)
    return CredentialRead.model_validate(credential, from_attributes=True)


@router.get("/{credential_id}", response_model=CredentialRead)
async def get_credential(
    credential_id: int, current_user: CurrentUser, session: SessionDep
) -> CredentialRead:
    assert current_user.id is not None
    credential = _get_credential_or_404(credential_id, current_user.id, session)
    return CredentialRead.model_validate(credential, from_attributes=True)


@router.put("/{credential_id}", response_model=CredentialRead)
async def update_credential(
    credential_id: int,
    payload: CredentialCreate,
    current_user: CurrentUser,
    session: SessionDep,
) -> CredentialRead:
    assert current_user.id is not None
    credential = _get_credential_or_404(credential_id, current_user.id, session)
    for field, value in payload.model_dump().items():
        setattr(credential, field, value)
    session.add(credential)
    session.commit()
    session.refresh(credential)
    return CredentialRead.model_validate(credential, from_attributes=True)


@router.patch("/{credential_id}", response_model=CredentialRead)
async def patch_credential(
    credential_id: int,
    payload: CredentialUpdate,
    current_user: CurrentUser,
    session: SessionDep,
) -> CredentialRead:
    assert current_user.id is not None
    credential = _get_credential_or_404(credential_id, current_user.id, session)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(credential, field, value)
    session.add(credential)
    session.commit()
    session.refresh(credential)
    return CredentialRead.model_validate(credential, from_attributes=True)


@router.delete("/{credential_id}", status_code=204)
async def delete_credential(
    credential_id: int, current_user: CurrentUser, session: SessionDep
) -> None:
    assert current_user.id is not None
    credential = _get_credential_or_404(credential_id, current_user.id, session)
    session.delete(credential)
    session.commit()
