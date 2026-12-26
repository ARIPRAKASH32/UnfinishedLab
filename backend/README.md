# UnfinishedLab Backend

Flask + SQLite API serving `../frontend` and `/api/*` on `http://127.0.0.1:5000`.

## Setup & Run
```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python -m backend.app
```
Or from the repo root:
```bash
python3 -m backend.app
```

## Run Tests
```bash
pytest backend/tests/test_api.py -v
```
