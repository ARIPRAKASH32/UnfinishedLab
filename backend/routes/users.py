from flask import Blueprint, g, request

from ..db import get_db
from ..responses import error_response, ok_response, serialize_user
from ..security import get_optional_user, require_auth
from .projects import hydrate_projects

users_bp = Blueprint("users", __name__, url_prefix="/api/users")


@users_bp.get("/<username>")
def get_user_profile(username: str):
    db = get_db()
    user = db.execute(
        "SELECT id, name, username, avatar_url, bio FROM users WHERE username = ?",
        (username.strip().lower(),),
    ).fetchone()
    if user is None:
        return error_response("NOT_FOUND", "User not found.", status=404)

    me = get_optional_user()
    rows = db.execute(
        "SELECT * FROM projects WHERE creator_id = ? AND is_deleted = 0 ORDER BY created_at DESC, id DESC",
        (user["id"],),
    ).fetchall()
    return ok_response(
        {"user": serialize_user(user), "projects": hydrate_projects(db, rows, me["id"] if me else None)},
        200,
    )


@users_bp.put("/me")
@require_auth
def update_me():
    body = request.get_json(silent=True) or {}
    name = body.get("name")
    bio = body.get("bio")
    avatar_url = body.get("avatarUrl")

    db = get_db()
    me = g.current_user
    new_name = str(name).strip() if name is not None and str(name).strip() else me["name"]
    new_bio = str(bio).strip() if bio is not None else me["bio"]
    new_avatar = str(avatar_url).strip() if avatar_url is not None else me["avatar_url"]

    db.execute(
        "UPDATE users SET name = ?, bio = ?, avatar_url = ? WHERE id = ?",
        (new_name, new_bio, new_avatar, me["id"]),
    )
    db.commit()
    updated = db.execute(
        "SELECT id, name, username, avatar_url, bio FROM users WHERE id = ?",
        (me["id"],),
    ).fetchone()
    return ok_response(serialize_user(updated), 200)
