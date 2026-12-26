import re
from flask import Blueprint, request

from ..db import get_db
from ..responses import error_response, ok_response, serialize_user
from ..security import create_token, hash_password, require_auth, verify_password

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")
USERNAME_RE = re.compile(r"^[a-zA-Z0-9_]{3,24}$")


@auth_bp.post("/register")
def register():
    body = request.get_json(silent=True) or {}
    name = str(body.get("name", "")).strip()
    username = str(body.get("username", "")).strip().lower()
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))

    fields = {}
    if not name:
        fields["name"] = "Name is required."
    if not USERNAME_RE.match(username):
        fields["username"] = "Username must be 3-24 letters, numbers, or underscores."
    if not email or "@" not in email or "." not in email.split("@")[-1]:
        fields["email"] = "Valid email is required."
    if len(password) < 6:
        fields["password"] = "Password must be at least 6 characters."
    if fields:
        return error_response("VALIDATION_ERROR", "Please check the form fields.", fields, 400)

    db = get_db()
    if db.execute("SELECT 1 FROM users WHERE username = ?", (username,)).fetchone():
        return error_response("CONFLICT", "Username is already taken.", {"username": "Already taken."}, 409)
    if db.execute("SELECT 1 FROM users WHERE email = ?", (email,)).fetchone():
        return error_response("CONFLICT", "Email is already registered.", {"email": "Already registered."}, 409)

    cur = db.execute(
        "INSERT INTO users (name, username, email, password_hash) VALUES (?, ?, ?, ?)",
        (name, username, email, hash_password(password)),
    )
    db.commit()
    user = db.execute(
        "SELECT id, name, username, avatar_url, bio FROM users WHERE id = ?",
        (cur.lastrowid,),
    ).fetchone()
    return ok_response({"token": create_token(user["id"]), "user": serialize_user(user)}, 201)


@auth_bp.post("/login")
def login():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))

    if not email or not password:
        return error_response("VALIDATION_ERROR", "Email and password are required.", status=400)

    user = get_db().execute(
        "SELECT id, name, username, email, password_hash, avatar_url, bio FROM users WHERE email = ?",
        (email,),
    ).fetchone()
    if user is None or not verify_password(password, user["password_hash"]):
        return error_response("INVALID_CREDENTIALS", "Invalid email or password.", status=401)

    return ok_response({"token": create_token(user["id"]), "user": serialize_user(user)}, 200)


@auth_bp.get("/me")
@require_auth
def me():
    from flask import g
    return ok_response(serialize_user(g.current_user), 200)
