# UnfinishedLab

Your abandoned idea is someone else's starting point. Users post unfinished projects, ideas, and drawings with the reason they stopped. Others can continue or remix them—and the original creator always gets credit.

## Tech Stack
- **Frontend:** HTML, CSS, Bootstrap 5, vanilla JavaScript (`frontend/`)
- **Backend:** Python Flask, SQLite (`backend/`, served on `http://127.0.0.1:5000`)

## Run Locally (Frontend Mock Mode)
```bash
python3 -m http.server 8000 --directory frontend
```
Open `http://localhost:8000/index.html`.

> **Note:** In mock mode (`USE_MOCK = true` in `frontend/js/api.js`), `login.html` and `admin.html` are local demo-only flows using `localStorage`/`sessionStorage` with no real server-side security until connected to the Flask backend.
