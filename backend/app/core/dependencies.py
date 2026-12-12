

import jwt

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from .security import decode_access_token


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/auth/login"
)


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):

    error = HTTPException(
        status_code=401,
        detail="Invalid or expired access token",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:

        payload = decode_access_token(token)

        user_id = int(payload["sub"])

    except (jwt.InvalidTokenError, ValueError, KeyError):

        raise error

    user = db.get(User, user_id)

    if not user or not user.is_active:
        raise error

    return user


def require_roles(*allowed_roles):

    def check_role(
        user: User = Depends(get_current_user)
    ):

        if user.role not in allowed_roles:

            raise HTTPException(
                status_code=403,
                detail="Permission denied"
            )

        return user

    return check_role
