from datetime import datetime, timedelta, timezone
from functools import wraps
import jwt
from flask import current_app, g, request
from werkzeug.security import check_password_hash, generate_password_hash

from .db import get_db
from .responses import error_response


def hash_password(password: str) -> str:
    return generate_password_hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return check_password_hash(password_hash, password)


def create_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(days=7),
    }
    return jwt.encode(payload, current_app.config["SECRET_KEY"], algorithm="HS256")


def decode_token(token: str) -> int | None:
    try:
        payload = jwt.decode(
            token, current_app.config["SECRET_KEY"], algorithms=["HS256"]
        )
        return int(payload["sub"])
    except Exception:
        return None


def get_optional_user():
    if hasattr(g, "current_user"):
        return g.current_user
    auth_header = request.headers.get("Authorization", "")
    g.current_user = None
    if auth_header.startswith("Bearer "):
        token = auth_header.split(" ", 1)[1].strip()
        user_id = decode_token(token)
        if user_id is not None:
            row = get_db().execute(
                "SELECT id, name, username, email, avatar_url, bio FROM users WHERE id = ?",
                (user_id,),
            ).fetchone()
            g.current_user = row
    return g.current_user


def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = get_optional_user()
        if user is None:
            return error_response("UNAUTHORIZED", "Authentication required.", status=401)
        return fn(*args, **kwargs)

    return wrapper
