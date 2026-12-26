import io
import pytest

from backend.app import create_app
from backend.db import init_db
from backend.seed import seed_db


@pytest.fixture
def client(tmp_path):
    db_file = tmp_path / "test.db"
    upload_dir = tmp_path / "uploads"
    app = create_app({
        "TESTING": True,
        "SECRET_KEY": "test-secret",
        "DATABASE": str(db_file),
        "UPLOAD_FOLDER": str(upload_dir),
    })
    with app.app_context():
        init_db(str(db_file))
        seed_db(str(db_file))
    with app.test_client() as c:
        yield c


def auth_header(client, email="maya@museum.local", password="password123"):
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200
    token = res.get_json()["data"]["token"]
    return {"Authorization": f"Bearer {token}"}


def test_register_login_me(client):
    res = client.post("/api/auth/register", json={
        "name": "Sam",
        "username": "sam_dev",
        "email": "sam@example.com",
        "password": "password123",
    })
    assert res.status_code == 201
    token = res.get_json()["data"]["token"]

    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.get_json()["data"]["username"] == "sam_dev"

    dup_res = client.post("/api/auth/register", json={
        "name": "Sam2",
        "username": "sam_dev",
        "email": "sam2@example.com",
        "password": "password123",
    })
    assert dup_res.status_code == 409


def test_list_and_filter_projects(client):
    res = client.get("/api/projects?category=code&sort=new&page=1&limit=12")
    assert res.status_code == 200
    data = res.get_json()["data"]
    assert data["total"] >= 3
    assert all(p["category"] == "code" for p in data["items"])


def test_create_project_and_upload_validation(client):
    headers = auth_header(client)
    # Missing allowRemix -> 400
    bad = client.post("/api/projects", headers=headers, data={"title": "Test", "description": "Desc"})
    assert bad.status_code == 400

    # Valid PNG magic bytes
    png_bytes = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    ok = client.post("/api/projects", headers=headers, data={
        "title": "New Bench Prototype",
        "description": "Half-built synth",
        "category": "code",
        "reason": "no_time",
        "progress": "30",
        "tags": "synth, audio",
        "allowRemix": "true",
        "images": (io.BytesIO(png_bytes), "synth.png"),
    }, content_type="multipart/form-data")
    assert ok.status_code == 201
    proj = ok.get_json()["data"]
    assert len(proj["images"]) == 1
    assert proj["images"][0].startswith("/uploads/")
    assert "synth" in proj["tags"]


def test_owner_edit_and_soft_delete(client):
    maya_h = auth_header(client, "maya@museum.local")
    arjun_h = auth_header(client, "arjun@museum.local")

    # Arjun cannot edit Maya's project #1
    forb = client.put("/api/projects/1", headers=arjun_h, json={"title": "Hacked"})
    assert forb.status_code == 403

    # Maya can edit project #1
    ed = client.put("/api/projects/1", headers=maya_h, json={"title": "Pocket Plant Whisperer Edited"})
    assert ed.status_code == 200
    assert ed.get_json()["data"]["title"] == "Pocket Plant Whisperer Edited"

    # Maya soft-deletes project #1; lineage for #3 still credits Maya
    dl = client.delete("/api/projects/1", headers=maya_h)
    assert dl.status_code == 200
    lin = client.get("/api/projects/3/lineage")
    assert lin.status_code == 200
    assert lin.get_json()["data"]["current"]["originalCreator"]["username"] == "maya"


def test_remix_like_comments_and_users(client):
    arjun_h = auth_header(client, "arjun@museum.local")

    # Remix project #1
    rx = client.post("/api/projects/1/remix", headers=arjun_h, data={
        "remixType": "continue",
        "title": "Plant v3",
        "description": "Added dark mode",
        "category": "code",
        "reason": "no_time",
        "progress": "80",
        "allowRemix": "true",
    })
    assert rx.status_code == 201
    assert rx.get_json()["data"]["originalCreator"]["username"] == "maya"

    # Like toggle
    lk1 = client.post("/api/projects/1/like", headers=arjun_h)
    assert lk1.status_code == 200
    assert lk1.get_json()["data"]["liked"] is True

    # Comments
    cm = client.post("/api/projects/1/comments", headers=arjun_h, json={"text": "Nice work!"})
    assert cm.status_code == 201
    cid = cm.get_json()["data"]["id"]
    assert client.delete(f"/api/comments/{cid}", headers=arjun_h).status_code == 200

    # User profile & update me
    prof = client.get("/api/users/maya")
    assert prof.status_code == 200
    assert prof.get_json()["data"]["user"]["username"] == "maya"

    upd = client.put("/api/users/me", headers=arjun_h, json={"bio": "Updated bio"})
    assert upd.status_code == 200
    assert upd.get_json()["data"]["bio"] == "Updated bio"
