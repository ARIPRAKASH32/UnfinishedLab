import math
from flask import Blueprint, g, request

from ..db import get_db
from ..responses import error_response, ok_response, serialize_user
from ..security import get_optional_user, require_auth
from ..uploads import save_uploaded_images

projects_bp = Blueprint("projects", __name__, url_prefix="/api/projects")

CATEGORIES = {"code", "idea", "drawing", "other"}
REASONS = {"no_time", "got_stuck", "lost_interest", "no_money", "no_team", "other"}


def parse_tags(raw) -> list[str]:
    if isinstance(raw, list):
        items = raw
    else:
        items = str(raw or "").split(",")
    cleaned = []
    for t in items:
        s = str(t).strip().lstrip("#").lower()
        if s and s not in cleaned:
            cleaned.append(s)
    return cleaned[:8]


def save_tags(db, project_id: int, tags: list[str]) -> None:
    db.execute("DELETE FROM project_tags WHERE project_id = ?", (project_id,))
    for name in tags:
        db.execute("INSERT OR IGNORE INTO tags (name) VALUES (?)", (name,))
        tag_row = db.execute("SELECT id FROM tags WHERE name = ?", (name,)).fetchone()
        if tag_row:
            db.execute(
                "INSERT OR IGNORE INTO project_tags (project_id, tag_id) VALUES (?, ?)",
                (project_id, tag_row["id"]),
            )


def hydrate_projects(db, rows, me_id: int | None) -> list[dict]:
    if not rows:
        return []
    result = []
    for p in rows:
        pid = p["id"]
        is_del = bool(p["is_deleted"])
        creator = serialize_user(
            db.execute("SELECT id, name, username, avatar_url, bio FROM users WHERE id = ?", (p["creator_id"],)).fetchone()
        )
        orig = serialize_user(
            db.execute("SELECT id, name, username, avatar_url, bio FROM users WHERE id = ?", (p["original_creator_id"],)).fetchone()
        )
        imgs = [] if is_del else [
            r["url"] for r in db.execute("SELECT url FROM project_images WHERE project_id = ? ORDER BY position ASC, id ASC", (pid,)).fetchall()
        ]
        tags = [] if is_del else [
            r["name"] for r in db.execute(
                "SELECT t.name FROM tags t JOIN project_tags pt ON pt.tag_id = t.id WHERE pt.project_id = ? ORDER BY t.name ASC",
                (pid,),
            ).fetchall()
        ]
        like_count = db.execute("SELECT COUNT(*) FROM likes WHERE project_id = ?", (pid,)).fetchone()[0]
        remix_count = db.execute("SELECT COUNT(*) FROM projects WHERE parent_id = ? AND is_deleted = 0", (pid,)).fetchone()[0]
        comment_count = db.execute("SELECT COUNT(*) FROM comments WHERE project_id = ?", (pid,)).fetchone()[0]
        liked_by_me = False
        if me_id is not None:
            liked_by_me = bool(
                db.execute("SELECT 1 FROM likes WHERE project_id = ? AND user_id = ?", (pid, me_id)).fetchone()
            )
        result.append({
            "id": pid,
            "title": "[Archived Exhibit]" if is_del else p["title"],
            "description": "This exhibit was removed by its creator, but its credit chain remains preserved." if is_del else p["description"],
            "category": p["category"],
            "reason": p["reason"],
            "reasonStory": "" if is_del else p["reason_story"],
            "progress": p["progress"],
            "images": imgs,
            "link": "" if is_del else p["link"],
            "tags": tags,
            "creator": creator,
            "parentId": p["parent_id"],
            "rootId": p["root_id"],
            "originalCreator": orig or creator,
            "remixType": p["remix_type"],
            "likeCount": like_count,
            "remixCount": remix_count,
            "commentCount": comment_count,
            "likedByMe": liked_by_me,
            "isDeleted": is_del,
            "createdAt": p["created_at"],
        })
    return result


def validate_project_payload(data, require_allow_remix: bool = True) -> tuple[dict, dict]:
    title = str(data.get("title", "")).strip()
    description = str(data.get("description", "")).strip()
    category = str(data.get("category", "idea")).strip()
    reason = str(data.get("reason", "no_time")).strip()
    reason_story = str(data.get("reasonStory", "")).strip()
    link = str(data.get("link", "")).strip()
    try:
        progress = max(0, min(100, int(data.get("progress", 0))))
    except (TypeError, ValueError):
        progress = -1

    fields = {}
    if not title:
        fields["title"] = "Title is required."
    if not description:
        fields["description"] = "Description is required."
    if category not in CATEGORIES:
        fields["category"] = "Invalid category."
    if reason not in REASONS:
        fields["reason"] = "Invalid reason."
    if progress < 0:
        fields["progress"] = "Progress must be between 0 and 100."
    if require_allow_remix:
        allow = str(data.get("allowRemix", "")).lower()
        if allow not in {"true", "1", "on", "yes"}:
            fields["allowRemix"] = "You must allow others to continue or remix this with credit."

    cleaned = {
        "title": title,
        "description": description,
        "category": category,
        "reason": reason,
        "reason_story": reason_story,
        "progress": progress,
        "link": link,
        "tags": parse_tags(data.get("tags", "")),
    }
    return cleaned, fields


@projects_bp.get("")
def list_projects():
    search = request.args.get("search", "").strip()
    category = request.args.get("category", "").strip()
    reason = request.args.get("reason", "").strip()
    sort = request.args.get("sort", "new").strip()
    try:
        page = max(1, int(request.args.get("page", 1)))
        limit = max(1, min(50, int(request.args.get("limit", 12))))
    except ValueError:
        page, limit = 1, 12

    where = ["p.is_deleted = 0"]
    params = []
    if category in CATEGORIES:
        where.append("p.category = ?")
        params.append(category)
    if reason in REASONS:
        where.append("p.reason = ?")
        params.append(reason)
    if search:
        like_q = f"%{search}%"
        where.append(
            "(p.title LIKE ? OR p.description LIKE ? OR EXISTS ("
            "SELECT 1 FROM project_tags pt JOIN tags t ON t.id = pt.tag_id "
            "WHERE pt.project_id = p.id AND t.name LIKE ?))"
        )
        params.extend([like_q, like_q, like_q])

    where_sql = " AND ".join(where)
    db = get_db()
    total = db.execute(f"SELECT COUNT(*) FROM projects p WHERE {where_sql}", params).fetchone()[0]
    total_pages = max(1, math.ceil(total / limit))
    safe_page = min(page, total_pages)
    offset = (safe_page - 1) * limit

    order_sql = (
        "(SELECT COUNT(*) FROM likes l WHERE l.project_id = p.id) DESC, p.created_at DESC, p.id DESC"
        if sort == "popular"
        else "p.created_at DESC, p.id DESC"
    )
    rows = db.execute(
        f"SELECT p.* FROM projects p WHERE {where_sql} ORDER BY {order_sql} LIMIT ? OFFSET ?",
        (*params, limit, offset),
    ).fetchall()

    me = get_optional_user()
    return ok_response(
        {
            "items": hydrate_projects(db, rows, me["id"] if me else None),
            "page": safe_page,
            "totalPages": total_pages,
            "total": total,
        },
        200,
    )


@projects_bp.post("")
@require_auth
def create_project():
    data = request.form if request.form else (request.get_json(silent=True) or {})
    cleaned, fields = validate_project_payload(data, require_allow_remix=True)
    if fields:
        return error_response("VALIDATION_ERROR", "Please check the form fields.", fields, 400)

    image_urls, img_err = save_uploaded_images(request.files.getlist("images"))
    if img_err:
        return error_response("VALIDATION_ERROR", img_err, {"images": img_err}, 400)

    db = get_db()
    me_id = g.current_user["id"]
    cur = db.execute(
        """INSERT INTO projects
           (title, description, category, reason, reason_story, progress, link, creator_id, parent_id, root_id, original_creator_id, remix_type)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, NULL)""",
        (
            cleaned["title"],
            cleaned["description"],
            cleaned["category"],
            cleaned["reason"],
            cleaned["reason_story"],
            cleaned["progress"],
            cleaned["link"],
            me_id,
            me_id,
        ),
    )
    pid = cur.lastrowid
    db.execute("UPDATE projects SET root_id = ? WHERE id = ?", (pid, pid))
    for idx, url in enumerate(image_urls):
        db.execute("INSERT INTO project_images (project_id, url, position) VALUES (?, ?, ?)", (pid, url, idx))
    save_tags(db, pid, cleaned["tags"])
    db.commit()

    row = db.execute("SELECT * FROM projects WHERE id = ?", (pid,)).fetchone()
    return ok_response(hydrate_projects(db, [row], me_id)[0], 201)


@projects_bp.get("/<int:project_id>")
def get_project(project_id: int):
    db = get_db()
    row = db.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
    if row is None:
        return error_response("NOT_FOUND", "Project not found.", status=404)
    me = get_optional_user()
    return ok_response(hydrate_projects(db, [row], me["id"] if me else None)[0], 200)


@projects_bp.put("/<int:project_id>")
@require_auth
def update_project(project_id: int):
    db = get_db()
    row = db.execute("SELECT * FROM projects WHERE id = ? AND is_deleted = 0", (project_id,)).fetchone()
    if row is None:
        return error_response("NOT_FOUND", "Project not found.", status=404)
    if row["creator_id"] != g.current_user["id"]:
        return error_response("FORBIDDEN", "Only the owner can edit this project.", status=403)

    data = request.form if request.form else (request.get_json(silent=True) or {})
    merged = {
        "title": data.get("title", row["title"]),
        "description": data.get("description", row["description"]),
        "category": data.get("category", row["category"]),
        "reason": data.get("reason", row["reason"]),
        "reasonStory": data.get("reasonStory", row["reason_story"]),
        "progress": data.get("progress", row["progress"]),
        "link": data.get("link", row["link"]),
        "tags": data.get("tags", ""),
    }
    cleaned, fields = validate_project_payload(merged, require_allow_remix=False)
    if fields:
        return error_response("VALIDATION_ERROR", "Please check the form fields.", fields, 400)

    # Note: creator_id, parent_id, root_id, original_creator_id are NEVER updated
    db.execute(
        """UPDATE projects
           SET title = ?, description = ?, category = ?, reason = ?, reason_story = ?, progress = ?, link = ?
           WHERE id = ?""",
        (
            cleaned["title"],
            cleaned["description"],
            cleaned["category"],
            cleaned["reason"],
            cleaned["reason_story"],
            cleaned["progress"],
            cleaned["link"],
            project_id,
        ),
    )
    if "tags" in data:
        save_tags(db, project_id, cleaned["tags"])
    db.commit()

    updated = db.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
    return ok_response(hydrate_projects(db, [updated], g.current_user["id"])[0], 200)


@projects_bp.delete("/<int:project_id>")
@require_auth
def delete_project(project_id: int):
    db = get_db()
    row = db.execute("SELECT id, creator_id FROM projects WHERE id = ?", (project_id,)).fetchone()
    if row is None:
        return error_response("NOT_FOUND", "Project not found.", status=404)
    if row["creator_id"] != g.current_user["id"]:
        return error_response("FORBIDDEN", "Only the owner can delete this project.", status=403)

    db.execute("UPDATE projects SET is_deleted = 1 WHERE id = ?", (project_id,))
    db.commit()
    return ok_response({"id": project_id, "isDeleted": True}, 200)


@projects_bp.post("/<int:project_id>/remix")
@require_auth
def remix_project(project_id: int):
    db = get_db()
    parent = db.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
    if parent is None:
        return error_response("NOT_FOUND", "Parent project not found.", status=404)

    data = request.form if request.form else (request.get_json(silent=True) or {})
    cleaned, fields = validate_project_payload(data, require_allow_remix=True)
    remix_type = str(data.get("remixType", "remix")).strip()
    if remix_type not in {"continue", "remix"}:
        fields["remixType"] = "remixType must be 'continue' or 'remix'."
    if fields:
        return error_response("VALIDATION_ERROR", "Please check the form fields.", fields, 400)

    image_urls, img_err = save_uploaded_images(request.files.getlist("images"))
    if img_err:
        return error_response("VALIDATION_ERROR", img_err, {"images": img_err}, 400)

    me_id = g.current_user["id"]
    root_id = parent["root_id"] or parent["id"]
    original_creator_id = parent["original_creator_id"] or parent["creator_id"]

    cur = db.execute(
        """INSERT INTO projects
           (title, description, category, reason, reason_story, progress, link, creator_id, parent_id, root_id, original_creator_id, remix_type)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            cleaned["title"],
            cleaned["description"],
            cleaned["category"],
            cleaned["reason"],
            cleaned["reason_story"],
            cleaned["progress"],
            cleaned["link"],
            me_id,
            parent["id"],
            root_id,
            original_creator_id,
            remix_type,
        ),
    )
    pid = cur.lastrowid
    for idx, url in enumerate(image_urls):
        db.execute("INSERT INTO project_images (project_id, url, position) VALUES (?, ?, ?)", (pid, url, idx))
    save_tags(db, pid, cleaned["tags"])
    db.commit()

    created = db.execute("SELECT * FROM projects WHERE id = ?", (pid,)).fetchone()
    return ok_response(hydrate_projects(db, [created], me_id)[0], 201)


@projects_bp.get("/<int:project_id>/lineage")
def get_lineage(project_id: int):
    db = get_db()
    current = db.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
    if current is None:
        return error_response("NOT_FOUND", "Project not found.", status=404)

    me = get_optional_user()
    me_id = me["id"] if me else None
    root_id = current["root_id"] or current["id"]
    family_rows = db.execute(
        "SELECT * FROM projects WHERE root_id = ? ORDER BY created_at ASC, id ASC",
        (root_id,),
    ).fetchall()
    family = hydrate_projects(db, family_rows, me_id)

    parent = next((p for p in family if p["id"] == current["parent_id"]), None) if current["parent_id"] else None
    root = next((p for p in family if p["id"] == root_id), family[0] if family else None)
    children = [p for p in family if p["parentId"] == current["id"]]
    current_h = next((p for p in family if p["id"] == current["id"]), hydrate_projects(db, [current], me_id)[0])

    return ok_response(
        {"root": root, "parent": parent, "current": current_h, "children": children, "items": family},
        200,
    )


@projects_bp.post("/<int:project_id>/like")
@require_auth
def toggle_like(project_id: int):
    db = get_db()
    proj = db.execute("SELECT id, is_deleted FROM projects WHERE id = ?", (project_id,)).fetchone()
    if proj is None or proj["is_deleted"]:
        return error_response("NOT_FOUND", "Project not found.", status=404)

    me_id = g.current_user["id"]
    existing = db.execute(
        "SELECT id FROM likes WHERE user_id = ? AND project_id = ?",
        (me_id, project_id),
    ).fetchone()

    if existing:
        db.execute("DELETE FROM likes WHERE id = ?", (existing["id"],))
        liked = False
    else:
        db.execute("INSERT INTO likes (user_id, project_id) VALUES (?, ?)", (me_id, project_id))
        liked = True
    db.commit()

    like_count = db.execute("SELECT COUNT(*) FROM likes WHERE project_id = ?", (project_id,)).fetchone()[0]
    return ok_response({"liked": liked, "likeCount": like_count}, 200)
