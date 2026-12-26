from flask import Blueprint, g, request

from ..db import get_db
from ..responses import error_response, ok_response, serialize_comment
from ..security import require_auth

comments_bp = Blueprint("comments", __name__, url_prefix="/api")

COMMENT_SELECT = """
SELECT c.id, c.text, c.created_at,
       u.id AS author_id, u.name AS author_name, u.username AS author_username,
       u.avatar_url AS author_avatar_url, u.bio AS author_bio
FROM comments c
JOIN users u ON u.id = c.author_id
"""


@comments_bp.get("/projects/<int:project_id>/comments")
def list_comments(project_id: int):
    db = get_db()
    if not db.execute("SELECT 1 FROM projects WHERE id = ?", (project_id,)).fetchone():
        return error_response("NOT_FOUND", "Project not found.", status=404)
    rows = db.execute(
        COMMENT_SELECT + " WHERE c.project_id = ? ORDER BY c.created_at ASC, c.id ASC",
        (project_id,),
    ).fetchall()
    return ok_response([serialize_comment(r) for r in rows], 200)


@comments_bp.post("/projects/<int:project_id>/comments")
@require_auth
def add_comment(project_id: int):
    db = get_db()
    proj = db.execute("SELECT id, is_deleted FROM projects WHERE id = ?", (project_id,)).fetchone()
    if proj is None or proj["is_deleted"]:
        return error_response("NOT_FOUND", "Project not found.", status=404)

    body = request.get_json(silent=True) or {}
    text = str(body.get("text", "")).strip()
    if not text:
        return error_response("VALIDATION_ERROR", "Comment text is required.", {"text": "Cannot be empty."}, 400)

    cur = db.execute(
        "INSERT INTO comments (project_id, author_id, text) VALUES (?, ?, ?)",
        (project_id, g.current_user["id"], text),
    )
    db.commit()
    row = db.execute(COMMENT_SELECT + " WHERE c.id = ?", (cur.lastrowid,)).fetchone()
    return ok_response(serialize_comment(row), 201)


@comments_bp.delete("/comments/<int:comment_id>")
@require_auth
def delete_comment(comment_id: int):
    db = get_db()
    row = db.execute("SELECT id, author_id FROM comments WHERE id = ?", (comment_id,)).fetchone()
    if row is None:
        return error_response("NOT_FOUND", "Comment not found.", status=404)
    if row["author_id"] != g.current_user["id"]:
        return error_response("FORBIDDEN", "Only the author can delete this comment.", status=403)

    db.execute("DELETE FROM comments WHERE id = ?", (comment_id,))
    db.commit()
    return ok_response({"id": comment_id, "deleted": True}, 200)
