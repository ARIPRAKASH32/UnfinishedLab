from flask import jsonify


def ok_response(data=None, status: int = 200):
    return jsonify({"success": True, "data": data}), status


def error_response(code: str, message: str, fields: dict | None = None, status: int = 400):
    return (
        jsonify(
            {
                "success": False,
                "error": {
                    "code": code,
                    "message": message,
                    "fields": fields or {},
                },
            }
        ),
        status,
    )


def serialize_user(row) -> dict | None:
    if row is None:
        return None
    return {
        "id": row["id"],
        "name": row["name"],
        "username": row["username"],
        "avatarUrl": row["avatar_url"],
        "bio": row["bio"],
    }


def serialize_comment(row) -> dict:
    return {
        "id": row["id"],
        "text": row["text"],
        "author": {
            "id": row["author_id"],
            "name": row["author_name"],
            "username": row["author_username"],
            "avatarUrl": row["author_avatar_url"],
            "bio": row["author_bio"],
        },
        "createdAt": row["created_at"],
    }
