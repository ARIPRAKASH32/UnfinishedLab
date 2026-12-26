import os
from pathlib import Path
from flask import Flask, request, send_from_directory

from .db import close_db, init_db
from .responses import error_response
from .routes.auth import auth_bp
from .routes.comments import comments_bp
from .routes.projects import projects_bp
from .routes.users import users_bp
from .seed import seed_db

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"


def create_app(test_config: dict | None = None) -> Flask:
    app = Flask(__name__, static_folder=None)
    app.config.from_mapping(
        SECRET_KEY=os.environ.get("SECRET_KEY", "dev-secret-change-in-prod"),
        DATABASE=str(BASE_DIR / "unfinishedlab.db"),
        UPLOAD_FOLDER=str(BASE_DIR / "uploads"),
        MAX_CONTENT_LENGTH=22 * 1024 * 1024,
    )
    if test_config:
        app.config.update(test_config)

    app.teardown_appcontext(close_db)

    @app.after_request
    def add_cors(resp):
        resp.headers["Access-Control-Allow-Origin"] = "*"
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        return resp

    app.register_blueprint(auth_bp)
    app.register_blueprint(projects_bp)
    app.register_blueprint(comments_bp)
    app.register_blueprint(users_bp)

    @app.get("/uploads/<path:filename>")
    def serve_upload(filename: str):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    @app.get("/")
    def serve_index():
        return send_from_directory(FRONTEND_DIR, "index.html")

    @app.get("/<path:path>")
    def serve_frontend(path: str):
        if path.startswith("api/"):
            return error_response("NOT_FOUND", "API endpoint not found.", status=404)
        target = FRONTEND_DIR / path
        if target.is_file():
            return send_from_directory(FRONTEND_DIR, path)
        return send_from_directory(FRONTEND_DIR, "404.html"), 404

    @app.errorhandler(404)
    def handle_404(e):
        if request.path.startswith("/api/"):
            return error_response("NOT_FOUND", "Resource not found.", status=404)
        return send_from_directory(FRONTEND_DIR, "404.html"), 404

    @app.errorhandler(500)
    def handle_500(e):
        if request.path.startswith("/api/"):
            return error_response("INTERNAL_ERROR", "Internal server error.", status=500)
        return "Internal server error", 500

    if not app.config.get("TESTING"):
        init_db(app.config["DATABASE"])
        seed_db(app.config["DATABASE"])

    return app


if __name__ == "__main__":
    create_app().run(host="127.0.0.1", port=5000, debug=True)
