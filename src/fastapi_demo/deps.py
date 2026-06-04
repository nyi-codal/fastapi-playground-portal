from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlmodel import Session, select

from fastapi_demo.database import get_session
from fastapi_demo.models.user import User
from fastapi_demo.services.auth import decode_token

_bearer = HTTPBearer()

SessionDep = Annotated[Session, Depends(get_session)]


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(_bearer)],
    session: SessionDep,
) -> User:
    try:
        user_id_str = decode_token(credentials.credentials)
        user_id = int(user_id_str)
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=401, detail="Invalid authentication token") from exc

    user = session.exec(select(User).where(User.id == user_id)).first()
    if user is None or not user.is_active:
        raise HTTPException(status_code=401, detail="User not found or inactive")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
